const LoginMgmtService = require('../../service/LoginMgmtService');
const CommonService = require('../../service/commonService');

module.exports.refreshToken = async (req, res) => {
  let response = {};
  try {
    const responseFromService = await CommonService.refreshToken(req.body);
    if (responseFromService) {
      response = responseFromService;
    }
  } catch (error) {
    response.message = error.message;
  }
  return res.send(response);
};

module.exports.login = async (req, res) => {
  let response = {};
  try {
    const responseFromService = await LoginMgmtService.login(req.body, res);
    if (responseFromService) {
      response = responseFromService;
    }
  } catch (error) {
    response.message = error.message;
  }
  return res.send(response);
};
