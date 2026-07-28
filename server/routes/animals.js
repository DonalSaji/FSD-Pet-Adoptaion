const express = require('express');
const router = express.Router();
const db = require('../db/database');

const VALID_CATEGORIES = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Fish', 'Other'];
const VALID_STATUSES = ['available', 'pending', 'adopted'];
const VALID_GENDERS = ['male', 'female'];

function validateAnimal(body, { partial = false } = {}) {
  const errors = [];
  const { name, category, breed, age, gender, status } = body;

  if (!partial || name !== undefined) {
    if (!name || typeof name !== 'string' || !name.trim()) {
      errors.push('Animal name is required.');
    }
  }
  if (!partial || category !== undefined) {
    if (!category || !VALID_CATEGORIES.includes(category)) {
      errors.push(`Category is required and must be one of: ${VALID_CATEGORIES.join(', ')}.`);
    }
  }
  if (!partial || breed !== undefined) {
    if (!breed || typeof breed !== 'string' || !breed.trim()) {
      errors.push('Breed is required.');
    }
  }
  if (!partial || age !== undefined) {
    if (!age || typeof age !== 'string' || !age.trim()) {
      errors.push('Age is required (e.g. "2 years").');
    }
  }
  if (gender !== undefined && !VALID_GENDERS.includes(gender)) {
    errors.push(`Gender must be one of: ${VALID_GENDERS.join(', ')}.`);
  }
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}.`);
  }

  return errors;
}

// ---------- READ: all animals (optional ?status= filter) ----------
router.get('/', (req, res) => {
  try {
    const { status, category } = req.query;
    let query = 'SELECT * FROM animals';
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }
    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY addedAt DESC';

    const animals = db.prepare(query).all(...params);
    res.json({ success: true, data: animals });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch animals.' });
  }
});

// ---------- READ: single animal ----------
router.get('/:id', (req, res) => {
  try {
    const animal = db.prepare('SELECT * FROM animals WHERE id = ?').get(req.params.id);
    if (!animal) return res.status(404).json({ success: false, message: 'Animal not found.' });
    res.json({ success: true, data: animal });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch animal.' });
  }
});

// ---------- CREATE: add a new animal ----------
router.post('/', (req, res) => {
  const errors = validateAnimal(req.body);
  if (errors.length) {
    return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  }

  try {
    const { name, category, breed, age, gender, description, image, status, id } = req.body;
    const animalId = id && String(id).trim() ? String(id).trim() : `PET-${Date.now()}`;

    const existing = db.prepare('SELECT id FROM animals WHERE id = ?').get(animalId);
    if (existing) {
      return res.status(409).json({ success: false, message: 'An animal with this ID already exists.' });
    }

    db.prepare(`
      INSERT INTO animals (id, name, category, breed, age, gender, description, image, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      animalId,
      name.trim(),
      category,
      breed.trim(),
      age.trim(),
      gender || 'male',
      description || null,
      image || null,
      status || 'available'
    );

    const newAnimal = db.prepare('SELECT * FROM animals WHERE id = ?').get(animalId);
    res.status(201).json({ success: true, message: `${name} was added successfully.`, data: newAnimal });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to add animal.' });
  }
});

// ---------- UPDATE: edit an animal (full or partial, e.g. just status) ----------
router.put('/:id', (req, res) => {
  const errors = validateAnimal(req.body, { partial: true });
  if (errors.length) {
    return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  }

  try {
    const existing = db.prepare('SELECT * FROM animals WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Animal not found.' });

    const merged = { ...existing, ...req.body };
    db.prepare(`
      UPDATE animals
      SET name = ?, category = ?, breed = ?, age = ?, gender = ?, description = ?, image = ?, status = ?
      WHERE id = ?
    `).run(
      merged.name,
      merged.category,
      merged.breed,
      merged.age,
      merged.gender,
      merged.description,
      merged.image,
      merged.status,
      req.params.id
    );

    const updated = db.prepare('SELECT * FROM animals WHERE id = ?').get(req.params.id);
    res.json({ success: true, message: `${updated.name} was updated successfully.`, data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update animal.' });
  }
});

// ---------- DELETE: remove an animal ----------
router.delete('/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM animals WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Animal not found.' });

    db.prepare('DELETE FROM animals WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: `${existing.name} was removed successfully.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to delete animal.' });
  }
});

module.exports = router;
