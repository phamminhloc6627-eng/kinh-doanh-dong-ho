const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

const createOrder = async (req, res) => {
  const { items, shippingAddress } = req.body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Giỏ hàng đang trống' });
  const address = shippingAddress || {};
  const requiredAddressFields = ['address', 'city', 'postalCode', 'phone'];
  if (requiredAddressFields.some(field => !String(address[field] || '').trim())) {
    return res.status(400).json({ message: 'Vui lòng nhập đầy đủ địa chỉ, thành phố, mã bưu điện và số điện thoại' });
  }

  const itemQuantities = new Map();
  for (const item of items) {
    const qty = Number(item.qty);
    if (!mongoose.isValidObjectId(item.productId) || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Sản phẩm hoặc số lượng trong giỏ không hợp lệ' });
    }
    const id = String(item.productId);
    itemQuantities.set(id, (itemQuantities.get(id) || 0) + qty);
  }
  const normalizedItems = [...itemQuantities].map(([productId, qty]) => ({ productId, qty }));

  const productIds = normalizedItems.map(item => item.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map(product => [String(product._id), product]));
  for (const item of normalizedItems) {
    const product = productMap.get(String(item.productId));
    if (!product) return res.status(404).json({ message: 'Một sản phẩm trong giỏ không còn tồn tại' });
    if (product.stock < item.qty) return res.status(400).json({ message: `${product.title} không đủ số lượng trong kho` });
  }
  const reserved = [];

  try {
    let totalAmount = 0;
    const orderItems = [];
    for (const item of normalizedItems) {
      const product = productMap.get(String(item.productId));
      const updated = await Product.updateOne({ _id: product._id, stock: { $gte: item.qty } }, { $inc: { stock: -item.qty } });
      if (updated.modifiedCount !== 1) throw new Error(`Không đủ tồn kho cho ${product.title}`);
      reserved.push({ productId: product._id, qty: item.qty });
      totalAmount += product.price * item.qty;
      orderItems.push({ productId: product._id, qty: item.qty, price: product.price });
    }

    const order = await Order.create({
      userId: req.user._id,
      items: orderItems,
      shippingAddress: {
        address: String(address.address).trim(),
        city: String(address.city).trim(),
        postalCode: String(address.postalCode).trim(),
        phone: String(address.phone).trim(),
      },
      totalAmount,
    });
    return res.status(201).json(order);
  } catch (error) {
    await Promise.all(reserved.map(item => Product.updateOne({ _id: item.productId }, { $inc: { stock: item.qty } })));
    if (error.message.startsWith('Không đủ tồn kho')) return res.status(400).json({ message: error.message });
    return res.status(500).json({ message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).populate('items.productId', 'title brand images');
    res.json(orders);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const getAllOrders = async (_req, res) => {
  try {
    const orders = await Order.find().populate('userId', 'name email').populate('items.productId', 'title brand');
    res.json(orders);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const updateOrderStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }
    const { status } = req.body;
    if (!['pending', 'paid', 'shipping', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Trạng thái đơn hàng không hợp lệ' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    order.status = status;
    if (status === 'paid' && !order.paidAt) {
      order.paidAt = new Date();
    }
    await order.save();
    res.json(order);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const getOrderStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }
    const order = await Order.findById(req.params.id).select('status totalAmount paidAt');
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    const isPaid = ['paid', 'shipping', 'completed'].includes(order.status);
    res.json({
      orderId: order._id,
      status: order.status,
      isPaid,
      paidAt: order.paidAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('items.productId', 'title brand images price');
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus, getOrderStatus, getOrderById };
