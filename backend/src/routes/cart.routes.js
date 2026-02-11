const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getCart, addToCart, clearCart, removeFromCart, updateQuantity } = require('../controllers/cart.controller');

// Todas las rutas requieren estar autenticado
router.use(protect);

// Ver carrito
router.get('/', getCart);

// Agregar producto al carrito
router.post('/add', addToCart);

// Vaciar carrito
router.delete('/clear', clearCart);

// Eliminar UN producto del carrito
router.post('/remove', removeFromCart);

// Actualizar cantidad de un producto
router.post('/update', updateQuantity);

module.exports = router;




