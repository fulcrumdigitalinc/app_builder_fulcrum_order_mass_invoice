const stateLib = require("@adobe/aio-lib-state");

// Import the MAX_TTL constant
const { MAX_TTL } = stateLib;

const { readFile, writeFile } = require("./libFileRepository");

/**
 * Safely parse a stored config value.
 * @param {string|Buffer|object|null|undefined} value Stored config value
 * @returns {object|null} Parsed config or null if invalid
 */
function parseConfigValue(value) {
  if (value == null) {
    return null;
  }

  let raw = value;
  if (Buffer.isBuffer(raw)) {
    raw = raw.toString("utf8");
  }

  if (typeof raw !== "string") {
    try {
      raw = JSON.stringify(raw);
    } catch (error) {
      return null;
    }
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

/**
 * Write the configuration to a file
 * @param {object} config Configuration to save to file
 * @param {string} name Filename suffix
 * @param {object} params App parameters
 */
async function writeConfiguration(config, name, params) {
  const { RUNTIME_NAMESPACE } = params;

  // Convert the entire form submission to a JSON string
  const configString = JSON.stringify(config ?? {});

  const state = await stateLib.init();

  await state.put(`${name}Config`, configString, {
    ttl: MAX_TTL,
  });

  // Save to .enc file using aio-lib-files (stored as JSON string)
  const filePath = `${RUNTIME_NAMESPACE}-${name}.enc`;
  await writeFile(filePath, Buffer.from(configString));
}

/**
 * Read the configuration from the file
 * @param {object} params App parameters
 * @param {string} name Filename suffix
 * @param {object} [defaultConfig] Default configuration if nothing is stored
 * @returns {object} Return the configuration
 */
async function readConfiguration(params, name, defaultConfig = {}) {
  const { RUNTIME_NAMESPACE } = params;
  const state = await stateLib.init();

  let config = null;
  const stateEntry = await state.get(`${name}Config`);

  if (stateEntry?.value) {
    config = parseConfigValue(stateEntry.value);
  }

  if (!config) {
    // If the state read config is null/falsey, try to read it from the file
    const filePath = `${RUNTIME_NAMESPACE}-${name}.enc`;
    try {
      const encryptedBuffer = await readFile(filePath);
      config = parseConfigValue(encryptedBuffer);
    } catch (error) {
      config = null;
    }
  }

  if (!config) {
    config = defaultConfig ?? {};
  }

  await state.put(`${name}Config`, JSON.stringify(config), {
    ttl: MAX_TTL,
  });

  return config;
}

exports.readConfiguration = readConfiguration;
exports.writeConfiguration = writeConfiguration;
