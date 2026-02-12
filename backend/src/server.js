const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');

const app = express();

// Conectar a MongoDB
connectDB();

// Middlewares globales
app.use(cors({
  origin: "https://mediconnet-zsxo.onrender.com"
}));
app.use(express.json());

// Ruta base de prueba
app.get('/', (req, res) => {
  res.send('API Medical E-commerce funcionando');
});

// Puerto
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});

const authRoutes = require('./routes/auth.routes');

app.use('/api/auth', authRoutes);

const productRoutes = require('./routes/product.routes');

app.use('/api/products', productRoutes);

const cartRoutes = require('./routes/cart.routes');

app.use('/api/cart', cartRoutes);

const orderRoutes = require('./routes/order.routes');

app.use('/api/orders', orderRoutes);

