const { CONFIG_NAME } = require('../../../shared/constants.js');
const { Core } = require("@adobe/aio-sdk");
const {
  readConfiguration,
  writeConfiguration,
} = require("../../../shared/configurationHelper");

const STATUS_VALUES = new Set(["on", "off"]);
const CAPTURE_MODE_VALUES = new Set(["online", "offline"]);
const DEFAULT_CONFIG = {
  status: "off",
  capture_mode: "offline",
};

function sanitizeConfigPayload(payload = {}) {
  const status = typeof payload.status === "string" ? payload.status : undefined;
  const captureMode = typeof payload.capture_mode === "string" ? payload.capture_mode : undefined;

  return {
    status,
    capture_mode: captureMode,
  };
}

function validateConfigPayload(payload) {
  if (!payload.status || !STATUS_VALUES.has(payload.status)) {
    return "Missing or invalid field (status).";
  }
  if (payload.capture_mode && !CAPTURE_MODE_VALUES.has(payload.capture_mode)) {
    return "Invalid field (capture_mode).";
  }
  return null;
}

/**
 * Main admin action
 *
 * @param {object} params Action input param
 * @returns {object} Response object
 */
async function main(params) {
  const logger = Core.Logger(CONFIG_NAME, { level: params.LOG_LEVEL ?? "info" });
  const name = CONFIG_NAME;

  // Check the method
  if (params.__ow_method === "post") {
    const sanitizedPayload = sanitizeConfigPayload(params.payload ?? {});
    const validationError = validateConfigPayload(sanitizedPayload);

    if (validationError) {
      logger.error("Invalid configuration payload", { error: validationError });
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          error: validationError,
        }),
      };
    }

    const configToStore = {
      ...DEFAULT_CONFIG,
      ...sanitizedPayload,
    };

    try {
      await writeConfiguration(configToStore, name, params);

      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          success: true,
          message: "Saved config",
          savedConfig: configToStore,
        }),
      };
    } catch (error) {
      logger.error(error);
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          success: false,
          message: "Error while saving configuration",
        }),
      };
    }
  } else if (params.__ow_method === "get") {
    try {
      const loadedConfig = await readConfiguration(params, name, DEFAULT_CONFIG);
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          success: true,
          message: "Loaded config",
          config: loadedConfig,
        }),
      };
    } catch (error) {
      logger.error(error);
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          success: false,
          message: "Error while loading configuration",
        }),
      };
    }
  }

  return {
    statusCode: 405,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      error: "Method Not Allowed",
      allowedMethods: ["GET", "POST"],
    }),
  };
}

exports.main = main;
