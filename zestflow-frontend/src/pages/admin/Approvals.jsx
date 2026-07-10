import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const AdminApprovals = ({ type }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPending();
  }, [type]);

  const fetchPending = async () => {
    try {
      setLoading(true);
      setError('');
      // type can be 'restaurants' or 'drivers'
      const response = await api.get(`/admin/approvals/${type}`);
      setItems(response.data.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch pending approvals');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.post(`/admin/approvals/${type}/${id}/approve`);
      setItems(items.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Approval failed');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.post(`/admin/approvals/${type}/${id}/reject`);
      setItems(items.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Rejection failed');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="font-label-md text-on-surface-variant animate-pulse">Loading queue...</p>
      </div>
    );
  }

  const isRestaurants = type === 'restaurants';

  return (
    <div className="z-panel approvals-panel max-w-[1280px] mx-auto flex flex-col gap-8">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-label-sm text-[12px] font-semibold text-primary tracking-widest uppercase mb-2">Queue Management</p>
          <h2 className="font-display-lg text-[48px] leading-[56px] tracking-tight text-on-background">Approval Queue</h2>
          <p className="font-body-md text-[16px] text-on-surface-variant mt-2 max-w-xl">
            Review and curate incoming applications from premium culinary partners. High editorial standards must be maintained.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-surface-container px-4 py-2 rounded-full flex items-center gap-2 border border-outline-variant/20">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            <span className="font-label-sm text-[12px] font-semibold text-on-surface uppercase tracking-wider">{items.length} Pending</span>
          </div>
        </div>
      </header>

      {error && (
        <div className="p-4 bg-error-container text-error rounded-lg">
          {error}
        </div>
      )}

      {/* DARK THEMED HIGH-FOCUS TABLE SECTION */}
      <section className="approval-table bg-inverse-surface rounded-[24px] overflow-hidden shadow-xl flex flex-col relative border border-inverse-on-surface/5">
        <div className="px-6 py-5 border-b border-inverse-on-surface/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-inverse-surface">
          <h3 className="font-headline-sm text-[24px] text-inverse-on-surface">Pending {isRestaurants ? 'Partners' : 'Drivers'}</h3>
        </div>

        <div className="overflow-x-auto dark-scroll">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-inverse-on-surface/10 bg-inverse-surface/50">
                <th className="px-6 py-4 font-headline-sm text-[16px] font-medium text-inverse-on-surface/70 w-1/3">
                  {isRestaurants ? 'Restaurant & Owner' : 'Driver Name'}
                </th>
                <th className="px-6 py-4 font-headline-sm text-[16px] font-medium text-inverse-on-surface/70">
                  {isRestaurants ? 'Location / Concept' : 'Contact Info'}
                </th>
                <th className="px-6 py-4 font-headline-sm text-[16px] font-medium text-inverse-on-surface/70 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="font-body-md text-inverse-on-surface">
              {items.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-6 py-10 text-center text-inverse-on-surface/50">
                    No pending applications at this time.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="border-b border-inverse-on-surface/5 hover:bg-inverse-on-surface/5 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-inverse-on-surface/10 flex-shrink-0 bg-inverse-on-surface/10 flex items-center justify-center">
                          {isRestaurants && item.coverImage ? (
                            <img src={item.coverImage} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="material-symbols-outlined text-inverse-on-surface/40 text-[24px]">
                              {isRestaurants ? 'restaurant' : 'local_shipping'}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="font-title-lg text-[18px] text-inverse-on-surface group-hover:text-primary-fixed-dim transition-colors">
                            {item.name}
                          </p>
                          <p className="font-label-sm text-[12px] text-inverse-on-surface/60 mt-1">
                            {isRestaurants ? item.ownerId?.name || item.ownerId?.email || 'Restaurant owner' : item.vehicleType || 'Delivery partner'} | Applied recently
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <p className="font-body-md text-inverse-on-surface/90">
                        {isRestaurants ? item.address?.city || item.address?.fullAddress || 'No city provided' : item.email}
                      </p>
                      <p className="font-label-sm text-[12px] text-inverse-on-surface/50 mt-1">
                        {isRestaurants ? item.cuisineType || item.tagline || 'No concept provided' : item.phone || 'No phone provided'}
                      </p>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleReject(item._id)}
                          aria-label="Reject"
                          className="w-10 h-10 rounded-full border border-inverse-on-surface/20 flex items-center justify-center text-inverse-on-surface/70 hover:text-error hover:border-error hover:bg-error/10 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[20px]">close</span>
                        </button>
                        <button
                          onClick={() => handleApprove(item._id)}
                          className="px-5 py-2 rounded-full bg-primary-fixed text-on-primary-fixed font-label-md text-[14px] font-semibold hover:bg-primary-fixed-dim transition-colors shadow-[0_4px_14px_rgba(255,181,156,0.15)] flex items-center gap-2"
                        >
                          <span className="material-symbols-outlined text-[18px]">check</span>
                          Approve
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminApprovals;
