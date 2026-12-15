const express = require('express');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const router = express.Router();

// POST /api/cart/items - add an item or increase its quantity
router.post('/items', async (req, res, next) => {
  try {
    const { customerId, productId, quantity = 1 } = req.body;
    if (!customerId || !productId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ success: false, message: 'customerId, productId and a positive integer quantity are required' });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    let cart = await Cart.findOne({ customerId });
    if (!cart) cart = new Cart({ customerId, items: [] });
    const item = cart.items.find((entry) => entry.product.toString() === productId);
    const newQuantity = item ? item.quantity + quantity : quantity;
    if (newQuantity > product.stock) return res.status(400).json({ success: false, message: `Only ${product.stock} item(s) available in stock` });
    if (item) item.quantity = newQuantity;
    else cart.items.push({ product: productId, quantity });
    cart.updatedAt = new Date();
    await cart.save();
    cart = await Cart.findById(cart._id).populate('items.product');
    res.status(201).json({ success: true, message: 'Cart updated', data: cart });
  } catch (error) { next(error); }
});

// GET /api/cart/:customerId - view a customer's cart
router.get('/:customerId', async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ customerId: req.params.customerId }).populate('items.product');
    if (!cart) return res.json({ success: true, data: { customerId: req.params.customerId, items: [] }, totalAmount: 0 });
    const totalAmount = cart.items.reduce((sum, item) => sum + (item.product ? item.product.price * item.quantity : 0), 0);
    res.json({ success: true, data: cart, totalAmount });
  } catch (error) { next(error); }
});

// PATCH /api/cart/items - set quantity; quantity 0 removes the item
router.patch('/items', async (req, res, next) => {
  try {
    const { customerId, productId, quantity } = req.body;
    if (!customerId || !productId || !Number.isInteger(quantity) || quantity < 0) return res.status(400).json({ success: false, message: 'customerId, productId and a non-negative integer quantity are required' });
    const cart = await Cart.findOne({ customerId });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
    const index = cart.items.findIndex((item) => item.product.toString() === productId);
    if (index === -1) return res.status(404).json({ success: false, message: 'Item not found in cart' });
    if (quantity === 0) cart.items.splice(index, 1);
    else {
      const product = await Product.findById(productId);
      if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
      if (quantity > product.stock) return res.status(400).json({ success: false, message: `Only ${product.stock} item(s) available in stock` });
      cart.items[index].quantity = quantity;
    }
    cart.updatedAt = new Date();
    await cart.save();
    const updated = await Cart.findById(cart._id).populate('items.product');
    res.json({ success: true, message: 'Cart updated', data: updated });
  } catch (error) { next(error); }
});

// DELETE /api/cart/:customerId/items/:productId - remove one item
router.delete('/:customerId/items/:productId', async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ customerId: req.params.customerId });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
    cart.items = cart.items.filter((item) => item.product.toString() !== req.params.productId);
    cart.updatedAt = new Date();
    await cart.save();
    res.json({ success: true, message: 'Item removed from cart', data: cart });
  } catch (error) { next(error); }
});

module.exports = router;
