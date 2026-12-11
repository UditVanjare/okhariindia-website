import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Product } from '../models/Product.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // 1. Lakadong Turmeric
    const t = await Product.updateOne(
      { slug: 'pure-lakadong-turmeric-powder' },
      {
        $set: {
          'images.0.url': '/images/products/lakadong-turmeric.jpg',
          'images.0.alt': 'OKHARIINDIA Pure Lakadong Turmeric Powder Packaging',
        },
      }
    );
    console.log('Turmeric updated:', t.modifiedCount);

    // 2. Kashmiri Degi Mirch
    const m = await Product.updateOne(
      { slug: 'kashmiri-degi-mirch-powder' },
      {
        $set: {
          'images.0.url': '/images/products/kashmiri-degi-mirch.jpg',
          'images.0.alt': 'OKHARIINDIA Kashmiri Degi Mirch Packaging',
        },
      }
    );
    console.log('Mirch updated:', m.modifiedCount);

    // 3. Royal Shahi Garam Masala
    const g = await Product.updateOne(
      { slug: 'royal-shahi-garam-masala' },
      {
        $set: {
          'images.0.url': '/images/products/royal-shahi-garam-masala.jpg',
          'images.0.alt': 'OKHARIINDIA Royal Shahi Garam Masala Packaging',
        },
      }
    );
    console.log('Garam Masala updated:', g.modifiedCount);

    // 4. Himalayan Salt Roasted Makhana
    const mak = await Product.updateOne(
      { slug: 'himalayan-salt-roasted-makhana' },
      {
        $set: {
          'images.0.url': '/images/products/himalayan-salt-makhana.jpg',
          'images.0.alt': 'OKHARIINDIA Himalayan Salt Roasted Makhana Packaging',
        },
      }
    );
    console.log('Makhana updated:', mak.modifiedCount);

    await mongoose.disconnect();
    console.log('Done!');
  } catch (err) {
    console.error('Error updating product images:', err);
    process.exit(1);
  }
}

run();
