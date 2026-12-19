const mongoose = require('mongoose');

const STATUSES = ['Reported', 'Accepted', 'Rescued', 'Released'];

const caseSchema = new mongoose.Schema(
  {
    animalType: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    location: { type: String, required: true, trim: true },
    urgency: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    imageUrl: { type: String, trim: true },
    status: { type: String, enum: STATUSES, default: 'Reported' },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Case', caseSchema);
module.exports.STATUSES = STATUSES;
