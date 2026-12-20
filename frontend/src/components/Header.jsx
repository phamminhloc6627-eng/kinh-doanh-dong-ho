import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiShoppingBag,
  FiUser,
  FiMenu,
  FiX,
  FiLogOut,
  FiShield,
} from 'react-icons/fi';
import { LUXURY_EASE } from '../utils/uiHelpers';

const getCartCount = () => {
  try {
    const cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
    return cartItems.reduce((total, item) => total + (Number(item.qty) || 0), 0);
  } catch {
    return 0;
  }
};

const getUserInfo = () => {
  try {
    return JSON.parse(localStorage.getItem('userInfo') || 'null');
  } catch {
    return null;
  }
};

const navLinks = [
  { to: '/', label: 'Trang chủ' },
  { to: '/products', label: 'Bộ sưu tập' },
  { to: '/brands', label: 'Thương hiệu' },
  { to: '/news', label: 'Tạp chí' },
  { to: '/contact', label: 'Liên hệ' },
];

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userInfo = getUserInfo();
  const [cartCount, setCartCount] = useState(getCartCount);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateCartCount = () => setCartCount(getCartCount());
    window.addEventListener('cartUpdated', updateCartCount);
    window.addEventListener('storage', updateCartCount);
    return () => {
      window.removeEventListener('cartUpdated', updateCartCount);
      window.removeEventListener('storage', updateCartCount);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const logout = () => {
    setMobileOpen(false);
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  const isActivePath = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'glass-nav border-b border-white/[0.08] py-3 shadow-[0_12px_40px_rgba(0,0,0,0.55)]'
          : 'bg-[#07080b]/60 backdrop-blur-md border-b border-white/[0.04] py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center gap-4">
        {/* Brand Emblem */}
        <Link to="/" className="group flex items-center gap-3 shrink-0">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#1b1f2c] to-[#0c0e14] border border-[#d4af37]/40 flex items-center justify-center shadow-[0_0_24px_rgba(212,175,55,0.16)] group-hover:border-[#f0d78c] transition-all duration-300">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-5 h-5 text-[#e8cc7a] group-hover:rotate-12 transition-transform duration-500"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 7.5V12L15 14" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12 1.8V3.5M12 20.5V22.2" strokeLinecap="round" />
            </svg>
          </div>
          <div className="leading-none">
            <span className="block font-serif text-xl font-bold tracking-wider text-white group-hover:text-[#f0d78c] transition-colors">
              WATCH<span className="text-[#d4af37]">STORE</span>
            </span>
            <span className="hidden sm:block text-[9px] uppercase tracking-[0.32em] text-white/40 mt-1">
              Haute Horlogerie
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/[0.03] border border-white/[0.06]">
          {navLinks.map((item) => {
            const active = isActivePath(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative px-4 py-2 text-sm font-medium rounded-full transition-colors duration-300 ${
                  active ? 'text-[#07080b]' : 'text-white/70 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="header-nav-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gold-gradient shadow-[0_4px_20px_rgba(212,175,55,0.35)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {['admin', 'staff'].includes(userInfo?.role) && (
            <Link
              to="/admin"
              title="Trang quản trị"
              className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#f0d78c] bg-[#d4af37]/10 border border-[#d4af37]/30 hover:bg-[#d4af37]/20 transition-all"
            >
              <FiShield className="text-sm" />
              Quản trị
            </Link>
          )}

          {/* Cart Button */}
          <Link
            to="/cart"
            aria-label={`Giỏ hàng${cartCount ? `, ${cartCount} sản phẩm` : ''}`}
            className="relative w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.08] hover:border-[#d4af37]/50 text-white/85 hover:text-[#f0d78c] flex items-center justify-center transition-all duration-300"
          >
            <FiShoppingBag className="text-lg" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                  className="absolute -top-1 -right-1 bg-gold-gradient text-[#07080b] text-[10px] font-extrabold min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full leading-none shadow-md"
                >
                  {cartCount > 99 ? '99+' : cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          {/* Auth Actions */}
          {userInfo?.token ? (
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/10">
              <div className="text-right leading-tight">
                <div className="text-xs font-semibold text-white max-w-[110px] truncate">
                  {userInfo.name || 'Thành viên'}
                </div>
                <div className="text-[10px] text-[#d4af37] uppercase tracking-wider">
                  {userInfo.role === 'admin'
                    ? 'Admin'
                    : userInfo.role === 'staff'
                    ? 'Nhân viên'
                    : 'VIP Member'}
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Đăng xuất"
                className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] text-white/60 hover:text-rose-400 hover:border-rose-400/40 flex items-center justify-center transition-all"
              >
                <FiLogOut className="text-sm" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium text-white/80 hover:text-white transition-colors"
              >
                <FiUser className="text-base" />
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="btn-sheen px-4 py-2 rounded-full text-sm font-semibold text-[#07080b] bg-gold-gradient shadow-[0_6px_22px_rgba(212,175,55,0.28)] hover:brightness-110 transition-all"
              >
                Đăng ký
              </Link>
            </div>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            className="md:hidden w-10 h-10 rounded-full bg-white/[0.05] border border-white/[0.08] text-white flex items-center justify-center hover:border-[#d4af37]/50 transition-colors"
          >
            {mobileOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            className="md:hidden overflow-hidden border-t border-white/[0.08] bg-[#0b0d14]/95 backdrop-blur-2xl"
          >
            <div className="px-4 py-5 space-y-2">
              {navLinks.map((item) => {
                const active = isActivePath(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                      active
                        ? 'bg-[#d4af37]/15 text-[#f0d78c] border border-[#d4af37]/30'
                        : 'text-white/75 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {['admin', 'staff'].includes(userInfo?.role) && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold text-[#f0d78c] bg-[#d4af37]/10 border border-[#d4af37]/25"
                >
                  <FiShield /> Trang quản trị
                </Link>
              )}

              <div className="pt-3 mt-3 border-t border-white/[0.08] flex gap-2.5">
                {userInfo?.token ? (
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full py-3 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <FiLogOut /> Đăng xuất ({userInfo.name || 'Tài khoản'})
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 py-3 rounded-2xl bg-white/[0.06] border border-white/10 text-center text-sm font-semibold text-white"
                    >
                      Đăng nhập
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 py-3 rounded-2xl bg-gold-gradient text-center text-sm font-bold text-[#07080b]"
                    >
                      Đăng ký
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
