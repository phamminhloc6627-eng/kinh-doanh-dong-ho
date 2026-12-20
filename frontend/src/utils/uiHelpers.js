export const LUXURY_EASE = [0.22, 1, 0.36, 1];

export const formatVND = (price) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price || 0);

export const showToast = (message, type = 'success') => {
  window.dispatchEvent(
    new CustomEvent('watchstore:toast', {
      detail: { id: Date.now() + Math.random(), message, type },
    })
  );
};
