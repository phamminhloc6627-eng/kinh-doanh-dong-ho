import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import Footer from './components/Footer';
import ToastContainer from './components/ToastProvider';
import { ScrollProgressBar, PageTransition } from './components/MotionPrimitives';

// Client pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import ContactPage from './pages/ContactPage';
import BrandsPage from './pages/BrandsPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import NewsPage from './pages/NewsPage';
import NewsDetailPage from './pages/NewsDetailPage';

// Admin imports
import AdminLayout from './pages/admin/AdminLayout';
import DashboardPage from './pages/admin/DashboardPage';
import ProductManagePage from './pages/admin/ProductManagePage';
import ProductEditPage from './pages/admin/ProductEditPage';
import ProductDeletePage from './pages/admin/ProductDeletePage';
import OrderManagePage from './pages/admin/OrderManagePage';
import ContactManagePage from './pages/admin/ContactManagePage';
import NewsManagePage from './pages/admin/NewsManagePage';
import UserManagePage from './pages/admin/UserManagePage';
import UserEditPage from './pages/admin/UserEditPage';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

// Client Layout Component
const ClientLayout = () => {
  const location = useLocation();

  return (
    <div className="client-dark-theme min-h-screen bg-[#07080b] text-[#f4f1ea] flex flex-col font-sans relative overflow-x-clip">
      {/* Ambient architectural background glow */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-[#d4af37]/[0.055] rounded-full blur-[140px]" />
        <div className="absolute top-[45%] -right-40 w-[520px] h-[520px] bg-indigo-500/[0.045] rounded-full blur-[140px]" />
      </div>

      <ScrollProgressBar />
      <Header />

      <main className="flex-grow relative z-10 w-full">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>

      <Footer />
      <ToastContainer />
    </div>
  );
};

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Client Routes */}
        <Route path="/" element={<ClientLayout />}>
          <Route index element={<HomePage />} />
          <Route path="products" element={<ProductListPage />} />
          <Route path="brands" element={<BrandsPage />} />
          <Route path="product/:id" element={<ProductDetailPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="order-success/:id" element={<OrderSuccessPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="news" element={<NewsPage />} />
          <Route path="news/:id" element={<NewsDetailPage />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<ProductManagePage />} />
          <Route path="products/new" element={<ProductEditPage />} />
          <Route path="products/:id/edit" element={<ProductEditPage />} />
          <Route path="products/:id/delete" element={<ProductDeletePage />} />
          <Route path="orders" element={<OrderManagePage />} />
          <Route path="contacts" element={<ContactManagePage />} />
          <Route path="news" element={<NewsManagePage />} />
          <Route path="users" element={<UserManagePage />} />
          <Route path="users/:id/edit" element={<UserEditPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
