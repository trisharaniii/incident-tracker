const mongoose = require('mongoose');
const Incident = require('../models/Incident');

const ALLOWED_SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const ALLOWED_STATUSES = ['OPEN', 'INVESTIGATING', 'RESOLVED'];

exports.listIncidents = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ALLOWED_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.severity && ALLOWED_SEVERITIES.includes(req.query.severity)) {
      filter.severity = req.query.severity;
    }
    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.json(incidents);
  } catch (err) {
    next(err);
  }
};

exports.createIncident = async (req, res, next) => {
  try {
    const { title, serviceName, severity, status, summary } = req.body;
    if (!title || !serviceName || !summary) {
      return res.status(400).json({ message: 'title, serviceName, and summary are required' });
    }
    const incident = await Incident.create({ title, serviceName, severity, status, summary });
    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};

exports.updateIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid incident ID' });
    }
    const updates = {};
    for (const key of ['title', 'serviceName', 'severity', 'status', 'summary']) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const incident = await Incident.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

exports.deleteIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid incident ID' });
    }
    const incident = await Incident.findByIdAndDelete(id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
};
