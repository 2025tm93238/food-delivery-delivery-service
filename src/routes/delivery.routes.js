const express = require("express");
const validate = require("../middleware/validate");
const { assignDelivery, updateStatus } = require("../validators/delivery.validator");
const ctrl = require("../controllers/delivery.controller");

const router = express.Router();

router.post("/assign", validate(assignDelivery), ctrl.assign);
router.get("/", ctrl.list);
router.get("/by-order/:orderId", ctrl.getByOrderId);
router.get("/:id", ctrl.getById);
router.patch("/:id/status", validate(updateStatus), ctrl.updateStatus);

module.exports = router;
