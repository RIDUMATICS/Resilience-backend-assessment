const validator = require('@app-core/validator');
const { ERROR_CODE, throwAppError } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');
const { CreatorCardMessages } = require('@app/messages');
const CreatorCardRepository = require('@app/repository/creator-card');
const serializeCard = require('./serialize-card');
const { CUSTOM_ERROR_CODE } = require('./constants');

const spec = `root {
  slug string<trim|lengthBetween:5,50>
  creator_reference string<trim|length:20>
}`;

const parsedSpec = validator.parse(spec);

/**
 * @param {object} serviceData
 * @param {object} [options={}]
 * @returns {Promise<object>} Serialized deleted card data (with access_code)
 */
async function deleteCreatorCard(serviceData, _options = {}) {
  const data = validator.validate(serviceData, parsedSpec);
  let response;

  try {
    // Find the card by slug and creator_reference to verify existence and ownership
    const existingCreatorCard = await CreatorCardRepository.findOne({
      query: {
        slug: data.slug,
        creator_reference: data.creator_reference,
      },
    });

    if (!existingCreatorCard) {
      throwAppError(CreatorCardMessages.CARD_NOT_FOUND, ERROR_CODE.NOTFOUND, {
        context: { code: CUSTOM_ERROR_CODE.CARD_NOT_FOUND },
      });
    }

    const deletionTimestamp = Date.now();
    await CreatorCardRepository.deleteOne({ query: { slug: data.slug } });

    response = serializeCard(
      { ...existingCreatorCard, deleted: deletionTimestamp },
      { includeAccessCode: true }
    );
  } catch (error) {
    appLogger.errorX(error, 'delete-creator-card-error');
    throw error;
  }

  return response;
}

module.exports = deleteCreatorCard;
