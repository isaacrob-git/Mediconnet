const multer = require("multer");

// Usaremos almacenamiento en memoria para enviar el buffer a Cloudinary
const storage = multer.memoryStorage();
const upload = multer({ storage });

module.exports = upload;
