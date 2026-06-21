const validator = require('@app-core/validator');
const { ERROR_CODE, throwAppError } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');

const serializeCard = require('@app/services/creator-card/serialize-card');
const { CreatorCardMessages } = require('@app/messages');
const CreatorCardRepository = require('@app/repository/creator-card');

const { CUSTOM_ERROR_CODE, CURRENCIES, ACCESS_TYPES, STATUSES } = require('./constants');
const isValidUrl = require('./is-valid-url');
const isPositiveInteger = require('./is-positive-integer');
const isValidAccessCode = require('./is-valid-access-code');
const isValidSlugFormat = require('./is-valid-slug-format');
const slugify = require('./slugify');

const spec = `root {
  title string<trim|lengthBetween:3,100>
  description? string<trim|maxLength:500>
  slug? string<trim|lengthBetween:5,50>
  creator_reference string<trim|length:20>
  links[]? {
    title string<trim|lengthBetween:1,100>
    url string<trim|maxLength:200>
  }
  service_rates? {
    currency string(${Object.values(CURRENCIES).join('|')})
    rates[] {
      name string<trim|lengthBetween:3,100>
      description? string<trim|maxLength:250>
      amount number<min:1>
    }
  }
  status string(${Object.values(STATUSES).join('|')})
  access_type? string(${Object.values(ACCESS_TYPES).join('|')})
  access_code? string<trim|length:6>
}`;

const parsedSpec = validator.parse(spec);

async function isExistingSlug(slug) {
  const existingCard = await CreatorCardRepository.findOne({ query: { slug } });
  return !!existingCard;
}

async function generateAutoSlug(title, hasSuffix = false) {
  const slug = slugify(title, { needsSuffix: hasSuffix });

  if (await isExistingSlug(slug)) {
    return generateAutoSlug(title, true);
  }

  return slug;
}

/**
 * @param {object} data
 * @param {object} [options={}]
 * @returns {Promise<object>} Serialized Creator Card (with access_code)
 */
async function createCreatorCard(data, _options = {}) {
  const validatedData = validator.validate(data, parsedSpec);

  // Default access_type to 'public' when omitted
  const accessType = validatedData.access_type ?? ACCESS_TYPES.PUBLIC;
  validatedData.access_type = accessType;

  // --- Link URL format ---
  if (validatedData.links) {
    validatedData.links.forEach((link) => {
      if (!isValidUrl(link.url)) {
        throwAppError(CreatorCardMessages.INVALID_LINK_URL, ERROR_CODE.VALIDATIONERR, {
          context: { code: CUSTOM_ERROR_CODE.INVALID_LINK_URL },
        });
      }
    });
  }

  // --- Service rates ---
  if (validatedData.service_rates) {
    if (validatedData.service_rates.rates.length === 0) {
      throwAppError(CreatorCardMessages.INVALID_RATES, ERROR_CODE.VALIDATIONERR, {
        context: { code: CUSTOM_ERROR_CODE.INVALID_RATES },
      });
    }
    validatedData.service_rates.rates.forEach((rate) => {
      if (!isPositiveInteger(rate.amount)) {
        throwAppError(CreatorCardMessages.INVALID_RATE_AMOUNT, ERROR_CODE.VALIDATIONERR, {
          context: { code: CUSTOM_ERROR_CODE.INVALID_RATE_AMOUNT },
        });
      }
    });
  }

  // --- Access code conditional rules ---
  if (accessType === ACCESS_TYPES.PRIVATE) {
    if (!validatedData.access_code) {
      throwAppError(CreatorCardMessages.ACCESS_CODE_REQUIRED, ERROR_CODE.VALIDATIONERR, {
        context: { code: CUSTOM_ERROR_CODE.ACCESS_CODE_REQUIRED },
      });
    } else if (!isValidAccessCode(validatedData.access_code)) {
      throwAppError(CreatorCardMessages.INVALID_ACCESS_CODE, ERROR_CODE.VALIDATIONERR, {
        context: { code: CUSTOM_ERROR_CODE.INVALID_ACCESS_CODE },
      });
    }
  } else if (validatedData.access_code && accessType !== ACCESS_TYPES.PRIVATE) {
    throwAppError(CreatorCardMessages.ACCESS_CODE_NOT_ALLOWED, ERROR_CODE.VALIDATIONERR, {
      context: { code: CUSTOM_ERROR_CODE.ACCESS_CODE_NOT_ALLOWED },
    });
  }

  // --- Slug: validate client-provided or auto-generate ---
  if (validatedData.slug) {
    if (!isValidSlugFormat(validatedData.slug)) {
      throwAppError(CreatorCardMessages.INVALID_SLUG, ERROR_CODE.VALIDATIONERR, {
        context: { code: CUSTOM_ERROR_CODE.INVALID_SLUG },
      });
    }
    if (await isExistingSlug(validatedData.slug)) {
      throwAppError(CreatorCardMessages.SLUG_TAKEN, ERROR_CODE.VALIDATIONERR, {
        context: { code: CUSTOM_ERROR_CODE.SLUG_TAKEN },
      });
    }
  } else {
    validatedData.slug = await generateAutoSlug(validatedData.title);
  }

  try {
    const card = await CreatorCardRepository.create(validatedData);

    return serializeCard(card, { includeAccessCode: true });
  } catch (error) {
    appLogger.errorX(error, 'create-creator-card-error');
    throw error;
  }
}

module.exports = createCreatorCard;
