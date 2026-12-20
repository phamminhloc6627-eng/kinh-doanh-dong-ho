import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiEye, FiEyeOff, FiLock } from 'react-icons/fi';

const API_URL = '/api/users';

const LoginPage = () => {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [otpPending, setOtpPending] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const requestOtp = async () => {
    setLoading(true);
    setErrorMessage('');
    setMessage('');
    try {
      const cleanEmail = email.trim().toLowerCase();
      const { data } = await axios.post(`${API_URL}/login`, { email: cleanEmail, password });
      setOtpPending(true);
      setOtp('');
      setDemoOtp(data.demoOtp || '');
      setMessage(data.message || 'Mã xác thực đã được gửi.');
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          (error.response
            ? `Máy chủ từ chối gửi mã xác thực (HTTP ${error.response.status}).`
            : 'Không kết nối được với máy chủ đăng nhập. Vui lòng kiểm tra backend rồi thử lại.')
      );
    } finally {
      setLoading(false);
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!otpPending) return requestOtp();
    setLoading(true);
    setErrorMessage('');
    try {
      const { data } = await axios.post(`${API_URL}/verify-otp`, { email, otp });
      localStorage.setItem('userInfo', JSON.stringify(data));
      navigate(data.role === 'admin' ? '/admin/users' : location.state?.from || '/');
      window.location.reload();
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Không xác thực được mã OTP.');
    } finally {
      setLoading(false);
    }
  };

  const backToPassword = () => {
    setOtpPending(false);
    setOtp('');
    setDemoOtp('');
    setMessage('');
    setErrorMessage('');
  };

  return (
    <div className="flex justify-center items-center py-14 sm:py-24 px-4">
      <div className="relative w-full max-w-md rounded-[2rem] bg-[#0e111a] p-7 sm:p-10 border border-white/[0.08] luxury-shadow overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-40 bg-[#d4af37]/15 rounded-full blur-[70px] pointer-events-none" />

        <div className="relative z-10">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-[#1b1f2c] to-[#0c0e14] border border-[#d4af37]/40 text-[#f0d78c] rounded-2xl flex items-center justify-center text-2xl mx-auto mb-5 shadow-[0_0_24px_rgba(212,175,55,0.18)]">
              <FiLock />
            </div>
            <h2 className="font-serif text-3xl font-bold text-white">
              {otpPending ? 'Xác Thực OTP' : 'Đăng Nhập'}
            </h2>
            <p className="text-white/50 text-sm mt-2">
              {otpPending
                ? `Nhập mã xác thực 6 số gửi đến ${email}`
                : 'Đăng nhập để quản lý đơn hàng và đặc quyền thành viên'}
            </p>
          </div>

          <div className="flex items-center gap-3 mb-7" aria-label="Tiến trình đăng nhập">
            <div className="flex-1 h-1 rounded-full bg-gold-gradient" />
            <div
              className={`flex-1 h-1 rounded-full transition-colors ${
                otpPending ? 'bg-gold-gradient' : 'bg-white/10'
              }`}
            />
          </div>

          {message && (
            <div
              role="status"
              className="mb-5 rounded-2xl bg-emerald-500/12 border border-emerald-500/30 px-4 py-3 text-xs sm:text-sm text-emerald-200"
            >
              <div>{message}</div>
              {demoOtp && (
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-[#07080b]/70 border border-[#d4af37]/35 px-3 py-2">
                  <span className="font-mono text-lg font-bold tracking-[0.35em] text-[#f0d78c]">
                    {demoOtp}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOtp(demoOtp)}
                    className="px-3 py-1 rounded-full bg-gold-gradient text-[#07080b] text-xs font-bold hover:brightness-110 transition-all"
                  >
                    Điền nhanh
                  </button>
                </div>
              )}
            </div>
          )}
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-2xl bg-rose-500/12 border border-rose-500/30 px-4 py-3 text-xs sm:text-sm text-rose-200"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={submitHandler} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs uppercase tracking-[0.18em] font-semibold text-white/55 mb-2"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                disabled={otpPending}
                autoComplete="email"
                className="w-full px-4 py-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4af37]/60 disabled:opacity-50 transition-all"
                placeholder="Nhập email của bạn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {!otpPending ? (
              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs uppercase tracking-[0.18em] font-semibold text-white/55 mb-2"
                >
                  Mật khẩu
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    className="w-full px-4 py-3.5 pr-11 rounded-2xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4af37]/60 transition-all"
                    placeholder="Nhập mật khẩu"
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
            ) : (
              <div>
                <label
                  htmlFor="login-otp"
                  className="block text-xs uppercase tracking-[0.18em] font-semibold text-white/55 mb-2"
                >
                  Mã OTP gồm 6 chữ số
                </label>
                <input
                  id="login-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  autoFocus
                  className="w-full px-4 py-4 rounded-2xl bg-white/[0.04] border border-[#d4af37]/40 text-center font-mono text-2xl font-bold tracking-[0.5em] text-[#f0d78c] focus:outline-none focus:border-[#d4af37]"
                  placeholder="••••••"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
                <button
                  type="button"
                  onClick={requestOtp}
                  disabled={loading}
                  className="mt-3 text-xs font-semibold text-[#e8cc7a] hover:text-white disabled:opacity-50"
                >
                  {loading ? 'Đang gửi mã...' : 'Gửi lại mã OTP mới'}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-sheen w-full py-3.5 px-4 rounded-full text-[#07080b] bg-gold-gradient font-bold text-sm shadow-[0_10px_28px_rgba(212,175,55,0.28)] hover:brightness-110 disabled:opacity-60 disabled:cursor-wait transition-all"
            >
              {loading ? 'Đang xử lý...' : otpPending ? 'Xác Nhận OTP' : 'Tiếp Tục'}
            </button>
          </form>

          {otpPending && (
            <button
              type="button"
              onClick={backToPassword}
              className="mt-4 w-full text-xs text-white/50 hover:text-white transition-colors"
            >
              Quay lại đổi email hoặc mật khẩu
            </button>
          )}
          {!otpPending && (
            <div className="mt-8 text-center text-sm text-white/50">
              Chưa có tài khoản?{' '}
              <Link to="/register" className="font-semibold text-[#f0d78c] hover:underline">
                Đăng ký ngay
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
