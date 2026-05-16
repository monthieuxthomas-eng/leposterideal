import React, { useEffect, useState } from 'react';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/orders')
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Chargement des commandes...</div>;

  return (
    <div style={{ maxWidth: 900, margin: '2rem auto', background: '#fff', borderRadius: 12, boxShadow: '0 2px 12px #b48a7822', padding: 32 }}>
      <h2 style={{ color: '#b48a78', fontWeight: 700, fontSize: 28, marginBottom: 24 }}>Commandes clients</h2>
      {orders.length === 0 ? (
        <div>Aucune commande enregistrée.</div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 16 }}>
          <thead>
            <tr style={{ background: '#f3e9e3' }}>
              <th style={{ padding: 8, border: '1px solid #e5d3c6' }}>Date</th>
              <th style={{ padding: 8, border: '1px solid #e5d3c6' }}>Nom</th>
              <th style={{ padding: 8, border: '1px solid #e5d3c6' }}>Prénom</th>
              <th style={{ padding: 8, border: '1px solid #e5d3c6' }}>Email</th>
              <th style={{ padding: 8, border: '1px solid #e5d3c6' }}>Adresse</th>
              <th style={{ padding: 8, border: '1px solid #e5d3c6' }}>Panier</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id}>
                <td style={{ padding: 8, border: '1px solid #e5d3c6' }}>{new Date(order.created_at).toLocaleString()}</td>
                <td style={{ padding: 8, border: '1px solid #e5d3c6' }}>{order.nom}</td>
                <td style={{ padding: 8, border: '1px solid #e5d3c6' }}>{order.prenom}</td>
                <td style={{ padding: 8, border: '1px solid #e5d3c6' }}>{order.email}</td>
                <td style={{ padding: 8, border: '1px solid #e5d3c6' }}>{order.adresse}</td>
                <td style={{ padding: 8, border: '1px solid #e5d3c6' }}>
                  {order.cart && order.cart.length > 0 ? (
                    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                      {order.cart.map((item, idx) => (
                        <li key={idx}>
                          {item.title} x {item.quantite || 1} ({item.price} €)
                        </li>
                      ))}
                    </ul>
                  ) : 'Aucun produit'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminOrders;
