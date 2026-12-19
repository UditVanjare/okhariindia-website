import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  Check,
  AlertTriangle,
  Upload,
  Loader2,
  LayoutGrid,
} from 'lucide-react';

import {
  fetchAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  fetchAdminCategories,
  uploadImage,
} from '../../api/admin.js';
import { formatCurrency, paiseToRupees, rupeesToPaise } from '../../utils/formatCurrency.js';
import Skeleton from '../../components/common/Skeleton.jsx';

const generateSlug = (text) => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .replace(/&+/g, 'and')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const AdminProducts = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [editingProduct, setEditingProduct] = useState(null); // null when not modal, or product obj / empty obj
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

  // Queries
  const { data: productsData, isLoading } = useQuery({
    queryKey: ['adminProducts', { q: searchQuery, category: selectedCat }],
    queryFn: () =>
      fetchAdminProducts({
        q: searchQuery || undefined,
        category: selectedCat !== 'all' ? selectedCat : undefined,
      }),
  });

  const { data: catData } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: fetchAdminCategories,
  });

  const products = productsData?.data || [];
  const categories = catData?.data || [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: createAdminProduct,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminProducts']);
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateAdminProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminProducts']);
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminProduct,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminProducts']);
    },
  });

  const openCreateModal = () => {
    setIsSlugManuallyEdited(false);
    setEditingProduct({
      name: '',
      hindiName: '',
      slug: '',
      category: categories[0]?._id || '',
      shortDescription: '',
      description: '',
      features: ['', '', '', ''],
      ingredients: '',
      howToUse: '',
      storage: 'Store in an airtight container in a cool, dry place.',
      isVeg: true,
      isFeatured: false,
      status: 'published',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
          alt: '',
        },
      ],
      variants: [
        { sku: 'OKH-NEW-100', label: '100g', weightGrams: 100, price: 9900, mrp: 12000, stock: 50, isActive: true },
      ],
      nutrition: [
        { label: 'Energy', value: '350 kcal' },
        { label: 'Protein', value: '8g' },
      ],
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setIsSlugManuallyEdited(true);
    setEditingProduct({
      ...product,
      features:
        Array.isArray(product.features) && product.features.length > 0
          ? product.features
          : ['', '', '', ''],
      nutrition: Array.isArray(product.nutrition) ? product.nutrition : [],
      ingredients: product.ingredients || '',
      storage: product.storage || '',
    });
    setIsModalOpen(true);
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await uploadImage(formData);
      if (res?.data?.url) {
        setEditingProduct((prev) => ({
          ...prev,
          images: [{ url: res.data.url, alt: prev.name }],
        }));
      }
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const cleanedProduct = {
      ...editingProduct,
      features: (editingProduct.features || []).map((f) => f.trim()).filter(Boolean),
      nutrition: (editingProduct.nutrition || [])
        .map((row) => ({
          label: (row.label || '').trim(),
          value: (row.value || '').trim(),
        }))
        .filter((row) => row.label && row.value),
    };
    if (cleanedProduct._id) {
      updateMutation.mutate({ id: cleanedProduct._id, data: cleanedProduct });
    } else {
      createMutation.mutate(cleanedProduct);
    }
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to remove or archive "${name}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Products & Inventory</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage catalogue, weight variants, MRPs, and live warehouse inventory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/home-sections"
            className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-brand-forest border border-brand-subtle text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-xs"
          >
            <LayoutGrid className="w-4 h-4 text-brand-gold" />
            <span>Manage Home Product Fields</span>
          </Link>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-forest"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-gray-500">Category:</span>
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none bg-white font-medium"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Data Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-200">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Variants</th>
                  <th className="py-3 px-4">Price Range</th>
                  <th className="py-3 px-4">Stock Status</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-400">
                      No products found. Click &ldquo;Add New Product&rdquo; to create one.
                    </td>
                  </tr>
                ) : (
                  products.map((prod) => {
                    const variants = prod.variants || [];
                    const minPrice = Math.min(...variants.map((v) => v.price || 0));
                    const maxPrice = Math.max(...variants.map((v) => v.price || 0));
                    const totalStock = variants.reduce((sum, v) => sum + (v.stock || 0), 0);
                    const isLowStock = variants.some((v) => v.stock <= 10 && v.isActive);

                    return (
                      <tr key={prod._id} className="hover:bg-gray-50/70">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                prod.images?.[0]?.url ||
                                'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=100&q=80'
                              }
                              alt={prod.name}
                              className="w-10 h-10 object-contain rounded-md bg-gray-50 p-1 border border-gray-200 flex-shrink-0"
                            />
                            <div>
                              <strong className="block text-gray-900 font-bold max-w-[200px] truncate">
                                {prod.name}
                              </strong>
                              {prod.hindiName && (
                                <span className="text-[11px] text-brand-gold font-hindi block">
                                  {prod.hindiName}
                                </span>
                              )}
                              <span className="text-[10px] text-gray-400 font-mono">
                                /{prod.slug}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 font-medium text-gray-600">
                          {prod.category?.name || 'Unassigned'}
                        </td>

                        <td className="py-3 px-4">
                          <span className="text-gray-900 font-semibold">{variants.length} sizes</span>
                          <div className="text-[10px] text-gray-500 truncate max-w-[120px]">
                            {variants.map((v) => v.label).join(', ')}
                          </div>
                        </td>

                        <td className="py-3 px-4 font-bold text-gray-900">
                          {minPrice === maxPrice
                            ? formatCurrency(minPrice)
                            : `${formatCurrency(minPrice)} - ${formatCurrency(maxPrice)}`}
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                                totalStock === 0
                                  ? 'bg-red-50 text-red-700'
                                  : isLowStock
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {totalStock} units
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                              prod.status === 'published'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {prod.status}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(prod)}
                              className="p-1.5 text-gray-600 hover:text-brand-forest hover:bg-gray-100 rounded-md"
                              title="Edit product"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(prod._id, prod.name)}
                              className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-md"
                              title="Delete product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {isModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setIsModalOpen(false)} />
          <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6">
            <div className="relative bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[90vh]">
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <h3 className="text-base font-bold text-gray-900">
                  {editingProduct._id ? `Edit Product: ${editingProduct.name}` : 'Create New Product'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded text-gray-400 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body Form */}
              <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
                {/* General Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingProduct((prev) => ({
                          ...prev,
                          name: val,
                          ...(!isSlugManuallyEdited ? { slug: generateSlug(val) } : {}),
                        }));
                      }}
                      className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Hindi Name</label>
                    <input
                      type="text"
                      value={editingProduct.hindiName || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, hindiName: e.target.value })}
                      placeholder="e.g. शुद्ध लाकाडोंग हल्दी"
                      className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-semibold text-gray-700">URL Slug *</label>
                      <button
                        type="button"
                        onClick={() => {
                          const newSlug = generateSlug(editingProduct.name);
                          setEditingProduct((prev) => ({ ...prev, slug: newSlug }));
                          setIsSlugManuallyEdited(false);
                        }}
                        className="text-[10px] text-brand-gold hover:text-brand-forest underline cursor-pointer"
                      >
                        Regenerate from name
                      </button>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-gray-400 font-mono text-xs select-none">/</span>
                      <input
                        type="text"
                        required
                        value={editingProduct.slug}
                        onChange={(e) => {
                          setIsSlugManuallyEdited(true);
                          setEditingProduct({
                            ...editingProduct,
                            slug: e.target.value.toLowerCase().replace(/\s+/g, '-'),
                          });
                        }}
                        placeholder="lakadong-haldi"
                        className="w-full pl-6 pr-2.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Category *</label>
                    <select
                      value={editingProduct.category?._id || editingProduct.category || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none bg-white font-medium"
                    >
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Image Upload and URL */}
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Main Image URL</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="url"
                      value={editingProduct.images?.[0]?.url || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          images: [{ url: e.target.value, alt: editingProduct.name }],
                        })
                      }
                      className="flex-1 p-2.5 rounded-lg border border-gray-200 focus:outline-none text-xs"
                      placeholder="https://..."
                    />
                    <label className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2.5 rounded-lg cursor-pointer flex items-center gap-1 font-semibold">
                      {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Short Description *</label>
                  <textarea
                    rows={2}
                    required
                    value={editingProduct.shortDescription}
                    onChange={(e) => setEditingProduct({ ...editingProduct, shortDescription: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Full In-Depth Description *</label>
                  <textarea
                    rows={4}
                    required
                    value={editingProduct.description}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                  />
                </div>

                {/* Key Highlights / Features (Ticked points under Description & Story) */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-gray-800 block">
                        Key Highlights (Description &amp; Story — Ticked Features)
                      </span>
                      <span className="text-[11px] text-gray-500">
                        Shown with green checkmarks under the Description &amp; Story tab.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          features: [...(editingProduct.features || []), ''],
                        })
                      }
                      className="text-brand-primary font-semibold flex items-center gap-1 hover:underline shrink-0"
                    >
                      <Plus size={14} /> Add Highlight
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(editingProduct.features || []).map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
                          <Check size={12} />
                        </span>
                        <input
                          type="text"
                          placeholder={`Highlight ${idx + 1} (e.g. 100% Pure & Natural)`}
                          value={feat}
                          onChange={(e) => {
                            const updated = [...(editingProduct.features || [])];
                            updated[idx] = e.target.value;
                            setEditingProduct({ ...editingProduct, features: updated });
                          }}
                          className="flex-1 p-2 text-xs rounded-lg border border-gray-200 bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProduct({
                              ...editingProduct,
                              features: (editingProduct.features || []).filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                          title="Remove highlight"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ingredients & Purity */}
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Ingredients &amp; Purity</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. 100% Pure Lakadong Turmeric Rhizomes (Curcumin > 7%)"
                    value={editingProduct.ingredients || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, ingredients: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                  />
                </div>

                {/* Nutrition Facts */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-gray-800 block">Nutrition Facts (per 100g)</span>
                      <span className="text-[11px] text-gray-500">
                        Displayed in the Nutrition Facts tab on the product page.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          nutrition: [...(editingProduct.nutrition || []), { label: '', value: '' }],
                        })
                      }
                      className="text-brand-primary font-semibold flex items-center gap-1 hover:underline shrink-0"
                    >
                      <Plus size={14} /> Add Nutrition Row
                    </button>
                  </div>

                  {(editingProduct.nutrition || []).length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No nutrition rows added yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {(editingProduct.nutrition || []).map((row, idx) => (
                        <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            placeholder="Nutrient (e.g. Energy)"
                            value={row.label}
                            onChange={(e) => {
                              const updated = [...(editingProduct.nutrition || [])];
                              updated[idx] = { ...updated[idx], label: e.target.value };
                              setEditingProduct({ ...editingProduct, nutrition: updated });
                            }}
                            className="col-span-6 p-2 text-xs rounded-lg border border-gray-200 bg-white focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Value (e.g. 350 kcal)"
                            value={row.value}
                            onChange={(e) => {
                              const updated = [...(editingProduct.nutrition || [])];
                              updated[idx] = { ...updated[idx], value: e.target.value };
                              setEditingProduct({ ...editingProduct, nutrition: updated });
                            }}
                            className="col-span-5 p-2 text-xs rounded-lg border border-gray-200 bg-white focus:outline-none"
                          />
                          <div className="col-span-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingProduct({
                                  ...editingProduct,
                                  nutrition: (editingProduct.nutrition || []).filter((_, i) => i !== idx),
                                })
                              }
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                              title="Remove nutrition row"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Storage & Care */}
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Storage &amp; Care</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Store in an airtight container in a cool, dry place away from direct sunlight."
                    value={editingProduct.storage || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, storage: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                  />
                </div>

                {/* Dynamic Variants Repeater */}
                <div className="border-t border-gray-200 pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <strong className="text-sm font-bold text-gray-900">
                      Pack Sizes & Weight Variants
                    </strong>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          variants: [
                            ...editingProduct.variants,
                            {
                              sku: `OKH-${Date.now().toString().slice(-4)}`,
                              label: '200g',
                              weightGrams: 200,
                              price: 15000,
                              mrp: 18000,
                              stock: 50,
                              isActive: true,
                            },
                          ],
                        })
                      }
                      className="text-xs text-brand-forest font-semibold hover:underline"
                    >
                      + Add Variant
                    </button>
                  </div>

                  <div className="space-y-2">
                    {editingProduct.variants?.map((v, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-lg border border-gray-200 bg-gray-50 grid grid-cols-1 sm:grid-cols-6 gap-2 items-center"
                      >
                        <div>
                          <label className="block text-[10px] text-gray-500">Label</label>
                          <input
                            type="text"
                            value={v.label}
                            onChange={(e) => {
                              const updated = [...editingProduct.variants];
                              updated[i].label = e.target.value;
                              setEditingProduct({ ...editingProduct, variants: updated });
                            }}
                            className="w-full p-1.5 rounded border border-gray-300 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-500">SKU</label>
                          <input
                            type="text"
                            value={v.sku}
                            onChange={(e) => {
                              const updated = [...editingProduct.variants];
                              updated[i].sku = e.target.value;
                              setEditingProduct({ ...editingProduct, variants: updated });
                            }}
                            className="w-full p-1.5 rounded border border-gray-300 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-500">Selling ₹</label>
                          <input
                            type="number"
                            value={paiseToRupees(v.price)}
                            onChange={(e) => {
                              const updated = [...editingProduct.variants];
                              updated[i].price = rupeesToPaise(Number(e.target.value));
                              setEditingProduct({ ...editingProduct, variants: updated });
                            }}
                            className="w-full p-1.5 rounded border border-gray-300 text-xs font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-500">MRP ₹</label>
                          <input
                            type="number"
                            value={paiseToRupees(v.mrp)}
                            onChange={(e) => {
                              const updated = [...editingProduct.variants];
                              updated[i].mrp = rupeesToPaise(Number(e.target.value));
                              setEditingProduct({ ...editingProduct, variants: updated });
                            }}
                            className="w-full p-1.5 rounded border border-gray-300 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-500">Stock Qty</label>
                          <input
                            type="number"
                            value={v.stock}
                            onChange={(e) => {
                              const updated = [...editingProduct.variants];
                              updated[i].stock = Number(e.target.value);
                              setEditingProduct({ ...editingProduct, variants: updated });
                            }}
                            className="w-full p-1.5 rounded border border-gray-300 text-xs font-bold"
                          />
                        </div>
                        <div className="flex items-center justify-end pt-3 sm:pt-0">
                          {editingProduct.variants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = editingProduct.variants.filter((_, idx) => idx !== i);
                                setEditingProduct({ ...editingProduct, variants: updated });
                              }}
                              className="text-red-600 hover:text-red-700 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Flags */}
                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isFeatured}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                    />
                    <span className="font-semibold text-gray-700">Featured Bestseller</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isVeg}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isVeg: e.target.checked })}
                    />
                    <span className="font-semibold text-gray-700">100% Vegetarian</span>
                  </label>
                </div>

                {/* Modal Footer */}
                <div className="pt-6 border-t border-gray-200 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-gray-200 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="px-6 py-2 rounded-lg bg-brand-forest hover:bg-brand-forest-dark text-brand-cream font-semibold shadow-xs disabled:opacity-50"
                  >
                    Save Product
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

export default AdminProducts;

