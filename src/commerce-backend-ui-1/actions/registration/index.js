const { EXTENSION_ID, CONFIG_NAME } = require('../../../shared/constants.js');
const { readConfiguration} = require("../../../shared/configurationHelper");

async function main(params) {
    const extensionId = EXTENSION_ID;
    let isConfigEnabled = false;

    const body = {
        registration: {
            menuItems: [
                {
                    id: `${extensionId}::order_mass_invoice`,
                    title: 'Fulcrum Order Mass Invoice',
                    parent: `${extensionId}::apps`,
                    sortOrder: 1,
                },
                {
                    id: `${extensionId}::apps`,
                    title: 'Apps',
                    isSection: true,
                    sortOrder: 100,
                },
            ],
            page: {
                title: 'Fulcrum Order Mass Invoice',
            },
        }
    }

    try {
      const loadedConfig = await readConfiguration(params, CONFIG_NAME);
      isConfigEnabled = loadedConfig.status === 'on' ? true : false;
    } catch (error) {
      isConfigEnabled = false;
    }

    if (isConfigEnabled) {
        body.registration.order = {
            massActions: [
                {
                    actionId: `${extensionId}::order-mass-invoice-action`,
                    label: 'Invoice / Do Not Notify Customer',
                    confirm: {
                        title: 'Mass Invoice',
                        message: 'Are you sure you want to create invoices for the selected orders?'
                    },
                    path: 'api/v1/web/mass-actions/mass-invoice',
                    displayIframe: false
                },
                {
                    actionId: `${extensionId}::order-mass-invoice-notify-action`,
                    label: 'Invoice / Notify Customer',
                    confirm: {
                        title: 'Mass Invoice',
                        message: 'Are you sure you want to create invoices for the selected orders?'
                    },
                    path: 'api/v1/web/mass-actions/mass-invoice?notify=true',
                    displayIframe: false
                },
            ]
        }
    }

    return {
        statusCode: 200,
        body: body
    }
}

exports.main = main