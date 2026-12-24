import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

// Storefront Pages (Eagerly loaded or direct)
import Home from '../pages/storefront/Home.jsx';
import Shop from '../pages/storefront/Shop.jsx';
import Categories from '../pages/storefront/Categories.jsx';
import ProductDetail from '../pages/storefront/ProductDetail.jsx';
import Cart from '../pages/storefront/Cart.jsx';
import Checkout from '../pages/storefront/Checkout.jsx';
import OurStory from '../pages/storefront/OurStory.jsx';
import Founder from '../pages/storefront/Founder.jsx';
import Gifting from '../pages/storefront/Gifting.jsx';
import Partner from '../pages/storefront/Partner.jsx';
import Contact from '../pages/storefront/Contact.jsx';
import Policies from '../pages/storefront/Policies.jsx';
import FAQ from '../pages/storefront/FAQ.jsx';
import Login from '../pages/storefront/Login.jsx';
import Register from '../pages/storefront/Register.jsx';
import Account from '../pages/storefront/Account.jsx';
import Orders from '../pages/storefront/Orders.jsx';

import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Toast from '../components/common/Toast.jsx';
import { useCart } from '../context/CartContext.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import AdminRoute from './AdminRoute.jsx';
import Skeleton from '../components/common/Skeleton.jsx';

// Lazy-loaded Admin Portal components
const AdminLayout = lazy(() => import('../components/layout/AdminLayout.jsx'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard.jsx'));
const AdminProducts = lazy(() => import('../pages/admin/AdminProducts.jsx'));
const AdminCategories = lazy(() => import('../pages/admin/AdminCategories.jsx'));
const AdminOrders = lazy(() => import('../pages/admin/AdminOrders.jsx'));
const AdminEnquiries = lazy(() => import('../pages/admin/AdminEnquiries.jsx'));
const AdminSettings = lazy(() => import('../pages/admin/AdminSettings.jsx'));
const AdminSocial = lazy(() => import('../pages/admin/AdminSocial.jsx'));
const AdminHomeSections = lazy(() => import('../pages/admin/AdminHomeSections.jsx'));

// Layout Shell for public storefront pages
const StorefrontLayout = ({ children }) => {
  const { toastMessage } = useCart();
  return (
    <div className="flex flex-col min-h-screen bg-brand-cream text-ink-primary overflow-x-clip">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <Toast message={toastMessage} />
    </div>
  );
};

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Storefront Routes */}
      <Route
        path="/"
        element={
          <StorefrontLayout>
            <Home />
          </StorefrontLayout>
        }
      />
      <Route
        path="/shop"
        element={
          <StorefrontLayout>
            <Shop />
          </StorefrontLayout>
        }
      />
      <Route
        path="/categories"
        element={
          <StorefrontLayout>
            <Categories />
          </StorefrontLayout>
        }
      />
      <Route
        path="/category/:slug"
        element={
          <StorefrontLayout>
            <Shop />
          </StorefrontLayout>
        }
      />
      <Route
        path="/product/:slug"
        element={
          <StorefrontLayout>
            <ProductDetail />
          </StorefrontLayout>
        }
      />
      <Route
        path="/cart"
        element={
          <StorefrontLayout>
            <Cart />
          </StorefrontLayout>
        }
      />
      <Route
        path="/checkout"
        element={
          <StorefrontLayout>
            <Checkout />
          </StorefrontLayout>
        }
      />
      <Route
        path="/our-story"
        element={
          <StorefrontLayout>
            <OurStory />
          </StorefrontLayout>
        }
      />
      <Route
        path="/founder"
        element={
          <StorefrontLayout>
            <Founder />
          </StorefrontLayout>
        }
      />
      <Route
        path="/gifting"
        element={
          <StorefrontLayout>
            <Gifting />
          </StorefrontLayout>
        }
      />
      <Route
        path="/partner"
        element={
          <StorefrontLayout>
            <Partner />
          </StorefrontLayout>
        }
      />
      <Route
        path="/contact"
        element={
          <StorefrontLayout>
            <Contact />
          </StorefrontLayout>
        }
      />
      <Route
        path="/policies/:slug"
        element={
          <StorefrontLayout>
            <Policies />
          </StorefrontLayout>
        }
      />
      <Route
        path="/faq"
        element={
          <StorefrontLayout>
            <FAQ />
          </StorefrontLayout>
        }
      />
      <Route
        path="/login"
        element={
          <StorefrontLayout>
            <Login />
          </StorefrontLayout>
        }
      />
      <Route
        path="/register"
        element={
          <StorefrontLayout>
            <Register />
          </StorefrontLayout>
        }
      />

      {/* Customer Account Routes (Protected) */}
      <Route
        path="/account"
        element={
          <ProtectedRoute>
            <StorefrontLayout>
              <Account />
            </StorefrontLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/account/orders"
        element={
          <ProtectedRoute>
            <StorefrontLayout>
              <Orders />
            </StorefrontLayout>
          </ProtectedRoute>
        }
      />

      {/* Lazy-Loaded Admin Routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                  <div className="text-center space-y-3">
                    <div className="w-10 h-10 border-4 border-brand-forest border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-xs text-gray-500 font-semibold">Loading Admin Console...</p>
                  </div>
                </div>
              }
            >
              <AdminLayout />
            </Suspense>
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="home-sections" element={<AdminHomeSections />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="enquiries" element={<AdminEnquiries />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="social" element={<AdminSocial />} />
      </Route>

      {/* 404 Fallback */}
      <Route
        path="*"
        element={
          <StorefrontLayout>
            <div className="max-w-md mx-auto py-24 text-center px-4">
              <span className="font-serif text-6xl font-bold text-brand-gold">404</span>
              <h2 className="font-serif text-2xl font-bold text-brand-forest mt-2">
                Page Not Found
              </h2>
              <p className="text-xs text-ink-secondary mt-2">
                The harvest page you are looking for has moved or does not exist.
              </p>
              <a
                href="/"
                className="mt-6 inline-block bg-brand-forest text-brand-cream text-xs font-semibold px-6 py-3 rounded-lg"
              >
                Return to Home
              </a>
            </div>
          </StorefrontLayout>
        }
      />
    </Routes>
  );
};

export default AppRoutes;

