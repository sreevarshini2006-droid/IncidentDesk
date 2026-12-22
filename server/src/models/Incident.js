import mongoose from 'mongoose';

export const SEVERITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['Open', 'In Progress', 'Resolved'];

export default mongoose.model('Incident', new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  severity: { type: String, enum: SEVERITIES, default: 'Low' },
  status: { type: String, enum: STATUSES, default: 'Open' },
  assignee: { type: String, trim: true, maxlength: 60, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true }));
