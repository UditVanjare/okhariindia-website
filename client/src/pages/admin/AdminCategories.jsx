import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FolderTree, Plus, Edit, Trash2, X, Upload, Loader2 } from 'lucide-react';
import {
  fetchAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  uploadImage,
} from '../../api/admin.js';
import Skeleton from '../../components/common/Skeleton.jsx';

// Helper to auto-generate URL-safe slugs
const generateSlug = (text) => {
  if (!text) return '';
  // Clean ASCII slug first (standard for URLs)
  let slug = text
    .toString()
    .toLowerCase()
    .replace(/&+/g, 'and')
    .replace(/\s*\([^)]*\)/g, '') // strip brackets like (मसाले)
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  // If empty (e.g. pure Hindi/unicode text), preserve unicode alphanumeric:
  if (!slug) {
    slug = text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[\s_]+/g, '-')
      .replace(/[^\p{L}\p{N}-]/gu, '')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  return slug;
};

export const AdminCategories = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: fetchAdminCategories,
  });

  const categories = data?.data || [];

  const createMutation = useMutation({
    mutationFn: createAdminCategory,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminCategories']);
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateAdminCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminCategories']);
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminCategory,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminCategories']);
      queryClient.invalidateQueries(['adminProducts']);
    },
    onError: (err) => {
      alert(err.message || 'Failed to delete category');
    },
  });

  const openCreateModal = () => {
    setIsSlugManuallyEdited(false);
    setEditingCategory({
      name: '',
      slug: '',
      description: '',
      image: { url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
      sortOrder: categories.length + 1,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setIsSlugManuallyEdited(true);
    setEditingCategory({ ...cat });
    setIsModalOpen(true);
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setEditingCategory((prev) => ({
      ...prev,
      name: val,
      ...(!isSlugManuallyEdited ? { slug: generateSlug(val) } : {}),
    }));
  };

  const handleSlugChange = (e) => {
    setIsSlugManuallyEdited(true);
    setEditingCategory((prev) => ({
      ...prev,
      slug: e.target.value.toLowerCase().replace(/\s+/g, '-'),
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const finalSlug = (editingCategory.slug || generateSlug(editingCategory.name) || 'cat-' + Date.now()).trim();
    const payload = {
      ...editingCategory,
      slug: finalSlug,
    };
    if (payload._id) {
      updateMutation.mutate({ id: payload._id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = (cat) => {
    const hasProducts = (cat.productCount || 0) > 0;
    const confirmMessage = hasProducts
      ? `Category "${cat.name}" has ${cat.productCount} product(s) assigned to it.\n\nDeleting this category will preserve those products and mark them as "Unassigned".\n\nDo you want to proceed?`
      : `Are you sure you want to delete category "${cat.name}"?`;

    if (window.confirm(confirmMessage)) {
      deleteMutation.mutate(cat._id);
    }
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await uploadImage(formData);
      if (res?.data?.data?.url || res?.data?.url) {
        const imageUrl = res?.data?.data?.url || res?.data?.url;
        setEditingCategory((prev) => ({
          ...prev,
          image: { url: imageUrl },
        }));
      }
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Categories Manager</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Organize products into intuitive collections for shoppers.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-200">
                <tr>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4">Products</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-gray-50/70">
                    <td className="py-3 px-4 font-bold text-gray-400">{cat.sortOrder}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={cat.image?.url || 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=100&q=80'}
                          alt={cat.name}
                          className="w-10 h-10 rounded-full object-cover border border-gray-200 flex-shrink-0"
                        />
                        <strong className="text-sm font-bold text-gray-900">{cat.name}</strong>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-gray-500">/{cat.slug}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-cream text-brand-forest border border-brand-subtle">
                        {cat.productCount || 0} items
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 max-w-xs truncate">{cat.description}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(cat)}
                          className="p-1.5 text-gray-600 hover:text-brand-forest hover:bg-gray-100 rounded-md"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setIsModalOpen(false)} />
          <div className="relative min-h-screen flex items-center justify-center p-4">
            <div className="relative bg-white w-full max-w-md rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <h3 className="text-sm font-bold text-gray-900">
                  {editingCategory._id ? 'Edit Category' : 'Create Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Spices (मसाले)"
                    value={editingCategory.name}
                    onChange={handleNameChange}
                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-semibold text-gray-700">Slug *</label>
                    <button
                      type="button"
                      onClick={() => {
                        const newSlug = generateSlug(editingCategory.name);
                        setEditingCategory((prev) => ({ ...prev, slug: newSlug }));
                        setIsSlugManuallyEdited(false);
                      }}
                      className="text-[11px] text-brand-gold hover:text-brand-forest underline cursor-pointer"
                    >
                      Regenerate from name
                    </button>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-400 font-mono text-xs select-none">/</span>
                    <input
                      type="text"
                      required
                      placeholder="spices"
                      value={editingCategory.slug}
                      onChange={handleSlugChange}
                      className="w-full pl-6 pr-2.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none font-mono text-xs"
                    />
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 block">
                    Storefront URL: <code className="text-brand-forest font-semibold">/category/{editingCategory.slug || '...'}</code>
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={editingCategory.description}
                    onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Display Sort Order</label>
                  <input
                    type="number"
                    value={editingCategory.sortOrder}
                    onChange={(e) => setEditingCategory({ ...editingCategory, sortOrder: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Category Image</label>
                  <div className="space-y-2">
                    {/* Live Preview */}
                    {editingCategory.image?.url && (
                      <div className="relative w-full h-28 rounded-xl overflow-hidden border border-gray-200 bg-gray-100 flex items-center justify-center">
                        <img
                          src={editingCategory.image.url}
                          alt="Category preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {/* File Upload Button */}
                    <div>
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold cursor-pointer transition-colors border border-gray-300 w-full justify-center">
                        {uploadingImage ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-brand-forest" />
                            <span>Uploading image...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-brand-forest" />
                            <span>Upload Image File</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/jpg"
                          onChange={handleImageFileChange}
                          disabled={uploadingImage}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Or Image URL */}
                    <div>
                      <span className="text-[10px] text-gray-400 block mb-0.5">Or paste direct Image URL:</span>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={editingCategory.image?.url || ''}
                        onChange={(e) => setEditingCategory({ ...editingCategory, image: { url: e.target.value } })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-2 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-brand-forest text-brand-cream font-semibold rounded-lg"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;

