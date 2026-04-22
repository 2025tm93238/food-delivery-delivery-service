const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema({
  driver_id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  vehicle_type: { type: String, enum: ["BIKE", "SCOOTER"], required: true },
  is_active: { type: Boolean, default: true },
});

module.exports = mongoose.model("Driver", driverSchema);
