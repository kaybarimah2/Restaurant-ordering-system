import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { 
  ShoppingBag, Plus, Minus, Trash2, MapPin, Truck, AlertCircle, 
  CheckCircle, ArrowLeft, ShieldCheck, MapPinned, CreditCard
} from 'lucide-react';

const Cart = ({ cart, setCart }) => {
  const { user, login, register, authenticatedFetch } = useAuth();
  const navigate = useNavigate();

  // Navigation and error/success states
  const [error, setError] = useState('');
  const [successOrder, setSuccessOrder] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Fulfillment selector (PICKUP, DELIVERY, DINE_IN)
  const [fulfillmentOption, setFulfillmentOption] = useState('PICKUP');
  const [tableNumber, setTableNumber] = useState('');
  const [apartmentUnit, setApartmentUnit] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('Meet at my door');

  // Leaflet map coordinates & address
  const [mapAddress, setMapAddress] = useState('');
  const [coordinates, setCoordinates] = useState({ lat: 5.6037, lng: -0.1870 }); // Default Accra coordinates
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  // Search location
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);

  // Promo code states
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoError, setPromoError] = useState('');

  // Rider Tip states
  const [tipOption, setTipOption] = useState(0); // Preset tip
  const [customTip, setCustomTip] = useState('');

  // Simulated Payment Method
  const [paymentMethod, setPaymentMethod] = useState('MTN Mobile Money');

  // Swipe confirm gesture states
  const [swipeProgress, setSwipeProgress] = useState(0);
  const [swipeComplete, setSwipeComplete] = useState(false);
  const swipeTrackRef = useRef(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const swipeProgressRef = useRef(0);

  // Dynamic track measurement and progressive color interpolation
  const [maxDrag, setMaxDrag] = useState(320);

  useEffect(() => {
    const updateMaxDrag = () => {
      const track = swipeTrackRef.current;
      if (track) {
        const trackRect = track.getBoundingClientRect();
        setMaxDrag(Math.max(100, trackRect.width - 58)); // 48px handle width + 10px track margins
      }
    };

    updateMaxDrag();
    const timer = setTimeout(updateMaxDrag, 250);
    window.addEventListener('resize', updateMaxDrag);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateMaxDrag);
    };
  }, [cart, fulfillmentOption]);

  useEffect(() => {
    if (user && showAuthModal) {
      setShowAuthModal(false);
      handleFinalCheckout();
    }
  }, [user]);

  const getProgressColor = () => {
    // Interpolate from brand red rgb(229, 50, 56) to success green rgb(34, 197, 94)
    const startR = 229, startG = 50, startB = 56;
    const endR = 34, endG = 197, endB = 94;

    const r = Math.round(startR + (endR - startR) * (swipeProgress / 100));
    const g = Math.round(startG + (endG - startG) * (swipeProgress / 100));
    const b = Math.round(startB + (endB - startB) * (swipeProgress / 100));

    return `rgb(${r}, ${g}, ${b})`;
  };

  // Guest Registration / Sign-in modal
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState('LOGIN'); // LOGIN or REGISTER
  const [authUsername, setAuthUsername] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Cart quantity controls
  const updateCartQty = (itemId, delta) => {
    const updated = cart.map(c => {
      if (c.menuItem.id === itemId) {
        const newQty = c.quantity + delta;
        return newQty > 0 ? { ...c, quantity: newQty } : null;
      }
      return c;
    }).filter(Boolean);
    setCart(updated);
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(c => c.menuItem.id !== itemId));
  };

  // Pricing calculations
  const getItemTotal = () => {
    return cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  };

  const getDiscount = () => {
    if (appliedPromo === 'ROYAL10') {
      return getItemTotal() * 0.10;
    }
    return 0;
  };

  const getServiceFee = () => {
    return getItemTotal() > 0 ? 5.00 : 0.00;
  };

  const getDeliveryFee = () => {
    return fulfillmentOption === 'DELIVERY' ? 15.00 : 0.00;
  };

  const getDeliveryDiscount = () => {
    if (appliedPromo === 'FREEDELIVERY' && fulfillmentOption === 'DELIVERY') {
      return 15.00;
    }
    return 0.00;
  };

  const getTip = () => {
    if (fulfillmentOption !== 'DELIVERY') return 0;
    if (tipOption === -1) {
      const parsed = parseFloat(customTip);
      return isNaN(parsed) || parsed < 0 ? 0 : parsed;
    }
    return tipOption;
  };

  const getGrandTotal = () => {
    const itemTotal = getItemTotal();
    const discount = getDiscount();
    const serviceFee = getServiceFee();
    const deliveryFee = getDeliveryFee();
    const deliveryDiscount = getDeliveryDiscount();
    const tip = getTip();

    return Math.max(0, itemTotal - discount + serviceFee + deliveryFee - deliveryDiscount + tip);
  };

  // Dynamic Leaflet Map setup & geocoding
  useEffect(() => {
    if (fulfillmentOption !== 'DELIVERY') return;

    let mapInstance = null;
    let markerInstance = null;

    const setupMap = () => {
      const L = window.L;
      if (!L) return;

      const container = document.getElementById('delivery-map');
      if (!container) return;

      // Clear any pre-existing instance to prevent double-initialization errors
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      // Initialize map object pointing tocoordinates
      mapInstance = L.map('delivery-map').setView([coordinates.lat, coordinates.lng], 14);
      mapRef.current = mapInstance;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(mapInstance);

      // Add a draggable marker
      markerInstance = L.marker([coordinates.lat, coordinates.lng], { draggable: true }).addTo(mapInstance);
      markerRef.current = markerInstance;

      // Drag event
      markerInstance.on('dragend', () => {
        const latLng = markerInstance.getLatLng();
        const coords = { lat: latLng.lat, lng: latLng.lng };
        setCoordinates(coords);
        reverseGeocode(coords.lat, coords.lng);
      });

      // Map Click event
      mapInstance.on('click', (e) => {
        markerInstance.setLatLng(e.latlng);
        const coords = { lat: e.latlng.lat, lng: e.latlng.lng };
        setCoordinates(coords);
        reverseGeocode(coords.lat, coords.lng);
      });

      reverseGeocode(coordinates.lat, coordinates.lng);

      // Force size update to fix initial loading tile cuts
      setTimeout(() => {
        mapInstance.invalidateSize();
      }, 250);
    };

    // Load Leaflet resources dynamically if missing
    if (!window.L) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
      link.crossOrigin = '';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
      script.crossOrigin = '';
      script.onload = () => {
        setTimeout(setupMap, 100);
      };
      document.body.appendChild(script);
    } else {
      setTimeout(setupMap, 100);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [fulfillmentOption]);

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
      if (res.ok) {
        const data = await res.json();
        setMapAddress(data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      } else {
        setMapAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      }
    } catch (err) {
      setMapAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    }
  };

  const handleGeolocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const coords = { lat: latitude, lng: longitude };
          setCoordinates(coords);
          if (mapRef.current && markerRef.current) {
            mapRef.current.setView([latitude, longitude], 15);
            markerRef.current.setLatLng([latitude, longitude]);
            setTimeout(() => mapRef.current.invalidateSize(), 100);
          }
          reverseGeocode(latitude, longitude);
        },
        () => {
          alert("Unable to retrieve GPS location. Please drop a pin manually on the map.");
        }
      );
    } else {
      alert("Your browser does not support GPS location services.");
    }
  };

  const handleAddressSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearchLoading(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery.trim())}&limit=1`);
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          const coords = { lat, lng: lon };
          setCoordinates(coords);
          setMapAddress(data[0].display_name);
          if (mapRef.current && markerRef.current) {
            mapRef.current.setView([lat, lon], 15);
            markerRef.current.setLatLng([lat, lon]);
            setTimeout(() => mapRef.current.invalidateSize(), 100);
          }
        } else {
          alert("Location coordinates not found. Please try a different query.");
        }
      }
    } catch (err) {
      alert("Geocoding service error. Please pin manually.");
    } finally {
      setSearchLoading(false);
    }
  };

  const applyPromo = () => {
    setPromoError('');
    const code = promoInput.trim().toUpperCase();
    if (code === 'ROYAL10') {
      setAppliedPromo('ROYAL10');
      setPromoError('');
    } else if (code === 'FREEDELIVERY') {
      setAppliedPromo('FREEDELIVERY');
      setPromoError('');
    } else {
      setPromoError('Coupon code is invalid.');
      setAppliedPromo('');
    }
  };

  // Swipe Confirm Order gestures
  const handleMouseDown = (e) => {
    if (swipeComplete || checkoutLoading) return;
    isDragging.current = true;
    startX.current = e.clientX;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    const track = swipeTrackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    const handleWidth = 48;
    const maxDragDistance = trackRect.width - handleWidth - 10;
    const deltaX = e.clientX - startX.current;
    const progress = Math.max(0, Math.min(100, (deltaX / maxDragDistance) * 100));
    swipeProgressRef.current = progress;
    setSwipeProgress(progress);
  };

  const handleMouseUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);

    if (swipeProgressRef.current >= 90) {
      swipeProgressRef.current = 100;
      setSwipeProgress(100);
      setSwipeComplete(true);
      triggerOrderSubmission();
    } else {
      swipeProgressRef.current = 0;
      setSwipeProgress(0);
    }
  };

  // Touch triggers
  const handleTouchStart = (e) => {
    if (swipeComplete || checkoutLoading) return;
    isDragging.current = true;
    startX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    if (!isDragging.current) return;
    const track = swipeTrackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    const handleWidth = 48;
    const maxDragDistance = trackRect.width - handleWidth - 10;
    const deltaX = e.touches[0].clientX - startX.current;
    const progress = Math.max(0, Math.min(100, (deltaX / maxDragDistance) * 100));
    swipeProgressRef.current = progress;
    setSwipeProgress(progress);
  };

  const handleTouchEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    if (swipeProgressRef.current >= 90) {
      swipeProgressRef.current = 100;
      setSwipeProgress(100);
      setSwipeComplete(true);
      triggerOrderSubmission();
    } else {
      swipeProgressRef.current = 0;
      setSwipeProgress(0);
    }
  };

  const triggerOrderSubmission = () => {
    setError('');

    if (cart.length === 0) {
      setError('Your shopping basket is empty.');
      resetSwipe();
      return;
    }

    if (fulfillmentOption === 'DELIVERY' && !mapAddress.trim()) {
      setError('Please choose your delivery location address coordinates on the map.');
      resetSwipe();
      return;
    }

    if (fulfillmentOption === 'DINE_IN' && !tableNumber.trim()) {
      setError('Please provide a dine-in table number.');
      resetSwipe();
      return;
    }

    if (!user) {
      setAuthError('Sign in or register an account to complete checkout.');
      setShowAuthModal(true);
      resetSwipe();
      return;
    }

    handleFinalCheckout();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerOrderSubmission();
    }
  };

  const resetSwipe = () => {
    swipeProgressRef.current = 0;
    setSwipeProgress(0);
    setSwipeComplete(false);
  };

  const handleFinalCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const orderPayload = {
        orderType: fulfillmentOption,
        deliveryAddress: fulfillmentOption === 'DELIVERY' ? mapAddress : null,
        latitude: fulfillmentOption === 'DELIVERY' ? coordinates.lat : null,
        longitude: fulfillmentOption === 'DELIVERY' ? coordinates.lng : null,
        apartmentUnit: fulfillmentOption === 'DELIVERY' ? apartmentUnit : null,
        deliveryInstructions: fulfillmentOption === 'DELIVERY' ? deliveryInstructions : null,
        tableNumber: fulfillmentOption === 'DINE_IN' ? tableNumber : null,
        promoCode: appliedPromo || null,
        tipAmount: fulfillmentOption === 'DELIVERY' ? getTip() : 0.00,
        items: cart.map(c => ({
          menuItemId: c.menuItem.id,
          quantity: c.quantity
        }))
      };

      const res = await authenticatedFetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        body: JSON.stringify(orderPayload)
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Checkout failed.');
      }

      const orderData = await res.json();
      setSuccessOrder(orderData);
      setCart([]);
    } catch (err) {
      setError(err.message || 'Error occurred during checkout.');
      resetSwipe();
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleAuthModalSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (authTab === 'LOGIN') {
      if (!authUsername.trim() || !authPassword.trim()) {
        setAuthError('Please fill in username and password.');
        return;
      }
      try {
        await login(authUsername, authPassword);
        setAuthUsername('');
        setAuthPassword('');
      } catch (err) {
        setAuthError(err.message || 'Login credentials invalid.');
      }
    } else {
      if (!authUsername.trim() || !authEmail.trim() || !authPassword.trim() || !authConfirmPassword.trim()) {
        setAuthError('All registration fields are required.');
        return;
      }
      if (authPassword !== authConfirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
      try {
        await register(authUsername, authEmail, authPassword, 'CUSTOMER');
        await login(authUsername, authPassword);
        setAuthUsername('');
        setAuthEmail('');
        setAuthPassword('');
        setAuthConfirmPassword('');
      } catch (err) {
        setAuthError(err.message || 'Failed to register account.');
      }
    }
  };

  // Checkout Success Screen
  if (successOrder) {
    return (
      <div className="container page-fade-in" style={styles.successWrapper}>
        <div className="card" style={{ padding: '3rem 2rem', border: '1px solid hsl(var(--color-success) / 0.3)', textAlign: 'center' }}>
          <CheckCircle size={64} style={{ color: 'hsl(var(--color-success))', marginBottom: '1.5rem', display: 'inline-block' }} />
          <h2 style={{ color: 'white', marginBottom: '1rem', fontWeight: 800 }}>Order Received!</h2>
          <p style={{ color: 'hsl(var(--text-secondary))', marginBottom: '2rem', fontSize: '1rem', lineHeight: '1.6' }}>
            Your order has been recorded successfully. Order ID: <strong style={{ color: 'white' }}>#{successOrder.id}</strong>.
            Our team will begin preparation immediately. Track progress on the orders dashboard.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button onClick={() => navigate('/orders', { state: { autoOpenOrderId: successOrder.id } })} className="btn btn-primary" style={{ padding: '0.75rem' }}>
              Track My Order
            </button>
            <button onClick={() => navigate('/order-online')} className="btn btn-secondary" style={{ padding: '0.75rem' }}>
              Back to Catalog
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-fade-in" style={styles.outerPage}>
      <div style={styles.flowingContainer}>
        
        {/* Navigation Breadcrumb */}
        <button onClick={() => navigate('/order-online')} style={styles.backBtn}>
          <ArrowLeft size={16} /> Back to Catalog Menu
        </button>

        <h1 style={styles.pageTitle}>Your Checkout Basket</h1>

        {error && (
          <div style={styles.alertBoxDanger} className="flex align-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {cart.length === 0 ? (
          <div style={styles.emptyBasket}>
            <ShoppingBag size={48} style={{ color: 'hsl(var(--text-muted))', marginBottom: '1.5rem' }} />
            <p style={{ color: 'hsl(var(--text-secondary))', marginBottom: '2rem' }}>You have no products inside your basket.</p>
            <button onClick={() => navigate('/order-online')} className="btn btn-primary">Browse Catalog Menu</button>
          </div>
        ) : (
          <div style={styles.flowingForm}>
            
            {/* Cart Items Section */}
            <div style={styles.flowSection}>
              <h2 style={styles.sectionHeader}>Cart Items</h2>
              <div style={styles.itemsList}>
                {cart.map(item => (
                  <div key={item.menuItem.id} style={styles.cartItem}>
                    
                    {/* Image Thumbnail & Item Info */}
                    <div style={styles.itemMeta}>
                      <div 
                        style={{
                          ...styles.itemThumbnail,
                          backgroundImage: `url(${item.menuItem.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'})`
                        }}
                      />
                      <div style={styles.itemInfo}>
                        <h4 style={styles.itemName}>{item.menuItem.name}</h4>
                        <span style={styles.itemUnitPrice}>GH₵{item.menuItem.price.toFixed(2)} each</span>
                      </div>
                    </div>

                    {/* Quantity & Delete Controls */}
                    <div className="flex align-center gap-2">
                      <button onClick={() => updateCartQty(item.menuItem.id, -1)} style={styles.qtyBtn}>
                        <Minus size={12} />
                      </button>
                      <span style={styles.qtyText}>{item.quantity}</span>
                      <button onClick={() => updateCartQty(item.menuItem.id, 1)} style={styles.qtyBtn}>
                        <Plus size={12} />
                      </button>
                      <button onClick={() => removeFromCart(item.menuItem.id)} style={styles.deleteBtn} title="Remove from basket">
                        <Trash2 size={16} />
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* Fulfillment Section */}
            <div style={styles.flowSection}>
              <h2 style={styles.sectionHeader}>Fulfillment Option</h2>
              
              <div style={styles.fulfillmentPills}>
                <button 
                  type="button" 
                  onClick={() => setFulfillmentOption('PICKUP')}
                  style={fulfillmentOption === 'PICKUP' ? styles.activePill : styles.inactivePill}
                >
                  Pickup
                </button>
                <button 
                  type="button" 
                  onClick={() => setFulfillmentOption('DELIVERY')}
                  style={fulfillmentOption === 'DELIVERY' ? styles.activePill : styles.inactivePill}
                >
                  Delivery
                </button>
                <button 
                  type="button" 
                  onClick={() => setFulfillmentOption('DINE_IN')}
                  style={fulfillmentOption === 'DINE_IN' ? styles.activePill : styles.inactivePill}
                >
                  Dine-In
                </button>
              </div>

              {/* Conditional Subsections inside continuous flow */}
              {fulfillmentOption === 'PICKUP' && (
                <div style={styles.subDetailArea} className="flex align-center gap-3">
                  <MapPin size={20} style={{ color: 'hsl(var(--accent-gold))' }} />
                  <div>
                    <strong style={{ color: 'white', display: 'block', marginBottom: '2px' }}>Pickup Address:</strong>
                    <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>
                      Madina-Ritz Junction Ashaley Botwe Road, Ashaley Botwe Ashaley Botwe, Accra
                    </span>
                  </div>
                </div>
              )}

              {fulfillmentOption === 'DINE_IN' && (
                <div style={styles.subDetailArea}>
                  <label style={styles.inputLabel}>Dine-in Table Number</label>
                  <input
                    type="text"
                    placeholder="Enter table number (e.g. Table 12, Booth 3)"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    className="form-input"
                    style={{ width: '100%', marginTop: '0.25rem' }}
                    required
                  />
                </div>
              )}

              {fulfillmentOption === 'DELIVERY' && (
                <div style={styles.subDetailArea}>
                  
                  {/* Delivery Location Picker with interactive Map */}
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={styles.inputLabel}>Delivery Location Coordinates (Drag pin to relocate)</label>
                    
                    <form onSubmit={handleAddressSearch} className="flex gap-2" style={{ margin: '0.5rem 0' }}>
                      <input
                        type="text"
                        placeholder="Search landmark, street, city..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="form-input"
                        style={{ flex: 1 }}
                      />
                      <button type="submit" className="btn btn-secondary btn-sm" disabled={searchLoading}>
                        {searchLoading ? 'Searching...' : 'Search'}
                      </button>
                    </form>

                    <button 
                      type="button" 
                      onClick={handleGeolocation} 
                      className="btn btn-secondary btn-sm flex align-center justify-center gap-1"
                      style={{ width: '100%', marginBottom: '1rem', padding: '0.5rem' }}
                    >
                      <MapPinned size={14} /> Detect Current GPS Coordinates
                    </button>

                    {/* Leaflet map display element */}
                    <div id="delivery-map" style={styles.mapContainer}></div>
                  </div>

                  {mapAddress && (
                    <div style={styles.addressPill}>
                      <strong style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'hsl(var(--accent-gold))', marginBottom: '2px' }}>
                        Pinned Location Address:
                      </strong>
                      <span style={{ fontSize: '0.85rem', color: 'white', lineHeight: '1.4' }}>{mapAddress}</span>
                    </div>
                  )}

                  <div className="cart-delivery-fields-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                    <div>
                      <label style={styles.inputLabel}>Apartment / Suite / Unit #</label>
                      <input
                        type="text"
                        placeholder="e.g. Room 402, 2nd floor"
                        value={apartmentUnit}
                        onChange={(e) => setApartmentUnit(e.target.value)}
                        className="form-input"
                        style={{ width: '100%', marginTop: '0.25rem' }}
                      />
                    </div>

                    <div>
                      <label style={styles.inputLabel}>Rider Instructions</label>
                      <select 
                        value={deliveryInstructions} 
                        onChange={(e) => setDeliveryInstructions(e.target.value)}
                        className="form-input"
                        style={{ width: '100%', marginTop: '0.25rem', height: '42px', backgroundColor: 'hsl(var(--bg-tertiary))', color: 'white' }}
                      >
                        <option value="Meet at my door">Meet at my door</option>
                        <option value="Leave at my door">Leave at my door</option>
                        <option value="Meet outside building">Meet outside building</option>
                        <option value="Call upon arrival">Call upon arrival</option>
                      </select>
                    </div>
                  </div>

                </div>
              )}

            </div>

            {/* Promo Code Coupon */}
            <div style={styles.flowSection}>
              <h2 style={styles.sectionHeader}>Promo Coupon</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter code (e.g. ROYAL10, FREEDELIVERY)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  className="form-input"
                  style={{ flex: 1 }}
                />
                <button type="button" onClick={applyPromo} className="btn btn-secondary" style={{ padding: '0 1.5rem' }}>
                  Apply Coupon
                </button>
              </div>
              {promoError && (
                <div style={styles.promoError}>{promoError}</div>
              )}
              {appliedPromo && (
                <div style={styles.promoSuccess}>Promo coupon "{appliedPromo}" applied!</div>
              )}
            </div>

            {/* Delivery Tip Section (Only for Delivery) */}
            {fulfillmentOption === 'DELIVERY' && (
              <div style={styles.flowSection}>
                <h2 style={styles.sectionHeader}>Attributable Rider Tip</h2>
                <p style={styles.sectionDescription}>
                  Show appreciation for our in-house riders. 100% of tips are sent directly to your assigned rider.
                </p>
                
                <div className="flex gap-2" style={{ marginBottom: '1rem' }}>
                  {[5, 10, 15].map(amount => (
                    <button
                      type="button"
                      key={amount}
                      onClick={() => { setTipOption(amount); setCustomTip(''); }}
                      style={{
                        flex: 1,
                        padding: '0.75rem',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        backgroundColor: tipOption === amount ? 'hsl(var(--accent-gold))' : 'hsl(var(--bg-tertiary))',
                        color: tipOption === amount ? 'hsl(var(--bg-primary))' : 'white',
                        border: '1px solid hsl(var(--border-color) / 0.4)',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      GH₵{amount}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setTipOption(-1)}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      backgroundColor: tipOption === -1 ? 'hsl(var(--accent-gold))' : 'hsl(var(--bg-tertiary))',
                      color: tipOption === -1 ? 'hsl(var(--bg-primary))' : 'white',
                      border: '1px solid hsl(var(--border-color) / 0.4)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'var(--transition-smooth)'
                    }}
                  >
                    Custom
                  </button>
                </div>

                {tipOption === -1 && (
                  <div>
                    <label style={styles.inputLabel}>Enter Custom Tip (GH₵)</label>
                    <input
                      type="number"
                      placeholder="e.g. 20"
                      min="0"
                      value={customTip}
                      onChange={(e) => setCustomTip(e.target.value)}
                      className="form-input"
                      style={{ width: '100%', marginTop: '0.25rem' }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Payment Method */}
            <div style={styles.flowSection}>
              <h2 style={styles.sectionHeader}>Simulated Payment Method</h2>
              <div style={styles.paymentMethodGrid}>
                {['Visa', 'AirtelTigo Cash', 'MTN Mobile Money', 'Telecel Cash', 'Cash'].map(method => (
                  <button
                    type="button"
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    style={{
                      padding: '1rem',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      backgroundColor: paymentMethod === method ? 'hsl(var(--accent-gold))' : 'hsl(var(--bg-tertiary))',
                      color: paymentMethod === method ? 'hsl(var(--bg-primary))' : 'white',
                      border: '1px solid hsl(var(--border-color) / 0.4)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'var(--transition-smooth)'
                    }}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {/* Price breakdown summary */}
            <div style={styles.flowSection}>
              <h2 style={styles.sectionHeader}>Price Breakdown</h2>
              
              <div style={styles.priceList}>
                <div style={styles.priceRow}>
                  <span>Item Total:</span>
                  <span>GH₵{getItemTotal().toFixed(2)}</span>
                </div>

                {getDiscount() > 0 && (
                  <div style={{ ...styles.priceRow, color: 'hsl(var(--color-success))' }}>
                    <span>Promo Discount:</span>
                    <span>-GH₵{getDiscount().toFixed(2)}</span>
                  </div>
                )}

                <div style={styles.priceRow}>
                  <span>Subtotal:</span>
                  <span>GH₵{(getItemTotal() - getDiscount()).toFixed(2)}</span>
                </div>

                <div style={styles.priceRow}>
                  <span>Service Fee:</span>
                  <span>GH₵{getServiceFee().toFixed(2)}</span>
                </div>

                {fulfillmentOption === 'DELIVERY' && (
                  <div style={styles.priceRow}>
                    <span>Delivery Fee:</span>
                    <span>GH₵{getDeliveryFee().toFixed(2)}</span>
                  </div>
                )}

                {getDeliveryDiscount() > 0 && (
                  <div style={{ ...styles.priceRow, color: 'hsl(var(--color-success))' }}>
                    <span>Delivery Discount:</span>
                    <span>-GH₵{getDeliveryDiscount().toFixed(2)}</span>
                  </div>
                )}

                {getTip() > 0 && (
                  <div style={styles.priceRow}>
                    <span>Rider Tip:</span>
                    <span>GH₵{getTip().toFixed(2)}</span>
                  </div>
                )}

                <hr style={{ border: 'none', borderTop: '1px solid hsl(var(--border-color) / 0.3)', margin: '1rem 0' }} />

                <div style={{ ...styles.priceRow, fontSize: '1.3rem', fontWeight: 800 }}>
                  <span style={{ color: 'white' }}>Total Amount:</span>
                  <span style={{ color: 'hsl(var(--accent-gold))' }}>GH₵{getGrandTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Swipe to Place Order confirmations */}
            <div style={{ ...styles.flowSection, borderTop: '1px solid hsl(var(--border-color) / 0.2)', paddingTop: '2.5rem', marginTop: '1.5rem', textAlign: 'center' }}>
              
              {/* Swipe widget */}
              <div 
                ref={swipeTrackRef}
                style={{
                  ...styles.swipeTrack,
                  backgroundColor: getProgressColor(),
                  cursor: 'pointer'
                }}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                tabIndex={0}
                role="button"
                aria-label="Swipe handle right or press Enter/Space to place order"
                onKeyDown={handleKeyDown}
              >
                <div 
                  style={{
                    ...styles.swipeHandle,
                    transform: `translateX(${(swipeProgress / 100) * maxDrag}px)`
                  }}
                  onMouseDown={handleMouseDown}
                >
                  <ShoppingBag size={18} style={{ color: 'black' }} />
                </div>
                
                {/* Swipe Text with fading opacity */}
                <span style={{
                  ...styles.swipeText,
                  opacity: Math.max(0, 1 - (swipeProgress / 60))
                }}>
                  {checkoutLoading ? 'Placing Order...' : 'SWIPE TO PLACE ORDER'}
                </span>

                {/* Progressively fading-in checkmark indicator */}
                <div style={{
                  position: 'absolute',
                  right: '20px',
                  opacity: swipeProgress / 100,
                  display: 'flex',
                  alignItems: 'center',
                  color: 'white',
                  pointerEvents: 'none',
                  transition: 'opacity 0.05s ease-out'
                }}>
                  <CheckCircle size={20} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', marginTop: '1rem', color: 'hsl(var(--text-muted))', fontSize: '0.8rem' }}>
                <ShieldCheck size={14} style={{ color: 'hsl(var(--color-success))' }} />
                <span>Simulated Secure transaction checkout</span>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Guest Authentication modal */}
      {showAuthModal && (
        <div style={styles.modalOverlay} onClick={() => setShowAuthModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            
            <div style={styles.modalHeader} className="flex justify-between align-center">
              <h3 style={{ color: 'white', margin: 0, fontWeight: 700 }}>Checkout Sign-In</h3>
              <button onClick={() => setShowAuthModal(false)} style={styles.closeBtn}>×</button>
            </div>

            <div style={styles.modalTabs}>
              <button 
                onClick={() => { setAuthTab('LOGIN'); setAuthError(''); }}
                style={authTab === 'LOGIN' ? styles.activeModalTab : styles.modalTab}
              >
                Sign In
              </button>
              <button 
                onClick={() => { setAuthTab('REGISTER'); setAuthError(''); }}
                style={authTab === 'REGISTER' ? styles.activeModalTab : styles.modalTab}
              >
                Register
              </button>
            </div>

            {authError && (
              <div style={styles.alertBoxDanger} className="flex align-center gap-2">
                <AlertCircle size={16} />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthModalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                />
              </div>

              {authTab === 'REGISTER' && (
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input 
                    type="email" 
                    className="form-input"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="e.g. name@domain.com"
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Password</label>
                <input 
                  type="password" 
                  className="form-input"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  required
                />
              </div>

              {authTab === 'REGISTER' && (
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input 
                    type="password" 
                    className="form-input"
                    value={authConfirmPassword}
                    onChange={(e) => setAuthConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    required
                  />
                </div>
              )}

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.75rem', padding: '0.75rem' }}
              >
                {authTab === 'LOGIN' ? 'Sign In & Place Order' : 'Create Account & Place Order'}
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

const styles = {
  outerPage: {
    backgroundColor: 'hsl(var(--bg-primary))',
    minHeight: '100vh',
    color: '#ffffff',
  },
  flowingContainer: {
    maxWidth: '680px',
    margin: '0 auto',
    padding: '2.5rem 1.5rem 6rem 1.5rem',
  },
  backBtn: {
    background: 'none',
    border: 'none',
    color: 'hsl(var(--text-secondary))',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1.5rem',
    padding: '0.5rem 0',
  },
  pageTitle: {
    fontSize: '2rem',
    fontWeight: 800,
    color: 'white',
    marginBottom: '2.5rem',
    textAlign: 'left',
  },
  flowingForm: {
    display: 'flex',
    flexDirection: 'column',
  },
  flowSection: {
    marginBottom: '3rem',
    textAlign: 'left',
  },
  sectionHeader: {
    fontSize: '1.3rem',
    fontWeight: 700,
    color: 'white',
    marginBottom: '1.25rem',
    borderBottom: '1px solid hsl(var(--border-color) / 0.25)',
    paddingBottom: '0.5rem',
  },
  sectionDescription: {
    fontSize: '0.85rem',
    color: 'hsl(var(--text-secondary))',
    marginBottom: '1rem',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  cartItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '1rem',
    borderBottom: '1px solid hsl(var(--border-color) / 0.15)',
  },
  itemMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flex: 1,
    marginRight: '1rem',
  },
  itemThumbnail: {
    width: '56px',
    height: '56px',
    borderRadius: '8px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundColor: 'hsl(var(--bg-tertiary))',
    flexShrink: 0,
  },
  itemInfo: {
    textAlign: 'left',
  },
  itemName: {
    color: 'white',
    margin: '0 0 4px',
    fontSize: '0.95rem',
    fontWeight: 600,
  },
  itemUnitPrice: {
    color: 'hsl(var(--text-secondary))',
    fontSize: '0.8rem',
  },
  qtyBtn: {
    backgroundColor: 'hsl(var(--bg-tertiary))',
    border: '1px solid hsl(var(--border-color) / 0.5)',
    color: 'white',
    width: '26px',
    height: '26px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  qtyText: {
    fontSize: '0.9rem',
    fontWeight: 700,
    minWidth: '20px',
    textAlign: 'center',
    color: 'white',
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    color: 'hsl(var(--color-danger))',
    cursor: 'pointer',
    padding: '0.25rem',
    marginLeft: '0.5rem',
    opacity: 0.8,
    transition: 'opacity 0.2s',
  },
  fulfillmentPills: {
    display: 'flex',
    gap: '0.75rem',
    marginBottom: '1rem',
  },
  activePill: {
    backgroundColor: 'hsl(var(--accent-gold))',
    border: '1px solid hsl(var(--accent-gold))',
    color: 'hsl(var(--bg-primary))',
    padding: '0.6rem 1.5rem',
    fontSize: '0.9rem',
    fontWeight: 800,
    borderRadius: '30px',
    cursor: 'pointer',
    flex: 1,
    transition: 'var(--transition-smooth)',
  },
  inactivePill: {
    backgroundColor: 'hsl(var(--bg-tertiary))',
    border: '1px solid hsl(var(--border-color) / 0.5)',
    color: 'white',
    padding: '0.6rem 1.5rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    borderRadius: '30px',
    cursor: 'pointer',
    flex: 1,
    transition: 'var(--transition-smooth)',
  },
  subDetailArea: {
    backgroundColor: 'hsl(var(--bg-secondary) / 0.4)',
    border: '1px solid hsl(var(--border-color) / 0.2)',
    borderRadius: 'var(--radius-md)',
    padding: '1.25rem',
    marginTop: '1rem',
  },
  inputLabel: {
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'hsl(var(--text-secondary))',
    display: 'block',
    textAlign: 'left',
  },
  mapContainer: {
    height: '260px',
    width: '100%',
    borderRadius: 'var(--radius-md)',
    border: '1px solid hsl(var(--border-color) / 0.5)',
    overflow: 'hidden',
  },
  addressPill: {
    backgroundColor: 'hsl(var(--bg-tertiary))',
    padding: '0.75rem 1rem',
    borderRadius: '6px',
    borderLeft: '4px solid hsl(var(--accent-gold))',
    marginTop: '0.5rem',
    textAlign: 'left',
  },
  promoError: {
    color: 'hsl(var(--color-danger))',
    fontSize: '0.8rem',
    marginTop: '0.5rem',
    fontWeight: 600,
  },
  promoSuccess: {
    color: 'hsl(var(--color-success))',
    fontSize: '0.85rem',
    marginTop: '0.5rem',
    fontWeight: 700,
  },
  paymentMethodGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
    gap: '0.75rem',
  },
  priceList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  priceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.95rem',
    color: 'hsl(var(--text-secondary))',
  },
  swipeTrack: {
    position: 'relative',
    height: '56px',
    backgroundColor: 'hsl(var(--bg-tertiary))',
    border: '1px solid hsl(var(--border-color) / 0.5)',
    borderRadius: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    userSelect: 'none',
    maxWidth: '380px',
    margin: '0 auto',
  },
  swipeHandle: {
    position: 'absolute',
    left: '4px',
    width: '48px',
    height: '46px',
    backgroundColor: 'hsl(var(--accent-gold))',
    borderRadius: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'grab',
    zIndex: 10,
    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
    transition: 'transform 0.05s ease-out',
  },
  swipeText: {
    fontSize: '0.8rem',
    fontWeight: 800,
    color: 'white',
    pointerEvents: 'none',
    letterSpacing: '0.05em',
  },
  emptyBasket: {
    textAlign: 'center',
    padding: '5rem 1rem',
    backgroundColor: 'hsl(var(--bg-secondary) / 0.4)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid hsl(var(--border-color) / 0.2)',
  },
  successWrapper: {
    padding: '4rem 1.5rem',
    maxWidth: '560px',
    margin: '0 auto',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    zIndex: 300,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modal: {
    width: '90%',
    maxWidth: '420px',
    backgroundColor: 'hsl(var(--bg-secondary))',
    border: '1px solid hsl(var(--border-color) / 0.5)',
    borderRadius: 'var(--radius-lg)',
    padding: '2rem',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
  },
  modalHeader: {
    borderBottom: '1px solid hsl(var(--border-color) / 0.3)',
    paddingBottom: '0.75rem',
    marginBottom: '1rem',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'hsl(var(--text-muted))',
    fontSize: '1.5rem',
    cursor: 'pointer',
    lineHeight: '1',
  },
  modalTabs: {
    borderBottom: '1px solid hsl(var(--border-color) / 0.3)',
    paddingBottom: '0.5rem',
    marginBottom: '1rem',
    display: 'flex',
    gap: '1rem',
  },
  modalTab: {
    background: 'none',
    border: 'none',
    color: 'hsl(var(--text-muted))',
    fontWeight: 600,
    cursor: 'pointer',
    fontSize: '0.9rem',
    paddingBottom: '0.25rem',
  },
  activeModalTab: {
    background: 'none',
    border: 'none',
    color: 'hsl(var(--accent-gold))',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.9rem',
    borderBottom: '2px solid hsl(var(--accent-gold))',
    paddingBottom: '0.25rem',
  },
  alertBoxDanger: {
    backgroundColor: 'hsl(var(--color-danger) / 0.1)',
    border: '1px solid hsl(var(--color-danger) / 0.2)',
    color: 'hsl(var(--color-danger))',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.85rem',
    fontWeight: 600,
    marginBottom: '1.5rem',
    textAlign: 'left',
  },
};

export default Cart;
