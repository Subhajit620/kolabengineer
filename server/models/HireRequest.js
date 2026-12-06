import mongoose from 'mongoose';

const hireRequestSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, required: true, trim: true },
    clientPhone: { type: String, default: '', trim: true },
    projectTitle: { type: String, required: true, trim: true },
    domain: {
      type: String,
      enum: ['electronics', 'it', 'marketing', 'iot', 'robotics', 'ai', 'cad'],
      default: 'it',
    },
    budgetMin: { type: Number, default: null },
    budgetMax: { type: Number, default: null },
    budgetRange: { type: String, default: '', trim: true },
    timeline: { type: String, default: 'Flexible' },
    sourcePage: { type: String, default: '/contact', trim: true },
    utmSource: { type: String, default: '', trim: true },
    utmMedium: { type: String, default: '', trim: true },
    utmCampaign: { type: String, default: '', trim: true },
    referenceUrl: { type: String, default: '', trim: true },
    adminNotes: { type: String, default: '', trim: true },
    description: { type: String, required: true },
    requiredDeliverables: [{ type: String }],
    targetFreelancerId: { type: String, default: null },
    targetFreelancerName: { type: String, default: '' },
    status: {
      type: String,
      enum: ['open', 'in-review', 'accepted', 'completed'],
      default: 'open',
    },
  },
  { timestamps: true }
);

export default mongoose.model('HireRequest', hireRequestSchema);
