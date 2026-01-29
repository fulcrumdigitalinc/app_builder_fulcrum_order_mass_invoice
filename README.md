# Fulcrum Order Mass Invoice -- Adobe App Builder Extension

Fulcrum Order Mass Invoice is an **App Builder Extension** built using **Adobe App Builder** that works for both SaaS (Adobe Commerce as a Cloud Service) and PaaS (Adobe Commerce on Cloud).\
It adds a configuration UI inside the Commerce Admin panel to configure the extension and displays two new Mass actions in the Order GRID using Admin UI SDK for Invoicing orders (with and without sending email).

------------------------------------------------------------------------

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Create an App Builder Project](#create-an-app-builder-project-in-developer-console)
- [Environment Variables](#environment-variables)
- [Initialize the Project](#initialize-app-builder-project)
- [Configuration and Usage](#configuration-and-usage)
- [Changelog](#changelog)
- [Support](#support)
- [Documentation](#documentation)

------------------------------------------------------------------------

## Overview

The extension is responsible for adding Mass Invoice actions in the Orders Grid using the Admin UI SDK, creating the invoices using Adobe Commerce REST Orders Invoice API. Capture mode (online / offline) is configurable at a global level. Two actions are added with this extension:
- Invoice / Do Not Notify Customer;
- Invoice / Notify Customer;

------------------------------------------------------------------------

## Prerequisites

- Adobe Commerce SaaS or Adobe Commerce PaaS (2.4.5+)
- Node.js v22+
- Adobe I/O CLI  
  ```bash
  npm install -g @adobe/aio-cli
  ```
- Access to Adobe Developer Console with App Builder enabled

### SaaS Installation Steps
- Create the App Builder project (below) and configure IMS OAuth Server-to-Server.
- Populate SaaS environment variables in `.env` (see [Environment Variables](#environment-variables)).
- Deploy the app - no Commerce module installation is required.

### PaaS Installation Steps
- Install the Commerce modules listed below.
- Configure Commerce Integration credentials or IMS OAuth credentials.
- If using IMS on PaaS, enable the IMS module as described in https://developer.adobe.com/commerce/extensibility/starter-kit/checkout/connect/#adobe-identity-management-service-ims.
- Populate PaaS environment variables in `.env`.

### Required modules for PaaS only

```bash
composer require "magento/commerce-backend-sdk": ">=3.0"
composer require magento/out-of-process-custom-attributes=^0.2.0  --with-dependencies
```

------------------------------------------------------------------------

## Create an App Builder Project in Developer Console

1. Log in to the [Adobe Developer Console](https://console.adobe.io/) and select the desired organization from the dropdown menu in the top-right corner
2. Click **Create new project from template**.
3. Select **App Builder**. The **Set up templated project** page displays.
4. Specify a project title and app name. Mark the **Include Runtime with each workspace** checkbox.
5. Create workspaces (Stage/Production)
6. Add following APIs: \
    a. I/O Management API; \
    b. Adobe Commerce as a Cloud Service (For SaaS installation); \
    c. Adobe Commerce with Adobe ID (OAuth Web App);

------------------------------------------------------------------------

## Environment Variables

Create a `.env` file from `env.dist` and fill what you need.

### Shared
```env
COMMERCE_BASE_URL=
LOG_LEVEL=info
AIO_RUNTIME_NAMESPACE=
```
SaaS example: `COMMERCE_BASE_URL=https://na1.api.commerce.adobe.com/<tenant_id>/`  
PaaS example: `COMMERCE_BASE_URL=https://yourcommerce.com/rest/default/`

### SaaS (IMS OAuth)
```env
OAUTH_CLIENT_ID=
OAUTH_CLIENT_SECRETS=[""]
OAUTH_TECHNICAL_ACCOUNT_ID=
OAUTH_TECHNICAL_ACCOUNT_EMAIL=
OAUTH_IMS_ORG_ID=
OAUTH_SCOPES=[""]
```
**Documentation to retrieve IMS Credentials:** https://developer.adobe.com/commerce/extensibility/starter-kit/checkout/connect/#adobe-identity-management-service-ims

### PaaS (Commerce Integration)
```env
COMMERCE_CONSUMER_KEY=
COMMERCE_CONSUMER_SECRET=
COMMERCE_ACCESS_TOKEN=
COMMERCE_ACCESS_TOKEN_SECRET=
```

**Documentation to get the integration details**: https://developer.adobe.com/commerce/extensibility/starter-kit/checkout/connect/#create-a-commerce-integration

------------------------------------------------------------------------

## Initialize App Builder project

### 1. Navigate to the downloaded code and run:

```bash
npm install
aio login
aio console org select
aio console project select
aio console workspace select
aio app use --merge
```

------------------------------------------------------------------------

### 2. Deploy App Builder Actions:
 - Deploy the App Builder actions using the Adobe I/O CLI:
```bash
aio app deploy
```
------------------------------------------------------------------------

## Configuration and Usage

Once the App Builder application is deployed and your Adobe Commerce instance is ready, you can access the ADMIN of your instance and use the Mass Invoice actions following the steps below:

- First, you need to access the configuration page on the new Menu "Apps" -> "Fulcrum Order Mass Invoice";
- Second, you need to ENABLE the extension and also configure the CAPTURE MODE: \
  Capture Offline - will create the invoices manually (offline); \
  Capture Online - will connect with the payment gateway to capture the amount (example: Credit Card payment methods) and then create the invoices accordingly;
- After enabling the extension, you need to Refresh the Registrations on Stores -> Configuration -> Adobe Services -> Admin UI SDK;
- Access Orders GRID page - you should see both actions "Invoice / Do Not Notify Customer" and "Invoice / Notify Customer" under the Mass Actions dropdown;

------------------------------------------------------------------------

## Changelog

- 1.0.0 - Initial release;

------------------------------------------------------------------------

## Support

**Contact:** info@fulcrumdigital.com

------------------------------------------------------------------------

## Documentation

App Builder: https://experienceleague.adobe.com/en/docs/commerce-learn/tutorials/adobe-developer-app-builder/introduction-to-app-builder \
Admin SDK: https://developer.adobe.com/commerce/extensibility/admin-ui-sdk/ \
Admin SDK Order Mass Action: https://developer.adobe.com/commerce/extensibility/admin-ui-sdk/extension-points/order/mass-action/ \
PaaS vs SaaS: https://experienceleague.adobe.com/en/docs/commerce/cloud-service/feature-comparison \
SaaS credentials: https://developer.adobe.com/commerce/extensibility/starter-kit/checkout/connect/#adobe-identity-management-service-ims \
PaaS credentials: https://developer.adobe.com/commerce/extensibility/starter-kit/checkout/connect/#create-a-commerce-integration
