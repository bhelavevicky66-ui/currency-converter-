
export interface CurrencyData {
  code: string;
  name: string;
  symbol: string;
  flag: string;
}

export interface ExchangeRates {
  [key: string]: number;
}

export interface ApiResponse {
  result: string;
  base_code: string;
  rates: ExchangeRates;
  time_last_update_utc: string;
}

export interface HistoryPoint {
  date: string;
  value: number;
}
