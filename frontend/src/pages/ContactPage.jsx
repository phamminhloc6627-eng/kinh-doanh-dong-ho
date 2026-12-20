import { useState } from 'react';
import {
  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiSend,
} from 'react-icons/fi';
import axios from 'axios';
import { Reveal } from '../components/MotionPrimitives';
import { showToast } from '../utils/uiHelpers';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMessage('');
    setErrorMessage('');
    try {
      const { data } = await axios.post('http://localhost:5000/api/contacts', formData);
      const msg =
        data.message ||
        'Yêu cầu của bạn đã được gửi thành công! Đội ngũ cố vấn sẽ liên hệ hỗ trợ bạn sớm nhất.';
      setSuccessMessage(msg);
      showToast('Đã gửi yêu cầu liên hệ thành công!', 'success');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Không thể gửi yêu cầu liên hệ. Hãy kiểm tra kết nối máy chủ rồi thử lại.';
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <Reveal className="text-center mb-14">
        <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#d4af37] block mb-3">
          Private Concierge
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
          Liên Hệ & <span className="text-gold-gradient italic">Đặt Lịch Showroom</span>
        </h1>
        <p className="text-sm sm:text-base text-white/55 max-w-2xl mx-auto leading-relaxed">
          WatchStore luôn sẵn sàng lắng nghe và tư vấn chuyên sâu 1-1 cho quý khách về các mẫu đồng hồ cao cấp, đặt hàng hiếm và dịch vụ bảo dưỡng.
        </p>
      </Reveal>

      <Reveal>
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[2.25rem] overflow-hidden border border-white/[0.08] bg-[#0e111a] luxury-shadow">
          {/* Left Showroom Info */}
          <div className="lg:col-span-5 relative bg-gradient-to-br from-[#161b2a] via-[#101420] to-[#090b11] p-8 sm:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/[0.08] overflow-hidden">
            <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-[#d4af37]/15 rounded-full blur-[90px] pointer-events-none" />
            <div className="relative z-10">
              <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#d4af37] block mb-3">
                Flagship Boutique
              </span>
              <h2 className="font-serif text-3xl font-bold text-white mb-4">
                Thông Tin Cửa Hàng
              </h2>
              <p className="text-white/55 text-sm mb-10 leading-relaxed">
                Đến trực tiếp Showroom của chúng tôi để trải nghiệm tận tay những cỗ máy thời gian tinh xảo nhất thế giới.
              </p>

              <div className="space-y-7">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#d4af37]/12 border border-[#d4af37]/30 flex items-center justify-center shrink-0">
                    <FiMapPin className="w-5 h-5 text-[#f0d78c]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Địa chỉ Showroom</h3>
                    <p className="mt-1 text-xs sm:text-sm text-white/55 leading-relaxed">
                      123 Đại lộ Lê Lợi, Phường Bến Nghé
                      <br />
                      Quận 1, TP. Hồ Chí Minh
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#d4af37]/12 border border-[#d4af37]/30 flex items-center justify-center shrink-0">
                    <FiPhone className="w-5 h-5 text-[#f0d78c]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Điện thoại Hotline</h3>
                    <p className="mt-1 text-xs sm:text-sm text-white/55 font-mono">
                      CSKH: +84 1900 6666
                      <br />
                      Kỹ thuật: +84 909 123 456
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#d4af37]/12 border border-[#d4af37]/30 flex items-center justify-center shrink-0">
                    <FiMail className="w-5 h-5 text-[#f0d78c]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Email hỗ trợ</h3>
                    <p className="mt-1 text-xs sm:text-sm text-white/55">
                      support@luxurywatch.vn
                      <br />
                      sales@luxurywatch.vn
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#d4af37]/12 border border-[#d4af37]/30 flex items-center justify-center shrink-0">
                    <FiClock className="w-5 h-5 text-[#f0d78c]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Giờ mở cửa</h3>
                    <p className="mt-1 text-xs sm:text-sm text-white/55">
                      Thứ Hai – Chủ Nhật
                      <br />
                      09:00 Sáng – 21:00 Tối
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-7 p-8 sm:p-12">
            <h2 className="font-serif text-2xl font-bold text-white mb-2">Gửi Lời Nhắn</h2>
            <p className="text-xs sm:text-sm text-white/45 mb-7">
              Điền thông tin bên dưới, chuyên viên của chúng tôi sẽ phản hồi trong vòng 30 phút.
            </p>

            {successMessage && (
              <div className="mb-6 p-4 bg-emerald-500/12 border border-emerald-500/30 text-emerald-200 rounded-2xl flex items-start gap-3">
                <FiCheckCircle className="text-xl text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">Gửi yêu cầu thành công!</h4>
                  <p className="text-xs sm:text-sm mt-0.5 text-emerald-200/80">{successMessage}</p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="mb-6 p-4 bg-rose-500/12 border border-rose-500/30 text-rose-200 rounded-2xl flex items-start gap-3">
                <FiAlertCircle className="text-xl text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">Không thể gửi yêu cầu</h4>
                  <p className="text-xs sm:text-sm mt-0.5 text-rose-200/80">{errorMessage}</p>
                </div>
              </div>
            )}

            <form onSubmit={submitHandler} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-[0.18em] text-white/55 font-semibold mb-2">
                    Họ và Tên
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4af37]/60 focus:bg-white/[0.06] transition-all"
                    placeholder="Nguyễn Văn A"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.18em] text-white/55 font-semibold mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4af37]/60 focus:bg-white/[0.06] transition-all"
                    placeholder="email@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-white/55 font-semibold mb-2">
                  Chủ đề
                </label>
                <input
                  type="text"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-3.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4af37]/60 focus:bg-white/[0.06] transition-all"
                  placeholder="Tư vấn mua đồng hồ Rolex / Đặt lịch xem mẫu"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-white/55 font-semibold mb-2">
                  Nội dung tin nhắn
                </label>
                <textarea
                  name="message"
                  rows="5"
                  required
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-3.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#d4af37]/60 focus:bg-white/[0.06] transition-all resize-none"
                  placeholder="Nhập nội dung bạn cần hỗ trợ..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-sheen w-full py-4 px-6 bg-gold-gradient text-[#07080b] font-bold text-sm rounded-full shadow-[0_12px_32px_rgba(212,175,55,0.28)] hover:brightness-110 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <FiSend />
                {submitting ? 'Đang gửi yêu cầu...' : 'Gửi Yêu Cầu Tư Vấn'}
              </button>
            </form>
          </div>
        </div>
      </Reveal>

      {/* Google Maps */}
      <Reveal delay={0.1} className="mt-12 rounded-[2rem] overflow-hidden border border-white/[0.08] luxury-shadow">
        <div className="h-[380px] w-full bg-[#0e111a]">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.3253162744655!2d106.70206151474921!3d10.776662492321453!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f476a666989%3A0x7d6c6e73715d0fa!2sBen%20Nghe%2C%20District%201%2C%20Ho%20Chi%20Minh%20City!5e0!3m2!1sen!2s!4v1695444000000!5m2!1sen!2s"
            width="100%"
            height="100%"
            style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) contrast(92%)' }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Google Maps - Store Location"
          />
        </div>
      </Reveal>
    </div>
  );
};

export default ContactPage;
