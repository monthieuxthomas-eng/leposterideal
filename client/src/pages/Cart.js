import React from 'react';

function Cart({ cart, onRemove, onCheckout }) {
  return (
    <div className="cart-container" style={{ maxWidth: 400, margin: '2rem auto', background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px #0001', padding: 24 }}>
      <h2>Mon panier</h2>
      {cart.length === 0 ? (
        <p>Votre panier est vide.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {cart.map((item, idx) => (
            <li key={idx} style={{ marginBottom: 16, borderBottom: '1px solid #eee', paddingBottom: 8 }}>
              <div><b>{item.title}</b></div>
              <div>{item.size} - {item.finish}</div>
              <div>{item.price} €</div>
              <button onClick={() => onRemove(idx)} style={{ marginTop: 4, color: '#b48a78', background: 'none', border: 'none', cursor: 'pointer' }}>Retirer</button>
            </li>
          ))}
        </ul>
      )}
      {cart.length > 0 && (
        <button onClick={onCheckout} style={{ marginTop: 20, background: '#b48a78', color: '#fff', border: 'none', borderRadius: 6, padding: '0.7rem 1.5rem', fontSize: '1rem', cursor: 'pointer' }}>
          Commander
        </button>
      )}
    </div>
  );
}

export default Cart;
