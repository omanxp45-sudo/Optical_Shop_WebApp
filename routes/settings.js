const express = require('express');
const router = express.Router();
const store = require('../db/store');

router.get('/', (req, res) => {
  try { res.json(store.getSettings()); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/', (req, res) => {
  try { res.json(store.updateSettings(req.body)); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
