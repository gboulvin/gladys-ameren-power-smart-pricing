// Fake Ameren endpoint: tests never touch the network.
import { centralTime } from '../src/ameren.js';

/** Install a fake fetch answering `pricesByDate(date) -> (number|null)[24]`. */
export function mockAmeren(t, pricesByDate) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const [month, day, year] = JSON.parse(options.body).selectedDate.split('/');
    const date = `${year}-${month}-${day}`;
    calls.push(date);
    const prices = pricesByDate(date);
    return {
      ok: true,
      status: 200,
      json: async () => ({
        isErrorFetchingData: false,
        hourlyPriceDetails: prices.map((price, i) => ({
          hour: String(i + 1).padStart(2, '0'),
          price: price ?? 0,
        })),
      }),
    };
  });
  return calls;
}

export const flat = (price) => Array(24).fill(price);

/** A day where the current Central hour costs `price` and every other 0.05. */
export function dayWithCurrent(price) {
  const prices = flat(0.05);
  prices[centralTime().hour] = price;
  return prices;
}
