import { useState, useEffect } from 'react';
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiFileText,
  FiCheckCircle,
  FiX,
  FiExternalLink,
  FiClock,
  FiFolder,
  FiUpload,
} from 'react-icons/fi';
import axios from 'axios';
import { Link } from 'react-router-dom';

const categories = [
  'Kiến thức đồng hồ',
  'Đánh giá & Review',
  'Xu hướng & Sự kiện',
  'Cẩm nang sử dụng',
  'Bộ sưu tập',
];

const categoryColors = {
  'Kiến thức đồng hồ': 'bg-blue-50 text-blue-700 border-blue-200',
  'Đánh giá & Review': 'bg-purple-50 text-purple-700 border-purple-200',
  'Xu hướng & Sự kiện': 'bg-amber-50 text-amber-700 border-amber-200',
  'Cẩm nang sử dụng': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Bộ sưu tập': 'bg-rose-50 text-rose-700 border-rose-200',
};

const NewsManagePage = () => {
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Kiến thức đồng hồ',
    author: '',
    readTime: '5 phút đọc',
    thumbnail: '',
    summary: '',
    content: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Quản lý thư viện ảnh cục bộ (uploads folder)
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [gallerySearch, setGallerySearch] = useState('');

  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const isAdmin = userInfo?.role === 'admin';

  const fetchNews = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/news');
      setNewsList(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Lỗi khi tải danh sách tin tức:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGalleryFiles = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/upload/files');
      setGalleryFiles(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Lỗi khi tải danh sách ảnh local:', error);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const [newsRes, filesRes] = await Promise.all([
          axios.get('http://localhost:5000/api/news'),
          axios.get('http://localhost:5000/api/upload/files'),
        ]);
        if (!cancelled) {
          setNewsList(Array.isArray(newsRes.data) ? newsRes.data : []);
          setGalleryFiles(Array.isArray(filesRes.data) ? filesRes.data : []);
        }
      } catch (error) {
        console.error('Lỗi khi tải dữ liệu tin tức:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    init();
    return () => { cancelled = true; };
  }, []);

  // Xử lý upload ảnh trực tiếp từ máy tính lên thư mục backend/uploads/news
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const uploadFormData = new FormData();
      uploadFormData.append('image', file);

      const res = await axios.post('http://localhost:5000/api/upload?folder=news', uploadFormData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.imageUrl) {
        setFormData((prev) => ({ ...prev, thumbnail: res.data.imageUrl }));
        setMessage({ text: 'Đã tải ảnh lên thư mục uploads thành công!', type: 'success' });
        fetchGalleryFiles();
      }
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Lỗi khi tải ảnh lên', type: 'error' });
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const openCreateModal = () => {
    setEditingArticle(null);
    setFormData({
      title: '',
      category: 'Kiến thức đồng hồ',
      author: userInfo?.name || 'Ban Biên Tập WatchStore',
      readTime: '5 phút đọc',
      thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
      summary: '',
      content: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (article) => {
    setEditingArticle(article);
    setFormData({
      title: article.title || '',
      category: article.category || 'Kiến thức đồng hồ',
      author: article.author || '',
      readTime: article.readTime || '5 phút đọc',
      thumbnail: article.thumbnail || '',
      summary: article.summary || '',
      content: article.content || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.summary || !formData.content || !formData.thumbnail) {
      setMessage({ text: 'Vui lòng điền đầy đủ tiêu đề, tóm tắt, nội dung và ảnh bìa', type: 'error' });
      return;
    }

    try {
      setSubmitting(true);
      const headers = { Authorization: `Bearer ${userInfo?.token}` };

      if (editingArticle) {
        await axios.put(`http://localhost:5000/api/news/${editingArticle._id}`, formData, { headers });
        setMessage({ text: 'Cập nhật bài viết thành công!', type: 'success' });
      } else {
        await axios.post('http://localhost:5000/api/news', formData, { headers });
        setMessage({ text: 'Thêm bài viết mới thành công!', type: 'success' });
      }

      setIsModalOpen(false);
      fetchNews();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } catch (error) {
      setMessage({ text: error.response?.data?.message || 'Có lỗi xảy ra', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!isAdmin) {
      alert('Chỉ tài khoản Admin mới có quyền xóa bài viết!');
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn xóa bài viết "${title}" không?`)) {
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${userInfo?.token}` };
      await axios.delete(`http://localhost:5000/api/news/${id}`, { headers });
      setMessage({ text: 'Đã xóa bài viết thành công!', type: 'success' });
      fetchNews();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } catch (error) {
      setMessage({ text: error.response?.data?.message || 'Lỗi khi xóa bài viết', type: 'error' });
    }
  };

  const filteredNews = newsList.filter((item) => {
    const matchCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchSearch =
      item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.summary?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  const totalViews = newsList.reduce((acc, curr) => acc + (curr.views || 0), 0);

  return (
    <div className="font-sans">
      {/* Alert Thông báo */}
      {message.text && (
        <div
          className={`mb-6 p-4 rounded-2xl flex items-center justify-between text-sm font-semibold shadow-sm ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <FiCheckCircle className="text-lg" />
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage({ text: '', type: '' })} className="hover:opacity-75">
            <FiX />
          </button>
        </div>
      )}

      {/* 3 Thẻ thống kê */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 bg-indigo-500 text-white rounded-2xl flex items-center justify-center text-2xl shadow-md">
            <FiFileText />
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-gray-500">Tổng bài viết</p>
            <h3 className="text-2xl font-black text-gray-900">{newsList.length} bài</h3>
            <p className="text-xs text-indigo-600 font-semibold mt-0.5">Tất cả chuyên mục</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-500 text-white rounded-2xl flex items-center justify-center text-2xl shadow-md">
            <FiEye />
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-gray-500">Tổng lượt xem</p>
            <h3 className="text-2xl font-black text-gray-900">{totalViews.toLocaleString('vi-VN')}</h3>
            <p className="text-xs text-emerald-600 font-semibold mt-0.5">Lượt đọc tin tức</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 bg-amber-500 text-white rounded-2xl flex items-center justify-center text-2xl shadow-md">
            <FiClock />
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-gray-500">Quyền hạn quản lý</p>
            <h3 className="text-xl font-black text-gray-900">{isAdmin ? 'Toàn quyền (Admin)' : 'Biên tập (Staff)'}</h3>
            <p className="text-xs text-gray-400 mt-0.5">{isAdmin ? 'Thêm, sửa, xóa bài' : 'Thêm & sửa bài viết'}</p>
          </div>
        </div>
      </div>

      {/* Thanh công cụ Tìm kiếm, Lọc & Nút thêm bài mới */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          {/* Ô tìm kiếm */}
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo tiêu đề hoặc nội dung..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Lọc chuyên mục */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Tất cả chuyên mục</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Nút thêm mới */}
        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs sm:text-sm hover:bg-indigo-700 transition-colors shadow-md flex items-center justify-center gap-2 shrink-0"
        >
          <FiPlus className="text-lg" /> Viết bài mới
        </button>
      </div>

      {/* Bảng danh sách bài viết */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-gray-500 text-sm">Đang tải danh sách bài viết...</div>
        ) : filteredNews.length === 0 ? (
          <div className="py-20 text-center text-gray-500 text-sm">Chưa có bài viết nào phù hợp.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold border-b border-gray-100">
                <tr>
                  <th className="py-3.5 px-6">Bài viết</th>
                  <th className="py-3.5 px-4">Chuyên mục</th>
                  <th className="py-3.5 px-4">Tác giả</th>
                  <th className="py-3.5 px-4 text-center">Lượt xem</th>
                  <th className="py-3.5 px-4">Ngày đăng</th>
                  <th className="py-3.5 px-6 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredNews.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4 min-w-[280px]">
                        <div className="w-16 h-12 rounded-xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            className="w-full h-full object-cover"
                            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=300'; }}
                          />
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 line-clamp-1 hover:text-indigo-600 transition-colors">
                            {item.title}
                          </div>
                          <div className="text-xs text-gray-400 line-clamp-1 mt-0.5">
                            {item.summary}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${categoryColors[item.category] || 'bg-gray-100 text-gray-700'}`}>
                        {item.category}
                      </span>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap text-xs font-semibold text-gray-700">
                      {item.author || 'WatchStore'}
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap text-center">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full">
                        <FiEye className="text-indigo-600" /> {item.views || 0}
                      </span>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap text-xs text-gray-500">
                      {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                    </td>

                    <td className="py-4 px-6 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Xem trước */}
                        <Link
                          to={`/news/${item._id}`}
                          target="_blank"
                          title="Xem trên trang chủ"
                          className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <FiExternalLink />
                        </Link>

                        {/* Sửa (Cả Staff và Admin đều được) */}
                        <button
                          onClick={() => openEditModal(item)}
                          title="Chỉnh sửa bài viết"
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <FiEdit2 />
                        </button>

                        {/* Xóa (Chỉ Admin mới có quyền) */}
                        {isAdmin && (
                          <button
                            onClick={() => handleDelete(item._id, item.title)}
                            title="Xóa bài viết (Chỉ Admin)"
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <FiTrash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Thêm / Sửa bài viết */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto border border-gray-100 my-8">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">
                {editingArticle ? 'Chỉnh sửa bài viết' : 'Viết bài tin tức mới'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors"
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Tiêu đề bài viết *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ví dụ: Đánh giá chi tiết Rolex Submariner..."
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Chuyên mục *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Tác giả
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    placeholder="Tên tác giả / Ban Biên Tập"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Thời gian đọc
                  </label>
                  <input
                    type="text"
                    value={formData.readTime}
                    onChange={(e) => setFormData({ ...formData, readTime: e.target.value })}
                    placeholder="Ví dụ: 5 phút đọc"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Ảnh bìa bài viết (Thumbnail) *
                  </label>
                  <div className="flex items-center gap-2">
                    {/* Nút chọn ảnh có sẵn từ thư mục uploads */}
                    <button
                      type="button"
                      onClick={() => setShowGalleryModal(true)}
                      className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border border-indigo-200"
                    >
                      <FiFolder className="text-sm" /> Chọn từ thư mục uploads ({galleryFiles.length})
                    </button>

                    {/* Nút tải ảnh từ máy tính */}
                    <label className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors border border-emerald-200">
                      <FiUpload className="text-sm" /> Tải từ máy tính
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                    </label>
                  </div>
                </div>

                <input
                  type="text"
                  required
                  value={formData.thumbnail}
                  onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                  placeholder="http://localhost:5000/uploads/... hoặc chọn từ máy tính"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-xs"
                />

                {uploadingImage && (
                  <p className="text-xs text-indigo-600 font-semibold mt-1.5 flex items-center gap-1.5">
                    <span className="w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                    Đang lưu ảnh vào thư mục backend (2)/uploads/news...
                  </p>
                )}

                {formData.thumbnail && (
                  <div className="mt-3 relative h-36 rounded-2xl overflow-hidden bg-gray-50 border border-gray-200 flex items-center justify-center p-2 group">
                    <img
                      src={formData.thumbnail}
                      alt="Xem trước ảnh"
                      className="max-h-full max-w-full object-contain rounded-lg shadow-sm"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=300'; }}
                    />
                    <div className="absolute top-2 right-2 bg-gray-900/80 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Ảnh đang chọn
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Đoạn tóm tắt mở đầu *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Đoạn mô tả ngắn gọn thu hút người đọc xem bài..."
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Nội dung chi tiết bài viết *
                </label>
                <p className="text-[11px] text-gray-400 mb-1.5">
                  Mẹo: Dùng <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">### Tiêu đề phụ</code> để tạo đầu mục và <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">- Gạch đầu dòng</code> cho danh sách.
                </p>
                <textarea
                  required
                  rows={7}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Viết nội dung bài viết tại đây..."
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-xs leading-relaxed"
                />
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-bold transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Đang lưu...' : editingArticle ? 'Cập nhật' : 'Đăng bài viết'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Chọn ảnh từ Thư viện Uploads */}
      {showGalleryModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl max-h-[85vh] flex flex-col border border-gray-100">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <FiFolder className="text-indigo-600" /> Thư viện ảnh cục bộ (backend/uploads)
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Chọn ảnh có sẵn trong thư mục máy tính của bạn hoặc copy ảnh trực tiếp vào <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-gray-800">backend (2)\uploads</code>
                </p>
              </div>
              <button
                onClick={() => setShowGalleryModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors"
              >
                <FiX />
              </button>
            </div>

            {/* Tìm kiếm và tải ảnh nhanh */}
            <div className="py-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-gray-100">
              <div className="relative flex-1 w-full sm:max-w-xs">
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="text"
                  value={gallerySearch}
                  onChange={(e) => setGallerySearch(e.target.value)}
                  placeholder="Tìm theo tên file..."
                  className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={fetchGalleryFiles}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition-colors"
                >
                  Làm mới danh sách
                </button>
                <label className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1 transition-colors shadow-sm">
                  <FiUpload /> Tải thêm ảnh mới
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
            </div>

            {/* Grid hiển thị ảnh */}
            <div className="flex-1 overflow-y-auto py-4">
              {galleryFiles.length === 0 ? (
                <div className="py-16 text-center text-gray-400 text-sm">
                  Chưa có ảnh nào trong thư mục backend/uploads.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {galleryFiles
                    .filter((f) => f.name.toLowerCase().includes(gallerySearch.toLowerCase()))
                    .map((file, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setFormData((prev) => ({ ...prev, thumbnail: file.url }));
                          setShowGalleryModal(false);
                        }}
                        className={`group cursor-pointer rounded-2xl border p-2 flex flex-col justify-between transition-all hover:shadow-md ${
                          formData.thumbnail === file.url
                            ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-400'
                            : 'border-gray-100 bg-gray-50/70 hover:bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className="aspect-square rounded-xl overflow-hidden bg-white border border-gray-100 flex items-center justify-center p-2">
                          <img
                            src={file.url}
                            alt={file.name}
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </div>
                        <div className="mt-2">
                          <p className="text-xs font-bold text-gray-800 truncate" title={file.name}>
                            {file.name}
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-gray-400 mt-0.5">
                            <span className="truncate">{file.folder}</span>
                            <span>{file.size}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>Đang hiển thị {galleryFiles.length} file ảnh cục bộ</span>
              <button
                onClick={() => setShowGalleryModal(false)}
                className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewsManagePage;
