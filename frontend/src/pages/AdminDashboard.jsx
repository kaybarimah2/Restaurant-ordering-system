import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { 
  DollarSign, ShoppingBag, Clock, ClipboardCheck, BarChart3, TrendingUp, 
  Layers, UserPlus, Filter, Calendar, Plus, Edit2, Trash2, X, 
  ChevronDown, ChevronUp, Check, AlertCircle, Truck 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';

const AdminDashboard = () => {
  const { authenticatedFetch } = useAuth();
  
  // Dashboard Tabs: 'analytics' | 'orders' | 'categories' | 'staff'
  const [activeTab, setActiveTab] = useState('analytics');

  // Stats / Analytics state
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [timeRange, setTimeRange] = useState('daily');

  const getRevenueData = () => {
    if (!stats) return [];
    let sourceObj = {};
    if (timeRange === 'daily') sourceObj = stats.dailyRevenue || {};
    else if (timeRange === 'weekly') sourceObj = stats.weeklyRevenue || {};
    else if (timeRange === 'monthly') sourceObj = stats.monthlyRevenue || {};
    
    return Object.entries(sourceObj).map(([date, value]) => ({
      date,
      revenue: parseFloat(value)
    }));
  };

  const getOrderVolumeData = () => {
    if (!stats) return [];
    let sourceObj = {};
    if (timeRange === 'daily') sourceObj = stats.dailyOrderCount || {};
    else if (timeRange === 'weekly') sourceObj = stats.weeklyOrderCount || {};
    else if (timeRange === 'monthly') sourceObj = stats.monthlyOrderCount || {};
    
    return Object.entries(sourceObj).map(([date, value]) => ({
      date,
      count: parseInt(value)
    }));
  };

  // Orders Tab state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  // Categories Tab state
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [editingCat, setEditingCat] = useState(null);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);

  // Staff registration state
  const [staffUsername, setStaffUsername] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffLoading, setStaffLoading] = useState(false);

  // Riders state
  const [riders, setRiders] = useState([]);
  const [ridersLoading, setRidersLoading] = useState(false);
  const [riderName, setRiderName] = useState('');
  const [riderPhone, setRiderPhone] = useState('');
  const [riderSaving, setRiderSaving] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchCategories();
  }, []);

  useEffect(() => {
    setError('');
    setSuccess('');
    if (activeTab === 'analytics') {
      fetchStats();
    } else if (activeTab === 'orders') {
      fetchOrders();
    } else if (activeTab === 'categories') {
      fetchCategories();
    } else if (activeTab === 'riders') {
      fetchRiders();
    }
  }, [activeTab]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/admin/dashboard`);
      if (!res.ok) throw new Error('Failed to fetch dashboard statistics.');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      setError('Could not retrieve database analytics reports.');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/orders`);
      if (!res.ok) throw new Error('Failed to retrieve system order log.');
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      setError('Could not retrieve system orders list.');
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchCategories = async () => {
    setCategoriesLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/menu/categories`);
      if (!res.ok) throw new Error('Failed to load categories.');
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      setError('Could not load categories list.');
    } finally {
      setCategoriesLoading(false);
    }
  };

  // Staff Account Registration Handler
  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!staffUsername.trim() || !staffEmail.trim() || !staffPassword.trim()) {
      setError('All fields are required to register a staff account.');
      return;
    }

    setStaffLoading(true);
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/admin/staff/create`, {
        method: 'POST',
        body: JSON.stringify({
          username: staffUsername.trim(),
          email: staffEmail.trim(),
          password: staffPassword,
          role: 'STAFF'
        })
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to create staff account.');
      }

      setSuccess(`Staff account "${staffUsername}" successfully created!`);
      setStaffUsername('');
      setStaffEmail('');
      setStaffPassword('');
    } catch (err) {
      setError(err.message || 'Connection failure during staff creation.');
    } finally {
      setStaffLoading(false);
    }
  };

  // Riders CRUD Handlers
  const fetchRiders = async () => {
    setRidersLoading(true);
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/admin/riders`);
      if (!res.ok) throw new Error('Failed to retrieve riders list.');
      const data = await res.json();
      setRiders(data);
    } catch (err) {
      setError('Could not retrieve delivery riders.');
    } finally {
      setRidersLoading(false);
    }
  };

  const handleRiderSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!riderName.trim() || !riderPhone.trim()) {
      setError('Name and phone number are required.');
      return;
    }

    setRiderSaving(true);
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/admin/riders`, {
        method: 'POST',
        body: JSON.stringify({
          name: riderName.trim(),
          phoneNumber: riderPhone.trim()
        })
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to create rider profile.');
      }

      setSuccess(`Delivery rider "${riderName}" created successfully!`);
      setRiderName('');
      setRiderPhone('');
      fetchRiders();
    } catch (err) {
      setError(err.message || 'Failed to save rider.');
    } finally {
      setRiderSaving(false);
    }
  };

  const handleDeactivateRider = async (id, name) => {
    if (!window.confirm(`Are you sure you want to deactivate rider "${name}"?`)) return;
    setError('');
    setSuccess('');

    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/admin/riders/${id}/deactivate`, {
        method: 'PATCH'
      });

      if (!res.ok) throw new Error('Deactivation failed.');
      setSuccess(`Rider "${name}" deactivated successfully.`);
      fetchRiders();
    } catch (err) {
      setError('Failed to deactivate rider.');
    }
  };

  // Category CRUD Handlers
  const openAddCatModal = () => {
    setEditingCat(null);
    setCatName('');
    setCatDesc('');
    setIsCatModalOpen(true);
  };

  const openEditCatModal = (cat) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatDesc(cat.description || '');
    setIsCatModalOpen(true);
  };

  const handleCatSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!catName.trim()) {
      setError('Category name is required.');
      return;
    }

    try {
      const payload = {
        name: catName.trim(),
        description: catDesc.trim() || null
      };

      let res;
      if (editingCat) {
        res = await authenticatedFetch(`${API_BASE_URL}/api/menu/categories/${editingCat.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        res = await authenticatedFetch(`${API_BASE_URL}/api/menu/categories`, {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Operation failed.');
      }

      setSuccess(`Category "${catName}" successfully ${editingCat ? 'updated' : 'created'}!`);
      setIsCatModalOpen(false);
      fetchCategories();
    } catch (err) {
      setError(err.message || 'Failed to save category.');
    }
  };

  const handleDeleteCat = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete the category "${name}"? Any items under this category will have their category associations cleared.`)) return;
    setError('');
    setSuccess('');

    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/menu/categories/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) throw new Error('Deletion failed.');
      setSuccess(`Category "${name}" deleted successfully.`);
      setCategories(categories.filter(c => c.id !== id));
    } catch (err) {
      setError('Failed to delete category.');
    }
  };

  const activePreps = (stats?.preparingOrders || 0) + (stats?.readyOrders || 0);

  // Filter Orders logic
  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    
    // Date conversions
    if (!order.createdAt) return matchesStatus;
    const orderDate = new Date(order.createdAt);
    
    let matchesStart = true;
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      matchesStart = orderDate >= start;
    }
    
    let matchesEnd = true;
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      matchesEnd = orderDate <= end;
    }

    return matchesStatus && matchesStart && matchesEnd;
  });

  return (
    <div className="container page-fade-in" style={{ padding: '2rem 1.5rem' }}>
      
      {/* Header */}
      <div className="flex justify-between align-center" style={{ marginBottom: '2rem' }}>
        <div>
          <h2>Executive Dashboard</h2>
          <p>Analyze sales metrics, audit historical orders, manage categories, and provision staff.</p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div style={styles.tabContainer}>
        <button 
          onClick={() => setActiveTab('analytics')} 
          style={{ ...styles.tabButton, ...(activeTab === 'analytics' ? styles.activeTabButton : {}) }}
        >
          <BarChart3 size={16} /> Analytics
        </button>
        <button 
          onClick={() => setActiveTab('orders')} 
          style={{ ...styles.tabButton, ...(activeTab === 'orders' ? styles.activeTabButton : {}) }}
        >
          <ShoppingBag size={16} /> Order Queue Manager
        </button>
        <button 
          onClick={() => setActiveTab('categories')} 
          style={{ ...styles.tabButton, ...(activeTab === 'categories' ? styles.activeTabButton : {}) }}
        >
          <Layers size={16} /> Categories
        </button>
        <button 
          onClick={() => setActiveTab('staff')} 
          style={{ ...styles.tabButton, ...(activeTab === 'staff' ? styles.activeTabButton : {}) }}
        >
          <UserPlus size={16} /> Staff Registration
        </button>
        <button 
          onClick={() => setActiveTab('riders')} 
          style={{ ...styles.tabButton, ...(activeTab === 'riders' ? styles.activeTabButton : {}) }}
        >
          <Truck size={16} /> Riders Management
        </button>
      </div>

      {error && (
        <div style={styles.alertDanger} className="flex align-center gap-2">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div style={styles.alertSuccess} className="flex align-center gap-2">
          <Check size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess('')} className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto', padding: '0.2rem 0.5rem' }}>Dismiss</button>
        </div>
      )}

      {/* ==================== TAB 1: ANALYTICS ==================== */}
      {activeTab === 'analytics' && (
        <>
          {loading ? (
            <p style={{ textAlign: 'center', padding: '2rem' }}>Loading analytics dashboard reports...</p>
          ) : (
            <>
              {/* Summary KPI Cards Grid */}
              <div style={styles.kpiGrid}>
                
                {/* KPI 1: Total Revenue */}
                <div className="card" style={styles.kpiCard}>
                  <div className="flex justify-between align-center" style={{ marginBottom: '1rem' }}>
                    <span style={styles.kpiLabel}>Total Revenue</span>
                    <div style={{ ...styles.kpiIconWrapper, backgroundColor: 'hsl(var(--color-success) / 0.1)', color: 'hsl(var(--color-success))' }}>
                      <DollarSign size={20} />
                    </div>
                  </div>
                  <h2 style={styles.kpiVal}>GH₵{stats?.totalRevenue ? stats.totalRevenue.toFixed(2) : '0.00'}</h2>
                  <span style={styles.kpiSub}>Completed orders earnings</span>
                </div>

                {/* KPI 2: Total Orders */}
                <div className="card" style={styles.kpiCard}>
                  <div className="flex justify-between align-center" style={{ marginBottom: '1rem' }}>
                    <span style={styles.kpiLabel}>Total Orders</span>
                    <div style={{ ...styles.kpiIconWrapper, backgroundColor: 'hsl(var(--accent-gold) / 0.1)', color: 'hsl(var(--accent-gold))' }}>
                      <ShoppingBag size={20} />
                    </div>
                  </div>
                  <h2 style={styles.kpiVal}>{stats?.totalOrders || 0}</h2>
                  <span style={styles.kpiSub}>Lifetime order transaction count</span>
                </div>

                {/* KPI 3: Active Preparation load */}
                <div className="card" style={styles.kpiCard}>
                  <div className="flex justify-between align-center" style={{ marginBottom: '1rem' }}>
                    <span style={styles.kpiLabel}>Kitchen Load</span>
                    <div style={{ ...styles.kpiIconWrapper, backgroundColor: 'hsl(var(--color-warning) / 0.1)', color: 'hsl(var(--color-warning))' }}>
                      <Clock size={20} />
                    </div>
                  </div>
                  <h2 style={styles.kpiVal}>{activePreps}</h2>
                  <span style={styles.kpiSub}>Cooking or ready in kitchen</span>
                </div>

                {/* KPI 4: Pending Confirmation */}
                <div className="card" style={styles.kpiCard}>
                  <div className="flex justify-between align-center" style={{ marginBottom: '1rem' }}>
                    <span style={styles.kpiLabel}>New Orders</span>
                    <div style={{ ...styles.kpiIconWrapper, backgroundColor: 'hsl(var(--color-info) / 0.1)', color: 'hsl(var(--color-info))' }}>
                      <ClipboardCheck size={20} />
                    </div>
                  </div>
                  <h2 style={styles.kpiVal}>{stats?.pendingOrders || 0}</h2>
                  <span style={styles.kpiSub}>Awaiting staff confirmation</span>
                </div>

              </div>

              {/* Time Range Toggle */}
              <div className="flex justify-between align-center" style={{ marginBottom: '1.5rem', backgroundColor: 'hsl(var(--bg-secondary))', padding: '1rem 1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid hsl(var(--border-color))' }}>
                <span style={{ fontWeight: 600, color: 'white' }}>Trend Interval</span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {['daily', 'weekly', 'monthly'].map((range) => (
                    <button
                      key={range}
                      onClick={() => setTimeRange(range)}
                      style={{
                        padding: '0.4rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        borderRadius: '15px',
                        border: timeRange === range ? '1px solid hsl(var(--accent-gold))' : '1px solid hsl(var(--border-color))',
                        backgroundColor: timeRange === range ? 'hsl(var(--accent-gold) / 0.15)' : 'transparent',
                        color: timeRange === range ? 'hsl(var(--accent-gold))' : 'hsl(var(--text-secondary))',
                        cursor: 'pointer',
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              {/* Charts Section */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Revenue Chart */}
                <div className="card" style={{ padding: '1.5rem', minHeight: '350px', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'white' }}>Revenue Trends</h3>
                    <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>Earnings from completed orders (GH₵)</span>
                  </div>
                  <div style={{ flex: 1, width: '100%', minHeight: '250px' }}>
                    {getRevenueData().length > 0 ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={getRevenueData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="hsl(var(--color-success))" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="hsl(var(--color-success))" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color) / 0.3)" />
                          <XAxis dataKey="date" stroke="hsl(var(--text-muted))" fontSize={10} />
                          <YAxis stroke="hsl(var(--text-muted))" fontSize={10} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', border: '1px solid hsl(var(--border-color))', borderRadius: '8px' }}
                            labelStyle={{ color: 'white', fontWeight: 600 }}
                          />
                          <Area type="monotone" dataKey="revenue" name="Revenue (GH₵)" stroke="hsl(var(--color-success))" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex align-center justify-center" style={{ height: '100%', color: 'hsl(var(--text-muted))' }}>
                        No data available for this range
                      </div>
                    )}
                  </div>
                </div>

                {/* Order Volume Chart */}
                <div className="card" style={{ padding: '1.5rem', minHeight: '350px', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'white' }}>Order Volume</h3>
                    <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>Count of orders placed</span>
                  </div>
                  <div style={{ flex: 1, width: '100%', minHeight: '250px' }}>
                    {getOrderVolumeData().length > 0 ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={getOrderVolumeData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color) / 0.3)" />
                          <XAxis dataKey="date" stroke="hsl(var(--text-muted))" fontSize={10} />
                          <YAxis stroke="hsl(var(--text-muted))" fontSize={10} allowDecimals={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', border: '1px solid hsl(var(--border-color))', borderRadius: '8px' }}
                            labelStyle={{ color: 'white', fontWeight: 600 }}
                          />
                          <Bar dataKey="count" name="Orders Count" fill="hsl(var(--color-info))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex align-center justify-center" style={{ height: '100%', color: 'hsl(var(--text-muted))' }}>
                        No data available for this range
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Analytics Breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                
                {/* Sales Volume by Category */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: '1.5rem' }}>
                  <div className="flex align-center gap-2" style={{ marginBottom: '1.5rem', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '0.75rem' }}>
                    <BarChart3 size={18} style={{ color: 'hsl(var(--accent-gold))' }} />
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'white' }}>Sales Volume by Category</h3>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1, justifyContent: 'center' }}>
                    {stats?.salesByCategory && Object.keys(stats.salesByCategory).length > 0 ? (
                      Object.entries(stats.salesByCategory).map(([category, count]) => {
                        const max = Math.max(...Object.values(stats.salesByCategory), 1);
                        const percent = (count / max) * 100;
                        return (
                          <div key={category} style={styles.barGroup}>
                            <div className="flex justify-between" style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                              <span style={{ fontWeight: 600, color: 'white' }}>{category}</span>
                              <span>{count} items sold</span>
                            </div>
                            <div style={styles.barTrack}>
                              <div style={{ ...styles.barFill, width: `${percent}%` }} />
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div style={{ textAlign: 'center', color: 'hsl(var(--text-muted))', padding: '2rem' }}>
                        No item sales recorded yet.
                      </div>
                    )}
                  </div>
                </div>

                {/* Top Selling Items Table */}
                <div className="card" style={{ padding: '1.5rem' }}>
                  <div className="flex align-center gap-2" style={{ marginBottom: '1.5rem', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '0.75rem' }}>
                    <TrendingUp size={18} style={{ color: 'hsl(var(--accent-gold))' }} />
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'white' }}>Top Selling Items</h3>
                  </div>
                  
                  <div style={{ overflowX: 'auto' }}>
                    {stats?.topSellingItems && stats.topSellingItems.length > 0 ? (
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid hsl(var(--border-color))', color: 'hsl(var(--text-muted))' }}>
                            <th style={{ padding: '0.5rem 0.25rem' }}>Rank</th>
                            <th style={{ padding: '0.5rem' }}>Item Name</th>
                            <th style={{ padding: '0.5rem', textAlign: 'center' }}>Qty</th>
                            <th style={{ padding: '0.5rem', textAlign: 'right' }}>Revenue</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.topSellingItems.map((item, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid hsl(var(--border-color) / 0.3)' }}>
                              <td style={{ padding: '0.55rem 0.25rem', fontWeight: 'bold', color: idx === 0 ? 'hsl(var(--accent-gold))' : 'white' }}>
                                #{idx + 1}
                              </td>
                              <td style={{ padding: '0.55rem', fontWeight: 500 }}>{item.name}</td>
                              <td style={{ padding: '0.55rem', textAlign: 'center', fontWeight: 600 }}>{item.quantitySold}</td>
                              <td style={{ padding: '0.55rem', textAlign: 'right', color: 'hsl(var(--color-success))', fontWeight: 600 }}>
                                GH₵{item.totalRevenue ? item.totalRevenue.toFixed(2) : '0.00'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div style={{ textAlign: 'center', color: 'hsl(var(--text-muted))', padding: '2rem' }}>
                        No items sold yet.
                      </div>
                    )}
                  </div>
                </div>

                {/* Order Status Distribution */}
                <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                  <div className="flex align-center gap-2" style={{ marginBottom: '1.5rem', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '0.75rem' }}>
                    <Clock size={18} style={{ color: 'hsl(var(--accent-gold))' }} />
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'white' }}>Status Distribution</h3>
                  </div>

                  {stats?.orderStatusBreakdown && Object.keys(stats.orderStatusBreakdown).length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem', flex: 1, justifyContent: 'center' }}>
                      {/* Pie chart */}
                      <div style={{ width: '130px', height: '130px', position: 'relative' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={Object.entries(stats.orderStatusBreakdown).map(([status, value]) => ({ name: status, value }))}
                              cx="50%"
                              cy="50%"
                              innerRadius={38}
                              outerRadius={55}
                              paddingAngle={2}
                              dataKey="value"
                            >
                              {Object.keys(stats.orderStatusBreakdown).map((status, index) => {
                                const COLORS = {
                                  PLACED: 'hsl(var(--accent-gold))',
                                  CONFIRMED: 'hsl(var(--color-warning))',
                                  PREPARING: 'hsl(var(--color-warning) / 0.8)',
                                  READY: 'hsl(var(--color-info))',
                                  COMPLETED: 'hsl(var(--color-success))',
                                  CANCELLED: 'hsl(var(--color-danger))'
                                };
                                return <Cell key={`cell-${index}`} fill={COLORS[status] || 'hsl(var(--text-muted))'} />;
                              })}
                            </Pie>
                            <Tooltip 
                              contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', border: '1px solid hsl(var(--border-color))', borderRadius: '8px', fontSize: '0.75rem' }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                          <span style={{ fontSize: '0.6rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', display: 'block', lineHeight: 1 }}>Total</span>
                          <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'white' }}>
                            {Object.values(stats.orderStatusBreakdown).reduce((a, b) => a + b, 0)}
                          </span>
                        </div>
                      </div>

                      {/* Legend details */}
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: '130px' }}>
                        {Object.entries(stats.orderStatusBreakdown).map(([status, value]) => {
                          const COLORS = {
                            PLACED: 'hsl(var(--accent-gold))',
                            CONFIRMED: 'hsl(var(--color-warning))',
                            PREPARING: 'hsl(var(--color-warning) / 0.8)',
                            READY: 'hsl(var(--color-info))',
                            COMPLETED: 'hsl(var(--color-success))',
                            CANCELLED: 'hsl(var(--color-danger))'
                          };
                          const color = COLORS[status] || 'hsl(var(--text-muted))';
                          return (
                            <div key={status} className="flex justify-between align-center" style={{ fontSize: '0.8rem' }}>
                              <div className="flex align-center gap-1.5">
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: color }} />
                                <span style={{ textTransform: 'capitalize', fontWeight: 500, color: 'hsl(var(--text-secondary))' }}>{status.toLowerCase()}</span>
                              </div>
                              <span style={{ fontWeight: 'bold', color: 'white' }}>{value}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', color: 'hsl(var(--text-muted))', padding: '2rem', flex: 1 }}>
                      No order status records yet.
                    </div>
                  )}
                </div>

              </div>
            </>
          )}
        </>
      )}

      {/* ==================== TAB 2: ORDER QUEUE MANAGER ==================== */}
      {activeTab === 'orders' && (
        <div className="card" style={{ padding: '1.5rem' }}>
          <div className="flex justify-between align-center" style={{ marginBottom: '1.5rem', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '1rem' }}>
            <h3 className="flex align-center gap-2">
              <ShoppingBag size={20} style={{ color: 'hsl(var(--accent-gold))' }} />
              Audit System Order Log
            </h3>
            <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
              Showing {filteredOrders.length} of {orders.length} total entries
            </span>
          </div>

          {/* Filtering Widgets Row */}
          <div style={styles.filterRow}>
            <div style={styles.filterWidget}>
              <label style={styles.filterLabel}><Filter size={12} /> Status</label>
              <select 
                style={styles.filterSelect} 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="PLACED">Placed (Unconfirmed)</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PREPARING">Preparing</option>
                <option value="READY">Ready</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div style={styles.filterWidget}>
              <label style={styles.filterLabel}><Calendar size={12} /> From Date</label>
              <input 
                type="date" 
                style={styles.filterSelect}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div style={styles.filterWidget}>
              <label style={styles.filterLabel}><Calendar size={12} /> To Date</label>
              <input 
                type="date" 
                style={styles.filterSelect}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            
            <button 
              className="btn btn-secondary btn-sm"
              style={{ alignSelf: 'flex-end', height: '38px', padding: '0 1rem' }}
              onClick={() => { setStatusFilter('ALL'); setStartDate(''); setEndDate(''); }}
            >
              Reset Filters
            </button>
          </div>

          {ordersLoading ? (
            <p style={{ textAlign: 'center', padding: '2rem' }}>Loading system orders database...</p>
          ) : (
            <div style={{ overflowX: 'auto', marginTop: '1.5rem' }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Order ID</th>
                    <th style={styles.th}>Customer</th>
                    <th style={styles.th}>Timestamp</th>
                    <th style={styles.th}>Type & Details</th>
                    <th style={styles.th}>Billing</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Items Audit</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length > 0 ? (
                    filteredOrders.map(order => {
                      const orderDate = new Date(order.createdAt).toLocaleString();
                      const isExpanded = expandedOrderId === order.id;
                      return (
                        <React.Fragment key={order.id}>
                          <tr style={styles.tr}>
                            <td style={styles.td}><strong>#{order.id}</strong></td>
                            <td style={styles.td}>{order.customer?.username || 'Guest'}</td>
                            <td style={styles.td} style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>{orderDate}</td>
                            <td style={styles.td}>
                              <span style={{ fontWeight: 600 }}>
                                {order.orderType === 'DINE_IN' ? `Dine In (Table ${order.tableNumber})` : order.orderType === 'DELIVERY' ? `Delivery` : 'Pickup'}
                              </span>
                              {order.orderType === 'DELIVERY' && (
                                <span style={{ display: 'block', fontSize: '0.75rem', color: 'hsl(var(--text-muted))', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={order.deliveryAddress}>
                                  Dest: {order.deliveryAddress}
                                </span>
                              )}
                            </td>
                            <td style={styles.td}>
                              <strong style={{ color: 'hsl(var(--accent-gold))' }}>GH₵{order.totalPrice.toFixed(2)}</strong>
                            </td>
                            <td style={styles.td}>
                              <span className={`badge badge-${order.status.toLowerCase()}`}>
                                {order.status}
                              </span>
                            </td>
                            <td style={styles.td}>
                              <button 
                                className="btn btn-secondary btn-sm flex align-center gap-1"
                                onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                                style={{ padding: '0.3rem 0.6rem' }}
                              >
                                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />} Details
                              </button>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr>
                              <td colSpan={7} style={{ backgroundColor: 'hsl(var(--bg-tertiary) / 0.4)', padding: '1rem 1.5rem', borderBottom: '1px solid hsl(var(--border-color))' }}>
                                <div style={{ textAlign: 'left' }}>
                                  <h4 style={{ fontSize: '0.85rem', color: 'white', marginBottom: '0.5rem' }}>Snapshot Order Invoice Details:</h4>
                                  {order.orderItems && order.orderItems.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                      {order.orderItems.map(item => (
                                        <div key={item.id} className="flex justify-between" style={{ fontSize: '0.8rem', borderBottom: '1px solid hsl(var(--border-color) / 0.4)', paddingBottom: '0.25rem', maxWidth: '400px' }}>
                                          <span>{item.quantity}x {item.itemNameSnapshot}</span>
                                          <span style={{ color: 'hsl(var(--text-muted))' }}>GH₵{item.subtotal.toFixed(2)}</span>
                                        </div>
                                      ))}
                                      <div className="flex justify-between" style={{ fontSize: '0.85rem', fontWeight: 800, marginTop: '0.5rem', maxWidth: '400px', color: 'white' }}>
                                        <span>Total:</span>
                                        <span style={{ color: 'hsl(var(--accent-gold))' }}>GH₵{order.totalPrice.toFixed(2)}</span>
                                      </div>
                                    </div>
                                  ) : (
                                    <p style={{ fontSize: '0.8rem', color: 'hsl(var(--color-danger))', fontStyle: 'italic' }}>
                                      {order.status === 'PLACED' ? '🔒 Placed orders withhold snapshot item details server-side.' : 'No item logs found.'}
                                    </p>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} style={{ ...styles.td, textAlign: 'center', padding: '3rem', color: 'hsl(var(--text-muted))' }}>
                        No orders match the selected search filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: CATEGORY MANAGEMENT ==================== */}
      {activeTab === 'categories' && (
        <div className="card" style={{ padding: '1.5rem' }}>
          <div className="flex justify-between align-center" style={{ marginBottom: '2rem', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '1rem' }}>
            <h3 className="flex align-center gap-2">
              <Layers size={20} style={{ color: 'hsl(var(--accent-gold))' }} />
              Menu Category Management
            </h3>
            <button onClick={openAddCatModal} className="btn btn-primary btn-sm flex align-center gap-1">
              <Plus size={14} /> Create Category
            </button>
          </div>

          {categoriesLoading ? (
            <p style={{ textAlign: 'center', padding: '2rem' }}>Loading system categories...</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Category Name</th>
                    <th style={styles.th}>Description</th>
                    <th style={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.length > 0 ? (
                    categories.map(cat => (
                      <tr key={cat.id} style={styles.tr}>
                        <td style={styles.td}><strong>{cat.name}</strong></td>
                        <td style={styles.td} style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem' }}>{cat.description || 'No description provided.'}</td>
                        <td style={styles.td}>
                          <div className="flex gap-2">
                            <button onClick={() => openEditCatModal(cat)} className="btn btn-secondary btn-sm flex align-center gap-1" style={{ padding: '0.3rem 0.6rem' }}>
                              <Edit2 size={12} /> Edit
                            </button>
                            <button onClick={() => handleDeleteCat(cat.id, cat.name)} className="btn btn-danger btn-sm flex align-center gap-1" style={{ padding: '0.3rem 0.6rem' }}>
                              <Trash2 size={12} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} style={{ ...styles.td, textAlign: 'center', padding: '3rem', color: 'hsl(var(--text-muted))' }}>
                        No categories found. Click "Create Category" to build one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Categories CRUD Form Modal */}
          {isCatModalOpen && (
            <div style={styles.modalOverlay} onClick={() => setIsCatModalOpen(false)}>
              <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div style={styles.modalHeader} className="flex justify-between align-center">
                  <h3>{editingCat ? 'Edit Menu Category' : 'Create Menu Category'}</h3>
                  <button onClick={() => setIsCatModalOpen(false)} style={styles.closeBtn}>
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleCatSubmit} style={styles.modalBody}>
                  <div className="form-group">
                    <label className="form-label">Category Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Side Platters"
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea 
                      className="form-input" 
                      placeholder="e.g. Delicious selection of local snacks and companion sides."
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      style={{ minHeight: '80px', resize: 'vertical' }}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }}>
                    Save Category
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 4: STAFF REGISTRATION ==================== */}
      {activeTab === 'staff' && (
        <div style={{ maxWidth: '500px', margin: '0 auto' }}>
          <div className="card" style={{ padding: '2rem' }}>
            <div className="flex align-center gap-2" style={{ marginBottom: '1.5rem', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '1rem' }}>
              <UserPlus size={20} style={{ color: 'hsl(var(--accent-gold))' }} />
              <h3>Register Staff Account</h3>
            </div>
            
            <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', marginBottom: '1.5rem' }}>
              Provision a new secure credential for restaurant kitchen board operators. Staff accounts cannot self-register.
            </p>

            <form onSubmit={handleStaffSubmit} className="flex flex-col gap-4">
              <div className="form-group">
                <label className="form-label">Username</label>
                <input 
                  type="text" 
                  placeholder="e.g. royalserving"
                  className="form-input"
                  value={staffUsername}
                  onChange={(e) => setStaffUsername(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  placeholder="e.g. service@royalsuite.com"
                  className="form-input"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Secure Password</label>
                <input 
                  type="password" 
                  placeholder="Minimum 6 characters"
                  className="form-input"
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ marginTop: '1rem', padding: '0.75rem' }}
                disabled={staffLoading}
              >
                {staffLoading ? 'Registering Account...' : 'Register Staff Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: RIDERS MANAGEMENT ==================== */}
      {activeTab === 'riders' && (
        <div className="admin-riders-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', alignItems: 'start' }}>
          {/* Add Rider Form */}
          <div className="card" style={{ padding: '2rem' }}>
            <div className="flex align-center gap-2" style={{ marginBottom: '1.5rem', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '1rem' }}>
              <Truck size={20} style={{ color: 'hsl(var(--accent-gold))' }} />
              <h3>Add Delivery Rider</h3>
            </div>
            
            <form onSubmit={handleRiderSubmit} className="flex flex-col gap-4">
              <div className="form-group">
                <label className="form-label">Rider Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. John Doe"
                  className="form-input"
                  value={riderName}
                  onChange={(e) => setRiderName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input 
                  type="text" 
                  placeholder="e.g. 0244123456"
                  className="form-input"
                  value={riderPhone}
                  onChange={(e) => setRiderPhone(e.target.value)}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ marginTop: '1rem', padding: '0.75rem' }}
                disabled={riderSaving}
              >
                {riderSaving ? 'Adding Rider...' : 'Add Rider'}
              </button>
            </form>
          </div>

          {/* Riders List */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid hsl(var(--border-color))', paddingBottom: '1rem' }}>
              <h3>Registered Riders</h3>
            </div>

            {ridersLoading ? (
              <p>Loading delivery riders...</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Rider Name</th>
                      <th style={styles.th}>Phone Number</th>
                      <th style={styles.th}>Status</th>
                      <th style={styles.th}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riders.length > 0 ? (
                      riders.map(rider => (
                        <tr key={rider.id} style={styles.tr}>
                          <td style={styles.td}><strong>{rider.name}</strong></td>
                          <td style={styles.td}>{rider.phoneNumber}</td>
                          <td style={styles.td}>
                            {rider.isActive ? (
                              <span style={{ color: 'hsl(var(--color-success))', fontWeight: 'bold' }}>Active</span>
                            ) : (
                              <span style={{ color: 'hsl(var(--text-muted))' }}>Inactive</span>
                            )}
                          </td>
                          <td style={styles.td}>
                            {rider.isActive ? (
                              <button 
                                onClick={() => handleDeactivateRider(rider.id, rider.name)} 
                                className="btn btn-danger btn-sm"
                                style={{ padding: '0.3rem 0.6rem' }}
                              >
                                Deactivate
                              </button>
                            ) : (
                              <span style={{ color: 'hsl(var(--text-muted))', fontSize: '0.8rem' }}>Deactivated</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} style={{ ...styles.td, textAlign: 'center', padding: '3rem', color: 'hsl(var(--text-muted))' }}>
                          No delivery riders registered yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

const styles = {
  tabContainer: {
    display: 'flex',
    gap: '0.5rem',
    borderBottom: '1px solid hsl(var(--border-color))',
    paddingBottom: '0.75rem',
    marginBottom: '2rem',
    overflowX: 'auto',
  },
  tabButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: 'transparent',
    border: 'none',
    color: 'hsl(var(--text-secondary))',
    padding: '0.6rem 1.2rem',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.85rem',
    transition: 'var(--transition-smooth)',
  },
  activeTabButton: {
    backgroundColor: 'hsl(var(--accent-gold) / 0.1)',
    color: 'hsl(var(--accent-gold))',
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2.5rem',
  },
  kpiCard: {
    padding: '1.5rem',
  },
  kpiLabel: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'hsl(var(--text-secondary))',
    textTransform: 'uppercase',
    letterSpacing: '0.02em',
  },
  kpiIconWrapper: {
    width: '36px',
    height: '36px',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiVal: {
    fontSize: '1.8rem',
    fontWeight: 800,
    color: 'white',
    margin: '0.25rem 0',
  },
  kpiSub: {
    fontSize: '0.75rem',
    color: 'hsl(var(--text-muted))',
  },
  dashboardChartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
    gap: '1.5rem',
  },
  barGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  barTrack: {
    height: '8px',
    backgroundColor: 'hsl(var(--bg-tertiary))',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
    marginTop: '0.25rem',
  },
  barFill: {
    height: '100%',
    backgroundColor: 'hsl(var(--accent-gold))',
    borderRadius: 'var(--radius-full)',
    transition: 'width 0.8s ease-out',
  },
  statusBreakdown: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    marginTop: '1rem',
  },
  statusItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.9rem',
    borderBottom: '1px solid hsl(var(--border-color) / 0.5)',
    paddingBottom: '0.75rem',
  },
  colorLegend: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: '0.875rem',
  },
  th: {
    backgroundColor: 'hsl(var(--bg-secondary))',
    color: 'hsl(var(--text-secondary))',
    padding: '1rem 1.5rem',
    fontWeight: 600,
    borderBottom: '1px solid hsl(var(--border-color))',
  },
  tr: {
    borderBottom: '1px solid hsl(var(--border-color))',
    transition: 'var(--transition-smooth)',
  },
  td: {
    padding: '1rem 1.5rem',
    verticalAlign: 'middle',
  },
  filterRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1rem',
    marginBottom: '1rem',
    backgroundColor: 'hsl(var(--bg-secondary) / 0.5)',
    padding: '1rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid hsl(var(--border-color))',
  },
  filterWidget: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
    flex: '1 1 200px',
  },
  filterLabel: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'hsl(var(--text-secondary))',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },
  filterSelect: {
    backgroundColor: 'hsl(var(--bg-primary))',
    border: '1px solid hsl(var(--border-color))',
    color: 'white',
    padding: '0.45rem 0.75rem',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.85rem',
    outline: 'none',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 200,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1.5rem',
  },
  modal: {
    width: '100%',
    maxWidth: '500px',
    backgroundColor: 'hsl(var(--bg-secondary))',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid hsl(var(--border-color))',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-lg)',
  },
  modalHeader: {
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid hsl(var(--border-color))',
    backgroundColor: 'hsl(var(--bg-secondary))',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'hsl(var(--text-secondary))',
    cursor: 'pointer',
    padding: '0.25rem',
  },
  modalBody: {
    padding: '1.5rem',
    maxHeight: '80vh',
    overflowY: 'auto',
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
  alertSuccess: {
    backgroundColor: 'hsl(var(--color-success) / 0.1)',
    border: '1px solid hsl(var(--color-success) / 0.2)',
    color: 'hsl(var(--color-success))',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.85rem',
    fontWeight: 500,
    marginBottom: '1.5rem',
  },
};

export default AdminDashboard;
