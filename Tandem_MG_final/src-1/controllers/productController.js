// src/controllers/productController.js

const Product = require('../models/Product');
const Category = require('../models/Category');

// Function to add a new product
exports.addProduct = async (req, res) => {
    try {
        const { name, category, price, image } = req.body;
        const newProduct = new Product(name, category, price, image);
        await newProduct.save();
        res.status(201).json({ message: 'Product added successfully', product: newProduct });
    } catch (error) {
        res.status(500).json({ message: 'Error adding product', error });
    }
};

// Function to retrieve products by category
exports.getProductsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const products = await Product.findByCategory(categoryId);
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving products', error });
    }
};

// Function to update product details
exports.updateProduct = async (req, res) => {
    try {
        const { productId } = req.params;
        const updatedData = req.body;
        const updatedProduct = await Product.update(productId, updatedData);
        res.status(200).json({ message: 'Product updated successfully', product: updatedProduct });
    } catch (error) {
        res.status(500).json({ message: 'Error updating product', error });
    }
};