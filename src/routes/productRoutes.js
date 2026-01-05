const express = require('express');
const router = express.Router();

const {
  getProducts,
  renderProductPage,
  getProductById,
  getSameBrand
} = require('../controllers/productController');

// JSON list with pagination + filters
router.get('/', getProducts);

// HTML product page (server validates productId + existence)
router.get('/details/:productId', renderProductPage);

// JSON detail + same-brand
router.get('/:productId/same-brand', getSameBrand);
router.get('/:productId', getProductById);

module.exports = router;
