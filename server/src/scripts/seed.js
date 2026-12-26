import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ENV } from '../config/env.js';
import { User } from '../models/User.js';
import { SiteSettings } from '../models/SiteSettings.js';

/**
 * Bootstrap helper: safely ensures an Admin user and default SiteSettings exist
 * without clearing or populating sample catalog, order, or customer data.
 */
export const seedDatabase = async (shouldClose = true) => {
  try {
    if (mongoose.connection.readyState === 0) {
      if (!ENV.MONGODB_URI) {
        throw new Error('MONGODB_URI is not set in environment variables');
      }
      await mongoose.connect(ENV.MONGODB_URI);
      console.log('✅ Connected to MongoDB');
    }

    const existingAdmin = await User.findOne({ email: ENV.ADMIN_EMAIL });
    if (!existingAdmin) {
      const salt = await bcrypt.genSalt(12);
      const adminPasswordHash = await bcrypt.hash(ENV.ADMIN_PASSWORD, salt);
      await User.create({
        name: 'OKHARIINDIA Administrator',
        email: ENV.ADMIN_EMAIL,
        phone: '+91 89895 25595',
        passwordHash: adminPasswordHash,
        role: 'admin',
      });
      console.log(`✅ Created Admin (${ENV.ADMIN_EMAIL})`);
    }

    const existingSettings = await SiteSettings.findOne();
    if (!existingSettings) {
      await SiteSettings.create({
        announcementText: '🌿 Pure & Natural Spices · Free delivery across India on orders above ₹999 · No Preservatives',
        showAnnouncement: true,
        hero: {
          title: 'Premium Indian Spices',
          hindiTagline: 'From Farm To Home',
          subtitle: 'From Farm To Home',
          image: '/images/hero-banner-official.jpg',
          ctaPrimaryLabel: 'BUY NOW',
          ctaPrimaryLink: '/shop',
          ctaSecondaryLabel: 'Our Story',
          ctaSecondaryLink: '/our-story',
        },
        freeShippingEnabled: true,
        freeShippingThreshold: 99900,
        deliveryCharge: 4000,
        codEnabled: true,
        codFee: 0,
        contact: {
          phone: '+91 89895 25595',
          whatsapp: '+91 89895 25595',
          email: 'okhariindia@gmail.com',
          address: 'OKHARIINDIA, 236 P.H. No. 72, House No. 189 to End, Dhamangaon, Betul, Madhya Pradesh - 460220',
        },
        social: {
          instagram: 'https://instagram.com/okhariindia',
          whatsappChannel: '',
          facebook: '',
          youtube: '',
          x: '',
        },
        fssaiNumber: '',
      });
      console.log('✅ Initialized default SiteSettings');
    }

    if (shouldClose) {
      await mongoose.disconnect();
      process.exit(0);
    }
  } catch (err) {
    console.error('❌ Bootstrap Error:', err.message);
    if (shouldClose) {
      process.exit(1);
    }
  }
};

const isRunDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isRunDirectly) {
  seedDatabase(true);
}
