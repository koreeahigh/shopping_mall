import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from '@/components/layout/Header';
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import ProductListPage from '@/pages/ProductListPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import AdminPage from '@/pages/admin/AdminPage';
import ProductRegisterPage from '@/pages/admin/ProductRegisterPage';
import CartPage from '@/pages/CartPage';
import OrderPage from '@/pages/OrderPage';
import OrderCompletePage from '@/pages/OrderCompletePage';
import OrderFailPage from '@/pages/OrderFailPage';
import OrderListPage from '@/pages/OrderListPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Header 없는 페이지 */}
        <Route path="/register" element={<RegisterPage />} />

        {/* Header 있는 페이지 */}
        <Route
          path="*"
          element={
            <>
              <Header />
              <main>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/products" element={<ProductListPage />} />
                  <Route path="/products/:id" element={<ProductDetailPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/admin/products/new" element={<ProductRegisterPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/orders" element={<OrderListPage />} />
                  <Route path="/order" element={<OrderPage />} />
                  <Route path="/order/complete" element={<OrderCompletePage />} />
                  <Route path="/order/fail" element={<OrderFailPage />} />
                </Routes>
              </main>
            </>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
