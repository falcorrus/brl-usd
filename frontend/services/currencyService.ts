
import type { ChartDataPoint } from '../types';

// Disable CORS proxy as it is causing 403 errors and many APIs support CORS directly.
const PROXY_URL = '';

const backendUrlFromEnv = import.meta.env.VITE_BACKEND_BASE_URL;
const BACKEND_BASE_URL = (backendUrlFromEnv && backendUrlFromEnv.trim().length > 0
    ? backendUrlFromEnv.trim()
    : '').replace(/\/+$/, '');
const BACKEND_ROOT_ENDPOINT = `${BACKEND_BASE_URL}/api/rates`;

// --- Caching Implementation ---
const CACHE_PREFIX = 'currency-api-cache-';
const CHART_CACHE_PREFIX = 'currency-chart-data-';


const getFromCache = (key: string, maxAgeMinutes: number) => {
    try {
        const cachedItem = localStorage.getItem(key);
        if (cachedItem) {
            const { timestamp, data } = JSON.parse(cachedItem);
            const isExpired = (Date.now() - timestamp) > maxAgeMinutes * 60 * 1000;
            if (!isExpired) {
                return data;
            }
        }
    } catch (e) {
        console.warn("Could not read from cache", e);
    }
    return null;
};

const saveToCache = (key: string, data: any) => {
    try {
        const itemToCache = { timestamp: Date.now(), data };
        localStorage.setItem(key, JSON.stringify(itemToCache));
    } catch (e) {
        console.warn("Could not write to cache", e);
    }
};

const getChartDataFromCache = (currency: string): ChartDataPoint[] | null => {
    try {
        const cachedItem = localStorage.getItem(`${CHART_CACHE_PREFIX}${currency}`);
        if (cachedItem) {
            return JSON.parse(cachedItem);
        }
    } catch (e) {
        console.warn("Could not read chart data from cache", e);
    }
    return null;
}

const saveChartDataToCache = (currency: string, data: ChartDataPoint[]) => {
    try {
        localStorage.setItem(`${CHART_CACHE_PREFIX}${currency}`, JSON.stringify(data));
    } catch(e) {
        console.warn("Could not write chart data to cache", e);
    }
}


const fetchJsonWithCache = async (url: string, cacheDurationMinutes: number): Promise<any> => {
    const cacheKey = `${CACHE_PREFIX}${url}`;
    const cachedData = getFromCache(cacheKey, cacheDurationMinutes);
    if (cachedData) return cachedData;

    const proxiedUrl = `${PROXY_URL}${url}`;
    const response = await fetch(proxiedUrl);
    if (!response.ok) throw new Error(`Failed to fetch ${url}`);
    const data = await response.json();
    
    saveToCache(cacheKey, data);
    return data;
}

const fetchTextWithCache = async (url: string, cacheDurationMinutes: number): Promise<string> => {
    const cacheKey = `${CACHE_PREFIX}${url}`;
    const cachedData = getFromCache(cacheKey, cacheDurationMinutes);
    if (cachedData) return cachedData;
    
    const proxiedUrl = `${PROXY_URL}${url}`;
    const response = await fetch(proxiedUrl);
    if (!response.ok) throw new Error(`Failed to fetch ${url}`);
    const text = await response.text();
    
    saveToCache(cacheKey, text);
    return text;
}


// --- Functions for Currency Converter ---

// Fetches ARS rate from Criptoya for the currency converter
const getArsConverterRate = async (): Promise<number> => {
  const url = 'https://criptoya.com/api/usdt/ars';
  const data = await fetchJsonWithCache(url, 5); // Cache for 5 minutes
  if (data?.belo?.totalBid != null) {
    const rate = parseFloat(data.belo.totalBid);
    if (!isNaN(rate)) {
      return rate;
    }
  }
  throw new Error('Invalid ARS rate data structure from Criptoya (Belo)');
};

const parseRubValue = (value: unknown) => {
  if (value === undefined || value === null) {
    throw new Error('RUB value is missing from the response payload');
  }
  const parsed = parseFloat(String(value));
  if (isNaN(parsed)) {
    throw new Error(`RUB value '${value}' is not a number`);
  }
  return parsed;
};

