import mongoose from 'mongoose';

const chunkSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  workspaceId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  documentId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  chunkIndex: Number, text: String, tokenCountApprox: Number,
  embedding: { type: [Number], default: undefined }, metadata: { type: Object, default: {} }
}, { timestamps: true, versionKey: false });

export default mongoose.models.DocumentChunk || mongoose.model('DocumentChunk', chunkSchema);
