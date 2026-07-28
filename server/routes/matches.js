const express = require('express');
const router = express.Router();
const db = require('../db/database');

// ---------- READ: all matches ----------
router.get('/', (req, res) => {
  try {
    const matches = db.prepare('SELECT * FROM matches ORDER BY matchedAt DESC').all();
    res.json({ success: true, data: matches });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch matches.' });
  }
});

// ---------- CREATE: record a new match ----------
router.post('/', (req, res) => {
  const { animalId, name, category, breed, age, gender, description, image } = req.body;

  if (!animalId) {
    return res.status(400).json({ success: false, message: 'animalId is required to record a match.' });
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO matches (animalId, name, category, breed, age, gender, description, image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(animalId, name, category, breed, age, gender, description, image);
    const newMatch = db.prepare('SELECT * FROM matches WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, message: `It's a match with ${name}!`, data: newMatch });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to record match.' });
  }
});

// ---------- DELETE: clear a single match (used when resetting a swipe session) ----------
router.delete('/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM matches WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Match not found.' });
    db.prepare('DELETE FROM matches WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: 'Match removed.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to delete match.' });
  }
});

module.exports = router;
