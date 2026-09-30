import express from 'express';

const router = express.Router();

// Shelves feature is discontinued
router.get('/', (req, res) => {
  res.json({ success: true, data: [] });
});

export default router;
