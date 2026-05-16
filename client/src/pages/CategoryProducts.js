

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './Product.css';

const FINITIONS = [
  { label: 'Version numérique (7.99 €)', value: 'numerique' },
  { label: 'Poster', value: 'poster' },
  { label: 'Peinture sur toile', value: 'toile' },
  { label: 'Tableau', value: 'tableau' }
];

// Les tailles disponibles selon la finition
const SIZE_OPTIONS = {
  numerique: [
    { label: 'Fichier HD', value: 'hd', dimension: '', prix: 7.99 }
  ],
  poster: [
    { label: 'A3', value: 'a3', dimension: '', prix: 19.99 },
    { label: 'A2', value: 'a2', dimension: '42 x 59,4 cm', prix: 29.99 }
  ],
  toile: [
    { label: 'Petite', value: 'petite', dimension: '20 x 20 cm', prix: 24.99 },
    { label: 'Moyenne', value: 'moyenne', dimension: '40 x 60 cm', prix: 35.99 },
    { label: 'Grande', value: 'grande', dimension: '50 x 70 cm', prix: 49.99 }
  ],
  tableau: [
    { label: 'Petit', value: 'petite', dimension: '20 x 30 cm', prix: 59.99 },
    { label: 'Moyen', value: 'moyenne', dimension: '30 x 40 cm', prix: 69.99 },
    { label: 'Grand', value: 'grande', dimension: '40 x 50 cm', prix: 89.99 }
  ]
};

function getPrice(size, finish) {
  if (finish === 'numerique') return 7.99;
  if (finish === 'poster') {
    if (size === 'a3') return 19.99;
    if (size === 'a2') return 29.99;
    return 19.99;
  }
  const prices = {
    toile: { petite: 24.99, moyenne: 35.99, grande: 49.99 },
    tableau: { petite: 59.99, moyenne: 69.99, grande: 89.99 }
  };
  return prices[finish][size];
}


