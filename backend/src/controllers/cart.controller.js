const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Ver carrito del usuario
const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    if (!cart) return res.json({ items: [], total: 0 });
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Agregar producto al carrito
const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity <= 0) {
      return res.status(400).json({ message: 'Producto y cantidad válidos son obligatorios' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });

    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [], total: 0 });
    }

    // 🔹 Si el carrito está vacío, reiniciamos items
    if (!cart.items || cart.items.length === 0) cart.items = [];

    // Revisar si el producto ya está en el carrito
    const index = cart.items.findIndex(item => item.product.toString() === productId);

    if (index > -1) {
      // Actualizar cantidad
      cart.items[index].quantity += quantity;
    } else {
      // Agregar nuevo producto
      cart.items.push({ product: productId, quantity });
    }

    // Recalcular total
    cart.total = 0;
    for (const item of cart.items) {
      const prod = await Product.findById(item.product);
      cart.total += prod.price * item.quantity;
    }

    await cart.save();
    const populatedCart = await cart.populate('items.product');
    res.json(populatedCart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Vaciar carrito
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: 'Carrito vacío' });

    cart.items = [];
    cart.total = 0;
    await cart.save();

    res.json({ message: 'Carrito vaciado correctamente', cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Eliminar UN producto del carrito
const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'productId es obligatorio' });
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: 'Carrito no encontrado' });

    // Filtrar el producto
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    // Recalcular total
    cart.total = 0;
    for (const item of cart.items) {
      const prod = await Product.findById(item.product);
      cart.total += prod.price * item.quantity;
    }

    await cart.save();
    const populatedCart = await cart.populate('items.product');
    res.json(populatedCart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Actualizar cantidad de un producto
const updateQuantity = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity < 1) {
      return res.status(400).json({ message: 'Datos inválidos' });
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: 'Carrito no encontrado' });

    const item = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({ message: 'Producto no está en el carrito' });
    }

    item.quantity = quantity;

    // Recalcular total
    cart.total = 0;
    for (const item of cart.items) {
      const prod = await Product.findById(item.product);
      cart.total += prod.price * item.quantity;
    }

    await cart.save();
    const populatedCart = await cart.populate('items.product');
    res.json(populatedCart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCart,
  addToCart,
  clearCart,
  removeFromCart,
  updateQuantity, 
};