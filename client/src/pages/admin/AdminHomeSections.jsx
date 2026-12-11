import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  CheckCircle2,
  Search,
  Sparkles,
  Eye,
  EyeOff,
  X,
  LayoutGrid,
} from 'lucide-react';
import { fetchPublicSettings } from '../../api/settings.js';
import { fetchAdminProducts, updateAdminSettings } from '../../api/admin.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import Skeleton from '../../components/common/Skeleton.jsx';

const createEmptySection = (index) => ({
  badge: 'Featured Collection',
  title: `New Product Section ${index + 1}`,
  hindiTitle: '',
  isActive: true,
  productIds: [],
});

const normalizeSections = (list = []) =>
  list.map((sec) => ({
    badge: sec.badge ?? '',
    title: sec.title ?? '',
    hindiTitle: sec.hindiTitle ?? '',
    isActive: sec.isActive !== false,
    productIds: (sec.productIds || [])
      .map((p) => (typeof p === 'object' && p !== null ? p._id : p))
      .filter(Boolean),
  }));

export const AdminHomeSections = () => {
  const queryClient = useQueryClient();
  const [sections, setSections] = useState([]);
  const [initialized, setInitialized] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [searchTerms, setSearchTerms] = useState({});

  const { data: settingsData, isLoading: loadingSettings } = useQuery({
    queryKey: ['adminSettings'],
    queryFn: fetchPublicSettings,
    staleTime: 0,
    refetchOnMount: 'always',
  });

  const { data: productsData, isLoading: loadingProducts } = useQuery({
    queryKey: ['adminProducts', 'all-for-sections'],
    queryFn: () => fetchAdminProducts({}),
    staleTime: 0,
    refetchOnMount: 'always',
  });

  const allProducts = productsData?.data || [];
  const productMap = new Map(allProducts.map((p) => [p._id, p]));

  useEffect(() => {
    if (!loadingSettings && !loadingProducts && settingsData?.data && !initialized) {
      const existing = settingsData.data.homeProductSections || [];
      if (existing.length > 0) {
        setSections(normalizeSections(existing));
      } else {
        setSections([
          {
            badge: 'Bestsellers',
            title: 'Our Signature Products',
            hindiTitle: 'हमारे प्रमुख पारंपरिक उत्पाद',
            isActive: true,
            productIds: allProducts.filter((p) => p.isFeatured && p.status === 'published').map((p) => p._id),
          },
        ]);
      }
      setInitialized(true);
    }
  }, [loadingSettings, loadingProducts, settingsData, allProducts, initialized]);

  const saveMutation = useMutation({
    mutationFn: (updatedSections) =>
      updateAdminSettings({
        homeProductSections: updatedSections,
      }),
    onSuccess: (res, sentSections) => {
      setErrorMsg('');
      if (sentSections?.length > 0 && !Array.isArray(res?.data?.homeProductSections)) {
        setErrorMsg(
          'Backend server did not save Home Product Fields. Please restart your backend server (npm run dev) so the updated schema is loaded.'
        );
        return;
      }
      if (res?.data) {
        queryClient.setQueryData(['adminSettings'], res);
        queryClient.setQueryData(['publicSettings'], res);
        if (Array.isArray(res.data.homeProductSections)) {
          setSections(normalizeSections(res.data.homeProductSections));
        }
      }
      queryClient.invalidateQueries({ queryKey: ['adminSettings'] });
      queryClient.invalidateQueries({ queryKey: ['publicSettings'] });
      setSuccessMsg('Saved! Changes are now live on the Home Page.');
      setTimeout(() => setSuccessMsg(''), 4000);
    },
    onError: (err) => {
      setErrorMsg(err.message || 'Failed to save sections. Please check your connection or restart the server.');
    },
  });

  const commitSections = (updater) => {
    const next = typeof updater === 'function' ? updater(sections) : updater;
    setSections(next);
    saveMutation.mutate(next);
  };

  const handleFieldChange = (secIdx, field, value) => {
    setSections((prev) =>
      prev.map((sec, i) => (i === secIdx ? { ...sec, [field]: value } : sec))
    );
  };

  const handleAddProductToSection = (secIdx, productId) => {
    commitSections((prev) =>
      prev.map((sec, i) => {
        if (i !== secIdx) return sec;
        if (sec.productIds.includes(productId)) return sec;
        return { ...sec, productIds: [...sec.productIds, productId] };
      })
    );
  };

  const handleRemoveProductFromSection = (secIdx, productId) => {
    commitSections((prev) =>
      prev.map((sec, i) => {
        if (i !== secIdx) return sec;
        return {
          ...sec,
          productIds: sec.productIds.filter((id) => id !== productId),
        };
      })
    );
  };

  const handleMoveProduct = (secIdx, prodIdx, dir) => {
    commitSections((prev) =>
      prev.map((sec, i) => {
        if (i !== secIdx) return sec;
        const target = prodIdx + dir;
        if (target < 0 || target >= sec.productIds.length) return sec;
        const updated = [...sec.productIds];
        const [moved] = updated.splice(prodIdx, 1);
        updated.splice(target, 0, moved);
        return { ...sec, productIds: updated };
      })
    );
  };

  const handleAddSection = () => {
    commitSections((prev) => [...prev, createEmptySection(prev.length)]);
  };

  const handleMoveSection = (secIdx, dir) => {
    const target = secIdx + dir;
    if (target < 0 || target >= sections.length) return;
    commitSections((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(secIdx, 1);
      updated.splice(target, 0, moved);
      return updated;
    });
  };

  const handleDeleteSection = (secIdx) => {
    const target = sections[secIdx];
    if (
      window.confirm(
        `Remove section "${target.title}" from the Home Page? (Products themselves will stay in your catalogue.)`
      )
    ) {
      commitSections((prev) => prev.filter((_, i) => i !== secIdx));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    saveMutation.mutate(sections);
  };

  if (loadingSettings || loadingProducts) {
    return (
      <div className="max-w-5xl space-y-4">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-64 w-full bg-white rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
            <span>Products</span>
            <span>/</span>
            <span className="font-semibold text-brand-forest">Home Product Fields</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-brand-gold" />
            <span>Home Page Product Sections &amp; Signature Products</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Add or remove products from &ldquo;Our Signature Products&rdquo; and create additional product showcase fields on the Home Page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleAddSection}
            className="inline-flex items-center gap-2 bg-brand-gold hover:brightness-105 text-brand-forest text-xs font-bold px-4 py-2.5 rounded-lg transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product Field</span>
          </button>

          <button
            type="button"
            onClick={() => saveMutation.mutate(sections)}
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-bold px-4 py-2.5 rounded-lg transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saveMutation.isPending ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-red-50 text-red-800 border border-red-200 text-xs rounded-xl">
          <strong>Error:</strong> {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {sections.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-brand-gold mx-auto" />
            <h3 className="font-bold text-gray-900 text-sm">No Home Product Fields Yet</h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              Click &ldquo;Add New Product Field&rdquo; above to create &ldquo;Our Signature Products&rdquo; or any custom product showcase section on the Home Page.
            </p>
          </div>
        ) : (
          sections.map((section, secIdx) => {
            const query = (searchTerms[secIdx] || '').trim().toLowerCase();
            const availableProducts = allProducts.filter((prod) => {
              if (prod.status !== 'published') return false;
              if (section.productIds.includes(prod._id)) return false;
              if (!query) return true;
              return (
                prod.name?.toLowerCase().includes(query) ||
                prod.hindiName?.toLowerCase().includes(query) ||
                prod.category?.name?.toLowerCase().includes(query)
              );
            });

            return (
              <div
                key={secIdx}
                className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden text-xs"
              >
                {/* Section Top Bar */}
                <div className="px-5 py-4 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-brand-forest text-brand-cream text-[10px] font-bold px-2.5 py-1 rounded-full">
                      Field #{secIdx + 1}
                    </span>
                    <h2 className="font-bold text-sm text-gray-900">
                      {section.title || 'Untitled Section'}
                    </h2>
                    <span className="text-[11px] text-gray-500">
                      ({section.productIds.length} products)
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        commitSections((prev) =>
                          prev.map((s, i) => (i === secIdx ? { ...s, isActive: !s.isActive } : s))
                        )
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold text-[11px] border transition-colors cursor-pointer ${
                        section.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-gray-100 text-gray-500 border-gray-200'
                      }`}
                    >
                      {section.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{section.isActive ? 'Visible' : 'Hidden'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleMoveSection(secIdx, -1)}
                      disabled={secIdx === 0}
                      className="p-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                      title="Move field up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveSection(secIdx, 1)}
                      disabled={secIdx === sections.length - 1}
                      className="p-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                      title="Move field down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSection(secIdx)}
                      className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50"
                      title="Delete section"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Section Metadata Inputs */}
                <div className="p-5 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">
                        Section Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={section.title}
                        onChange={(e) => handleFieldChange(secIdx, 'title', e.target.value)}
                        placeholder="e.g. Our Signature Products"
                        className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-forest font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">
                        Hindi Subtitle (Optional)
                      </label>
                      <input
                        type="text"
                        value={section.hindiTitle || ''}
                        onChange={(e) => handleFieldChange(secIdx, 'hindiTitle', e.target.value)}
                        placeholder="हमारे प्रमुख पारंपरिक उत्पाद"
                        className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none font-hindi"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">
                        Badge Pill
                      </label>
                      <input
                        type="text"
                        value={section.badge || ''}
                        onChange={(e) => handleFieldChange(secIdx, 'badge', e.target.value)}
                        placeholder="e.g. Bestsellers"
                        className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Two-column Selected vs Add Products Picker */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2 border-t border-gray-100">
                    {/* Left: Products currently inside this section */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-gray-800">
                          Products Shown in This Field ({section.productIds.length})
                        </h4>
                        <span className="text-[10px] text-gray-400">
                          Use arrows to reorder
                        </span>
                      </div>

                      {section.productIds.length === 0 ? (
                        <div className="p-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 text-center text-gray-500">
                          No products added to this field yet. Click &ldquo;+ Add&rdquo; on the right to add products.
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                          {section.productIds.map((pid, pIdx) => {
                            const prod = productMap.get(pid);
                            if (!prod) return null;
                            const firstPrice = prod.variants?.[0]?.price || 0;

                            return (
                              <div
                                key={pid}
                                className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-gray-200 bg-gray-50/70"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={
                                      prod.images?.[0]?.url ||
                                      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=100&q=80'
                                    }
                                    alt={prod.name}
                                    className="w-9 h-9 rounded-lg object-contain bg-white border border-gray-200 p-0.5 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="font-bold text-gray-900 truncate">
                                      {prod.name}
                                    </p>
                                    <p className="text-[10px] text-gray-500">
                                      {prod.category?.name || 'Spices'} · {formatCurrency(firstPrice)}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleMoveProduct(secIdx, pIdx, -1)}
                                    disabled={pIdx === 0}
                                    className="p-1 text-gray-500 hover:text-gray-900 disabled:opacity-30"
                                    title="Move up"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveProduct(secIdx, pIdx, 1)}
                                    disabled={pIdx === section.productIds.length - 1}
                                    className="p-1 text-gray-500 hover:text-gray-900 disabled:opacity-30"
                                    title="Move down"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveProductFromSection(secIdx, pid)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-[11px] ml-1 cursor-pointer"
                                    title="Remove from section"
                                  >
                                    <X className="w-3 h-3" />
                                    <span>Remove</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Right: Add Products picker */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-bold text-gray-800">
                          Add Products ({availableProducts.length} available)
                        </h4>
                      </div>

                      <div className="relative">
                        <input
                          type="text"
                          value={searchTerms[secIdx] || ''}
                          onChange={(e) =>
                            setSearchTerms((prev) => ({ ...prev, [secIdx]: e.target.value }))
                          }
                          placeholder="Search products to add..."
                          className="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-forest text-xs"
                        />
                        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5 pointer-events-none" />
                      </div>

                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {availableProducts.length === 0 ? (
                          <div className="p-5 rounded-xl border border-gray-200 bg-gray-50 text-center text-gray-400">
                            {query
                              ? 'No matching published products found.'
                              : 'All published products are already included in this field.'}
                          </div>
                        ) : (
                          availableProducts.map((prod) => {
                            const firstPrice = prod.variants?.[0]?.price || 0;
                            return (
                              <div
                                key={prod._id}
                                className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-gray-200 hover:border-brand-forest/40 bg-white transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={
                                      prod.images?.[0]?.url ||
                                      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=100&q=80'
                                    }
                                    alt={prod.name}
                                    className="w-9 h-9 rounded-lg object-contain bg-gray-50 border border-gray-200 p-0.5 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="font-semibold text-gray-900 truncate">
                                      {prod.name}
                                    </p>
                                    <p className="text-[10px] text-gray-500">
                                      {prod.category?.name || 'Spices'} · {formatCurrency(firstPrice)}
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleAddProductToSection(secIdx, prod._id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-forest hover:bg-brand-forest-dark text-brand-cream font-semibold text-[11px] shrink-0 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Add</span>
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}

        <div className="sticky bottom-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-gray-200 shadow-lg flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleAddSection}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-brand-forest text-brand-forest hover:bg-brand-cream text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Another Product Field</span>
          </button>

          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-bold px-6 py-2.5 rounded-lg transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saveMutation.isPending ? 'Saving...' : 'Save Home Product Fields'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminHomeSections;
