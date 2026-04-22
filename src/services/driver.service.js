const Driver = require("../models/Driver");
const { errors } = require("../utils/errors");

const getNextId = async () => {
  const last = await Driver.findOne().sort({ driver_id: -1 }).select("driver_id").lean();
  return (last?.driver_id ?? 0) + 1;
};

const create = async (data) => {
  const existing = await Driver.findOne({ phone: data.phone }).lean();
  if (existing) throw errors.conflict("DRIVER_PHONE_EXISTS", "Driver with this phone already exists");
  const driver_id = await getNextId();
  const doc = await Driver.create({ driver_id, ...data });
  return doc.toObject();
};

const list = async ({ page, limit, skip, filters }) => {
  const query = {};
  if (filters.vehicle_type) query.vehicle_type = filters.vehicle_type;
  if (filters.is_active !== undefined) query.is_active = filters.is_active === "true";
  if (filters.name) query.name = new RegExp(filters.name, "i");

  const [items, total] = await Promise.all([
    Driver.find(query).sort({ driver_id: 1 }).skip(skip).limit(limit).lean(),
    Driver.countDocuments(query),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
};

const getById = async (driver_id) => {
  const d = await Driver.findOne({ driver_id }).lean();
  if (!d) throw errors.notFound("DRIVER_NOT_FOUND", `Driver ${driver_id} not found`);
  return d;
};

const update = async (driver_id, data) => {
  const updated = await Driver.findOneAndUpdate({ driver_id }, { $set: data }, { new: true }).lean();
  if (!updated) throw errors.notFound("DRIVER_NOT_FOUND", `Driver ${driver_id} not found`);
  return updated;
};

const remove = async (driver_id) => {
  const deleted = await Driver.findOneAndDelete({ driver_id });
  if (!deleted) throw errors.notFound("DRIVER_NOT_FOUND", `Driver ${driver_id} not found`);
  return { driver_id, deleted: true };
};

module.exports = { create, list, getById, update, remove };
