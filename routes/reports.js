const express = require('express');
const router = express.Router();
const store = require('../db/store');

router.get('/summary', (req, res) => {
  try {
    const db = store.getReportsData();
    const today = new Date().toISOString().split('T')[0];
    const firstOfMonth = new Date();
    firstOfMonth.setDate(1);
    firstOfMonth.setHours(0, 0, 0, 0);

    const totalPatients = db.patients.length;
    const todaysOrders = db.orders.filter(o => o.createdAt.startsWith(today)).length;
    const monthRevenue = db.orders
      .filter(o => new Date(o.createdAt) >= firstOfMonth && o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const lowStock = db.inventory.filter(i => i.quantity > 0 && i.quantity <= 5).length;
    const outOfStock = db.inventory.filter(i => i.quantity === 0).length;
    const totalRevenue = db.orders
      .filter(o => o.status === 'delivered')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const pendingPayment = db.orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + (o.totalAmount - o.paidAmount), 0);

    res.json({ totalPatients, todaysOrders, monthRevenue, lowStock, outOfStock, totalRevenue, pendingPayment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/revenue', (req, res) => {
  try {
    const { period = 'daily', days = 30 } = req.query;
    const db = store.getReportsData();
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - parseInt(days));

    const relevantOrders = db.orders.filter(o =>
      o.status !== 'cancelled' && new Date(o.createdAt) >= cutoff
    );

    const grouped = {};
    for (const order of relevantOrders) {
      const d = new Date(order.createdAt);
      let key;
      if (period === 'daily') {
        key = d.toISOString().split('T')[0];
      } else if (period === 'weekly') {
        const startOfWeek = new Date(d);
        startOfWeek.setDate(d.getDate() - d.getDay());
        key = startOfWeek.toISOString().split('T')[0];
      } else {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      }
      grouped[key] = (grouped[key] || 0) + order.totalAmount;
    }

    const data = Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({ date, revenue: Math.round(revenue * 100) / 100 }));

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/orders-by-status', (req, res) => {
  try {
    const db = store.getReportsData();
    const statusCounts = {};
    for (const order of db.orders) {
      statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
    }
    const data = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/top-products', (req, res) => {
  try {
    const db = store.getReportsData();
    const productRevenue = {};
    for (const oi of db.orderItems) {
      const order = db.orders.find(o => o.id === oi.orderId);
      if (!order || order.status === 'cancelled') continue;
      const item = db.inventory.find(i => i.id === oi.inventoryId);
      const name = item ? item.name : `Item #${oi.inventoryId}`;
      if (!productRevenue[name]) productRevenue[name] = { name, revenue: 0, quantity: 0 };
      productRevenue[name].revenue += oi.totalPrice;
      productRevenue[name].quantity += oi.quantity;
    }
    const data = Object.values(productRevenue)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/inventory-status', (req, res) => {
  try {
    const db = store.getReportsData();
    const categories = {};
    for (const item of db.inventory) {
      if (!categories[item.category]) categories[item.category] = { category: item.category, totalItems: 0, totalValue: 0, lowStock: 0 };
      categories[item.category].totalItems += item.quantity;
      categories[item.category].totalValue += item.quantity * item.costPrice;
      if (item.quantity <= 5) categories[item.category].lowStock++;
    }
    res.json(Object.values(categories));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/recent-orders', (req, res) => {
  try {
    const db = store.getReportsData();
    const orders = db.orders
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10)
      .map(o => ({
        ...o,
        patientName: (db.patients.find(p => p.id === o.patientId) || {}).name || 'Unknown'
      }));
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
