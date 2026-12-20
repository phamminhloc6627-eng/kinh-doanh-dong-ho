import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { FiSearch, FiSliders, FiX } from 'react-icons/fi';
import { Reveal, ProductSkeletonGrid } from '../components/MotionPrimitives';
import ProductCard from '../components/ProductCard';
import { LUXURY_EASE } from '../utils/uiHelpers';

const mockProducts = [
  {
    _id: '1',
    title: 'Rolex Submariner Date',
    brand: 'Rolex',
    price: 250000000,
    images: [
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    ],
    category: 'Nam',
  },
  {
    _id: '2',
    title: 'Omega Speedmaster',
    brand: 'Omega',
    price: 150000000,
    images: [
      'https://images.unsplash.com/photo-1547996160-81dfa63595aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    ],
    category: 'Nam',
  },
  {
    _id: '3',
    title: 'Cartier Tank',
    brand: 'Cartier',
    price: 90000000,
    images: [
      'https://images.unsplash.com/photo-1539874754764-5a96559165b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=85',
    ],
    category: 'Nữ',
  },
  {
    _id: '4',
    title: 'Seiko Presage',
    brand: 'Seiko',
    price: 12000000,
    images: [
      'https://images.unsplash.com/photo-1622434641406-a158123450f9?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    ],
    category: 'Nam',
  },
];

const ProductListPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedBrand = searchParams.get('brand') || '';
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/products');
        if (data && data.length > 0) {
          setProducts(data);
        } else {
          setProducts(mockProducts);
        }
      } catch (error) {
        console.error('Lỗi kết nối API, dùng dữ liệu giả', error);
        setProducts(mockProducts);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const brands = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.brand?.trim()) set.add(p.brand.trim());
    });
    return ['Tất cả', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'))];
  }, [products]);

  const handleSelectBrand = (brand) => {
    const next = new URLSearchParams(searchParams);
    if (brand === 'Tất cả') {
      next.delete('brand');
    } else {
      next.set('brand', brand);
    }
    setSearchParams(next);
  };

  const visibleProducts = useMemo(() => {
    let list = [...products];

    if (selectedBrand) {
      list = list.filter(
        (product) =>
          product.brand?.toLocaleLowerCase('vi') === selectedBrand.toLocaleLowerCase('vi')
      );
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLocaleLowerCase('vi');
      list = list.filter(
        (product) =>
          product.title?.toLocaleLowerCase('vi').includes(q) ||
          product.brand?.toLocaleLowerCase('vi').includes(q) ||
          product.category?.toLocaleLowerCase('vi').includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (b.price || 0) - (a.price || 0));
    }

    return list;
  }, [products, selectedBrand, searchTerm, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Header Banner */}
      <Reveal className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-gradient-to-br from-[#131724] via-[#0d1018] to-[#08090e] p-7 sm:p-11 mb-10 luxury-shadow">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#d4af37]/15 rounded-full blur-[110px] pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#d4af37] block mb-2.5">
              WatchStore Catalogue
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight">
              {selectedBrand ? `Đồng Hồ ${selectedBrand}` : 'Bộ Sưu Tập Tuyệt Phẩm'}
            </h1>
            <p className="text-white/55 text-sm sm:text-base mt-3 max-w-2xl">
              {selectedBrand
                ? `Khám phá các thiết kế tinh hoa mang dấu ấn đặc trưng của thương hiệu ${selectedBrand}.`
                : 'Tuyển chọn những cỗ máy thời gian đẳng cấp từ các thương hiệu đồng hồ danh tiếng nhất thế giới.'}
            </p>
          </div>
          {!loading && (
            <div className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] border border-white/10 text-xs font-mono text-[#f0d78c]">
              <span>{visibleProducts.length} tuyệt phẩm</span>
            </div>
          )}
        </div>
      </Reveal>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10 pb-6 border-b border-white/[0.07]">
        {/* Brand Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {brands.map((brand) => {
            const active =
              (brand === 'Tất cả' && !selectedBrand) ||
              brand.toLocaleLowerCase('vi') === selectedBrand.toLocaleLowerCase('vi');
            return (
              <button
                key={brand}
                type="button"
                onClick={() => handleSelectBrand(brand)}
                className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  active ? 'text-[#07080b]' : 'text-white/65 hover:text-white bg-white/[0.04] border border-white/[0.07]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="product-brand-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gold-gradient shadow-[0_6px_20px_rgba(212,175,55,0.3)]"
                  />
                )}
                <span className="relative z-10">{brand}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative min-w-[230px] sm:w-64">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm mẫu đồng hồ..."
              className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#d4af37]/60 focus:bg-white/[0.06] transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Xóa từ khóa"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
              >
                <FiX />
              </button>
            )}
          </div>

          <div className="relative inline-flex items-center">
            <FiSliders className="absolute left-3.5 text-[#d4af37] pointer-events-none text-sm" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sắp xếp sản phẩm"
              className="w-full sm:w-auto pl-9 pr-8 py-2.5 rounded-full bg-[#0f121b] border border-white/10 text-sm text-white/85 focus:outline-none focus:border-[#d4af37]/60 cursor-pointer"
            >
              <option value="default">Sắp xếp: Nổi bật</option>
              <option value="price-asc">Giá: Thấp đến cao</option>
              <option value="price-desc">Giá: Cao đến thấp</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <ProductSkeletonGrid count={8} />
      ) : visibleProducts.length === 0 ? (
        <div className="rounded-3xl glass-panel py-20 px-6 text-center">
          <h2 className="font-serif text-2xl font-bold text-white mb-2">
            Không tìm thấy mẫu đồng hồ phù hợp
          </h2>
          <p className="text-sm text-white/55 max-w-md mx-auto">
            {selectedBrand
              ? `Thương hiệu ${selectedBrand} hiện chưa có mẫu khớp với bộ lọc của bạn.`
              : 'Hãy thử từ khóa khác hoặc đặt lại bộ lọc để khám phá toàn bộ bộ sưu tập.'}
          </p>
          <div className="mt-7 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSortBy('default');
                handleSelectBrand('Tất cả');
              }}
              className="px-6 py-2.5 rounded-full bg-gold-gradient text-[#07080b] text-sm font-bold"
            >
              Xem tất cả đồng hồ
            </button>
            <Link
              to="/brands"
              className="px-6 py-2.5 rounded-full bg-white/[0.06] border border-white/10 text-sm font-semibold text-white hover:bg-white/10"
            >
              Về trang thương hiệu
            </Link>
          </div>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7"
        >
          <AnimatePresence mode="popLayout">
            {visibleProducts.map((product) => (
              <motion.div
                layout
                key={product._id}
                initial={{ opacity: 0, scale: 0.96, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

export default ProductListPage;
