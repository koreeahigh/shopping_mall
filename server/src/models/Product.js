const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ['남성', '여성', '악세서리'],
    },
    status: {
      type: String,
      required: true,
      enum: ['신상품', '재고있음'],
      default: '재고있음',
    },
    sizes: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    image: { type: String, required: true },
    extraImages: { type: [String], default: [] },
    description: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
