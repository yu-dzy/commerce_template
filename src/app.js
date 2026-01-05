const express = require('express');
const path = require('path');

const productRoutes = require('./routes/productRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static frontend
const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

// Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Error pages (HTML)
app.get('/errors/:name', (req, res) => {
  const name = req.params.name;

  const map = {
    'no-products': { file: 'no-products.html', status: 200 },
    'no-product': { file: 'no-product.html', status: 200 },
    'product-doesnt-exist': { file: 'product-doesnt-exist.html', status: 422 },
    'not-found': { file: 'not-found.html', status: 404 }
  };

  const entry = map[name];
  if (!entry) return res.redirect('/errors/not-found');

  return res.status(entry.status).sendFile(path.join(publicDir, 'errors', entry.file));
});

// API-like routes per requirements
app.use('/products', productRoutes);
app.use('/favorites', favoriteRoutes);

// Catch-all unsupported routes
app.use(notFound);

// Error middleware (JSON)
app.use(errorHandler);

module.exports = app;
