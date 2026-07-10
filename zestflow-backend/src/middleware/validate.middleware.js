'use strict';
const { error } = require('../utils/response.utils');

/**
 * validate(schema) — wraps Joi schema validation for req.body
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error: joiError } = schema.validate(req.body, { abortEarly: false });
    if (joiError) {
      const errors = joiError.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message.replace(/['"]/g, ''),
      }));
      return error(res, 'Validation failed', 422, errors);
    }
    next();
  };
};

/**
 * validateQuery(schema) — validates req.query
 */
const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error: joiError, value } = schema.validate(req.query, { abortEarly: false });
    if (joiError) {
      const errors = joiError.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message.replace(/['"]/g, ''),
      }));
      return error(res, 'Query validation failed', 422, errors);
    }
    req.query = value;
    next();
  };
};

module.exports = { validate, validateQuery };
