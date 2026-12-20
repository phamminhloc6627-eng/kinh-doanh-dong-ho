import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FiFolder, FiX, FiSearch } from 'react-icons/fi';
import axios from 'axios';

const ProductEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState(0);
  const [stock, setStock] = useState(0);
  const [category, setCategory] = useState('');
  const [image, setImage] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [description, setDescription] = useState('');

  const [galleryFiles, setGalleryFiles] = useState([]);
  const [showGallery, setShowGallery] = useState(false);
  const [gallerySearch, setGallerySearch] = useState('');

  useEffect(() => {
    // Tải danh sách ảnh có sẵn trong thư mục uploads
    axios
      .get('http://localhost:5000/api/upload/files')
      .then((res) => {
        setGalleryFiles(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => console.error('Lỗi tải thư viện ảnh:', err));

    if (isEditMode) {
      const fetchProduct = async () => {
        try {
          const { data } = await axios.get(`http://localhost:5000/api/products/${id}`);
          setTitle(data.title);
          setBrand(data.brand);
          setPrice(data.price);
          setStock(data.stock);
          setCategory(data.category);
          setImage(data.images && data.images[0] ? data.images[0] : '');
          setDescription(data.description);
        } catch (error) {
          console.error(error);
          alert('Không tìm thấy sản phẩm');
        }
      };
      fetchProduct();
    }
  }, [id, isEditMode]);

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const config = { headers: { Authorization: `Bearer ${userInfo?.token}` } };
      
      let imageUrl = image;
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const { data: uploaded } = await axios.post('http://localhost:5000/api/products/upload', formData, { ...config, headers: { ...config.headers, 'Content-Type': 'multipart/form-data' } });
        imageUrl = `http://localhost:5000${uploaded.url}`;
      }
      if (!imageUrl) throw new Error('Vui lòng chọn ảnh sản phẩm');
      const productData = {
        title,
        brand,
        price: Number(price),
        stock: Number(stock),
        category,
        images: [imageUrl],
        description
      };

      if (isEditMode) {
        await axios.put(`http://localhost:5000/api/products/${id}`, productData, config);
        alert('Cập nhật sản phẩm thành công!');
      } else {
        await axios.post('http://localhost:5000/api/products', productData, config);
        alert('Thêm sản phẩm thành công!');
      }
      navigate('/admin/products');
    } catch (error) {
        alert(error.response?.data?.message || error.message || 'Lỗi khi lưu sản phẩm');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/admin/products" className="text-indigo-600 hover:text-indigo-800 font-medium">
          &larr; Quay lại danh sách
        </Link>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 mb-8 border-b pb-4">
          {isEditMode ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
        </h1>

        <form onSubmit={submitHandler} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Tên đồng hồ</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
                placeholder="VD: Rolex Submariner Date"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Thương hiệu</label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
                placeholder="VD: Rolex"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Giá (VNĐ)</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Số lượng kho (Tồn kho)</label>
              <input
                type="number"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Danh mục</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
                placeholder="VD: Nam"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-semibold text-gray-700">Ảnh sản phẩm</label>
              <button
                type="button"
                onClick={() => setShowGallery(true)}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-lg flex items-center gap-1.5 transition-colors border border-indigo-200"
              >
                <FiFolder className="text-sm" /> Chọn từ thư mục uploads ({galleryFiles.length})
              </button>
            </div>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => {
                setImageFile(e.target.files?.[0] || null);
              }}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              Bạn có thể chọn ảnh từ máy tính để tải lên thư mục uploads, hoặc bấm nút trên để chọn ảnh có sẵn.
            </p>

            {image && !imageFile && (
              <div className="mt-3 flex items-center gap-4 p-3 bg-gray-50 border border-gray-200 rounded-2xl w-fit">
                <img src={image} alt="Ảnh hiện tại" className="h-20 w-20 object-contain rounded-xl bg-white border border-gray-100 shadow-sm" />
                <div>
                  <span className="text-xs font-bold text-gray-800 block">Ảnh đang sử dụng:</span>
                  <span className="text-xs text-gray-500 font-mono break-all">{image}</span>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Mô tả sản phẩm</label>
            <textarea
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none resize-none"
              placeholder="Chi tiết về sản phẩm..."
            ></textarea>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 hover:shadow-lg transition-all"
            >
              Lưu Sản Phẩm
            </button>
          </div>
        </form>
      </div>

      {/* Modal Chọn ảnh từ thư mục Uploads */}
      {showGallery && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl max-h-[85vh] flex flex-col border border-gray-100">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <FiFolder className="text-indigo-600" /> Thư viện ảnh cục bộ (backend/uploads)
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Chọn ảnh có sẵn trong thư mục máy tính của bạn: <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-gray-800">backend (2)\uploads</code>
                </p>
              </div>
              <button
                onClick={() => setShowGallery(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors"
              >
                <FiX />
              </button>
            </div>

            <div className="py-4 border-b border-gray-100">
              <div className="relative max-w-xs">
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="text"
                  value={gallerySearch}
                  onChange={(e) => setGallerySearch(e.target.value)}
                  placeholder="Tìm theo tên file ảnh..."
                  className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {galleryFiles
                  .filter((f) => f.name.toLowerCase().includes(gallerySearch.toLowerCase()))
                  .map((file, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setImage(file.url);
                        setImageFile(null);
                        setShowGallery(false);
                      }}
                      className={`group cursor-pointer rounded-2xl border p-2 flex flex-col justify-between transition-all hover:shadow-md ${
                        image === file.url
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
            </div>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>Đang có {galleryFiles.length} file ảnh trong thư mục</span>
              <button
                onClick={() => setShowGallery(false)}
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

export default ProductEditPage;
