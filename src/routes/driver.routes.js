const express = require("express");
const validate = require("../middleware/validate");
const { createDriver, updateDriver } = require("../validators/driver.validator");
const ctrl = require("../controllers/driver.controller");

const router = express.Router();

router.post("/", validate(createDriver), ctrl.create);
router.get("/", ctrl.list);
router.get("/:id", ctrl.getById);
router.put("/:id", validate(updateDriver), ctrl.update);
router.delete("/:id", ctrl.remove);

module.exports = router;
