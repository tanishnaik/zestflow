import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);
  const [totals, setTotals] = useState(null);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: 'Home', fullAddress: '', city: '', pincode: '' });
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    fetchAddresses();
  }, [user]);

  const fetchAddresses = async () => {
    if (!user) return;
    try {
      const response = await api.get('/customers/profile/addresses');
      const list = getData(response) || [];
      setAddresses(list);
      if (list.length > 0) {
        const defaultAddr = list.find((a) => a.isDefault) || list[0];
        setSelectedAddress(defaultAddr._id);
      } else {
        setShowAddressForm(true);
      }
    } catch (error) {
      console.error('Error fetching addresses', error);
    }
  };

  useEffect(() => {
    const validate = async () => {
      if (!cart.restaurantId || cart.items.length === 0) return;
      try {
        const response = await api.post('/orders/validate-cart', {
          restaurantId: cart.restaurantId,
          items: cart.items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
        });
        setTotals(getData(response));
      } catch (error) {
        console.error('Cart validation failed', error);
      }
    };
    validate();
  }, [cart]);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const payload = { ...newAddress, isDefault: addresses.length === 0 };
      await api.post('/customers/profile/addresses', payload);
      await fetchAddresses();
      setShowAddressForm(false);
      setNewAddress({ label: 'Home', fullAddress: '', city: '', pincode: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save address');
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      alert('Please select an address');
      return;
    }

    const addressData = addresses.find((a) => a._id === selectedAddress);

    try {
      setLoading(true);
      const orderPayload = {
        restaurantId: cart.restaurantId,
        items: cart.items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
        deliveryAddress: {
          label: addressData.label,
          fullAddress: addressData.fullAddress,
          city: addressData.city,
          pincode: addressData.pincode,
        },
        paymentMethod,
      };

      const response = await api.post('/orders', orderPayload);
      const order = getData(response);
      clearCart();
      navigate(`/customer/orders/${order._id}`);
    } catch (error) {
      console.error('Error placing order', error);
      alert(error.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="state-panel">
        <h2 className="headline-md">Your cart is empty</h2>
        <button type="button" className="btn-primary" onClick={() => navigate('/customer')}>Browse Restaurants</button>
      </div>
    );
  }

  const displayTotal = totals?.totalAmount ?? cartTotal;

  return (
    <div className="checkout-page flex gap-lg" style={{ flexWrap: 'wrap' }}>
      <div className="checkout-details" style={{ flex: '2 1 360px' }}>
        <h1 className="headline-sm" style={{ marginBottom: 'var(--spacing-stack-lg)' }}>Checkout</h1>

        <section className="level-1" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)', marginBottom: 'var(--spacing-stack-md)' }}>
          <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-stack-sm)' }}>
            <h2 className="title-lg">Delivery Address</h2>
            {!showAddressForm && (
              <button type="button" onClick={() => setShowAddressForm(true)} className="label-md" style={{ color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer' }}>+ Add New</button>
            )}
          </div>
          
          {addresses.map((addr) => (
            <div key={addr._id} className="flex items-center gap-sm" style={{ marginBottom: '8px' }}>
              <input type="radio" id={addr._id} name="address" checked={selectedAddress === addr._id} onChange={() => setSelectedAddress(addr._id)} />
              <label htmlFor={addr._id} className="body-md">
                <strong>{addr.label}:</strong> {addr.fullAddress}, {addr.city} - {addr.pincode}
              </label>
            </div>
          ))}

          {showAddressForm && (
            <form onSubmit={handleSaveAddress} className="flex-col gap-sm" style={{ marginTop: '16px', padding: '16px', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--rounded)' }}>
              <div className="flex gap-sm">
                <input required placeholder="Label (Home/Office)" value={newAddress.label} onChange={e => setNewAddress({...newAddress, label: e.target.value})} style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid var(--color-surface-dim)' }} />
              </div>
              <input required placeholder="Full Address" value={newAddress.fullAddress} onChange={e => setNewAddress({...newAddress, fullAddress: e.target.value})} style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--color-surface-dim)' }} />
              <div className="flex gap-sm">
                <input required placeholder="City" value={newAddress.city} onChange={e => setNewAddress({...newAddress, city: e.target.value})} style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid var(--color-surface-dim)' }} />
                <input required placeholder="Pincode" value={newAddress.pincode} onChange={e => setNewAddress({...newAddress, pincode: e.target.value})} style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid var(--color-surface-dim)' }} />
              </div>
              <div className="flex justify-between" style={{ marginTop: '8px' }}>
                <button type="button" onClick={() => setShowAddressForm(false)} className="btn-primary" style={{ backgroundColor: 'transparent', color: 'var(--color-on-surface)', border: '1px solid var(--color-surface-dim)' }}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={savingAddress}>{savingAddress ? 'Saving...' : 'Save Address'}</button>
              </div>
            </form>
          )}
        </section>

        <section className="level-1" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)' }}>
          <h2 className="title-lg" style={{ marginBottom: 'var(--spacing-stack-sm)' }}>Payment Method</h2>
          <div className="flex gap-md" style={{ flexWrap: 'wrap' }}>
            {['cod', 'upi', 'card'].map((method) => (
              <label key={method} className="flex items-center gap-sm body-md">
                <input type="radio" name="payment" checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} />
                {method === 'cod' ? 'Cash on Delivery' : method.toUpperCase()}
              </label>
            ))}
          </div>
        </section>
      </div>

      <div className="order-summary level-1" style={{ flex: '1 1 280px', padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)', height: 'fit-content' }}>
        <h2 className="title-lg" style={{ marginBottom: 'var(--spacing-stack-md)' }}>Order Summary</h2>
        <div className="items-list flex-col gap-sm" style={{ marginBottom: 'var(--spacing-stack-md)', borderBottom: '1px solid var(--color-surface-dim)', paddingBottom: 'var(--spacing-stack-md)' }}>
          {cart.items.map((item) => (
            <div key={item.menuItemId} className="flex justify-between items-center">
              <div className="body-md">{item.name} x {item.quantity}</div>
              <div className="body-md">₹{item.price * item.quantity}</div>
            </div>
          ))}
        </div>
        {totals && (
          <>
            <div className="flex justify-between body-md" style={{ marginBottom: '4px' }}>
              <span>Delivery</span><span>₹{totals.deliveryFee}</span>
            </div>
            <div className="flex justify-between body-md" style={{ marginBottom: '4px' }}>
              <span>Taxes</span><span>₹{Math.round(totals.taxes)}</span>
            </div>
          </>
        )}
        <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-stack-lg)', marginTop: 'var(--spacing-stack-md)' }}>
          <strong className="title-lg">Total</strong>
          <strong className="title-lg" style={{ color: 'var(--color-primary)' }}>₹{Math.round(displayTotal)}</strong>
        </div>
        <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={handlePlaceOrder} disabled={loading || !selectedAddress}>
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
};

export default Checkout;
