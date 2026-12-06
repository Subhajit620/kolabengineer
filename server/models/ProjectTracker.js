import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['done', 'in-progress', 'pending'],
      default: 'pending',
    },
  },
  { _id: false }
);

const projectTrackerSchema = new mongoose.Schema(
  {
    trackingCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    projectTitle: { type: String, required: true, trim: true },
    clientName: { type: String, required: true, trim: true },
    domain: {
      type: String,
      enum: ['electronics', 'it', 'marketing', 'iot', 'robotics', 'ai', 'cad'],
      default: 'it',
    },
    currentStage: { type: String, default: 'Discovery & Architecture', trim: true },
    progress: { type: Number, default: 25, min: 0, max: 100 },
    estimatedDelivery: { type: String, default: '2–3 weeks', trim: true },
    latestUpdate: { type: String, default: 'Kickoff completed and initial scope confirmed.', trim: true },
    milestones: { type: [milestoneSchema], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('ProjectTracker', projectTrackerSchema);
