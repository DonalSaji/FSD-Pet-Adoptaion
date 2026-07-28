const express = require('express');
const cors = require('cors');

const animalsRouter = require('./routes/animals');
const adoptionsRouter = require('./routes/adoptions');
const matchesRouter = require('./routes/matches');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.use('/api/animals', animalsRouter);
app.use('/api/adoptions', adoptionsRouter);
app.use('/api/matches', matchesRouter);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Pet Adoption API is running.' });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

app.listen(PORT, () => {
  console.log(`Pet Adoption API server running on http://localhost:${PORT}`);
});
