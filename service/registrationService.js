/** Lucky draw registration — table: trn_registration */

const commonService = require('./commonService');
const errorlogService = require('./ErrorLogMgmtService');
const otpService = require('./otpService');
const constants = require('../constants');
const pool = require('../database/connection');

async function validateLoginUser(req) {
  const varDecoded = await commonService.validateToken(req);
  if (!varDecoded) { return constants.COMMON.INVALID_TOKEN; }
  const checkuser = await commonService.checkUserId(req.body);
  if (!checkuser) { return constants.COMMON.INVALID_USER; }
  return null;
}

function mapRow(row, index) {
  return {
    sno: index + 1,
    reg_code: Number(row.reg_code),
    reg_id: Number(row.reg_id),
    reg_user_name: row.reg_user_name,
    reg_mobile_no: row.reg_mobile_no,
    status_code: Number(row.status_code),
    created_at: row.created_at,
    lucky_draw_date: row.lucky_draw_date
  };
}

/** Insert registration user — public; status_code always 1 */
module.exports.setRegistration = async (req) => {
  try {
    const { reg_user_name, reg_mobile_no } = req.body;

    const mobile = String(reg_mobile_no).trim();
    const existing = await pool.query(
      `SELECT reg_id FROM trn_registration WHERE reg_mobile_no = $1 LIMIT 1`,
      [mobile]
    );
    if (existing.rows.length) {
      return constants.COMMON.EXIST_RESPONSE;
    }

    const nextId = await pool.query(
      `SELECT COALESCE(MAX(reg_id), 0) + 1 AS next_id FROM trn_registration`
    );
    const regId = Number(nextId.rows[0].next_id);

    const result = await pool.query(
      `INSERT INTO trn_registration
        (reg_id, reg_user_name, reg_mobile_no, status_code, created_at, lucky_draw_date)
       VALUES ($1, $2, $3, 1, CURRENT_TIMESTAMP, NULL)
       RETURNING reg_code, reg_id, reg_user_name, reg_mobile_no, status_code, created_at, lucky_draw_date`,
      [regId, String(reg_user_name).trim(), mobile]
    );

    return {
      ...constants.COMMON.SAVE_RESPONSE,
      data: mapRow(result.rows[0], 0)
    };
  } catch (error) {
    await errorlogService.errorlog(
      constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME,
      'Registration',
      error,
      'setRegistration'
    );
    return {
      status: constants.COMMON.ERROR_CODE,
      successcode: constants.COMMON.ERROR_CODE,
      message: error.message || error
    };
  }
};

/** Update status — verifies OTP, then sets lucky_draw_date = CURRENT_TIMESTAMP */
module.exports.updateStatus = async (req) => {
  const client = await pool.connect();
  try {
    const authError = await validateLoginUser(req);
    if (authError) { return authError; }

    const { reg_id, status_code, otp } = req.body;

    await client.query('BEGIN');

    const existing = await client.query(
      `SELECT reg_id FROM trn_registration WHERE reg_id = $1 FOR UPDATE`,
      [Number(reg_id)]
    );
    if (!existing.rows.length) {
      await client.query('ROLLBACK');
      return constants.COMMON.NORECORD_RESPONSE;
    }

    const otpCheck = await otpService.verifyActiveOtp(reg_id, otp, client);
    if (!otpCheck.ok) {
      await client.query('ROLLBACK');
      return otpCheck.response;
    }

    const result = await client.query(
      `UPDATE trn_registration
       SET status_code = $1, lucky_draw_date = CURRENT_TIMESTAMP
       WHERE reg_id = $2
       RETURNING reg_code, reg_id, reg_user_name, reg_mobile_no, status_code, created_at, lucky_draw_date`,
      [Number(status_code), Number(reg_id)]
    );

    await otpService.markOtpUsed(otpCheck.otpPk, client);

    await client.query('COMMIT');

    const winner = result.rows[0];
    const mobileNo = String(winner.reg_mobile_no || '').replace(/\D/g, '').slice(-10);
    const winnerMsgSent = await commonService.sendWhatsAppWinnerMessage({
      name: winner.reg_user_name,
      mobileNo
    });

    return {
      ...constants.COMMON.UPDATE_RESPONSE,
      data: {
        ...mapRow(winner, 0),
        winner_msg_sent: winnerMsgSent
      }
    };
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch (_) { /* ignore */ }
    await errorlogService.errorlog(
      constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME,
      'Registration',
      error,
      'updateStatus'
    );
    return {
      status: constants.COMMON.ERROR_CODE,
      successcode: constants.COMMON.ERROR_CODE,
      message: error.message || error
    };
  } finally {
    client.release();
  }
};

/** List registrations — filter by status_code when provided */
module.exports.getRegistrationList = async (req) => {
  try {
    const authError = await validateLoginUser(req);
    if (authError) { return authError; }

    const { status_code } = req.body;
    let result;

    if (status_code !== undefined && status_code !== null && status_code !== '') {
      result = await pool.query(
        `SELECT reg_code, reg_id, reg_user_name, reg_mobile_no, status_code, created_at, lucky_draw_date
         FROM trn_registration
         WHERE status_code = $1
         ORDER BY reg_id DESC`,
        [Number(status_code)]
      );
    } else {
      result = await pool.query(
        `SELECT reg_code, reg_id, reg_user_name, reg_mobile_no, status_code, created_at, lucky_draw_date
         FROM trn_registration
         ORDER BY reg_id DESC`
      );
    }

    if (!result.rows.length) {
      return constants.COMMON.NORECORD_RESPONSE;
    }

    return {
      ...constants.COMMON.DATAFETCH_RESPONSE,
      data: result.rows.map(mapRow)
    };
  } catch (error) {
    await errorlogService.errorlog(
      constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME,
      'Registration',
      error,
      'getRegistrationList'
    );
    return {
      status: constants.COMMON.ERROR_CODE,
      successcode: constants.COMMON.ERROR_CODE,
      message: error.message || error
    };
  }
};
