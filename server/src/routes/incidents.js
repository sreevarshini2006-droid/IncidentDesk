
import { Router } from 'express';
import mongoose from 'mongoose';
import Incident, { STATUSES, SEVERITIES } from '../models/Incident.js';
import { canMove } from '../statusRules.js';

const router = Router();

export const ownedStatusCountMatch = (userId) => ({
  createdBy: new mongoose.Types.ObjectId(userId)
});

// Only allow approved fields from the client
const pick = ({ title, description, severity, assignee } = {}) =>
  JSON.parse(JSON.stringify({ title, description, severity, assignee }));

// GET all incidents belonging to the logged-in user
router.get('/', async (req, res) => {
  const filter = { createdBy: req.userId };

  if (STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }

  if (SEVERITIES.includes(req.query.severity)) {
    filter.severity = req.query.severity;
  }

  const [items, groups] = await Promise.all([
    Incident.find(filter).sort('-createdAt'),
    Incident.aggregate([
      { $match: ownedStatusCountMatch(req.userId) },
      { $group: { _id: '$status', total: { $sum: 1 } } }
    ])
  ]);

  res.json({
    items,
    counts: Object.fromEntries(
      groups.map((g) => [g._id, g.total])
    )
  });
});

// CREATE a new incident
router.post('/', async (req, res) => {
  const incident = await Incident.create({
    ...pick(req.body),
    createdBy: req.userId
  });

  res.status(201).json(incident);
});

// UPDATE an incident belonging to the logged-in user
router.patch('/:id', async (req, res) => {
  const incident = await Incident.findOne({
    _id: req.params.id,
    createdBy: req.userId
  });

  if (!incident) {
    return res.status(404).json({
      message: 'Incident not found, or you do not own it'
    });
  }

  const { status } = req.body ?? {};

  if (status && !canMove(incident.status, status)) {
    return res.status(400).json({
      message: `Cannot move from ${incident.status} to ${status}`
    });
  }

  incident.set({
    ...pick(req.body),
    ...(status && { status })
  });

  res.json(await incident.save());
});

// DELETE an incident belonging to the logged-in user
router.delete('/:id', async (req, res) => {
  const deleted = await Incident.findOneAndDelete({
    _id: req.params.id,
    createdBy: req.userId
  });

  if (!deleted) {
    return res.status(404).json({
      message: 'Not found, or you did not create it'
    });
  }

  res.status(204).end();
});

export default router;
