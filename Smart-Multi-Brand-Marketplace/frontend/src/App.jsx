import React, { useEffect } from "react";
import {
  Routes,
  Route,
  Outlet,
  useLocation,
  useParams,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ToastContainer from "./components/Toast";
import { CustomerRoute, BrandRoute } from "./components/ProtectedRoute";
import BrandLayout from "./components/BrandLayout";

import AboutUsPage from "./pages/AboutUsPage";
import DepartmentPage from "./pages/DepartmentPage";
import CategoryPage from "./pages/CategoryPage";
import ProductListPage from "./pages/ProductListPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import OrderDetailPage from "./pages/OrderDetailPage";
import SavedPage from "./pages/SavedPage";
import ProfilePage from "./pages/ProfilePage";
import StyleStudioPage from "./pages/StyleStudioPage";
import { SignInPage, SignUpPage } from "./pages/AuthPages";
import NotFoundPage from "./pages/NotFoundPage";

import BrandDashboardPage from "./pages/brand/BrandDashboardPage";
import BrandProductsPage from "./pages/brand/BrandProductsPage";
import BrandProductEditPage from "./pages/brand/BrandProductEditPage";
import BrandOrdersPage from "./pages/brand/BrandOrdersPage";
import BrandOrderDetailPage from "./pages/brand/BrandOrderDetailPage";
import BrandCouponsPage from "./pages/brand/BrandCouponsPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

function CustomerLayout() {
  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-[70vh]">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function GenderGuard({ children }) {
  const { gender } = useParams();
  return gender === "women" || gender === "men" ? children : <NotFoundPage />;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Brand partner portal */}
        <Route
          path="/brand"
          element={
            <BrandRoute>
              <BrandLayout />
            </BrandRoute>
          }
        >
          <Route index element={<BrandDashboardPage />} />
          <Route path="dashboard" element={<BrandDashboardPage />} />
          <Route path="products" element={<BrandProductsPage />} />
          <Route path="products/:id" element={<BrandProductEditPage />} />
          <Route path="orders" element={<BrandOrdersPage />} />
          <Route path="orders/:orderId" element={<BrandOrderDetailPage />} />
          <Route path="coupons" element={<BrandCouponsPage />} />
        </Route>

        {/* Storefront */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<AboutUsPage />} />
          <Route path="/women" element={<DepartmentPage gender="women" />} />
          <Route path="/men" element={<DepartmentPage gender="men" />} />
          <Route
            path="/:gender/:categorySlug"
            element={
              <GenderGuard>
                <CategoryPage />
              </GenderGuard>
            }
          />
          <Route
            path="/:gender/:categorySlug/:subSlug"
            element={
              <GenderGuard>
                <CategoryPage />
              </GenderGuard>
            }
          />

          <Route path="/products" element={<ProductListPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/style-studio" element={<StyleStudioPage />} />

          <Route
            path="/cart"
            element={
              <CustomerRoute>
                <CartPage />
              </CustomerRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <CustomerRoute>
                <CheckoutPage />
              </CustomerRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <CustomerRoute>
                <OrdersPage />
              </CustomerRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <CustomerRoute>
                <OrderDetailPage />
              </CustomerRoute>
            }
          />
          <Route
            path="/saved"
            element={
              <CustomerRoute>
                <SavedPage />
              </CustomerRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <CustomerRoute>
                <ProfilePage />
              </CustomerRoute>
            }
          />

          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <ToastContainer />
    </>
  );
}
