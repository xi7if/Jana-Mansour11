
import { NeoWsResponse } from '../types';

// Updated with the user-provided NASA API Key for higher rate limits
const NASA_API_KEY = '787bXhrLF1hFhgcBzejXL8pz8ZkTrsC2RP4D3Rmd'; 
const BASE_URL = 'https://api.nasa.gov/neo/rest/v1/feed';

/**
 * Fetches Near-Earth Object data from NASA with session-based caching
 * to avoid hitting rate limits (429 errors) during repeated refreshes.
 */
export const fetchNeoData = async (startDate: string, endDate: string): Promise<NeoWsResponse> => {
  const cacheKey = `astrotrack_cache_${startDate}_${endDate}`;
  
  // Try to retrieve from session cache first
  const cachedData = sessionStorage.getItem(cacheKey);
  if (cachedData) {
    try {
      return JSON.parse(cachedData);
    } catch (e) {
      sessionStorage.removeItem(cacheKey);
    }
  }

  const url = `${BASE_URL}?start_date=${startDate}&end_date=${endDate}&api_key=${NASA_API_KEY}`;
  
  try {
    const response = await fetch(url);
    
    if (response.status === 429) {
      throw new Error("RATE_LIMIT_EXCEEDED");
    }

    if (!response.ok) {
      const errorJson = await response.json().catch(() => ({}));
      const errorMessage = errorJson.error_message || errorJson.message || response.statusText || 'Unknown Error';
      throw new Error(`[${response.status}] ${errorMessage}`);
    }

    const data = await response.json();
    
    // Store in session cache
    sessionStorage.setItem(cacheKey, JSON.stringify(data));
    
    return data;
  } catch (error: any) {
    console.error('Failed to fetch NEO data:', error);
    throw error;
  }
};

export const getFormattedDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};
