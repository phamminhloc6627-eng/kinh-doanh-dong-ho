import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiEye, FiEyeOff, FiUserPlus } from 'react-icons/fi';
import { showToast } from '../utils/uiHelpers';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (password !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp!');
      return;
    }

    setSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      await axios.post('http://localhost:5000/api/users', {
        name: name.trim(),
        email: cleanEmail,
        password,
      });
      showToast('Đăng ký tài khoản thành công! Vui lòng đăng nhập.', 'success');
      navigate('/login', { state: { email: cleanEmail } });
    } catch (error) {
      const msg = error.response?.data?.message || 'Đăng ký thất bại! Vui lòng thử lại.';
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-center py-14 sm:py-20 px-4">
      <div className="relative w-full max-w-md rounded-[2rem] bg-[#0e111a] p-7 sm:p-10 border border-white/[0.08] luxury-shadow overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-40 bg-[#d4af37]/15 rounded-full blur-[70px] pointer-events-none" />

        <div className="relative z-10">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-[#1b1f2c] to-[#0c0e14] border border-[#d4af37]/40 text-[#f0d78c] rounded-2xl flex items-center justify-center text-2xl mx-auto mb-5 shadow-[0_0_24px_rgba(212,175,55,0.18)]">
              <FiUserPlus />
            </div>
            <h2 className="font-serif text-3xl font-bold text-white">Tạo Tài Khoản</h2>
            <p className="text-white/50 text-sm mt-2">
              Trở thành thành viên WatchStore để nhận đặc quyền VIP
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-2xl bg-rose-500/12 border border-rose-500/30 px-4 py-3 text-xs sm:text-sm text-rose-200"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={submitHandler} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.18em] font-semibold text-white/55 mb-2">
                Họ và Tên
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4af37]/60 transition-all"
                placeholder="Nhập họ tên của bạn"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.18em] font-semibold text-white/55 mb-2">
                Email
              </label>
              <input
                type="email"
                required
                className="w-full px-4 py-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4af37]/60 transition-all"
                placeholder="Nhập email của bạn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.18em] font-semibold text-white/55 mb-2">
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full px-4 py-3.5 pr-11 rounded-2xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4af37]/60 transition-all"
                  placeholder="Tối thiểu 6 ký tự"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white p-1"
                >
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.18em] font-semibold text-white/55 mb-2">
                Xác nhận Mật khẩu
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  className="w-full px-4 py-3.5 pr-11 rounded-2xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4af37]/60 transition-all"
                  placeholder="Nhập lại mật khẩu"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex={-1}
                  aria-label={showConfirmPassword ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white p-1"
                >
                  {showConfirmPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-sheen w-full py-3.5 px-4 rounded-full text-[#07080b] bg-gold-gradient font-bold text-sm shadow-[0_10px_28px_rgba(212,175,55,0.28)] hover:brightness-110 disabled:opacity-60 transition-all mt-2"
            >
              {submitting ? 'Đang tạo tài khoản...' : 'Đăng Ký Thành Viên'}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-white/50">
            Đã có tài khoản?{' '}
            <Link to="/login" className="font-semibold text-[#f0d78c] hover:underline">
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
