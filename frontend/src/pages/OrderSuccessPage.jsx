import { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiCheckCircle,
  FiPackage,
  FiHome,
  FiShoppingBag,
  FiMapPin,
  FiCalendar,
  FiClock,
} from 'react-icons/fi';
import axios from 'axios';
import { LUXURY_EASE, formatVND } from '../utils/uiHelpers';

const OrderSuccessPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const initialOrder = location.state?.order || null;
  const [order, setOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await axios.get(`http://localhost:5000/api/orders/${id}`);
        setOrder(data);
      } catch (err) {
        console.error('Lỗi tải chi tiết đơn hàng:', err);
        if (!initialOrder) {
          setError('Không tìm thấy thông tin đơn hàng hoặc đường dẫn không hợp lệ.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrder();
    }
  }, [id, initialOrder]);

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block w-11 h-11 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-white/55 text-sm">Đang tải thông tin đơn hàng...</p>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="py-20 max-w-lg mx-auto text-center px-4">
        <div className="p-8 bg-rose-500/10 border border-rose-500/30 rounded-3xl text-rose-200">
          <h2 className="font-serif text-2xl font-bold mb-2 text-white">Đã có lỗi xảy ra</h2>
          <p className="text-sm mb-6">{error}</p>
          <Link
            to="/"
            className="inline-flex px-6 py-3 bg-gold-gradient text-[#07080b] rounded-full text-sm font-bold"
          >
            Quay về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
      <div className="bg-[#0e111a] rounded-[2.25rem] border border-[#d4af37]/25 luxury-shadow overflow-hidden p-6 sm:p-10">
        {/* Confirmation Header */}
        <div className="text-center pb-8 border-b border-white/[0.08]">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: LUXURY_EASE }}
            className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-400/35 text-4xl text-emerald-400 shadow-[0_0_32px_rgba(16,185,129,0.2)]"
          >
            <FiCheckCircle />
          </motion.div>

          <span className="inline-block px-3.5 py-1 bg-emerald-500/12 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold rounded-full uppercase tracking-[0.2em] mb-3">
            Đã thanh toán thành công
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-white">
            Cảm Ơn Quý Khách Đã Đặt Hàng!
          </h1>
          <p className="mt-2.5 text-white/55 text-sm sm:text-base max-w-md mx-auto">
            Đơn hàng của bạn đã được xác nhận thanh toán và đang được kiểm định chuẩn bị đóng gói VIP.
          </p>
        </div>

        {/* Order Meta */}
        <div className="py-6 border-b border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-white/45 block mb-1 text-xs uppercase tracking-wider">
              Mã đơn hàng
            </span>
            <span className="font-mono font-bold text-[#f0d78c] text-base">
              #{String(order._id).slice(-8)}
            </span>
            <div className="text-xs text-white/35 font-mono mt-0.5">{order._id}</div>
          </div>
          <div>
            <span className="text-white/45 block mb-1 text-xs uppercase tracking-wider">
              Thời gian thanh toán
            </span>
            <div className="flex items-center gap-2 font-medium text-white">
              <FiCalendar className="text-[#d4af37]" />
              <span>
                {order.paidAt
                  ? new Date(order.paidAt).toLocaleDateString('vi-VN')
                  : new Date(order.createdAt).toLocaleDateString('vi-VN')}
              </span>
              <FiClock className="text-[#d4af37] ml-1" />
              <span>
                {order.paidAt
                  ? new Date(order.paidAt).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : new Date(order.createdAt).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
              </span>
            </div>
          </div>
        </div>

        {/* Shipping Address */}
        {order.shippingAddress && (
          <div className="py-6 border-b border-white/[0.08] text-sm">
            <h2 className="font-semibold text-white flex items-center gap-2 mb-3">
              <FiMapPin className="text-[#d4af37]" /> Địa chỉ nhận hàng
            </h2>
            <div className="bg-white/[0.03] border border-white/[0.06] p-4 rounded-2xl text-white/70 space-y-1">
              <p className="font-semibold text-white">{order.userId?.name || 'Khách hàng'}</p>
              <p>
                Số điện thoại:{' '}
                <span className="font-mono text-white">{order.shippingAddress.phone}</span>
              </p>
              <p>
                {order.shippingAddress.address}, {order.shippingAddress.city}
              </p>
            </div>
          </div>
        )}

        {/* Ordered Items */}
        {order.items && order.items.length > 0 && (
          <div className="py-6 border-b border-white/[0.08]">
            <h2 className="font-semibold text-white flex items-center gap-2 mb-4 text-sm">
              <FiPackage className="text-[#d4af37]" /> Sản phẩm đã đặt
            </h2>
            <div className="space-y-3">
              {order.items.map((item, idx) => {
                const prod = item.productId || {};
                const image = prod.images && prod.images[0] ? prod.images[0] : null;
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3.5 bg-white/[0.03] border border-white/[0.06] rounded-2xl"
                  >
                    <div className="flex items-center gap-3.5">
                      {image && (
                        <img
                          src={image}
                          alt={prod.title}
                          className="w-12 h-12 rounded-xl object-cover bg-[#151926]"
                        />
                      )}
                      <div>
                        <div className="font-serif font-semibold text-white text-sm">
                          {prod.title || 'Đồng hồ cao cấp'}
                        </div>
                        <div className="text-xs text-white/45">
                          {prod.brand} · SL: {item.qty}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono font-bold text-[#f0d78c] text-sm">
                      {formatVND(item.price * item.qty)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Payment Summary */}
        <div className="py-6 border-b border-white/[0.08] space-y-2.5 text-sm">
          <div className="flex justify-between text-white/60">
            <span>Phương thức:</span>
            <span className="font-medium text-white">Chuyển khoản VietQR</span>
          </div>
          <div className="flex justify-between text-white/60">
            <span>Trạng thái đơn:</span>
            <span className="font-semibold text-emerald-300 bg-emerald-500/12 border border-emerald-500/25 px-2.5 py-0.5 rounded-full text-xs">
              Đã thanh toán
            </span>
          </div>
          <div className="flex justify-between items-center pt-3 text-base font-bold text-white border-t border-white/[0.08]">
            <span>Tổng tiền đã thanh toán:</span>
            <span className="font-mono text-2xl text-[#f0d78c]">
              {formatVND(order.totalAmount)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/products"
            className="btn-sheen px-7 py-3.5 bg-gold-gradient text-[#07080b] text-sm font-bold rounded-full shadow-[0_10px_28px_rgba(212,175,55,0.28)] flex items-center justify-center gap-2"
          >
            <FiShoppingBag /> Tiếp tục mua sắm
          </Link>
          <Link
            to="/"
            className="px-7 py-3.5 bg-white/[0.06] border border-white/12 text-white text-sm font-semibold rounded-full hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
          >
            <FiHome /> Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
