import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  FiSearch,
  FiClock,
  FiEye,
  FiCalendar,
  FiArrowRight,
  FiBookOpen,
  FiBookmark,
} from 'react-icons/fi';
import {
  Reveal,
  StaggerContainer,
  StaggerItem,
  SpotlightCard,
} from '../components/MotionPrimitives';

const categories = [
  'Tất cả',
  'Kiến thức đồng hồ',
  'Đánh giá & Review',
  'Xu hướng & Sự kiện',
  'Cẩm nang sử dụng',
  'Bộ sưu tập',
];

const NewsPage = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const params = {};
        if (selectedCategory !== 'Tất cả') {
          params.category = selectedCategory;
        }
        if (searchTerm.trim()) {
          params.search = searchTerm.trim();
        }

        const res = await axios.get('http://localhost:5000/api/news', { params });
        setNews(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error('Lỗi khi tải tin tức:', error);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(fetchNews, 250);
    return () => clearTimeout(debounce);
  }, [selectedCategory, searchTerm]);

  const featuredArticle = news.length > 0 ? news[0] : null;
  const remainingNews = news.length > 1 ? news.slice(1) : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Hero Header */}
      <Reveal className="relative rounded-[2.25rem] border border-white/[0.08] bg-gradient-to-br from-[#141825] via-[#0d1018] to-[#08090e] overflow-hidden p-8 sm:p-12 lg:p-14 mb-12 luxury-shadow">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#d4af37]/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#d4af37]/12 border border-[#d4af37]/30 rounded-full text-[#f0d78c] text-[11px] font-semibold uppercase tracking-[0.24em] mb-5">
            <FiBookOpen className="text-sm" /> Tạp chí Horology WatchStore
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white mb-4 leading-tight">
            Khám Phá <span className="text-gold-gradient italic">Thế Giới Thời Gian</span>
          </h1>
          <p className="text-sm sm:text-base text-white/60 leading-relaxed">
            Nơi hội tụ những kiến thức chuyên sâu, đánh giá chi tiết và xu hướng mới nhất về những kiệt tác cơ khí xa xỉ bậc nhất thế giới.
          </p>
        </div>
      </Reveal>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-10 pb-6 border-b border-white/[0.07]">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'text-[#07080b]'
                    : 'text-white/65 hover:text-white bg-white/[0.04] border border-white/[0.07]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="news-category-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gold-gradient shadow-[0_6px_18px_rgba(212,175,55,0.28)]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[260px] lg:w-72">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 text-base" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm bài viết, thương hiệu..."
            className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-full text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#d4af37]/60 transition-all"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-96 rounded-3xl skeleton-shimmer border border-white/[0.06]" />
          ))}
        </div>
      ) : news.length === 0 ? (
        <div className="py-20 text-center rounded-[2rem] glass-panel p-8">
          <div className="w-16 h-16 bg-white/[0.05] border border-white/10 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl text-[#d4af37]">
            <FiBookmark />
          </div>
          <h3 className="font-serif text-xl font-bold text-white mb-2">Không tìm thấy bài viết</h3>
          <p className="text-sm text-white/55 max-w-sm mx-auto">
            Không có bài viết nào khớp với từ khóa hoặc chuyên mục bạn đã chọn.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Tất cả');
              setSearchTerm('');
            }}
            className="mt-6 px-6 py-2.5 bg-gold-gradient text-[#07080b] text-xs font-bold rounded-full"
          >
            Xem tất cả bài viết
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          {/* Featured Hero Article */}
          {featuredArticle && !searchTerm && selectedCategory === 'Tất cả' && (
            <Reveal>
              <SpotlightCard className="group bg-[#0e111a] rounded-[2rem] border border-white/[0.08] overflow-hidden luxury-shadow">
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-7 relative h-72 sm:h-96 lg:h-auto overflow-hidden">
                    <img
                      src={featuredArticle.thumbnail}
                      alt={featuredArticle.title}
                      className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07080b]/70 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4 bg-[#d4af37]/90 text-[#07080b] text-[10px] font-bold px-3.5 py-1 rounded-full uppercase tracking-[0.2em]">
                      Bài viết nổi bật
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#d4af37]/12 border border-[#d4af37]/30 text-[#f0d78c]">
                          {featuredArticle.category}
                        </span>
                        <span className="text-xs text-white/45 flex items-center gap-1">
                          <FiClock className="text-[#d4af37]" /> {featuredArticle.readTime}
                        </span>
                      </div>

                      <Link to={`/news/${featuredArticle._id}`}>
                        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white group-hover:text-[#f0d78c] transition-colors leading-snug mb-4">
                          {featuredArticle.title}
                        </h2>
                      </Link>

                      <p className="text-white/55 text-sm leading-relaxed line-clamp-3 mb-6">
                        {featuredArticle.summary}
                      </p>
                    </div>

                    <div className="pt-6 border-t border-white/[0.08] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/35 flex items-center justify-center font-serif font-bold text-[#f0d78c] text-sm">
                          {featuredArticle.author?.[0] || 'W'}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-white">
                            {featuredArticle.author}
                          </div>
                          <div className="text-[11px] text-white/40 flex items-center gap-2">
                            <span>
                              {new Date(featuredArticle.createdAt).toLocaleDateString('vi-VN')}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <FiEye /> {featuredArticle.views}
                            </span>
                          </div>
                        </div>
                      </div>

                      <Link
                        to={`/news/${featuredArticle._id}`}
                        className="px-4 py-2 rounded-full bg-gold-gradient text-[#07080b] text-xs font-bold inline-flex items-center gap-1.5 hover:brightness-110 transition-all"
                      >
                        Đọc tiếp <FiArrowRight />
                      </Link>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          )}

          {/* Grid of Articles */}
          <div>
            <h2 className="font-serif text-2xl font-bold text-white mb-7">
              {selectedCategory === 'Tất cả' && !searchTerm
                ? 'Bài Viết Mới Nhất'
                : `Kết quả: ${news.length} bài viết`}
            </h2>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {(selectedCategory === 'Tất cả' && !searchTerm ? remainingNews : news).map((item) => (
                <StaggerItem key={item._id}>
                  <SpotlightCard className="group h-full bg-[#0e111a] rounded-[1.75rem] border border-white/[0.07] overflow-hidden flex flex-col">
                    <div className="relative z-10 flex flex-col h-full">
                      <Link
                        to={`/news/${item._id}`}
                        className="relative aspect-[16/10] overflow-hidden bg-[#141824] block"
                      >
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#07080b]/75 via-transparent to-transparent" />
                        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#07080b]/75 backdrop-blur-md border border-white/15 text-[#f0d78c]">
                          {item.category}
                        </span>
                      </Link>

                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-3 text-xs text-white/40 mb-3">
                            <span className="flex items-center gap-1">
                              <FiCalendar className="text-[#d4af37]" />{' '}
                              {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <FiClock /> {item.readTime}
                            </span>
                          </div>

                          <Link to={`/news/${item._id}`}>
                            <h3 className="font-serif font-bold text-lg text-white group-hover:text-[#f0d78c] transition-colors line-clamp-2 leading-snug mb-2.5">
                              {item.title}
                            </h3>
                          </Link>

                          <p className="text-white/50 text-xs sm:text-sm line-clamp-2 leading-relaxed">
                            {item.summary}
                          </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between">
                          <span className="text-xs text-white/40 flex items-center gap-1">
                            <FiEye /> {item.views} lượt xem
                          </span>
                          <Link
                            to={`/news/${item._id}`}
                            className="text-xs font-semibold text-[#e8cc7a] hover:text-white flex items-center gap-1 transition-colors"
                          >
                            Chi tiết <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewsPage;
