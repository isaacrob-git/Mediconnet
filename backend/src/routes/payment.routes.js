const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/auth.middleware");
const { createPayPalOrder, capturePayPalOrder } = require("../controllers/payment.controller");

router.use(protect);

router.post("/create", createPayPalOrder);
router.post("/capture", capturePayPalOrder);

module.exports = router;
