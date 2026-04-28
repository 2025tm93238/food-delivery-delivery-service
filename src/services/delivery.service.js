const Delivery = require("../models/Delivery");
const Driver = require("../models/Driver");
const { errors } = require("../utils/errors");
const httpClient = require("../utils/httpClient");
const { deliveryAssignmentLatencyMs } = require("../middleware/metrics");

const normCity = (s) => (s || "").trim().toLowerCase();

const ACTIVE_STATUSES = ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"];
const TERMINAL_STATUSES = ["DELIVERED", "FAILED"];

const VALID_TRANSITIONS = {
  ASSIGNED: ["PICKED_UP", "FAILED"],
  PICKED_UP: ["IN_TRANSIT", "FAILED"],
  IN_TRANSIT: ["DELIVERED", "FAILED"],
  DELIVERED: [],
  FAILED: [],
};

const getNextId = async () => {
  const last = await Delivery.findOne().sort({ delivery_id: -1 }).select("delivery_id").lean();
  return (last?.delivery_id ?? 0) + 1;
};

const pickDriver = async () => {
  const busyDriverIds = await Delivery.distinct("driver_id", {
    status: { $in: ACTIVE_STATUSES },
  });
  const driver = await Driver.findOne({
    is_active: true,
    driver_id: { $nin: busyDriverIds },
  }).lean();
  if (!driver) throw errors.conflict("NO_DRIVER_AVAILABLE", "No active driver available to assign");
  return driver;
};

const assign = async ({ order_id, driver_id }, correlationId) => {
  const startNs = process.hrtime.bigint();
  const existing = await Delivery.findOne({ order_id }).lean();
  if (existing) throw errors.conflict("DELIVERY_ALREADY_EXISTS", `Delivery for order ${order_id} already exists`);

  const order = await httpClient.getOrder(order_id, correlationId);
  if (!order) throw errors.badRequest("ORDER_NOT_FOUND", `Order ${order_id} not found`);

  const restaurant = await httpClient.getRestaurant(order.restaurant_id, correlationId);
  if (!restaurant) {
    throw errors.badRequest(
      "RESTAURANT_NOT_FOUND",
      `Restaurant ${order.restaurant_id} not found`
    );
  }

  if (normCity(order.address_city) !== normCity(restaurant.city)) {
    throw errors.unprocessable(
      "CITY_MISMATCH",
      `Delivery address city '${order.address_city}' does not match restaurant city '${restaurant.city}'`
    );
  }

  let driver;
  if (driver_id) {
    driver = await Driver.findOne({ driver_id }).lean();
    if (!driver) throw errors.notFound("DRIVER_NOT_FOUND", `Driver ${driver_id} not found`);
    if (!driver.is_active) throw errors.badRequest("DRIVER_INACTIVE", `Driver ${driver_id} is not active`);
    const busy = await Delivery.findOne({ driver_id, status: { $in: ACTIVE_STATUSES } });
    if (busy) throw errors.conflict("DRIVER_BUSY", `Driver ${driver_id} is already on a delivery`);
  } else {
    driver = await pickDriver();
  }

  const delivery_id = await getNextId();
  const doc = await Delivery.create({
    delivery_id,
    order_id,
    driver_id: driver.driver_id,
    status: "ASSIGNED",
    assigned_at: new Date(),
  });

  const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1e6;
  deliveryAssignmentLatencyMs.observe(elapsedMs);

  return doc.toObject();
};

const list = async ({ page, limit, skip, filters }) => {
  const query = {};
  if (filters.status) query.status = filters.status;
  if (filters.driver_id) query.driver_id = parseInt(filters.driver_id);
  if (filters.order_id) query.order_id = parseInt(filters.order_id);

  const [items, total] = await Promise.all([
    Delivery.find(query).sort({ delivery_id: -1 }).skip(skip).limit(limit).lean(),
    Delivery.countDocuments(query),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
};

const getById = async (delivery_id) => {
  const d = await Delivery.findOne({ delivery_id }).lean();
  if (!d) throw errors.notFound("DELIVERY_NOT_FOUND", `Delivery ${delivery_id} not found`);
  return d;
};

const getByOrderId = async (order_id) => {
  const d = await Delivery.findOne({ order_id }).lean();
  if (!d) throw errors.notFound("DELIVERY_NOT_FOUND", `Delivery for order ${order_id} not found`);
  return d;
};

const updateStatus = async (delivery_id, nextStatus) => {
  const delivery = await Delivery.findOne({ delivery_id });
  if (!delivery) throw errors.notFound("DELIVERY_NOT_FOUND", `Delivery ${delivery_id} not found`);

  const allowed = VALID_TRANSITIONS[delivery.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw errors.badRequest(
      "INVALID_STATUS_TRANSITION",
      `Cannot transition delivery from ${delivery.status} to ${nextStatus}`
    );
  }

  const update = { status: nextStatus };
  if (nextStatus === "PICKED_UP") update.picked_at = new Date();
  if (nextStatus === "DELIVERED") update.delivered_at = new Date();

  const updated = await Delivery.findOneAndUpdate(
    { delivery_id },
    { $set: update },
    { new: true }
  ).lean();
  return updated;
};

module.exports = { assign, list, getById, getByOrderId, updateStatus };
