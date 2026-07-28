const Database = require('better-sqlite3');
const path = require('path');

// Single-file SQLite database - lives at server/db/petadoption.db
const dbPath = path.join(__dirname, 'petadoption.db');
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

// ---------- Schema ----------

// Animals = the pets available for adoption (the "Add Animal" tab in the UI)
db.exec(`
  CREATE TABLE IF NOT EXISTS animals (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    breed TEXT NOT NULL,
    age TEXT NOT NULL,
    gender TEXT NOT NULL DEFAULT 'male',
    description TEXT,
    image TEXT,
    status TEXT NOT NULL DEFAULT 'available',
    addedAt TEXT DEFAULT (datetime('now'))
  )
`);

// Adoptions = submitted adoption applications (the "Adoption Form" tab)
db.exec(`
  CREATE TABLE IF NOT EXISTS adoptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    breed TEXT NOT NULL,
    petId TEXT NOT NULL,
    adoptionStatus TEXT NOT NULL DEFAULT 'open',
    description TEXT,
    ownerName TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT NOT NULL,
    submittedAt TEXT DEFAULT (datetime('now'))
  )
`);

// Matches = pets "matched" in the swipe/Tinder tab. We keep a snapshot of the
// animal's details at match time (mirrors what the old localStorage code did)
// plus the animalId as a reference back to the live animal record.
db.exec(`
  CREATE TABLE IF NOT EXISTS matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    animalId TEXT NOT NULL,
    name TEXT,
    category TEXT,
    breed TEXT,
    age TEXT,
    gender TEXT,
    description TEXT,
    image TEXT,
    matchedAt TEXT DEFAULT (datetime('now'))
  )
`);

// ---------- Seed data (only runs once, when the animals table is empty) ----------
const animalCount = db.prepare('SELECT COUNT(*) AS count FROM animals').get().count;
if (animalCount === 0) {
  const insert = db.prepare(`
    INSERT INTO animals (id, name, category, breed, age, gender, description, image, status)
    VALUES (@id, @name, @category, @breed, @age, @gender, @description, @image, @status)
  `);
  const seedAnimals = [
    {
      id: 'PET-SEED-001',
      name: 'Buddy',
      category: 'Dog',
      breed: 'Golden Retriever',
      age: '2 years',
      gender: 'male',
      description: 'Friendly and energetic, loves to play fetch and long walks.',
      image: 'https://images.unsplash.com/photo-1552053831-71594a27632d',
      status: 'available'
    },
    {
      id: 'PET-SEED-002',
      name: 'Whiskers',
      category: 'Cat',
      breed: 'Persian',
      age: '3 years',
      gender: 'female',
      description: 'Calm and affectionate lap cat who enjoys sunny windowsills.',
      image: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce',
      status: 'available'
    },
    {
      id: 'PET-SEED-003',
      name: 'Coco',
      category: 'Rabbit',
      breed: 'Holland Lop',
      age: '1 year',
      gender: 'female',
      description: 'Gentle and curious, loves fresh veggies and quiet cuddles.',
      image: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308',
      status: 'available'
    }
  ];
  seedAnimals.forEach((a) => insert.run(a));
  console.log('Seeded animals table with sample data.');
}

module.exports = db;
