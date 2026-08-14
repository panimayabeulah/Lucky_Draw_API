const Joi = require('joi');

/** Admin login — us_name + us_pwd from mr_users */
module.exports.login = Joi.object().keys({
  user_name: Joi.string().required(),
  password: Joi.string().max(25).required()
});

module.exports.refreshToken = Joi.object().keys({
  token: Joi.string(),
  user: Joi.string().optional()
});
