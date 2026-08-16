import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import { ClipboardList, Clock, CheckCircle2, ChevronDown, ChevronUp, MapPin, Coffee } from 'lucide-react';

const CustomerDashboard = () => {
  const { authenticatedFetch } = useAuth();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
    fetchMenuItems();

    // Set up auto-refresh polling every 10 seconds to track order progress
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const fetchMenuItems = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/menu`);
      if (res.ok) {
        const data = await res.json();
        setMenuItems(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/orders/my`);
      if (!res.ok) throw new Error('Failed to fetch orders.');
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      setError('Could not retrieve order history.');
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  const getSuggestionsForCancelledOrder = (order) => {
    if (!order.orderItems || order.status !== 'CANCELLED') return [];
    // Get unique category IDs from order items
    const catIds = order.orderItems
      .map(item => item.menuItem?.category?.id)
      .filter(Boolean);
    // Find other available items in the same categories
    return menuItems.filter(item => 
      catIds.includes(item.category?.id) && 
      item.isAvailable !== false && item.available !== false &&
      !order.orderItems.some(oi => oi.menuItem?.id === item.id)
    ).slice(0, 3); // Suggest up to 3 items
  };

  const toggleExpandOrder = (id) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  useEffect(() => {
    if (location.state?.autoOpenOrderId) {
      setExpandedOrderId(location.state.autoOpenOrderId);
    }
  }, [location.state]);

  const renderOrderDetails = (order) => {
    const currentStep = getStatusStep(order.status);
    const itemTotal = order.orderItems?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
    const suggestions = getSuggestionsForCancelledOrder(order);

    return (
      <div style={styles.orderDetailCard}>
        {/* Visual Stepper or Cancellation Banner */}
        {order.status === 'CANCELLED' ? (
          <div style={styles.cancelledBanner}>
            <h4 style={{ color: 'hsl(var(--color-danger))', margin: '0 0 0.5rem 0', fontWeight: 700 }}>Order Cancelled</h4>
            <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', margin: 0 }}>
              We apologize that this order was cancelled by the kitchen.
            </p>
          </div>
        ) : (
          <div style={styles.progressTimeline}>
            {['Placed', 'Confirmed', 'Preparing', 'Ready', 'Done'].map((step, idx) => {
              const isCompleted = idx <= currentStep;
              const isActive = idx === currentStep;
              return (
                <div key={step} style={styles.timelineStep}>
                  <div style={{
                    ...styles.timelineDot,
                    backgroundColor: isCompleted ? 'hsl(var(--accent-gold))' : 'hsl(var(--bg-tertiary))',
                    boxShadow: isActive ? '0 0 0 4px hsl(var(--accent-gold) / 0.2)' : 'none',
                  }}>
                    {isCompleted && <CheckCircle2 size={12} style={{ color: 'hsl(var(--bg-primary))' }} />}
                  </div>
                  <span style={{
                    ...styles.timelineLabel,
                    color: isCompleted ? 'hsl(var(--text-primary))' : 'hsl(var(--text-muted))',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.65rem'
                  }}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Fulfillment details */}
        <div style={styles.detailSection}>
          <h5 style={styles.detailSubtitle}>Fulfillment Details</h5>
          <div style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <div><strong>Type:</strong> {order.orderType === 'DINE_IN' ? 'Dine In' : order.orderType === 'DELIVERY' ? 'Delivery' : 'Pickup'}</div>
            {order.orderType === 'DINE_IN' && order.tableNumber && (
              <div><strong>Table Number:</strong> {order.tableNumber}</div>
            )}
            {order.orderType === 'DELIVERY' && (
              <>
                <div><strong>Address:</strong> {order.deliveryAddress}</div>
                {order.apartmentUnit && <div><strong>Unit/Apartment:</strong> {order.apartmentUnit}</div>}
                {order.deliveryInstructions && <div><strong>Instructions:</strong> {order.deliveryInstructions}</div>}
              </>
            )}
          </div>
        </div>

        {/* Items List */}
        <div style={styles.detailSection}>
          <h5 style={styles.detailSubtitle}>Items Ordered</h5>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {order.orderItems?.map(item => (
              <div key={item.id} className="flex justify-between align-center" style={{ fontSize: '0.85rem' }}>
                <span style={{ color: 'hsl(var(--text-secondary))' }}>{item.quantity}x {item.itemNameSnapshot}</span>
                <span style={{ fontWeight: 600 }}>GH₵{item.subtotal.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Price Breakdown */}
        <div style={styles.detailSection}>
          <h5 style={styles.detailSubtitle}>Receipt Summary</h5>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>GH₵{itemTotal.toFixed(2)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between" style={{ color: 'hsl(var(--color-success))' }}>
                <span>Discount (10%):</span>
                <span>-GH₵{order.discountAmount.toFixed(2)}</span>
              </div>
            )}
            {order.serviceFee > 0 && (
              <div className="flex justify-between">
                <span>Service Fee:</span>
                <span>GH₵{order.serviceFee.toFixed(2)}</span>
              </div>
            )}
            {order.deliveryFee > 0 && (
              <div className="flex justify-between">
                <span>Delivery Fee:</span>
                <span>GH₵{order.deliveryFee.toFixed(2)}</span>
              </div>
            )}
            {order.deliveryDiscount > 0 && (
              <div className="flex justify-between" style={{ color: 'hsl(var(--color-success))' }}>
                <span>Free Delivery:</span>
                <span>-GH₵{order.deliveryDiscount.toFixed(2)}</span>
              </div>
            )}
            {order.tipAmount > 0 && (
              <div className="flex justify-between">
                <span>Rider Tip:</span>
                <span>GH₵{order.tipAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between" style={{ borderTop: '1px solid hsl(var(--border-color) / 0.5)', paddingTop: '0.4rem', marginTop: '0.2rem', fontWeight: 800, color: 'white', fontSize: '1rem' }}>
              <span>Total:</span>
              <span style={{ color: 'hsl(var(--accent-gold))' }}>GH₵{order.totalPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Suggestions for Cancelled Order */}
        {order.status === 'CANCELLED' && suggestions.length > 0 && (
          <div style={styles.suggestionsContainer}>
            <h5 style={{ color: 'hsl(var(--accent-gold))', fontWeight: 700, margin: '0 0 0.5rem 0', fontSize: '0.85rem' }}>Recommendations for You</h5>
            <p style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', margin: '0 0 0.75rem 0' }}>
              Try these highly rated alternatives from the menu:
            </p>
            <div className="flex flex-col gap-2">
              {suggestions.map(sug => (
                <div key={sug.id} className="flex justify-between align-center" style={styles.suggestionItem}>
                  <div style={{ textAlign: 'left' }}>
                    <strong style={{ color: 'white', fontSize: '0.8rem' }}>{sug.name}</strong>
                    <span style={{ color: 'hsl(var(--text-muted))', display: 'block', fontSize: '0.7rem', marginTop: '0.15rem' }}>{sug.description}</span>
                  </div>
                  <strong style={{ color: 'hsl(var(--accent-gold))', fontSize: '0.8rem' }}>GH₵{sug.price.toFixed(2)}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const getStatusStep = (status) => {
    switch (status) {
      case 'PLACED': return 0;
      case 'CONFIRMED': return 1;
      case 'PREPARING': return 2;
      case 'READY': return 3;
      case 'COMPLETED': return 4;
      default: return -1;
    }
  };

  const activeOrders = orders.filter(o => ['PLACED', 'CONFIRMED', 'PREPARING', 'READY'].includes(o.status));
  const pastOrders = orders.filter(o => ['COMPLETED', 'CANCELLED'].includes(o.status));

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="container page-fade-in" style={{ padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2>Order Dashboard</h2>
        <p>Track your active meals and review your culinary history with RoyalSuite.</p>
      </div>

      {error && <div className="alert-danger" style={{ marginBottom: '1.5rem' }}>{error}</div>}

      {/* Active Orders Section */}
      <div style={{ marginBottom: '3rem' }}>
        <h3 style={styles.sectionHeader}>
          <Clock size={18} style={{ color: 'hsl(var(--accent-gold))' }} /> Active Orders ({activeOrders.length})
        </h3>

        {activeOrders.length > 0 ? (
          <div style={styles.ordersGrid}>
            {activeOrders.map(order => {
              const currentStep = getStatusStep(order.status);
              return (
                <div key={order.id} className="card" style={{ padding: '1.5rem' }}>
                  <div className="flex justify-between align-center" style={{ marginBottom: '1rem' }}>
                    <div>
                      <h4 style={{ fontSize: '1.1rem' }}>Order #{order.id}</h4>
                      <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))' }}>
                        Placed on {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <span className={`badge badge-${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="flex align-center gap-2" style={{ marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                    <MapPin size={14} style={{ color: 'hsl(var(--text-muted))' }} />
                    <span>
                      {order.orderType === 'DINE_IN' ? `Dine In — Table ${order.tableNumber}` : order.orderType === 'DELIVERY' ? `Delivery — ${order.deliveryAddress}` : 'Pickup'}
                    </span>
                  </div>

                  {/* Progress Line */}
                  <div style={styles.progressTimeline}>
                    {['Placed', 'Confirmed', 'Preparing', 'Ready', 'Done'].map((step, idx) => {
                      const isCompleted = idx <= currentStep;
                      const isActive = idx === currentStep;
                      return (
                        <div key={step} style={styles.timelineStep}>
                          <div style={{
                            ...styles.timelineDot,
                            backgroundColor: isCompleted ? 'hsl(var(--accent-gold))' : 'hsl(var(--bg-tertiary))',
                            boxShadow: isActive ? '0 0 0 4px var(--border-color-focus)' : 'none',
                          }}>
                            {isCompleted && <CheckCircle2 size={12} style={{ color: 'hsl(var(--bg-primary))' }} />}
                          </div>
                          <span style={{
                            ...styles.timelineLabel,
                            color: isCompleted ? 'hsl(var(--text-primary))' : 'hsl(var(--text-muted))',
                            fontWeight: isActive ? 700 : 500
                          }}>
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Expanded receipt & timeline */}
                  <div className="flex justify-between align-center" style={{ marginTop: '1.5rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                      {order.orderItems?.length} items • Total: <strong style={{ color: 'hsl(var(--accent-gold))' }}>GH₵{order.totalPrice.toFixed(2)}</strong>
                    </span>
                    <button 
                      onClick={() => toggleExpandOrder(order.id)} 
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      {expandedOrderId === order.id ? 'Hide Details' : 'Track & Receipt'}
                      {expandedOrderId === order.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>

                  {expandedOrderId === order.id && renderOrderDetails(order)}
                </div>
              );
            })}
          </div>
        ) : (
          <div style={styles.emptyCard} className="card">
            <Coffee size={36} style={{ color: 'hsl(var(--text-muted))', marginBottom: '0.5rem' }} />
            <p>You have no active orders. Order something delicious from the Menu!</p>
          </div>
        )}
      </div>

      {/* Past Orders Section */}
      <div>
        <h3 style={styles.sectionHeader}>
          <ClipboardList size={18} style={{ color: 'hsl(var(--text-secondary))' }} /> Order History ({pastOrders.length})
        </h3>

        {pastOrders.length > 0 ? (
          <div style={styles.historyList}>
            {pastOrders.map(order => (
              <div key={order.id} className="card" style={styles.historyCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h4 style={{ fontSize: '0.95rem' }}>Order #{order.id}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>
                      {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.85rem' }}>
                    <strong>{order.orderType === 'DINE_IN' ? `Dine In (Table ${order.tableNumber})` : order.orderType === 'DELIVERY' ? 'Delivery' : 'Pickup'}</strong>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>
                      {order.orderItems?.length} items
                    </span>
                  </div>

                  <div>
                    <span style={{ fontWeight: 800, color: 'white' }}>GH₵{order.totalPrice.toFixed(2)}</span>
                  </div>

                  <div className="flex align-center gap-2">
                    <span className={`badge badge-${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                    <button 
                      onClick={() => toggleExpandOrder(order.id)} 
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      {expandedOrderId === order.id ? 'Close' : 'View Summary'}
                      {expandedOrderId === order.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                </div>

                {expandedOrderId === order.id && renderOrderDetails(order)}
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyCard} className="card">
            <p>You have not placed any orders yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '1.2rem',
    marginBottom: '1.25rem',
    borderBottom: '1px solid hsl(var(--border-color))',
    paddingBottom: '0.5rem',
  },
  ordersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '1.5rem',
  },
  emptyCard: {
    textAlign: 'center',
    padding: '3rem 2rem',
    color: 'hsl(var(--text-secondary))',
  },
  progressTimeline: {
    display: 'flex',
    justifyContent: 'space-between',
    position: 'relative',
    marginBottom: '2rem',
    padding: '0 0.5rem',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: '10px',
      left: '0',
      right: '0',
      height: '2px',
      backgroundColor: 'hsl(var(--border-color))',
      zIndex: 1,
    }
  },
  timelineStep: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    zIndex: 2,
    flex: 1,
  },
  timelineDot: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '0.5rem',
    transition: 'var(--transition-smooth)',
  },
  timelineLabel: {
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.02em',
  },
  orderSummaryBox: {
    backgroundColor: 'hsl(var(--bg-primary))',
    borderRadius: 'var(--radius-md)',
    padding: '1rem',
    border: '1px solid hsl(var(--border-color))',
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    color: 'hsl(var(--text-secondary))',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    padding: '0.25rem',
  },
  expandedItems: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    padding: '0.5rem 0',
  },
  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  historyCard: {
    padding: '1.25rem 1.5rem',
    transition: 'var(--transition-smooth)',
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    color: 'hsl(var(--text-secondary))',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    padding: '0.25rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid hsl(var(--border-color))',
    '&:hover': {
      backgroundColor: 'hsl(var(--bg-tertiary))',
    }
  },
  orderDetailCard: {
    backgroundColor: 'hsl(var(--bg-tertiary))',
    border: '1px solid hsl(var(--border-color) / 0.5)',
    borderRadius: 'var(--radius-md)',
    padding: '1.25rem',
    marginTop: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    textAlign: 'left',
  },
  detailSection: {
    borderBottom: '1px solid hsl(var(--border-color) / 0.3)',
    paddingBottom: '1rem',
  },
  detailSubtitle: {
    color: 'white',
    fontSize: '0.85rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    margin: '0 0 0.5rem 0',
  },
  cancelledBanner: {
    backgroundColor: 'hsl(var(--color-danger) / 0.1)',
    border: '1px solid hsl(var(--color-danger) / 0.3)',
    borderRadius: 'var(--radius-sm)',
    padding: '0.75rem 1rem',
  },
  suggestionsContainer: {
    backgroundColor: 'hsl(var(--bg-primary))',
    border: '1px solid hsl(var(--border-color))',
    borderRadius: 'var(--radius-sm)',
    padding: '1rem',
    marginTop: '0.5rem',
  },
  suggestionItem: {
    backgroundColor: 'hsl(var(--bg-secondary))',
    border: '1px solid hsl(var(--border-color) / 0.8)',
    borderRadius: 'var(--radius-sm)',
    padding: '0.5rem 0.75rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
};

export default CustomerDashboard;