function CategoryProducts({ onAddToCart }) {
  const { id } = useParams();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(null);
  const [photos, setPhotos] = useState({}); // { [productId]: [photo, ...] }
  const [selectedOptions, setSelectedOptions] = useState({}); // { [productId]: { size, finish } }
  const [photoIdx, setPhotoIdx] = useState({}); // { [productId]: idx }

  useEffect(() => {
    axios.get(`http://localhost:5000/api/categories/${id}`)
      .then(res => setCategory(res.data));
    axios.get(`http://localhost:5000/api/categories/${id}/products`)
      .then(async res => {
        setProducts(res.data);
        // Pour chaque produit, récupérer toutes les photos
        const photosObj = {};
        await Promise.all(res.data.map(async (prod) => {
          const resp = await axios.get(`http://localhost:5000/api/products/${prod.id}/photos`);
          photosObj[prod.id] = resp.data;
        }));
        setPhotos(photosObj);
        // Initialiser les options sélectionnées par défaut (A3/poster)
        const opts = {};
        const idxs = {};
        res.data.forEach(prod => {
          opts[prod.id] = { size: 'hd', finish: 'numerique' };
          idxs[prod.id] = 0;
        });
        setSelectedOptions(opts);
        setPhotoIdx(idxs);
      });
  }, [id]);

  return (
    <div className="category-products-container">
      <h2>{category ? category.name : 'Catégorie'}</h2>
      <div className="products-list" style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center' }}>
        {products.length === 0 && <p>Aucun produit dans cette catégorie.</p>}
        {products.map(prod => {
          const opts = selectedOptions[prod.id] || { size: 'hd', finish: 'numerique' };
          const prix = getPrice(opts.size, opts.finish).toFixed(2);
          return (
            <div key={prod.id} className="product-card" style={{ width: 260, background: '#fff', borderRadius: 10, boxShadow: '0 1px 6px #0001', padding: 16, textAlign: 'center', marginBottom: 20 }}>
              {photos[prod.id] && photos[prod.id].length > 0 && (
                <ProductCardCarousel
                  photos={photos[prod.id]}
                  photoIdx={photoIdx[prod.id] || 0}
                  setPhotoIdx={idx => setPhotoIdx(obj => ({ ...obj, [prod.id]: idx }))}
                  alt={prod.title}
                />
              )}
              <h3 style={{ margin: '0.5rem 0 0.2rem 0' }}>{prod.title}</h3>
              <p style={{ color: '#555', fontSize: '0.98rem', minHeight: 40 }}>{prod.description}</p>
              <div style={{ fontWeight: 'bold', color: '#b48a78', marginBottom: 6 }}>À partir de 7.99 € (version numérique)</div>
              <div className="product-options" style={{ margin: '0.5rem 0', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
                <label style={{ fontSize: 14 }}>Finition :
                  <select style={{ marginLeft: 8 }} value={opts.finish} onChange={e => setSelectedOptions(o => ({ ...o, [prod.id]: { ...opts, finish: e.target.value, size: SIZE_OPTIONS[e.target.value][0].value } }))}>
                    {FINITIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                </label>
                <label style={{ fontSize: 14 }}>Taille :
                  <select style={{ marginLeft: 8 }} value={opts.size} onChange={e => setSelectedOptions(o => ({ ...o, [prod.id]: { ...opts, size: e.target.value } }))}>
                    {SIZE_OPTIONS[opts.finish].map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                        {opt.dimension ? ` (${opt.dimension})` : ''}
                        {opts.finish === 'poster' ? ` - ${opt.prix.toFixed(2)} €` : ''}
                        {opts.finish === 'numerique' ? ` - 7.99 €` : ''}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div style={{ color: '#333', fontSize: 15, margin: '0.5rem 0 0.2rem 0' }}>Prix : <span style={{ fontWeight: 600 }}>{prix} €</span></div>
              <button
                style={{ marginTop: 10, background: '#b48a78', color: '#fff', border: 'none', borderRadius: 6, padding: '0.5rem 1.2rem', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}
                onClick={e => {
                  if (onAddToCart) {
                    onAddToCart({
                      id: prod.id,
                      title: prod.title,
                      size: opts.size,
                      finish: opts.finish,
                      price: prix
                    });
                  }
                  // Animation fly-to-cart
                  const card = e.target.closest('.product-card');
                  const img = card ? card.querySelector('img') : null;
                  const nav = document.querySelector('nav');
                  const cartBtn = nav ? nav.querySelector('a[href="/cart"] button') : null;
                  if (img && cartBtn) {
                    const imgRect = img.getBoundingClientRect();
                    const cartRect = cartBtn.getBoundingClientRect();
                    const clone = img.cloneNode(true);
                    clone.style.position = 'fixed';
                    clone.style.left = imgRect.left + 'px';
                    clone.style.top = imgRect.top + 'px';
                    clone.style.width = imgRect.width + 'px';
                    clone.style.height = imgRect.height + 'px';
                    clone.style.zIndex = 9999;
                    clone.style.border = '2px solid #b48a78';
                    clone.style.boxShadow = '0 4px 24px #b48a7833';
                    clone.style.borderRadius = '12px';
                    clone.style.opacity = '1';
                    clone.style.pointerEvents = 'none';
                    clone.style.transition = 'all 0.85s cubic-bezier(.4,1.7,.6,1)';
                    document.body.appendChild(clone);
                    void clone.offsetWidth;
                    setTimeout(() => {
                      clone.style.left = (cartRect.left + cartRect.width/2 - imgRect.width/4) + 'px';
                      clone.style.top = (cartRect.top + cartRect.height/2 - imgRect.height/4) + 'px';
                      clone.style.width = imgRect.width/2 + 'px';
                      clone.style.height = imgRect.height/2 + 'px';
                      clone.style.opacity = '0.3';
                      clone.style.filter = 'blur(1px)';
                    }, 20);
                    setTimeout(() => {
                      if (clone.parentNode) clone.parentNode.removeChild(clone);
                    }, 900);
                  }
                  fetch('http://localhost:5000/api/stats/ajout_panier', { method: 'POST' });
                }}
              >Ajouter au panier</button>
              <Link to={`/product/${prod.id}`} style={{ display: 'inline-block', marginTop: 10, color: '#b48a78', textDecoration: 'underline', fontSize: 15, marginLeft: 10 }}>Voir le détail</Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}


// Carousel component for product card (déplacé hors CategoryProducts)
function ProductCardCarousel({ photos, photoIdx, setPhotoIdx, alt }) {
  const [zoomed, setZoomed] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  const prev = () => setPhotoIdx(photoIdx === 0 ? photos.length - 1 : photoIdx - 1);
  const next = () => setPhotoIdx(photoIdx === photos.length - 1 ? 0 : photoIdx + 1);
  // Empêche le scroll du body quand modal ouverte
  React.useEffect(() => {
    if (modalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [modalOpen]);
  return (
    <>
      <div style={{ position: 'relative', width: 180, height: 180, margin: '0 auto 10px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {photos.length > 1 && (
          <button className="product-card-carousel-btn" style={{ left: 0 }} onClick={prev}>&lt;</button>
        )}
        <img
          src={`http://localhost:5000${photos[photoIdx].url}`}
          alt={alt}
          className={zoomed ? 'product-card-img product-card-img-zoomed' : 'product-card-img'}
          style={{ width: 180, height: 180, objectFit: 'cover', borderRadius: 8, border: '1px solid #eee', cursor: 'pointer' }}
          onMouseEnter={() => setZoomed(true)}
          onMouseLeave={() => setZoomed(false)}
          onClick={() => setModalOpen(true)}
        />
        {photos.length > 1 && (
          <button className="product-card-carousel-btn" style={{ right: 0 }} onClick={next}>&gt;</button>
        )}
        {photos.length > 1 && (
          <div style={{ position: 'absolute', bottom: 6, left: 0, right: 0, textAlign: 'center', color: '#b48a78', fontWeight: 600, fontSize: 13 }}>
            {photoIdx + 1} / {photos.length}
          </div>
        )}
      </div>
      {modalOpen && (
        <div className="product-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="product-modal-content" onClick={e => e.stopPropagation()}>
            <img
              src={`http://localhost:5000${photos[photoIdx].url}`}
              alt={alt}
              style={{ maxWidth: '90vw', maxHeight: '80vh', borderRadius: 12, boxShadow: '0 8px 48px #b48a78cc', display: 'block', margin: '0 auto' }}
            />
            {photos.length > 1 && (
              <>
                <button className="product-card-carousel-btn product-modal-btn" style={{ left: 10, top: '50%' }} onClick={() => setPhotoIdx(photoIdx === 0 ? photos.length - 1 : photoIdx - 1)}>&lt;</button>
                <button className="product-card-carousel-btn product-modal-btn" style={{ right: 10, top: '50%' }} onClick={() => setPhotoIdx(photoIdx === photos.length - 1 ? 0 : photoIdx + 1)}>&gt;</button>
              </>
            )}
            <button className="product-modal-close" onClick={() => setModalOpen(false)}>&#10005;</button>
          </div>
        </div>
      )}
    </>
  );
}

export default CategoryProducts;
