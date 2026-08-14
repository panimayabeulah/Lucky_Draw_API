module.exports = app => {
  app.use('/api/login', require('../api/login'));
  app.use('/api/error', require('../api/error'));
  app.use('/api/registration', require('../api/registration'));
  app.use('/api/otp', require('../api/otp'));
};
