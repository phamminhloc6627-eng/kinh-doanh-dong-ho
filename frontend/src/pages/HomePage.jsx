import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  FiArrowRight,
  FiArrowUpRight,
  FiShield,
  FiAward,
  FiTruck,
  FiClock,
  FiCompass,
} from 'react-icons/fi';
import {
  Reveal,
  StaggerContainer,
  StaggerItem,
  SpotlightCard,
  ProductSkeletonGrid,
} from '../components/MotionPrimitives';
import ProductCard from '../components/ProductCard';
import { LUXURY_EASE, formatVND } from '../utils/uiHelpers';

const featuredTitles = [
  'Rolex Submariner Date',
  'Omega Speedmaster',
  'Cartier Tank',
  'Seiko Presage',
];

const fallbackProducts = [
  {
    _id: '1',
    title: 'Rolex Submariner Date',
    brand: 'Rolex',
    price: 250000000,
    images: ['https://images.unsplash.com/photo-1524592094714-0f0654e20314?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=85'],
    category: 'Nam',
    stock: 5,
  },
  {
    _id: '2',
    title: 'Omega Speedmaster',
    brand: 'Omega',
    price: 150000000,
    images: ['https://images.unsplash.com/photo-1547996160-81dfa63595aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=85'],
    category: 'Nam',
    stock: 4,
  },
  {
    _id: '3',
    title: 'Cartier Tank',
    brand: 'Cartier',
    price: 90000000,
    images: ['https://images.unsplash.com/photo-1539874754764-5a96559165b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=85'],
    category: 'Nữ',
    stock: 6,
  },
  {
    _id: '4',
    title: 'Seiko Presage',
    brand: 'Seiko',
    price: 12000000,
    images: ['https://images.unsplash.com/photo-1622434641406-a158123450f9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=85'],
    category: 'Nam',
    stock: 10,
  },
];

const marqueeBrands = [
  'ROLEX',
  'OMEGA',
  'CARTIER',
  'SEIKO',
  'PATEK PHILIPPE',
  'AUDEMARS PIGUET',
  'JAEGER-LECOULTRE',
  'VACHERON CONSTANTIN',
];

