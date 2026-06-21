module.exports = {
  CREATED: 'Creator Card Created Successfully.',
  RETRIEVED: 'Creator Card Retrieved Successfully.',
  DELETED: 'Creator Card Deleted Successfully.',
  INVALID_LINK_URL: 'Invalid URL: Ensure all links start with http:// or https://',
  INVALID_ACCESS_CODE:
    'Invalid access code: Ensure access code is exactly 6 alphanumeric characters',
  ACCESS_CODE_REQUIRED: 'access_code is required when access_type is private',
  ACCESS_CODE_NOT_ALLOWED: 'access_code can only be set on private cards',
  INVALID_SLUG: 'Invalid slug format: Only letters, numbers, hyphens and underscores are allowed',
  SLUG_TAKEN: 'Slug already taken: This slug is already in use by another creator',
  INVALID_RATES: 'Invalid rates: Ensure rates is a non-empty array',
  INVALID_RATE_AMOUNT: 'Invalid rate amount: Ensure amount is a positive integer',
  CARD_NOT_FOUND: 'Creator card not found',
  CARD_IS_PRIVATE: 'This card is private. An access code is required',
  INVALID_ACCESS_CODE_SUPPLIED: 'Invalid access code',
};
