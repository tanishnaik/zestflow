import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';
import { getSocketUrl } from '../../services/socket';
import { getData, formatOrderId, ORDER_STATUS_LABELS, ORDER_TRACKING_STEPS } from '../../utils/apiHelpers';

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
    
    let socket;
    import('socket.io-client').then(({ io }) => {
      socket = io(getSocketUrl());
      socket.emit('join', `order:${id}`);
      
      socket.on('order:status_changed', (data) => {
        if (data.orderId === id) {
          setOrder(prev => ({ ...prev, status: data.status }));
        }
      });
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await api.get(`/orders/${id}`);
      setOrder(getData(response));
    } catch (error) {
      console.error('Error fetching order', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="state-panel"><p>Loading order status...</p></div>;
  if (!order) return <div className="state-panel"><h2>Order not found</h2><Link to="/customer/orders">Back to orders</Link></div>;

  const currentStepIndex = ORDER_TRACKING_STEPS.indexOf(order.status);
  const isDelivered = order.status === 'delivered';
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="order-tracking-page" style={{ maxWidth: '720px', margin: '0 auto' }}>
      <header style={{ marginBottom: 'var(--spacing-stack-xl)', textAlign: 'center' }}>
        <p className="label-sm" style={{ color: 'var(--color-primary)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Live Tracking</p>
        <h1 className="headline-md" style={{ marginTop: '8px' }}>{formatOrderId(order)}</h1>
        <p className="body-lg" style={{ color: 'var(--color-on-surface-variant)', marginTop: '8px' }}>
          {isCancelled ? 'This order was cancelled' : isDelivered ? 'Delivered successfully' : ORDER_STATUS_LABELS[order.status] || order.status}
        </p>
      </header>

      <div className="tracking-map level-1" style={{ borderRadius: 'var(--rounded-2xl)', padding: 'var(--spacing-stack-xl)', marginBottom: 'var(--spacing-stack-lg)', textAlign: 'center', minHeight: '200px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
        <span className="material-symbols-outlined pulse-dot" style={{ fontSize: '48px', color: 'var(--color-primary)', background: 'rgba(155,49,0,0.1)', borderRadius: '50%', padding: '16px' }}>delivery_dining</span>
        <p className="title-lg">{order.restaurantId?.name || 'Restaurant'}</p>
        <p className="body-md" style={{ color: 'var(--color-on-surface-variant)' }}>{order.deliveryAddress?.fullAddress}</p>
        {order.driverId && (
          <p className="label-md" style={{ marginTop: '8px' }}>Driver: {order.driverId.name} • {order.driverId.phone}</p>
        )}
      </div>

      {!isCancelled && (
        <div className="tracking-steps level-1" style={{ borderRadius: 'var(--rounded-xl)', padding: 'var(--spacing-stack-lg)' }}>
          {ORDER_TRACKING_STEPS.map((step, index) => {
            const done = currentStepIndex >= index;
            const active = currentStepIndex === index;
            return (
              <div key={step} className="flex items-start gap-md" style={{ marginBottom: index < ORDER_TRACKING_STEPS.length - 1 ? '24px' : 0 }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: done ? 'var(--color-primary)' : 'var(--color-surface-container)', color: done ? '#fff' : 'var(--color-on-surface-variant)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: active ? '0 0 0 4px rgba(155,49,0,0.2)' : 'none' }}>
                  {done ? '✓' : index + 1}
                </div>
                <div>
                  <p className="title-lg" style={{ opacity: done ? 1 : 0.5 }}>{ORDER_STATUS_LABELS[step]}</p>
                  {active && !isDelivered && <p className="label-md" style={{ color: 'var(--color-primary)' }}>In progress...</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="level-1" style={{ borderRadius: 'var(--rounded-xl)', padding: 'var(--spacing-stack-md)', marginTop: 'var(--spacing-stack-lg)' }}>
        <h3 className="title-lg" style={{ marginBottom: '12px' }}>Order Items</h3>
        {order.items?.map((item, idx) => (
          <div key={idx} className="flex justify-between body-md" style={{ marginBottom: '8px' }}>
            <span>{item.quantity}x {item.name}</span>
            <span>₹{item.subtotal || item.price * item.quantity}</span>
          </div>
        ))}
        <div className="flex justify-between title-lg" style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--color-outline-variant)' }}>
          <span>Total</span>
          <span style={{ color: 'var(--color-primary)' }}>₹{Math.round(order.totalAmount)}</span>
        </div>
      </div>

      <Link to="/customer/orders" className="btn-primary" style={{ display: 'inline-block', marginTop: 'var(--spacing-stack-lg)', textDecoration: 'none' }}>View All Orders</Link>
    </div>
  );
};

export default OrderTracking;
