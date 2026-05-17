const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../db/data.json');
const BACKUP_DIR = path.join(__dirname, '../db/backups');

const REQUIRED_KEYS = ['patients', 'prescriptions', 'inventory', 'orders', 'orderItems', 'nextId'];

function ensureBackupDir() {
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

function createBackup(label = '') {
  ensureBackupDir();
  const ts = new Date().toISOString().replace(/[:.]/g, '-').replace('T', '_').slice(0, 19);
  const filename = label ? `backup_${ts}_${label}.json` : `backup_${ts}.json`;
  fs.copyFileSync(DB_PATH, path.join(BACKUP_DIR, filename));
  return filename;
}

function validateBackup(data) {
  return REQUIRED_KEYS.every(k => k in data);
}

// GET /api/backup/export — download current DB as a JSON file
router.get('/export', (req, res) => {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    const today = new Date().toISOString().split('T')[0];
    res.setHeader('Content-Disposition', `attachment; filename="optishop_backup_${today}.json"`);
    res.setHeader('Content-Type', 'application/json');
    res.send(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/backup/list — list saved backup files
router.get('/list', (req, res) => {
  try {
    ensureBackupDir();
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.endsWith('.json'))
      .map(f => {
        const stat = fs.statSync(path.join(BACKUP_DIR, f));
        return { filename: f, size: stat.size, createdAt: stat.mtime.toISOString() };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(files);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/backup/create — save a manual backup on the server
router.post('/create', (req, res) => {
  try {
    const label = (req.body.label || 'manual').replace(/[^a-zA-Z0-9_-]/g, '');
    const filename = createBackup(label);
    res.json({ filename, message: 'Backup created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/backup/import — restore DB from uploaded JSON body
router.post('/import', (req, res) => {
  try {
    const data = req.body;
    if (!validateBackup(data)) {
      return res.status(400).json({ error: 'Invalid backup file: missing required data collections' });
    }
    createBackup('pre-import');
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    res.json({ message: 'Data restored successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/backup/download/:filename — send a saved backup file as a download
router.get('/download/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    if (!/^[\w.-]+\.json$/.test(filename)) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    const filePath = path.join(BACKUP_DIR, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Backup file not found' });
    }
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/json');
    res.sendFile(filePath);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/backup/restore/:filename — restore from a saved backup file
router.post('/restore/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    if (!/^[\w.-]+\.json$/.test(filename)) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    const filePath = path.join(BACKUP_DIR, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Backup file not found' });
    }
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!validateBackup(data)) {
      return res.status(400).json({ error: 'Invalid backup file structure' });
    }
    createBackup('pre-restore');
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    res.json({ message: 'Data restored successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/backup/:filename — delete a saved backup file
router.delete('/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    if (!/^[\w.-]+\.json$/.test(filename)) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    const filePath = path.join(BACKUP_DIR, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Backup file not found' });
    }
    fs.unlinkSync(filePath);
    res.json({ message: 'Backup deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
