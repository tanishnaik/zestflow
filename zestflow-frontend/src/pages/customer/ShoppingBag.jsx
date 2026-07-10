import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const ShoppingBag = () => {
  const { cart, cartTotal, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (cart.items.length === 0) {
    return (
      <div className="state-panel">
        <span className="material-symbols-outlined state-icon">shopping_bag</span>
        <h2>Your bag is empty</h2>
        <p>Add dishes from a restaurant to begin your culinary journey.</p>
        <Link to="/customer" className="btn-primary" style={{ textDecoration: 'none' }}>Discover Restaurants</Link>
      </div>
    );
  }

  return (
    <div className="shopping-bag-page" style={{ maxWidth: '960px', margin: '0 auto' }}>
      <header style={{ marginBottom: 'var(--spacing-stack-lg)' }}>
        <p className="label-sm" style={{ color: 'var(--color-primary)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>Your Selection</p>
        <h1 className="display-lg">Shopping Bag</h1>
        <p className="body-md" style={{ color: 'var(--color-on-surface-variant)', marginTop: '8px' }}>{cart.items.length} item{cart.items.length !== 1 ? 's' : ''} curated for delivery</p>
      </header>

      <div className="flex gap-lg" style={{ flexWrap: 'wrap' }}>
        <div style={{ flex: '2 1 360px' }} className="flex-col gap-md">
          {cart.items.map((item) => (
            <div key={item.menuItemId} className="level-1 flex justify-between items-center" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-xl)' }}>
              <div>
                <h3 className="title-lg" style={{ fontFamily: 'var(--font-serif)' }}>{item.name}</h3>
                <p className="body-md" style={{ color: 'var(--color-primary)', marginTop: '4px' }}>₹{item.price}</p>
              </div>
              <div className="flex items-center gap-md">
                <div className="flex items-center gap-sm level-1" style={{ borderRadius: 'var(--rounded-full)', padding: '4px 8px' }}>
                  <button type="button" onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '18px', width: '28px' }}>−</button>
                  <span className="label-md">{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '18px', width: '28px' }}>+</button>
                </div>
                <button type="button" onClick={() => removeFromCart(item.menuItemId)} className="label-md" style={{ border: 'none', background: 'transparent', color: 'var(--color-error)', cursor: 'pointer' }}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        <aside className="level-1" style={{ flex: '1 1 280px', padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-xl)', height: 'fit-content' }}>
          <h2 className="headline-sm" style={{ marginBottom: 'var(--spacing-stack-md)' }}>Order Summary</h2>
          <div className="flex justify-between body-md" style={{ marginBottom: '8px' }}>
            <span>Subtotal</span>
            <span>₹{cartTotal}</span>
          </div>
          <div className="flex justify-between body-md" style={{ marginBottom: '8px', color: 'var(--color-on-surface-variant)' }}>
            <span>Delivery & taxes</span>
            <span>At checkout</span>
          </div>
          <div className="flex justify-between title-lg" style={{ marginTop: 'var(--spacing-stack-md)', paddingTop: 'var(--spacing-stack-md)', borderTop: '1px solid var(--color-outline-variant)' }}>
            <span>Total</span>
            <span style={{ color: 'var(--color-primary)' }}>₹{cartTotal}</span>
          </div>
          <button type="button" className="btn-primary" style={{ width: '100%', marginTop: 'var(--spacing-stack-lg)' }} onClick={() => navigate('/customer/checkout')}>
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </div>
  );
};

export default ShoppingBag;
