const registrationService = require('../../service/registrationService');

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

module.exports.setRegistration = (req, res) => send(res, registrationService.setRegistration, req);
module.exports.updateStatus = (req, res) => send(res, registrationService.updateStatus, req);
module.exports.getRegistrationList = (req, res) => send(res, registrationService.getRegistrationList, req);
