import axios from 'axios';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

export const resolveImageUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (url.startsWith('/uploads/')) {
    return `${API_BASE_URL}${url}`;
  }
  if (url.startsWith('http://localhost:5000/')) {
    return url.replace('http://localhost:5000', API_BASE_URL);
  }
  return url;
};

const normalizeMediaUrls = (value) => {
  if (typeof value === 'string') {
    return resolveImageUrl(value);
  }
  if (Array.isArray(value)) {
    return value.map(normalizeMediaUrls);
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (['image', 'images', 'thumbnail', 'url', 'imageUrl'].includes(key)) {
        value[key] = normalizeMediaUrls(value[key]);
      } else if (value[key] && typeof value[key] === 'object') {
        normalizeMediaUrls(value[key]);
      }
    }
  }
  return value;
};

axios.defaults.baseURL = API_BASE_URL;

axios.interceptors.response.use((response) => {
  if (response?.data && typeof response.data === 'object') {
    normalizeMediaUrls(response.data);
  }
  return response;
});
