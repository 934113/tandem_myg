// src/controllers/categoryController.js

const Category = require('../models/Category');

// Function to add a new category
exports.addCategory = async (req, res) => {
    try {
        const { name } = req.body;
        const newCategory = new Category(name);
        await newCategory.save();
        res.status(201).json({ message: 'Category added successfully', category: newCategory });
    } catch (error) {
        res.status(500).json({ message: 'Error adding category', error });
    }
};

// Function to retrieve all categories
exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find();
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving categories', error });
    }
};