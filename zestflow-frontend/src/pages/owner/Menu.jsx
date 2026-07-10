import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const emptyForm = {
  name: '',
  price: '',
  category: '',
  description: '',
  dietType: 'veg',
  preparationTimeMinutes: 15,
  isAvailable: true,
};

const normalizeDietType = (value) => {
  const normalized = String(value || '').toLowerCase().trim();
  if (['non-veg', 'non veg', 'nonveg', 'meat', 'seafood'].includes(normalized)) return 'non-veg';
  if (normalized === 'vegan') return 'vegan';
  return 'veg';
};

const normalizeImportItem = (item) => ({
  name: String(item.name || item.title || '').trim(),
  price: Number(item.price || item.amount || 0),
  category: String(item.category || item.section || 'Uncategorized').trim(),
  description: String(item.description || item.details || ''),
  dietType: normalizeDietType(item.dietType || item.diet || item.tag),
  preparationTimeMinutes: Number(item.preparationTimeMinutes || item.prepTime || 15),
  isAvailable: item.isAvailable !== false,
});

const OwnerMenu = () => {
  const [restaurantStatus, setRestaurantStatus] = useState(null);
  const [menuItems, setMenuItems] = useState({});
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [restaurantId, setRestaurantId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfileAndMenu();
  }, []);

  const fetchProfileAndMenu = async () => {
    try {
      setLoading(true);
      setError('');
      const { data: profile } = await api.get('/owners/profile');
      const ownerProfile = profile.data.user || profile.data;
      const resId = ownerProfile?.restaurantId;

      if (!resId) {
        setRestaurantStatus('draft');
        return;
      }

      setRestaurantId(resId);
      const { data: restData } = await api.get(`/restaurants/${resId}`);
      const status = restData.data.status;
      setRestaurantStatus(status);

      if (status === 'active') {
        const { data: menuData } = await api.get(`/menu?restaurantId=${resId}`);
        const grouped = menuData.data || {};
        setMenuItems(grouped);
        setCategories(Object.keys(grouped));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load menu details.');
    } finally {
      setLoading(false);
    }
  };

  const displayItems = useMemo(() => {
    if (activeCategory === 'All') {
      return Object.values(menuItems).flat();
    }
    return menuItems[activeCategory] || [];
  }, [activeCategory, menuItems]);

  const resetDrawer = () => {
    setEditingItem(null);
    setFormData(emptyForm);
    setIsDrawerOpen(false);
  };

  const openCreateDrawer = () => {
    setEditingItem(null);
    setFormData(emptyForm);
    setIsDrawerOpen(true);
  };

  const openEditDrawer = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      price: item.price || '',
      category: item.category || '',
      description: item.description || '',
      dietType: item.dietType || 'veg',
      preparationTimeMinutes: item.preparationTimeMinutes || 15,
      isAvailable: item.isAvailable !== false,
    });
    setIsDrawerOpen(true);
  };

  const handleInputChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    const payload = {
      ...formData,
      price: Number(formData.price),
      preparationTimeMinutes: Number(formData.preparationTimeMinutes || 15),
      category: formData.category || 'Uncategorized',
    };

    try {
      if (editingItem) {
        await api.put(`/menu/${editingItem._id}`, payload);
        setMessage('Dish updated.');
      } else {
        await api.post('/menu', payload);
        setMessage('Dish created.');
      }
      resetDrawer();
      await fetchProfileAndMenu();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save this dish.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingItem) return;
    const confirmed = window.confirm(`Delete ${editingItem.name}?`);
    if (!confirmed) return;

    try {
      await api.delete(`/menu/${editingItem._id}`);
      setMessage('Dish deleted.');
      resetDrawer();
      await fetchProfileAndMenu();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete this dish.');
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await api.patch(`/menu/${item._id}/availability`);
      await fetchProfileAndMenu();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update availability.');
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post('/menu/upload-json', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setMessage(response.data?.message || 'Import successful.');
      await fetchProfileAndMenu();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid JSON file format or import failed.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };



  if (loading) {
    return (
      <div className="z-panel state-panel">
        <p>Loading menu...</p>
      </div>
    );
  }

  if (restaurantStatus === 'draft') {
    return (
      <div className="z-panel state-panel">
        <span className="material-symbols-outlined state-icon">storefront</span>
        <h2>No Restaurant Found</h2>
        <p>You need to complete your onboarding before managing a menu.</p>
        <button onClick={() => navigate('/owner/onboarding')} className="z-button primary">Complete Onboarding</button>
      </div>
    );
  }

  if (restaurantStatus === 'pending_approval') {
    return (
      <div className="z-panel state-panel">
        <span className="material-symbols-outlined state-icon">hourglass_empty</span>
        <h2>Waiting for Admin Approval</h2>
        <p>Your restaurant profile is under review. Menu management unlocks as soon as an admin approves the restaurant.</p>
      </div>
    );
  }

  return (
    <div className="z-panel menu-panel">
      <header className="menu-header">
        <div>
          <h1>Curate Your Flavors</h1>
          <p>Manage active offerings, refine dish details, and keep your customer-facing menu ready for service.</p>
        </div>
        <div className="menu-actions">
          <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleFileChange} hidden />
          <button onClick={() => fileInputRef.current?.click()} className="z-button secondary">
            <span className="material-symbols-outlined">upload_file</span>
            Import JSON
          </button>
          <button onClick={openCreateDrawer} className="z-button primary">
            <span className="material-symbols-outlined">add</span>
            New Dish
          </button>
        </div>
      </header>

      {(message || error) && (
        <div className={`menu-notice ${error ? 'error' : ''}`}>
          {error || message}
        </div>
      )}

      <div className="filter-row">
        {['All', ...categories].map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={activeCategory === category ? 'active' : ''}
          >
            {category === 'All' ? 'All Dishes' : category}
          </button>
        ))}
      </div>

      <section className="menu-grid">
        {displayItems.map((item) => (
          <article key={item._id} className="menu-card">
            <button className="image-button" onClick={() => openEditDrawer(item)} aria-label={`Edit ${item.name}`}>
              {item.image ? (
                <img src={item.image} alt={item.name} />
              ) : (
                <span className="material-symbols-outlined">restaurant</span>
              )}
              <span className={`status-pill ${item.isAvailable ? '' : 'off'}`}>
                <i />
                {item.isAvailable ? 'Active' : 'Hidden'}
              </span>
            </button>
            <div className="menu-card-body">
              <div className="dish-title-row">
                <h3>{item.name}</h3>
                <strong>Rs {Number(item.price).toFixed(0)}</strong>
              </div>
              <p>{item.description || 'No description provided yet.'}</p>
              <div className="tag-row">
                <span>{item.dietType || 'veg'}</span>
                <span>{item.preparationTimeMinutes || 15} min</span>
              </div>
              <div className="card-footer">
                <span>{item.category}</span>
                <div>
                  <button onClick={() => toggleAvailability(item)} aria-label="Toggle availability">
                    <span className="material-symbols-outlined">visibility</span>
                  </button>
                  <button onClick={() => openEditDrawer(item)} aria-label="Edit dish">
                    <span className="material-symbols-outlined">edit</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}

        <button onClick={openCreateDrawer} className="add-card">
          <span className="material-symbols-outlined">add_circle</span>
          <strong>Create New Dish</strong>
          <small>Add a new culinary item to your active menu.</small>
        </button>
      </section>

      {isDrawerOpen && (
        <aside className="drawer" aria-label="Dish details">
          <div className="drawer-header">
            <h2>{editingItem ? 'Dish Details' : 'New Dish Details'}</h2>
            <button onClick={resetDrawer} aria-label="Close drawer">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="drawer-form">
            <label>
              <span>Visible to customers</span>
              <input name="isAvailable" type="checkbox" checked={formData.isAvailable} onChange={handleInputChange} />
            </label>
            <label>
              Dish Name
              <input required name="name" value={formData.name} onChange={handleInputChange} placeholder="Saffron Sea Bass" />
            </label>
            <div className="form-grid">
              <label>
                Price (Rs)
                <input required name="price" type="number" min="1" value={formData.price} onChange={handleInputChange} placeholder="420" />
              </label>
              <label>
                Category
                <input required name="category" value={formData.category} onChange={handleInputChange} placeholder="Mains" list="category-options" />
                <datalist id="category-options">
                  {categories.map((category) => <option key={category} value={category} />)}
                </datalist>
              </label>
            </div>
            <div className="form-grid">
              <label>
                Diet Type
                <select name="dietType" value={formData.dietType} onChange={handleInputChange}>
                  <option value="veg">Veg</option>
                  <option value="non-veg">Non-Veg</option>
                  <option value="vegan">Vegan</option>
                </select>
              </label>
              <label>
                Prep Time
                <input name="preparationTimeMinutes" type="number" min="1" value={formData.preparationTimeMinutes} onChange={handleInputChange} />
              </label>
            </div>
            <label>
              Description
              <textarea name="description" rows="4" value={formData.description} onChange={handleInputChange} placeholder="Describe ingredients, preparation, and texture..." />
            </label>

            <div className="drawer-footer">
              {editingItem && (
                <button type="button" onClick={handleDelete} className="z-button danger">Delete</button>
              )}
              <button type="button" onClick={resetDrawer} className="z-button secondary">Discard</button>
              <button type="submit" disabled={saving} className="z-button primary">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </aside>
      )}
    </div>
  );
};

export default OwnerMenu;
