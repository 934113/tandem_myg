const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Route to add a new product
router.post('/products', productController.addProduct);

// Route to get products by category
router.get('/products/category/:categoryId', productController.getProductsByCategory);

// Route to update product details
router.put('/products/:productId', productController.updateProduct);

// Route to get all products
router.get('/products', productController.getAllProducts);

module.exports = router;