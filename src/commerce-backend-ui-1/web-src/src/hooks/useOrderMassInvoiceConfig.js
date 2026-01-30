import { useState, useEffect } from "react";
import { callAction } from "../utils";

/**
 *
 * @param props
 * @param setFormState
 */
export function useOrderMassInvoiceConfigLoader(props, setFormState) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadConfig() {
      try {
        const data = await callAction(props, "mass-actions/admin-config", "GET");
        if (isMounted && data) {
          setFormState((prevState) => ({ ...prevState, ...data.config }));
        }
        if (isMounted) {
          setHasError(false);
        }
      } catch (err) {
        if (isMounted) {
          setHasError(true);
        }
        console.error("Error loading config:", err);
      }
    }

    loadConfig();

    return () => {
      isMounted = false;
    };
  }, [props, setFormState]);

  return { hasError };
}

/**
 * @param props
 */
export function useOrderMassInvoiceConfigSaver(props) {
  const [statusMsg, setStatusMsg] = useState("");
  const [hasError, setHasError] = useState(false);

  /**
   * @param config
   */
  async function saveConfig(config) {
    try {
      await callAction(props, "mass-actions/admin-config", "POST", config);
      setStatusMsg("Configuration saved successfully");
      setHasError(false);
    } catch (err) {
      setHasError(true);
      const message = err?.data?.message || err.message;
      setStatusMsg(`Error saving config: ${message}`);
      console.error("Error saving config:", err);
    }
  }

  return { saveConfig, statusMsg, hasError };
}
