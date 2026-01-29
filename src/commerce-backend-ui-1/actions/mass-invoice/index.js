const { CONFIG_NAME } = require('../../../shared/constants.js');
const { Core } = require('@adobe/aio-sdk')
const logger = Core.Logger('order-mass-invoice', { level: 'debug' });
const { getAdobeCommerceClient } = require('../../../../lib/adobe-commerce.js');
const {
  readConfiguration,
} = require("../../../shared/configurationHelper.js");


async function main(params) {
    const selectedIds = params.selectedIds ?? [];
    const notifyCustomer = params.notify ?? false;

    const loadedConfig = await readConfiguration(params, CONFIG_NAME);
    const captureOnline = loadedConfig.capture_mode === 'online' ? true : false;

    const body = {
        capture: captureOnline,
        notify: notifyCustomer,
    }

    logger.debug(`Request body for invoicing: ${JSON.stringify(body)}`);

    const commerceClient = await getAdobeCommerceClient(params);

    for (const orderId of selectedIds) {
        logger.debug(`Processing order ID: ${orderId}`);

        try {
            let result = await commerceClient.post(`order/${orderId}/invoice`, body);
            logger.debug(`Response: ${JSON.stringify(result)}`);
        } catch (error) {
            logger.error(`Error invoicing order ID ${orderId}: ${error.message}`);
            continue;
        }
    }

    //throw new Error('Test error handling in action');

    return {
        statusCode: 200,
        body: {
        }
    }
}

exports.main = main