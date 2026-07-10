import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getList } from '../../utils/apiHelpers';

const Tenders = () => {
  const [tenders, setTenders] = useState([]);
  const [online, setOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      const profileRes = await api.get('/drivers/profile');
      const profile = profileRes.data?.data;
      setOnline(profile?.onlineStatus === 'online');
      if (profile?.onlineStatus === 'online') await fetchTenders();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTenders = async () => {
    try {
      const response = await api.get('/drivers/tenders');
      setTenders(getList(response));
    } catch (error) {
      console.error('Error fetching tenders', error);
    }
  };

  const toggleOnline = async () => {
    try {
      const response = await api.put('/drivers/status');
      const status = response.data?.data?.onlineStatus;
      setOnline(status === 'online');
      if (status === 'online') {
        await api.post('/drivers/location', { lat: 19.0760, lng: 72.8777 });
        fetchTenders();
      } else {
        setTenders([]);
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Could not toggle status');
    }
  };

  const claimOrder = async (orderId) => {
    try {
      await api.post(`/drivers/tenders/${orderId}/claim`);
      navigate('/driver/active');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to claim order');
      fetchTenders();
    }
  };

  if (loading) return <div>Searching for deliveries...</div>;

  return (
    <div className="driver-tenders flex-col gap-md">
      <div className="flex justify-between items-center">
        <h1 className="headline-sm">Available Deliveries</h1>
        <button type="button" className="btn-primary" style={{ padding: '8px 16px', fontSize: '14px', background: online ? 'var(--color-secondary)' : undefined }} onClick={toggleOnline}>
          {online ? 'Online' : 'Go Online'}
        </button>
      </div>

      {!online ? (
        <div className="state-panel" style={{ minHeight: '40vh' }}>
          <p className="body-md">Go online to see available delivery tenders in your area.</p>
        </div>
      ) : tenders.length === 0 ? (
        <div className="state-panel" style={{ minHeight: '40vh' }}>
          <p className="body-md">No new deliveries right now. Check back soon.</p>
        </div>
      ) : (
        tenders.map((tender) => (
          <div key={tender._id} className="tender-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)' }}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="title-lg">₹{tender.deliveryFee}</h3>
                <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Estimated earning</p>
              </div>
              <span className="label-sm" style={{ padding: '4px 8px', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--rounded)' }}>~ {tender.distance} km</span>
            </div>
            <div className="flex-col gap-sm" style={{ margin: '8px 0' }}>
              <p className="body-md"><strong>Pickup:</strong> {tender.restaurantName}</p>
              <p className="body-md"><strong>Dropoff:</strong> {tender.dropoffArea}</p>
            </div>
            <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={() => claimOrder(tender._id)}>Accept Delivery</button>
          </div>
        ))
      )}
    </div>
  );
};

export default Tenders;
