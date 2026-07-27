import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getSocketUrl } from '../../services/socket';
import { getData, getList, formatOrderId, ORDER_STATUS_LABELS } from '../../utils/apiHelpers';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const restaurantRes = await api.get('/owners/restaurant');
      const restaurant = getData(restaurantRes);
      if (!restaurant?._id) {
        setLoading(false);
        return;
      }
      setRestaurantId(restaurant._id);
      const response = await api.get(`/orders/restaurant/incoming?restaurantId=${restaurant._id}`);
      setOrders(getList(response));
    } catch (error) {
      console.error('Error fetching incoming orders', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let socket;

    import('socket.io-client').then(({ io }) => {
      if (!restaurantId) return;
      socket = io(getSocketUrl());
      socket.emit('join', `restaurant:${restaurantId}`);
      
      socket.on('tender:new_order', (newOrder) => {
        setOrders(prev => [newOrder, ...prev]);
      });

      socket.on('order:status_changed', ({ orderId, status }) => {
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
      });

    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, [restaurantId]);

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) return <div>Loading active orders...</div>;
  if (!restaurantId) return <div>No restaurant linked. Complete onboarding first.</div>;

  return (
    <div className="owner-orders flex-col gap-lg">
      <h1 className="headline-md">Active Orders</h1>
      <div className="flex-col gap-md">
        {orders.map((order) => (
          <div key={order._id} className="order-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)' }}>
            <div className="flex justify-between items-center">
              <h3 className="title-lg">Order {formatOrderId(order)}</h3>
              <span className="label-md" style={{ padding: '4px 12px', borderRadius: 'var(--rounded-full)', backgroundColor: 'var(--color-surface-container)' }}>
                {ORDER_STATUS_LABELS[order.status] || order.status}
              </span>
            </div>

            <div className="order-items" style={{ padding: 'var(--spacing-stack-sm) 0', borderBottom: '1px solid var(--color-surface-dim)' }}>
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between body-md">
                  <span>{item.quantity}x {item.name || 'Item'}</span>
                  <span>₹{item.subtotal || item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center" style={{ marginTop: 'var(--spacing-stack-sm)' }}>
              <div className="body-md" style={{ color: 'var(--color-on-surface-variant)' }}>
                Total: ₹{Math.round(order.totalAmount)} • {order.customerId?.name || 'Customer'}
              </div>
              <div className="flex gap-sm">
                {order.status === 'pending' && (
                  <>
                    <button type="button" className="btn-primary" style={{ backgroundColor: 'var(--color-error)' }} onClick={() => updateStatus(order._id, 'cancelled')}>Reject</button>
                    <button type="button" className="btn-primary" onClick={() => updateStatus(order._id, 'preparing')}>Accept & Prepare</button>
                  </>
                )}
                {order.status === 'preparing' && (
                  <button type="button" className="btn-primary" onClick={() => updateStatus(order._id, 'ready_for_pickup')}>Mark as Ready</button>
                )}
              </div>
            </div>
          </div>
        ))}
        {orders.length === 0 && <p>No active orders.</p>}
      </div>
    </div>
  );
};

export default Orders;
