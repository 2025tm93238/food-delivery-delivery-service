const express = require("express");
const driverRoutes = require("./driver.routes");
const deliveryRoutes = require("./delivery.routes");

const router = express.Router();

router.use("/drivers", driverRoutes);
router.use("/deliveries", deliveryRoutes);

module.exports = router;
