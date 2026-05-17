const express = require('express');
const router = express.Router();
const store = require('../db/store');

router.get('/', (req, res) => {
  try {
    res.json(store.getOrders());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const order = store.getOrder(parseInt(req.params.id));
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { patientId, prescriptionId, totalAmount, paidAmount, status, notes, items } = req.body;
    if (!patientId || !items || items.length === 0) {
      return res.status(400).json({ error: 'patientId and at least one item are required' });
    }
    const order = store.createOrder(
      {
        patientId: parseInt(patientId),
        prescriptionId: prescriptionId ? parseInt(prescriptionId) : null,
        totalAmount: parseFloat(totalAmount) || 0,
        paidAmount: parseFloat(paidAmount) || 0,
        status: status || 'pending',
        notes: notes || ''
      },
      items.map(item => ({
        inventoryId: parseInt(item.inventoryId),
        quantity: parseInt(item.quantity),
        unitPrice: parseFloat(item.unitPrice),
        totalPrice: parseFloat(item.totalPrice)
      }))
    );
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/status', (req, res) => {
  try {
    const { status, paidAmount } = req.body;
    const validStatuses = ['pending', 'processing', 'ready', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const order = store.updateOrderStatus(
      parseInt(req.params.id),
      status,
      paidAmount !== undefined ? parseFloat(paidAmount) : undefined
    );
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = store.deleteOrder(parseInt(req.params.id));
    if (!deleted) return res.status(404).json({ error: 'Order not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
