import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { getData, flattenMenu, getRestaurantCuisines } from '../../utils/apiHelpers';

const RestaurantDetail = () => {
  const { id } = useParams();
  const { addToCart, cart } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    fetchRestaurantData();
  }, [id]);

  const fetchRestaurantData = async () => {
    try {
      const resData = await api.get(`/restaurants/${id}`);
      setRestaurant(getData(resData));

      const menuData = await api.get(`/menu?restaurantId=${id}`);
      setMenuItems(flattenMenu(getData(menuData)));
    } catch (error) {
      console.error('Error fetching restaurant details', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', ...new Set(menuItems.map((item) => item.category))];

  if (loading) return <div>Loading restaurant details...</div>;
  if (!restaurant) return <div>Restaurant not found</div>;

  const cartCount = cart.restaurantId === restaurant._id
    ? cart.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <div className="restaurant-detail">
      <div className="hero-banner" style={{ height: '300px', backgroundColor: 'var(--color-surface-dim)', borderRadius: 'var(--rounded-2xl)', overflow: 'hidden', marginBottom: 'var(--spacing-stack-lg)', backgroundImage: restaurant.coverImage ? `url(${restaurant.coverImage})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }} />

      <div className="header-info flex justify-between items-center" style={{ marginBottom: 'var(--spacing-stack-xl)' }}>
        <div>
          <h1 className="display-lg">{restaurant.name}</h1>
          <p className="body-lg" style={{ color: 'var(--color-on-surface-variant)' }}>{getRestaurantCuisines(restaurant)} • {restaurant.address?.city || 'Mumbai'}</p>
        </div>
        <div className="rating level-1 flex-col items-center justify-center" style={{ width: '80px', height: '80px', borderRadius: 'var(--rounded-xl)' }}>
          <span className="title-lg" style={{ color: 'var(--color-secondary)' }}>{restaurant.avgRating || '4.5'}</span>
          <span className="label-sm">★</span>
        </div>
      </div>

      <div className="sticky-nav flex gap-md" style={{ overflowX: 'auto', paddingBottom: 'var(--spacing-stack-md)', marginBottom: 'var(--spacing-stack-lg)', borderBottom: '1px solid var(--color-surface-dim)', position: 'sticky', top: 0, backgroundColor: 'rgba(251, 247, 241, 0.9)', backdropFilter: 'blur(10px)', zIndex: 10 }}>
        {categories.map((cat) => (
          <button
            key={cat}
            className="label-md"
            onClick={() => setActiveCategory(cat)}
            style={{
              padding: '8px 24px',
              borderRadius: 'var(--rounded-full)',
              border: `1px solid ${activeCategory === cat ? 'transparent' : 'rgba(30, 27, 24, 0.2)'}`,
              backgroundColor: activeCategory === cat ? 'var(--color-ink)' : 'transparent',
              color: activeCategory === cat ? 'var(--color-on-primary)' : 'var(--color-on-surface)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="menu-list flex-col gap-lg">
        {categories.filter((c) => c !== 'All').map((cat) => {
          if (activeCategory !== 'All' && activeCategory !== cat) return null;
          const itemsInCategory = menuItems.filter((i) => i.category === cat);
          if (itemsInCategory.length === 0) return null;

          return (
            <div key={cat} className="menu-category">
              <h2 className="headline-sm" style={{ marginBottom: 'var(--spacing-stack-md)' }}>{cat}</h2>
              <div className="grid flex-col gap-md">
                {itemsInCategory.map((item) => (
                  <div key={item._id} className="menu-item-card level-1 flex justify-between" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)' }}>
                    <div className="item-info" style={{ flex: 1 }}>
                      <div className="flex items-center gap-sm" style={{ marginBottom: '4px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '2px', border: `1px solid ${item.dietType === 'veg' ? 'var(--color-secondary)' : 'var(--color-error)'}` }}>
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', margin: '2px', backgroundColor: item.dietType === 'veg' ? 'var(--color-secondary)' : 'var(--color-error)' }} />
                        </div>
                        <h3 className="title-lg" style={{ fontFamily: 'var(--font-sans)' }}>{item.name}</h3>
                      </div>
                      <p className="body-md" style={{ color: 'var(--color-on-surface-variant)', marginBottom: '8px' }}>₹{item.price}</p>
                      <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>{item.description}</p>
                    </div>
                    <div className="item-action flex-col items-end justify-between" style={{ width: '120px', marginLeft: 'var(--spacing-stack-md)' }}>
                      <div className="item-image" style={{ width: '120px', height: '120px', borderRadius: 'var(--rounded)', backgroundColor: 'var(--color-surface-dim)', backgroundImage: item.image ? `url(${item.image})` : 'none', backgroundSize: 'cover' }} />
                      <button className="btn-primary" onClick={() => addToCart(restaurant._id, item)} style={{ marginTop: '-20px', position: 'relative', zIndex: 1, padding: '8px 24px', backgroundColor: 'var(--color-surface)', color: 'var(--color-primary)', border: '1px solid var(--color-primary-container)' }}>ADD</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {cartCount > 0 && (
        <Link to="/customer/cart" className="floating-cart-btn btn-primary" style={{ position: 'fixed', bottom: '24px', right: '24px', textDecoration: 'none', zIndex: 50, boxShadow: '0 20px 40px rgba(30,27,24,0.12)' }}>
          View Bag ({cartCount})
        </Link>
      )}
    </div>
  );
};

export default RestaurantDetail;
