const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const patientsRouter = require('./routes/patients');
const prescriptionsRouter = require('./routes/prescriptions');
const inventoryRouter = require('./routes/inventory');
const ordersRouter = require('./routes/orders');
const reportsRouter = require('./routes/reports');
const settingsRouter = require('./routes/settings');
const backupRouter = require('./routes/backup');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

app.use('/api/patients', patientsRouter);
app.use('/api/prescriptions', prescriptionsRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/backup', backupRouter);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Optical Shop API running on http://localhost:${PORT}`);
});
