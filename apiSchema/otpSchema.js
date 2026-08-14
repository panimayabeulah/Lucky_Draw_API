const Joi = require('joi');

const authFields = {
  user_id: Joi.number().integer().required(),
  user_name: Joi.string().required()
};

/** Generate 4-digit OTP for registration user (op_usid = reg_id)
 * otp_send_type: 1 = SMS, 2 = WhatsApp
 */
module.exports.generateOtp = Joi.object().keys({
  ...authFields,
  reg_id: Joi.number().integer().required(),
  otp_send_type: Joi.number().valid(1, 2).required()
});
