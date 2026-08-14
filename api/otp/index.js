'use strict';

const express = require('express');
const otp = require('./otp.controller');
const joiSchemaValidation = require('../../middleware/joiSchemaValidation');
const otpSchema = require('../../apiSchema/otpSchema');
const router = express.Router();

/** Generate 4-digit OTP for registration user */
router.post('/generateOtp',
  joiSchemaValidation.validateBody(otpSchema.generateOtp),
  otp.generateOtp
);

module.exports = router;
