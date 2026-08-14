'use strict';

const express = require('express');
const login = require('./login.controller');
const joiSchemaValidation = require('../../middleware/joiSchemaValidation');
const loginMgmtSchema = require('../../apiSchema/loginMgmtSchema');
const token = require('../../middleware/tokenValidation');
const router = express.Router();

router.get('/formLoad', token.generateCSRFToken, (req, res) => {
  res.json({ csrfToken: req.csrfToken });
});

/** Admin login — mr_users */
router.post('/login',
  joiSchemaValidation.validateBody(loginMgmtSchema.login),
  login.login
);

/** Refresh JWT */
router.post('/refreshToken',
  joiSchemaValidation.validateBody(loginMgmtSchema.refreshToken),
  login.refreshToken
);

module.exports = router;
