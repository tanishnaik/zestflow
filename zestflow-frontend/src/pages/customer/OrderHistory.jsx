import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getList, formatOrderId, ORDER_STATUS_LABELS } from '../../utils/apiHelpers';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders/my-orders');
      setOrders(getList(response));
    } catch (error) {
      console.error('Error fetching orders', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading orders...</div>;

  return (
    <div className="order-history flex-col gap-md">
      <h1 className="headline-sm">Your Orders</h1>
      {orders.length === 0 ? (
        <div className="state-panel">
          <p>You haven&apos;t placed any orders yet.</p>
          <Link to="/customer" className="btn-primary" style={{ textDecoration: 'none' }}>Browse Restaurants</Link>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order._id} className="order-card level-1" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-stack-sm)' }}>
              <h3 className="title-lg">Order {formatOrderId(order)}</h3>
              <span className="label-md" style={{ padding: '4px 12px', borderRadius: 'var(--rounded-full)', backgroundColor: 'var(--color-surface-container)' }}>
                {(ORDER_STATUS_LABELS[order.status] || order.status).toUpperCase()}
              </span>
            </div>
            <p className="body-md" style={{ color: 'var(--color-on-surface-variant)', marginBottom: 'var(--spacing-stack-sm)' }}>
              {order.restaurantId?.name || 'Restaurant'}
            </p>
            <div className="order-items flex-col gap-sm">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between body-md">
                  <span>{item.quantity} x {item.name || 'Item'}</span>
                  <span>₹{item.subtotal || item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center" style={{ marginTop: 'var(--spacing-stack-md)', paddingTop: 'var(--spacing-stack-md)', borderTop: '1px solid var(--color-surface-dim)' }}>
              <strong className="title-lg">Total: ₹{Math.round(order.totalAmount)}</strong>
              <Link to={`/customer/orders/${order._id}`} className="btn-primary" style={{ padding: '6px 16px', textDecoration: 'none' }}>Track Order</Link>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default OrderHistory;
