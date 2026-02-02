const { CONFIG_NAME } = require("../../../shared/constants.js");
const { Core } = require("@adobe/aio-sdk");
const { getAdobeCommerceClient } = require("../../../../lib/adobe-commerce.js");
const { readConfiguration } = require("../../../shared/configurationHelper.js");

const logger = Core.Logger("order-mass-invoice", { level: "debug" });
const DEFAULT_CONFIG = {
  status: "off",
  capture_mode: "offline",
};

function normalizeSelectedIds(input) {
  if (Array.isArray(input)) {
    return input.map((value) => String(value)).filter(Boolean);
  }

  if (typeof input === "string") {
    return input
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeNotify(input) {
  if (typeof input === "boolean") {
    return input;
  }
  if (typeof input === "string") {
    return input.toLowerCase() === "true";
  }
  return false;
}

async function main(params) {
  const selectedIds = normalizeSelectedIds(params.selectedIds ?? params.selected_ids);
  const notifyCustomer = normalizeNotify(params.notify);

  if (selectedIds.length === 0) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: {
        success: false,
        message: "No order IDs provided.",
        results: [],
      },
    };
  }

  let loadedConfig;
  try {
    loadedConfig = await readConfiguration(params, CONFIG_NAME, DEFAULT_CONFIG);
  } catch (error) {
    logger.error("Error loading configuration", error);
    loadedConfig = DEFAULT_CONFIG;
  }

  if (loadedConfig.status !== "on") {
    return {
      statusCode: 409,
      headers: { "Content-Type": "application/json" },
      body: {
        success: false,
        message: "Mass invoice is disabled in configuration.",
        results: [],
      },
    };
  }

  const captureOnline = loadedConfig.capture_mode === "online";

  const body = {
    capture: captureOnline,
    notify: notifyCustomer,
  };

  logger.debug(`Request body for invoicing: ${JSON.stringify(body)}`);

  const commerceClient = await getAdobeCommerceClient(params);
  const results = [];

  for (const orderId of selectedIds) {
    logger.debug(`Processing order ID: ${orderId}`);

    const result = await commerceClient.post(`order/${orderId}/invoice`, body);

    if (!result?.success) {
      logger.error(`Error invoicing order ID ${orderId}`, result);
      results.push({
        orderId,
        success: false,
        statusCode: result?.statusCode ?? 500,
        message: result?.message ?? "Unknown error",
      });
      continue;
    }

    results.push({
      orderId,
      success: true,
    });
  }

  const failed = results.filter((item) => !item.success);
  const statusCode = failed.length > 0 ? 207 : 200;

  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: {
      success: failed.length === 0,
      message: failed.length === 0 ? "Invoices created." : "Some invoices failed.",
      results,
    },
  };
}

exports.main = main;
