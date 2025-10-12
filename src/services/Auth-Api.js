import axios from "axios";

const DefaultApi = "https://api.openweathermap.org/data/2.5"

const WeatherAPI = import.meta.env.VITE_WEATHER_BASE_URL || "";

let BASE_API =  DefaultApi;

try {
  const raw = (WeatherAPI).toString().trim();
  if (raw) {
    if (/^https?:\/\//i.test(raw)) BASE_API = raw.replace(/\/$/, "");
    else console.warn("[API] Ignored non-absolute VITE_WEATHER_BASE_URL:", raw);
  }
} catch (e) {
  console.warn("[API] Env read error:", e);
}

// --- API Key
const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY || "";

// --- Axios Instance
const api = axios.create({
  baseURL: BASE_API,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  params: {
    key:WEATHER_API_KEY,
  },
});

// --- Current Weather
export async function fetchWeatherData(location) {
  if (!location) throw new Error("Location is required");

  try {
    const response = await api.get("current.json", {
      params: { q: location },
    });
    return response.data;
  } catch (error) {
    console.error("[WeatherAPI] Error fetching current weather:", error);
    throw error;
  }
}

// --- Forecast (default 7 days)
export async function fetchForecastData(location, days = 7) {
  if (!location || !(Number.isInteger(days) && days > 0))
    throw new Error("Location and valid days are required");

  try {
    const response = await api.get("forecast.json", {
      params: { q: location, days },
    });
    return response.data;
  } catch (error) {
    console.error("[WeatherAPI] Error fetching forecast:", error);
    throw error;
  }
}

// --- Astronomy
export async function fetchAstronomyData(location, date) {
  if (!location || !date) throw new Error("Location and date are required");

  try {
    const response = await api.get("astronomy.json", {
      params: { q: location, dt: date },
    });
    return response.data;
  } catch (error) {
    console.error("[WeatherAPI] Error fetching astronomy data:", error);
    throw error;
  }
}

// --- Search Locations
export async function fetchSearchData(query) {
  if (!query) throw new Error("Search query is required");

  try {
    const response = await api.get("search.json", {
      params: { q: query },
    });
    return response.data;
  } catch (error) {
    console.error("[WeatherAPI] Error fetching search data:", error);
    throw error;
  }
}
