const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    street: { type: String },
    city: { type: String },
    zipCode: { type: String },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    user_type: { type: String, enum: ['customer', 'admin'], required: true, default: 'customer' },
    address: { type: addressSchema },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
