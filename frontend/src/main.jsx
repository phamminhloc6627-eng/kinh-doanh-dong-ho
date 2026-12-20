import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './config/api'
import './index.css'
import App from './App.jsx'

class AppErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error) {
    console.error('Frontend render error:', error)
  }

  render() {
    if (this.state.error) {
      return <main className="min-h-screen flex items-center justify-center bg-gray-50 p-6"><section className="max-w-lg rounded-2xl border border-red-200 bg-white p-8 shadow"><h1 className="text-2xl font-bold text-gray-900">Không tải được trang</h1><p className="mt-3 text-gray-600">Đã xảy ra lỗi khi hiển thị ứng dụng. Hãy tải lại trang; nếu lỗi vẫn còn, gửi dòng thông báo bên dưới để kiểm tra.</p><pre className="mt-4 whitespace-pre-wrap break-words rounded-lg bg-red-50 p-3 text-sm text-red-700">{this.state.error.message}</pre><button onClick={() => window.location.reload()} className="mt-5 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700">Tải lại trang</button></section></main>
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary><App /></AppErrorBoundary>
  </StrictMode>,
)
