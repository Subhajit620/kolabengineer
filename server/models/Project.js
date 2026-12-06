import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, sparse: true },
    tagline: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    domain: {
      type: String,
      enum: ['electronics', 'it', 'marketing', 'iot', 'robotics', 'ai', 'cad'],
      required: true,
    },
    category: { type: String, required: true },
    listingType: {
      type: String,
      enum: ['ready-project', 'hire-template'],
      default: 'ready-project',
    },
    price: { type: Number, required: true, min: 0 },
    deliveryDays: { type: Number, default: 1 },
    rating: { type: Number, default: 4.9 },
    reviewsCount: { type: Number, default: 12 },
    salesCount: { type: Number, default: 0 },
    techStack: [{ type: String }],
    deliverables: [{ type: String }],
    hardwareSpecs: {
      mcu: { type: String, default: '' },
      voltage: { type: String, default: '' },
      pcbLayers: { type: String, default: '' },
    },
    demoUrl: { type: String, default: '', trim: true },
    repoUrl: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '', trim: true },
    accent: { type: String, default: 'indigo' },
    featured: { type: Boolean, default: false },
    seller: {
      id: { type: String },
      name: { type: String, required: true },
      title: { type: String, default: 'Verified Engineer' },
      rating: { type: Number, default: 4.9 },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);
