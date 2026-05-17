const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.json');

const seedData = {
  patients: [
    { id: 1, name: 'Alice Johnson', phone: '555-0101', email: 'alice.j@email.com', dob: '1980-06-15', address: '12 Oak Lane, Springfield', notes: 'Prefers lightweight titanium frames', createdAt: '2026-01-10T09:00:00.000Z' },
    { id: 2, name: 'Bob Martinez', phone: '555-0102', email: 'bob.m@email.com', dob: '1975-11-22', address: '45 Elm Street, Shelbyville', notes: 'Has dry eye issues, needs UV coating', createdAt: '2026-01-15T10:30:00.000Z' },
    { id: 3, name: 'Carol Davis', phone: '555-0103', email: 'carol.d@email.com', dob: '1992-03-08', address: '78 Maple Ave, Capital City', notes: 'Contact lens user, annual checkup due in June', createdAt: '2026-01-20T11:00:00.000Z' },
    { id: 4, name: 'David Wilson', phone: '555-0104', email: 'david.w@email.com', dob: '1968-08-30', address: '321 Pine Road, Ogdenville', notes: 'Bifocal prescription, retired teacher', createdAt: '2026-02-05T14:00:00.000Z' },
    { id: 5, name: 'Emma Thompson', phone: '555-0105', email: 'emma.t@email.com', dob: '1998-12-01', address: '99 Cedar Blvd, North Haverbrook', notes: 'First time glasses wearer', createdAt: '2026-02-12T09:30:00.000Z' },
    { id: 6, name: 'Frank Lee', phone: '555-0106', email: 'frank.l@email.com', dob: '1955-04-17', address: '56 Birch Court, Brockway', notes: 'Progressive lenses, sensitive to glare', createdAt: '2026-02-20T15:00:00.000Z' },
    { id: 7, name: 'Grace Kim', phone: '555-0107', email: 'grace.k@email.com', dob: '1988-07-25', address: '14 Willow Drive, Springfield', notes: 'Allergic to nickel frames', createdAt: '2026-03-01T10:00:00.000Z' },
    { id: 8, name: 'Henry Brown', phone: '555-0108', email: 'henry.b@email.com', dob: '2001-09-12', address: '233 Aspen Way, Shelbyville', notes: 'Student, looking for sports frames', createdAt: '2026-03-10T11:30:00.000Z' }
  ],
  prescriptions: [
    { id: 1, patientId: 1, date: '2026-01-10', odSphere: -2.25, odCylinder: -0.50, odAxis: 180, odAdd: null, odVa: '20/20', osSphere: -2.00, osCylinder: -0.25, osAxis: 175, osAdd: null, osVa: '20/20', pd: 63, notes: 'Annual exam, stable prescription', createdAt: '2026-01-10T09:15:00.000Z' },
    { id: 2, patientId: 2, date: '2026-01-15', odSphere: -1.50, odCylinder: -0.75, odAxis: 90, odAdd: null, odVa: '20/25', osSphere: -1.75, osCylinder: -0.50, osAxis: 85, osAdd: null, osVa: '20/25', pd: 65, notes: 'Blue light filter recommended', createdAt: '2026-01-15T10:45:00.000Z' },
    { id: 3, patientId: 3, date: '2026-01-20', odSphere: -3.50, odCylinder: null, odAxis: null, odAdd: null, odVa: '20/20', osSphere: -3.25, osCylinder: null, osAxis: null, osAdd: null, osVa: '20/20', pd: 60, notes: 'Contact lens compatible prescription', createdAt: '2026-01-20T11:15:00.000Z' },
    { id: 4, patientId: 4, date: '2026-02-05', odSphere: 1.75, odCylinder: -1.00, odAxis: 45, odAdd: 2.25, odVa: '20/30', osSphere: 1.50, osCylinder: -0.75, osAxis: 40, osAdd: 2.25, osVa: '20/30', pd: 62, notes: 'Progressive lenses required', createdAt: '2026-02-05T14:20:00.000Z' },
    { id: 5, patientId: 5, date: '2026-02-12', odSphere: -0.75, odCylinder: null, odAxis: null, odAdd: null, odVa: '20/20', osSphere: -0.50, osCylinder: null, osAxis: null, osAdd: null, osVa: '20/20', pd: 58, notes: 'Mild myopia, new prescription', createdAt: '2026-02-12T09:45:00.000Z' },
    { id: 6, patientId: 6, date: '2026-02-20', odSphere: 2.50, odCylinder: -1.25, odAxis: 120, odAdd: 2.50, odVa: '20/40', osSphere: 2.25, osCylinder: -1.00, osAxis: 115, osAdd: 2.50, osVa: '20/40', pd: 66, notes: 'AR coating essential, strong prescription', createdAt: '2026-02-20T15:15:00.000Z' }
  ],
  inventory: [
    { id: 1, name: 'Ray-Ban RB5154 Clubmaster', category: 'frame', brand: 'Ray-Ban', sku: 'RB5154-BLK', quantity: 8, costPrice: 85, sellingPrice: 180, description: 'Classic clubmaster acetate frame, black', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 2, name: 'Oakley OX8046 Crosslink', category: 'frame', brand: 'Oakley', sku: 'OX8046-GRY', quantity: 5, costPrice: 110, sellingPrice: 230, description: 'Sport lifestyle frame, steel grey', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 3, name: 'Versace VE3271 Butterfly', category: 'frame', brand: 'Versace', sku: 'VE3271-GLD', quantity: 3, costPrice: 145, sellingPrice: 320, description: 'Elegant butterfly frame, gold', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 4, name: 'Titanium Rimless Frame T200', category: 'frame', brand: 'ProVision', sku: 'T200-SLV', quantity: 4, costPrice: 95, sellingPrice: 210, description: 'Lightweight titanium rimless, silver', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 5, name: 'Kids Flex Frame KF101', category: 'frame', brand: 'KidsVision', sku: 'KF101-BLU', quantity: 12, costPrice: 35, sellingPrice: 80, description: 'Flexible memory frame for children, blue', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 6, name: 'Single Vision CR39 Lens', category: 'lens', brand: 'Essilor', sku: 'SV-CR39', quantity: 50, costPrice: 25, sellingPrice: 75, description: 'Standard single vision plastic lens', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 7, name: 'Progressive Varilux X Lens', category: 'lens', brand: 'Essilor', sku: 'VARILUX-X', quantity: 20, costPrice: 120, sellingPrice: 280, description: 'Premium progressive lens with wide corridor', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 8, name: 'Bifocal 28mm Flat Top Lens', category: 'lens', brand: 'Hoya', sku: 'BF28-FT', quantity: 15, costPrice: 55, sellingPrice: 130, description: 'Standard bifocal flat top 28mm', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 9, name: 'High Index 1.74 Lens', category: 'lens', brand: 'Hoya', sku: 'HI174-SV', quantity: 10, costPrice: 90, sellingPrice: 200, description: 'Ultra thin high index lens for strong prescriptions', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 10, name: 'Photochromic Transitions Gen8', category: 'lens', brand: 'Transitions', sku: 'TRANS-G8', quantity: 18, costPrice: 85, sellingPrice: 190, description: 'Photochromic light-adaptive lens', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 11, name: 'Acuvue Oasys Daily 30pk', category: 'contact_lens', brand: 'Johnson & Johnson', sku: 'AO-DAILY-30', quantity: 40, costPrice: 22, sellingPrice: 45, description: 'Daily disposable contact lenses, 30 pack', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 12, name: 'Air Optix Monthly 6pk', category: 'contact_lens', brand: 'Alcon', sku: 'AO-MTH-6', quantity: 25, costPrice: 28, sellingPrice: 58, description: 'Monthly wear silicone hydrogel contacts, 6 pack', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 13, name: 'Biofinity Toric Monthly', category: 'contact_lens', brand: 'CooperVision', sku: 'BIO-TOR-6', quantity: 3, costPrice: 35, sellingPrice: 72, description: 'Toric monthly contacts for astigmatism, 6 pack', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 14, name: 'Microfiber Cleaning Kit', category: 'accessory', brand: 'OptiClean', sku: 'CLN-KIT-01', quantity: 60, costPrice: 4, sellingPrice: 12, description: 'Spray + microfiber cloth lens cleaning kit', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 15, name: 'Hard Shell Glasses Case', category: 'accessory', brand: 'SafeCase', sku: 'CASE-HARD-BLK', quantity: 35, costPrice: 6, sellingPrice: 18, description: 'Durable hard shell protective case, black', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 16, name: 'Adjustable Nose Pad Set', category: 'accessory', brand: 'FrameFix', sku: 'NOSE-PAD-SET', quantity: 2, costPrice: 3, sellingPrice: 8, description: 'Silicone nose pad replacement set', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 17, name: 'Anti-Fog Lens Wipes 30pk', category: 'accessory', brand: 'ClearView', sku: 'AF-WIPES-30', quantity: 45, costPrice: 5, sellingPrice: 14, description: 'Pre-moistened anti-fog lens wipes', createdAt: '2026-01-01T00:00:00.000Z' }
  ],
  orders: [
    { id: 1, patientId: 1, prescriptionId: 1, totalAmount: 455, paidAmount: 455, status: 'delivered', notes: 'Ray-Ban frame with Varilux progressive lenses', createdAt: '2026-01-12T14:00:00.000Z', updatedAt: '2026-01-15T10:00:00.000Z' },
    { id: 2, patientId: 2, prescriptionId: 2, totalAmount: 305, paidAmount: 305, status: 'delivered', notes: 'Titanium rimless with blue-light single vision lenses', createdAt: '2026-01-18T11:00:00.000Z', updatedAt: '2026-01-22T14:00:00.000Z' },
    { id: 3, patientId: 3, prescriptionId: 3, totalAmount: 103, paidAmount: 103, status: 'delivered', notes: 'Contact lens supply + cleaning kit', createdAt: '2026-01-25T09:00:00.000Z', updatedAt: '2026-01-25T09:30:00.000Z' },
    { id: 4, patientId: 4, prescriptionId: 4, totalAmount: 510, paidAmount: 510, status: 'delivered', notes: 'Oakley frame + progressive lenses + case', createdAt: '2026-02-08T13:00:00.000Z', updatedAt: '2026-02-14T11:00:00.000Z' },
    { id: 5, patientId: 5, prescriptionId: 5, totalAmount: 255, paidAmount: 200, status: 'ready', notes: 'Ray-Ban frame with single vision lenses', createdAt: '2026-02-15T10:00:00.000Z', updatedAt: '2026-02-18T09:00:00.000Z' },
    { id: 6, patientId: 6, prescriptionId: 6, totalAmount: 598, paidAmount: 300, status: 'processing', notes: 'Versace frame + high index progressive + accessories', createdAt: '2026-03-05T14:30:00.000Z', updatedAt: '2026-03-05T14:30:00.000Z' },
    { id: 7, patientId: 7, prescriptionId: null, totalAmount: 72, paidAmount: 72, status: 'delivered', notes: 'Contact lenses reorder', createdAt: '2026-03-12T11:00:00.000Z', updatedAt: '2026-03-12T11:00:00.000Z' },
    { id: 8, patientId: 8, prescriptionId: null, totalAmount: 180, paidAmount: 0, status: 'pending', notes: 'Kids frame order, awaiting exam results', createdAt: '2026-04-20T09:30:00.000Z', updatedAt: '2026-04-20T09:30:00.000Z' }
  ],
  orderItems: [
    { id: 1, orderId: 1, inventoryId: 1, quantity: 1, unitPrice: 180, totalPrice: 180 },
    { id: 2, orderId: 1, inventoryId: 7, quantity: 1, unitPrice: 280, totalPrice: 280 },
    { id: 3, orderId: 2, inventoryId: 4, quantity: 1, unitPrice: 210, totalPrice: 210 },
    { id: 4, orderId: 2, inventoryId: 6, quantity: 1, unitPrice: 75, totalPrice: 75 },
    { id: 5, orderId: 2, inventoryId: 14, quantity: 1, unitPrice: 12, totalPrice: 12 },
    { id: 6, orderId: 3, inventoryId: 11, quantity: 2, unitPrice: 45, totalPrice: 90 },
    { id: 7, orderId: 3, inventoryId: 14, quantity: 1, unitPrice: 12, totalPrice: 12 },
    { id: 8, orderId: 4, inventoryId: 2, quantity: 1, unitPrice: 230, totalPrice: 230 },
    { id: 9, orderId: 4, inventoryId: 7, quantity: 1, unitPrice: 280, totalPrice: 280 },
    { id: 10, orderId: 5, inventoryId: 1, quantity: 1, unitPrice: 180, totalPrice: 180 },
    { id: 11, orderId: 5, inventoryId: 6, quantity: 1, unitPrice: 75, totalPrice: 75 },
    { id: 12, orderId: 6, inventoryId: 3, quantity: 1, unitPrice: 320, totalPrice: 320 },
    { id: 13, orderId: 6, inventoryId: 9, quantity: 1, unitPrice: 200, totalPrice: 200 },
    { id: 14, orderId: 6, inventoryId: 14, quantity: 1, unitPrice: 12, totalPrice: 12 },
    { id: 15, orderId: 6, inventoryId: 15, quantity: 1, unitPrice: 18, totalPrice: 18 },
    { id: 16, orderId: 7, inventoryId: 12, quantity: 1, unitPrice: 58, totalPrice: 58 },
    { id: 17, orderId: 7, inventoryId: 14, quantity: 1, unitPrice: 12, totalPrice: 12 },
    { id: 18, orderId: 8, inventoryId: 5, quantity: 1, unitPrice: 80, totalPrice: 80 },
    { id: 19, orderId: 8, inventoryId: 6, quantity: 1, unitPrice: 75, totalPrice: 75 },
    { id: 20, orderId: 8, inventoryId: 15, quantity: 1, unitPrice: 18, totalPrice: 18 }
  ],
  nextId: { patients: 9, prescriptions: 7, inventory: 18, orders: 9, orderItems: 21 },
  settings: {
    shopName: 'OptiShop',
    shopArabicName: 'أوبتي شوب للبصريات',
    tagline: 'Your Vision, Our Mission',
    taglineAr: 'رؤيتك، مهمتنا',
    phone: '+968 XXXX XXXX',
    email: 'info@optishop.om',
    address: 'Muscat, Sultanate of Oman',
    addressAr: 'مسقط، سلطنة عُمان',
    vatNumber: '',
    crNumber: '',
    website: ''
  }
};

