import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Plus, AlertCircle, Loader2 } from 'lucide-react';
import { API_BASE_URL } from '../config';

const OrderOnline = ({ cart, setCart }) => {
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // Selected category state (holds ID of category)
  const [selectedCategoryId, setSelectedCategoryId] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenuData();
  }, []);

  const fetchMenuData = async () => {
    try {
      const menuRes = await fetch(`${API_BASE_URL}/api/menu`);
      const menuData = await menuRes.json();
      setMenuItems(menuData);

      const catRes = await fetch(`${API_BASE_URL}/api/menu/categories`);
      const catData = await catRes.json();
      setCategories(catData);
      if (catData.length > 0) {
        setSelectedCategoryId(catData[0].id); // Default to first category (Rice Dishes)
      }
    } catch (err) {
      setError('Failed to fetch menu items. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item) => {
    const existing = cart.find(c => c.menuItem.id === item.id);
    if (existing) {
      setCart(cart.map(c => c.menuItem.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { menuItem: item, quantity: 1 }]);
    }
  };

  const updateQuantity = (itemId, delta) => {
    const updated = cart.map(c => {
      if (c.menuItem.id === itemId) {
        const newQty = c.quantity + delta;
        return newQty > 0 ? { ...c, quantity: newQty } : null;
      }
      return c;
    }).filter(Boolean);
    setCart(updated);
  };

  const getItemQuantity = (itemId) => {
    const found = cart.find(c => c.menuItem.id === itemId);
    return found ? found.quantity : 0;
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  };

  // Filter items by category tab and search query
  const filteredItems = menuItems.filter(item => {
    const matchesCategory = item.category?.id === selectedCategoryId;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div style={styles.pageBackground} className="page-fade-in">
      <div style={styles.catalogContainer}>
        
        {/* Top of Page Title */}
        <h1 style={styles.pageTitle}>Order Online</h1>

        {/* Status Area */}
        <div style={styles.statusSection}>
          <div style={styles.statusBox}>
            <span style={styles.statusDot}></span>
            <span>Accepting Orders (Online Service)</span>
          </div>
        </div>

        {/* Main Menu Section Header */}
        <div style={styles.menuHeaderRow}>
          <h2 style={styles.menuHeading}>Our Way, Our Menu</h2>
          <p style={styles.menuSubtitle}>Small menu, endless flavours</p>
        </div>

        {/* Search & Category Navigation */}
        <div style={styles.navigationPanel}>
          <div style={styles.categoryNav}>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                style={selectedCategoryId === cat.id ? styles.activeCategoryTab : styles.categoryTab}
                className={selectedCategoryId === cat.id ? '' : 'category-tab'}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div style={styles.searchBox}>
            <Search size={16} style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search catalog..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
              className="search-input"
            />
          </div>
        </div>

        {error && (
          <div className="alert-danger">{error}</div>
        )}

        {/* Menu Items Card Grid (4 columns) */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '5rem 1rem' }}>
            <Loader2 className="spin-anim" size={28} style={{ color: 'hsl(var(--accent-gold))', marginBottom: '0.75rem' }} />
            <p style={{ color: 'hsl(var(--text-secondary))' }}>Loading menu...</p>
          </div>
        ) : (
        <div style={styles.menuCardGrid}>
          {filteredItems.length > 0 ? (
            filteredItems.map((item, idx) => (
              <div
                key={item.id}
                style={styles.productCard}
                className="product-card-hover"
              >
                {/* Image Section */}
                <div style={{ 
                  ...styles.cardImageArea, 
                  backgroundImage: `url(${item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'})` 
                }}>
                  {idx % 3 === 0 && item.isAvailable && (
                    <div style={styles.featuredBadge}>Featured</div>
                  )}
                  {!item.isAvailable && (
                    <div style={styles.soldOutBadge}>Sold Out</div>
                  )}
                </div>

                {/* Info Section */}
                <div style={styles.cardInfoArea}>
                  <h3 style={styles.productTitle}>{item.name}</h3>
                  <div className="flex justify-between align-center" style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
                    <span style={styles.productPrice}>GH₵{item.price.toFixed(2)}</span>
                    
                    {/* Add / Stepper controls */}
                    {item.isAvailable && (
                      <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center' }}>
                        {getItemQuantity(item.id) > 0 ? (
                          <div style={styles.stepperContainer}>
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              style={styles.stepperBtn}
                              className="stepper-btn"
                              title="Decrease quantity"
                            >
                              -
                            </button>
                            <span style={styles.stepperQty}>{getItemQuantity(item.id)}</span>
                            <button
                              onClick={() => addToCart(item)}
                              style={styles.stepperBtn}
                              className="stepper-btn"
                              title="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(item)}
                            style={styles.plusBtn}
                            className="plus-btn"
                            title="Add to cart"
                          >
                            +
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div style={styles.emptyGridState}>
              <Search size={36} style={{ color: 'hsl(var(--text-muted))', marginBottom: '0.75rem' }} />
              <p>No catalog products match your selection.</p>
            </div>
          )}
        </div>
        )}

      </div>

      {/* Floating Bottom View Cart Bar (shows if items > 0) */}
      {cartCount > 0 && (
        <button className="floating-cart-bar" onClick={() => navigate('/cart')}>
          <span className="flex align-center gap-2">
            <ShoppingBag size={18} /> View Basket
          </span>
          <div className="flex align-center gap-2">
            <span>GH₵{getCartTotal().toFixed(2)}</span>
            <div className="floating-cart-badge">{cartCount}</div>
          </div>
        </button>
      )}
    </div>
  );
};

const styles = {
  pageBackground: {
    backgroundColor: 'hsl(var(--bg-primary))',
    minHeight: '100vh',
    paddingBottom: '100px',
  },
  catalogContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem 1.5rem',
  },
  pageTitle: {
    fontSize: '2.5rem',
    fontWeight: 800,
    color: '#FFFFFF',
    marginBottom: '0.5rem',
  },
  statusSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2.5rem',
    borderBottom: '1px solid hsl(var(--border-color))',
    paddingBottom: '1.25rem',
  },
  statusBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'hsl(var(--text-secondary))',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: 'hsl(var(--color-success))',
    display: 'inline-block',
  },
  menuHeaderRow: {
    marginBottom: '1.5rem',
  },
  menuHeading: {
    fontSize: '1.75rem',
    fontWeight: 800,
    color: '#FFFFFF',
    marginBottom: '0.25rem',
  },
  menuSubtitle: {
    fontSize: '0.9rem',
    color: 'hsl(var(--text-secondary))',
  },
  navigationPanel: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1.5rem',
    flexWrap: 'wrap',
    marginBottom: '2rem',
  },
  categoryNav: {
    display: 'flex',
    gap: '0.5rem',
    overflowX: 'auto',
    paddingBottom: '0.5rem',
  },
  categoryTab: {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'hsl(var(--text-secondary))',
    padding: '0.5rem 1rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    borderRadius: 'var(--radius-md)',
    transition: 'var(--transition-smooth)',
  },
  activeCategoryTab: {
    backgroundColor: 'hsl(var(--accent-gold) / 0.1)',
    border: 'none',
    color: 'hsl(var(--accent-gold))',
    padding: '0.5rem 1rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    borderRadius: 'var(--radius-md)',
  },
  searchBox: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    maxWidth: '300px',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    color: 'hsl(var(--text-muted))',
  },
  searchInput: {
    backgroundColor: 'hsl(var(--bg-secondary))',
    border: '1px solid hsl(var(--border-color))',
    borderRadius: 'var(--radius-md)',
    color: '#FFFFFF',
    fontSize: '0.85rem',
    height: '38px',
    padding: '0 12px 0 36px',
    width: '100%',
    outline: 'none',
    transition: 'var(--transition-smooth)',
  },
  menuCardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '1.5rem',
  },
  productCard: {
    backgroundColor: 'hsl(var(--bg-secondary))',
    border: '1px solid hsl(var(--border-color))',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    cursor: 'default',
    display: 'flex',
    flexDirection: 'column',
    transition: 'var(--transition-smooth)',
  },
  cardImageArea: {
    height: '180px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
  },
  featuredBadge: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    backgroundColor: '#000000',
    color: 'hsl(var(--accent-gold))',
    fontSize: '0.7rem',
    fontWeight: 800,
    textTransform: 'uppercase',
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
  },
  soldOutBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    color: 'white',
    fontSize: '1rem',
    fontWeight: 800,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfoArea: {
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    textAlign: 'left',
  },
  productTitle: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#FFFFFF',
    margin: 0,
  },
  productPrice: {
    fontSize: '1.1rem',
    fontWeight: 800,
    color: 'hsl(var(--accent-gold))',
  },
  emptyGridState: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '5rem 2rem',
    color: '#64748b',
  },
  plusBtn: {
    backgroundColor: 'hsl(var(--accent-gold))',
    color: 'hsl(var(--bg-primary))',
    border: 'none',
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  stepperContainer: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'hsl(var(--bg-tertiary))',
    border: '1px solid hsl(var(--border-color) / 0.5)',
    borderRadius: '15px',
    padding: '2px 4px',
  },
  stepperBtn: {
    background: 'none',
    border: 'none',
    color: 'white',
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  stepperQty: {
    color: 'white',
    fontSize: '0.85rem',
    fontWeight: 700,
    padding: '0 8px',
    minWidth: '18px',
    textAlign: 'center',
  },
};

export default OrderOnline;
