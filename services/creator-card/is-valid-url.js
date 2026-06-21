const URL_PATTERN = /^https?:\/\//;

/**
 * Returns true when a URL starts with http:// or https://.
 *
 * @param {string} url
 * @returns {boolean}
 */
function isValidUrl(url) {
  return URL_PATTERN.test(url);
}

module.exports = isValidUrl;
