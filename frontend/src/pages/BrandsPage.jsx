import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import {
  Reveal,
  StaggerContainer,
  StaggerItem,
  SpotlightCard,
} from '../components/MotionPrimitives';
import { LUXURY_EASE, formatVND } from '../utils/uiHelpers';

const featuredBrands = ['Rolex', 'Omega', 'Cartier', 'Seiko'];

const brandTaglines = {
  rolex: 'Biểu tượng bất diệt của quyền lực và độ chuẩn xác Thụy Sĩ',
  omega: 'Tiên phong chinh phục không gian và đại dương sâu thẳm',
  cartier: 'Nghệ thuật chế tác trang sức & thời gian bậc thầy nước Pháp',
  seiko: 'Tinh hoa cơ khí Nhật Bản với triết lý hoàn mỹ từng chi tiết',
};

const BrandsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axios
      .get('http://localhost:5000/api/products')
      .then(({ data }) => setProducts(Array.isArray(data) ? data : []))
      .catch(() =>
        setError('Không tải được sản phẩm. Hãy kiểm tra kết nối máy chủ rồi thử tải lại.')
      )
      .finally(() => setLoading(false));
  }, []);

  const brands = useMemo(() => {
    const grouped = new Map();
    products.forEach((product) => {
      const name = product.brand?.trim();
      if (!name) return;
      const key = name.toLocaleLowerCase('vi');
      const current = grouped.get(key) || { name, count: 0, image: product.images?.[0] || '' };
      current.count += 1;
      if (!current.image && product.images?.[0]) current.image = product.images[0];
      grouped.set(key, current);
    });

    featuredBrands.forEach((name) => {
      const key = name.toLocaleLowerCase('vi');
      if (!grouped.has(key)) grouped.set(key, { name, count: 0, image: '' });
    });
    return [...grouped.values()].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  }, [products]);

  const featuredProduct = useMemo(() => {
    if (!products.length) return null;
    return products.find((p) => p.brand === 'Rolex' && p.images?.[0]) || products[0];
  }, [products]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-[2.25rem] border border-white/[0.08] bg-gradient-to-br from-[#141825] via-[#0d1018] to-[#08090e] p-7 sm:p-12 lg:p-14 mb-16 luxury-shadow">
        <div className="absolute inset-0 luxury-grid-bg opacity-35 pointer-events-none" />
        <div className="absolute -top-28 -right-24 w-[420px] h-[420px] bg-[#d4af37]/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-28 -left-24 w-96 h-96 bg-indigo-500/12 rounded-full blur-[110px] pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: LUXURY_EASE }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#d4af37]/12 border border-[#d4af37]/30 text-[#f0d78c] text-[11px] font-semibold uppercase tracking-[0.26em] mb-5"
            >
              Maison WatchStore Collection
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: LUXURY_EASE }}
              className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1]"
            >
              Thương Hiệu
              <span className="block text-gold-gradient italic mt-1">Danh Tiếng Thế Giới</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: LUXURY_EASE }}
              className="mt-5 max-w-xl text-white/60 text-sm sm:text-base leading-relaxed"
            >
              Khám phá những nhà chế tác huyền thoại góp mặt trong bộ sưu tập của WatchStore — nơi hội tụ hàng thế kỷ di sản, cơ khí chuẩn xác và vẻ đẹp vượt thời gian.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: LUXURY_EASE }}
              className="mt-8 flex flex-wrap gap-4 items-center"
            >
              <Link
                to="/products"
                className="btn-sheen inline-flex items-center gap-2 rounded-full bg-gold-gradient px-7 py-3.5 text-sm font-bold text-[#07080b] shadow-[0_10px_28px_rgba(212,175,55,0.28)] hover:brightness-110 transition-all"
              >
                Xem tất cả sản phẩm <FiArrowRight />
              </Link>
              {featuredProduct && (
                <Link
                  to={`/product/${featuredProduct._id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] border border-white/15 px-6 py-3.5 text-sm font-semibold text-white hover:border-[#d4af37]/45 hover:bg-white/10 transition-all"
                >
                  <span>Tuyệt phẩm nổi bật</span>
                  <FiArrowUpRight className="text-[#e8cc7a]" />
                </Link>
              )}
            </motion.div>
          </div>

          {/* Featured Watch Showcase */}
          {featuredProduct && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: LUXURY_EASE }}
              className="lg:col-span-5 flex justify-center lg:justify-end"
            >
              <SpotlightCard className="w-full max-w-sm rounded-[1.75rem] glass-panel p-5">
                <Link
                  to={`/product/${featuredProduct._id}`}
                  className="group relative z-10 block"
                >
                  <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#1a1f2e] to-[#0c0e15] border border-white/[0.06]">
                    {featuredProduct.images?.[0] ? (
                      <img
                        src={featuredProduct.images[0]}
                        alt={featuredProduct.title}
                        className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/40">
                        Hình ảnh đồng hồ
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07080b]/75 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#d4af37]/90 text-[#07080b] text-[10px] font-bold uppercase tracking-wider shadow">
                      {featuredProduct.brand}
                    </span>
                    {featuredProduct.category && (
                      <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-white/85 text-[11px] font-medium">
                        {featuredProduct.category}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-[#d4af37] font-semibold mb-1">
                        Tâm điểm bộ sưu tập
                      </div>
                      <h3 className="font-serif text-lg font-bold text-white truncate group-hover:text-[#f0d78c] transition-colors">
                        {featuredProduct.title}
                      </h3>
                      <div className="font-mono text-base font-bold text-[#f0d78c] mt-1">
                        {formatVND(featuredProduct.price)}
                      </div>
                    </div>
                    <span className="shrink-0 w-10 h-10 rounded-full bg-gold-gradient text-[#07080b] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <FiArrowUpRight className="text-lg" />
                    </span>
                  </div>
                </Link>
              </SpotlightCard>
            </motion.div>
          )}
        </div>
      </section>

      {/* Brand List Heading */}
      <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-9">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#d4af37] block mb-2">
            Maisons Horlogères
          </span>
          <h2 className="font-serif text-3xl font-bold text-white">Danh Sách Thương Hiệu</h2>
          <p className="text-white/50 text-sm mt-1">
            Chọn thương hiệu để khám phá những thiết kế đặc trưng nhất
          </p>
        </div>
        {!loading && (
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono text-[#e8cc7a]">
            {brands.length} thương hiệu
          </span>
        )}
      </Reveal>

      {error && (
        <div
          role="alert"
          className="mb-8 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-60 rounded-3xl skeleton-shimmer border border-white/[0.06]" />
          ))}
        </div>
      ) : (
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {brands.map((brand) => {
            const tagline =
              brandTaglines[brand.name.toLowerCase()] ||
              'Tuyệt tác đồng hồ cao cấp được tuyển chọn kỹ lưỡng tại WatchStore';
            return (
              <StaggerItem key={brand.name}>
                <SpotlightCard className="group relative min-h-[240px] rounded-[1.75rem] border border-white/[0.08] bg-[#0f121b] overflow-hidden">
                  <Link
                    to={`/products?brand=${encodeURIComponent(brand.name)}`}
                    className="relative z-10 flex h-full min-h-[240px] flex-col justify-between p-7"
                  >
                    {brand.image && (
                      <img
                        src={brand.image}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover object-center opacity-35 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:opacity-50"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07080b] via-[#07080b]/75 to-[#07080b]/35" />

                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#d4af37]">
                        Maison
                      </span>
                      <span className="w-9 h-9 rounded-full bg-white/[0.07] border border-white/15 text-white flex items-center justify-center group-hover:bg-gold-gradient group-hover:text-[#07080b] group-hover:border-transparent transition-all duration-300">
                        <FiArrowUpRight />
                      </span>
                    </div>

                    <div className="relative z-10 mt-auto pt-10">
                      <h3 className="font-serif text-3xl font-bold text-white group-hover:text-[#f0d78c] transition-colors">
                        {brand.name}
                      </h3>
                      <p className="mt-2 text-xs text-white/55 line-clamp-2 leading-relaxed">
                        {tagline}
                      </p>
                      <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#e8cc7a]">
                        <span>
                          {brand.count ? `${brand.count} mẫu đồng hồ` : 'Khám phá bộ sưu tập'}
                        </span>
                        <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}
    </div>
  );
};

export default BrandsPage;
