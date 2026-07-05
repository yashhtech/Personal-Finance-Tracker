import type { CurrencyRates } from '../types';

const FALLBACK_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.78,
  INR: 83.50,
  JPY: 155.20,
  CAD: 1.36,
  AUD: 1.50,
  CHF: 0.90,
  CNY: 7.25,
  SGD: 1.35
};

export const fetchExchangeRates = async (baseCurrency: string = 'USD'): Promise<CurrencyRates> => {
  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return {
      base: baseCurrency,
      rates: data.rates || FALLBACK_RATES,
      lastUpdated: data.time_last_update_utc || new Date().toUTCString(),
    };
  } catch (error) {
    console.error('Failed to fetch exchange rates, using fallback rates:', error);
    return {
      base: baseCurrency,
      rates: FALLBACK_RATES,
      lastUpdated: new Date().toUTCString(),
    };
  }
};

export const convertCurrency = (
  amount: number,
  from: string,
  to: string,
  rates: Record<string, number>
): number => {
  if (from === to) return amount;
  
  const fromRate = rates[from];
  const toRate = rates[to];
  
  if (!fromRate || !toRate) return amount;
  
  const amountInBase = amount / fromRate;
  return amountInBase * toRate;
};
