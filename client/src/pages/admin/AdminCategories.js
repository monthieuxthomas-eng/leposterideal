import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [newCat, setNewCat] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = () => {
    axios.get('http://localhost:5000/api/categories')
      .then(res => setCategories(res.data));
  };

  const addCategory = () => {
    if (!newCat) return;
    axios.post('http://localhost:5000/api/categories', { name: newCat })
      .then(() => {
        setNewCat('');
        fetchCategories();
      });
  };

  const updateCategory = (id, name) => {
    axios.put(`http://localhost:5000/api/categories/${id}`, { name })
      .then(fetchCategories);
  };

  const deleteCategory = id => {
    axios.delete(`http://localhost:5000/api/categories/${id}`)
      .then(fetchCategories);
  };

  return (
    <div>
      <h2>Gestion des catégories</h2>
      <input value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="Nouvelle catégorie" />
      <button onClick={addCategory}>Ajouter</button>
      <ul>
        {categories.map(cat => (
          <li key={cat.id}>
            <input value={cat.name} onChange={e => updateCategory(cat.id, e.target.value)} />
            <button onClick={() => deleteCategory(cat.id)}>Supprimer</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminCategories;
