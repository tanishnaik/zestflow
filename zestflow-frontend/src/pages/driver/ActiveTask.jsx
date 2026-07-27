import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getSocketUrl } from '../../services/socket';
import { getData, formatOrderId, ORDER_STATUS_LABELS } from '../../utils/apiHelpers';

const ActiveTask = () => {
  const [activeTask, setActiveTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchActiveTask();
  }, []);

  useEffect(() => {
    if (!activeTask) return;
    
    let socket;
    import('socket.io-client').then(({ io }) => {
      socket = io(getSocketUrl());
      socket.emit('join', `order:${activeTask._id}`);
      
      socket.on('order:status_changed', (data) => {
        if (data.orderId === activeTask._id) {
          setActiveTask(prev => ({ ...prev, status: data.status }));
        }
      });
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, [activeTask?._id]);

  const fetchActiveTask = async () => {
    try {
      const response = await api.get('/drivers/active-order');
      setActiveTask(getData(response));
    } catch (error) {
      console.error('Error fetching active task', error);
    } finally {
      setLoading(false);
    }
  };

  const completeDelivery = async () => {
    try {
      await api.post(`/drivers/active-order/${activeTask._id}/complete`);
      navigate('/driver/earnings');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to complete delivery');
    }
  };

  if (loading) return <div>Loading active task...</div>;

  if (!activeTask) {
    return (
      <div className="state-panel">
        <h2 className="headline-md">No Active Delivery</h2>
        <p className="body-md">Check available tenders to claim one.</p>
        <button type="button" className="btn-primary" onClick={() => navigate('/driver/tenders')}>View Tenders</button>
      </div>
    );
  }

  return (
    <div className="driver-active-task flex-col gap-md">
      <h1 className="headline-sm">Current Delivery</h1>
      <div className="task-card level-1 flex-col gap-md" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)' }}>
        <div className="flex justify-between items-center" style={{ borderBottom: '1px solid var(--color-surface-dim)', paddingBottom: 'var(--spacing-stack-sm)' }}>
          <h3 className="title-lg">Order {formatOrderId(activeTask)}</h3>
          <span className="label-md" style={{ padding: '4px 12px', borderRadius: 'var(--rounded-full)', backgroundColor: 'var(--color-surface-container)' }}>
            {ORDER_STATUS_LABELS[activeTask.status] || activeTask.status}
          </span>
        </div>

        <div className="flex-col gap-sm">
          <h4 className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>PICKUP FROM</h4>
          <p className="body-md">{activeTask.restaurantId?.name}</p>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>{activeTask.restaurantId?.address?.fullAddress}</p>
        </div>

        <div className="flex-col gap-sm" style={{ borderBottom: '1px solid var(--color-surface-dim)', paddingBottom: 'var(--spacing-stack-sm)' }}>
          <h4 className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>DELIVER TO</h4>
          <p className="body-md">{activeTask.deliveryAddress?.fullAddress}, {activeTask.deliveryAddress?.city}</p>
        </div>

        <div className="flex justify-between body-md">
          <span>Delivery fee</span>
          <strong>₹{activeTask.deliveryFee}</strong>
        </div>

        {activeTask.status === 'out_for_delivery' && (
          <button type="button" className="btn-primary" style={{ width: '100%', backgroundColor: 'var(--color-secondary)' }} onClick={completeDelivery}>Mark Delivered</button>
        )}
      </div>
    </div>
  );
};

export default ActiveTask;
