import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { Plus, Edit2, Trash2, X, AlertCircle, ToggleLeft, ToggleRight, Check } from 'lucide-react';

const AdminMenu = () => {
  const { authenticatedFetch } = useAuth();
  
  // Data lists
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // Form modal visibility states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null means adding a new item
  
  // Form states
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageUrl, setImageUrl] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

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
      
      if (catData.length > 0) setCategoryId(catData[0].id.toString());
    } catch (err) {
      setError('Could not retrieve menu categories and items.');
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    if (categories.length > 0) setCategoryId(categories[0].id.toString());
    setName('');
    setDescription('');
    setPrice('');
    setIsAvailable(true);
    setImageUrl('');
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setCategoryId(item.category.id.toString());
    setName(item.name);
    setDescription(item.description || '');
    setPrice(item.price.toString());
    setIsAvailable(item.isAvailable);
    setImageUrl(item.imageUrl || '');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validations
    if (!name.trim() || !price.trim() || !categoryId) {
      setError('Name, Price, and Category are required.');
      return;
    }

    const priceVal = parseFloat(price);
    if (isNaN(priceVal) || priceVal <= 0) {
      setError('Price must be a positive number.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        categoryId: parseInt(categoryId),
        name,
        description,
        price: priceVal,
        isAvailable,
        imageUrl: imageUrl.trim() || null
      };

      let res;
      if (editingItem) {
        // Edit Mode (PUT)
        res = await authenticatedFetch(`${API_BASE_URL}/api/menu/${editingItem.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        // Create Mode (POST)
        res = await authenticatedFetch(`${API_BASE_URL}/api/menu`, {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to save menu item.');
      }

      setSuccess(`Menu item ${editingItem ? 'updated' : 'created'} successfully!`);
      setIsModalOpen(false);
      fetchMenuData(); // Reload table
    } catch (err) {
      setError(err.message || 'Operation failed. Verify category or connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this menu item?')) return;
    
    setError('');
    setSuccess('');
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/menu/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) throw new Error('Deletion failed.');
      setSuccess('Menu item deleted successfully!');
      setMenuItems(menuItems.filter(item => item.id !== id));
    } catch (err) {
      setError('Could not delete the menu item.');
    }
  };

  const handleToggleAvailability = async (item) => {
    try {
      const res = await authenticatedFetch(`${API_BASE_URL}/api/menu/items/${item.id}/availability?isAvailable=${!item.isAvailable}`, {
        method: 'PATCH'
      });

      if (!res.ok) throw new Error('Update failed.');

      // Update local state directly
      setMenuItems(menuItems.map(m => m.id === item.id ? { ...m, isAvailable: !item.isAvailable } : m));
    } catch (err) {
      setError('Failed to update item availability.');
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem' }}>
      <div className="flex justify-between align-center" style={{ marginBottom: '2.5rem' }}>
        <div>
          <h2>Menu Editor</h2>
          <p>Create, update, and manage the RoyalSuite dishes and details.</p>
        </div>
        <button onClick={openAddModal} className="btn btn-primary flex align-center gap-1">
          <Plus size={16} /> Add Menu Item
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
          <button onClick={() => setSuccess('')} className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }}>Dismiss</button>
        </div>
      )}

      {/* Menu Table */}
      <div className="card" style={{ padding: 0, overflowX: 'auto', border: '1px solid hsl(var(--border-color))' }}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Dish</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Price</th>
              <th style={styles.th}>Availability</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {menuItems.length > 0 ? (
              menuItems.map(item => (
                <tr key={item.id} style={styles.tr}>
                  <td style={styles.td}>
                    <div className="flex align-center gap-2">
                      <div style={{ ...styles.thumb, backgroundImage: `url(${item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&auto=format&fit=crop&q=60'})` }} />
                      <div>
                        <strong style={{ display: 'block', color: 'white' }}>{item.name}</strong>
                        <span style={styles.descTrunc}>{item.description}</span>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.categoryName}>{item.category.name}</span>
                  </td>
                  <td style={styles.td}>
                    <strong style={{ color: 'hsl(var(--accent-gold))' }}>${item.price.toFixed(2)}</strong>
                  </td>
                  <td style={styles.td}>
                    <button
                      onClick={() => handleToggleAvailability(item)}
                      style={styles.toggleBtn}
                      title={item.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                    >
                      {item.isAvailable ? (
                        <span className="flex align-center gap-1" style={{ color: 'hsl(var(--color-success))', fontWeight: 600, fontSize: '0.85rem' }}>
                          <ToggleRight size={24} /> Available
                        </span>
                      ) : (
                        <span className="flex align-center gap-1" style={{ color: 'hsl(var(--color-danger))', fontWeight: 600, fontSize: '0.85rem' }}>
                          <ToggleLeft size={24} /> Sold Out
                        </span>
                      )}
                    </button>
                  </td>
                  <td style={styles.td}>
                    <div className="flex gap-2">
                      <button onClick={() => openEditModal(item)} className="btn btn-secondary btn-sm flex align-center gap-1" style={{ padding: '0.35rem 0.6rem' }}>
                        <Edit2 size={12} /> Edit
                      </button>
                      <button onClick={() => handleDeleteItem(item.id)} className="btn btn-danger btn-sm flex align-center gap-1" style={{ padding: '0.35rem 0.6rem' }}>
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} style={{ ...styles.td, textAlign: 'center', padding: '3rem 1rem', color: 'hsl(var(--text-muted))' }}>
                  No menu items found. Click "Add Menu Item" to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Editor Modal */}
      {isModalOpen && (
        <div style={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader} className="flex justify-between align-center">
              <h3>{editingItem ? 'Edit Dish Details' : 'Add New Dish'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={styles.closeBtn}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} style={styles.modalBody}>
              <div className="form-group">
                <label className="form-label">Dish Name</label>
                <input
                  type="text"
                  placeholder="e.g. Royal Beef Lasagna"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-input"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 14.50"
                  className="form-input"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  className="form-input"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  placeholder="Describe ingredients, tastes, allergens, and side choices..."
                  className="form-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ minHeight: '80px', resize: 'vertical' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Initially Available?</label>
                <div className="flex gap-2">
                  <label style={styles.radioLabel}>
                    <input
                      type="radio"
                      name="avail"
                      checked={isAvailable === true}
                      onChange={() => setIsAvailable(true)}
                    />
                    Yes, in stock
                  </label>
                  <label style={styles.radioLabel}>
                    <input
                      type="radio"
                      name="avail"
                      checked={isAvailable === false}
                      onChange={() => setIsAvailable(false)}
                    />
                    No, sold out
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '1.5rem', padding: '0.75rem' }}
                disabled={loading}
              >
                {loading ? 'Saving Changes...' : 'Save Dish'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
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
    '&:hover': {
      backgroundColor: 'hsl(var(--bg-secondary) / 0.3)',
    }
  },
  td: {
    padding: '1rem 1.5rem',
    verticalAlign: 'middle',
  },
  thumb: {
    width: '40px',
    height: '40px',
    borderRadius: 'var(--radius-sm)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    flexShrink: 0,
    border: '1px solid hsl(var(--border-color))',
  },
  descTrunc: {
    display: 'block',
    fontSize: '0.75rem',
    color: 'hsl(var(--text-muted))',
    maxWidth: '220px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  categoryName: {
    backgroundColor: 'hsl(var(--bg-tertiary))',
    padding: '0.2rem 0.5rem',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.8rem',
    fontWeight: 600,
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    display: 'flex',
    alignItems: 'center',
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
  radioLabel: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid hsl(var(--border-color))',
    backgroundColor: 'hsl(var(--bg-tertiary))',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 600,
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

export default AdminMenu;
