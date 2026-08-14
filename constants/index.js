module.exports = {
  defaultServerResponse: {
    status: 400,
    message: '',
    body: {}
  },
  ErrorlogMessage: {
    PLAT_FORM_NAME: 'API',
  },
  ERROR_LOG_MESSAGE: {
    PLAT_FORM_NAME: 'API'
  },
  ERROR_LOG_MODULES: {
    USER: 'User Master',
    REGISTRATION: 'Registration'
  },
  COMMON: {
    ERROR_CODE: '500',
    SUCCESS_CODE: '200',
    UNAUTHORIZED: '401',
    USER_NOT_FOUND: '402',
    ERROR: '500',
    INVALID_TOKEN: { status: '401', successcode: '103', message: 'Unauthorized User!' },
    LOGIN_SUCCESS_RESPONSE: { status: '200', successcode: '101', message: 'Logged in Successfully!' },
    LOGIN_FAIL_RESPONSE: { status: '200', successcode: '102', message: 'Invalid User ID or Password!' },
    UNAUTHORIZED_RESPONSE: { status: '200', successcode: '103', message: 'Unauthorized User!' },
    INVALID_USER: { status: '402', successcode: '403', message: 'User Not Found!' },
    USER_NOT_FOUND_RESPONSE: { status: '200', successcode: '105', message: 'User not found!' },
    UPDATE_RESPONSE: { status: '200', successcode: '202', message: 'Updated Successfully!' },
    SAVE_RESPONSE: { status: '200', successcode: '201', message: 'Saved Successfully!' },
    DELETE_RESPONSE: { status: '200', successcode: '203', message: 'Deleted Successfully!' },
    EXIST_RESPONSE: { status: '200', successcode: '204', message: 'This mobile number is already registered!' },
    DATAFETCH_RESPONSE: { status: '200', successcode: '206', message: 'Data Retrieved!' },
    INVALID_RESPONSE: { status: '200', successcode: '207', message: 'Invalid Data!' },
    NORECORD_RESPONSE: { status: '200', successcode: '208', message: 'No record found!' },
    OTP_GENERATED_RESPONSE: { status: '200', successcode: '211', message: 'OTP Generated Successfully!' },
    INVALID_OTP_RESPONSE: { status: '200', successcode: '212', message: 'Invalid OTP!' },
    OTP_EXPIRED_RESPONSE: { status: '200', successcode: '213', message: 'OTP Expired!' },
    TOKEN: { status: '200', successcode: '403', message: 'Invalid CSRF token' },
  },
  SETTINGS: {
    OTP: {
      VALIDITY_MINUTES: 5,
      SEND_TYPE: {
        SMS: 1,
        WHATSAPP: 2
      }
    },
    WHATSAPP: {
      TEMPLATE_NAME: 'ncc_vendor_otp',
      WINNER_TEMPLATE_NAME: 'independence_day_event'
    }
  },
  requestValidationMessage: {
    BAD_REQUEST_CODE: '209',
    BAD_REQUEST: 'Invalid fields',
    TOKEN_MISSING: 'Token missing from header',
    DATA_MISSING: 'Data is missing'
  }
};
