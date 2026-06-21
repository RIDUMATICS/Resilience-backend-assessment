const repositoryFactory = require('@app-core/repository-factory');

// Pass the model directly — get-model.js accepts either a string key
// (from models/index.js) or the model itself. Using the model directly
// avoids any string-key mismatch with the index export name.
module.exports = repositoryFactory('CreatorCard');
