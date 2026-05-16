
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Home.css';


function Home() {
  const [categories, setCategories] = useState([]);
  const [categoryPhotos, setCategoryPhotos] = useState([]);
  const [catPhotoMap, setCatPhotoMap] = useState({});

  useEffect(() => {
    axios.get('http://localhost:5000/api/categories')
      .then(async res => {
        setCategories(res.data);
        // Récupérer une photo pour chaque catégorie (si possible)
        const photos = await Promise.all(res.data.map(async cat => {
          const prodRes = await axios.get(`http://localhost:5000/api/categories/${cat.id}/products`);
          let foundPhoto = null;
          if (prodRes.data.length > 0) {
            for (let i = 0; i < prodRes.data.length; i++) {
              const prod = prodRes.data[i];
              const photoRes = await axios.get(`http://localhost:5000/api/products/${prod.id}/photos`);
              if (photoRes.data.length > 0) {
                foundPhoto = `http://localhost:5000${photoRes.data[0].url}`;
                break;
              }
            }
            // Si aucun produit n'a de photo, on prend le premier produit de la catégorie (même sans photo)
            if (!foundPhoto) {
              // Optionnel : mettre une image placeholder locale si aucun produit n'a de photo
              foundPhoto = '/placeholder-category.jpg';
            }
            return { url: foundPhoto, catName: cat.name, catId: cat.id };
          }
          // Catégorie vide : image placeholder
          return { url: '/placeholder-category.jpg', catName: cat.name, catId: cat.id };
        }));
        setCategoryPhotos(photos.filter(Boolean));
        // Map id -> url
        const map = {};
        photos.forEach(p => { if (p && p.url) map[p.catId] = p.url; });
        setCatPhotoMap(map);
      });
    // Incrémenter le compteur de visites
    fetch('http://localhost:5000/api/stats/visite', { method: 'POST' });
  }, []);

  return (
    <div className="home-container">
      <header className="home-header" style={{ position: 'relative', paddingBottom: 0 }}>
        <div style={{ position: 'relative', width: '100%', minHeight: 120, marginBottom: 0 }}>
          {categoryPhotos.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0, margin: '0', flexWrap: 'wrap', overflow: 'hidden' }}>
              {categoryPhotos.map((photo, idx) => (
                <img
                  key={idx}
                  src={photo.url}
                  alt="cat"
                  style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 0, margin: 0, boxShadow: 'none', border: 'none', display: 'block' }}
                />
              ))}
            </div>
          )}
          <h1 style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            textAlign: 'center',
            color: '#b48a78',
            fontSize: '2.7rem',
            fontWeight: 700,
            textShadow: '0 2px 8px #fff, 0 1px 0 #fff',
            letterSpacing: 1.5,
            zIndex: 2,
            padding: '0.7rem 0 0.2rem 0',
            background: 'rgba(255,255,255,0.7)'
          }}>Le Cadeau Idéal</h1>
        </div>
        <p style={{ marginTop: 0 }}>Offrez un poster personnalisé, unique et élégant !</p>
      </header>
      <section className="home-categories">
        <h2>Nos catégories</h2>
        <div className="categories-list">
          {categories.length === 0 && <p>Aucune catégorie disponible.</p>}
          {categories.map(cat => (
            <Link
              key={cat.id}
              to={`/category/${cat.id}`}
              className="category-card"
              style={{
                background: catPhotoMap[cat.id]
                  ? `url(${catPhotoMap[cat.id]}) center/cover no-repeat`
                  : 'linear-gradient(135deg,#f3e9e3,#e5d3c6)',
                color: '#fff',
                border: 'none',
                position: 'relative',
                minHeight: 120,
                minWidth: 180,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 22,
                textShadow: '0 2px 8px #b48a78, 0 1px 0 #0008',
                boxShadow: '0 2px 8px #b48a7833',
                borderRadius: 14,
                margin: 0,
                overflow: 'hidden',
                transition: 'transform 0.18s',
                textDecoration: 'none',
                cursor: 'pointer',
              }}
            >
              <span style={{
                background: 'rgba(180,138,120,0.65)',
                borderRadius: 8,
                padding: '0.4em 1.2em',
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: 1.2,
                boxShadow: '0 1px 4px #0002',
                zIndex: 2,
                textDecoration: 'none',
              }}>{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
