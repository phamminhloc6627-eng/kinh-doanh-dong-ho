import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiArrowLeft,
  FiShield,
  FiTruck,
  FiAward,
  FiShoppingBag,
  FiCheck,
  FiMinus,
  FiPlus,
} from 'react-icons/fi';
import { LUXURY_EASE, formatVND, showToast } from '../utils/uiHelpers';

const mockProduct = {
  _id: '1',
  title: 'Rolex Submariner Date',
  brand: 'Rolex',
  price: 250000000,
  images: [
    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
  ],
  category: 'Nam',
  description:
    'Đồng hồ lặn kinh điển của Rolex với khả năng chống nước tuyệt đối, thiết kế sang trọng và bộ máy cơ học tinh xảo siêu bền bỉ theo năm tháng.',
  stock: 5,
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`http://localhost:5000/api/products/${id}`);
        setProduct(data);
        setActiveImageIndex(0);
      } catch (error) {
        console.error('Lỗi kết nối API, dùng dữ liệu giả', error);
        setProduct({ ...mockProduct, _id: id });
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const addToCartHandler = (silent = false) => {
    try {
      const safeQty = Math.max(1, Number(qty) || 1);
      const currentCart = JSON.parse(localStorage.getItem('cartItems') || '[]');
      const productKey = String(product._id);
      const existingItem = currentCart.find((item) => String(item.product) === productKey);
      if (existingItem) {
        existingItem.qty = Math.min(product.stock, Number(existingItem.qty) + safeQty);
      } else {
        currentCart.push({
          product: productKey,
          title: product.title,
          brand: product.brand,
          price: product.price,
          image: product.images?.[0] || '',
          qty: safeQty,
          stock: product.stock,
        });
      }
      localStorage.setItem('cartItems', JSON.stringify(currentCart));
      window.dispatchEvent(new Event('cartUpdated'));
      if (!silent) {
        showToast(`Đã thêm ${safeQty} × ${product.title} vào giỏ hàng`, 'success');
      }
      return true;
    } catch {
      showToast('Không thể lưu giỏ hàng trên trình duyệt này.', 'error');
      return false;
    }
  };

  const buyNowHandler = () => {
    if (addToCartHandler(true)) {
      navigate('/cart');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-square rounded-[2rem] skeleton-shimmer" />
          <div className="space-y-5 py-6">
            <div className="h-4 w-28 rounded-full skeleton-shimmer" />
            <div className="h-12 w-4/5 rounded-2xl skeleton-shimmer" />
            <div className="h-9 w-48 rounded-xl skeleton-shimmer" />
            <div className="h-28 w-full rounded-2xl skeleton-shimmer" />
            <div className="h-14 w-full rounded-2xl skeleton-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="rounded-3xl glass-panel p-10">
          <h2 className="font-serif text-2xl font-bold text-white mb-3">
            Không tìm thấy sản phẩm
          </h2>
          <p className="text-sm text-white/55 mb-6">
            Mẫu đồng hồ này có thể đã được sưu tầm hoặc không còn tồn tại.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold-gradient text-[#07080b] text-sm font-bold"
          >
            <FiArrowLeft /> Quay lại bộ sưu tập
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [mockProduct.images[0]];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <Link
        to="/products"
        className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/55 hover:text-[#f0d78c] transition-colors mb-8"
      >
        <FiArrowLeft className="transition-transform group-hover:-translate-x-1" />
        Quay lại bộ sưu tập
      </Link>

      <div className="rounded-[2.25rem] border border-white/[0.08] bg-[#0d1018] overflow-hidden luxury-shadow">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Studio Gallery */}
          <div className="lg:col-span-6 p-6 sm:p-10 bg-gradient-to-br from-[#161b29] via-[#10131e] to-[#0a0c12] border-b lg:border-b-0 lg:border-r border-white/[0.07] flex flex-col justify-between">
            <div className="relative aspect-square rounded-[1.75rem] overflow-hidden bg-[#0c0f17] border border-white/[0.06] flex items-center justify-center group">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.12),transparent_65%)] pointer-events-none" />
              <AnimatePresence mode="wait">
                <motion.img
                  key={images[activeImageIndex]}
                  src={images[activeImageIndex]}
                  alt={product.title}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.03 }}
                  transition={{ duration: 0.45, ease: LUXURY_EASE }}
                  className="w-full h-full object-cover object-center group-hover:scale-106 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </AnimatePresence>
              {product.category && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#07080b]/75 backdrop-blur-md border border-white/10 text-[11px] font-medium text-white/85">
                  Bộ sưu tập {product.category}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-3 mt-5 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImageIndex === idx
                        ? 'border-[#d4af37] scale-105 shadow-[0_0_16px_rgba(212,175,55,0.35)]'
                        : 'border-white/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Product Details */}
          <div className="lg:col-span-6 p-7 sm:p-11 lg:p-12 flex flex-col">
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-mono font-semibold uppercase tracking-[0.28em] text-[#d4af37]">
                {product.brand}
              </span>
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                  <FiCheck className="text-xs" /> Sẵn hàng ({product.stock})
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-rose-500/12 border border-rose-500/30 text-rose-300 text-xs font-semibold">
                  Tạm hết hàng
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-5">
              {product.title}
            </h1>

            <div className="flex items-baseline gap-4 mb-7 pb-7 border-b border-white/[0.08]">
              <span className="font-mono text-3xl sm:text-4xl font-bold text-gold-gradient">
                {formatVND(product.price)}
              </span>
              {product.oldPrice > product.price && (
                <span className="font-mono text-base text-white/35 line-through">
                  {formatVND(product.oldPrice)}
                </span>
              )}
            </div>

            <p className="text-white/65 text-sm sm:text-base leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Luxury Assurances */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center gap-3">
                <FiShield className="text-[#d4af37] text-lg shrink-0" />
                <div className="text-xs">
                  <div className="font-semibold text-white">100% Chính hãng</div>
                  <div className="text-white/45">Fullbox quốc tế</div>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center gap-3">
                <FiAward className="text-[#d4af37] text-lg shrink-0" />
                <div className="text-xs">
                  <div className="font-semibold text-white">Bảo hành 5 năm</div>
                  <div className="text-white/45">Chuẩn Atelier</div>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center gap-3">
                <FiTruck className="text-[#d4af37] text-lg shrink-0" />
                <div className="text-xs">
                  <div className="font-semibold text-white">Freeship VIP</div>
                  <div className="text-white/45">Bảo hiểm 100%</div>
                </div>
              </div>
            </div>

            {/* Quantity & CTA */}
            <div className="mt-auto pt-6 border-t border-white/[0.08]">
              {product.stock > 0 && (
                <div className="flex items-center justify-between sm:justify-start gap-5 mb-6">
                  <span className="text-xs uppercase tracking-[0.2em] text-white/50 font-semibold">
                    Số lượng
                  </span>
                  <div className="inline-flex items-center rounded-full bg-white/[0.04] border border-white/12 p-1">
                    <button
                      type="button"
                      onClick={() => setQty(Math.max(1, (Number(qty) || 1) - 1))}
                      aria-label="Giảm số lượng"
                      className="w-9 h-9 rounded-full hover:bg-white/10 text-white flex items-center justify-center transition-colors"
                    >
                      <FiMinus />
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={product.stock}
                      value={qty}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val)) {
                          if (val > product.stock) setQty(product.stock);
                          else if (val < 1) setQty(1);
                          else setQty(val);
                        } else {
                          setQty('');
                        }
                      }}
                      onBlur={() => {
                        if (qty === '' || qty < 1) setQty(1);
                      }}
                      className="w-12 text-center bg-transparent font-mono font-semibold text-white focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => setQty(Math.min(product.stock, (Number(qty) || 1) + 1))}
                      aria-label="Tăng số lượng"
                      className="w-9 h-9 rounded-full hover:bg-white/10 text-white flex items-center justify-center transition-colors"
                    >
                      <FiPlus />
                    </button>
                  </div>
                </div>
              )}

              {product.stock > 0 ? (
                <div className="flex flex-col sm:flex-row gap-3.5">
                  <button
                    type="button"
                    onClick={() => addToCartHandler(false)}
                    className="flex-1 py-4 px-6 rounded-full font-semibold text-sm text-[#f0d78c] bg-[#d4af37]/10 border border-[#d4af37]/40 hover:bg-[#d4af37]/20 transition-all flex items-center justify-center gap-2"
                  >
                    <FiShoppingBag /> Thêm vào giỏ hàng
                  </button>
                  <button
                    type="button"
                    onClick={buyNowHandler}
                    className="btn-sheen flex-1 py-4 px-6 rounded-full font-bold text-sm text-[#07080b] bg-gold-gradient shadow-[0_12px_32px_rgba(212,175,55,0.3)] hover:brightness-110 transition-all flex items-center justify-center"
                  >
                    Sở Hữu Ngay
                  </button>
                </div>
              ) : (
                <button
                  disabled
                  className="w-full py-4 px-8 rounded-full font-bold text-sm text-white/45 bg-white/[0.06] border border-white/10 cursor-not-allowed"
                >
                  Tạm hết hàng — Liên hệ đặt trước
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
