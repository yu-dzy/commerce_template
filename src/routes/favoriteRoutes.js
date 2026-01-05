const express = require('express');
const router = express.Router();

const { listFavorites, favorite, unfavorite } = require('../controllers/favoriteController');

router.get('/', listFavorites);
router.post('/:productId', favorite);
router.delete('/:productId', unfavorite);

module.exports = router;
