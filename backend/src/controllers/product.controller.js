const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');

// Crear producto con código automático y subida de imagen
const createProduct = async (req, res) => {
  try {
    const { name, description, price } = req.body;

    // Validaciones básicas
    if (!name || price === undefined) {
      return res.status(400).json({ message: 'Nombre y precio son obligatorios' });
    }
    if (price <= 0) {
      return res.status(400).json({ message: 'El precio debe ser mayor a 0' });
    }

    // Generar código automático seguro
    let newCodigo = 'PROD001';
    const lastProduct = await Product.findOne({ codigo: { $ne: null } }).sort({ createdAt: -1 });

    if (lastProduct && lastProduct.codigo) {
      const lastNumber = parseInt(lastProduct.codigo.replace('PROD', '')) || 0;
      newCodigo = `PROD${(lastNumber + 1).toString().padStart(3, '0')}`;
    }

    // Subir imagen a Cloudinary si viene en req.file
    let imageUrl = '';
    if (req.file) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'productos' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(req.file.buffer);
      });
      imageUrl = result.secure_url;
    }

    const product = await Product.create({
      name,
      codigo: newCodigo,
      description,
      price,
      image: imageUrl
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtener todos los productos
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtener un producto por código
const getProductByCode = async (req, res) => {
  try {
    const product = await Product.findOne({ codigo: req.params.code });
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Actualizar producto con subida de imagen
const updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body };

    // Validar precio si se envía
    if (updates.price !== undefined && updates.price <= 0) {
      return res.status(400).json({ message: 'El precio debe ser mayor a 0' });
    }

    // Si hay archivo nuevo, subir a Cloudinary
    if (req.file) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'productos' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(req.file.buffer);
      });
      updates.image = result.secure_url; // Reemplaza la imagen anterior
    }

    const product = await Product.findOneAndUpdate(
      { codigo: req.params.code },
      updates,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Eliminar producto
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ codigo: req.params.code });
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductByCode,
  updateProduct,
  deleteProduct
};
