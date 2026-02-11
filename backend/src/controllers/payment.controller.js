const paypalClient = require("../config/paypal");
const Order = require("../models/Order");

// Crear orden PayPal
const createPayPalOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Orden no encontrada" });

    const request = new require("@paypal/checkout-server-sdk").orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: order.total.toFixed(2)
          }
        }
      ]
    });

    const response = await paypalClient.execute(request);
    res.json({ id: response.result.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear orden de pago" });
  }
};

// Capturar pago
const capturePayPalOrder = async (req, res) => {
  try {
    const { paypalOrderId, orderId } = req.body;

    const request = new require("@paypal/checkout-server-sdk").orders.OrdersCaptureRequest(paypalOrderId);
    request.requestBody({});

    const response = await paypalClient.execute(request);

    const order = await Order.findById(orderId);
    order.status = "completed";
    await order.save();

    res.json({ message: "Pago completado", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al capturar pago" });
  }
};

module.exports = { createPayPalOrder, capturePayPalOrder };
