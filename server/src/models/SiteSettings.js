import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    announcementText: {
      type: String,
      default: '🌿 Pure & Natural Spices · Free delivery across India on orders above ₹999',
    },
    showAnnouncement: {
      type: Boolean,
      default: true,
    },
    hero: {
      title: {
        type: String,
        default: 'Premium Indian Spices',
      },
      hindiTagline: {
        type: String,
        default: 'From Farm To Home',
      },
      subtitle: {
        type: String,
        default: 'From Farm To Home',
      },
      image: {
        type: String,
        default: '/images/hero-default-2k.jpg',
      },
      eventName: {
        type: String,
        default: 'Standard Official Banner',
      },
      ctaPrimaryLabel: {
        type: String,
        default: 'BUY NOW',
      },
      ctaPrimaryLink: {
        type: String,
        default: '/shop',
      },
      ctaSecondaryLabel: {
        type: String,
        default: 'Our Story',
      },
      ctaSecondaryLink: {
        type: String,
        default: '/our-story',
      },
      overlayText: {
        type: Boolean,
        default: false,
      },
    },
    freeShippingEnabled: {
      type: Boolean,
      default: true,
    },
    freeShippingThreshold: {
      type: Number,
      default: 99900, // ₹999 in paise
    },
    deliveryCharge: {
      type: Number,
      default: 4000, // ₹40 in paise
    },
    codEnabled: {
      type: Boolean,
      default: true,
    },
    codFee: {
      type: Number,
      default: 0,
    },
    contact: {
      phone: { type: String, default: '+91 88202 80744' },
      whatsapp: { type: String, default: '+91 88202 80744' },
      email: { type: String, default: 'okhariindia@gmail.com' },
      address: {
        type: String,
        default: 'OKHARIINDIA Heritage Foods Pvt. Ltd., Dhamangaon, Betul, Madhya Pradesh, India 460220',
      },
    },
    social: {
      instagram: { type: String, default: 'https://instagram.com/okhariindia' },
      whatsappChannel: { type: String, default: '' },
      facebook: { type: String, default: 'https://facebook.com/okhariindia' },
      youtube: { type: String, default: 'https://youtube.com/@okhariindia' },
      x: { type: String, default: 'https://x.com/okhariindia' },
    },
    instagramReels: {
      type: [
        {
          title: { type: String, default: '' },
          caption: { type: String, default: '' },
          thumbnailUrl: { type: String, default: '' },
          videoUrl: { type: String, default: '' },
          instaUrl: { type: String, default: 'https://instagram.com/okhariindia' },
        },
      ],
      default: [
        {
          title: 'Ancestral Stone Grinding in Action',
          caption: 'Slow cold-milling preserves 100% natural essential oils and aroma.',
          thumbnailUrl: '/images/bg_meghalaya.jpg',
          videoUrl: '/videos/reel-1.mp4',
          instaUrl: 'https://instagram.com/okhariindia',
        },
        {
          title: 'Direct Harvest From Native Farms',
          caption: 'Hand-picked Lakadong turmeric & Kashmiri chilli from Indian farmers.',
          thumbnailUrl: '/images/bg_kashmir.jpg',
          videoUrl: '/videos/reel-2.mp4',
          instaUrl: 'https://instagram.com/okhariindia',
        },
        {
          title: 'Freshly Roasted Artisanal Makhana',
          caption: 'Zero palm oil, slow-roasted in small batches for pure crunch.',
          thumbnailUrl: '/images/bg_malabar.jpg',
          videoUrl: '/videos/reel-3.mp4',
          instaUrl: 'https://instagram.com/okhariindia',
        },
      ],
    },
    homeSectionsInitialized: {
      type: Boolean,
      default: false,
    },
    homeProductSections: {
      type: [
        {
          badge: { type: String, default: 'Bestsellers' },
          title: { type: String, required: true, trim: true },
          hindiTitle: { type: String, default: '' },
          subtitle: { type: String, default: '' },
          linkTo: { type: String, default: '/shop' },
          linkLabel: { type: String, default: 'Browse Complete Range' },
          isActive: { type: Boolean, default: true },
          productIds: [
            {
              type: mongoose.Schema.Types.ObjectId,
              ref: 'Product',
            },
          ],
        },
      ],
      default: [],
    },
    fssaiNumber: {
      type: String,
      default: '10023011000123', // Clean realistic FSSAI license placeholder
    },
  },
  {
    timestamps: true,
  }
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);

