const Case = require('../models/Case');
const { asyncHandler } = require('../middleware/auth');

const populate = [
  { path: 'reportedBy', select: 'name' },
  { path: 'assignedTo', select: 'name' },
];
// allowed status moves once a rescuer owns the case
const NEXT = { Accepted: 'Rescued', Rescued: 'Released' };

exports.createCase = asyncHandler(async (req, res) => {
  const { animalType, description, location, urgency, imageUrl } = req.body;
  const c = await Case.create({ animalType, description, location, urgency, imageUrl, reportedBy: req.user._id });
  res.status(201).json(c);
});

exports.getCases = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.urgency) filter.urgency = req.query.urgency;
  const cases = await Case.find(filter).sort({ createdAt: -1 }).populate(populate);
  res.json(cases);
});

exports.getMyCases = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'rescuer' ? { assignedTo: req.user._id } : { reportedBy: req.user._id };
  res.json(await Case.find(filter).sort({ createdAt: -1 }).populate(populate));
});

exports.getCase = asyncHandler(async (req, res) => {
  const c = await Case.findById(req.params.id).populate(populate);
  if (!c) return res.status(404).json({ message: 'Case not found' });
  res.json(c);
});

exports.acceptCase = asyncHandler(async (req, res) => {
  const c = await Case.findById(req.params.id);
  if (!c) return res.status(404).json({ message: 'Case not found' });
  if (c.status !== 'Reported') return res.status(400).json({ message: 'Case already taken' });
  c.status = 'Accepted';
  c.assignedTo = req.user._id;
  await c.save();
  res.json(c);
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const c = await Case.findById(req.params.id);
  if (!c) return res.status(404).json({ message: 'Case not found' });
  if (String(c.assignedTo) !== String(req.user._id))
    return res.status(403).json({ message: 'This case is assigned to another rescuer' });
  if (NEXT[c.status] !== req.body.status)
    return res.status(400).json({ message: `Cannot move from ${c.status} to ${req.body.status}` });
  c.status = req.body.status;
  await c.save();
  res.json(c);
});
