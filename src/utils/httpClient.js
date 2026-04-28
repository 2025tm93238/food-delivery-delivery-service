const axios = require("axios");
const { logger } = require("../middleware/logger");
const { errors } = require("./errors");
const { withRetry } = require("./retry");

const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || "http://localhost:3003";
const RESTAURANT_SERVICE_URL = process.env.RESTAURANT_SERVICE_URL || "http://localhost:3002";

const fetch = async (baseUrl, path, correlationId) => {
  try {
    const res = await withRetry(() =>
      axios.get(`${baseUrl}${path}`, {
        headers: { "X-Correlation-Id": correlationId },
        timeout: 5000,
      })
    );
    return res.data?.data ?? null;
  } catch (err) {
    if (err.response?.status === 404) return null;
    logger.warn("downstream_call_failed", {
      correlationId,
      url: `${baseUrl}${path}`,
      status: err.response?.status,
      error: err.response?.data || err.message,
    });
    throw errors.internal(
      "DOWNSTREAM_UNAVAILABLE",
      `Downstream call failed: ${baseUrl}${path}`
    );
  }
};

const getOrder = (id, cid) => fetch(ORDER_SERVICE_URL, `/v1/orders/${id}`, cid);
const getRestaurant = (id, cid) => fetch(RESTAURANT_SERVICE_URL, `/v1/restaurants/${id}`, cid);

module.exports = { getOrder, getRestaurant };
