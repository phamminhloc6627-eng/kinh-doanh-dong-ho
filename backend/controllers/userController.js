const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const otpTransport = () => {
  const smtpUser = process.env.GMAIL_USER || process.env.SMTP_USER;
  const smtpPass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;
  if (!smtpUser || !smtpPass) return null;
  const nodemailer = require('nodemailer');
  return nodemailer.createTransport({
    service: process.env.SMTP_HOST === 'smtp.gmail.com' || !process.env.SMTP_HOST ? 'gmail' : undefined,
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    requireTLS: true,
    connectionTimeout: 7000,
    greetingTimeout: 7000,
    socketTimeout: 10000,
    auth: { user: smtpUser, pass: smtpPass },
  });
};

const sendOtpViaResend = async (toEmail, otp) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || 'WatchStore <onboarding@resend.dev>',
      to: [toEmail],
      subject: 'Mã xác thực đăng nhập WatchStore',
      text: `Mã OTP của bạn là ${otp}. Mã có hiệu lực trong 5 phút.`,
    }),
  });
  return response.ok;
};

const authUser = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email });
    const password = String(req.body.password || '');
    let isMatch = user ? await user.matchPassword(password) : false;
    if (!isMatch && user && password.trim() !== password) {
      isMatch = await user.matchPassword(password.trim());
    }
    if (!user || !isMatch) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác!' });
    }
    const otp = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    user.otpHash = await bcrypt.hash(otp, 10);
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();

    console.info(`[OTP ${user.email}] ${otp}`);

    // 1. Ưu tiên gửi qua HTTPS API (Resend) nếu có cấu hình (không bị Render Free chặn cổng SMTP)
    if (process.env.RESEND_API_KEY) {
      try {
        const sent = await sendOtpViaResend(user.email, otp);
        if (sent) {
          return res.json({ message: 'Mã OTP đã được gửi đến email của bạn' });
        }
      } catch (resendErr) {
        console.error('Resend email failed:', resendErr.message);
      }
    }

    // 2. Gửi qua Gmail SMTP (hoạt động tốt trên localhost / VPS mở cổng 587)
    const transport = otpTransport();
    if (transport) {
      try {
        await transport.sendMail({
          from: process.env.SMTP_FROM || process.env.GMAIL_USER || process.env.SMTP_USER,
          to: user.email,
          subject: 'Mã xác thực đăng nhập',
          text: `Mã OTP của bạn là ${otp}. Mã có hiệu lực trong 5 phút.`,
        });
        return res.json({ message: 'Mã OTP đã được gửi đến email của bạn' });
      } catch (mailError) {
        console.error('OTP SMTP delivery failed (host may block outbound SMTP):', mailError.message);
        // Fallback cho môi trường demo/Render Free khi cổng SMTP bị chặn
        return res.json({
          message: 'Server Render gói Free chặn cổng gửi mail SMTP. Dùng mã OTP dự phòng bên dưới để đăng nhập:',
          demoOtp: otp,
        });
      }
    }

    return res.json({
      message: 'Mã OTP đã được tạo (chưa cấu hình SMTP):',
      demoOtp: otp,
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Không thể xử lý yêu cầu đăng nhập lúc này.' });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email }).select('+otpHash +otpExpiresAt');
    if (!user || !user.otpHash || !user.otpExpiresAt || user.otpExpiresAt < new Date() || !(await bcrypt.compare(String(req.body.otp || ''), user.otpHash))) {
      return res.status(401).json({ message: 'Mã OTP không đúng hoặc đã hết hạn' });
    }
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    await user.save();
    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const registerUser = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '').trim();
    if (!name || !email || password.length < 6) return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email này đã được sử dụng!' });
    const configuredAdmin = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const user = await User.create({ name, email, password, role: configuredAdmin && email === configuredAdmin ? 'admin' : 'user' });
    res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const listUsers = async (_req, res) => {
  try { res.json(await User.find().select('name email role createdAt')); }
  catch (error) { res.status(500).json({ message: error.message }); }
};

const updateUserRole = async (req, res) => {
  try {
    if (!['admin', 'staff', 'user'].includes(req.body.role)) return res.status(400).json({ message: 'Vai trò không hợp lệ' });
    if (req.params.id === String(req.user._id) && req.body.role !== 'admin') return res.status(400).json({ message: 'Không thể tự hạ quyền tài khoản đang đăng nhập' });
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true }).select('name email role createdAt');
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    res.json(user);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const deleteUser = async (req, res) => {
  try {
    if (req.params.id === String(req.user._id)) return res.status(400).json({ message: 'Không thể xóa tài khoản đang đăng nhập' });
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    res.json({ message: 'Đã xóa người dùng' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { authUser, verifyOtp, registerUser, listUsers, updateUserRole, deleteUser };
