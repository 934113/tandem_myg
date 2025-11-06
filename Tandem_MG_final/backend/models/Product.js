const mysql = require('mysql2/promise');
const pool = require('../db');

class Product {
  static async create({
    name,
    category,
    basePrice,
    description,
    images,
    options,
    isActive = true
  }) {
    try {
      const [result] = await pool.query(
        `INSERT INTO products 
        (name, category, base_price, description, images, options, is_active) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, category, basePrice, description, JSON.stringify(images), JSON.stringify(options), isActive]
      );
      return result.insertId;
    } catch (err) {
      throw err;
    }
  }

  static async getByCategory(category) {
    const [rows] = await pool.query('SELECT * FROM products WHERE category = ? AND is_active = 1', [category]);
    return rows;
  }
}

module.exports = Product;