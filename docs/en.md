# Ameren Power Smart Pricing

Real-time hourly electricity prices from Ameren Illinois (Power Smart Pricing).

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Ameren Power Smart Pricing** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab. No account or API key is needed: the integration reads the public Ameren Illinois prices (United States only).

- **Low / high price threshold** ($/kWh): below the low one the level is _low_, from the high one it is _high_, in between _normal_ (defaults 0.04 and 0.12).
- **Refresh interval**: how often prices are read (300 s by default).
- **Test the connection** button: reads the prices now.

## Usage

Add the **Ameren Power Smart Pricing** device from the Discovery tab. It has four sensors in $/kWh: current price, next hour price, average and maximum of the day. Prices are hourly, in Central time, and are energy prices **without delivery charges**. Ameren publishes tomorrow's prices in the afternoon: around 23:00 the next hour price may be missing, and an hour without a price is skipped (never published as 0).

## Scenes and dashboards

- **Trigger "Price level changed"**: fires when the level moves between low, normal and high (not on the first read). Filter on the new level; variables: `level`, `price`, `next_price`.
- **Action "Refresh the prices"**: reads the prices now; outputs: `current_price`, `next_price`, `level`.
- **Widget "Electricity price"**: current and next hour price, level, day average and maximum, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-ameren-power-smart-pricing/issues).
