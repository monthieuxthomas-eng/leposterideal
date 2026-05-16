

import React, { useState, useEffect, useRef } from 'react';

function Checkout({ cart, onOrderSent }) {
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', adresse: '', codepostal: '', infos: '' });
  const [sent, setSent] = useState(false);
  const [fixedTotal, setFixedTotal] = useState(null); // Montant figé pour PayPal
  const total = Array.isArray(cart) ? cart.reduce((sum, item) => sum + (item.price * (item.quantite || 1)), 0) : 0;
  const paypalRef = useRef();

  useEffect(() => {
    if (sent && fixedTotal !== null) {
      if (!window.paypal) {
        const script = document.createElement('script');
        script.src = 'https://www.paypal.com/sdk/js?currency=EUR&client-id=AVqltoB3e0yH--n_cYYHTegxGToFHDGAUv94g8xhlCY66lXseuPiwmb65Qk34x2OEX7gLR0aeGtym1Nm';
        script.async = true;
        script.onload = renderPayPalButton;
        document.body.appendChild(script);
      } else {
        renderPayPalButton();
      }
    }
    // eslint-disable-next-line
  }, [sent, fixedTotal]);

  function renderPayPalButton() {
    if (!window.paypal || !paypalRef.current || fixedTotal === null) return;
    paypalRef.current.innerHTML = '';
    window.paypal.Buttons({
      style: {
        layout: 'vertical',
        color: 'gold',
        shape: 'rect',
        label: 'paypal',
        height: 45
      },
      createOrder: (data, actions) => actions.order.create({
        purchase_units: [
          {
            amount: {
              value: fixedTotal.toFixed(2),
              currency_code: 'EUR'
            },
            description: 'Commande Le Cadeau Idéal'
          }
        ]
      }),
      onApprove: (data, actions) => actions.order.capture().then(function(details) {
        alert('Paiement effectué par ' + details.payer.name.given_name + '!');
      }),
      onError: (err) => {
        alert('Erreur PayPal : ' + err);
      }
    }).render(paypalRef.current);
  }

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async e => {
    e.preventDefault();
    if (!cart || cart.length === 0 || total === 0) {
      alert('Votre panier est vide. Ajoutez des produits avant de valider la commande.');
      return;
    }
    await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, cart })
    });
    setFixedTotal(total); // Fixe le montant pour PayPal
    setSent(true);
    if (onOrderSent) onOrderSent();
  };

  if (sent) {
    return (
      <div style={{
        maxWidth: 520,
        margin: '2rem auto',
        background: 'linear-gradient(135deg, #f3e9e3 0%, #fff 100%)',
        borderRadius: 18,
        boxShadow: '0 4px 24px #b48a7833',
        padding: 36,
        textAlign: 'center',
        border: '1px solid #e5d3c6',
        fontFamily: 'Segoe UI, Arial, sans-serif',
      }}>
        <h2 style={{ color: '#b48a78', fontWeight: 700, fontSize: 28, marginBottom: 12 }}>Merci pour votre commande !</h2>
        <p style={{ color: '#7a5c4a', fontSize: 18, marginBottom: 24 }}>
          Pour personnaliser votre produit, envoyez vos photos à
          <a href="mailto:leposterideal@gmail.com?subject=Photos%20pour%20personnalisation" style={{ color: '#b48a78', textDecoration: 'underline', marginLeft: 6 }}>leposterideal@gmail.com</a>
          <br />
          <span style={{ color: '#b48a78', fontSize: 15, fontStyle: 'italic' }}>
            (Vous pouvez le faire maintenant ou après le paiement)
          </span>
        </p>
        <button
          onClick={() => window.location.href = 'mailto:leposterideal@gmail.com?subject=Photos%20pour%20personnalisation'}
          style={{
            background: '#b48a78',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '0.7rem 1.5rem',
            fontSize: 17,
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: 18,
            marginTop: 0,
            boxShadow: '0 2px 8px #b48a7822',
            letterSpacing: 1,
          }}
        >Ouvrir mon application mail</button>
        <div style={{ margin: '32px 0 0 0', fontWeight: 600, color: '#635bff', fontSize: 18 }}>Procédez au paiement :</div>
        <div ref={paypalRef} style={{ margin: '20px auto', maxWidth: 320 }} />
        <div style={{ marginTop: 32, color: '#b48a78', fontSize: 15, fontStyle: 'italic' }}>
          Ambiance déco d'intérieur, merci pour votre confiance !
        </div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: 520,
      margin: '2rem auto',
      background: 'linear-gradient(135deg, #f3e9e3 0%, #fff 100%)',
      borderRadius: 18,
      boxShadow: '0 4px 24px #b48a7833',
      padding: 36,
      border: '1px solid #e5d3c6',
      fontFamily: 'Segoe UI, Arial, sans-serif',
    }}>
      <h2 style={{ color: '#b48a78', fontWeight: 700, fontSize: 26, marginBottom: 18 }}>Coordonnées de livraison</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <label style={{ color: '#7a5c4a', fontWeight: 500, marginBottom: 4 }}>Nom :</label>
          <input name="nom" value={form.nom} onChange={handleChange} required style={{ border: '1px solid #e5d3c6', borderRadius: 6, padding: '0.6rem 1rem', width: '100%', fontSize: 16 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <label style={{ color: '#7a5c4a', fontWeight: 500, marginBottom: 4 }}>Prénom :</label>
          <input name="prenom" value={form.prenom} onChange={handleChange} required style={{ border: '1px solid #e5d3c6', borderRadius: 6, padding: '0.6rem 1rem', width: '100%', fontSize: 16 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <label style={{ color: '#7a5c4a', fontWeight: 500, marginBottom: 4 }}>Email :</label>
          <input name="email" type="email" value={form.email} onChange={handleChange} required style={{ border: '1px solid #e5d3c6', borderRadius: 6, padding: '0.6rem 1rem', width: '100%', fontSize: 16 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <label style={{ color: '#7a5c4a', fontWeight: 500, marginBottom: 4 }}>Adresse :</label>
          <input name="adresse" value={form.adresse} onChange={handleChange} required style={{ border: '1px solid #e5d3c6', borderRadius: 6, padding: '0.6rem 1rem', width: '100%', fontSize: 16 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <label style={{ color: '#7a5c4a', fontWeight: 500, marginBottom: 4 }}>Code postal :</label>
          <input name="codepostal" value={form.codepostal} onChange={handleChange} required style={{ border: '1px solid #e5d3c6', borderRadius: 6, padding: '0.6rem 1rem', width: '100%', fontSize: 16 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <label style={{ color: '#7a5c4a', fontWeight: 500, marginBottom: 4 }}>Informations supplémentaires de livraison :</label>
          <textarea name="infos" value={form.infos} onChange={handleChange} rows={2} placeholder="Étage, digicode, instructions..." style={{ border: '1px solid #e5d3c6', borderRadius: 6, padding: '0.6rem 1rem', width: '100%', fontSize: 16, resize: 'vertical' }} />
        </div>
        <button type="submit" style={{ background: '#b48a78', color: '#fff', border: 'none', borderRadius: 8, padding: '1rem 2.2rem', fontSize: 18, fontWeight: 600, cursor: 'pointer', marginTop: 10, boxShadow: '0 2px 8px #b48a7822', letterSpacing: 1 }}>Valider la commande</button>
      </form>
      <div style={{ marginTop: 32, color: '#b48a78', fontSize: 15, fontStyle: 'italic', textAlign: 'center' }}>
        Ambiance déco d'intérieur, votre commande sera traitée avec soin !
      </div>
      <div style={{ marginTop: 18, textAlign: 'center' }}>
        Pour personnaliser votre produit, envoyez vos photos à
        <a href="mailto:leposterideal@gmail.com?subject=Photos%20pour%20personnalisation" style={{ color: '#b48a78', textDecoration: 'underline', marginLeft: 6 }}>
          leposterideal@gmail.com
        </a>
      </div>
      {/* Les boutons de paiement ne s'affichent qu'après validation de la commande */}
    </div>
  );
}

export default Checkout;
