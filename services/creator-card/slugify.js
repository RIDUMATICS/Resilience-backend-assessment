const { randomBytes } = require('@app-core/randomness');

const DEFAULT_MIN_LENGTH = 5;
const DEFAULT_MAX_LENGTH = 50;
const SUFFIX_LENGTH = 6;

/**
 * Generate a random 6-character hex suffix using crypto randomBytes.
 *
 * @returns {string} e.g. "a8x2gh"
 */
function generateSlugSuffix() {
  return randomBytes(SUFFIX_LENGTH);
}

/**
 * Convert free text into a URL-safe slug.
 *
 * Steps:
 *  1. Lowercase
 *  2. Replace whitespace with hyphens
 *  3. Strip characters that are not letters, numbers, hyphens, or underscores
 *  4. If result is shorter than minLength OR needsSuffix is true, append a random hex suffix
 *  5. Truncate to maxLength
 *
 * @param {string} text
 * @param {object} [options={}]
 * @param {boolean} [options.needsSuffix=false] - Force a suffix even when length is fine
 * @param {number}  [options.minLength=5]
 * @param {number}  [options.maxLength=50]
 * @returns {string}
 */
function slugify(text, options = {}) {
  const {
    needsSuffix = false,
    maxLength = DEFAULT_MAX_LENGTH,
    minLength = DEFAULT_MIN_LENGTH,
  } = options;

  let base = text
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\-_]/g, '');

  const addSuffix = needsSuffix || base.length < minLength;

  if (addSuffix) {
    base = base === '' ? generateSlugSuffix() : `${base}-${generateSlugSuffix()}`;
  }

  if (base.length > maxLength) {
    base = base.slice(0, maxLength);
  }

  return base;
}

module.exports = slugify;
