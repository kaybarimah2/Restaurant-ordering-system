import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { ChefHat, Play, Check, CheckSquare, XCircle, AlertCircle, RefreshCw, ClipboardCheck } from 'lucide-react';

const StaffOrders = () => {
  const { authenticatedFetch } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [activeRiders, setActiveRiders] = useState([]);

  useEffect(() => {
    fetchOrders();
    fetchActiveRiders();

    // Set up auto-refresh polling every 10 seconds to fetch new orders
    const interval = setInterval(() => {
      fetchOrders(true);
      fetchActiveRiders();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/orders`);
      if (!res.ok) throw new Error('Failed to retrieve orders.');
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      setError('Could not retrieve active orders from database.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchActiveRiders = async () => {
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/riders/active`);
      if (res.ok) {
        const data = await res.json();
        setActiveRiders(data);
      }
    } catch (err) {
      console.error("Failed to load active riders", err);
    }
  };

  const handleAssignRider = async (orderId, riderId) => {
    if (!riderId) return;
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/orders/${orderId}/assign-rider?riderId=${riderId}`, {
        method: 'PATCH'
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to assign rider.');
      }
      
      const updatedOrder = await res.json();
      setOrders(orders.map(o => o.id === orderId ? updatedOrder : o));
    } catch (err) {
      setError(err.message || `Could not assign rider to order #${orderId}.`);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/orders/${orderId}/status?status=${newStatus}`, {
        method: 'PATCH'
      });

      if (!res.ok) throw new Error('Failed to update status.');
      
      // Update local state directly
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (err) {
      setError(`Could not update order #${orderId} to ${newStatus}.`);
    }
  };

  const handleConfirmOrder = async (orderId) => {
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/orders/${orderId}/confirm`, {
        method: 'POST'
      });

      if (!res.ok) throw new Error('Failed to confirm order.');
      const updatedOrder = await res.json();
      
      // Update local state directly
      setOrders(orders.map(o => o.id === orderId ? updatedOrder : o));
    } catch (err) {
      setError(`Could not confirm order #${orderId}.`);
    }
  };

  // Group active orders by their columns (4-stage pipeline)
  const newOrders = orders.filter(o => o.status === 'PLACED');
  const confirmedOrders = orders.filter(o => o.status === 'CONFIRMED');
  const preparingOrders = orders.filter(o => o.status === 'PREPARING');
  const readyOrders = orders.filter(o => o.status === 'READY');

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <p>Loading restaurant orders board...</p>
      </div>
    );
  }

  return (
    <div className="container page-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '1400px' }}>
      <div className="flex justify-between align-center" style={{ marginBottom: '2rem' }}>
        <div>
          <h2>Kitchen & Service Board</h2>
          <p>Track preparation pipelines, confirm new bookings, and manage active service queues.</p>
        </div>
        <button onClick={() => fetchOrders()} className="btn btn-secondary flex align-center gap-1" disabled={refreshing}>
          <RefreshCw size={16} className={refreshing ? 'spin-anim' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div style={styles.alertDanger} className="flex align-center gap-2">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError('')} className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }}>X</button>
        </div>
      )}

      {/* Kanban Grid (4 columns) */}
      <div style={styles.kanbanGrid} className="staff-kanban-grid">
        
        {/* Column 1: New/Placed */}
        <div style={styles.column}>
          <div style={{ ...styles.columnHeader, borderTop: '4px solid hsl(var(--accent-gold))' }}>
            <h3>New / Placed</h3>
            <span style={styles.columnCount}>{newOrders.length}</span>
          </div>
          <div style={styles.columnBody}>
            {newOrders.length > 0 ? (
              newOrders.map(order => (
                <div 
                  key={order.id} 
                  className="card teaser-card" 
                  style={{ ...styles.orderCard, cursor: 'pointer', border: '1px dashed hsl(var(--accent-gold))' }}
                  onClick={() => handleConfirmOrder(order.id)}
                  title="Click to confirm and open this order"
                >
                  <div style={styles.cardHeader} className="flex justify-between align-center">
                    <div>
                      <span style={styles.orderId}>Order #{order.id}</span>
                      <span style={styles.timeTag}>Placed {formatElapsedTime(order.createdAt)} ago</span>
                    </div>
                    <span className="badge badge-pending">NEW</span>
                  </div>

                  <div style={{ ...styles.cardInfo, textAlign: 'center', padding: '0.5rem 0' }}>
                    <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                      Type: <strong>{order.orderType === 'DINE_IN' ? `Dine-In (Table ${order.tableNumber})` : order.orderType === 'DELIVERY' ? 'Delivery' : 'Pickup'}</strong>
                    </div>
                    {order.orderType === 'DELIVERY' && order.deliveryAddress && (
                      <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', marginBottom: '0.5rem' }}>
                        To: {order.deliveryAddress.length > 30 ? order.deliveryAddress.substring(0, 30) + '...' : order.deliveryAddress}
                      </div>
                    )}
                    <div style={{ marginTop: '0.75rem', padding: '0.5rem', backgroundColor: 'hsl(var(--bg-primary))', borderRadius: '6px', color: 'hsl(var(--accent-gold))', fontSize: '0.8rem', fontWeight: 800 }}>
                      🔒 CLICK TO CONFIRM & OPEN
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.emptyColumn}>No new orders.</div>
            )}
          </div>
        </div>

        {/* Column 2: Confirmed */}
        <div style={styles.column}>
          <div style={{ ...styles.columnHeader, borderTop: '4px solid hsl(var(--color-info))' }}>
            <h3>Confirmed</h3>
            <span style={styles.columnCount}>{confirmedOrders.length}</span>
          </div>
          <div style={styles.columnBody}>
            {confirmedOrders.length > 0 ? (
              confirmedOrders.map(order => (
                <div key={order.id} className="card" style={styles.orderCard}>
                  <div style={styles.cardHeader} className="flex justify-between align-center">
                    <div>
                      <span style={styles.orderId}>Order #{order.id}</span>
                      <span style={styles.timeTag}>Confirmed {formatElapsedTime(order.updatedAt || order.createdAt)}</span>
                    </div>
                    <span className="badge badge-ready">CONFIRMED</span>
                  </div>

                  <div style={styles.cardInfo}>
                    <strong>{order.orderType === 'DINE_IN' ? `Dine In — Table ${order.tableNumber}` : order.orderType === 'DELIVERY' ? `Delivery` : 'Pickup'}</strong>
                    {order.orderType === 'DELIVERY' && (
                      <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', marginTop: '0.25rem' }}>
                        <div>Address: {order.deliveryAddress}</div>
                        {order.apartmentUnit && <div>Unit: {order.apartmentUnit}</div>}
                        {order.deliveryInstructions && <div>Inst: {order.deliveryInstructions}</div>}
                        {order.tipAmount > 0 && <div style={{ color: 'hsl(var(--color-success))', fontWeight: 'bold' }}>Rider Tip: GH₵{order.tipAmount.toFixed(2)}</div>}
                        {order.rider && <div style={{ color: 'hsl(var(--color-info))', fontWeight: 'bold' }}>Assigned Rider: {order.rider.name}</div>}
                      </div>
                    )}
                    <div style={styles.itemList}>
                      {order.orderItems?.map(item => (
                        <div key={item.id} style={styles.itemRow} className="flex justify-between">
                          <span>{item.quantity}x {item.itemNameSnapshot}</span>
                          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>GH₵{item.itemPriceSnapshot}</span>
                        </div>
                      ))}
                    </div>
                    <div style={styles.priceRow} className="flex justify-between">
                      <span>Total Price:</span>
                      <strong>GH₵{order.totalPrice.toFixed(2)}</strong>
                    </div>
                  </div>

                  <div style={styles.cardActions} className="flex gap-2">
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'PREPARING')}
                      className="btn"
                      style={{ flex: 1, backgroundColor: 'hsl(var(--accent-gold))', color: 'black' }}
                    >
                      <Play size={14} /> Start Cooking
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'CANCELLED')}
                      className="btn btn-danger"
                      style={{ padding: '0.5rem' }}
                      title="Cancel Order"
                    >
                      <XCircle size={16} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.emptyColumn}>No confirmed orders queued.</div>
            )}
          </div>
        </div>

        {/* Column 3: Preparing */}
        <div style={styles.column}>
          <div style={{ ...styles.columnHeader, borderTop: '4px solid hsl(var(--color-warning))' }}>
            <h3>Preparing</h3>
            <span style={styles.columnCount}>{preparingOrders.length}</span>
          </div>
          <div style={styles.columnBody}>
            {preparingOrders.length > 0 ? (
              preparingOrders.map(order => (
                <div key={order.id} className="card" style={styles.orderCard}>
                  <div style={styles.cardHeader} className="flex justify-between align-center">
                    <div>
                      <span style={styles.orderId}>Order #{order.id}</span>
                      <span style={styles.timeTag}>Cooking {formatElapsedTime(order.createdAt)}</span>
                    </div>
                    <span className="badge badge-preparing">PREPARING</span>
                  </div>

                  <div style={styles.cardInfo}>
                    <strong>{order.orderType === 'DINE_IN' ? `Dine In — Table ${order.tableNumber}` : order.orderType === 'DELIVERY' ? `Delivery` : 'Pickup'}</strong>
                    {order.orderType === 'DELIVERY' && (
                      <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', marginTop: '0.25rem' }}>
                        <div>Address: {order.deliveryAddress}</div>
                        {order.apartmentUnit && <div>Unit: {order.apartmentUnit}</div>}
                        {order.deliveryInstructions && <div>Inst: {order.deliveryInstructions}</div>}
                        {order.tipAmount > 0 && <div style={{ color: 'hsl(var(--color-success))', fontWeight: 'bold' }}>Rider Tip: GH₵{order.tipAmount.toFixed(2)}</div>}
                        {order.rider && <div style={{ color: 'hsl(var(--color-info))', fontWeight: 'bold' }}>Assigned Rider: {order.rider.name}</div>}
                      </div>
                    )}
                    <div style={styles.itemList}>
                      {order.orderItems?.map(item => (
                        <div key={item.id} style={styles.itemRow} className="flex justify-between">
                          <span>{item.quantity}x {item.itemNameSnapshot}</span>
                          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>GH₵{item.itemPriceSnapshot}</span>
                        </div>
                      ))}
                    </div>
                    <div style={styles.priceRow} className="flex justify-between">
                      <span>Total Price:</span>
                      <strong>GH₵{order.totalPrice.toFixed(2)}</strong>
                    </div>
                  </div>

                  <div style={styles.cardActions} className="flex gap-2">
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'READY')}
                      className="btn"
                      style={{ flex: 1, backgroundColor: 'hsl(var(--color-info))', color: 'black' }}
                    >
                      <ChefHat size={14} /> Mark Ready
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'CANCELLED')}
                      className="btn btn-danger"
                      style={{ padding: '0.5rem' }}
                      title="Cancel Order"
                    >
                      <XCircle size={16} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.emptyColumn}>Kitchen is clear.</div>
            )}
          </div>
        </div>

        {/* Column 4: Ready */}
        <div style={styles.column}>
          <div style={{ ...styles.columnHeader, borderTop: '4px solid hsl(var(--color-success))' }}>
            <h3>Ready</h3>
            <span style={styles.columnCount}>{readyOrders.length}</span>
          </div>
          <div style={styles.columnBody}>
            {readyOrders.length > 0 ? (
              readyOrders.map(order => (
                <div key={order.id} className="card" style={styles.orderCard}>
                  <div style={styles.cardHeader} className="flex justify-between align-center">
                    <div>
                      <span style={styles.orderId}>Order #{order.id}</span>
                      <span style={styles.timeTag}>Ready {formatElapsedTime(order.updatedAt || order.createdAt)}</span>
                    </div>
                    <span className="badge badge-ready">READY</span>
                  </div>

                  <div style={styles.cardInfo}>
                    <strong>{order.orderType === 'DINE_IN' ? `Dine In — Table ${order.tableNumber}` : order.orderType === 'DELIVERY' ? `Delivery` : 'Pickup'}</strong>
                    {order.orderType === 'DELIVERY' && (
                      <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', marginTop: '0.25rem' }}>
                        <div>Address: {order.deliveryAddress}</div>
                        {order.apartmentUnit && <div>Unit: {order.apartmentUnit}</div>}
                        {order.deliveryInstructions && <div>Inst: {order.deliveryInstructions}</div>}
                        {order.tipAmount > 0 && <div style={{ color: 'hsl(var(--color-success))', fontWeight: 'bold' }}>Rider Tip: GH₵{order.tipAmount.toFixed(2)}</div>}
                        {order.rider && <div style={{ color: 'hsl(var(--color-info))', fontWeight: 'bold' }}>Assigned Rider: {order.rider.name}</div>}
                      </div>
                    )}
                    
                    {order.orderType === 'DELIVERY' && order.status === 'READY' && (
                      <div style={{ marginTop: '0.75rem', borderTop: '1px solid hsl(var(--border-color))', paddingTop: '0.5rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem', color: 'hsl(var(--text-secondary))' }}>
                          Assign Delivery Rider:
                        </label>
                        <select
                          value={order.rider?.id || ''}
                          onChange={(e) => handleAssignRider(order.id, e.target.value)}
                          style={{
                            width: '100%',
                            padding: '0.4rem',
                            fontSize: '0.8rem',
                            borderRadius: '4px',
                            border: '1px solid hsl(var(--border-color))',
                            backgroundColor: 'hsl(var(--bg-tertiary))',
                            color: 'white',
                            outline: 'none'
                          }}
                        >
                          <option value="">-- Select Active Rider --</option>
                          {activeRiders.map(rider => (
                            <option key={rider.id} value={rider.id}>
                              {rider.name} ({rider.phoneNumber})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div style={styles.itemList}>
                      {order.orderItems?.map(item => (
                        <div key={item.id} style={styles.itemRow} className="flex justify-between">
                          <span>{item.quantity}x {item.itemNameSnapshot}</span>
                          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>GH₵{item.itemPriceSnapshot}</span>
                        </div>
                      ))}
                    </div>
                    <div style={styles.priceRow} className="flex justify-between">
                      <span>Total Price:</span>
                      <strong>GH₵{order.totalPrice.toFixed(2)}</strong>
                    </div>
                  </div>

                  <div style={styles.cardActions} className="flex gap-2">
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'COMPLETED')}
                      className="btn"
                      style={{ flex: 1, backgroundColor: 'hsl(var(--color-success))', color: 'white' }}
                    >
                      <Check size={14} /> Serve / Complete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.emptyColumn}>No orders ready.</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

// Helper function to format elapsed time nicely
const formatElapsedTime = (timestamp) => {
  if (!timestamp) return '0m';
  const start = new Date(timestamp).getTime();
  const diff = Date.now() - start;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'less than 1m';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
};

const styles = {
  kanbanGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1.25rem',
    alignItems: 'start',
    marginTop: '1.5rem',
  },
  column: {
    backgroundColor: 'hsl(var(--bg-secondary) / 0.4)',
    border: '1px solid hsl(var(--border-color))',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
  },
  columnHeader: {
    backgroundColor: 'hsl(var(--bg-secondary))',
    padding: '1rem 1.25rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid hsl(var(--border-color))',
  },
  columnCount: {
    backgroundColor: 'hsl(var(--bg-tertiary))',
    fontSize: '0.8rem',
    fontWeight: 700,
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  columnBody: {
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    minHeight: '450px',
    maxHeight: '72vh',
    overflowY: 'auto',
  },
  orderCard: {
    padding: '1.25rem',
    backgroundColor: 'hsl(var(--bg-secondary))',
    '&:hover': {
      borderColor: 'hsl(var(--accent-gold) / 0.2)',
    }
  },
  cardHeader: {
    borderBottom: '1px solid hsl(var(--border-color))',
    paddingBottom: '0.75rem',
    marginBottom: '0.75rem',
  },
  orderId: {
    fontWeight: 800,
    display: 'block',
    fontSize: '0.95rem',
  },
  timeTag: {
    fontSize: '0.75rem',
    color: 'hsl(var(--text-muted))',
  },
  cardInfo: {
    fontSize: '0.85rem',
    marginBottom: '1rem',
  },
  itemList: {
    margin: '0.5rem 0',
    padding: '0.5rem',
    backgroundColor: 'hsl(var(--bg-primary))',
    borderRadius: 'var(--radius-sm)',
    color: 'hsl(var(--text-primary))',
  },
  itemRow: {
    padding: '0.15rem 0',
  },
  priceRow: {
    marginTop: '0.5rem',
    fontSize: '0.85rem',
    color: 'hsl(var(--text-secondary))',
  },
  cardActions: {
    borderTop: '1px solid hsl(var(--border-color))',
    paddingTop: '0.75rem',
  },
  emptyColumn: {
    textAlign: 'center',
    color: 'hsl(var(--text-muted))',
    padding: '2.5rem 1rem',
    fontSize: '0.85rem',
  },
  alertDanger: {
    backgroundColor: 'hsl(var(--color-danger) / 0.1)',
    border: '1px solid hsl(var(--color-danger) / 0.2)',
    color: 'hsl(var(--color-danger))',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.85rem',
    fontWeight: 500,
    marginBottom: '1.5rem',
  },
};

export default StaffOrders;
