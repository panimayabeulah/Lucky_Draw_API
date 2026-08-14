const commonService = require('../service/commonService');
const token = require('../middleware/tokenValidation');
const errorlogService = require('../service/ErrorLogMgmtService');
const constants = require('../constants');
const pool = require('../database/connection');

module.exports.login = async (req, res) => {
  try {
    const { user_name, password } = req;
    if (!user_name || !password) {
      return constants.COMMON.LOGIN_FAIL_RESPONSE;
    }

    const user = await pool.query(
      `SELECT usid, us_name, us_pwd
       FROM mr_users
       WHERE LOWER(us_name) = $1`,
      [user_name.toLowerCase().trim()]
    );

    if (!user.rows.length) {
      return constants.COMMON.LOGIN_FAIL_RESPONSE;
    }

    const userRow = user.rows[0];
    const isValidPassword = await commonService.verifyPassword({
      storedPwd: userRow.us_pwd,
      plainPwd: password
    });

    if (!isValidPassword) {
      return constants.COMMON.LOGIN_FAIL_RESPONSE;
    }

    const accessToken = await commonService.generateAccessToken({ user: userRow.us_name });
    const refreshToken = await commonService.generateRefreshToken({ user: userRow.us_name });
    const csrfToken = await token.generateCSRFToken(req, res);

    if (res && typeof res.cookie === 'function') {
      res.cookie('username', userRow.usid, { httpOnly: true, secure: true });
    }

    return {
      ...constants.COMMON.LOGIN_SUCCESS_RESPONSE,
      data: {
        UserInfo: {
          user_id: Number(userRow.usid),
          user_name: userRow.us_name,
          access_token: accessToken,
          refresh_token: refreshToken,
          csrf_Token: csrfToken
        }
      }
    };
  } catch (error) {
    await errorlogService.errorlog(constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME, 'Login', error, 'login');
    return {
      status: constants.COMMON.ERROR_CODE,
      statuscode: constants.COMMON.ERROR_CODE,
      message: error.message || error
    };
  }
};
