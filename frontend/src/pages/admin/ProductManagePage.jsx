import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';
import axios from 'axios';

const ProductManagePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const isAdmin = userInfo?.role === 'admin';

  useEffect(() => {
    let cancelled = false;
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/products');
        if (!cancelled) setProducts(data);
      } catch (error) {
        console.error('Lỗi lấy danh sách sản phẩm', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchProducts();
    return () => { cancelled = true; };
  }, []);

  const navigate = useNavigate();

  const createProductHandler = () => {
    navigate('/admin/products/new');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Sản phẩm</h1>
        <button 
          onClick={createProductHandler}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <FiPlus className="text-lg" />
          <span>Thêm Sản Phẩm</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex gap-4">
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm sản phẩm, thương hiệu..." 
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none"
          />
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg outline-none"
          >
            <option value="all">Tất cả danh mục</option>
            <option value="Nam">Đồng hồ Nam</option>
            <option value="Nữ">Đồng hồ Nữ</option>
          </select>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="px-6 py-4">Sản phẩm</th>
                <th className="px-6 py-4">Giá bán</th>
                <th className="px-6 py-4">Danh mục</th>
                <th className="px-6 py-4">Tồn kho</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-gray-500">Đang tải dữ liệu...</td>
                </tr>
              ) : products.filter(item => {
                const matchesSearch = `${item.title} ${item.brand}`.toLowerCase().includes(search.toLowerCase());
                const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
                return matchesSearch && matchesCategory;
              }).length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-gray-500">Không tìm thấy sản phẩm phù hợp.</td>
                </tr>
              ) : (
                products.filter(item => {
                  const matchesSearch = `${item.title} ${item.brand}`.toLowerCase().includes(search.toLowerCase());
                  const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
                  return matchesSearch && matchesCategory;
                }).map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-4">
                      <img 
                        src={item.images && item.images[0] ? item.images[0] : 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=100'} 
                        alt={item.title} 
                        className="w-12 h-12 rounded-lg object-cover bg-gray-100"
                      />
                      <div>
                        <div className="font-bold text-gray-900 line-clamp-1">{item.title}</div>
                        <div className="text-gray-500 text-xs mt-0.5">{item.brand}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{formatPrice(item.price)}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">{item.category}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-semibold ${item.stock === 0 ? 'text-red-500' : 'text-green-600'}`}>
                        {item.stock === 0 ? 'Hết hàng (0)' : `Còn ${item.stock}`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/admin/products/${item._id}/edit`} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Sửa">
                          <FiEdit />
                        </Link>
                        {isAdmin && (
                          <Link to={`/admin/products/${item._id}/delete`} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Xóa (Chỉ Admin)">
                            <FiTrash2 />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
          <span>Tổng cộng {products.length} sản phẩm trong hệ thống</span>
        </div>
      </div>
    </div>
  );
};

export default ProductManagePage;
