import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      enum: ['admin', 'client', 'freelancer', 'both'],
      default: 'client',
    },
    title: { type: String, default: 'Independent Engineer' },
    discipline: {
      type: String,
      enum: [
        'Electronics & PCB',
        'IoT & Embedded',
        'IT & Full-Stack',
        'SEO & Digital Marketing',
        'Robotics & Automation',
        'AI & Data Science',
        'Mechanical & CAD',
      ],
      default: 'IT & Full-Stack',
    },
    hourlyRate: { type: Number, default: 35 },
    location: { type: String, default: 'Remote' },
    skills: [{ type: String }],
    bio: { type: String, default: '' },
    rating: { type: Number, default: 4.9 },
    completedProjects: { type: Number, default: 0 },
    available: { type: Boolean, default: true },
    verified: { type: Boolean, default: true },
    avatarColor: { type: String, default: '#042B5E' },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
