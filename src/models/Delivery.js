const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema({
  delivery_id: { type: Number, required: true, unique: true },
  order_id: { type: Number, required: true, unique: true },
  driver_id: { type: Number, required: true },
  status: {
    type: String,
    enum: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED"],
    required: true,
  },
  assigned_at: { type: Date },
  picked_at: { type: Date },
  delivered_at: { type: Date, default: null },
});

module.exports = mongoose.model("Delivery", deliverySchema);
