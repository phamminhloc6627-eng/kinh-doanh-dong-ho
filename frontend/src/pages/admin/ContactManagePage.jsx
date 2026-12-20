import { useState, useEffect, useMemo } from 'react';
import { FiMail, FiPhone, FiTrash2, FiSearch, FiMessageSquare, FiExternalLink, FiX } from 'react-icons/fi';
import axios from 'axios';

const ContactManagePage = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedContact, setSelectedContact] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [updating, setUpdating] = useState(false);

  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const isAdmin = userInfo?.role === 'admin';

  useEffect(() => {
    let cancelled = false;
    const fetchContacts = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/contacts', {
          headers: { Authorization: `Bearer ${userInfo?.token}` },
        });
        if (!cancelled) setContacts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Lỗi tải danh sách liên hệ:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchContacts();
    return () => { cancelled = true; };
  }, [userInfo?.token]);

  const updateStatus = async (id, status, notes) => {
    try {
      setUpdating(true);
      const payload = { status };
      if (notes !== undefined) payload.notes = notes;

      const { data } = await axios.patch(
        `http://localhost:5000/api/contacts/${id}/status`,
        payload,
        { headers: { Authorization: `Bearer ${userInfo?.token}` } }
      );

      setContacts((prev) => prev.map((c) => (c._id === id ? data : c)));
      if (selectedContact?._id === id) {
        setSelectedContact(data);
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
    } finally {
      setUpdating(false);
    }
  };

  const deleteHandler = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa yêu cầu liên hệ này?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/contacts/${id}`, {
        headers: { Authorization: `Bearer ${userInfo?.token}` },
      });
      setContacts((prev) => prev.filter((c) => c._id !== id));
      if (selectedContact?._id === id) setSelectedContact(null);
    } catch (error) {
      alert(error.response?.data?.message || 'Lỗi khi xóa yêu cầu liên hệ');
    }
  };

  const openDetail = (contact) => {
    setSelectedContact(contact);
    setNoteText(contact.notes || '');
  };

  const filteredContacts = useMemo(() => {
    return contacts.filter((item) => {
      const q = search.toLowerCase();
      const matchesSearch =
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);

      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [contacts, search, statusFilter]);

  const stats = useMemo(() => {
    const total = contacts.length;
    const pending = contacts.filter((c) => c.status === 'pending').length;
    const processing = contacts.filter((c) => c.status === 'processing').length;
    const resolved = contacts.filter((c) => c.status === 'resolved').length;
    return { total, pending, processing, resolved };
  }, [contacts]);

  const renderBadge = (status) => {
    switch (status) {
      case 'resolved':
        return <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">Đã hỗ trợ</span>;
      case 'processing':
        return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">Đang xử lý</span>;
      case 'pending':
      default:
        return <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-semibold">Chờ hỗ trợ</span>;
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hỗ trợ khách hàng</h1>
          <p className="text-sm text-gray-500 mt-1">Xem và xử lý các yêu cầu, câu hỏi từ trang Liên hệ của khách hàng</p>
        </div>
      </div>

      {/* Thống kê nhanh */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="text-gray-500 text-xs font-semibold uppercase">Tổng yêu cầu</div>
          <div className="text-2xl font-extrabold text-gray-900 mt-2">{stats.total}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-amber-100 shadow-sm">
          <div className="text-amber-600 text-xs font-semibold uppercase">Chờ hỗ trợ</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-2">{stats.pending}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-blue-100 shadow-sm">
          <div className="text-blue-600 text-xs font-semibold uppercase">Đang xử lý</div>
          <div className="text-2xl font-extrabold text-blue-600 mt-2">{stats.processing}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <div className="text-emerald-600 text-xs font-semibold uppercase">Đã giải quyết</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-2">{stats.resolved}</div>
        </div>
      </div>

      {/* Bộ lọc và Tìm kiếm */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-3 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên khách hàng, email, chủ đề..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg outline-none text-sm"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ hỗ trợ</option>
            <option value="processing">Đang xử lý</option>
            <option value="resolved">Đã hỗ trợ</option>
          </select>
        </div>

        {/* Bảng danh sách liên hệ */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="px-6 py-4">Khách hàng</th>
                <th className="px-6 py-4">Chủ đề</th>
                <th className="px-6 py-4">Thời gian</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4">Nhân viên hỗ trợ</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                    Đang tải danh sách yêu cầu...
                  </td>
                </tr>
              ) : filteredContacts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                    Không có yêu cầu liên hệ nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredContacts.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{item.name}</div>
                      <a href={`mailto:${item.email}`} className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1">
                        <FiMail className="shrink-0" /> {item.email}
                      </a>
                      {item.phone && (
                        <div className="text-xs text-gray-500 mt-0.5 inline-flex items-center gap-1 ml-2">
                          <FiPhone className="shrink-0" /> {item.phone}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <div className="font-medium text-gray-900 truncate" title={item.subject}>
                        {item.subject}
                      </div>
                      <div className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                        {item.message}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-xs whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString('vi-VN')} {new Date(item.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {renderBadge(item.status)}
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-600 whitespace-nowrap">
                      {item.handledBy ? (
                        <span className="font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                          {item.handledBy.name}
                        </span>
                      ) : (
                        <span className="text-gray-400">Chưa nhận</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openDetail(item)}
                          className="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                        >
                          <FiMessageSquare /> Xem & Hỗ trợ
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => deleteHandler(item._id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Xóa yêu cầu (Chỉ Admin)"
                          >
                            <FiTrash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
          <span>Tổng cộng {filteredContacts.length} yêu cầu</span>
        </div>
      </div>

      {/* Modal chi tiết và hỗ trợ khách hàng */}
      {selectedContact && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-gray-100 relative">
            <button
              onClick={() => setSelectedContact(null)}
              className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"
            >
              <FiX className="text-xl" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                <FiMail className="text-xl" />
              </span>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Chi tiết yêu cầu hỗ trợ</h3>
                <p className="text-xs text-gray-500">
                  Gửi lúc {new Date(selectedContact.createdAt).toLocaleString('vi-VN')}
                </p>
              </div>
            </div>

            {/* Thông tin khách hàng */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500 block text-xs">Khách hàng:</span>
                <span className="font-bold text-gray-900">{selectedContact.name}</span>
              </div>
              <div>
                <span className="text-gray-500 block text-xs">Email:</span>
                <span className="font-semibold text-indigo-600">{selectedContact.email}</span>
              </div>
              {selectedContact.phone && (
                <div>
                  <span className="text-gray-500 block text-xs">Số điện thoại:</span>
                  <span className="font-semibold text-gray-900">{selectedContact.phone}</span>
                </div>
              )}
              <div>
                <span className="text-gray-500 block text-xs">Trạng thái hiện tại:</span>
                <span className="mt-0.5 inline-block">{renderBadge(selectedContact.status)}</span>
              </div>
            </div>

            {/* Nội dung tin nhắn */}
            <div className="mb-6">
              <h4 className="text-xs uppercase tracking-wider text-gray-500 font-bold mb-1">Chủ đề:</h4>
              <p className="text-base font-bold text-gray-900 mb-3">{selectedContact.subject}</p>
              <h4 className="text-xs uppercase tracking-wider text-gray-500 font-bold mb-1">Nội dung yêu cầu:</h4>
              <div className="bg-gray-50 p-4 rounded-xl text-gray-800 text-sm whitespace-pre-wrap border border-gray-200 leading-relaxed">
                {selectedContact.message}
              </div>
            </div>

            {/* Nút trả lời Email trực tiếp */}
            <div className="mb-6">
              <a
                href={`mailto:${selectedContact.email}?subject=${encodeURIComponent('Phản hồi từ WatchStore: ' + selectedContact.subject)}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white font-semibold text-sm rounded-xl hover:bg-indigo-700 shadow-md transition-all"
              >
                <FiExternalLink /> Mở Email trả lời khách hàng ({selectedContact.email})
              </a>
            </div>

            {/* Ghi chú và cập nhật trạng thái */}
            <div className="border-t border-gray-200 pt-6">
              <h4 className="font-bold text-gray-900 text-sm mb-2">Ghi chú của nhân viên hỗ trợ</h4>
              <textarea
                rows="3"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Nhập ghi chú hỗ trợ nội bộ (ví dụ: Đã gọi điện tư vấn lúc 14h, khách đồng ý mua mẫu Submariner...)"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-600 resize-none mb-4"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-600">Đổi trạng thái:</span>
                  <button
                    disabled={updating}
                    onClick={() => updateStatus(selectedContact._id, 'pending', noteText)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      selectedContact.status === 'pending'
                        ? 'bg-amber-600 text-white'
                        : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                    }`}
                  >
                    Chờ hỗ trợ
                  </button>
                  <button
                    disabled={updating}
                    onClick={() => updateStatus(selectedContact._id, 'processing', noteText)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      selectedContact.status === 'processing'
                        ? 'bg-blue-600 text-white'
                        : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                    }`}
                  >
                    Đang xử lý
                  </button>
                  <button
                    disabled={updating}
                    onClick={() => updateStatus(selectedContact._id, 'resolved', noteText)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      selectedContact.status === 'resolved'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    }`}
                  >
                    Đã hỗ trợ xong
                  </button>
                </div>

                <button
                  disabled={updating}
                  onClick={() => updateStatus(selectedContact._id, selectedContact.status, noteText)}
                  className="px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition-colors"
                >
                  Lưu ghi chú
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactManagePage;
