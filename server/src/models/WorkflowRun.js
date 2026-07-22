import mongoose from 'mongoose';

const workflowRunSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  workspaceId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  type: { type: String, enum: ['ask', 'summarize', 'compare', 'meeting_action_items', 'research_brief'], required: true },
  status: { type: String, enum: ['queued', 'running', 'completed', 'failed'], default: 'queued' },
  title: String, input: { type: Object, default: {} }, output: { type: Object, default: {} },
  citations: { type: [Object], default: [] }, evaluation: { type: Object, default: {} }, trace: { type: [Object], default: [] }
}, { timestamps: true, versionKey: false });

export default mongoose.models.WorkflowRun || mongoose.model('WorkflowRun', workflowRunSchema);
