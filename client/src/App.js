

import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import Admin from './pages/Admin';
import CategoryProducts from './pages/CategoryProducts';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import './App.css';


export default function MainApp() {
  const [tab, setTab] = useState('client');
  const [adminCode, setAdminCode] = useState('');
  const [adminAccess, setAdminAccess] = useState(false);
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminCode === 'cadeau2026') setAdminAccess(true);
    else alert('Code incorrect');
  };

  const handleAddToCart = (item) => {
    setCart((prev) => [...prev, item]);
  };
  const handleRemoveFromCart = (idx) => {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  };
  const handleCheckout = () => {
    navigate('/checkout');
  };

  return (
    <div>
      <nav style={{ display: 'flex', gap: 20, justifyContent: 'center', margin: '2rem 0', alignItems: 'center' }}>
        <Link to="/" onClick={() => setTab('client')} style={{ textDecoration: 'none' }}>
          <button style={{
            fontWeight: tab === 'client' ? 'bold' : 'normal',
            background: tab === 'client' ? '#b48a78' : '#fff',
            color: tab === 'client' ? '#fff' : '#b48a78',
            border: '1.5px solid #b48a78',
            borderRadius: 8,
            padding: '0.5rem 1.2rem',
            fontSize: 16,
            boxShadow: tab === 'client' ? '0 2px 8px #b48a7833' : 'none',
            transition: 'all 0.18s',
            marginRight: 10
          }}>Site client</button>
        </Link>
        {tab === 'client' && (
          <Link to="/cart" style={{ marginLeft: 'auto', textDecoration: 'none' }}>
            <button style={{ background: '#b48a78', color: '#fff', border: 'none', borderRadius: 6, padding: '0.5rem 1.2rem', fontWeight: 600, fontSize: 16, marginLeft: 40 }}>
              Panier ({cart.length})
            </button>
          </Link>
        )}
      </nav>
      {tab === 'client' && (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:id" element={<CategoryProducts onAddToCart={handleAddToCart} />} />
          <Route path="/product/:id" element={<Product onAddToCart={handleAddToCart} />} />
          <Route path="/cart" element={<Cart cart={cart} onRemove={handleRemoveFromCart} onCheckout={handleCheckout} />} />
          <Route path="/checkout" element={<Checkout cart={cart} onOrderSent={() => setCart([])} />} />
        </Routes>
      )}
      {tab === 'admin' && !adminAccess && (
        <form onSubmit={handleAdminLogin} style={{ textAlign: 'center', marginTop: 40 }}>
          <label>
            Code admin :
            <input type="password" value={adminCode} onChange={e => setAdminCode(e.target.value)} style={{ marginLeft: 10 }} />
          </label>
          <button type="submit" style={{ marginLeft: 10 }}>Valider</button>
        </form>
      )}
      {tab === 'admin' && adminAccess && (
        <div>
          <button onClick={() => { setAdminAccess(false); setTab('client'); setAdminCode(''); }}
            style={{ position: 'fixed', top: 18, right: 18, background: '#fff', color: '#b48a78', border: '2px solid #b48a78', borderRadius: 8, padding: '0.5rem 1.2rem', fontWeight: 600, fontSize: 15, zIndex: 100 }}>
            Se déconnecter
          </button>
          <Admin />
        </div>
      )}
      <footer style={{
        background: '#f3e9e3',
        color: '#7a5c4a',
        fontSize: 14,
        textAlign: 'center',
        padding: '2rem 1rem 1.5rem 1rem',
        marginTop: 60,
        borderTop: '1px solid #e5d3c6',
        fontFamily: 'Segoe UI, Arial, sans-serif',
        position: 'relative'
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <b>Conditions Générales de Vente</b><br />
          Les produits sont réalisés sur commande et personnalisés selon vos instructions. Aucun retour ne sera accepté sauf défaut majeur. Le paiement s’effectue en ligne via Revolut. Livraison sous 7 à 15 jours ouvrés après validation de la commande. Pour toute question, contactez-nous à <a href="mailto:leposterideal@gmail.com" style={{ color: '#b48a78', textDecoration: 'underline' }}>leposterideal@gmail.com</a>.<br /><br />
          <b>Informations légales</b><br />
          Le Cadeau Idéal – Micro-entreprise, voie numéro 6 rue Schoelcher, 97231 Le Robert, Martinique. Responsable : Monthieux Thomas. Hébergement : OVH, 2 rue Kellermann, 59100 Roubaix.<br />
          &copy; {new Date().getFullYear()} Le Cadeau Idéal. Tous droits réservés.
        </div>
        <div style={{ marginTop: 30 }}>
          <button onClick={() => { setTab('admin'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            style={{ background: '#fff', color: '#b48a78', border: '2px solid #b48a78', borderRadius: 8, padding: '0.5rem 1.2rem', fontWeight: 600, fontSize: 15, marginTop: 10, cursor: 'pointer', transition: 'all 0.18s' }}>
            Accès espace admin
          </button>
        </div>
      </footer>
    </div>
  );
}
