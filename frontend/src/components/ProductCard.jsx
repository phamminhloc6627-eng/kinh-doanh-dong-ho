import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiShoppingBag } from 'react-icons/fi';
import { SpotlightCard } from './MotionPrimitives';
import { formatVND, showToast } from '../utils/uiHelpers';

const FALLBACK_WATCH_IMG =
  'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

const ProductCard = ({
  product,
  badge = null,
  rank = null,
  soldCount = null,
  showQuickAdd = true,
}) => {
  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const currentCart = JSON.parse(localStorage.getItem('cartItems') || '[]');
      const productKey = String(product._id);
      const maxStock = Number(product.stock) > 0 ? Number(product.stock) : 99;
      const existing = currentCart.find((item) => String(item.product) === productKey);

      if (existing) {
        existing.qty = Math.min(maxStock, Number(existing.qty) + 1);
      } else {
        currentCart.push({
          product: productKey,
          title: product.title,
          brand: product.brand,
          price: product.price,
          image: product.images?.[0] || '',
          qty: 1,
          stock: maxStock,
        });
      }

      localStorage.setItem('cartItems', JSON.stringify(currentCart));
      window.dispatchEvent(new Event('cartUpdated'));
      showToast(`Đã thêm ${product.title} vào giỏ hàng`, 'success');
    } catch {
      showToast('Không thể lưu giỏ hàng trên trình duyệt này.', 'error');
    }
  };

  const rankStyle =
    rank === 1
      ? 'bg-gradient-to-br from-[#f6e095] via-[#d4af37] to-[#9b7619] text-[#0b0d12]'
      : rank === 2
      ? 'bg-gradient-to-br from-slate-100 to-slate-400 text-slate-950'
      : rank === 3
      ? 'bg-gradient-to-br from-amber-500 to-amber-800 text-white'
      : 'bg-white/10 text-white border border-white/15';

  return (
    <SpotlightCard className="group h-full rounded-[1.75rem] bg-[#0f121b] border border-white/[0.07] flex flex-col">
      <Link
        to={`/product/${product._id}`}
        aria-label={`Xem ${product.brand} ${product.title}`}
        className="relative z-10 flex flex-col h-full p-3"
      >
        {/* Studio Image Stage */}
        <div className="relative aspect-square rounded-[1.35rem] overflow-hidden bg-gradient-to-b from-[#1a1f2e] via-[#131723] to-[#0c0e15] border border-white/[0.05]">
          <img
            src={product.images?.[0] || FALLBACK_WATCH_IMG}
            alt={`${product.brand || ''} ${product.title}`}
            loading="lazy"
            onError={(e) => {
              if (e.currentTarget.src !== FALLBACK_WATCH_IMG) {
                e.currentTarget.src = FALLBACK_WATCH_IMG;
              }
            }}
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080b]/70 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />

          {/* Top Left Badge / Rank */}
          {rank !== null ? (
            <div
              className={`absolute top-3 left-3 w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs shadow-lg ${rankStyle}`}
            >
              #{rank}
            </div>
          ) : badge ? (
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#07080b]/75 backdrop-blur-md border border-[#d4af37]/35 text-[#f0d78c] text-[10px] font-semibold uppercase tracking-[0.16em]">
              {badge}
            </div>
          ) : null}

          {/* Top Right Badge */}
          {soldCount !== null ? (
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#d4af37]/90 text-[#07080b] text-[10px] font-bold tracking-wide shadow-lg">
              {soldCount > 0 ? `Đã bán ${soldCount}` : 'Best Seller'}
            </div>
          ) : product.category ? (
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-white/80 text-[10px] font-medium tracking-wide">
              {product.category}
            </div>
          ) : null}

          {/* Hover Quick Action Reveal */}
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]">
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#07080b]/85 backdrop-blur-md border border-white/15 text-[11px] font-medium text-white">
              Xem chi tiết <FiArrowUpRight className="text-[#e8cc7a]" />
            </span>
            {showQuickAdd && product.stock !== 0 && (
              <button
                type="button"
                onClick={handleQuickAdd}
                aria-label={`Thêm ${product.title} vào giỏ hàng`}
                title="Thêm nhanh vào giỏ"
                className="w-8 h-8 rounded-full bg-gold-gradient text-[#07080b] flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-transform"
              >
                <FiShoppingBag className="text-sm" />
              </button>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="px-2.5 pt-4 pb-2 flex-1 flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d4af37] mb-1.5">
              {product.brand}
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#f4f1ea] group-hover:text-[#f5de93] transition-colors line-clamp-1">
              {product.title}
            </h3>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
            <div>
              <span className="font-mono text-base font-semibold text-white tracking-tight">
                {formatVND(product.price)}
              </span>
              {product.oldPrice > product.price && (
                <div className="font-mono text-xs text-white/35 line-through">
                  {formatVND(product.oldPrice)}
                </div>
              )}
            </div>
            <span className="w-9 h-9 rounded-full border border-white/10 bg-white/[0.03] text-white/70 flex items-center justify-center group-hover:border-[#d4af37]/50 group-hover:bg-[#d4af37] group-hover:text-[#07080b] transition-all duration-300">
              <FiArrowUpRight className="text-base transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </SpotlightCard>
  );
};

export default ProductCard;
