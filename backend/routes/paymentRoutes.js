const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

router.get('/bank-qr', (req, res) => {
  const { BANK_ID, BANK_ACCOUNT, BANK_ACCOUNT_NAME, BANK_QR_URL } = process.env;
  const amount = Math.max(0, Math.floor(Number(req.query.amount) || 0));
  const addInfo = String(req.query.description || 'Thanh toan Watch Store').replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 25);

  if (BANK_QR_URL) {
    try {
      const qrUrl = new URL(BANK_QR_URL);
      qrUrl.searchParams.set('amount', String(amount));
      qrUrl.searchParams.set('addInfo', addInfo);
      if (BANK_ACCOUNT_NAME) qrUrl.searchParams.set('accountName', BANK_ACCOUNT_NAME);
      const accountInfo = qrUrl.pathname.match(/image\/([^/]+)-(\d+)-/i);
      return res.json({ qrUrl: qrUrl.toString(), bankId: accountInfo?.[1] || BANK_ID || '', account: accountInfo?.[2] || BANK_ACCOUNT || '', accountName: BANK_ACCOUNT_NAME || '', amount, description: addInfo });
    } catch {
      return res.status(500).json({ message: 'BANK_QR_URL trong .env không hợp lệ' });
    }
  }

  if (!BANK_ID || !BANK_ACCOUNT || !BANK_ACCOUNT_NAME) return res.status(503).json({ message: 'Chưa cấu hình tài khoản ngân hàng để tạo QR' });
  const params = new URLSearchParams({ amount: String(amount), addInfo, accountName: BANK_ACCOUNT_NAME });
  res.json({ qrUrl: `https://img.vietqr.io/image/${encodeURIComponent(BANK_ID)}-${encodeURIComponent(BANK_ACCOUNT)}-compact2.png?${params}`, bankId: BANK_ID, account: BANK_ACCOUNT, accountName: BANK_ACCOUNT_NAME, amount, description: addInfo });
});

// Webhook nhận biến động số dư từ SePay
router.post('/sepay-webhook', async (req, res) => {
  try {
    if (process.env.SEPAY_API_KEY) {
      const authHeader = req.headers.authorization;
      if (!authHeader || authHeader !== `Apikey ${process.env.SEPAY_API_KEY}`) {
        return res.status(401).json({ success: false, message: 'Invalid SePay API Key' });
      }
    }

    const { content, description, transferAmount, transferType, id, referenceCode } = req.body;
    if (transferType && transferType !== 'in') {
      return res.json({ success: true, message: 'Bỏ qua giao dịch không phải tiền vào' });
    }

    const text = `${content || ''} ${description || ''}`;
    // Tìm mã đơn hàng dạng "Don <8 hex>" hoặc ObjectId 24 ký tự
    const match = text.match(/Don\s*([a-f0-9]{8,24})/i);
    let order = null;

    if (match) {
      const code = match[1];
      if (code.length === 24) {
        order = await Order.findById(code);
      } else {
        const pendingOrders = await Order.find({ status: { $in: ['pending', 'paid'] } }).sort({ createdAt: -1 });
        order = pendingOrders.find(o => String(o._id).toLowerCase().endsWith(code.toLowerCase()));
      }
    }

    if (!order) {
      return res.status(200).json({ success: false, message: `Không tìm thấy đơn hàng cho nội dung: ${text}` });
    }

    const amount = Number(transferAmount);
    if (amount < order.totalAmount) {
      return res.status(200).json({
        success: false,
        message: `Số tiền chuyển (${amount}) nhỏ hơn tổng tiền đơn hàng (${order.totalAmount})`
      });
    }

    order.status = 'paid';
    order.paidAt = new Date();
    order.transactionId = String(id || referenceCode || '');
    await order.save();

    console.log(`[SePay Webhook] Đơn hàng ${order._id} đã được xác nhận thanh toán thành công!`);
    return res.json({ success: true, message: 'Đã xác nhận thanh toán thành công', orderId: order._id });
  } catch (error) {
    console.error('SePay Webhook error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Endpoint giả lập webhook SePay (hỗ trợ test trực tiếp trên localhost)
router.post('/simulate-sepay', async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ message: 'Thiếu orderId' });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

    order.status = 'paid';
    order.paidAt = new Date();
    order.transactionId = `SIM_SEPAY_${Date.now()}`;
    await order.save();

    console.log(`[Simulate SePay] Đã giả lập thanh toán thành công cho đơn hàng ${order._id}`);
    res.json({ success: true, message: 'Giả lập thanh toán thành công!', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
