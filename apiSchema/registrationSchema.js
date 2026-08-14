const Joi = require('joi');

const authFields = {
  user_id: Joi.number().integer().required(),
  user_name: Joi.string().required()
};

/** Insert lucky draw registration user — public, no auth */
module.exports.setRegistration = Joi.object().keys({
  reg_user_name: Joi.string().required(),
  reg_mobile_no: Joi.string().required()
});

/** Update registration status — requires OTP; lucky_draw_date = CURRENT_TIMESTAMP */
module.exports.updateStatus = Joi.object().keys({
  ...authFields,
  reg_id: Joi.number().integer().required(),
  status_code: Joi.number().integer().required(),
  otp: Joi.number().integer().min(1000).max(9999).required()
});

/** List registrations — filter by status_code (optional; omit for all) */
module.exports.getRegistrationList = Joi.object().keys({
  ...authFields,
  status_code: Joi.number().integer().optional().allow(null)
});
