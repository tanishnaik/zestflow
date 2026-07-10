import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const Earnings = () => {
  const [analytics, setAnalytics] = useState(null);
  const [payoutSummary, setPayoutSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, payoutRes] = await Promise.all([
          api.get('/drivers/analytics'),
          api.get('/payouts/summary'),
        ]);
        setAnalytics(getData(analyticsRes));
        setPayoutSummary(getData(payoutRes));
      } catch (error) {
        console.error('Error fetching earnings', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleWithdrawal = async () => {
    try {
      setLoading(true);
      await api.post('/payouts/request-withdrawal');
      alert('Withdrawal request submitted successfully!');
      // Refresh
      const [analyticsRes, payoutRes] = await Promise.all([
        api.get('/drivers/analytics'),
        api.get('/payouts/summary'),
      ]);
      setAnalytics(getData(analyticsRes));
      setPayoutSummary(getData(payoutRes));
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to request withdrawal');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading earnings...</div>;

  return (
    <div className="driver-earnings flex-col gap-md">
      <h1 className="headline-sm">Earnings Overview</h1>
      <div className="earnings-hero level-1 flex-col items-center justify-center gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)', backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)', position: 'relative' }}>
        <p className="label-md">Lifetime Earnings</p>
        <h2 className="display-lg" style={{ color: 'inherit' }}>₹{analytics?.totalEarnings || payoutSummary?.lifetimeEarnings || 0}</h2>
        
        {((payoutSummary?.availableBalance || analytics?.availableBalance || 0) > 0) && (
          <button 
            type="button" 
            className="btn-primary" 
            style={{ position: 'absolute', bottom: '16px', right: '16px', backgroundColor: 'var(--color-on-primary-container)', color: 'var(--color-primary-container)' }}
            onClick={handleWithdrawal}
          >
            Request Withdrawal
          </button>
        )}
      </div>

      <div className="stats-grid flex gap-md" style={{ flexWrap: 'wrap' }}>
        <div className="stat-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)', flex: '1 1 140px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Available Balance</p>
          <h3 className="title-lg">₹{payoutSummary?.availableBalance || analytics?.availableBalance || 0}</h3>
        </div>
        <div className="stat-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)', flex: '1 1 140px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Deliveries</p>
          <h3 className="title-lg">{analytics?.totalDeliveries || 0}</h3>
        </div>
        <div className="stat-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)', flex: '1 1 140px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Rating</p>
          <h3 className="title-lg">{analytics?.averageRating || 'N/A'} ★</h3>
        </div>
        <div className="stat-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)', flex: '1 1 140px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Today</p>
          <h3 className="title-lg">₹{payoutSummary?.today || 0}</h3>
        </div>
      </div>
    </div>
  );
};

export default Earnings;
