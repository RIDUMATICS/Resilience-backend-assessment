const validator = require('@app-core/validator');
const { ERROR_CODE, throwAppError } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');
const { CreatorCardMessages } = require('@app/messages');
const CreatorCardRepository = require('@app/repository/creator-card');
const serializeCard = require('./serialize-card');
const isValidAccessCode = require('./is-valid-access-code');
const isValidSlugFormat = require('./is-valid-slug-format');
const { CUSTOM_ERROR_CODE, ACCESS_TYPES, STATUSES } = require('./constants');

const spec = `root {
  slug string<trim|lengthBetween:5,50>
  access_code? string<trim|length:6>
}`;

const parsedSpec = validator.parse(spec);

/**
 * @param {object} data
 * @param {object} [options={}]
 * @returns {Promise<object>} Serialized Creator Card (without access_code)
 */
async function retrieveCreatorCard(data, _options = {}) {
  const validatedData = validator.validate(data, parsedSpec);
  const { slug, access_code: accessCode } = validatedData;

  // Validate Slug Format no need for hitting database for wrong formatted slug
  if (!isValidSlugFormat(slug)) {
    throwAppError(CreatorCardMessages.INVALID_SLUG, ERROR_CODE.VALIDATIONERR, {
      context: {
        code: CUSTOM_ERROR_CODE.INVALID_SLUG,
      },
    });
  }

  // Validate Access Code no need for hitting database for wrong formatted access code
  if (accessCode && !isValidAccessCode(accessCode)) {
    throwAppError(CreatorCardMessages.INVALID_ACCESS_CODE, ERROR_CODE.VALIDATIONERR, {
      context: {
        code: CUSTOM_ERROR_CODE.INVALID_ACCESS_CODE,
      },
    });
  }

  let creatorCard;
  try {
    // Use findOne helper since findBySlug doesn't exist on Repository Factory
    creatorCard = await CreatorCardRepository.findOne({ query: { slug } });
  } catch (error) {
    appLogger.errorX(error, 'retrieve-creator-card-error');
    throw error;
  }

  if (!creatorCard) {
    throwAppError(CreatorCardMessages.CARD_NOT_FOUND, ERROR_CODE.NOTFOUND, {
      context: {
        code: CUSTOM_ERROR_CODE.CARD_NOT_FOUND,
      },
    });
  }

  if (creatorCard.status === STATUSES.DRAFT) {
    throwAppError(CreatorCardMessages.CARD_NOT_FOUND, ERROR_CODE.NOTFOUND, {
      context: {
        code: CUSTOM_ERROR_CODE.CARD_IS_DRAFT,
      },
    });
  }

  if (creatorCard.access_type === ACCESS_TYPES.PRIVATE) {
    if (!accessCode) {
      throwAppError(CreatorCardMessages.CARD_IS_PRIVATE, ERROR_CODE.INVLDREQ, {
        context: {
          code: CUSTOM_ERROR_CODE.CARD_IS_PRIVATE,
        },
      });
    }

    if (accessCode !== creatorCard.access_code) {
      throwAppError(CreatorCardMessages.INVALID_ACCESS_CODE_SUPPLIED, ERROR_CODE.INVLDREQ, {
        context: {
          code: CUSTOM_ERROR_CODE.INVALID_ACCESS_CODE,
        },
      });
    }
  }

  return serializeCard(creatorCard);
}

module.exports = retrieveCreatorCard;