const luxuryPillars = [
  {
    icon: <FiShield className="text-xl" />,
    title: 'Chính Hãng 100%',
    desc: 'Đầy đủ hộp sổ, thẻ bảo hành quốc tế và chứng nhận kiểm định từ chuyên gia Thụy Sĩ.',
  },
  {
    icon: <FiAward className="text-xl" />,
    title: 'Bảo Hành 5 Năm',
    desc: 'Chăm sóc lau dầu, cân chỉnh sai số định kỳ tại trung tâm kỹ thuật chuẩn Atelier.',
  },
  {
    icon: <FiTruck className="text-xl" />,
    title: 'Giao Hàng Bảo Mật',
    desc: 'Miễn phí vận chuyển bảo hiểm 100% giá trị toàn quốc, kiểm tra trước khi nhận.',
  },
  {
    icon: <FiCompass className="text-xl" />,
    title: 'Tư Vấn Sưu Tầm 1-1',
    desc: 'Đội ngũ cố vấn horology đồng hành chọn cỗ máy phù hợp phong cách và giá trị đầu tư.',
  },
];

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [topSelling, setTopSelling] = useState([]);
  const [latestNews, setLatestNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [productsRes, topSellingRes, newsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/products'),
          axios.get('http://localhost:5000/api/products/top-selling'),
          axios.get('http://localhost:5000/api/news?limit=3'),
        ]);

        const availableProducts = Array.isArray(productsRes.data) ? productsRes.data : [];
        const featured = featuredTitles
          .map((title) => availableProducts.find((product) => product.title === title))
          .filter(Boolean);
        const remaining = availableProducts.filter((product) => !featured.includes(product));
        setProducts([...featured, ...remaining].slice(0, 4));

        setTopSelling(Array.isArray(topSellingRes.data) ? topSellingRes.data.slice(0, 4) : []);
        setLatestNews(Array.isArray(newsRes.data) ? newsRes.data.slice(0, 3) : []);
      } catch (error) {
        console.error('Không thể tải sản phẩm nổi bật, dùng bộ sưu tập mẫu:', error);
        setProducts(fallbackProducts);
        setLoadError(false);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const heroWatch = products[0] || null;

  return (
    <div className="w-full">
      {/* 1. CINEMATIC PARALLAX HERO */}
      <section
        ref={heroRef}
        className="relative min-h-[86vh] flex items-center overflow-hidden border-b border-white/[0.06]"
      >
        {/* Parallax Backdrop Image */}
        <motion.div
          style={{ y: heroBgY, opacity: heroOpacity }}
          className="absolute inset-0 pointer-events-none"
        >
          <img
            src="https://images.unsplash.com/photo-1523170335258-f5ed11844a49?ixlib=rb-4.0.3&auto=format&fit=crop&w=2200&q=85"
            alt="Luxury Horology"
            className="w-full h-full object-cover object-center opacity-30 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07080b] via-[#07080b]/85 to-[#07080b]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080b] via-transparent to-[#07080b]/40" />
        </motion.div>

        {/* Ambient Gold Beams & Architectural Grid */}
        <div className="absolute inset-0 luxury-grid-bg opacity-40 pointer-events-none" />
        <div className="absolute top-1/4 right-1/4 w-[420px] h-[420px] bg-[#d4af37]/15 rounded-full blur-[130px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Editorial Content */}
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: LUXURY_EASE }}
                className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.05] backdrop-blur-md border border-[#d4af37]/30 mb-7"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#e8cc7a] shadow-[0_0_10px_#e8cc7a]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#f0d78c]">
                  Haute Horlogerie · Bộ Sưu Tập 2026
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: LUXURY_EASE }}
                className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08] mb-6"
              >
                Đẳng Cấp
                <span className="block text-gold-gradient italic font-semibold mt-1">
                  Vượt Thời Gian
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.2, ease: LUXURY_EASE }}
                className="text-base sm:text-lg text-white/65 max-w-xl leading-relaxed mb-10 font-light"
              >
                Khám phá những kiệt tác cơ khí chế tác tinh xảo từ các nhà chế tác danh giá nhất hành tinh. Biểu tượng của bản lĩnh, di sản và phong thái độc bản.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: LUXURY_EASE }}
                className="flex flex-wrap items-center gap-4"
              >
                <Link
                  to="/products"
                  className="btn-sheen group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gold-gradient text-[#07080b] font-bold text-sm tracking-wide shadow-[0_12px_36px_rgba(212,175,55,0.32)] hover:brightness-110 transition-all"
                >
                  <span>Khám Phá Bộ Sưu Tập</span>
                  <FiArrowRight className="text-base transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/brands"
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-white/[0.04] backdrop-blur-md border border-white/15 text-white font-semibold text-sm hover:bg-white/[0.09] hover:border-[#d4af37]/45 transition-all"
                >
                  <span>Thương Hiệu Danh Tiếng</span>
                  <FiArrowUpRight className="text-[#e8cc7a]" />
                </Link>
              </motion.div>

              {/* Editorial Stats Row */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.42, ease: LUXURY_EASE }}
                className="mt-12 pt-8 border-t border-white/[0.08] grid grid-cols-3 gap-6 max-w-lg"
              >
                <div>
                  <div className="font-serif text-2xl sm:text-3xl font-bold text-white">100%</div>
                  <div className="text-xs text-white/45 mt-1">Chính hãng quốc tế</div>
                </div>
                <div>
                  <div className="font-serif text-2xl sm:text-3xl font-bold text-[#f0d78c]">05 Năm</div>
                  <div className="text-xs text-white/45 mt-1">Bảo hành chuẩn hãng</div>
                </div>
                <div>
                  <div className="font-serif text-2xl sm:text-3xl font-bold text-white">24/7</div>
                  <div className="text-xs text-white/45 mt-1">Chăm sóc VIP Concierge</div>
                </div>
              </motion.div>
            </div>

            {/* Right Floating Masterpiece Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.95, delay: 0.25, ease: LUXURY_EASE }}
              className="lg:col-span-5 flex justify-center lg:justify-end"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-full max-w-[400px]"
              >
                {/* Halo Ring behind card */}
                <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-[#d4af37]/25 via-transparent to-indigo-500/20 blur-2xl opacity-75 pointer-events-none" />

                <SpotlightCard className="relative rounded-[2rem] glass-panel p-5 luxury-shadow">
                  <Link
                    to={heroWatch ? `/product/${heroWatch._id}` : '/products'}
                    className="block relative z-10 group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#e8cc7a]">
                        Masterpiece of the Week
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 text-[10px] font-mono text-[#f0d78c]">
                        {heroWatch?.brand || 'ROLEX'}
                      </span>
                    </div>

                    <div className="relative aspect-[4/4.2] rounded-[1.5rem] overflow-hidden bg-gradient-to-b from-[#1a1f2d] to-[#0a0c12] border border-white/[0.07]">
                      <img
                        src={
                          heroWatch?.images?.[0] ||
                          'https://images.unsplash.com/photo-1524592094714-0f0654e20314?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=85'
                        }
                        alt={heroWatch?.title || 'Rolex Submariner Date'}
                        className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-108"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07080b]/80 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase tracking-[0.2em] text-white/60 mb-1">
                            {heroWatch?.category || 'Automatic Chronometer'}
                          </div>
                          <h2 className="font-serif text-xl font-bold text-white truncate">
                            {heroWatch?.title || 'Rolex Submariner Date'}
                          </h2>
                        </div>
                        <span className="w-10 h-10 shrink-0 rounded-full bg-gold-gradient text-[#07080b] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <FiArrowUpRight className="text-lg" />
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.2em] text-white/40">
                          Giá niêm yết
                        </div>
                        <div className="font-mono text-lg font-bold text-[#f0d78c] mt-0.5">
                          {heroWatch ? formatVND(heroWatch.price) : '250.000.000 ₫'}
                        </div>
                      </div>
                      <span className="text-xs font-medium text-white/70 group-hover:text-white inline-flex items-center gap-1 transition-colors">
                        Khám phá <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </Link>
                </SpotlightCard>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. INFINITE LUXURY BRAND MARQUEE */}
      <section
        aria-label="Các thương hiệu đồng hồ danh tiếng"
        className="relative py-6 border-b border-white/[0.06] bg-[#0a0c12]/80 overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#07080b] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#07080b] to-transparent z-10" />

        <div className="animate-marquee flex items-center">
          {[...marqueeBrands, ...marqueeBrands].map((brand, idx) => (
            <div key={idx} className="flex items-center shrink-0">
              <Link
                to={`/products?brand=${encodeURIComponent(brand.charAt(0) + brand.slice(1).toLowerCase())}`}
                className="px-8 sm:px-12 font-serif text-sm sm:text-base tracking-[0.34em] text-white/40 hover:text-[#f0d78c] transition-colors"
              >
                {brand}
              </Link>
              <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]/40" />
            </div>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#d4af37] block mb-2.5">
              01 / Tuyệt phẩm nổi bật
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Sản Phẩm Nổi Bật
            </h2>
            <p className="text-white/55 text-sm sm:text-base mt-2 max-w-lg">
              Những cỗ máy thời gian được giới sưu tầm săn đón nhiều nhất tuần qua.
            </p>
          </div>
          <Link
            to="/products"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#f0d78c] hover:text-white transition-colors"
          >
            <span>Xem toàn bộ bộ sưu tập</span>
            <FiArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>

        {loading ? (
          <ProductSkeletonGrid count={4} />
        ) : loadError ? (
          <div className="rounded-3xl glass-panel p-12 text-center">
            <p className="text-white/75 font-medium mb-2">
              Không thể kết nối đến máy chủ sản phẩm.
            </p>
            <p className="text-xs text-white/45">
              Vui lòng kiểm tra backend đang chạy tại cổng 5000 hoặc thử tải lại trang.
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl glass-panel p-12 text-center text-white/60">
            Chưa có sản phẩm nào trong bộ sưu tập.
          </div>
        ) : (
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {products.map((product) => (
              <StaggerItem key={product._id}>
                <ProductCard product={product} badge="Nổi bật" />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </section>

      {/* 4. LUXURY EXPERIENCE PILLARS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {luxuryPillars.map((pillar, index) => (
            <StaggerItem key={index}>
              <SpotlightCard className="h-full rounded-3xl bg-[#0d1018] border border-white/[0.06] p-6">
                <div className="relative z-10">
                  <div className="w-11 h-11 rounded-2xl bg-[#d4af37]/12 border border-[#d4af37]/25 text-[#f0d78c] flex items-center justify-center mb-5">
                    {pillar.icon}
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-white mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/55 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* 5. TOP BEST-SELLING PRODUCTS */}
      {topSelling.length > 0 && (
        <section className="relative border-t border-white/[0.06] bg-gradient-to-b from-[#0a0c13]/70 to-transparent">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
            <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.28em] text-[#d4af37] mb-2.5">
                  02 / Top Best Sellers
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
                  Bán Chạy Nhất Trong Tháng
                </h2>
                <p className="text-white/55 text-sm sm:text-base mt-2">
                  Những thiết kế kinh điển liên tục đứng đầu bảng xếp hạng đặt mua tại WatchStore.
                </p>
              </div>
              <Link
                to="/products"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#f0d78c] hover:text-white transition-colors"
              >
                <span>Khám phá thêm</span>
                <FiArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>

            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
              {topSelling.map((product, index) => (
                <StaggerItem key={product._id}>
                  <ProductCard
                    product={product}
                    rank={index + 1}
                    soldCount={product.soldCount || 0}
                  />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* 6. LATEST NEWS & HOROLOGY JOURNAL */}
      {latestNews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-white/[0.06]">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#d4af37] block mb-2.5">
                03 / Tạp Chí WatchStore
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Tin Tức & Kiến Thức Đồng Hồ
              </h2>
              <p className="text-white/55 text-sm sm:text-base mt-2">
                Câu chuyện di sản, đánh giá chuyên sâu và cẩm nang sưu tầm từ chuyên gia.
              </p>
            </div>
            <Link
              to="/news"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-[#f0d78c] hover:text-white transition-colors"
            >
              <span>Đọc tất cả bài viết</span>
              <FiArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {latestNews.map((item) => (
              <StaggerItem key={item._id}>
                <SpotlightCard className="group h-full rounded-[1.75rem] bg-[#0f121b] border border-white/[0.07] overflow-hidden flex flex-col">
                  <Link to={`/news/${item._id}`} className="relative z-10 flex flex-col h-full">
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#141824]">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-108"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07080b]/80 via-transparent to-transparent" />
                      <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#07080b]/75 backdrop-blur-md border border-white/15 text-[10px] font-semibold uppercase tracking-wider text-[#f0d78c]">
                        {item.category}
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-white/40 mb-3">
                          <span>{new Date(item.createdAt).toLocaleDateString('vi-VN')}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <FiClock className="text-[#d4af37]" /> {item.readTime || '5 phút đọc'}
                          </span>
                        </div>
                        <h3 className="font-serif text-lg font-semibold text-white group-hover:text-[#f0d78c] transition-colors line-clamp-2 leading-snug mb-3">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/50 line-clamp-2 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-[#e8cc7a]">
                        <span>Đọc chi tiết</span>
                        <FiArrowRight className="transition-transform group-hover:translate-x-1.5" />
                      </div>
                    </div>
                  </Link>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      )}

      {/* 7. PRIVATE SHOWROOM CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.25rem] border border-[#d4af37]/25 bg-gradient-to-br from-[#141824] via-[#0d1018] to-[#08090e] p-8 sm:p-14 lg:p-16 luxury-shadow">
            <div className="absolute -top-28 -right-24 w-96 h-96 bg-[#d4af37]/15 rounded-full blur-[110px] pointer-events-none" />
            <div className="absolute -bottom-28 -left-24 w-80 h-80 bg-indigo-500/12 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#e8cc7a] block mb-3">
                  Private Boutique Experience
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight mb-4">
                  Trải Nghiệm Tận Tay Tại Showroom Quận 1
                </h2>
                <p className="text-white/60 text-sm sm:text-base leading-relaxed">
                  Đặt lịch hẹn riêng với chuyên viên tư vấn để chiêm ngưỡng trực tiếp bộ sưu tập Rolex, Omega, Cartier và Seiko trong không gian sang trọng riêng tư.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  to="/contact"
                  className="btn-sheen inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-gold-gradient text-[#07080b] font-bold text-sm shadow-[0_12px_32px_rgba(212,175,55,0.28)] hover:brightness-110 transition-all"
                >
                  Đặt Lịch Hẹn Ngay <FiArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};

export default HomePage;
