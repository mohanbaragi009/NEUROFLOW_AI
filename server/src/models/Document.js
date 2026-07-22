import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  workspaceId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  originalName: String, storedName: String, mimeType: String, size: Number,
  fileType: { type: String, enum: ['pdf', 'docx', 'txt', 'md', 'csv', 'image'], required: true },
  status: { type: String, enum: ['uploaded', 'processing', 'ready', 'failed'], default: 'uploaded' },
  extractedText: { type: String, default: '' }, summary: { type: String, default: '' },
  pageCount: { type: Number, default: 0 }, metadata: { type: Object, default: {} }, processingError: String
}, { timestamps: true, versionKey: false });

export default mongoose.models.Document || mongoose.model('Document', documentSchema);
