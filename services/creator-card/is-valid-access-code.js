const ACCESS_CODE_PATTERN = /^[a-zA-Z0-9]{6}$/;

/**
 * Returns true when an access code is exactly 6 alphanumeric characters.
 *
 * @param {string} code
 * @returns {boolean}
 */
function isValidAccessCode(code) {
  return ACCESS_CODE_PATTERN.test(code);
}

module.exports = isValidAccessCode;
