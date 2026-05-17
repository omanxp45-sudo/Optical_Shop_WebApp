const express = require('express');
const router = express.Router();
const store = require('../db/store');

router.get('/', (req, res) => {
  try {
    const patients = store.getPatients();
    res.json(patients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const patient = store.getPatient(parseInt(req.params.id));
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, phone, email, dob, address, notes } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });
    const nameDup = store.getPatients().find(p => p.name && p.name.trim().toLowerCase() === name.trim().toLowerCase());
    if (nameDup) return res.status(409).json({ error: `Patient name already exists: ${nameDup.name}` });
    if (phone && phone.trim()) {
      const dup = store.getPatients().find(p => p.phone && p.phone.trim() === phone.trim());
      if (dup) return res.status(409).json({ error: `Phone number already registered to "${dup.name}"` });
    }
    const patient = store.createPatient({ name, phone: phone || '', email: email || '', dob: dob || '', address: address || '', notes: notes || '' });
    res.status(201).json(patient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, phone, email, dob, address, notes } = req.body;
    if (name && name.trim()) {
      const nameDup = store.getPatients().find(p => p.id !== id && p.name && p.name.trim().toLowerCase() === name.trim().toLowerCase());
      if (nameDup) return res.status(409).json({ error: `Patient name already exists: ${nameDup.name}` });
    }
    if (phone && phone.trim()) {
      const dup = store.getPatients().find(p => p.id !== id && p.phone && p.phone.trim() === phone.trim());
      if (dup) return res.status(409).json({ error: `Phone number already registered to "${dup.name}"` });
    }
    const patient = store.updatePatient(id, { name, phone, email, dob, address, notes });
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = store.deletePatient(parseInt(req.params.id));
    if (!deleted) return res.status(404).json({ error: 'Patient not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
