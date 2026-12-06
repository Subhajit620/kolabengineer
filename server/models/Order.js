import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    buyerName: { type: String, required: true },
    buyerEmail: { type: String, required: true },
    items: [
      {
        projectId: { type: String, required: true },
        title: { type: String, required: true },
        domain: { type: String, required: true },
        price: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['confirmed', 'delivered'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
