export const DEFAULT_WHATSAPP_NUMBER = '+91 89895 25595';
export const SECONDARY_PHONE_NUMBER = '+91 78981 74528';
export const DEFAULT_INSTAGRAM_URL = 'https://instagram.com/okhariindia';

export const DEFAULT_INSTAGRAM_REELS = [
  {
    title: 'Ancestral Stone Grinding in Action',
    caption: 'Slow cold-milling preserves 100% natural essential oils and aroma.',
    thumbnailUrl: '/images/bg_meghalaya.jpg',
    videoUrl: '/videos/reel-1.mp4',
    instaUrl: DEFAULT_INSTAGRAM_URL,
  },
  {
    title: 'Direct Harvest From Native Farms',
    caption: 'Hand-picked Lakadong turmeric & Kashmiri chilli from Indian farmers.',
    thumbnailUrl: '/images/bg_kashmir.jpg',
    videoUrl: '/videos/reel-2.mp4',
    instaUrl: DEFAULT_INSTAGRAM_URL,
  },
  {
    title: 'Freshly Roasted Artisanal Makhana',
    caption: 'Zero palm oil, slow-roasted in small batches for pure crunch.',
    thumbnailUrl: '/images/bg_malabar.jpg',
    videoUrl: '/videos/reel-3.mp4',
    instaUrl: DEFAULT_INSTAGRAM_URL,
  },
];

/**
 * Checks whether a URL points to a playable direct video stream/file rather than an HTML webpage.
 */
export const isPlayableVideoUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim().toLowerCase();
  if (!trimmed) return false;
  if (trimmed.includes('instagram.com/') || trimmed.includes('instagr.am/')) return false;
  return (
    trimmed.startsWith('/videos/') ||
    trimmed.startsWith('/api/v1/uploads/') ||
    trimmed.startsWith('data:video/') ||
    trimmed.startsWith('blob:') ||
    /\.(mp4|webm|ogg|m4v|mov)(\?.*)?$/.test(trimmed)
  );
};

/**
 * Formats an Indian or international phone number into a clean wa.me direct chat URL.
 */
export const buildWhatsAppOrderUrl = (rawPhone, message) => {
  const digits = String(rawPhone || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits || '918989525595';
  const textParam = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${normalized}${textParam}`;
};
