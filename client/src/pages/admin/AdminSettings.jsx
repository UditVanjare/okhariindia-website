import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Settings, Save, CheckCircle2, Shield, Upload, Image as ImageIcon, RotateCcw, Sparkles } from 'lucide-react';
import { fetchPublicSettings } from '../../api/settings.js';
import { updateAdminSettings, uploadImage } from '../../api/admin.js';
import { paiseToRupees, rupeesToPaise } from '../../utils/formatCurrency.js';
import Skeleton from '../../components/common/Skeleton.jsx';

export const AdminSettings = () => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [uploadingHero, setUploadingHero] = useState(false);
  const heroFileRef = useRef(null);

  const { data, isLoading } = useQuery({
    queryKey: ['adminSettings'],
    queryFn: fetchPublicSettings,
  });

  useEffect(() => {
    if (data?.data) {
      setFormData({
        ...data.data,
        freeShippingEnabled: data.data.freeShippingEnabled ?? true,
        freeShippingRupees: paiseToRupees(data.data.freeShippingThreshold || 99900),
        deliveryChargeRupees: paiseToRupees(data.data.deliveryCharge || 4000),
      });
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: (updatedPayload) => updateAdminSettings(updatedPayload),
    onSuccess: (res) => {
      if (res?.data) {
        queryClient.setQueryData(['adminSettings'], res);
        queryClient.setQueryData(['publicSettings'], res);
      }
      queryClient.invalidateQueries({ queryKey: ['adminSettings'] });
      queryClient.invalidateQueries({ queryKey: ['publicSettings'] });
      setSuccessMsg('Store settings saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    },
    onError: (err) => {
      alert(err.message);
    },
  });

  const handleHeroImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingHero(true);
    try {
      const uploadData = new FormData();
      uploadData.append('folder', 'banners');
      uploadData.append('image', file);
      const res = await uploadImage(uploadData);
      if (res?.data?.url) {
        setFormData((prev) => ({
          ...prev,
          hero: {
            ...prev.hero,
            image: res.data.url,
          },
        }));
      }
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploadingHero(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData) return;

    const payload = {
      announcementText: formData.announcementText,
      showAnnouncement: formData.showAnnouncement,
      hero: formData.hero,
      freeShippingEnabled: Boolean(formData.freeShippingEnabled),
      freeShippingThreshold: rupeesToPaise(Number(formData.freeShippingRupees)),
      deliveryCharge: rupeesToPaise(Number(formData.deliveryChargeRupees)),
      codEnabled: formData.codEnabled,
      codFee: formData.codFee,
      fssaiNumber: formData.fssaiNumber,
    };

    updateMutation.mutate(payload);
  };

  if (isLoading || !formData) {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-60 w-full bg-white rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Site Settings & Policies</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Configure storefront announcements, shipping rules, and FSSAI statutory data.
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-xs space-y-6 text-xs">
        {/* Top Announcement Bar */}
        <div className="bg-gray-50/80 p-4 sm:p-5 rounded-xl border border-gray-200 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <label className="block font-bold text-gray-900 text-sm">
                Top Announcement Bar
              </label>
              <span className="text-[11px] text-gray-500 block mt-0.5">
                Toggle whether the top banner message is visible across all storefront pages.
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.showAnnouncement ?? true}
                onChange={(e) => setFormData({ ...formData, showAnnouncement: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-forest"></div>
              <span className="ml-2.5 text-xs font-semibold text-gray-800 min-w-[50px]">
                {formData.showAnnouncement ?? true ? 'Visible' : 'Hidden'}
              </span>
            </label>
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-1">
              Banner Announcement Text
            </label>
            <input
              type="text"
              required
              value={formData.announcementText || ''}
              onChange={(e) => setFormData({ ...formData, announcementText: e.target.value })}
              className="w-full p-2.5 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-1 focus:ring-brand-gold text-xs"
              placeholder="e.g. 🌿 Pure & Natural Spices · Free delivery across India on orders above ₹999"
            />
          </div>
        </div>

        {/* Shipping & Delivery Rules */}
        <div className="border-t border-gray-200 pt-5 space-y-4">
          <div>
            <h3 className="font-bold text-gray-900 text-sm">Shipping & Delivery Configuration</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Control free shipping promotions, minimum order thresholds, and standard courier rates.
            </p>
          </div>

          {/* Free Delivery ON / OFF Toggle */}
          <div className="bg-gray-50/90 p-4 sm:p-5 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label className="block font-bold text-gray-900 text-sm">
                Free Delivery Offer
              </label>
              <span className="text-[11px] text-gray-500 block mt-0.5">
                Toggle whether customers can qualify for Free Doorstep Delivery based on cart total.
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={formData.freeShippingEnabled ?? true}
                onChange={(e) => setFormData({ ...formData, freeShippingEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-12 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              <span className={`ml-3 text-xs font-bold min-w-[70px] ${formData.freeShippingEnabled ?? true ? 'text-emerald-700' : 'text-gray-500'}`}>
                {formData.freeShippingEnabled ?? true ? 'ON (Active)' : 'OFF (Disabled)'}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={`transition-opacity ${formData.freeShippingEnabled ?? true ? 'opacity-100' : 'opacity-40'}`}>
              <label className="block font-semibold text-gray-700 mb-1">
                Free Shipping Threshold (₹) *
              </label>
              <input
                type="number"
                required={formData.freeShippingEnabled ?? true}
                disabled={!(formData.freeShippingEnabled ?? true)}
                value={formData.freeShippingRupees}
                onChange={(e) => setFormData({ ...formData, freeShippingRupees: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none font-bold disabled:bg-gray-100"
              />
              <span className="text-[10px] text-gray-400 mt-0.5 block">
                {formData.freeShippingEnabled ?? true
                  ? 'Orders with subtotal \u2265 this value receive free shipping.'
                  : 'Disabled because Free Delivery is turned OFF.'}
              </span>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Standard Delivery Charge (₹) *
              </label>
              <input
                type="number"
                required
                value={formData.deliveryChargeRupees}
                onChange={(e) => setFormData({ ...formData, deliveryChargeRupees: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none font-bold"
              />
              <span className="text-[10px] text-gray-400 mt-0.5 block">
                Applied when Free Delivery is OFF or subtotal is below threshold.
              </span>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={formData.codEnabled}
                onChange={(e) => setFormData({ ...formData, codEnabled: e.target.checked })}
                className="w-4 h-4 text-brand-forest rounded"
              />
              <span className="font-bold text-gray-800">Enable Cash on Delivery (COD)</span>
            </label>
          </div>
        </div>

        {/* Hero Section & Event Banner (800x200 px) */}
        <div className="border-t border-gray-200 pt-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-brand-forest" />
                <span>Homepage Hero Banner & Event Image (800 × 200 px)</span>
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Update the hero banner based on events (Diwali, Holi, Festival Sales, Harvests) or maintain the 800×200 heritage style.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setFormData({
                  ...formData,
                  hero: {
                    ...formData.hero,
                    image: '/images/hero-banner-official.jpg',
                    title: 'Premium Indian Spices',
                    hindiTagline: 'From Farm To Home',
                    ctaPrimaryLabel: 'BUY NOW',
                    ctaPrimaryLink: '/shop',
                    overlayText: false,
                  },
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:text-brand-forest bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
              title="Reset to default official hero banner"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset to Default Banner</span>
            </button>
          </div>

          {/* Banner Live Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-gray-700">Live Hero Banner Preview</span>
              <span className="text-[10px] text-gray-400 font-mono">Panoramic Aspect Ratio (4:1)</span>
            </div>
            <div className="w-full aspect-[4/1] bg-brand-cream border border-gray-200 rounded-xl overflow-hidden relative shadow-inner flex items-center justify-center">
              <img
                src={formData.hero?.image || '/images/hero-banner-official.jpg'}
                alt="Hero Preview"
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  e.currentTarget.src = '/images/hero-banner-official.jpg';
                }}
              />
              {formData.hero?.overlayText && (
                <div className="absolute inset-0 bg-black/20 flex flex-col justify-center px-6">
                  <h4 className="font-serif text-lg sm:text-xl font-bold text-white drop-shadow-md">
                    {formData.hero?.title || 'Premium Indian Spices'}
                  </h4>
                  <p className="font-hindi text-xs text-white/90 drop-shadow mt-0.5">
                    {formData.hero?.hindiTagline || 'From Farm To Home'}
                  </p>
                  <span className="mt-2 inline-flex items-center w-max px-3 py-1 rounded bg-[#A83226] text-white text-[10px] font-bold tracking-wider">
                    {formData.hero?.ctaPrimaryLabel || 'BUY NOW'} →
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Upload & Image Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Upload Event Banner Image</label>
              <input
                type="file"
                ref={heroFileRef}
                accept="image/*"
                onChange={handleHeroImageUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingHero}
                onClick={() => heroFileRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-dashed border-gray-300 hover:border-brand-forest hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Upload className="w-4 h-4 text-brand-forest" />
                <span>{uploadingHero ? 'Uploading Banner...' : 'Choose Image File (800×200 px)'}</span>
              </button>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Or Banner Image URL</label>
              <input
                type="text"
                value={formData.hero?.image || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hero: { ...formData.hero, image: e.target.value },
                  })
                }
                placeholder="https://res.cloudinary.com/... or /images/hero-banner-official.jpg"
                className="w-full p-2 rounded-lg border border-gray-200 focus:outline-none text-xs font-mono"
              />
            </div>
          </div>

          {/* Event & Content Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Event / Campaign Name</label>
              <input
                type="text"
                value={formData.hero?.eventName || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hero: { ...formData.hero, eventName: e.target.value },
                  })
                }
                placeholder="e.g. Diwali Fest, Harvest Special, Standard"
                className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Button Target Link</label>
              <input
                type="text"
                value={formData.hero?.ctaPrimaryLink || '/shop'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hero: { ...formData.hero, ctaPrimaryLink: e.target.value },
                  })
                }
                placeholder="/shop or #categories"
                className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Headline (English)</label>
              <input
                type="text"
                value={formData.hero?.title || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hero: { ...formData.hero, title: e.target.value },
                  })
                }
                placeholder="Shuddh Masale, Swaad Jo Yaad Rahe"
                className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Tagline (Hindi)</label>
              <input
                type="text"
                value={formData.hero?.hindiTagline || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hero: { ...formData.hero, hindiTagline: e.target.value },
                  })
                }
                placeholder="1990 से, हम आपके खाने में घोल रहे हैं..."
                className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none font-hindi"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Button Text</label>
              <input
                type="text"
                value={formData.hero?.ctaPrimaryLabel || 'SHOP NOW'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hero: { ...formData.hero, ctaPrimaryLabel: e.target.value },
                  })
                }
                placeholder="SHOP NOW"
                className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none font-bold"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={formData.hero?.overlayText || false}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hero: { ...formData.hero, overlayText: e.target.checked },
                  })
                }
                className="w-4 h-4 text-brand-forest rounded"
              />
              <span className="font-semibold text-gray-800">
                Render Live Text & Button Overlay on Banner
              </span>
              <span className="text-[10px] text-gray-400">
                (Unchecked = shows pure 800x200 banner graphic; Checked = overlays Title & Button)
              </span>
            </label>
          </div>
        </div>

        {/* FSSAI Statutory Info */}
        <div className="border-t border-gray-200 pt-4 space-y-3">
          <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-brand-gold" />
            <span>Compliance & Food Licensing</span>
          </h3>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">FSSAI License Number</label>
            <input
              type="text"
              value={formData.fssaiNumber || ''}
              onChange={(e) => setFormData({ ...formData, fssaiNumber: e.target.value })}
              className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none font-mono"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200 flex justify-end">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-6 py-2.5 rounded-lg transition-colors shadow-xs disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;

