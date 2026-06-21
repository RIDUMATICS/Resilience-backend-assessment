const SLUG_PATTERN = /^[a-z0-9\-_]+$/i;

/**
 * Returns true when a slug contains only letters, numbers, hyphens, and underscores.
 *
 * @param {string} slug
 * @returns {boolean}
 */
function isValidSlugFormat(slug) {
  return SLUG_PATTERN.test(slug);
}

module.exports = isValidSlugFormat;
