'use strict';

const express = require('express');
const error = require('./error.controller');
const ErrorLogMgmtSchema = require('../../apiSchema/ErrorLogMgmtSchema');
const joiSchemaValidation = require('../../middleware/joiSchemaValidation');
const router = express.Router();

//Login user
router.post('/errorLog',
  joiSchemaValidation.validateBody(ErrorLogMgmtSchema.errorLog),
  error.errorLog
);

router.post('/errorLogInfo',
  joiSchemaValidation.validateBody(ErrorLogMgmtSchema.errorlogInfo),
  error.errorlogInfo
);

module.exports = router;