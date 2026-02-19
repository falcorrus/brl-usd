export interface ChartDataPoint {
  time: string; // YYYY-MM-DD format
  value: number;
  latest?: number;
}

export type Timeframe = 'day' | 'month';