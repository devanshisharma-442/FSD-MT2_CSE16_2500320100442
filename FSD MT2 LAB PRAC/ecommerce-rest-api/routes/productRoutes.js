const express = require('express');
const Product = require('../models/Product');
const router = express.Router();

// POST /api/products - add a product
router.post('/', async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, message: 'Product added successfully', data: product });
  } catch (error) { next(error); }
});

// GET /api/products - get all products; optional ?category= and ?search=
router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = new RegExp(`^${req.query.category}$`, 'i');
    if (req.query.search) filter.productName = { $regex: req.query.search, $options: 'i' };
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: products.length, data: products });
  } catch (error) { next(error); }
});

// GET /api/products/:id - get one product
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (error) { next(error); }
});

// PUT /api/products/:id - update a product
router.put('/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product updated successfully', data: product });
  } catch (error) { next(error); }
});

// DELETE /api/products/:id - delete a product
router.delete('/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted successfully', data: product });
  } catch (error) { next(error); }
});

module.exports = router;
