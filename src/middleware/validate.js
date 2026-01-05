const mongoose = require('mongoose');
const { ApiError } = require('../utils/apiError');

function parsePositiveInt(value, fallback = null) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

function parseSemicolonList(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return [];
  return trimmed.split(';').map(s => s.trim()).filter(Boolean);
}

function validateAllowedList(list, allowedSet, kind) {
  if (list === null) return null; // not provided
  const invalid = list.filter(v => !allowedSet.has(v));
  if (invalid.length) {
    throw new ApiError(
      422,
      'InvalidFilter',
      `${kind} filter contains invalid value(s): ${invalid.join(', ')}`,
      { invalid, kind, allowed: Array.from(allowedSet) }
    );
  }
  return list;
}

function requireValidObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(422, 'InvalidProductId', 'Product ID format is invalid.');
  }
}

module.exports = {
  parsePositiveInt,
  parseSemicolonList,
  validateAllowedList,
  requireValidObjectId
};
