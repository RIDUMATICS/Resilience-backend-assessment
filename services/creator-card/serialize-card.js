/**
 * @param {object} doc
 * @param {object} [options={}]
 * @param {boolean} [options.includeAccessCode=false]
 * @returns {object}
 */
function serializeCard(doc, options = {}) {
  const { _id, ...rest } = doc;

  const response = {
    id: _id,
    title: rest.title,
    description: rest.description ?? null,
    slug: rest.slug,
    creator_reference: rest.creator_reference,
    links: rest.links ?? [],
    service_rates: rest.service_rates ?? null,
    status: rest.status,
    access_type: rest.access_type,
    created: rest.created,
    updated: rest.updated,
    deleted: rest.deleted === 0 || rest.deleted == null ? null : rest.deleted,
  };

  if (options.includeAccessCode) {
    response.access_code = rest.access_code ?? null;
  }

  return response;
}

module.exports = serializeCard;
