const mongoose = require('mongoose');

const ALLOWED_BRANDS = ['Apple', 'Samsung', 'Sony', 'Dell', 'Lenovo'];
const ALLOWED_TYPES = ['Phone', 'Laptop', 'Headphones'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    brand: { type: String, required: true, enum: ALLOWED_BRANDS },
    type: { type: String, required: true, enum: ALLOWED_TYPES },
    price: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, default: '' },
    description: { type: String, default: '', maxlength: 800 },
    isFavorited: { type: Boolean, default: false }
  },
  { timestamps: true }
);

productSchema.statics.ALLOWED_BRANDS = ALLOWED_BRANDS;
productSchema.statics.ALLOWED_TYPES = ALLOWED_TYPES;

module.exports = mongoose.model('Product', productSchema);
