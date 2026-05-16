import React, { useState, useEffect } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import AdminCategories from './admin/AdminCategories';
import AdminProducts from './admin/AdminProducts';
import AdminOrders from './admin/AdminOrders';

function Admin() {
  const [stats, setStats] = useState({ visites: 0, ajouts_panier: 0 });
  useEffect(() => {
    fetch('http://localhost:5000/api/stats')
      .then(res => res.json())
      .then(data => setStats(data));
  }, []);
  return (
    <div className="admin-container">
      <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 1px 6px #0001', padding: 16, marginBottom: 24, maxWidth: 400 }}>
        <h3>Statistiques</h3>
        <div>Nombre de visites : <b>{stats.visites}</b></div>
        <div>Ajouts au panier : <b>{stats.ajouts_panier}</b></div>
      </div>
      <nav className="admin-nav">
        <Link to="categories">Catégories</Link>
        <Link to="products">Produits</Link>
        <Link to="orders">Commandes</Link>
      </nav>
      <Routes>
        <Route path="categories" element={<AdminCategories />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
      </Routes>
    </div>
  );
}

export default Admin;
