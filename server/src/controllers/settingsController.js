import { SiteSettings } from '../models/SiteSettings.js';
import { Product } from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const populateHomeSections = (query) =>
  query.populate({
    path: 'homeProductSections.productIds',
    populate: { path: 'category', select: 'name slug' },
  });

export const getPublicSettings = asyncHandler(async (req, res) => {
  let settings = await populateHomeSections(SiteSettings.findOne()).lean();
  if (!settings) {
    const created = await SiteSettings.create({});
    settings = created.toObject();
  }

  // Initialize default "Our Signature Products" section once from featured products
  if (!settings.homeSectionsInitialized && (!settings.homeProductSections || settings.homeProductSections.length === 0)) {
    const featuredProducts = await Product.find({ isFeatured: true, status: 'published' })
      .sort({ createdAt: -1 })
      .limit(8)
      .select('_id')
      .lean();

    const defaultSections = [
      {
        badge: 'Bestsellers',
        title: 'Our Signature Products',
        hindiTitle: 'हमारे प्रमुख पारंपरिक उत्पाद',
        subtitle: 'The most loved spices, crunchy makhana, and fragrant teas cherished by thousands of families.',
        linkTo: '/shop',
        linkLabel: 'Browse Complete Range',
        isActive: true,
        productIds: featuredProducts.map((p) => p._id),
      },
    ];

    await SiteSettings.updateOne(
      { _id: settings._id },
      { $set: { homeProductSections: defaultSections, homeSectionsInitialized: true } }
    );
    settings = await populateHomeSections(SiteSettings.findById(settings._id)).lean();
  }

  // Filter out unpublished or deleted products while preserving admin-selected order
  if (Array.isArray(settings.homeProductSections)) {
    settings.homeProductSections = settings.homeProductSections.map((sec) => ({
      ...sec,
      productIds: (sec.productIds || []).filter((p) => p && typeof p === 'object' && p.status === 'published'),
    }));
  }

  // Upgrade legacy placeholder contact numbers to the official business number
  const contactUpdates = {};
  if (settings.contact?.phone === '+91 98765 43210') {
    contactUpdates['contact.phone'] = '+91 88202 80744';
    settings.contact.phone = '+91 88202 80744';
  }
  if (settings.contact?.whatsapp === '+91 98765 43210') {
    contactUpdates['contact.whatsapp'] = '+91 88202 80744';
    settings.contact.whatsapp = '+91 88202 80744';
  }
  if (Object.keys(contactUpdates).length > 0) {
    await SiteSettings.updateOne({ _id: settings._id }, { $set: contactUpdates });
  }

  // Ensure the 3 reel slots always have playable preview video defaults if left blank
  if (Array.isArray(settings.instagramReels)) {
    settings.instagramReels = settings.instagramReels.map((reel, idx) => ({
      ...reel,
      videoUrl: reel.videoUrl || `/videos/reel-${(idx % 3) + 1}.mp4`,
    }));
  }

  res.status(200).json({
    success: true,
    data: settings,
  });
});

