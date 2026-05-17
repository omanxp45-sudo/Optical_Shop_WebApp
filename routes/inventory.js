const express = require('express');
const router = express.Router();
const store = require('../db/store');

router.get('/', (req, res) => {
  try {
    res.json(store.getInventory());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const item = store.getInventoryItem(parseInt(req.params.id));
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, category, brand, sku, quantity, costPrice, sellingPrice, description } = req.body;
    if (!name || !category) return res.status(400).json({ error: 'name and category are required' });
    const item = store.createInventoryItem({
      name,
      category,
      brand: brand || '',
      sku: sku || '',
      quantity: parseInt(quantity) || 0,
      costPrice: parseFloat(costPrice) || 0,
      sellingPrice: parseFloat(sellingPrice) || 0,
      description: description || ''
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { name, category, brand, sku, quantity, costPrice, sellingPrice, description } = req.body;
    const item = store.updateInventoryItem(parseInt(req.params.id), {
      name,
      category,
      brand: brand || '',
      sku: sku || '',
      quantity: parseInt(quantity) || 0,
      costPrice: parseFloat(costPrice) || 0,
      sellingPrice: parseFloat(sellingPrice) || 0,
      description: description || ''
    });
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = store.deleteInventoryItem(parseInt(req.params.id));
    if (!deleted) return res.status(404).json({ error: 'Item not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
