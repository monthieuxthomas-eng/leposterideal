import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <div className="home-container">
      <header className="home-header">
        <h1>Le Cadeau Idéal</h1>
        <p>Offrez un poster personnalisé, unique et élégant !</p>
      </header>
      <section className="home-categories">
        <h2>Nos catégories</h2>
        {/* Les catégories seront chargées dynamiquement */}
        <div className="categories-list">
          {/* Placeholder, à remplacer par un map sur les catégories */}
          <Link to="/product/1" className="category-card">Posters Famille</Link>
          <Link to="/product/2" className="category-card">Posters Amour</Link>
          <Link to="/product/3" className="category-card">Posters Voyage</Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
