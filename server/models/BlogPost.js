import mongoose from 'mongoose';

const blogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    metaTitle: { type: String, default: '', trim: true },
    metaDescription: { type: String, default: '', trim: true },
    focusKeyword: { type: String, default: '', trim: true },
    coverImage: { type: String, default: '', trim: true },
    coverImageAlt: { type: String, default: '', trim: true },
    faqs: [
      {
        question: { type: String, trim: true },
        answer: { type: String, trim: true },
      },
    ],
    category: {
      type: String,
      enum: ['Web & Apps', 'SEO & Marketing', 'Electronics & PCB', 'IoT & Embedded', 'Robotics'],
      default: 'Web & Apps',
    },
    tags: [{ type: String }],
    readTime: { type: String, default: '4 min read' },
    author: { type: String, default: 'Kolab Engineer Team' },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

blogPostSchema.index({ published: 1, createdAt: -1 });

export default mongoose.model('BlogPost', blogPostSchema);
