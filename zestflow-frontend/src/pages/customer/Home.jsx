import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import api from '../../services/api';
import { getList, getRestaurantCuisines } from '../../utils/apiHelpers';

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const response = await api.get('/restaurants');
      setRestaurants(getList(response));
    } catch (error) {
      console.error('Error fetching restaurants', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRestaurants = restaurants.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    getRestaurantCuisines(r).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="customer-home">
      <div className="hero-section flex-col items-center justify-center gap-md" style={{ textAlign: 'center', marginBottom: 'var(--spacing-stack-xl)' }}>
        <div className="location-pill level-2 flex items-center gap-sm" style={{ padding: '8px 16px', borderRadius: 'var(--rounded-full)', display: 'inline-flex' }}>
          <MapPin size={18} color="var(--color-primary)" />
          <span className="label-md">Delivering to: <strong style={{ color: 'var(--color-primary)' }}>Mumbai</strong></span>
        </div>
        <h1 className="display-lg">Discover the best culinary<br />experiences around you.</h1>

        <div className="search-bar flex items-center level-1" style={{ width: '100%', maxWidth: '600px', padding: '12px 24px', borderRadius: 'var(--rounded-full)', marginTop: 'var(--spacing-stack-md)' }}>
          <Search size={20} color="var(--color-on-surface-variant)" style={{ marginRight: '12px' }} />
          <input
            type="text"
            placeholder="Search for restaurants or cuisines..."
            className="body-md"
            style={{ border: 'none', outline: 'none', width: '100%', background: 'transparent' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <section>
        <h2 className="headline-sm" style={{ marginBottom: 'var(--spacing-stack-lg)' }}>Curated for you</h2>
        {loading ? (
          <p>Loading curated restaurants...</p>
        ) : (
          <div className="restaurant-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--spacing-gutter)' }}>
            {filteredRestaurants.map((restaurant) => (
              <Link to={`/customer/restaurant/${restaurant._id}`} key={restaurant._id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="restaurant-card level-1" style={{ borderRadius: 'var(--rounded-xl)', overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.2s ease', height: '100%' }}>
                  <div className="card-image" style={{ height: '200px', backgroundColor: 'var(--color-surface-dim)', backgroundImage: restaurant.coverImage ? `url(${restaurant.coverImage})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
                    {!restaurant.coverImage && <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-on-surface-variant)' }}>No Image</div>}
                  </div>
                  <div className="card-content" style={{ padding: 'var(--spacing-stack-md)' }}>
                    <h3 className="title-lg" style={{ fontFamily: 'var(--font-serif)', marginBottom: '4px' }}>{restaurant.name}</h3>
                    <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>{getRestaurantCuisines(restaurant)} • {restaurant.avgRating || '4.5'}★</p>
                    <div className="flex items-center gap-sm" style={{ marginTop: 'var(--spacing-stack-sm)' }}>
                      <span className="label-sm" style={{ padding: '4px 8px', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--rounded)' }}>{restaurant.deliveryTimeMin || 30}-{restaurant.deliveryTimeMax || 40} min</span>
                      {restaurant.tier === 'premium' && (
                        <span className="label-sm" style={{ padding: '4px 8px', backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-on-primary-fixed)', borderRadius: 'var(--rounded-full)' }}>Premium</span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
            {filteredRestaurants.length === 0 && !loading && (
              <p>No restaurants found matching your criteria.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
