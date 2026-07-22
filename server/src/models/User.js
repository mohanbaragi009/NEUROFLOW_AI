import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: false }, versionKey: false });

export default mongoose.models.User || mongoose.model('User', userSchema);
