const express = require('express');
const router = express.Router();
const db = require('../db/database');

const VALID_ADOPTION_STATUSES = ['open', 'pending', 'taken'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateAdoption(body) {
  const errors = [];
  const { category, breed, petId, adoptionStatus, description, ownerName, phone, email, address } = body;

  if (!category || !category.trim()) errors.push('Category is required.');
  if (!breed || !breed.trim()) errors.push('Breed is required.');
  if (!petId || !petId.trim()) errors.push('Pet ID is required.');
  if (!description || !description.trim()) errors.push('Description is required.');
  if (!ownerName || !ownerName.trim()) errors.push('Owner name is required.');
  if (!phone || !phone.trim()) errors.push('Phone number is required.');
  if (!address || !address.trim()) errors.push('Address is required.');
  if (!email || !EMAIL_RE.test(email)) errors.push('A valid email address is required.');
  if (adoptionStatus !== undefined && !VALID_ADOPTION_STATUSES.includes(adoptionStatus)) {
    errors.push(`Adoption status must be one of: ${VALID_ADOPTION_STATUSES.join(', ')}.`);
  }

  return errors;
}

// ---------- READ: all adoption applications ----------
router.get('/', (req, res) => {
  try {
    const adoptions = db.prepare('SELECT * FROM adoptions ORDER BY submittedAt DESC').all();
    res.json({ success: true, data: adoptions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch adoption applications.' });
  }
});

// ---------- CREATE: submit a new adoption application ----------
router.post('/', (req, res) => {
  const errors = validateAdoption(req.body);
  if (errors.length) {
    return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  }

  try {
    const { category, breed, petId, adoptionStatus, description, ownerName, phone, email, address } = req.body;
    const stmt = db.prepare(`
      INSERT INTO adoptions (category, breed, petId, adoptionStatus, description, ownerName, phone, email, address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      category,
      breed,
      petId,
      adoptionStatus || 'pending',
      description,
      ownerName,
      phone,
      email,
      address
    );
    const newAdoption = db.prepare('SELECT * FROM adoptions WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({
      success: true,
      message: 'Adoption application submitted successfully.',
      data: newAdoption
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to submit adoption application.' });
  }
});

module.exports = router;
