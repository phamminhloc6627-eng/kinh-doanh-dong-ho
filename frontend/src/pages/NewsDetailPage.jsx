import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  FiArrowLeft,
  FiCalendar,
  FiClock,
  FiEye,
  FiShare2,
  FiCheck,
  FiBookmark,
  FiUser,
  FiChevronRight,
} from 'react-icons/fi';
import { showToast } from '../utils/uiHelpers';

const NewsDetailPage = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        const { data } = await axios.get(`http://localhost:5000/api/news/${id}`);
        setArticle(data.article);
        setRelated(Array.isArray(data.related) ? data.related : []);
      } catch (error) {
        console.error('Lỗi khi tải chi tiết bài viết:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    showToast('Đã sao chép liên kết bài viết', 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  const renderFormattedContent = (content) => {
    if (!content) return null;

    const sections = content.split('\n\n');
    return sections.map((sec, idx) => {
      const trimmed = sec.trim();
      if (trimmed.startsWith('### ')) {
        return (
          <h3 key={idx} className="font-serif text-xl sm:text-2xl font-bold text-white mt-10 mb-4">
            {trimmed.replace('### ', '')}
          </h3>
        );
      }
      if (trimmed.startsWith('- ')) {
        const bulletPoints = trimmed.split('\n').map((line, i) => (
          <li key={i} className="text-white/75 leading-relaxed pl-1 mb-2">
            {line.replace(/^- /, '')}
          </li>
        ));
        return (
          <ul
            key={idx}
            className="list-disc list-inside space-y-1 my-6 bg-white/[0.03] p-6 rounded-2xl border border-white/[0.08]"
          >
            {bulletPoints}
          </ul>
        );
      }
      return (
        <p key={idx} className="text-white/75 text-base sm:text-lg leading-relaxed mb-6 font-light">
          {trimmed}
        </p>
      );
    });
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="w-11 h-11 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-white/55 text-sm">Đang tải nội dung bài viết...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="py-20 px-4 text-center max-w-lg mx-auto">
        <div className="rounded-[2rem] glass-panel p-10">
          <div className="w-16 h-16 bg-rose-500/12 border border-rose-500/25 text-rose-300 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
            <FiBookmark />
          </div>
          <h2 className="font-serif text-2xl font-bold text-white mb-2">
            Không tìm thấy bài viết
          </h2>
          <p className="text-sm text-white/55 mb-6">
            Bài viết có thể đã bị xóa hoặc đường dẫn không chính xác.
          </p>
          <Link
            to="/news"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gold-gradient text-[#07080b] text-sm font-bold rounded-full"
          >
            <FiArrowLeft /> Trở về tạp chí
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 sm:py-14 px-4 sm:px-6 max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-white/45 mb-7 overflow-hidden">
        <Link to="/" className="hover:text-[#f0d78c] transition-colors">
          Trang chủ
        </Link>
        <FiChevronRight className="shrink-0" />
        <Link to="/news" className="hover:text-[#f0d78c] transition-colors">
          Tạp chí
        </Link>
        <FiChevronRight className="shrink-0" />
        <span className="text-white/80 font-medium truncate">{article.title}</span>
      </nav>

      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="px-3.5 py-1 rounded-full text-[11px] font-semibold bg-[#d4af37]/15 border border-[#d4af37]/35 text-[#f0d78c]">
            {article.category}
          </span>
          <span className="text-xs text-white/45 flex items-center gap-1">
            <FiClock className="text-[#d4af37]" /> {article.readTime || '5 phút đọc'}
          </span>
          <span className="text-xs text-white/45 flex items-center gap-1">
            <FiEye /> {article.views} lượt xem
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight mb-7">
          {article.title}
        </h1>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4 border-y border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#d4af37]/15 text-[#f0d78c] font-serif font-bold flex items-center justify-center text-lg border border-[#d4af37]/40">
              {article.author?.[0] || 'W'}
            </div>
            <div>
              <div className="text-sm font-semibold text-white">
                {article.author || 'Ban Biên Tập WatchStore'}
              </div>
              <div className="text-xs text-white/45 flex items-center gap-1.5 mt-0.5">
                <FiCalendar className="text-[#d4af37]" /> Đăng ngày{' '}
                {new Date(article.createdAt).toLocaleDateString('vi-VN')}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
              copied
                ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                : 'bg-white/[0.05] border border-white/12 text-white/80 hover:border-[#d4af37]/45 hover:text-[#f0d78c]'
            }`}
          >
            {copied ? <FiCheck className="text-base" /> : <FiShare2 className="text-base" />}
            {copied ? 'Đã sao chép liên kết' : 'Chia sẻ bài viết'}
          </button>
        </div>
      </header>

      {/* Cover Image */}
      <div className="relative rounded-[2rem] overflow-hidden border border-white/[0.08] mb-10 aspect-[16/9] max-h-[460px] bg-[#10131e] luxury-shadow">
        <img src={article.thumbnail} alt={article.title} className="w-full h-full object-cover" />
      </div>

      {/* Body */}
      <article className="mb-14">
        <div className="p-6 sm:p-7 bg-[#d4af37]/[0.06] border-l-4 border-[#d4af37] rounded-r-2xl mb-9">
          <p className="font-serif text-lg sm:text-xl text-[#f4f1ea] leading-relaxed italic m-0">
            {article.summary}
          </p>
        </div>

        <div>{renderFormattedContent(article.content)}</div>
      </article>

      {/* Author Box */}
      <div className="p-6 sm:p-8 bg-[#0e111a] border border-white/[0.08] rounded-[2rem] mb-14 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
        <div className="w-16 h-16 rounded-2xl bg-gold-gradient text-[#07080b] flex items-center justify-center font-bold text-2xl shrink-0 shadow-lg">
          <FiUser />
        </div>
        <div>
          <h4 className="font-serif font-bold text-white text-lg mb-1">
            {article.author || 'Ban Biên Tập WatchStore'}
          </h4>
          <p className="text-xs sm:text-sm text-white/55 leading-relaxed mb-3">
            Đội ngũ chuyên gia và cố vấn đồng hồ tại WatchStore, tận tâm chia sẻ những câu chuyện lịch sử, kiến thức cơ khí chính xác và xu hướng thời thượng đến quý khách hàng đam mê cỗ máy thời gian.
          </p>
          <Link to="/products" className="text-xs font-semibold text-[#f0d78c] hover:underline">
            Xem các tuyệt phẩm được đề xuất &rarr;
          </Link>
        </div>
      </div>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="pt-10 border-t border-white/[0.08] mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-serif text-2xl font-bold text-white">Bài Viết Cùng Chuyên Mục</h3>
            <Link to="/news" className="text-xs font-semibold text-[#f0d78c] hover:underline">
              Xem tất cả &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((item) => (
              <Link
                key={item._id}
                to={`/news/${item._id}`}
                className="group bg-[#0e111a] rounded-3xl border border-white/[0.07] hover:border-[#d4af37]/35 overflow-hidden transition-all flex flex-col justify-between"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#141824]">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <h4 className="font-serif font-semibold text-sm text-white group-hover:text-[#f0d78c] transition-colors line-clamp-2 mb-3">
                    {item.title}
                  </h4>
                  <div className="text-[11px] text-white/40 flex items-center justify-between pt-3 border-t border-white/[0.06]">
                    <span>{new Date(item.createdAt).toLocaleDateString('vi-VN')}</span>
                    <span className="text-[#e8cc7a] font-semibold">Đọc bài &rarr;</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="text-center pt-4">
        <Link
          to="/news"
          className="inline-flex items-center gap-2 px-7 py-3.5 bg-white/[0.06] border border-white/12 text-white text-xs font-semibold rounded-full hover:border-[#d4af37]/45 hover:text-[#f0d78c] transition-all"
        >
          <FiArrowLeft /> Quay lại danh sách tạp chí
        </Link>
      </div>
    </div>
  );
};

export default NewsDetailPage;
