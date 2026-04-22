const Joi = require("joi");

const createDriver = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  phone: Joi.string().trim().pattern(/^\d{10}$/).required(),
  vehicle_type: Joi.string().valid("BIKE", "SCOOTER").required(),
  is_active: Joi.boolean().default(true),
});

const updateDriver = Joi.object({
  name: Joi.string().trim().min(1).max(100),
  phone: Joi.string().trim().pattern(/^\d{10}$/),
  vehicle_type: Joi.string().valid("BIKE", "SCOOTER"),
  is_active: Joi.boolean(),
}).min(1);

module.exports = { createDriver, updateDriver };
