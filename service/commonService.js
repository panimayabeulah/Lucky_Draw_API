const constants = require('../constants');
const jwt = require('jsonwebtoken');
const pool = require('../database/connection');
const errorlogService = require('../service/ErrorLogMgmtService');
const CryptoJS = require('crypto-js');
const axios = require('axios');

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

module.exports.encryptpassword = async function ({ pwd }) {
  try {
    const ciphertext = CryptoJS.AES.encrypt(pwd, 'Faj72534klM').toString();
    return ciphertext;
  } catch (error) {
    await errorlogService.errorlog(constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME, 'Common-Service', error, 'encryptpassword');
    throw new Error(error);
  }
};

module.exports.decryptpassword = async function ({ pwd }) {
  try {
    const bytes = CryptoJS.AES.decrypt(pwd, 'Faj72534klM');
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    await errorlogService.errorlog(constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME, 'Common-Service', error, 'decryptpassword');
    throw new Error(error);
  }
};

/** Verify password against AES-encrypted value from mr_users */
module.exports.verifyPassword = async function ({ storedPwd, plainPwd }) {
  const decrypted = await module.exports.decryptpassword({ pwd: storedPwd });
  return decrypted === plainPwd;
};

/** Check logged-in admin: user_id = usid, user_name = us_name */
module.exports.checkUserId = async function (req) {
  try {
    const { user_id, user_name } = req;
    const result = await pool.query(
      `SELECT COUNT(usid) FROM mr_users WHERE usid = $1 AND LOWER(us_name) = $2`,
      [user_id, user_name.trim().toLowerCase()]
    );
    return result?.rows[0]?.count ? Number(result.rows[0].count) : 0;
  } catch (error) {
    throw new Error(error);
  }
};

module.exports.generateAccessToken = async function ({ user }) {
  try {
    return jwt.sign({ user }, ACCESS_TOKEN_SECRET, { expiresIn: '1h' });
  } catch (error) {
    await errorlogService.errorlog(constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME, 'Common-Service', error, 'generateAccessToken');
    throw new Error(error);
  }
};

module.exports.generateRefreshToken = async function ({ user }) {
  try {
    return jwt.sign({ user }, REFRESH_TOKEN_SECRET, { expiresIn: '2h' });
  } catch (error) {
    await errorlogService.errorlog(constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME, 'Common-Service', error, 'generateRefreshToken');
    throw new Error(error);
  }
};

module.exports.validateToken = async function (req) {
  try {
    const authHeader = req.headers['authorization'];
    let decoded = '';
    if (authHeader) {
      const token = authHeader.split(' ')[1];
      if (token == null) return '';
      decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);
    }
    return decoded;
  } catch (error) {
    await errorlogService.errorlog(constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME, 'Common-Service', error, 'validateToken');
    return false;
  }
};

module.exports.refreshToken = async (req) => {
  let response = {};
  try {
    const getToken = req.token?.trim();
    if (!getToken) {
      response = { message: 'Refresh token not provided', status: '498', successcode: '498' };
      return { tokenResult: response, successcode: '498', status: '498' };
    }
    const decoded = jwt.verify(getToken, REFRESH_TOKEN_SECRET);
    if (decoded) {
      const accessToken = await module.exports.generateAccessToken({ user: req.user || decoded.user });
      const refreshToken = await module.exports.generateRefreshToken({ user: req.user || decoded.user });
      response = {
        message: 'Success',
        status: '200',
        successcode: '200',
        access_token: accessToken,
        refresh_token: refreshToken
      };
      return { tokenResult: response, successcode: '200', status: '200' };
    }
    response = { message: 'Invalid token', status: '498', successcode: '498' };
    return { tokenResult: response, successcode: '498', status: '498' };
  } catch (error) {
    await errorlogService.errorlog(constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME, 'refresh token', error, 'refreshToken');
    if (error.name === 'TokenExpiredError') {
      return {
        tokenResult: { message: 'Token Expired', status: '498', successcode: '498' },
        successcode: '498',
        status: '498'
      };
    }
    throw new Error(error);
  }
};

module.exports.sendWhatsAppTemplateMessage = async function ({ mobileNo, otpValue }) {
  try {
    if (!mobileNo || !otpValue) {
      return false;
    }

    const configURL = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const getWhatsAppUrl = process.env.WHATSAPPTEXT;
    if (!getWhatsAppUrl) {
      return false;
    }

    const data = {
      to: `91${mobileNo}`,
      type: 'template',
      template: {
        language: {
          policy: 'deterministic',
          code: 'en'
        },
        name: constants.SETTINGS.WHATSAPP.TEMPLATE_NAME,
        components: [
          {
            type: 'body',
            parameters: [
              {
                type: 'text',
                text: otpValue
              }
            ]
          },
          {
            type: 'button',
            sub_type: 'url',
            index: '0',
            parameters: [
              {
                type: 'text',
                text: otpValue
              }
            ]
          }
        ]
      }
    };

    await axios.post(getWhatsAppUrl, data, configURL);
    return true;
  } catch (error) {
    const apiError = error?.response?.data
      ? JSON.stringify(error.response.data)
      : (error.message || error);
    await errorlogService.errorlog(
      constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME,
      'Common-Service',
      apiError,
      'sendWhatsAppTemplateMessage'
    );
    return false;
  }
};

module.exports.sendWhatsAppWinnerMessage = async function ({ name, mobileNo }) {
  try {
    const cleanName = String(name || '')
      .replace(/[\r\n\t]/g, ' ')
      .replace(/ {5,}/g, '    ')
      .trim();
    const cleanMobile = String(mobileNo || '').replace(/\D/g, '').slice(-10);

    if (!cleanMobile || cleanMobile.length !== 10 || !cleanName) {
      return false;
    }

    const configURL = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const getWhatsAppUrl = process.env.WHATSAPPTEXT;
    if (!getWhatsAppUrl) {
      return false;
    }

    const data = {
      to: `91${cleanMobile}`,
      type: 'template',
      template: {
        language: {
          policy: 'deterministic',
          code: 'en'
        },
        name: constants.SETTINGS.WHATSAPP.WINNER_TEMPLATE_NAME,
        components: [
          {
            type: 'body',
            parameters: [
              {
                type: 'text',
                text: cleanName
              }
            ]
          }
        ]
      }
    };

    await axios.post(getWhatsAppUrl, data, configURL);
    return true;
  } catch (error) {
    const apiError = error?.response?.data
      ? JSON.stringify(error.response.data)
      : (error.message || error);
    await errorlogService.errorlog(
      constants.ERROR_LOG_MESSAGE.PLAT_FORM_NAME,
      'Common-Service',
      apiError,
      'sendWhatsAppWinnerMessage'
    );
    return false;
  }
};
