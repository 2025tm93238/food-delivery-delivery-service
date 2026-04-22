const driverService = require("../services/driver.service");
const { success } = require("../utils/response");
const { parsePagination } = require("../utils/pagination");

const create = async (req, res) => {
  const d = await driverService.create(req.body);
  success(req, res, d, 201);
};

const list = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { vehicle_type, is_active, name } = req.query;
  const result = await driverService.list({
    page,
    limit,
    skip,
    filters: { vehicle_type, is_active, name },
  });
  success(req, res, result);
};

const getById = async (req, res) => {
  const d = await driverService.getById(parseInt(req.params.id));
  success(req, res, d);
};

const update = async (req, res) => {
  const d = await driverService.update(parseInt(req.params.id), req.body);
  success(req, res, d);
};

const remove = async (req, res) => {
  const r = await driverService.remove(parseInt(req.params.id));
  success(req, res, r);
};

module.exports = { create, list, getById, update, remove };
