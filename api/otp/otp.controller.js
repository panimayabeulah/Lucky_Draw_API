const otpService = require('../../service/otpService');

const send = async (res, fn, req) => {
  let response = {};
  try {
    const responseFromService = await fn(req);
    if (responseFromService) { response = responseFromService; }
  } catch (error) {
    response.message = error.message;
  }
  return res.send(response);
};

module.exports.generateOtp = (req, res) => send(res, otpService.generateOtp, req);
