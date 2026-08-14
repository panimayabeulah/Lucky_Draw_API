'use strict';

const express = require('express');
const registration = require('./registration.controller');
const joiSchemaValidation = require('../../middleware/joiSchemaValidation');
const registrationSchema = require('../../apiSchema/registrationSchema');
const router = express.Router();

/** Insert lucky draw user */
router.post('/setRegistration',
  joiSchemaValidation.validateBody(registrationSchema.setRegistration),
  registration.setRegistration
);

/** Update status */
router.post('/updateStatus',
  joiSchemaValidation.validateBody(registrationSchema.updateStatus),
  registration.updateStatus
);

/** List — filter by status_code */
router.post('/getRegistrationList',
  joiSchemaValidation.validateBody(registrationSchema.getRegistrationList),
  registration.getRegistrationList
);

module.exports = router;
