const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware'); // 🔹 CORREGIDO

const { createOrder, getUserOrders } = require('../controllers/order.controller');

// Todas las rutas protegidas
router.use(protect);

// Crear orden (después del pago)
router.post('/create', createOrder);

// Historial de compras
router.get('/my-orders', getUserOrders);

module.exports = router;
