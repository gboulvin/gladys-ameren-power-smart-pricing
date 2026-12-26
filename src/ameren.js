// -----------------------------------------------------------------------------
// Driver for the public Ameren Illinois Power Smart Pricing endpoint.
//
// No account, no API key: the endpoint answers the hourly day-ahead-style
// prices of one date. Prices are energy prices in $/kWh, WITHOUT the delivery
// charges. The hour "01" is the hour ENDING at 01:00, i.e. 00:00-01:00, in
// Central time (America/Chicago).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'ameren' });

export const AMEREN_URL = 'https://www.ameren.com/api/ameren/promotion/RtpHourlyPricesbyDate';
export const TIME_ZONE = 'America/Chicago';

// Built once: an Intl formatter holds native memory the GC does not see, so
// creating one at every call grows the container's memory.
const CENTRAL_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});

/**
 * Current local date (Central time) and hour (0-23) for an instant.
 * @param {Date} [now]
 * @returns {{ date: string, hour: number }} date as YYYY-MM-DD
 */
export function centralTime(now = new Date()) {
  const parts = Object.fromEntries(
    CENTRAL_FORMATTER.formatToParts(now).map((part) => [part.type, part.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

/** Add days to a YYYY-MM-DD date (calendar arithmetic, no time zone involved). */
export function addDays(date, days) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Fetch the 24 hourly prices of a date.
 * @param {string} date YYYY-MM-DD
 * @returns {Promise<(number|null)[]>} 24 entries, index 0 = 00:00-01:00;
 *   null when Ameren has no price (yet) for the hour
 */
export async function fetchDayPrices(date) {
  const [year, month, day] = date.split('-');
  logger.debug(`Ameren request for ${date}`);
  const response = await fetch(AMEREN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // The endpoint reads the date as MM/DD/YYYY.
    body: JSON.stringify({ selectedDate: `${month}/${day}/${year}` }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`Ameren HTTP ${response.status}`);
  }
  const body = await response.json();
  if (body.isErrorFetchingData) {
    throw new Error('Ameren reported an error fetching the prices');
  }
  return parseHourlyPrices(body.hourlyPriceDetails);
}

/**
 * Turn `hourlyPriceDetails` into 24 prices. A price of 0 is treated as absent:
 * Ameren shows 0.00 for hours not priced yet.
 */
export function parseHourlyPrices(details) {
  const prices = Array(24).fill(null);
  for (const entry of Array.isArray(details) ? details : []) {
    const hourEnding = Number(entry?.hour);
    const price = Number(entry?.price);
    if (Number.isInteger(hourEnding) && hourEnding >= 1 && hourEnding <= 24 && price > 0) {
      prices[hourEnding - 1] = price;
    }
  }
  return prices;
}

/**
 * Snapshot used by the sensors, the trigger and the widget.
 * Tomorrow is fetched only at 23:00 (for the "next hour" price), and a failure
 * there is not fatal.
 * @param {Date} [now]
 * @returns {Promise<{ date: string, hour: number, current: number|null,
 *   next: number|null, average: number|null, max: number|null, prices: (number|null)[] }>}
 */
export async function fetchSnapshot(now = new Date()) {
  const { date, hour } = centralTime(now);
  const prices = await fetchDayPrices(date);
  let next = hour < 23 ? prices[hour + 1] : null;
  if (hour === 23) {
    try {
      next = (await fetchDayPrices(addDays(date, 1)))[0];
    } catch (err) {
      logger.warn('Tomorrow prices unavailable', err);
    }
  }
  const known = prices.filter((price) => price !== null);
  return {
    date,
    hour,
    current: prices[hour],
    next,
    average: known.length ? known.reduce((a, b) => a + b, 0) / known.length : null,
    max: known.length ? Math.max(...known) : null,
    prices,
  };
}
