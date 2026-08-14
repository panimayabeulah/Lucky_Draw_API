const Joi = require('joi');

module.exports.errorLog = Joi.object().keys({
  platform: Joi.string().required().allow(''),
  Module: Joi.string().required().allow(''),
  error: Joi.string().required().allow(''),
  functionality: Joi.string().required().allow(''),
});

module.exports.errorlogInfo = Joi.object().keys({
  user_id: Joi.number().required(),
  user_name: Joi.string().required(),
  platform: Joi.string().required().allow(''),
  Module: Joi.string().required().allow(''),
  error: Joi.string().required().allow(''),
  functionality: Joi.string().required().allow(''),
});