const Joi = require("joi");

const assignDelivery = Joi.object({
  order_id: Joi.number().integer().positive().required(),
  driver_id: Joi.number().integer().positive(),
});

const updateStatus = Joi.object({
  status: Joi.string()
    .valid("PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED")
    .required(),
});

module.exports = { assignDelivery, updateStatus };
