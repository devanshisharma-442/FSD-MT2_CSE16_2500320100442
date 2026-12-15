const express = require('express');
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Order = require('../models/Order');
const router = express.Router();

// POST /api/orders - place an order from the customer's cart
router.post('/', async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { customerId } = req.body;
    if (!customerId) return res.status(400).json({ success: false, message: 'customerId is required' });
    let createdOrder;
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ customerId }).session(session);
      if (!cart || cart.items.length === 0) {
        const error = new Error('Cart is empty'); error.statusCode = 400; throw error;
      }
      const orderItems = [];
      let totalAmount = 0;
      for (const item of cart.items) {
        const product = await Product.findById(item.product).session(session);
        if (!product) { const error = new Error('A product in the cart no longer exists'); error.statusCode = 404; throw error; }
        if (product.stock < item.quantity) { const error = new Error(`Insufficient stock for ${product.productName}`); error.statusCode = 400; throw error; }
        product.stock -= item.quantity;
        await product.save({ session });
        orderItems.push({ product: product._id, productName: product.productName, quantity: item.quantity, price: product.price });
        totalAmount += product.price * item.quantity;
      }
      const orders = await Order.create([{ customerId, items: orderItems, totalAmount }], { session });
      createdOrder = orders[0];
      cart.items = [];
      await cart.save({ session });
    });
    res.status(201).json({ success: true, message: 'Order placed successfully', data: createdOrder });
  } catch (error) { next(error); }
  finally { await session.endSession(); }
});

// GET /api/orders - list orders; optional ?customerId=
router.get('/', async (req, res, next) => {
  try {
    const filter = req.query.customerId ? { customerId: req.query.customerId } : {};
    const orders = await Order.find(filter).populate('items.product').sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) { next(error); }
});

// GET /api/orders/:id - get one order
router.get('/:id', async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) { next(error); }
});

// PATCH /api/orders/:id/status - update order status
router.patch('/:id/status', async (req, res, next) => {
  try {
    const allowed = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    const { status } = req.body;
    if (!allowed.includes(status)) return res.status(400).json({ success: false, message: `status must be one of: ${allowed.join(', ')}` });
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, message: 'Order status updated', data: order });
  } catch (error) { next(error); }
});

module.exports = router;
