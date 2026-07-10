import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getList } from '../../utils/apiHelpers';

const Payouts = () => {
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayouts();
  }, []);

  const fetchPayouts = async () => {
    try {
      const response = await api.get('/payouts/admin');
      setPayouts(getList(response));
    } catch (error) {
      console.error('Error fetching payouts', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, action) => {
    try {
      await api.post(`/payouts/admin/${id}/${action}`);
      alert(`Payout ${action}d successfully`);
      fetchPayouts();
    } catch (error) {
      alert(error.response?.data?.message || `Failed to ${action} payout`);
    }
  };

  if (loading) return <div>Loading payout requests...</div>;

  return (
    <div className="admin-payouts flex-col gap-lg">
      <h1 className="headline-sm">Payout Requests</h1>
      
      <div className="table-container level-1" style={{ borderRadius: 'var(--rounded-xl)', padding: 'var(--spacing-stack-md)' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-surface-dim)' }}>
              <th style={{ padding: '12px' }}>User</th>
              <th style={{ padding: '12px' }}>Role</th>
              <th style={{ padding: '12px' }}>Amount</th>
              <th style={{ padding: '12px' }}>Status</th>
              <th style={{ padding: '12px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {payouts.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '24px', textAlign: 'center' }}>No pending payouts.</td></tr>
            ) : (
              payouts.map(p => (
                <tr key={p._id} style={{ borderBottom: '1px solid var(--color-surface-dim)' }}>
                  <td style={{ padding: '12px' }}>{p.userId?.name || 'Unknown'} <br/><small>{p.userId?.email}</small></td>
                  <td style={{ padding: '12px' }}>{p.userRole}</td>
                  <td style={{ padding: '12px' }}>₹{p.amount}</td>
                  <td style={{ padding: '12px' }}>{p.status}</td>
                  <td style={{ padding: '12px' }}>
                    {p.status === 'pending' && (
                      <div className="flex gap-sm">
                        <button className="btn-primary" onClick={() => handleStatusUpdate(p._id, 'approve')}>Approve</button>
                        <button className="btn-primary" style={{ backgroundColor: 'var(--color-error)' }} onClick={() => handleStatusUpdate(p._id, 'reject')}>Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Payouts;
