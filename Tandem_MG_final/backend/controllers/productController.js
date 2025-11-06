const Product = require('../models/Product');
const multer = require('multer');
const path = require('path');

// Configurar multer para subida de imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/products');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const validTypes = /jpeg|jpg|png|gif/;
    const extname = validTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = validTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb('Error: ¡Solo imágenes!');
    }
  }
}).array('images', 5);

exports.createProduct = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }

      const images = req.files.map(f => `/uploads/products/${f.filename}`);
      const product = await Product.create({
        ...req.body,
        images,
        options: JSON.parse(req.body.options)
      });

      res.json({ success: true, productId: product });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const { category } = req.query;
    const products = await Product.getByCategory(category);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};