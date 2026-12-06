import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    role: { type: String, default: 'Founder', trim: true },
    company: { type: String, default: '', trim: true },
    service: { type: String, default: 'Web & App Development', trim: true },
    quote: { type: String, required: true, trim: true },
    outcome: { type: String, default: '', trim: true },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Testimonial', testimonialSchema);
