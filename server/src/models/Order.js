const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    size: { type: String },
    color: { type: String },
  },
  { _id: false }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    recipient: { type: String, required: true },
    phone: { type: String, required: true },
    zipCode: { type: String, required: true },
    address: { type: String, required: true },
    addressDetail: { type: String },
    memo: { type: String },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    items: { type: [orderItemSchema], required: true },

    itemsTotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0, default: 3000 },
    totalAmount: { type: Number, required: true, min: 0 },

    shippingAddress: { type: shippingAddressSchema, required: true },

    paymentMethod: {
      type: String,
      required: true,
      enum: ['card', 'bank_transfer', 'kakao_pay'],
    },
    paymentStatus: {
      type: String,
      required: true,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paidAt: { type: Date },

    status: {
      type: String,
      required: true,
      enum: ['주문완료', '결제완료', '배송준비', '배송중', '배송완료', '취소', '반품'],
      default: '주문완료',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
