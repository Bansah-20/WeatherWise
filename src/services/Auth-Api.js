// src/services/Auth-Api.js
import axios from "axios";

// ✅ Default WeatherAPI base URL
const DEFAULT_API = "https://api.weatherapi.com/v1";

// ✅ Read from environment variables (recommended for security)
const CUSTOM_API = import.meta.env.VITE_WEATHER_BASE_URL?.trim();
const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY?.trim();

// ✅ Determine final API base URL
const BASE_API =
  CUSTOM_API && /^https?:\/\//i.test(CUSTOM_API)
    ? CUSTOM_API.replace(/\/$/, "")
    : DEFAULT_API;

// ✅ Create axios instance with default headers and API key
const api = axios.create({
  baseURL: BASE_API,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// ✅ Helper function to append API key to every request
function withKey(params = {}) {
  if (!WEATHER_API_KEY) {
    console.warn("[WeatherAPI] Missing API key — check your .env file!");
  }
  return { key: WEATHER_API_KEY, ...params };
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
    console.error("[WeatherAPI] Error fetching current weather:", error);
    throw error;
  }
}

// --- 🌦️ Forecast (default 7 days)
export async function fetchForecastData(location, days = 7) {
  if (!location || !(Number.isInteger(days) && days > 0))
    throw new Error("Location and valid days are required");

  try {
    const response = await api.get("/forecast.json", {
      params: withKey({ q: location, days }),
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
    console.error("[WeatherAPI] Error fetching astronomy data:", error);
    throw error;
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
    console.error("[WeatherAPI] Error fetching search data:", error);
    throw error;
  }
}
