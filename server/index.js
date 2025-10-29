const path = require('path');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || 'https://jsonplaceholder.typicode.com';

// Mongo
const MONGODB_URI = process.env.MONGODB_URI || '';
let MessageModel = null;

async function connectMongo() {
  if (!MONGODB_URI) return; // optional
  await mongoose.connect(MONGODB_URI, { autoIndex: true });
  const messageSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }, { collection: 'messages' });
  MessageModel = mongoose.model('Message', messageSchema);
}

app.use(cors());
app.use(express.json());

// Static frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health
app.get('/api/health', (req, res) => {
  res.json({ ok: true, mongo: !!mongoose.connection.readyState, baseUrl: BASE_URL });
});

// Proxy sample API
app.get('/api/posts/:id', async (req, res) => {
  try {
    const r = await axios.get(`${BASE_URL}/posts/${req.params.id}`);
    res.json(r.data);
  } catch (e) {
    res.status(502).json({ error: 'Upstream error', detail: String(e) });
  }
});

app.post('/api/posts', async (req, res) => {
  try {
    const r = await axios.post(`${BASE_URL}/posts`, req.body, { headers: { 'Content-Type': 'application/json' } });
    res.status(201).json(r.data);
  } catch (e) {
    res.status(502).json({ error: 'Upstream error', detail: String(e) });
  }
});

// Contact messages -> Mongo
app.post('/api/messages', async (req, res) => {
  try {
    if (!MessageModel) return res.status(503).json({ error: 'Mongo not configured' });
    const { name, email, message } = req.body || {};
    if (!name || !email || !message) return res.status(400).json({ error: 'Missing fields' });
    const doc = await MessageModel.create({ name, email, message });
    res.status(201).json({ id: doc._id, createdAt: doc.createdAt });
  } catch (e) {
    res.status(500).json({ error: 'Failed to save message', detail: String(e) });
  }
});

// SPA-friendly fallback to index for known pages
const knownPages = new Set(['/', '/index.html', '/about.html', '/services.html', '/contact.html']);
app.get('*', (req, res, next) => {
  if (knownPages.has(req.path)) {
    return res.sendFile(path.join(__dirname, '..', 'public', req.path === '/' ? 'index.html' : req.path));
  }
  return next();
});

connectMongo().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Mongo connection failed:', err);
  app.listen(PORT, () => {
    console.log(`Server running (without Mongo) on http://localhost:${PORT}`);
  });
});


