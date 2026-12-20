import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiTrash2,
  FiClock,
  FiCheck,
  FiCopy,
  FiShoppingBag,
  FiArrowRight,
  FiShield,
} from 'react-icons/fi';
import axios from 'axios';
import { LUXURY_EASE, formatVND, showToast } from '../utils/uiHelpers';

const readCart = () => {
  try {
    const cart = JSON.parse(localStorage.getItem('cartItems') || '[]');
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
};

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('userInfo') || 'null');
  } catch {
    return null;
  }
};

const CartPage = () => {
  const [cartItems, setCartItems] = useState(readCart);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    postalCode: '',
    phone: '',
  });
  const [order, setOrder] = useState(null);
  const [isPaid, setIsPaid] = useState(false);
  const [copied, setCopied] = useState(false);
  const [paymentQr, setPaymentQr] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Lắng nghe trạng thái thanh toán từ SePay qua polling
  useEffect(() => {
    if (!order?._id || isPaid) return;

    const interval = setInterval(async () => {
      try {
        const { data } = await axios.get(`http://localhost:5000/api/orders/${order._id}/status`);
        if (data.isPaid) {
          setIsPaid(true);
          clearInterval(interval);
          navigate(`/order-success/${order._id}`, { state: { order } });
        }
      } catch {
        // Polling background silent error
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [order, isPaid, navigate]);

  const handleSimulatePayment = async () => {
    try {
      await axios.post('http://localhost:5000/api/payments/simulate-sepay', {
        orderId: order._id,
      });
      setIsPaid(true);
      navigate(`/order-success/${order._id}`, { state: { order } });
    } catch (err) {
      showToast(
        'Lỗi giả lập thanh toán: ' + (err.response?.data?.message || err.message),
        'error'
      );
    }
  };

  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    window.dispatchEvent(new Event('cartUpdated'));
  }, [cartItems]);

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0),
    [cartItems]
  );
  const itemCount = cartItems.reduce((sum, item) => sum + Number(item.qty), 0);

  const updateQty = (id, quantity) =>
    setCartItems((current) =>
      current.map((item) =>
        String(item.product) === String(id) ? { ...item, qty: quantity } : item
      )
    );

  const removeFromCart = (id) => {
    setCartItems((current) => current.filter((item) => String(item.product) !== String(id)));
    showToast('Đã xóa sản phẩm khỏi giỏ hàng', 'info');
  };

  const beginCheckout = () => {
    const user = readUser();
    if (!user?.token) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    setErrorMessage('');
    setCheckoutOpen(true);
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    const user = readUser();
    if (!user?.token) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    setSubmitting(true);
    setErrorMessage('');
    try {
      const { data } = await axios.post(
        'http://localhost:5000/api/orders',
        {
          items: cartItems.map((item) => ({ productId: item.product, qty: Number(item.qty) })),
          shippingAddress,
        },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setOrder(data);
      setCartItems([]);
      setCheckoutOpen(false);
      try {
        const { data: qrData } = await axios.get('http://localhost:5000/api/payments/bank-qr', {
          params: {
            amount: data.totalAmount,
            description: `Don ${String(data._id).slice(-8)}`,
          },
        });
        setPaymentQr(qrData);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || 'Đơn đã được tạo; chưa lấy được mã QR chuyển khoản.'
        );
      }
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('userInfo');
        showToast('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để đặt hàng!', 'error');
        navigate('/login', { state: { from: '/cart' } });
        return;
      }
      setErrorMessage(
        error.response?.data?.message ||
          'Không tạo được đơn hàng. Hãy kiểm tra máy chủ rồi thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (order && isPaid) {
    return (
      <div className="max-w-xl mx-auto px-4 py-28 text-center">
        <div className="inline-block w-12 h-12 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin mb-5" />
        <h2 className="font-serif text-2xl font-bold text-white">Đã nhận được thanh toán!</h2>
        <p className="text-white/55 text-sm mt-2">
          Đang chuyển bạn sang trang hóa đơn xác nhận đơn hàng...
        </p>
      </div>
    );
  }

  if (order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="rounded-[2rem] border border-[#d4af37]/30 bg-[#0e111a] p-6 sm:p-10 text-center luxury-shadow">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#d4af37]/15 border border-[#d4af37]/40 text-3xl text-[#f0d78c]">
            <FiClock className="animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <span className="inline-block px-3.5 py-1 bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#f0d78c] text-[11px] font-bold rounded-full uppercase tracking-[0.2em] mb-3">
            Chờ chuyển khoản VietQR
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">
            Đơn Hàng Đang Chờ Thanh Toán
          </h1>
          <p className="mt-2 text-sm text-white/55">
            Mã đơn hàng: <span className="font-mono font-semibold text-white">{order._id}</span>
          </p>

          <div className="mt-5 p-3.5 bg-indigo-500/10 border border-indigo-400/25 rounded-2xl flex items-center justify-center gap-2.5 text-xs sm:text-sm text-indigo-200 font-medium">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-400" />
            </span>
            Hệ thống đang tự động lắng nghe giao dịch chuyển khoản...
          </div>

          {paymentQr && (
            <div className="mt-7 border-t border-white/[0.08] pt-7">
              {/* Keep QR on crisp white pad for reliable camera scanning */}
              <div className="bg-white p-4 rounded-2xl inline-block shadow-2xl">
                <img
                  src={paymentQr.qrUrl}
                  alt="Mã QR chuyển khoản"
                  className="mx-auto w-56 h-56 rounded-lg"
                />
                <div className="mt-3 text-sm text-gray-900 font-bold">
                  {paymentQr.bankId} · {paymentQr.account}
                </div>
                {paymentQr.accountName && (
                  <div className="text-xs text-gray-500 uppercase font-medium">
                    {paymentQr.accountName}
                  </div>
                )}
              </div>

              <div className="mt-6 max-w-md mx-auto bg-white/[0.04] p-4 rounded-2xl text-left border border-white/[0.08] text-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-white/55">Số tiền:</span>
                  <span className="font-mono text-lg font-bold text-[#f0d78c]">
                    {formatVND(paymentQr.amount)}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-white/55">Nội dung CK:</span>
                  <div className="flex items-center gap-2 font-mono font-bold text-white bg-[#07080b] px-3 py-1.5 border border-white/15 rounded-xl">
                    <span>{paymentQr.description}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(paymentQr.description);
                        setCopied(true);
                        showToast('Đã sao chép nội dung chuyển khoản', 'success');
                        setTimeout(() => setCopied(false), 2000);
                      }}
                      className="text-xs text-[#e8cc7a] hover:text-white p-0.5"
                      title="Sao chép nội dung"
                    >
                      {copied ? (
                        <FiCheck className="text-emerald-400 text-base" />
                      ) : (
                        <FiCopy className="text-base" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs text-amber-300/85 font-medium">
                Giữ đúng nội dung chuyển khoản để hệ thống tự động phát hiện và xác nhận ngay lập tức.
              </p>

              <div className="mt-6 pt-5 border-t border-dashed border-white/10">
                <button
                  type="button"
                  onClick={handleSimulatePayment}
                  className="px-4 py-2.5 text-xs font-semibold text-emerald-300 bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-full transition-colors inline-flex items-center gap-1.5"
                >
                  ⚡ [Demo / Test]: Giả lập hệ thống báo đã nhận tiền
                </button>
              </div>
            </div>
          )}

          {errorMessage && (
            <p className="mt-5 rounded-xl bg-amber-500/12 border border-amber-500/30 p-3 text-sm text-amber-200">
              {errorMessage}
            </p>
          )}
          <div className="mt-7">
            <Link
              to="/products"
              className="text-sm text-white/55 hover:text-[#f0d78c] underline transition-colors"
            >
              Quay về xem tiếp bộ sưu tập
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-10">
        <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#d4af37] block mb-2">
          Shopping Bag
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">Giỏ Hàng Của Bạn</h1>
      </div>

      {!cartItems.length ? (
        <div className="text-center py-24 px-6 rounded-[2rem] glass-panel">
          <div className="w-16 h-16 rounded-full bg-[#d4af37]/12 border border-[#d4af37]/30 text-[#f0d78c] flex items-center justify-center mx-auto mb-5 text-2xl">
            <FiShoppingBag />
          </div>
          <h2 className="font-serif text-2xl font-bold text-white mb-2">Giỏ hàng đang trống</h2>
          <p className="text-white/55 text-sm mb-8 max-w-md mx-auto">
            Hãy khám phá những tuyệt phẩm cơ khí đẳng cấp và chọn chiếc đồng hồ xứng tầm phong cách của bạn.
          </p>
          <Link
            to="/products"
            className="btn-sheen inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-[#07080b] bg-gold-gradient shadow-[0_10px_28px_rgba(212,175,55,0.28)]"
          >
            Khám phá bộ sưu tập <FiArrowRight />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            <AnimatePresence mode="popLayout">
              {cartItems.map((item) => (
                <motion.div
                  layout
                  key={item.product}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -24, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  className="bg-[#0e111a] p-4 sm:p-6 rounded-3xl border border-white/[0.07] hover:border-[#d4af37]/30 transition-colors flex flex-col sm:flex-row items-center gap-6"
                >
                  <Link
                    to={`/product/${item.product}`}
                    className="w-full sm:w-28 h-28 flex-shrink-0 bg-[#151926] rounded-2xl overflow-hidden border border-white/[0.06]"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover hover:scale-108 transition-transform duration-500"
                      />
                    )}
                  </Link>
                  <div className="flex-grow w-full text-center sm:text-left min-w-0">
                    <div className="text-[11px] font-mono font-semibold text-[#d4af37] uppercase tracking-[0.2em] mb-1">
                      {item.brand}
                    </div>
                    <Link
                      to={`/product/${item.product}`}
                      className="font-serif text-lg font-bold text-white hover:text-[#f0d78c] transition-colors block truncate"
                    >
                      {item.title}
                    </Link>
                    <div className="font-mono text-base font-semibold text-white/90 mt-2">
                      {formatVND(item.price)}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center rounded-full bg-white/[0.04] border border-white/12 p-1">
                      <button
                        type="button"
                        aria-label="Giảm số lượng"
                        onClick={() => updateQty(item.product, Math.max(1, Number(item.qty) - 1))}
                        className="w-8 h-8 rounded-full hover:bg-white/10 text-white flex items-center justify-center"
                      >
                        −
                      </button>
                      <span className="w-9 text-center font-mono text-sm font-semibold text-white">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label="Tăng số lượng"
                        onClick={() =>
                          updateQty(
                            item.product,
                            Math.min(Number(item.stock) || 99, Number(item.qty) + 1)
                          )
                        }
                        className="w-8 h-8 rounded-full hover:bg-white/10 text-white flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product)}
                      className="w-9 h-9 rounded-full text-white/40 hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center transition-colors"
                      title="Xóa sản phẩm"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-[#0e111a] p-6 sm:p-8 rounded-[2rem] border border-white/[0.08] sticky top-24 luxury-shadow">
              <h2 className="font-serif text-xl font-bold text-white mb-6">Tóm Tắt Đơn Hàng</h2>
              <div className="space-y-4 mb-6 text-sm">
                <div className="flex justify-between text-white/60">
                  <span>Tạm tính ({itemCount} sản phẩm)</span>
                  <span className="font-mono font-medium text-white">{formatVND(subtotal)}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Vận chuyển bảo mật VIP</span>
                  <span className="font-semibold text-emerald-400">Miễn phí</span>
                </div>
                <div className="border-t border-white/[0.08] pt-4 flex justify-between items-center">
                  <span className="text-base font-bold text-white">Tổng cộng</span>
                  <span className="font-mono text-xl font-bold text-[#f0d78c]">
                    {formatVND(subtotal)}
                  </span>
                </div>
              </div>

              {!checkoutOpen ? (
                <button
                  type="button"
                  onClick={beginCheckout}
                  className="btn-sheen w-full py-4 px-5 rounded-full font-bold text-sm text-[#07080b] bg-gold-gradient shadow-[0_10px_28px_rgba(212,175,55,0.28)] hover:brightness-110 transition-all"
                >
                  {readUser()?.token ? 'Tiến Hành Thanh Toán' : 'Đăng Nhập Để Mua Hàng'}
                </button>
              ) : (
                <motion.form
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={placeOrder}
                  className="space-y-3 pt-2 border-t border-white/[0.08]"
                >
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4af37] pt-2">
                    Thông tin giao hàng
                  </h3>
                  <input
                    required
                    autoComplete="street-address"
                    placeholder="Địa chỉ nhận hàng"
                    value={shippingAddress.address}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, address: e.target.value })
                    }
                    className="w-full rounded-xl bg-white/[0.04] border border-white/12 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#d4af37]/60"
                  />
                  <input
                    required
                    autoComplete="address-level2"
                    placeholder="Tỉnh / Thành phố"
                    value={shippingAddress.city}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, city: e.target.value })
                    }
                    className="w-full rounded-xl bg-white/[0.04] border border-white/12 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#d4af37]/60"
                  />
                  <input
                    required
                    placeholder="Mã bưu điện"
                    value={shippingAddress.postalCode}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, postalCode: e.target.value })
                    }
                    className="w-full rounded-xl bg-white/[0.04] border border-white/12 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#d4af37]/60"
                  />
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    placeholder="Số điện thoại"
                    value={shippingAddress.phone}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, phone: e.target.value })
                    }
                    className="w-full rounded-xl bg-white/[0.04] border border-white/12 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#d4af37]/60"
                  />
                  <button
                    disabled={submitting}
                    className="btn-sheen w-full rounded-full bg-gold-gradient px-4 py-3.5 text-sm font-bold text-[#07080b] disabled:opacity-60 mt-2"
                  >
                    {submitting ? 'Đang tạo đơn hàng...' : 'Xác Nhận Đặt Hàng'}
                  </button>
                </motion.form>
              )}

              {errorMessage && (
                <p role="alert" className="mt-4 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl p-3">
                  {errorMessage}
                </p>
              )}

              <div className="mt-6 pt-5 border-t border-white/[0.07] flex items-center justify-center gap-2 text-xs text-white/45">
                <FiShield className="text-[#d4af37]" /> Bảo hiểm vận chuyển 100% giá trị
              </div>

              <Link
                to="/products"
                className="text-center block text-xs text-[#e8cc7a] hover:text-white font-semibold mt-4 transition-colors"
              >
                ← Tiếp tục khám phá bộ sưu tập
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
