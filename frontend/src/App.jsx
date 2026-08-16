import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import LandingPage from './pages/LandingPage';
import CustomerMenu from './pages/CustomerMenu';
import OrderOnline from './pages/OrderOnline';
import About from './pages/About';
import CustomerDashboard from './pages/CustomerDashboard';
import StaffOrders from './pages/StaffOrders';
import AdminMenu from './pages/AdminMenu';
import AdminDashboard from './pages/AdminDashboard';
import Cart from './pages/Cart';

// CSS
import './App.css';

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to default home for their role
    if (user.role === 'ADMIN') return <Navigate to="/admin-dashboard" replace />;
    if (user.role === 'STAFF') return <Navigate to="/orders-board" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
};

const HomeRoute = () => {
  const { user } = useAuth();
  if (user) {
    if (user.role === 'STAFF') return <Navigate to="/orders-board" replace />;
    if (user.role === 'ADMIN') return <Navigate to="/admin-dashboard" replace />;
  }
  return <LandingPage />;
};

const MainLayout = () => {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('royal_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    localStorage.setItem('royal_cart', JSON.stringify(cart));
  }, [cart]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar cartCount={cartCount} />
      
      <main style={{ flex: 1 }}>
        <Routes>
          {/* Public Landing Home Route */}
          <Route path="/" element={<HomeRoute />} />
          
          {/* Public Menu Browsing Route */}
          <Route path="/menu" element={<CustomerMenu />} />

          {/* Public About Story Route */}
          <Route path="/about" element={<About />} />

          {/* Public Order Online Catalog Route */}
          <Route path="/order-online" element={
            <OrderOnline 
              cart={cart} 
              setCart={setCart} 
            />
          } />

          {/* Standalone Cart page */}
          <Route path="/cart" element={
            <Cart 
              cart={cart} 
              setCart={setCart} 
            />
          } />
          
          {/* Protected Customer Routes */}
          <Route path="/orders" element={
            <ProtectedRoute allowedRoles={['CUSTOMER']}>
              <CustomerDashboard />
            </ProtectedRoute>
          } />

          {/* Kitchen Staff / Admin Orders Routes */}
          <Route path="/orders-board" element={
            <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
              <StaffOrders />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin-dashboard" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          <Route path="/menu-management" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminMenu />
            </ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Authentication Pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Layout Wrapped Routes */}
          <Route path="/*" element={<MainLayout />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
