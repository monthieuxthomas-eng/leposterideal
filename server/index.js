// Point d'entrée principal du serveur Express pour Le Cadeau Idéal
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Création du dossier uploads si absent
if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads'));
}

// Connexion à la base SQLite
const db = new sqlite3.Database(path.join(__dirname, '../database/lecadeauideal.db'));

// Création des tables si elles n'existent pas
// Catégories
// Produits
// Photos
// ...
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nom TEXT,
      prenom TEXT,
      email TEXT,
      adresse TEXT,
      cart TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
  // Enregistrer une commande
  app.post('/api/orders', (req, res) => {
    const { nom, prenom, email, adresse, cart } = req.body;
    db.run(
      'INSERT INTO orders (nom, prenom, email, adresse, cart) VALUES (?, ?, ?, ?, ?)',
      [nom, prenom, email, adresse, JSON.stringify(cart)],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, id: this.lastID });
      }
    );
  });

  // Récupérer toutes les commandes (admin)
  app.get('/api/orders', (req, res) => {
    db.all('SELECT * FROM orders ORDER BY created_at DESC', (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      // On parse le champ cart pour chaque commande
      const orders = rows.map(row => ({ ...row, cart: JSON.parse(row.cart) }));
      res.json(orders);
    });
  });
  db.run(`CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    category_id INTEGER,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    url TEXT,
    FOREIGN KEY (product_id) REFERENCES products(id)
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS stats (
    key TEXT PRIMARY KEY,
    value INTEGER
  )`);
  // Initialiser les compteurs si absents
  db.run(`INSERT OR IGNORE INTO stats (key, value) VALUES ('visites', 0)`);
  db.run(`INSERT OR IGNORE INTO stats (key, value) VALUES ('ajouts_panier', 0)`);
});
// --- Statistiques ---
// Incrémenter le compteur de visites
app.post('/api/stats/visite', (req, res) => {
  db.run('UPDATE stats SET value = value + 1 WHERE key = "visites"', err => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});
// Incrémenter le compteur d'ajouts au panier
app.post('/api/stats/ajout_panier', (req, res) => {
  db.run('UPDATE stats SET value = value + 1 WHERE key = "ajouts_panier"', err => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});
// Récupérer les stats (pour l'admin)
app.get('/api/stats', (req, res) => {
  db.all('SELECT * FROM stats', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const stats = {};
    rows.forEach(row => { stats[row.key] = row.value; });
    res.json(stats);
  });
});

// ROUTES API
// --- Catégories ---
app.get('/api/categories', (req, res) => {
  db.all('SELECT * FROM categories', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/categories', (req, res) => {
  const { name } = req.body;
  db.run('INSERT INTO categories (name) VALUES (?)', [name], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, name });
  });
});

app.put('/api/categories/:id', (req, res) => {
  const { name } = req.body;
  db.run('UPDATE categories SET name = ? WHERE id = ?', [name, req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: req.params.id, name });
  });
});


app.delete('/api/categories/:id', (req, res) => {
  db.run('DELETE FROM categories WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Nouvelle route : obtenir une catégorie par son id
app.get('/api/categories/:id', (req, res) => {
  db.get('SELECT * FROM categories WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Catégorie non trouvée' });
    res.json(row);
  });
});

// --- Produits ---

// Produits d'une catégorie
app.get('/api/categories/:id/products', (req, res) => {
  db.all('SELECT * FROM products WHERE category_id = ?', [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});
app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/products/:id', (req, res) => {
  db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(row);
  });
});

app.post('/api/products', (req, res) => {
  const { title, description, category_id } = req.body;
  db.run('INSERT INTO products (title, description, category_id) VALUES (?, ?, ?)', [title, description, category_id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, title, description, category_id });
  });
});

app.put('/api/products/:id', (req, res) => {
  const { title, description, category_id } = req.body;
  db.run('UPDATE products SET title = ?, description = ?, category_id = ? WHERE id = ?', [title, description, category_id, req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: req.params.id, title, description, category_id });
  });
});

app.delete('/api/products/:id', (req, res) => {
  db.run('DELETE FROM products WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// --- Photos (upload) ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

app.post('/api/products/:id/photos', upload.array('photos', 10), (req, res) => {
  const productId = req.params.id;
  const files = req.files;
  if (!files) return res.status(400).json({ error: 'No files uploaded' });
  const stmt = db.prepare('INSERT INTO photos (product_id, url) VALUES (?, ?)');
  files.forEach(file => {
    stmt.run(productId, '/uploads/' + file.filename);
  });
  stmt.finalize();
  res.json({ success: true });
});

app.get('/api/products/:id/photos', (req, res) => {
  db.all('SELECT * FROM photos WHERE product_id = ?', [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// --- Démarrage du serveur ---
app.listen(PORT, () => {
  console.log(`Serveur Le Cadeau Idéal lancé sur http://localhost:${PORT}`);
});
