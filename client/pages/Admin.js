import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import AdminCategories from './admin/AdminCategories';
import AdminProducts from './admin/AdminProducts';
import './Admin.css';

function Admin() {
  return (
    <div className="admin-container">
      <nav className="admin-nav">
        <Link to="categories">Catégories</Link>
        <Link to="products">Produits</Link>
      </nav>
      <Routes>
        <Route path="categories" element={<AdminCategories />} />
        <Route path="products" element={<AdminProducts />} />
      </Routes>
    </div>
  );
}

export default Admin;
