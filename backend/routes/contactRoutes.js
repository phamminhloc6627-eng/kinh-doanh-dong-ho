const express = require('express');
const router = express.Router();
const {
  createContact,
  getContacts,
  updateContactStatus,
  deleteContact,
} = require('../controllers/contactController');
const { protect, staffOrAdmin, adminOnly } = require('../middleware/authMiddleware');

// Khách hàng gửi yêu cầu (Public)
router.post('/', createContact);

// Nhân viên và Admin xem và xử lý hỗ trợ
router.get('/', protect, staffOrAdmin, getContacts);
router.patch('/:id/status', protect, staffOrAdmin, updateContactStatus);

// Chỉ Admin mới được quyền xóa liên hệ
router.delete('/:id', protect, adminOnly, deleteContact);

module.exports = router;
