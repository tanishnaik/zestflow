import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const PendingReview = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await api.get('/owners/restaurant');
        setRestaurant(getData(response));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, []);

  if (loading) return <div>Loading status...</div>;

  const isPending = restaurant?.status === 'pending_approval';
  const isRejected = restaurant?.status === 'rejected';

  return (
    <div className="pending-review-page" style={{ maxWidth: '720px', margin: '0 auto', textAlign: 'center' }}>
      <span className="material-symbols-outlined" style={{ fontSize: '72px', color: 'var(--color-primary)', opacity: 0.7 }}>restaurant</span>
      <h1 className="headline-md" style={{ marginTop: '24px' }}>
        {isPending ? 'Application Under Review' : isRejected ? 'Application Rejected' : 'Restaurant Active'}
      </h1>
      <p className="body-lg" style={{ color: 'var(--color-on-surface-variant)', marginTop: '12px' }}>
        {isPending && `"${restaurant?.name}" is being reviewed by our regional curation team. This typically takes 24–48 hours.`}
        {isRejected && `Your application was not approved. Reason: ${restaurant?.rejectionReason || 'Does not meet editorial standards.'}`}
        {!isPending && !isRejected && 'Your restaurant is live and accepting orders.'}
      </p>

      <div className="level-1" style={{ marginTop: 'var(--spacing-stack-xl)', padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-xl)', textAlign: 'left' }}>
        <h3 className="title-lg" style={{ marginBottom: '16px' }}>Submission Details</h3>
        <p className="body-md"><strong>Name:</strong> {restaurant?.name || '—'}</p>
        <p className="body-md" style={{ marginTop: '8px' }}><strong>Cuisine:</strong> {restaurant?.cuisineType || '—'}</p>
        <p className="body-md" style={{ marginTop: '8px' }}><strong>Location:</strong> {restaurant?.address?.fullAddress || '—'}</p>
        <p className="body-md" style={{ marginTop: '8px' }}><strong>Status:</strong> {restaurant?.status}</p>
      </div>

      {!isPending && (
        <Link to="/owner/dashboard" className="btn-primary" style={{ display: 'inline-block', marginTop: 'var(--spacing-stack-lg)', textDecoration: 'none' }}>
          Go to Dashboard
        </Link>
      )}
    </div>
  );
};

export default PendingReview;
