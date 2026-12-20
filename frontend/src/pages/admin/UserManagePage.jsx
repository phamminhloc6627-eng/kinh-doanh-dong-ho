import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const UserManagePage = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const info = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const isAdmin = info.role === 'admin';

  const loadUsers = useCallback(async () => {
    try {
      const currentInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const { data } = await axios.get('http://localhost:5000/api/users', { headers: { Authorization: `Bearer ${currentInfo.token}` } });
      setUsers(data);
      setError('');
    } catch (err) { setError(err.response?.data?.message || 'Không tải được danh sách người dùng'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    const init = async () => {
      try {
        const currentInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        const { data } = await axios.get('http://localhost:5000/api/users', { headers: { Authorization: `Bearer ${currentInfo.token}` } });
        if (!cancelled) {
          setUsers(data);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || 'Không tải được danh sách người dùng');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    init();
    return () => { cancelled = true; };
  }, [isAdmin]);

  const updateRole = async (user, role) => {
    try {
      await axios.patch(`http://localhost:5000/api/users/${user._id}/role`, { role }, { headers: { Authorization: `Bearer ${info.token}` } });
      loadUsers();
    } catch (err) { alert(err.response?.data?.message || 'Không cập nhật được quyền'); }
  };
  const deleteUser = async (user) => {
    if (!window.confirm(`Xóa tài khoản ${user.email}?`)) return;
    try {
      await axios.delete(`http://localhost:5000/api/users/${user._id}`, { headers: { Authorization: `Bearer ${info.token}` } });
      loadUsers();
    } catch (err) { alert(err.response?.data?.message || 'Không xóa được tài khoản'); }
  };

  const visibleUsers = useMemo(() => users.filter(user => {
    const matchesSearch = `${user.name} ${user.email}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesSearch && (roleFilter === 'all' || user.role === roleFilter);
  }), [users, search, roleFilter]);

  if (!isAdmin) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl">
        <h2 className="text-xl font-bold mb-2">Quyền truy cập bị từ chối</h2>
        <p>Chỉ Quản trị viên (Admin) mới có quyền truy cập vào mục Quản lý người dùng.</p>
      </div>
    );
  }

  return <div><h1 className="text-2xl font-bold text-gray-900 mb-8">Quản lý người dùng</h1>
    {error && <p className="mb-4 text-red-600">{error}</p>}
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm theo tên hoặc email..." className="flex-1 px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-600" />
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg outline-none"><option value="all">Tất cả vai trò</option><option value="admin">Admin</option><option value="staff">Nhân viên</option><option value="user">User</option></select>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-left"><thead className="bg-gray-50"><tr className="text-xs font-semibold text-gray-500 uppercase"><th className="px-6 py-4">Tên</th><th className="px-6 py-4">Email</th><th className="px-6 py-4">Ngày đăng ký</th><th className="px-6 py-4">Vai trò</th><th className="px-6 py-4">Thao tác</th></tr></thead>
      <tbody className="divide-y divide-gray-100 text-sm">{visibleUsers.map(user => { const isCurrentUser = user._id === info._id; return <tr key={user._id}><td className="px-6 py-4 font-medium">{user.name}{isCurrentUser && <span className="ml-2 text-xs text-indigo-600">(Bạn)</span>}</td><td className="px-6 py-4">{user.email}</td><td className="px-6 py-4">{new Date(user.createdAt).toLocaleDateString('vi-VN')}</td><td className="px-6 py-4"><select value={user.role} disabled={isCurrentUser} onChange={e => updateRole(user, e.target.value)} className="border rounded px-3 py-2 disabled:bg-gray-100 disabled:text-gray-500"><option value="user">User</option><option value="staff">Nhân viên</option><option value="admin">Admin</option></select></td><td className="px-6 py-4"><button onClick={() => deleteUser(user)} disabled={isCurrentUser} className="text-red-600 hover:underline disabled:text-gray-400 disabled:no-underline">Xóa</button></td></tr>; })}</tbody></table>
      {loading && <p className="p-6 text-gray-500">Đang tải người dùng...</p>}
      {!loading && !error && visibleUsers.length === 0 && <p className="p-6 text-gray-500">Không tìm thấy người dùng phù hợp.</p>}</div>
      <div className="px-6 py-3 bg-gray-50 text-sm text-gray-500">Hiển thị {visibleUsers.length}/{users.length} người dùng</div>
    </div>
  </div>;
};

export default UserManagePage;
