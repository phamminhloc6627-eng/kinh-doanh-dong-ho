import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';
import { LUXURY_EASE } from '../utils/uiHelpers';

const iconByType = {
  success: <FiCheckCircle className="text-emerald-400 text-lg shrink-0" />,
  error: <FiAlertCircle className="text-rose-400 text-lg shrink-0" />,
  info: <FiInfo className="text-[#e8cc7a] text-lg shrink-0" />,
};

const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (event) => {
      const toast = event.detail;
      if (!toast?.message) return;
      setToasts((prev) => [...prev.slice(-2), toast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== toast.id));
      }, 3600);
    };

    window.addEventListener('watchstore:toast', handler);
    return () => window.removeEventListener('watchstore:toast', handler);
  }, []);

  const dismiss = (id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 right-6 z-[90] flex flex-col gap-3 max-w-sm w-[calc(100vw-3rem)] pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            className="pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#12151f]/95 backdrop-blur-xl border border-[#d4af37]/30 shadow-[0_20px_50px_rgba(0,0,0,0.65)] text-sm text-[#f4f1ea]"
          >
            {iconByType[toast.type] || iconByType.info}
            <span className="flex-1 leading-snug font-medium">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Đóng thông báo"
              className="text-white/40 hover:text-white transition-colors p-1"
            >
              <FiX />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ToastContainer;
