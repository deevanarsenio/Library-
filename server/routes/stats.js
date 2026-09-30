import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// GET overview statistics
router.get('/', (req, res) => {
  try {
    const stats = db.getStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST reset to seed data
router.post('/reset-seed', (req, res) => {
  try {
    import('../db/seed.js').then((module) => {
      module.seedData();
      res.json({ success: true, message: 'Database reset to default seed data' });
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
