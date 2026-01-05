require('dotenv').config();
const mongoose = require('mongoose');
const { connectDb } = require('../config/db');
const Product = require('../models/Product');

function img(seed) {
  // Simple placeholder images (no auth required)
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/500/400`;
}

function makeProducts() {
  const brands = Product.ALLOWED_BRANDS;
  const types = Product.ALLOWED_TYPES;

  const products = [];
  let idx = 1;

  for (const brand of brands) {
    for (let i = 0; i < 6; i++) {
      const type = types[(idx - 1) % types.length];
      const name = `${brand} ${type} Model ${i + 1}`;
      const price = 99 + ((idx * 37) % 900); // deterministic-ish
      products.push({
        name,
        brand,
        type,
        price,
        imageUrl: img(name),
        description: `A reliable ${type.toLowerCase()} from ${brand}. Model ${i + 1} in our demo catalog.`,
        isFavorited: false
      });
      idx++;
    }
  }

  return products;
}

(async () => {
  try {
    await connectDb();
    await Product.deleteMany({});
    await Product.insertMany(makeProducts());

    console.log('Seeded 30 products successfully.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
})();
