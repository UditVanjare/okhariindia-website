import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { Order } from '../models/Order.js';
import { Enquiry } from '../models/Enquiry.js';
import { ENV } from '../config/env.js';
import { connectDB } from '../config/db.js';

export const seedDatabase = async (force = false) => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0 && !force) {
      console.log('Database already populated. Skipping auto-seed.');
      return;
    }

    if (force) {
      console.log('Force re-seeding database...');
      await Promise.all([
        User.deleteMany(),
        Category.deleteMany(),
        Product.deleteMany(),
        SiteSettings.deleteMany(),
        Order.deleteMany(),
        Enquiry.deleteMany(),
      ]);
    }

    console.log('🌱 Starting OKHARIINDIA database seeding...');

    // 1. Seed Users (Admin & Customer)
    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash(ENV.ADMIN_PASSWORD, salt);
    const customerPasswordHash = await bcrypt.hash('Customer@2026', salt);

    const admin = await User.create({
      name: 'OKHARIINDIA Administrator',
      email: ENV.ADMIN_EMAIL,
      phone: '+91 88202 80744',
      passwordHash: adminPasswordHash,
      role: 'admin',
    });

    const customer = await User.create({
      name: 'Aditi Sharma',
      email: 'aditi@example.com',
      phone: '+91 98111 22334',
      passwordHash: customerPasswordHash,
      role: 'customer',
      addresses: [
        {
          label: 'Home',
          name: 'Aditi Sharma',
          phone: '+91 98111 22334',
          line1: 'Flat 402, Heritage Greens Apartments, Sector 15',
          line2: 'Near Central Market',
          city: 'Noida',
          state: 'Uttar Pradesh',
          pincode: '201301',
          isDefault: true,
        },
      ],
    });

    console.log(`✅ Created Admin (${admin.email}) and Customer (${customer.email})`);

    // 2. Seed SiteSettings
    await SiteSettings.create({
      announcementText: '🌿 Pure & Natural Spices · Free delivery across India on orders above ₹999 · No Preservatives',
      showAnnouncement: true,
      hero: {
        title: 'From Nature To Your Home',
        hindiTagline: 'स्वाद भी, सेहत भी, संस्कार भी',
        subtitle: 'Experience stone-ground, 100% natural spices, slow-roasted crunchy makhana, and fragrant mountain teas crafted with pure ancestral heritage.',
        image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1600&q=80',
        ctaPrimaryLabel: 'Explore Products',
        ctaPrimaryLink: '/shop',
        ctaSecondaryLabel: 'Our Story',
        ctaSecondaryLink: '/our-story',
      },
      freeShippingEnabled: true,
      freeShippingThreshold: 99900, // ₹999
      deliveryCharge: 4000, // ₹40
      codEnabled: true,
      codFee: 0,
      contact: {
        phone: '+91 88202 80744',
        whatsapp: '+91 88202 80744',
        email: 'okhariindia@gmail.com',
        address: 'OKHARIINDIA Heritage Foods Pvt. Ltd., Dhamangaon, Betul, Madhya Pradesh, India 460220',
      },
      social: {
        instagram: 'https://instagram.com/okhariindia',
        whatsappChannel: '',
        facebook: 'https://facebook.com/okhariindia',
        youtube: 'https://youtube.com/@okhariindia',
        x: 'https://x.com/okhariindia',
      },
      instagramReels: [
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
      fssaiNumber: '10023011000123',
    });
    console.log('✅ Seeded SiteSettings');

    // 3. Seed Categories
    const categoriesData = [
      {
        name: 'Spices',
        slug: 'spices',
        description: 'Authentic stone-ground whole and powdered pure spices sourced directly from native Indian farms.',
        image: {
          url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
        },
        sortOrder: 1,
      },
      {
        name: 'Makhana',
        slug: 'makhana',
        description: 'Crisp, hand-selected fox nuts roasted to perfection with cold-pressed oils and natural seasoning.',
        image: {
          url: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80',
        },
        sortOrder: 2,
      },
      {
        name: 'Tea & Chai',
        slug: 'tea',
        description: 'Single-estate Assam orthodox and traditional fragrant kadak spiced chai leaves.',
        image: {
          url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
        },
        sortOrder: 3,
      },
      {
        name: 'Wellness',
        slug: 'wellness',
        description: 'Holistic health powders including shade-dried Moringa, Giloy, and Ayurvedic superfoods.',
        image: {
          url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
        },
        sortOrder: 4,
      },
      {
        name: 'Premium',
        slug: 'premium',
        description: 'Hand-sorted green cardamom pods, Kashmiri saffron, and royal aromatic kitchen treasures.',
        image: {
          url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
        },
        sortOrder: 5,
      },
      {
        name: 'Water',
        slug: 'water',
        description: 'Naturally filtered pure mineral drinking water enriched with mountain minerals.',
        image: {
          url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=600&q=80',
        },
        sortOrder: 6,
      },
    ];

    const categories = await Category.insertMany(categoriesData);
    const catMap = {};
    categories.forEach((cat) => {
      catMap[cat.slug] = cat._id;
    });
    console.log(`✅ Seeded ${categories.length} Categories`);

    // 4. Seed Products
    const productsData = [
      {
        name: 'Pure Lakadong Turmeric Powder (Haldi)',
        hindiName: 'शुद्ध लाकाडोंग हल्दी पाउडर',
        slug: 'pure-lakadong-turmeric-powder',
        category: catMap['spices'],
        shortDescription: 'High-curcumin (7%+) golden turmeric harvested from Meghalaya, slow-ground to preserve essential oils.',
        description: 'Our Lakadong Turmeric is prized globally for its extraordinarily high natural curcumin content (over 7%) compared to standard commercial varieties (2-3%). Grown naturally in the pristine Jaintia Hills of Meghalaya, this golden spice offers an intense earthy aroma, deep radiant color, and exceptional anti-inflammatory potency.',
        ingredients: '100% Pure Shade-Dried Lakadong Turmeric Rhizomes.',
        nutrition: [
          { label: 'Curcumin Content', value: '> 7.2%' },
          { label: 'Energy', value: '354 kcal / 100g' },
          { label: 'Protein', value: '7.8g' },
          { label: 'Carbohydrates', value: '64.9g' },
          { label: 'Dietary Fiber', value: '21.1g' },
        ],
        howToUse: 'Add 1/2 tsp to curries, dals, and warm milk (Haldi Doodh) for daily immunity and rich golden flavor.',
        storage: 'Store in an airtight container in a cool, dark pantry. Avoid direct contact with wet spoons.',
        features: ['7%+ Natural Curcumin', 'Single-Origin Meghalaya', 'Zero Artificial Colors', 'Pesticide-Free'],
        suitableFor: ['Daily Indian Cooking', 'Golden Milk / Lattes', 'Ayurvedic Wellness'],
        isVeg: true,
        images: [
          {
            url: '/images/products/lakadong-turmeric.jpg',
            alt: 'OKHARIINDIA Pure Lakadong Turmeric Powder Packaging',
          },
          {
            url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
            alt: 'Raw turmeric rhizomes and powdered haldi',
          },
        ],
        variants: [
          { sku: 'OKH-HAL-100', label: '100g', weightGrams: 100, price: 8900, mrp: 11000, stock: 85, isActive: true },
          { sku: 'OKH-HAL-200', label: '200g', weightGrams: 200, price: 16500, mrp: 21000, stock: 120, isActive: true },
          { sku: 'OKH-HAL-500', label: '500g', weightGrams: 500, price: 38900, mrp: 49000, stock: 45, isActive: true },
          { sku: 'OKH-HAL-1KG', label: '1kg Eco-Pack', weightGrams: 1000, price: 72000, mrp: 92000, stock: 25, isActive: true },
        ],
        isFeatured: true,
        status: 'published',
        ratingAvg: 4.9,
        ratingCount: 128,
      },
      {
        name: 'Kashmiri Degi Mirch Powder',
        hindiName: 'कश्मीरी देगी मिर्च पाउडर',
        slug: 'kashmiri-degi-mirch-powder',
        category: catMap['spices'],
        shortDescription: 'Naturally vibrant scarlet red chilli with gentle warmth and rich aromatic sweetness.',
        description: 'Sun-ripened Kashmiri chillies are de-stemmed and cold-pounded under traditional stone rollers. Unlike harsh hot chillies, our Kashmiri Degi Mirch gives curries, gravies, and marinades a stunning natural crimson hue and rich flavor with a mild, delightful heat suitable for the entire family.',
        ingredients: '100% Pure Whole Kashmiri Chillies.',
        nutrition: [
          { label: 'Energy', value: '318 kcal / 100g' },
          { label: 'Vitamin C', value: '143 mg' },
          { label: 'Protein', value: '12.0g' },
          { label: 'Dietary Fiber', value: '27.2g' },
        ],
        howToUse: 'Add to hot oil or ghee along with onions or tomatoes to extract the rich natural red color.',
        storage: 'Seal tightly in a container away from moisture to retain vibrant scarlet hue.',
        features: ['Vibrant Natural Red Color', 'Mild Family-Friendly Heat', 'Zero Added Sudan Dyes', 'Stone Ground'],
        suitableFor: ['Butter Chicken / Paneer Gravies', 'Rogan Josh', 'Tandoori Marinades'],
        isVeg: true,
        images: [
          {
            url: '/images/products/kashmiri-degi-mirch.jpg',
            alt: 'OKHARIINDIA Kashmiri Degi Mirch Powder Packaging',
          },
          {
            url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
            alt: 'Vibrant Kashmiri Red Chilli Powder in brass bowl',
          },
        ],
        variants: [
          { sku: 'OKH-MIR-100', label: '100g', weightGrams: 100, price: 9900, mrp: 12500, stock: 110, isActive: true },
          { sku: 'OKH-MIR-200', label: '200g', weightGrams: 200, price: 18500, mrp: 24000, stock: 95, isActive: true },
          { sku: 'OKH-MIR-500', label: '500g', weightGrams: 500, price: 42000, mrp: 55000, stock: 30, isActive: true },
        ],
        isFeatured: true,
        status: 'published',
        ratingAvg: 4.8,
        ratingCount: 94,
      },
      {
        name: 'Royal Shahi Garam Masala',
        hindiName: 'शाही गरम मसाला',
        slug: 'royal-shahi-garam-masala',
        category: catMap['spices'],
        shortDescription: 'Master blend of 16 hand-roasted royal whole spices, cinnamon, mace, and cloves.',
        description: 'An heirloom North Indian formulation passed through generations. We slow dry-roast green cardamom, black cardamom, cloves, cinnamon, mace, nutmeg, star anise, and peppercorns before gentle crushing. It infuses any vegetable, dal, or curry with an intoxicating royal aroma.',
        ingredients: 'Coriander, Cumin, Black Peppercorns, Cinnamon, Black Cardamom, Green Cardamom, Cloves, Mace, Nutmeg, Bay Leaf, Star Anise.',
        nutrition: [
          { label: 'Energy', value: '340 kcal / 100g' },
          { label: 'Essential Oils', value: 'Natural Rich' },
          { label: 'Dietary Fiber', value: '25.5g' },
        ],
        howToUse: 'Sprinkle 1/2 tsp at the final stage of cooking to release its royal bouquet of aromas.',
        storage: 'Store in glass or tin container. Do not expose to heat or steam.',
        features: ['16 Slow-Roasted Spices', 'No Fillers or Starches', 'Ancestral Royal Recipe'],
        suitableFor: ['Curries', 'Biryani', 'Dal Makhani', 'Rich Gravies'],
        isVeg: true,
        images: [
          {
            url: '/images/products/royal-shahi-garam-masala.jpg',
            alt: 'OKHARIINDIA Royal Shahi Garam Masala Packaging',
          },
          {
            url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
            alt: 'Royal Garam Masala with whole spices',
          },
        ],
        variants: [
          { sku: 'OKH-GM-100', label: '100g', weightGrams: 100, price: 14900, mrp: 18000, stock: 60, isActive: true },
          { sku: 'OKH-GM-200', label: '200g', weightGrams: 200, price: 27900, mrp: 34000, stock: 40, isActive: true },
        ],
        isFeatured: true,
        status: 'published',
        ratingAvg: 5.0,
        ratingCount: 88,
      },
      {
        name: 'Rajasthani Coriander Powder (Dhaniya)',
        hindiName: 'राजस्थानी धनिया पाउडर',
        slug: 'rajasthani-coriander-powder',
        category: catMap['spices'],
        shortDescription: 'Fragrant green-tinted coriander seeds from Ramganj Mandi, packed with natural citrus notes.',
        description: 'Sourced directly from the premier coriander growing district of Ramganj Mandi in Rajasthan. The plump, green coriander seeds are sorted, gently cleaned, and ground at low temperatures so the delicate citrusy volatile oils do not dissipate.',
        ingredients: '100% Pure Whole Coriander Seeds.',
        nutrition: [
          { label: 'Energy', value: '298 kcal / 100g' },
          { label: 'Protein', value: '12.3g' },
          { label: 'Dietary Fiber', value: '41.9g' },
        ],
        howToUse: 'A staple base for every Indian curry and lentil preparation.',
        storage: 'Keep in an airtight jar in a cool pantry.',
        features: ['Cold Ground Process', 'Intense Citrus Aroma', 'Pure & Unadulterated'],
        suitableFor: ['Everyday Sabzi & Gravies', 'Chutneys', 'Marinades'],
        isVeg: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80',
            alt: 'Coriander seeds and fine dhaniya powder',
          },
        ],
        variants: [
          { sku: 'OKH-DHN-100', label: '100g', weightGrams: 100, price: 6900, mrp: 8500, stock: 150, isActive: true },
          { sku: 'OKH-DHN-200', label: '200g', weightGrams: 200, price: 12900, mrp: 16000, stock: 80, isActive: true },
          { sku: 'OKH-DHN-500', label: '500g', weightGrams: 500, price: 28900, mrp: 37500, stock: 50, isActive: true },
        ],
        isFeatured: false,
        status: 'published',
        ratingAvg: 4.7,
        ratingCount: 52,
      },
      {
        name: 'Slow-Roasted Himalayan Salt Makhana',
        hindiName: 'हिमालयन सॉल्ट रोस्टेड मखाना',
        slug: 'himalayan-salt-roasted-makhana',
        category: catMap['makhana'],
        shortDescription: 'Super-crunchy jumbo fox nuts tossed in organic cold-pressed oil and crushed pink salt.',
        description: 'Hand-picked Grade-A jumbo fox nuts sourced from the fresh wetland ponds of Bihar. Air-roasted gently without excess oil and seasoned delicately with mineral-rich Himalayan pink rock salt. A clean, guilt-free high-protein super snack.',
        ingredients: 'Jumbo Fox Nuts (Makhana), Cold-Pressed Safflower Oil, Himalayan Pink Rock Salt.',
        nutrition: [
          { label: 'Protein', value: '9.7g / 100g' },
          { label: 'Calcium', value: '60 mg' },
          { label: 'Cholesterol', value: '0 mg' },
          { label: 'Calories', value: '347 kcal' },
        ],
        howToUse: 'Ready to eat anytime snack. Perfect companion for evening chai or pre-workout energy.',
        storage: 'Reseal the pouch immediately after eating to prevent loss of crisp crunch.',
        features: ['Jumbo Grade-A Size', 'Non-Fried', 'Low Glycemic Index', 'Gluten Free'],
        suitableFor: ['Weight Watchers', 'Children Snack', 'Fasting / Vrat'],
        isVeg: true,
        images: [
          {
            url: '/images/products/himalayan-salt-makhana.jpg',
            alt: 'OKHARIINDIA Himalayan Salt Roasted Makhana Packaging',
          },
          {
            url: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80',
            alt: 'Crispy roasted makhana bowl',
          },
        ],
        variants: [
          { sku: 'OKH-MAK-SALT-70', label: '70g Pouch', weightGrams: 70, price: 14900, mrp: 18000, stock: 75, isActive: true },
          { sku: 'OKH-MAK-SALT-150', label: '150g Tub', weightGrams: 150, price: 28900, mrp: 35000, stock: 45, isActive: true },
        ],
        isFeatured: true,
        status: 'published',
        ratingAvg: 4.9,
        ratingCount: 112,
      },
      {
        name: 'Zesty Peri Peri Crunch Makhana',
        hindiName: 'पेरी पेरी मखाना क्रंच',
        slug: 'zesty-peri-peri-crunch-makhana',
        category: catMap['makhana'],
        shortDescription: 'Tangy, spicy, and irresistible roasted lotus pops dusted in artisanal peri-peri herbs.',
        description: 'For those who love bold, exciting flavors! We coat roasted lotus seeds in a mouth-watering dry rub of red chilli, lemon juice crystals, garlic powder, and Mediterranean herbs. Delivers maximum flavor with zero junk oil.',
        ingredients: 'Fox Nuts (Makhana), Cold-Pressed Edible Oil, Spices & Condiments (Red Chilli, Garlic, Onion, Dried Mango, Oregano), Citric Acid, Himalayan Salt.',
        nutrition: [
          { label: 'Protein', value: '9.2g / 100g' },
          { label: 'Dietary Fiber', value: '7.8g' },
          { label: 'Trans Fat', value: '0g' },
        ],
        howToUse: 'Open and munch directly. Fantastic with cold drinks or evening tea.',
        storage: 'Keep container airtight.',
        features: ['Bold Tangy Flavor', 'Zero Trans Fat', 'Rich in Minerals', 'Smart Snacking'],
        suitableFor: ['Tea-Time Snacking', 'Party Bowls', 'Late Night Cravings'],
        isVeg: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80',
            alt: 'Peri Peri seasoned makhana',
          },
        ],
        variants: [
          { sku: 'OKH-MAK-PERI-70', label: '70g Pouch', weightGrams: 70, price: 15900, mrp: 19500, stock: 90, isActive: true },
          { sku: 'OKH-MAK-PERI-150', label: '150g Tub', weightGrams: 150, price: 29900, mrp: 37500, stock: 50, isActive: true },
        ],
        isFeatured: false,
        status: 'published',
        ratingAvg: 4.8,
        ratingCount: 67,
      },
      {
        name: 'Royal Spiced Kadak Chai Patti',
        hindiName: 'शाही मसाला कड़क चायपत्ती',
        slug: 'royal-spiced-kadak-chai-patti',
        category: catMap['tea'],
        shortDescription: 'High-grown Assam CTC granules infused with crushed green cardamom, ginger, and cloves.',
        description: 'The definitive Indian morning cup. We blend robust, full-bodied Assam CTC tea with whole spices freshly cracked: green cardamom from Idukki, warm dry ginger, sweet cinnamon, and cloves. Brews into a dark amber liquor with a rich lingering spice finish.',
        ingredients: 'Black CTC Tea Granules, Crushed Cardamom, Dried Ginger (Sonth), Cloves, Cinnamon.',
        nutrition: [
          { label: 'Antioxidants', value: 'High Polyphenols' },
          { label: 'Energy', value: 'Negligible (without milk/sugar)' },
        ],
        howToUse: 'Boil 1 cup water with 1 cup milk, add 1.5 tsp Chai Patti and simmer for 3-4 minutes. Strain and serve piping hot.',
        storage: 'Store in an airtight tea caddy away from strong smelling pantry items.',
        features: ['Real Whole Spices', 'Strong Kadak Liquor', 'Estate-Direct Assam'],
        suitableFor: ['Morning Vitality', 'Rainy Days', 'Chai Lovers'],
        isVeg: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
            alt: 'Steaming glass cup of Indian Masala Chai with whole spices',
          },
        ],
        variants: [
          { sku: 'OKH-TEA-250', label: '250g Jar', weightGrams: 250, price: 19900, mrp: 24900, stock: 80, isActive: true },
          { sku: 'OKH-TEA-500', label: '500g Value Pack', weightGrams: 500, price: 36900, mrp: 46000, stock: 65, isActive: true },
        ],
        isFeatured: true,
        status: 'published',
        ratingAvg: 4.9,
        ratingCount: 140,
      },
      {
        name: 'Organic Shade-Dried Moringa Leaf Powder',
        hindiName: 'ऑर्गेनिक सहजन (मोरिंगा) पाउडर',
        slug: 'organic-moringa-leaf-powder',
        category: catMap['wellness'],
        shortDescription: 'Nutrient-dense superfood powder hand-plucked and shade-dried to protect enzymes.',
        description: 'Revered in Ayurveda as the "Miracle Tree", our Moringa powder is harvested from pristine rural groves in South India. The leaves are washed in ozone-purified water and slow-dried in temperature-regulated shade to preserve vital Vitamins A, C, iron, and complete plant proteins.',
        ingredients: '100% Organic Shade-Dried Moringa Oleifera Leaves.',
        nutrition: [
          { label: 'Vitamin C', value: '7x of Oranges' },
          { label: 'Potassium', value: '3x of Bananas' },
          { label: 'Iron', value: '25x of Spinach' },
          { label: 'Protein', value: '27.1g / 100g' },
        ],
        howToUse: 'Mix 1 teaspoon daily into warm water, smoothies, green juices, or knead into roti dough.',
        storage: 'Keep sealed in a dark container in a cool spot.',
        features: ['Raw Superfood', 'Cold Shade-Dried', 'Zero Preservatives', 'Rich Plant Iron'],
        suitableFor: ['Daily Vitality', 'Post-Workout Smoothies', 'Immunity Boost'],
        isVeg: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
            alt: 'Moringa powder in ceramic bowl with green leaves',
          },
        ],
        variants: [
          { sku: 'OKH-MOR-100', label: '100g Pack', weightGrams: 100, price: 14900, mrp: 19900, stock: 45, isActive: true },
          { sku: 'OKH-MOR-250', label: '250g Pack', weightGrams: 250, price: 32900, mrp: 44000, stock: 30, isActive: true },
        ],
        isFeatured: false,
        status: 'published',
        ratingAvg: 4.8,
        ratingCount: 39,
      },
      {
        name: 'Idukki Bold Green Cardamom (8mm+ Pods)',
        hindiName: 'इदुक्की हरी छोटी इलायची',
        slug: 'idukki-bold-green-cardamom',
        category: catMap['premium'],
        shortDescription: 'Extra-jumbo aromatic green cardamom pods from the misty hills of Idukki, Kerala.',
        description: 'Known as the "Queen of Spices", our green cardamom is hand-sorted in Idukki, Kerala for diameter exceeding 8mm. Each pod is densely packed with dark, oily, highly fragrant seeds bursting with natural eucalyptol and terpinyl acetate.',
        ingredients: '100% Whole Green Cardamom (Elettaria cardamomum) Pods.',
        nutrition: [
          { label: 'Essential Oils', value: '> 8%' },
          { label: 'Aroma Profile', value: 'Sweet Camphorous Floral' },
        ],
        howToUse: 'Crush gently before adding to kheer, halwa, chai, biryani, or chew as a natural mouth freshener.',
        storage: 'Airtight glass container away from direct sunlight.',
        features: ['8mm+ Extra Bold Size', 'Natural Deep Green', 'Intense Essential Oils'],
        suitableFor: ['Indian Sweets & Desserts', 'Gourmet Biryanis', 'Daily Chai'],
        isVeg: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80',
            alt: 'Whole green cardamom pods',
          },
        ],
        variants: [
          { sku: 'OKH-ELA-50', label: '50g Box', weightGrams: 50, price: 29900, mrp: 38000, stock: 65, isActive: true },
          { sku: 'OKH-ELA-100', label: '100g Box', weightGrams: 100, price: 54900, mrp: 69000, stock: 40, isActive: true },
          { sku: 'OKH-ELA-250', label: '250g Gift Tin', weightGrams: 250, price: 129900, mrp: 160000, stock: 20, isActive: true },
        ],
        isFeatured: true,
        status: 'published',
        ratingAvg: 5.0,
        ratingCount: 105,
      },
      {
        name: 'Natural Himalayan Mineral Drinking Water',
        hindiName: 'प्राकृतिक हिमालयन मिनरल जल',
        slug: 'natural-himalayan-mineral-drinking-water',
        category: catMap['water'],
        shortDescription: 'Pure pristine spring water enriched naturally by subterranean Himalayan rock strata.',
        description: 'Collected directly at high-altitude pristine springs in the foothills of the Himalayas. Naturally filtered through layers of mountain rock over decades, delivering an optimal neutral pH and balanced calcium, magnesium, and essential trace minerals.',
        ingredients: 'Natural Himalayan Mineral Spring Water.',
        nutrition: [
          { label: 'pH Level', value: '7.8 Natural Alkaline' },
          { label: 'TDS', value: '180 - 220 mg/L' },
          { label: 'Calcium', value: '38 mg/L' },
          { label: 'Magnesium', value: '14 mg/L' },
        ],
        howToUse: 'Enjoy chilled or at ambient temperature for pure mountain hydration.',
        storage: 'Store in a cool and hygienic area away from direct sunlight.',
        features: ['Natural Spring Source', 'pH 7.8 Alkaline', 'Zero Added Chemicals', 'Eco-Conscious Packaging'],
        suitableFor: ['Daily Refreshment', 'Fine Dining', 'B2B & Corporate Events'],
        isVeg: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
            alt: 'Glass of crystal clear natural spring water',
          },
        ],
        variants: [
          { sku: 'OKH-WAT-500ML', label: '500ml Glass Bottle', weightGrams: 500, price: 4000, mrp: 5000, stock: 200, isActive: true },
          { sku: 'OKH-WAT-1L', label: '1L Glass Bottle', weightGrams: 1000, price: 7500, mrp: 9000, stock: 150, isActive: true },
          { sku: 'OKH-WAT-CASE', label: 'Case of 12 (500ml)', weightGrams: 6000, price: 44000, mrp: 55000, stock: 35, isActive: true },
        ],
        isFeatured: false,
        status: 'published',
        ratingAvg: 4.9,
        ratingCount: 31,
      },
    ];

    const products = await Product.insertMany(productsData);
    console.log(`✅ Seeded ${products.length} Products`);

    // 5. Seed Sample Enquiries
    const sampleEnquiries = [
      {
        type: 'gifting',
        name: 'Rajesh Mehra',
        mobile: '+91 98200 44556',
        email: 'rajesh.mehra@tataconsultancy.example.com',
        company: 'Apex Tech Solutions',
        message: 'Looking for 250 customized Diwali festive gift hampers containing Lakadong Haldi, Green Cardamom, and Roasted Makhana for our leadership team.',
        status: 'new',
      },
      {
        type: 'distributor',
        name: 'Suresh Kumar Agrawal',
        mobile: '+91 94140 12345',
        email: 'agrawal.distributors@example.com',
        company: 'Agrawal FMCG Wholesalers (Jaipur)',
        message: 'We distribute premium organic food products across 180 supermarkets in Rajasthan. We would like to explore distributorship for OKHARIINDIA spices and makhana.',
        status: 'contacted',
        notes: 'Called Suresh on Nov 18. Shared product catalog and wholesale rate sheet. Follow up scheduled for next Monday.',
      },
      {
        type: 'contact',
        name: 'Pooja Bhatt',
        mobile: '+91 97110 99887',
        email: 'pooja.b@example.com',
        message: 'Can I purchase your 8mm+ green cardamom in bulk 5kg packaging for our boutique bakery?',
        status: 'new',
      },
    ];

    await Enquiry.insertMany(sampleEnquiries);
    console.log(`✅ Seeded ${sampleEnquiries.length} Sample Enquiries`);

    // 7. Seed Sample Orders
    const sampleOrder = await Order.create({
      orderNumber: 'OKH-261120-0001',
      user: customer._id,
      customer: {
        name: 'Aditi Sharma',
        email: 'aditi@example.com',
        phone: '+91 98111 22334',
      },
      items: [
        {
          product: products[0]._id,
          sku: 'OKH-HAL-200',
          name: products[0].name,
          variantLabel: '200g',
          image: products[0].images[0].url,
          price: 16500, // ₹165
          qty: 2,
        },
        {
          product: products[4]._id,
          sku: 'OKH-MAK-SALT-70',
          name: products[4].name,
          variantLabel: '70g Pouch',
          image: products[4].images[0].url,
          price: 14900, // ₹149
          qty: 3,
        },
        {
          product: products[8]._id,
          sku: 'OKH-ELA-50',
          name: products[8].name,
          variantLabel: '50g Box',
          image: products[8].images[0].url,
          price: 29900, // ₹299
          qty: 1,
        },
      ],
      shippingAddress: {
        name: 'Aditi Sharma',
        phone: '+91 98111 22334',
        line1: 'Flat 402, Heritage Greens Apartments, Sector 15',
        line2: 'Near Central Market',
        city: 'Noida',
        state: 'Uttar Pradesh',
        pincode: '201301',
      },
      subtotal: 107600, // ₹1,076
      deliveryCharge: 0, // Free (> ₹999)
      codFee: 0,
      discount: 0,
      total: 107600, // ₹1,076
      payment: {
        method: 'razorpay',
        status: 'paid',
        razorpayOrderId: 'order_rzp_mock_1001',
        razorpayPaymentId: 'pay_rzp_mock_9999',
        paidAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
      status: 'packed',
      tracking: {
        courier: 'BlueDart Express',
        number: 'BLD897654321IN',
        url: 'https://bluedart.com',
      },
      adminNotes: 'Customer requested eco-friendly packaging if possible.',
      statusHistory: [
        { status: 'placed', at: new Date(Date.now() - 24 * 60 * 60 * 1000), by: 'system' },
        { status: 'packed', at: new Date(Date.now() - 12 * 60 * 60 * 1000), by: admin.email },
      ],
    });

    console.log(`✅ Seeded Sample Order (${sampleOrder.orderNumber})`);
    console.log('🎉 Database seeding completed successfully!');
  } catch (err) {
    console.error('Error during database seeding:', err);
  }
};

// If run directly via `node src/scripts/seed.js`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  (async () => {
    await connectDB();
    await seedDatabase(true);
    process.exit(0);
  })();
}

