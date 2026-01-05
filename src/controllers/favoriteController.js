const Product = require('../models/Product');
const { ApiError } = require('../utils/apiError');
const { requireValidObjectId } = require('../middleware/validate');

async function listFavorites(req, res, next) {
  try {
    const favorites = await Product.find({ isFavorited: true })
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();

    return res.status(200).json({ favorites });
  } catch (err) {
    next(err);
  }
}

async function favorite(req, res, next) {
  try {
    const { productId } = req.params;
    requireValidObjectId(productId);

    const product = await Product.findById(productId);
    if (!product) {
      throw new ApiError(422, 'ProductNotFound', 'No product found with that ID.', { redirect: '/errors/no-product' });
    }

    product.isFavorited = true;
    await product.save();

    return res.status(200).json({
      message: 'Product favorited.',
      productId: String(product._id)
    });
  } catch (err) {
    next(err);
  }
}

async function unfavorite(req, res, next) {
  try {
    const { productId } = req.params;
    requireValidObjectId(productId);

    const product = await Product.findById(productId);
    if (!product) {
      throw new ApiError(422, 'ProductNotFound', 'No product found with that ID.', { redirect: '/errors/no-product' });
    }

    product.isFavorited = false;
    await product.save();

    return res.status(200).json({
      message: 'Product unfavorited.',
      productId: String(product._id)
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { listFavorites, favorite, unfavorite };
