const deliveryService = require("../services/delivery.service");
const { success } = require("../utils/response");
const { parsePagination } = require("../utils/pagination");

const assign = async (req, res) => {
  const d = await deliveryService.assign(req.body, req.correlationId);
  success(req, res, d, 201);
};

const list = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { status, driver_id, order_id } = req.query;
  const result = await deliveryService.list({
    page,
    limit,
    skip,
    filters: { status, driver_id, order_id },
  });
  success(req, res, result);
};

const getById = async (req, res) => {
  const d = await deliveryService.getById(parseInt(req.params.id));
  success(req, res, d);
};

const getByOrderId = async (req, res) => {
  const d = await deliveryService.getByOrderId(parseInt(req.params.orderId));
  success(req, res, d);
};

const updateStatus = async (req, res) => {
  const d = await deliveryService.updateStatus(
    parseInt(req.params.id),
    req.body.status
  );
  success(req, res, d);
};

module.exports = { assign, list, getById, getByOrderId, updateStatus };
