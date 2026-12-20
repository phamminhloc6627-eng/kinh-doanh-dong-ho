import { Link } from 'react-router-dom';
import { FiMapPin, FiPhone, FiMail, FiArrowUpRight } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="relative mt-auto border-t border-white/[0.08] bg-[#050609] text-white/65 overflow-hidden">
      {/* Subtle golden top hairline */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent" />
      <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[620px] h-64 bg-[#d4af37]/[0.06] rounded-full blur-[110px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1b1f2c] to-[#0c0e14] border border-[#d4af37]/40 flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-5 h-5 text-[#e8cc7a]"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="M12 7.5V12L15 14" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-white tracking-wider">
                  WATCH<span className="text-[#d4af37]">STORE</span>
                </h2>
                <p className="text-[9px] uppercase tracking-[0.32em] text-white/40">
                  Haute Horlogerie
                </p>
              </div>
            </Link>
            <p className="text-sm text-white/55 leading-relaxed max-w-xs">
              Nơi tôn vinh nghệ thuật chế tác đồng hồ đỉnh cao từ Thụy Sĩ & Nhật Bản. Mỗi tuyệt phẩm đều đi kèm chứng nhận chính hãng và chế độ chăm sóc trọn đời.
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.07] text-xs text-[#e8cc7a]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Showroom mở cửa 09:00 – 21:00 mỗi ngày
            </div>
          </div>

          {/* Collection Column */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d4af37] mb-5">
              Bộ sưu tập
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/products?brand=Rolex" className="hover:text-white transition-colors inline-flex items-center gap-1 group">
                  Rolex <FiArrowUpRight className="opacity-0 group-hover:opacity-100 transition-opacity text-xs text-[#d4af37]" />
                </Link>
              </li>
              <li>
                <Link to="/products?brand=Omega" className="hover:text-white transition-colors inline-flex items-center gap-1 group">
                  Omega <FiArrowUpRight className="opacity-0 group-hover:opacity-100 transition-opacity text-xs text-[#d4af37]" />
                </Link>
              </li>
              <li>
                <Link to="/products?brand=Cartier" className="hover:text-white transition-colors inline-flex items-center gap-1 group">
                  Cartier <FiArrowUpRight className="opacity-0 group-hover:opacity-100 transition-opacity text-xs text-[#d4af37]" />
                </Link>
              </li>
              <li>
                <Link to="/products?brand=Seiko" className="hover:text-white transition-colors inline-flex items-center gap-1 group">
                  Seiko <FiArrowUpRight className="opacity-0 group-hover:opacity-100 transition-opacity text-xs text-[#d4af37]" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Support Column */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d4af37] mb-5">
              Khám phá & Hỗ trợ
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/products" className="hover:text-white transition-colors">
                  Tất cả tuyệt phẩm
                </Link>
              </li>
              <li>
                <Link to="/brands" className="hover:text-white transition-colors">
                  Thương hiệu danh tiếng
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-white transition-colors">
                  Tạp chí Horology
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Đặt lịch hẹn Showroom
                </Link>
              </li>
            </ul>
          </div>

          {/* Concierge Contact */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d4af37] mb-5">
              Showroom Concierge
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <FiMapPin className="text-[#d4af37] mt-1 shrink-0" />
                <span>123 Đại lộ Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM</span>
              </li>
              <li className="flex items-center gap-3">
                <FiPhone className="text-[#d4af37] shrink-0" />
                <span className="font-mono text-white/80">1900 6666</span>
              </li>
              <li className="flex items-center gap-3">
                <FiMail className="text-[#d4af37] shrink-0" />
                <span>support@watchstore.vn</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.07] mt-14 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <p>&copy; {new Date().getFullYear()} WatchStore Haute Horlogerie. Bảo lưu mọi quyền.</p>
          <p className="tracking-wider uppercase text-[10px]">
            Swiss Precision · Timeless Craftsmanship
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