function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(seedData, null, 2), 'utf8');
      return JSON.parse(JSON.stringify(seedData));
    }
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return JSON.parse(JSON.stringify(seedData));
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

const store = {
  // Patients
  getPatients() { return readDB().patients; },
  getPatient(id) { return readDB().patients.find(p => p.id === id) || null; },
  createPatient(data) {
    const db = readDB();
    const record = { id: db.nextId.patients++, ...data, createdAt: new Date().toISOString() };
    db.patients.push(record);
    writeDB(db);
    return record;
  },
  updatePatient(id, data) {
    const db = readDB();
    const i = db.patients.findIndex(p => p.id === id);
    if (i === -1) return null;
    db.patients[i] = { ...db.patients[i], ...data };
    writeDB(db);
    return db.patients[i];
  },
  deletePatient(id) {
    const db = readDB();
    const i = db.patients.findIndex(p => p.id === id);
    if (i === -1) return false;
    db.patients.splice(i, 1);
    writeDB(db);
    return true;
  },

  // Prescriptions
  getPrescriptions() { return readDB().prescriptions; },
  getPrescription(id) { return readDB().prescriptions.find(p => p.id === id) || null; },
  getPrescriptionsByPatient(patientId) { return readDB().prescriptions.filter(p => p.patientId === patientId); },
  createPrescription(data) {
    const db = readDB();
    const record = { id: db.nextId.prescriptions++, ...data, createdAt: new Date().toISOString() };
    db.prescriptions.push(record);
    writeDB(db);
    return record;
  },
  updatePrescription(id, data) {
    const db = readDB();
    const i = db.prescriptions.findIndex(p => p.id === id);
    if (i === -1) return null;
    db.prescriptions[i] = { ...db.prescriptions[i], ...data };
    writeDB(db);
    return db.prescriptions[i];
  },
  deletePrescription(id) {
    const db = readDB();
    const i = db.prescriptions.findIndex(p => p.id === id);
    if (i === -1) return false;
    db.prescriptions.splice(i, 1);
    writeDB(db);
    return true;
  },

  // Inventory
  getInventory() { return readDB().inventory; },
  getInventoryItem(id) { return readDB().inventory.find(i => i.id === id) || null; },
  createInventoryItem(data) {
    const db = readDB();
    const record = { id: db.nextId.inventory++, ...data, createdAt: new Date().toISOString() };
    db.inventory.push(record);
    writeDB(db);
    return record;
  },
  updateInventoryItem(id, data) {
    const db = readDB();
    const i = db.inventory.findIndex(item => item.id === id);
    if (i === -1) return null;
    db.inventory[i] = { ...db.inventory[i], ...data };
    writeDB(db);
    return db.inventory[i];
  },
  deleteInventoryItem(id) {
    const db = readDB();
    const i = db.inventory.findIndex(item => item.id === id);
    if (i === -1) return false;
    db.inventory.splice(i, 1);
    writeDB(db);
    return true;
  },

  // Orders
  getOrders() {
    const db = readDB();
    return db.orders.map(order => ({
      ...order,
      items: db.orderItems.filter(oi => oi.orderId === order.id).map(oi => {
        const inv = db.inventory.find(i => i.id === oi.inventoryId);
        return { ...oi, itemName: inv ? inv.name : 'Unknown' };
      }),
      patientName: (db.patients.find(p => p.id === order.patientId) || {}).name || 'Unknown'
    }));
  },
  getOrder(id) {
    const db = readDB();
    const order = db.orders.find(o => o.id === id);
    if (!order) return null;
    return {
      ...order,
      items: db.orderItems.filter(oi => oi.orderId === id).map(oi => {
        const inv = db.inventory.find(i => i.id === oi.inventoryId);
        return { ...oi, itemName: inv ? inv.name : 'Unknown' };
      }),
      patientName: (db.patients.find(p => p.id === order.patientId) || {}).name || 'Unknown'
    };
  },
  createOrder(orderData, items) {
    const db = readDB();
    const order = { id: db.nextId.orders++, ...orderData, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.orders.push(order);
    for (const item of items) {
      const oi = { id: db.nextId.orderItems++, orderId: order.id, ...item };
      db.orderItems.push(oi);
      const invIdx = db.inventory.findIndex(i => i.id === item.inventoryId);
      if (invIdx !== -1) db.inventory[invIdx].quantity -= item.quantity;
    }
    writeDB(db);
    return this.getOrder(order.id);
  },
  updateOrderStatus(id, status, paidAmount) {
    const db = readDB();
    const i = db.orders.findIndex(o => o.id === id);
    if (i === -1) return null;
    db.orders[i].status = status;
    if (paidAmount !== undefined) db.orders[i].paidAmount = paidAmount;
    db.orders[i].updatedAt = new Date().toISOString();
    writeDB(db);
    return this.getOrder(id);
  },
  deleteOrder(id) {
    const db = readDB();
    const orderIdx = db.orders.findIndex(o => o.id === id);
    if (orderIdx === -1) return false;
    // Restore inventory quantities
    const items = db.orderItems.filter(oi => oi.orderId === id);
    for (const oi of items) {
      const invIdx = db.inventory.findIndex(i => i.id === oi.inventoryId);
      if (invIdx !== -1) db.inventory[invIdx].quantity += oi.quantity;
    }
    db.orders.splice(orderIdx, 1);
    db.orderItems = db.orderItems.filter(oi => oi.orderId !== id);
    writeDB(db);
    return true;
  },

  // Reports helpers
  getReportsData() { return readDB(); },

  // Settings
  getSettings() {
    const db = readDB();
    return db.settings || JSON.parse(JSON.stringify(seedData.settings));
  },
  updateSettings(data) {
    const db = readDB();
    db.settings = { ...(db.settings || {}), ...data };
    writeDB(db);
    return db.settings;
  }
};

module.exports = store;