// Fetches RUB rate from the backend service bundled with this repo.
const getRubRate = async (): Promise<number> => {
  const response = await fetch(BACKEND_ROOT_ENDPOINT, {
    headers: { 'Accept': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Backend responded with status ${response.status}`);
  }

  const payload = await response.json();
  return parseRubValue(payload?.RUB ?? payload?.rub);
};

// Fetches latest rate from Frankfurter.app for a specific currency
const getFrankfurterRate = async (toCurrency: string): Promise<number> => {
    const url = `https://api.frankfurter.app/latest?from=USD&to=${toCurrency}`;
    const data = await fetchJsonWithCache(url, 60); // Cache for 60 minutes
    if (!data || !data.rates || typeof data.rates[toCurrency] === 'undefined') {
        throw new Error(`Invalid ${toCurrency} rate data structure from Frankfurter.app`);
    }
    const rate = parseFloat(data.rates[toCurrency]);
    if (isNaN(rate)) {
        throw new Error(`Invalid ${toCurrency} rate value from Frankfurter.app`);
    }
    return rate;
};

// Fetches latest BRL rate from Frankfurter.app specifically for chart updates
const getBrlRate = async (): Promise<number> => {
    return getFrankfurterRate('BRL');
};


// Fetches all latest rates needed for the converter
export const getLatestRates = async (): Promise<{ rates: { [key: string]: number } }> => {
    try {
        const [brl, eur, gbp, rub, ars] = await Promise.all([
            getFrankfurterRate('BRL'),
            getFrankfurterRate('EUR'),
            getFrankfurterRate('GBP'),
            getRubRate(),
            getArsConverterRate()
        ]);
        return { rates: { BRL: brl, RUB: rub, EUR: eur, GBP: gbp, ARS: ars } };
    } catch (error) {
        console.error("Error fetching latest rates:", error);
        throw new Error("Could not fetch all latest rates.");
    }
};


// --- Functions for Chart ---
const formatDate = (date: Date) => date.toISOString().split('T')[0];

// Fetches historical BRL data with intelligent caching.
const getBrlHistoricalRates = async (): Promise<ChartDataPoint[]> => {
    const cachedData = getChartDataFromCache('BRL') || [];
    let lastCachedDate: Date | null = null;

    if (cachedData.length > 0) {
        const lastEntry = cachedData[cachedData.length - 1];
        lastCachedDate = new Date(lastEntry.time);
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const startDate = new Date();

    if (lastCachedDate) {
        startDate.setTime(lastCachedDate.getTime());
        startDate.setDate(startDate.getDate() + 1);
    } else {
        startDate.setDate(today.getDate() - 30);
    }

    // If the start date for fetching is after today, we don't need to fetch.
    if (lastCachedDate && startDate > today) {
        return cachedData;
    }

    const url = `https://api.frankfurter.app/${formatDate(startDate)}..?from=USD&to=BRL`;
    try {
        const proxiedUrl = `${PROXY_URL}${url}`;
        const response = await fetch(proxiedUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        let newData: ChartDataPoint[] = [];

        if (data && data.rates && Object.keys(data.rates).length > 0) {
            newData = Object.entries(data.rates)
                .map(([dateStr, ratesObj]: [string, any]) => {
                    const value = (ratesObj as { BRL: number }).BRL;
                    if (value === undefined || value === null || isNaN(value)) {
                        return null;
                    }
                    return { time: dateStr, value: value };
                })
                .filter((p): p is ChartDataPoint => p !== null);
        }

        // Merge, deduplicate, and sort
        const combinedDataMap = new Map<string, ChartDataPoint>();
        cachedData.forEach(item => combinedDataMap.set(item.time, item));
        newData.forEach(item => combinedDataMap.set(item.time, item));

        let combinedData = Array.from(combinedDataMap.values());
        combinedData.sort((a, b) => a.time.localeCompare(b.time));

        // Prune data older than ~40 days to prevent localStorage from growing indefinitely
        const fortyDaysAgo = new Date();
        fortyDaysAgo.setDate(today.getDate() - 40);
        const fortyDaysAgoStr = formatDate(fortyDaysAgo);

        combinedData = combinedData.filter(item => item.time >= fortyDaysAgoStr);

        saveChartDataToCache('BRL', combinedData);

        return combinedData;
    } catch (error) {
        console.error(`Failed to fetch BRL historical data from Frankfurter:`, error);
        // If fetch fails, return cached data if available
        if (cachedData.length > 0) return cachedData;
        throw new Error(`Failed to fetch BRL historical data and no cached data available: ${error instanceof Error ? error.message : String(error)}`);
    }
};

// Fetches and processes historical ARS data with intelligent caching.
const getArsHistoricalRates = async (): Promise<ChartDataPoint[]> => {
    const cachedData = getChartDataFromCache('ARS') || [];

    const url = 'https://api.bluelytics.com.ar/v2/evolution.json';
    let rawData;
    try {
        rawData = await fetchJsonWithCache(url, 6 * 60); // Cache network request for 6 hours
    } catch (error) {
        console.error('Failed to fetch ARS historical data from Bluelytics:', error);
        // If fetch fails but we have cached data, return it.
        if (cachedData.length > 0) return cachedData;
        throw new Error('Failed to fetch ARS historical data and no cached data available');
    }

    let evolutionData: any[];
    if (Array.isArray(rawData)) {
        evolutionData = rawData;
    } else if (rawData && typeof rawData === 'object' && rawData !== null && Array.isArray(rawData.Blue)) {
        evolutionData = rawData.Blue;
    } else {
        const errorMsg = 'Unrecognized ARS historical data structure from Bluelytics';
        console.error(errorMsg, rawData);
        // If fetch fails but we have cached data, return it.
        if (cachedData.length > 0) return cachedData;
        throw new Error(`${errorMsg} and no cached data available`);
    }

    const blueData = evolutionData.filter(d => d.source === 'Blue');

    const newData = blueData.map(item => {
        if (typeof item.date !== 'string' || typeof item.value_sell !== 'number') {
            return null;
        }
        return { time: item.date, value: item.value_sell };
    }).filter((p): p is ChartDataPoint => p !== null);

    // Merge, deduplicate, and sort
    const combinedDataMap = new Map<string, ChartDataPoint>();
    cachedData.forEach(item => combinedDataMap.set(item.time, item));
    newData.forEach(item => combinedDataMap.set(item.time, item));

    let combinedData = Array.from(combinedDataMap.values());
    combinedData.sort((a, b) => a.time.localeCompare(b.time));

    // Prune data older than ~60 days, as that's what the API returns.
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(new Date().getDate() - 60);
    const sixtyDaysAgoStr = formatDate(sixtyDaysAgo);

    combinedData = combinedData.filter(item => item.time >= sixtyDaysAgoStr);

    saveChartDataToCache('ARS', combinedData);

    return combinedData;
};


// Main function to get daily rates for the chart based on selected currency
export const getDailyRates = async (currency: string): Promise<ChartDataPoint[]> => {
    let historicalData: ChartDataPoint[] = [];

    if (currency === 'BRL') {
        historicalData = await getBrlHistoricalRates();
    } else if (currency === 'ARS') {
        historicalData = await getArsHistoricalRates();
    } else {
        throw new Error(`Unsupported currency for chart: ${currency}`);
    }

    // Filter to last 30 days for display, even if cache holds more
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);
    const thirtyDaysAgoStr = formatDate(thirtyDaysAgo);

    let displayData = historicalData.filter(item => item.time >= thirtyDaysAgoStr);

    // Update latest point with the most recent rate for accuracy (BRL only)
    if (displayData.length > 0) {
       try {
            if (currency === 'BRL') {
                 const latestRate = await getBrlRate();
                 displayData[displayData.length - 1].latest = latestRate;
            }
       } catch(e) {
            console.warn(`Could not fetch latest ${currency} rate for chart.`, e);
       }
    }

    return displayData;
};
