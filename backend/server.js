require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

const connectDB = async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from .env');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
};

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) =>
  res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({
    server: 'Running',
    database:
      mongoose.connection.readyState === 1
        ? 'MongoDB Connected'
        : 'MongoDB Disconnected',
  })
);

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
app.use(require('./middleware/errorHandler'));

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Startup failed:', err.message);
    process.exit(1);
  }
})();