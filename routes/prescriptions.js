const express = require('express');
const router = express.Router();
const store = require('../db/store');

function parseRx(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = parseFloat(value);
  return isNaN(n) ? null : n;
}

router.get('/', (req, res) => {
  try {
    const prescriptions = store.getPrescriptions();
    const patients = store.getPatients();
    const result = prescriptions.map(rx => ({
      ...rx,
      patientName: (patients.find(p => p.id === rx.patientId) || {}).name || 'Unknown'
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/patient/:patientId', (req, res) => {
  try {
    const rxs = store.getPrescriptionsByPatient(parseInt(req.params.patientId));
    res.json(rxs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const rx = store.getPrescription(parseInt(req.params.id));
    if (!rx) return res.status(404).json({ error: 'Prescription not found' });
    res.json(rx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { patientId, date, odSphere, odCylinder, odAxis, odAdd, odVa, osSphere, osCylinder, osAxis, osAdd, osVa, pd, notes } = req.body;
    if (!patientId || !date) return res.status(400).json({ error: 'patientId and date are required' });
    const rx = store.createPrescription({
      patientId: parseInt(patientId),
      date,
      odSphere: parseRx(odSphere), odCylinder: parseRx(odCylinder), odAxis: parseRx(odAxis), odAdd: parseRx(odAdd), odVa: odVa || '',
      osSphere: parseRx(osSphere), osCylinder: parseRx(osCylinder), osAxis: parseRx(osAxis), osAdd: parseRx(osAdd), osVa: osVa || '',
      pd: parseRx(pd), notes: notes || ''
    });
    res.status(201).json(rx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { patientId, date, odSphere, odCylinder, odAxis, odAdd, odVa, osSphere, osCylinder, osAxis, osAdd, osVa, pd, notes } = req.body;
    const rx = store.updatePrescription(parseInt(req.params.id), {
      patientId: parseInt(patientId),
      date,
      odSphere: parseRx(odSphere), odCylinder: parseRx(odCylinder), odAxis: parseRx(odAxis), odAdd: parseRx(odAdd), odVa: odVa || '',
      osSphere: parseRx(osSphere), osCylinder: parseRx(osCylinder), osAxis: parseRx(osAxis), osAdd: parseRx(osAdd), osVa: osVa || '',
      pd: parseRx(pd), notes: notes || ''
    });
    if (!rx) return res.status(404).json({ error: 'Prescription not found' });
    res.json(rx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = store.deletePrescription(parseInt(req.params.id));
    if (!deleted) return res.status(404).json({ error: 'Prescription not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
