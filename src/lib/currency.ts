export const CURRENCIES = ['USD', 'EUR', 'MAD', 'GBP', 'JPY', 'AED', 'SAR', 'CAD', 'CHF', 'CNY'] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  EUR: '€',
  MAD: 'MAD',
  GBP: '£',
  JPY: '¥',
  AED: 'د.إ',
  SAR: 'ر.س',
  CAD: 'C$',
  CHF: 'CHF',
  CNY: '¥',
};

// Indicative offline reference rates (1 USD = X currency). Used instantly,
// then replaced by live rates when the network is available.
export const OFFLINE_USD_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  MAD: 9.95,
  GBP: 0.79,
  JPY: 155.2,
  AED: 3.6725,
  SAR: 3.75,
  CAD: 1.36,
  CHF: 0.88,
  CNY: 7.24,
};

export function offlineRates(base: CurrencyCode): Record<string, number> {
  const baseUsd = OFFLINE_USD_RATES[base];
  const result: Record<string, number> = {};
  for (const code of CURRENCIES) {
    result[code] = OFFLINE_USD_RATES[code] / baseUsd;
  }
  return result;
}

export interface RatesResult {
  rates: Record<string, number>;
  live: boolean;
}

export async function fetchRates(base: CurrencyCode): Promise<RatesResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.rates) {
      const filtered: Record<string, number> = {};
      for (const code of CURRENCIES) {
        if (typeof data.rates[code] === 'number') filtered[code] = data.rates[code];
      }
      if (Object.keys(filtered).length > 0) {
        return { rates: { ...offlineRates(base), ...filtered }, live: true };
      }
    }
  } catch {
    // Offline or rate-limited — use built-in reference table.
  } finally {
    clearTimeout(timeout);
  }
  return { rates: offlineRates(base), live: false };
}

export function formatCurrencyAmount(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
