/** OTP — table: trn_otp (op_usid = trn_registration.reg_id) */

const commonService = require('./commonService');
const errorlogService = require('./ErrorLogMgmtService');
const constants = require('../constants');
const pool = require('../database/connection');

const OTP_ACTIVE = 1;
const OTP_USED = 2;
const OTP_VALIDITY_MINUTES = constants.SETTINGS.OTP.VALIDITY_MINUTES;
const OTP_SEND_TYPE = constants.SETTINGS.OTP.SEND_TYPE;

async function validateLoginUser(req) {
  const varDecoded = await commonService.validateToken(req);
  if (!varDecoded) { return constants.COMMON.INVALID_TOKEN; }
  const checkuser = await commonService.checkUserId(req.body);
  if (!checkuser) { return constants.COMMON.INVALID_USER; }
  return null;
}

function generateFourDigitOtp() {
  return Math.floor(1000 + Math.random() * 9000);
}

/** Generate 4-digit OTP and store in trn_otp
 * otp_send_type: 1 = SMS (skipped for now), 2 = WhatsApp
 */
module.exports.generateOtp = async (req) => {
  try {
    const authError = await validateLoginUser(req);
    if (authError) { return authError; }

    const regId = Number(req.body.reg_id);
    const otpSendType = Number(req.body.otp_send_type);

    const user = await pool.query(
      `SELECT reg_id, reg_user_name, reg_mobile_no FROM trn_registration WHERE reg_id = $1`,
      [regId]
    );
    if (!user.rows.length) {
      return constants.COMMON.NORECORD_RESPONSE;
    }

    const otpValue = generateFourDigitOtp();
    const mobileNo = String(user.rows[0].reg_mobile_no || '').replace(/\D/g, '').slice(-10);

    await pool.query(
      `UPDATE trn_otp SET op_status_code = $1 WHERE op_usid = $2 AND op_status_code = $3`,
      [OTP_USED, regId, OTP_ACTIVE]
    );

    const result = await pool.query(
      `INSERT INTO trn_otp (op_usid, op_otp_code, op_status_code, op_created_at)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
       RETURNING otp_code, op_usid, op_otp_code, op_status_code, op_created_at`,
      [regId, otpValue, OTP_ACTIVE]
    );

    let otpSent = false;
    if (otpSendType === OTP_SEND_TYPE.WHATSAPP) {
      otpSent = await commonService.sendWhatsAppTemplateMessage({
        mobileNo,
        otpValue: String(otpValue)
      });
    }
    // SMS (otp_send_type = 1) skipped for now

    const row = result.rows[0];
    return {
      ...constants.COMMON.OTP_GENERATED_RESPONSE,
      data: {
        otp_code: Number(row.otp_code),
        reg_id: Number(row.op_usid),
        status_code: Number(row.op_status_code),
        created_at: row.op_created_at,
        valid_minutes: OTP_VALIDITY_MINUTES,
        otp_send_type: otpSendType,
        otp_sent: otpSent,
        reg_user_name: user.rows[0].reg_user_name,
        reg_mobile_no: user.rows[0].reg_mobile_no
      }
    };
  } catch (error) {
    await errorlogService.errorlog(
      constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME,
      'OTP',
      error,
      'generateOtp'
    );
    return {
      status: constants.COMMON.ERROR_CODE,
      successcode: constants.COMMON.ERROR_CODE,
      message: error.message || error
    };
  }
};

/**
 * Verify active OTP for reg_id within VALIDITY_MINUTES from constants.
 * Returns { ok: true, otpPk } or { ok: false, response }
 */
module.exports.verifyActiveOtp = async (regId, otp, client = pool) => {
  const result = await client.query(
    `SELECT otp_code, op_created_at,
            (op_created_at + ($4 * INTERVAL '1 minute') >= CURRENT_TIMESTAMP) AS is_valid
     FROM trn_otp
     WHERE op_usid = $1 AND op_otp_code = $2 AND op_status_code = $3
     ORDER BY otp_code DESC
     LIMIT 1
     FOR UPDATE`,
    [Number(regId), Number(otp), OTP_ACTIVE, OTP_VALIDITY_MINUTES]
  );

  if (!result.rows.length) {
    return { ok: false, response: constants.COMMON.INVALID_OTP_RESPONSE };
  }

  const row = result.rows[0];
  if (!row.is_valid) {
    await module.exports.markOtpUsed(Number(row.otp_code), client);
    return { ok: false, response: constants.COMMON.OTP_EXPIRED_RESPONSE };
  }

  return { ok: true, otpPk: Number(row.otp_code) };
};

/** Mark OTP as used */
module.exports.markOtpUsed = async (otpPk, client = pool) => {
  await client.query(
    `UPDATE trn_otp SET op_status_code = $1 WHERE otp_code = $2`,
    [OTP_USED, Number(otpPk)]
  );
};

module.exports.OTP_ACTIVE = OTP_ACTIVE;
module.exports.OTP_USED = OTP_USED;
