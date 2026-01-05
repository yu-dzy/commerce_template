const path = require('path');
const Product = require('../models/Product');
const { ApiError } = require('../utils/apiError');
const {
  parsePositiveInt,
  parseSemicolonList,
  validateAllowedList,
  requireValidObjectId
} = require('../middleware/validate');

const PAGE_SIZE = 9;

function publicPath(...parts) {
  return path.join(__dirname, '..', '..', 'public', ...parts);
}

async function getProducts(req, res, next) {
  try {
    const page = parsePositiveInt(req.query.page, 1);
    if (page === null) throw new ApiError(400, 'BadRequest', 'Query param "page" must be a positive integer.');

    const allowedBrands = new Set(Product.ALLOWED_BRANDS);
    const allowedTypes = new Set(Product.ALLOWED_TYPES);

    const brands = validateAllowedList(parseSemicolonList(req.query.brand), allowedBrands, 'brand');
    const types = validateAllowedList(parseSemicolonList(req.query.type), allowedTypes, 'type');

    const filter = {};
    if (brands && brands.length > 0) filter.brand = { $in: brands };
    if (types && types.length > 0) filter.type = { $in: types };

    const totalCount = await Product.countDocuments(filter);
    const totalPages = totalCount === 0 ? 0 : Math.ceil(totalCount / PAGE_SIZE);

    // If filters produce 0 results, return 200 and let frontend show "No products found" page.
    if (totalCount === 0) {
      return res.status(200).json({
        products: [],
        pagination: { page: 1, pageSize: PAGE_SIZE, totalPages: 0, totalCount: 0 },
        meta: {
          message: 'No products found for the selected filters.',
          code: 'NO_PRODUCTS',
          redirect: '/errors/no-products'
        }
      });
    }

    if (page > totalPages) {
      throw new ApiError(422, 'PageOutOfRange', `Page ${page} is out of range. Total pages: ${totalPages}.`);
    }

    const products = await Product.find(filter)
      .sort({ createdAt: 1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean();

    return res.status(200).json({
      products,
      pagination: { page, pageSize: PAGE_SIZE, totalPages, totalCount },
      allowed: {
        brands: Product.ALLOWED_BRANDS,
        types: Product.ALLOWED_TYPES
      }
    });
  } catch (err) {
    next(err);
  }
}

async function renderProductPage(req, res, next) {
  try {
    const { productId } = req.params;
    if (!productId) throw new ApiError(400, 'BadRequest', 'Missing productId.');

    // Validate ID format + existence per requirements.
    if (!Product.db?.readyState) {
      // DB not ready; still show an error page.
      return res.status(500).sendFile(publicPath('errors', 'product-doesnt-exist.html'));
    }

    requireValidObjectId(productId);
    const exists = await Product.exists({ _id: productId });
    if (!exists) {
      return res.status(422).sendFile(publicPath('errors', 'product-doesnt-exist.html'));
    }

    return res.status(200).sendFile(publicPath('product.html'));
  } catch (err) {
    // For invalid product IDs, show the "doesn't exist" page.
    if (err && err.status === 422) {
      return res.status(422).sendFile(publicPath('errors', 'product-doesnt-exist.html'));
    }
    next(err);
  }
}

async function getProductById(req, res, next) {
  try {
    const { productId } = req.params;
    requireValidObjectId(productId);

    const product = await Product.findById(productId).lean();
    if (!product) {
      throw new ApiError(422, 'ProductNotFound', 'Product ID does not exist.', { redirect: '/errors/product-doesnt-exist' });
    }

    return res.status(200).json({ product });
  } catch (err) {
    next(err);
  }
}

async function getSameBrand(req, res, next) {
  try {
    const { productId } = req.params;
    requireValidObjectId(productId);

    const product = await Product.findById(productId).lean();
    if (!product) {
      throw new ApiError(422, 'ProductNotFound', 'Product ID does not exist.', { redirect: '/errors/product-doesnt-exist' });
    }

    const sameBrand = await Product.find({ brand: product.brand, _id: { $ne: product._id } })
      .sort({ createdAt: 1 })
      .limit(9)
      .lean();

    return res.status(200).json({ sameBrand });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProducts, renderProductPage, getProductById, getSameBrand };
