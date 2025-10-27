// src/services/Auth-Api.js
import axios from "axios";

// 🌦️ Base WeatherAPI URL (default)
const DEFAULT_API = "https://api.weatherapi.com/v1";

// 🌦️ Environment variables (ensure these exist in your .env file)
const CUSTOM_API = import.meta.env.VITE_WEATHER_BASE_URL?.trim();
const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY?.trim();

// 🌍 Determine final base URL (fallback to default if invalid)
const BASE_API =
  CUSTOM_API && /^https?:\/\//i.test(CUSTOM_API)
    ? CUSTOM_API.replace(/\/$/, "")
    : DEFAULT_API;

// ⚡ Axios instance
const api = axios.create({
  baseURL: BASE_API,
  timeout: 15000, // 15 seconds timeout
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// 🔑 Append API key to every request
function withKey(params = {}) {
  if (!WEATHER_API_KEY) {
    console.warn("[WeatherAPI] ⚠️ Missing API key — check your .env file!");
  }
  return { key: WEATHER_API_KEY, ...params };
}

// 🧠 Handle API errors gracefully
function handleApiError(error, label) {
  if (axios.isCancel(error)) {
    console.warn(`[WeatherAPI] ❌ ${label}: Request canceled`);
  } else if (error.response) {
    console.error(
      `[WeatherAPI] ❌ ${label}: ${error.response.status} - ${error.response.data?.error?.message || "Server Error"}`
    );
  } else if (error.request) {
    console.error(`[WeatherAPI] ❌ ${label}: No response from server`);
  } else {
    console.error(`[WeatherAPI] ❌ ${label}: ${error.message}`);
  }
  throw error;
}

// --- 🌤️ Current Weather
export async function fetchWeatherData(location) {
  if (!location) throw new Error("Location is required");

  try {
    const response = await api.get("/current.json", {
      params: withKey({ q: location }),
    });
    return response.data;
  } catch (error) {
    handleApiError(error, "Fetching current weather");
  }
}

// --- 🌦️ Forecast (default 7 days, includes hourly)
export async function fetchForecastData(location, days = 7) {
  if (!location) throw new Error("Location is required");

  try {
    const response = await api.get("/forecast.json", {
      params: withKey({ q: location, days, aqi: "yes", alerts: "yes" }),
    });
    return response.data;
  } catch (error) {
    console.error("[WeatherAPI] Error fetching forecast:", error);
    throw error;
  }
}


// --- 🌙 Astronomy
export async function fetchAstronomyData(location, date) {
  if (!location || !date) throw new Error("Location and date are required");

  try {
    const response = await api.get("/astronomy.json", {
      params: withKey({ q: location, dt: date }),
    });
    return response.data;
  } catch (error) {
    handleApiError(error, "Fetching astronomy data");
  }
}

// --- 🔍 Search Locations
export async function fetchSearchData(query) {
  if (!query) throw new Error("Search query is required");

  try {
    const response = await api.get("/search.json", {
      params: withKey({ q: query }),
    });
    return response.data;
  } catch (error) {
    handleApiError(error, "Fetching search data");
  }
}

// --- 🌩️ Export all together (for cleaner imports)
export default {
  fetchWeatherData,
  fetchForecastData,
  fetchAstronomyData,
  fetchSearchData,
};
