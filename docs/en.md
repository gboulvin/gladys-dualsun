# DualSun

Monitor your DualSun hybrid solar panels (electricity and hot water) from the DualSun cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **DualSun** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab, enter the email and password of your DualSun account, then use **Test the connection**. The refresh interval defaults to 5 minutes (1 minute minimum). Transport: cloud only, no local access.

## Devices

Each installation of your account becomes a device in the **Discovery** tab, with four read-only sensors: electrical power (W), electrical energy today (kWh), thermal power (W) and water temperature (°C). A sensor the cloud does not report stays empty.

## Scenes and dashboards

**Trigger** _Installation connection changed_: fires when an installation goes online or offline (filter by installation and status; variables: installation name, new status). **Action** _Refresh DualSun data_: reads the cloud now (outputs: number of installations, total electrical power). **Widget** _Solar production_: live power and energy of the first installation, installations online, and a refresh button.

## Limits

DualSun publishes no documented public API: the cloud endpoints used by this integration are an assumption and may need adjusting (they live in `src/dualsun.js`). Your password is stored by Gladys and never logged.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-dualsun/issues).
