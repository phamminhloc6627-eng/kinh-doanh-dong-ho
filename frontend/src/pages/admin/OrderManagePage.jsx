import { useState, useEffect, useMemo, useCallback } from 'react';
import { FiCheckCircle, FiTruck, FiXCircle } from 'react-icons/fi';
import axios from 'axios';

const OrderManagePage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchOrders = useCallback(async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const { data } = await axios.get('http://localhost:5000/api/orders', {
        headers: { Authorization: `Bearer ${userInfo?.token}` },
      });
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Lỗi lấy danh sách đơn hàng:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        const { data } = await axios.get('http://localhost:5000/api/orders', {
          headers: { Authorization: `Bearer ${userInfo?.token}` },
        });
        if (!cancelled) setOrders(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Lỗi lấy danh sách đơn hàng:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    init();
    return () => { cancelled = true; };
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      await axios.patch(
        `http://localhost:5000/api/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${userInfo?.token}` } }
      );
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || 'Lỗi khi cập nhật trạng thái đơn hàng');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((item) => {
      const customerName = item.userId?.name || 'Khách vãng lai';
      const customerEmail = item.userId?.email || '';
      const phone = item.shippingAddress?.phone || '';
      const orderId = String(item._id || '');

      const matchesSearch =
        orderId.toLowerCase().includes(search.toLowerCase()) ||
        customerName.toLowerCase().includes(search.toLowerCase()) ||
        customerEmail.toLowerCase().includes(search.toLowerCase()) ||
        phone.includes(search);

      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'paid':
        return (
          <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
            Đã thanh toán
          </span>
        );
      case 'shipping':
        return (
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
            Đang giao hàng
          </span>
        );
      case 'completed':
        return (
          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
            Đã hoàn thành
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
            Đã hủy
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-semibold">
            Chờ thanh toán
          </span>
        );
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý Đơn hàng</h1>
          <p className="text-sm text-gray-500 mt-1">Theo dõi thanh toán và xử lý giao hàng</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã đơn, tên, email, SĐT..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg outline-none"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ thanh toán</option>
            <option value="paid">Đã thanh toán</option>
            <option value="shipping">Đang giao hàng</option>
            <option value="completed">Đã hoàn thành</option>
            <option value="cancelled">Đã hủy</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="px-6 py-4">Mã đơn</th>
                <th className="px-6 py-4">Khách hàng</th>
                <th className="px-6 py-4">Ngày đặt</th>
                <th className="px-6 py-4">Tổng tiền</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4 text-right">Cập nhật trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                    Đang tải danh sách đơn hàng...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                    Không có đơn hàng nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-indigo-600 font-mono">#{String(item._id).slice(-8)}</div>
                      <div className="text-xs text-gray-400 font-mono">{item._id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{item.userId?.name || 'Khách hàng'}</div>
                      <div className="text-gray-500 text-xs">{item.shippingAddress?.phone || item.userId?.email}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(item.createdAt).toLocaleDateString('vi-VN')} {new Date(item.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">{formatPrice(item.totalAmount)}</td>
                    <td className="px-6 py-4">{renderStatusBadge(item.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {item.status === 'pending' && (
                          <button
                            onClick={() => updateStatus(item._id, 'paid')}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors inline-flex items-center gap-1 text-xs font-semibold"
                            title="Xác nhận đã thanh toán (nếu kiểm tra thủ công)"
                          >
                            <FiCheckCircle className="text-base" /> Đã nhận tiền
                          </button>
                        )}
                        {item.status === 'paid' && (
                          <button
                            onClick={() => updateStatus(item._id, 'shipping')}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center gap-1 text-xs font-semibold"
                            title="Chuyển sang giao hàng"
                          >
                            <FiTruck className="text-base" /> Giao hàng
                          </button>
                        )}
                        {item.status === 'shipping' && (
                          <button
                            onClick={() => updateStatus(item._id, 'completed')}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors inline-flex items-center gap-1 text-xs font-semibold"
                            title="Đánh dấu hoàn thành"
                          >
                            <FiCheckCircle className="text-base" /> Hoàn thành
                          </button>
                        )}
                        {item.status !== 'completed' && item.status !== 'cancelled' && (
                          <button
                            onClick={() => {
                              if (window.confirm('Bạn có chắc muốn hủy đơn hàng này?')) {
                                updateStatus(item._id, 'cancelled');
                              }
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Hủy đơn"
                          >
                            <FiXCircle className="text-base" />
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
          <span>Tổng cộng {filteredOrders.length} đơn hàng</span>
        </div>
      </div>
    </div>
  );
};

export default OrderManagePage;
