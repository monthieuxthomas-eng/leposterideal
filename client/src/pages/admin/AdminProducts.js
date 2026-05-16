import React, { useState, useEffect } from 'react';
import axios from 'axios';


function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category_id: '' });
  const [newPhotos, setNewPhotos] = useState([]);

  useEffect(() => {
    fetchProducts();
    axios.get('http://localhost:5000/api/categories').then(res => setCategories(res.data));
  }, []);

  const fetchProducts = () => {
    axios.get('http://localhost:5000/api/products')
      .then(res => setProducts(res.data));
  };


  const addProduct = () => {
    if (!form.title || !form.category_id) return;
    axios.post('http://localhost:5000/api/products', form)
      .then(res => {
        const productId = res.data.id;
        if (newPhotos.length > 0) {
          const data = new FormData();
          for (let f of newPhotos) data.append('photos', f);
          axios.post(`http://localhost:5000/api/products/${productId}/photos`, data)
            .then(() => {
              setForm({ title: '', description: '', category_id: '' });
              setNewPhotos([]);
              fetchProducts();
            });
        } else {
          setForm({ title: '', description: '', category_id: '' });
          setNewPhotos([]);
          fetchProducts();
        }
      });
  };

  const updateProduct = (id, key, value) => {
    const prod = products.find(p => p.id === id);
    if (!prod) return;
    axios.put(`http://localhost:5000/api/products/${id}`, { ...prod, [key]: value })
      .then(fetchProducts);
  };

  const deleteProduct = id => {
    axios.delete(`http://localhost:5000/api/products/${id}`)
      .then(fetchProducts);
  };

  const handlePhotoUpload = (id, files) => {
    const data = new FormData();
    for (let f of files) data.append('photos', f);
    axios.post(`http://localhost:5000/api/products/${id}/photos`, data)
      .then(fetchProducts);
  };

  return (
    <div>
      <h2>Gestion des produits</h2>
      <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Titre" />
      <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" />
      <select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
        <option value="">Catégorie</option>
        {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
      </select>
      <input type="file" multiple onChange={e => setNewPhotos(Array.from(e.target.files))} />
      {newPhotos.length > 0 && (
        <div style={{ display: 'flex', gap: 10, margin: '10px 0' }}>
          {newPhotos.map((file, idx) => (
            <img
              key={idx}
              src={URL.createObjectURL(file)}
              alt={file.name}
              style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6, border: '1px solid #ccc' }}
            />
          ))}
        </div>
      )}
      <button onClick={addProduct}>Ajouter</button>
      <ul>
        {products.map(prod => (
          <li key={prod.id}>
            <input value={prod.title} onChange={e => updateProduct(prod.id, 'title', e.target.value)} />
            <input value={prod.description} onChange={e => updateProduct(prod.id, 'description', e.target.value)} />
            <select value={prod.category_id} onChange={e => updateProduct(prod.id, 'category_id', e.target.value)}>
              {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
            <button onClick={() => deleteProduct(prod.id)}>Supprimer</button>
            <input type="file" multiple onChange={e => handlePhotoUpload(prod.id, e.target.files)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminProducts;
