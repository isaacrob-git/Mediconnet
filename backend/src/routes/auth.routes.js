const express = require('express');
const router = express.Router();

const { register, login, createAdminOrMedico } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware'); // 🔹 usar destructuring
const roleMiddleware = require('../middleware/role.middleware');
const User = require('../models/User');

// Registro público (usuarios normales)
router.post('/register', register);

// Login público
router.post('/login', login);

// Crear admin o médico (solo admin)
router.post('/create-admin', protect, roleMiddleware(['admin']), createAdminOrMedico);
router.post('/create-medico', protect, roleMiddleware(['admin']), createAdminOrMedico);

// GET perfil
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password'); // quitar password
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener perfil' });
  }
});

module.exports = router;
