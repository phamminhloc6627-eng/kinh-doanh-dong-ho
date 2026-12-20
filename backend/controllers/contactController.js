const Contact = require('../models/Contact');

// @desc    Gửi yêu cầu liên hệ mới từ khách hàng
// @route   POST /api/contacts
// @access  Public
const createContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ họ tên, email, chủ đề và nội dung tin nhắn.' });
    }

    const contact = await Contact.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : '',
      subject: String(subject).trim(),
      message: String(message).trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Yêu cầu của bạn đã được gửi thành công! Đội ngũ nhân viên sẽ liên hệ hỗ trợ bạn sớm nhất.',
      contact,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lấy danh sách tất cả yêu cầu liên hệ (cho nhân viên và admin)
// @route   GET /api/contacts
// @access  Private/Staff or Admin
const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({})
      .populate('handledBy', 'name email role')
      .sort({ createdAt: -1 });

    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cập nhật trạng thái xử lý và ghi chú hỗ trợ
// @route   PATCH /api/contacts/:id/status
// @access  Private/Staff or Admin
const updateContactStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    if (status && !['pending', 'processing', 'resolved'].includes(status)) {
      return res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
    }

    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Không tìm thấy yêu cầu liên hệ.' });
    }

    if (status) contact.status = status;
    if (notes !== undefined) contact.notes = notes;
    contact.handledBy = req.user._id;

    const updated = await contact.save();
    const populated = await Contact.findById(updated._id).populate('handledBy', 'name email role');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Xóa yêu cầu liên hệ (Chỉ Admin)
// @route   DELETE /api/contacts/:id
// @access  Private/Admin
const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Không tìm thấy yêu cầu liên hệ.' });
    }

    await Contact.deleteOne({ _id: contact._id });
    res.json({ message: 'Đã xóa yêu cầu liên hệ.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createContact,
  getContacts,
  updateContactStatus,
  deleteContact,
};
