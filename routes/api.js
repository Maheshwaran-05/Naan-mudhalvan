const express = require('express');
const axios = require('axios');
const Item = require('../models/Item');
const router = express.Router();

// Simple CRUD for Item model
router.get('/items', async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/items', async (req, res) => {
  try {
    const { title, body } = req.body;
    const item = new Item({ title, body });
    await item.save();
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/items/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/items/:id', async (req, res) => {
  try {
    const item = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/items/:id', async (req, res) => {
  try {
    await Item.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Proxy endpoint to forward a request to a Java REST API.
// Usage: GET /api/proxy?path=some/endpoint&param1=val
// Configure base Java API URL in env: JAVA_API_URL (e.g. http://localhost:8080/api)
router.all('/proxy', async (req, res) => {
  const base = process.env.JAVA_API_URL;
  if (!base) return res.status(500).json({ error: 'JAVA_API_URL not configured in .env' });

  // expected client usage: /api/proxy?path=resource/123
  const forwardedPath = req.query.path || '';
  const url = `${base.replace(/\/$/, '')}/${forwardedPath.replace(/^\//, '')}`;

  try {
    const axiosConfig = {
      method: req.method,
      url,
      headers: { ...req.headers, host: undefined },
      params: { ...req.query, path: undefined },
      data: req.body,
      timeout: 15000,
    };

    const response = await axios(axiosConfig);
    res.status(response.status).set(response.headers).send(response.data);
  } catch (err) {
    if (err.response) {
      res.status(err.response.status).send(err.response.data);
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

module.exports = router;
