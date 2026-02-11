const express = require('express');
const router = express.Router();

const {
  createProduct,
  getAllProducts,
  getProductByCode,
  updateProduct,
  deleteProduct
} = require('../controllers/product.controller');

const { protect } = require('../middleware/auth.middleware'); // 🔹 CORREGIDO
const roleMiddleware = require('../middleware/role.middleware');
const upload = require('../config/multer'); // Middleware Multer para subir imágenes

// --------------------
// Rutas públicas
// --------------------
router.get('/', getAllProducts);
router.get('/:code', getProductByCode);

// --------------------
// Rutas protegidas (solo admin)
// --------------------

// Crear producto (con imagen opcional)
router.post(
  '/',
  protect,                     // ✅ middleware correcto
  roleMiddleware(['admin']),
  upload.single('image'),
  createProduct
);

// Actualizar producto (nombre, descripción, precio, imagen opcional)
router.put(
  '/:code',
  protect,
  roleMiddleware(['admin']),
  upload.single('image'),
  updateProduct
);

// Eliminar producto
router.delete(
  '/:code',
  protect,
  roleMiddleware(['admin']),
  deleteProduct
);

module.exports = router;
