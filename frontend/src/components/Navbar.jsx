import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, LogOut, ChefHat, BarChart2, ClipboardList, Settings, User, Menu, X } from 'lucide-react';

const Navbar = ({ cartCount, onCartClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const handleScrollTo = (e, targetId) => {
    if (location.pathname !== '/') {
      // If we are not on the homepage, navigate there first
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 300);
    } else {
      e.preventDefault();
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header style={styles.headerWrapper}>
      {/* 1. Top Black Bar (Exactly 50px tall) */}
      <div style={styles.topBlackBar} className="navbar-top-black-bar">
        <div className="flex align-center justify-between" style={styles.topBarContainer}>
          <div style={styles.topBarLeft}>
            <Link to="/order-online" style={styles.topBarLink} className="navbar-top-link">ORDER ONLINE NOW</Link>
          </div>
          
          <div style={styles.topBarRight} className="flex align-center gap-3">
            {user ? (
              <div className="flex align-center gap-2" style={{ color: '#fff' }}>
                <div style={styles.userCircle}>
                  <User size={12} />
                </div>
                <span style={styles.topUsername}>{user.username}</span>
                <span style={styles.topRoleBadge}>
                  {user.role}
                </span>
                <button onClick={handleLogout} style={styles.topLogoutBtn} className="flex align-center gap-1 navbar-logout-btn">
                  <LogOut size={12} /> Logout
                </button>
              </div>
            ) : (
              <div className="flex align-center gap-2">
                <Link to="/login" style={styles.topBarLink} className="navbar-top-link">LOG IN</Link>
                <span style={{ color: '#555', fontSize: '0.75rem' }}>|</span>
                <Link to="/register" style={styles.topBarLink} className="navbar-top-link">CREATE ACCOUNT</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Main White Navigation Bar (Exactly 110px tall) */}
      <div style={styles.mainWhiteBar} className="navbar-main-white-bar">
        <div className="flex align-center justify-between navbar-main-bar-container" style={styles.mainBarContainer}>

          {/* Logo (Left, 30px bold font) */}
          <Link to="/" style={styles.logoContainer}>
            <div style={styles.logoIconBg}>
              <ChefHat size={20} style={{ color: '#000' }} />
            </div>
            <div className="flex flex-col">
              <span style={styles.logoTextMain}>ROYALSUITE</span>
              <span style={styles.logoTextSub}>EST. 2026</span>
            </div>
          </Link>

          {/* Navigation Links (Center, spaced at exactly 70px) */}
          <div className="flex align-center navbar-desktop-links" style={styles.navMenuCenter}>
            <Link to="/about" style={location.pathname === '/about' ? styles.activeNavLink : styles.navLink} className={location.pathname === '/about' ? '' : 'navbar-nav-link'}>About</Link>
            <Link to="/menu" style={location.pathname === '/menu' ? styles.activeNavLink : styles.navLink} className={location.pathname === '/menu' ? '' : 'navbar-nav-link'}>Menu</Link>

            {user && user.role === 'CUSTOMER' && (
              <Link to="/orders" style={location.pathname === '/orders' ? styles.activeNavLink : styles.navLink} className={location.pathname === '/orders' ? '' : 'navbar-nav-link'}>My Orders</Link>
            )}

            {user && user.role === 'STAFF' && (
              <Link to="/orders-board" style={location.pathname === '/orders-board' ? styles.activeNavLink : styles.navLink} className={location.pathname === '/orders-board' ? '' : 'navbar-nav-link'}>Process Orders</Link>
            )}

            {user && user.role === 'ADMIN' && (
              <>
                <Link to="/admin-dashboard" style={location.pathname === '/admin-dashboard' ? styles.activeNavLink : styles.navLink} className={location.pathname === '/admin-dashboard' ? '' : 'navbar-nav-link'}>Analytics</Link>
                <Link to="/orders-board" style={location.pathname === '/orders-board' ? styles.activeNavLink : styles.navLink} className={location.pathname === '/orders-board' ? '' : 'navbar-nav-link'}>Orders Board</Link>
                <Link to="/menu-management" style={location.pathname === '/menu-management' ? styles.activeNavLink : styles.navLink} className={location.pathname === '/menu-management' ? '' : 'navbar-nav-link'}>Menu Editor</Link>
              </>
            )}
          </div>

          {/* Action CTAs & Cart (Right, spaced at exactly 20px) */}
          <div className="flex align-center" style={styles.actionsRight}>
            {(!user || user.role === 'CUSTOMER') && (
              <>
                <Link to="/order-online" style={styles.primaryCtaBtn} className="navbar-order-cta navbar-cta-btn">Order Online</Link>

                {/* Cart Icon Button */}
                <button onClick={() => navigate('/cart')} style={styles.cartButton} className="navbar-cart-btn">
                  <ShoppingBag size={24} />
                  {cartCount > 0 && (
                    <span style={styles.cartBadge}>{cartCount}</span>
                  )}
                </button>
              </>
            )}

            {/* Hamburger Toggle (mobile only) */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="navbar-hamburger-btn icon-btn"
              aria-label="Open menu"
              style={{ background: 'none', border: 'none', color: '#000000', cursor: 'pointer', padding: '0.4rem' }}
            >
              <Menu size={26} />
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Slide-Out Menu */}
      {mobileMenuOpen && (
        <>
          <div className="navbar-mobile-overlay" onClick={() => setMobileMenuOpen(false)} />
          <div className="navbar-mobile-drawer">
            <div className="flex align-center justify-between" style={{ marginBottom: '1.5rem' }}>
              <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1a1a1a' }}>Menu</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="icon-btn"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1a1a1a', padding: '0.4rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex flex-col">
              <Link to="/about" className="navbar-drawer-link" onClick={() => setMobileMenuOpen(false)}>About</Link>
              <Link to="/menu" className="navbar-drawer-link" onClick={() => setMobileMenuOpen(false)}>Menu</Link>

              {user && user.role === 'CUSTOMER' && (
                <Link to="/orders" className="navbar-drawer-link" onClick={() => setMobileMenuOpen(false)}>My Orders</Link>
              )}

              {user && user.role === 'STAFF' && (
                <Link to="/orders-board" className="navbar-drawer-link" onClick={() => setMobileMenuOpen(false)}>Process Orders</Link>
              )}

              {user && user.role === 'ADMIN' && (
                <>
                  <Link to="/admin-dashboard" className="navbar-drawer-link" onClick={() => setMobileMenuOpen(false)}>Analytics</Link>
                  <Link to="/orders-board" className="navbar-drawer-link" onClick={() => setMobileMenuOpen(false)}>Orders Board</Link>
                  <Link to="/menu-management" className="navbar-drawer-link" onClick={() => setMobileMenuOpen(false)}>Menu Editor</Link>
                </>
              )}

              {(!user || user.role === 'CUSTOMER') && (
                <Link to="/order-online" className="navbar-drawer-cta" onClick={() => setMobileMenuOpen(false)}>Order Online</Link>
              )}
            </div>

            <div className="navbar-drawer-divider" />

            {user ? (
              <div className="flex flex-col" style={{ gap: '0.85rem' }}>
                <div className="flex align-center gap-2">
                  <div style={{ ...styles.userCircle, backgroundColor: '#f1f5f9', color: '#1a1a1a' }}>
                    <User size={12} />
                  </div>
                  <span style={{ color: '#1a1a1a', fontWeight: 600, fontSize: '0.9rem' }}>{user.username}</span>
                  <span style={styles.topRoleBadge}>{user.role}</span>
                </div>
                <button onClick={handleLogout} className="navbar-drawer-logout">
                  <LogOut size={14} /> Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col" style={{ gap: '0.5rem' }}>
                <Link to="/login" className="navbar-drawer-link" onClick={() => setMobileMenuOpen(false)}>Log In</Link>
                <Link to="/register" className="navbar-drawer-link" onClick={() => setMobileMenuOpen(false)}>Create Account</Link>
              </div>
            )}
          </div>
        </>
      )}
    </header>
  );
};

const styles = {
  headerWrapper: {
    width: '100%',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
  },
  topBlackBar: {
    height: '50px',
    backgroundColor: '#000000',
    borderBottom: '1px solid #1a1a1a',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  },
  topBarContainer: {
    width: '100%',
    padding: '0 45px',
  },
  topBarLeft: {
    display: 'flex',
    alignItems: 'center',
  },
  topBarLink: {
    color: '#ffffff',
    fontSize: '0.85rem',
    fontWeight: 400,
    letterSpacing: '0.05em',
    textDecoration: 'none',
    transition: 'color 0.2s ease',
  },
  topBarRight: {
    display: 'flex',
    alignItems: 'center',
  },
  userCircle: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: '#222',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ccc',
  },
  topUsername: {
    fontSize: '0.8rem',
    fontWeight: 600,
  },
  topRoleBadge: {
    fontSize: '0.65rem',
    backgroundColor: '#E53238',
    color: '#ffffff',
    padding: '0.1rem 0.4rem',
    borderRadius: '4px',
    fontWeight: 800,
    textTransform: 'uppercase',
  },
  topLogoutBtn: {
    background: 'none',
    border: 'none',
    color: '#999',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
    padding: '0.2rem 0.4rem',
    marginLeft: '0.25rem',
    transition: 'color 0.2s ease',
  },
  mainWhiteBar: {
    height: '110px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  },
  mainBarContainer: {
    width: '100%',
    padding: '0 35px',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    textDecoration: 'none',
  },
  logoIconBg: {
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    backgroundColor: '#f1f5f9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid #e2e8f0',
  },
  logoTextMain: {
    fontSize: '1.65rem',
    fontWeight: 800,
    color: '#000000',
    letterSpacing: '1px',
    lineHeight: 1.1,
  },
  logoTextSub: {
    fontSize: '0.6rem',
    color: '#64748b',
    fontWeight: 700,
    letterSpacing: '0.1em',
  },
  navMenuCenter: {
    display: 'flex',
    alignItems: 'center',
    gap: '70px', // Exact Spacing Between Navigation Items
  },
  navLink: {
    color: '#1e293b',
    fontWeight: 400,
    fontSize: '1.05rem',
    textDecoration: 'none',
    padding: '0.5rem 0.25rem',
    transition: 'color 0.2s ease',
  },
  activeNavLink: {
    color: '#E53238',
    fontWeight: 700,
    fontSize: '1.05rem',
    textDecoration: 'none',
    padding: '0.5rem 0.25rem',
    borderBottom: '2px solid #E53238',
  },
  actionsRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px', // Exact Action Buttons Spacing
  },
  primaryCtaBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E53238',
    border: 'none',
    borderRadius: '25px',
    color: '#ffffff',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 700,
    padding: '0.6rem 1.35rem',
    textDecoration: 'none',
    height: '44px',
    transition: 'background-color 0.2s ease',
    boxShadow: '0 4px 10px rgba(229, 50, 56, 0.2)',
  },
  cartButton: {
    background: 'none',
    border: 'none',
    color: '#000000',
    cursor: 'pointer',
    position: 'relative',
    padding: '0.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'color 0.2s ease',
  },
  cartBadge: {
    position: 'absolute',
    top: '-2px',
    right: '-2px',
    backgroundColor: '#E53238',
    color: '#ffffff',
    fontSize: '0.75rem',
    fontWeight: 700,
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1.5px solid #ffffff',
  }
};

export default Navbar;
