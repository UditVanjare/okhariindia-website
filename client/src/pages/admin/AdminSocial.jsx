import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Save,
  CheckCircle2,
  Upload,
  Instagram,
  MessageCircle,
  Video,
  ExternalLink,
  Phone,
} from 'lucide-react';
import { fetchPublicSettings } from '../../api/settings.js';
import { updateAdminSettings, uploadImage, uploadVideo } from '../../api/admin.js';
import {
  DEFAULT_INSTAGRAM_REELS,
  DEFAULT_INSTAGRAM_URL,
  DEFAULT_WHATSAPP_NUMBER,
  buildWhatsAppOrderUrl,
} from '../../utils/social.js';
import Skeleton from '../../components/common/Skeleton.jsx';

export const AdminSocial = () => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [uploadingReelIdx, setUploadingReelIdx] = useState(null);
  const [uploadingVideoIdx, setUploadingVideoIdx] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['adminSettings'],
    queryFn: fetchPublicSettings,
  });

  useEffect(() => {
    if (data?.data) {
      const incomingReels =
        Array.isArray(data.data.instagramReels) && data.data.instagramReels.length > 0
          ? data.data.instagramReels
          : DEFAULT_INSTAGRAM_REELS;
      const normalizedReels = [0, 1, 2].map((idx) => ({
        ...DEFAULT_INSTAGRAM_REELS[idx],
        ...(incomingReels[idx] || {}),
      }));

      setFormData({
        contact: {
          ...data.data.contact,
          phone: data.data.contact?.phone || DEFAULT_WHATSAPP_NUMBER,
          whatsapp: data.data.contact?.whatsapp || DEFAULT_WHATSAPP_NUMBER,
        },
        social: {
          ...data.data.social,
          instagram: data.data.social?.instagram || DEFAULT_INSTAGRAM_URL,
          whatsappChannel: data.data.social?.whatsappChannel || '',
        },
        instagramReels: normalizedReels,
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
      setSuccessMsg('Instagram & WhatsApp settings saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    },
    onError: (err) => {
      alert(err.message);
    },
  });

  const handleReelChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...(prev.instagramReels || DEFAULT_INSTAGRAM_REELS)];
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
      return { ...prev, instagramReels: updated };
    });
  };

  const handleReelThumbnailUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingReelIdx(index);
    try {
      const uploadData = new FormData();
      uploadData.append('folder', 'social');
      uploadData.append('image', file);
      const res = await uploadImage(uploadData);
      const uploadedUrl = res?.data?.url || res?.data?.data?.url;
      if (uploadedUrl) {
        handleReelChange(index, 'thumbnailUrl', uploadedUrl);
      }
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploadingReelIdx(null);
    }
  };

  const handleReelVideoUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingVideoIdx(index);
    try {
      const uploadData = new FormData();
      uploadData.append('video', file);
      const res = await uploadVideo(uploadData);
      const uploadedUrl = res?.data?.url || res?.data?.data?.url;
      if (uploadedUrl) {
        handleReelChange(index, 'videoUrl', uploadedUrl);
      }
    } catch (err) {
      alert('Video upload failed: ' + err.message);
    } finally {
      setUploadingVideoIdx(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData) return;

    updateMutation.mutate({
      contact: formData.contact,
      social: formData.social,
      instagramReels: formData.instagramReels,
    });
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
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
          <span>Site Settings</span>
          <span>/</span>
          <span className="font-semibold text-brand-forest">Instagram &amp; WhatsApp</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900">Instagram &amp; WhatsApp Settings</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Manage your Instagram channel link, WhatsApp direct ordering number, WhatsApp Channel invite, and the 3 Home Page Instagram videos.
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-xs space-y-6 text-xs"
      >
        {/* WhatsApp & Contact Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp Direct Ordering &amp; Helpline</span>
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Controls the WhatsApp direct order buttons on Home, Product, Cart, and Contact pages.
              </p>
            </div>
            <a
              href={buildWhatsAppOrderUrl(formData.contact?.whatsapp, 'Test direct order message')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
            >
              <span>Test WhatsApp Link</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-gray-700 mb-1 flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>WhatsApp Order Number</span>
              </label>
              <input
                type="text"
                value={formData.contact?.whatsapp || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    contact: { ...formData.contact, whatsapp: e.target.value },
                  })
                }
                placeholder="+91 89895 25595"
                className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none font-mono"
              />
              <span className="text-[10px] text-gray-400 mt-0.5 block">
                Used for all &ldquo;Direct Order on WhatsApp&rdquo; buttons.
              </span>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-brand-forest" />
                <span>Contact Us / Helpline Phone</span>
              </label>
              <input
                type="text"
                value={formData.contact?.phone || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    contact: { ...formData.contact, phone: e.target.value },
                  })
                }
                placeholder="+91 89895 25595"
                className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none font-mono"
              />
              <span className="text-[10px] text-gray-400 mt-0.5 block">
                Displayed in the Footer &amp; Contact Us page.
              </span>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              WhatsApp Channel Invite URL (Optional)
            </label>
            <input
              type="url"
              value={formData.social?.whatsappChannel || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  social: { ...formData.social, whatsappChannel: e.target.value },
                })
              }
              placeholder="https://whatsapp.com/channel/..."
              className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
            />
            <span className="text-[10px] text-gray-400 mt-0.5 block">
              If filled, shows a &ldquo;Join WhatsApp Channel&rdquo; button alongside direct ordering.
            </span>
          </div>
        </div>

        {/* Instagram Channel & 3 Videos Section */}
        <div className="border-t border-gray-200 pt-5 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                <Instagram className="w-4 h-4 text-pink-600" />
                <span>Instagram Channel &amp; 3 Home Page Reels</span>
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Clicking any of the 3 video cards on the Home Page redirects the visitor to its Instagram URL.
              </p>
            </div>
            <a
              href={formData.social?.instagram || DEFAULT_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-pink-600 hover:underline"
            >
              <span>Preview Profile</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Instagram Channel URL
            </label>
            <input
              type="url"
              value={formData.social?.instagram || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  social: { ...formData.social, instagram: e.target.value },
                })
              }
              placeholder="https://instagram.com/okhariindia"
              className="w-full p-2.5 rounded-lg border border-gray-200 focus:outline-none"
            />
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 text-brand-gold" />
              <span>Home Page — 3 Instagram Videos</span>
            </h4>

            <div className="grid grid-cols-1 gap-4">
              {(formData.instagramReels || DEFAULT_INSTAGRAM_REELS).slice(0, 3).map((reel, idx) => (
                <div
                  key={idx}
                  className="bg-gray-50/90 p-4 rounded-xl border border-gray-200 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-gray-900 text-xs">
                      Instagram Video #{idx + 1}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-300 text-[11px] font-semibold text-gray-700 cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-brand-forest" />
                        <span>
                          {uploadingReelIdx === idx ? 'Uploading Image...' : 'Upload Cover Image'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/jpg"
                          onChange={(e) => handleReelThumbnailUpload(idx, e)}
                          disabled={uploadingReelIdx === idx}
                          className="hidden"
                        />
                      </label>

                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-forest hover:bg-brand-forest-dark text-white text-[11px] font-semibold cursor-pointer">
                        <Video className="w-3.5 h-3.5 text-brand-gold" />
                        <span>
                          {uploadingVideoIdx === idx ? 'Uploading Video...' : 'Upload Video (.mp4)'}
                        </span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime"
                          onChange={(e) => handleReelVideoUpload(idx, e)}
                          disabled={uploadingVideoIdx === idx}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {reel.thumbnailUrl && (
                      <div className="w-20 h-24 rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
                        <img
                          src={reel.thumbnailUrl}
                          alt={reel.title || `Reel ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    {reel.videoUrl && (
                      <div className="w-24 h-24 rounded-lg overflow-hidden border border-gray-200 bg-black">
                        <video
                          src={reel.videoUrl}
                          poster={reel.thumbnailUrl}
                          muted
                          controls
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium text-gray-700 mb-1">Video Title</label>
                      <input
                        type="text"
                        value={reel.title || ''}
                        onChange={(e) => handleReelChange(idx, 'title', e.target.value)}
                        placeholder="e.g. Ancestral Stone Grinding in Action"
                        className="w-full p-2 rounded-lg border border-gray-200 bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-gray-700 mb-1">
                        Instagram Reel Link (Redirects on Click)
                      </label>
                      <input
                        type="url"
                        value={reel.instaUrl || ''}
                        onChange={(e) => handleReelChange(idx, 'instaUrl', e.target.value)}
                        placeholder="https://www.instagram.com/reel/..."
                        className="w-full p-2 rounded-lg border border-gray-200 bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium text-gray-700 mb-1">Short Caption</label>
                      <input
                        type="text"
                        value={reel.caption || ''}
                        onChange={(e) => handleReelChange(idx, 'caption', e.target.value)}
                        placeholder="Brief description shown on video card"
                        className="w-full p-2 rounded-lg border border-gray-200 bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-gray-700 mb-1">
                        Cover Thumbnail URL (or Upload above)
                      </label>
                      <input
                        type="text"
                        value={reel.thumbnailUrl || ''}
                        onChange={(e) => handleReelChange(idx, 'thumbnailUrl', e.target.value)}
                        placeholder="/images/bg_meghalaya.jpg or https://..."
                        className="w-full p-2 rounded-lg border border-gray-200 bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                    <div>
                      <label className="block font-medium text-gray-700 mb-1">
                        Preview Video MP4 URL (Optional — plays on hover)
                      </label>
                      <input
                        type="text"
                        value={reel.videoUrl || ''}
                        onChange={(e) => handleReelChange(idx, 'videoUrl', e.target.value)}
                        placeholder="/videos/reel-1.mp4 or direct .mp4 URL"
                        className="w-full p-2 rounded-lg border border-gray-200 bg-white focus:outline-none"
                      />
                      <span className="text-[10px] text-gray-400 mt-0.5 block">
                        Use the &ldquo;Upload Video (.mp4)&rdquo; button above or paste a direct .mp4/.webm link (not an instagram.com page URL).
                      </span>
                    </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200 flex justify-end">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-6 py-2.5 rounded-lg transition-colors shadow-xs disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>Save Instagram &amp; WhatsApp Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSocial;
