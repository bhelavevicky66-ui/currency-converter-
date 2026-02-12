
import { ApiResponse, ExchangeRates } from '../types';

const API_BASE = 'https://open.er-api.com/v6/latest';

export const fetchRates = async (base: string = 'USD'): Promise<{ rates: ExchangeRates, lastUpdate: string }> => {
  try {
    const response = await fetch(`${API_BASE}/${base}`);
    if (!response.ok) throw new Error('Failed to fetch rates');
    const data: ApiResponse = await response.json();
    
    // Save to localStorage for offline fallback
    localStorage.setItem(`rates_${base}`, JSON.stringify({
      rates: data.rates,
      lastUpdate: data.time_last_update_utc
    }));

    return {
      rates: data.rates,
      lastUpdate: data.time_last_update_utc
    };
  } catch (error) {
    console.error('API Error, trying fallback:', error);
    const fallback = localStorage.getItem(`rates_${base}`);
    if (fallback) {
      return JSON.parse(fallback);
    }
    throw error;
  }
};

export const generateMockHistory = (currentRate: number): { date: string, value: number }[] => {
  const history = [];
  const now = new Date();
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(now.getDate() - i);
    // Add some random volatility around the current rate
    const volatility = (Math.random() - 0.5) * 0.05 * currentRate;
    history.push({
      date: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      value: Number((currentRate + volatility).toFixed(4))
    });
  }
  return history;
};
