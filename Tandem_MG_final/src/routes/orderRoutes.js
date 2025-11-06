// This file defines the routes for order-related requests, linking them to the appropriate controller functions.

const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// Route to create a new order
router.post('/orders', orderController.createOrder);

// Route to retrieve order details
router.get('/orders/:id', orderController.getOrderDetails);

module.exports = router;