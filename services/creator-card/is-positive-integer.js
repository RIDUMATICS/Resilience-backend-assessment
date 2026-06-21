/**
 * Returns true when a value is a positive integer (no decimals, no zero, no negatives).
 *
 * @param {number} value
 * @returns {boolean}
 */
function isPositiveInteger(value) {
  return Number.isInteger(value) && value >= 1;
}

module.exports = isPositiveInteger;
