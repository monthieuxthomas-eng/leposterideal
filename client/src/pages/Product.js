import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './Product.css';

const SIZES = [
  { label: 'Petite', value: 'petite' },
  { label: 'Moyenne', value: 'moyenne' },
  { label: 'Grande', value: 'grande' }
];
const FINITIONS = [
  { label: 'Poster', value: 'poster' },
  { label: 'Peinture sur toile', value: 'toile' },
  { label: 'Tableau', value: 'tableau' }
];


function Product({ onAddToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [size, setSize] = useState('petite');
  const [finish, setFinish] = useState('poster');
  const [photoIdx, setPhotoIdx] = useState(0);
  const imgRef = useRef();
  // Animation fly-to-cart
  const handleAddToCartClick = () => {
    if (onAddToCart) {
      onAddToCart({
        ...product,
        size,
        finish,
        photo: photos[photoIdx]?.url || null,
        quantite: 1,
        price: product.price || product.prix || 0,
      });
    }
    // Animation améliorée
    const img = imgRef.current;
    // Cible le bouton panier dans la nav (le plus à droite)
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
      // Force le repaint pour que la transition soit prise en compte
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
  };

  useEffect(() => {
    axios.get(`http://localhost:5000/api/products/${id}`)
      .then(res => setProduct(res.data));
    axios.get(`http://localhost:5000/api/products/${id}/photos`)
      .then(res => setPhotos(res.data));
  }, [id]);

  const handleSendPhotos = () => {
    const subject = encodeURIComponent('Photos pour personnalisation – Le Cadeau Idéal');
    const body = encodeURIComponent('Veuillez trouver ci-joint mes photos pour personnaliser mon poster.');
    window.location.href = `mailto:leposterideal@gmail.com?subject=${subject}&body=${body}`;
  };

  const handlePayPaypal = () => {
    window.open('https://paypal.me/thomasmonthieux6', '_blank');
  };
  const handlePayCard = () => {
    window.open('https://buy.stripe.com/test_4gwcNw6nA0wQbQw6oo', '_blank');
  };

  const prevPhoto = () => setPhotoIdx(idx => (idx === 0 ? photos.length - 1 : idx - 1));
  const nextPhoto = () => setPhotoIdx(idx => (idx === photos.length - 1 ? 0 : idx + 1));

  if (!product) return <div>Chargement...</div>;

  return (
    <div className="product-container" style={{ textAlign: 'center' }}>
      {photos.length > 0 && (
        <div style={{ position: 'relative', width: 300, height: 300, margin: '0 auto 20px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <button onClick={prevPhoto} style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', background: '#fff8', border: 'none', borderRadius: '50%', width: 32, height: 32, fontSize: 22, cursor: 'pointer', zIndex: 2 }}>&lt;</button>
          <img
            ref={imgRef}
            src={`http://localhost:5000${photos[photoIdx].url}`}
            alt={product.title}
            style={{ width: 300, height: 300, objectFit: 'cover', borderRadius: 12, border: '1px solid #eee' }}
          />
          <button onClick={nextPhoto} style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', background: '#fff8', border: 'none', borderRadius: '50%', width: 32, height: 32, fontSize: 22, cursor: 'pointer', zIndex: 2 }}>&gt;</button>
          <div style={{ position: 'absolute', bottom: 8, left: 0, right: 0, textAlign: 'center', color: '#b48a78', fontWeight: 600, fontSize: 15 }}>
            {photoIdx + 1} / {photos.length}
          </div>
        </div>
      )}
      <h1 style={{ margin: '0.5rem 0 0.2rem 0' }}>{product.title}</h1>
      <p style={{ color: '#555', fontSize: '1.1rem', marginBottom: 24 }}>{product.description}</p>
      <div className="product-options">
        <label>Taille :</label>
        <select value={size} onChange={e => setSize(e.target.value)}>
          {SIZES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        <label>Finition :</label>
        <select value={finish} onChange={e => setFinish(e.target.value)}>
          {FINITIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </div>
      <button className="send-photos-btn" onClick={handleSendPhotos}>
        Envoyer mes photos
      </button>
      <button className="add-cart-btn" onClick={handleAddToCartClick} style={{ margin: '0 12px', background: '#b48a78', color: '#fff', border: 'none', borderRadius: 8, padding: '0.7rem 1.5rem', fontWeight: 600, fontSize: 17, cursor: 'pointer', boxShadow: '0 2px 8px #b48a7822', letterSpacing: 1 }}>
        Ajouter au panier
      </button>
    </div>
  );
}

export default Product;
