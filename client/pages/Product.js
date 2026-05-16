import React, { useState, useEffect } from 'react';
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

function Product() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [size, setSize] = useState('petite');
  const [finish, setFinish] = useState('poster');

  useEffect(() => {
    axios.get(`http://localhost:5000/api/products/${id}`)
      .then(res => setProduct(res.data));
    axios.get(`http://localhost:5000/api/products/${id}/photos`)
      .then(res => setPhotos(res.data));
  }, [id]);

  const handleSendPhotos = () => {
    const subject = encodeURIComponent('Photos pour personnalisation – Le Cadeau Idéal');
    const body = encodeURIComponent('Veuillez trouver ci-joint mes photos pour personnaliser mon poster.');
    window.location.href = `mailto:lecadeauideal@gmail.com?subject=${subject}&body=${body}`;
  };

  const handlePay = () => {
    // À remplacer par le lien Revolut réel
    window.open('https://revolut.me/votre-lien', '_blank');
  };

  if (!product) return <div>Chargement...</div>;

  return (
    <div className="product-container">
      <h1>{product.title}</h1>
      <p>{product.description}</p>
      <div className="product-gallery">
        {photos.map(photo => (
          <img key={photo.id} src={`http://localhost:5000${photo.url}`} alt="Poster" />
        ))}
      </div>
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
      <button className="pay-btn" onClick={handlePay}>
        Payer maintenant
      </button>
    </div>
  );
}

export default Product;
