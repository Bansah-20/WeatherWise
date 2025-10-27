import React, { useEffect, useState, useCallback } from "react";
import { fetchWeatherData, fetchForecastData } from "../services/Auth-Api";
import SearchBar from "../components/SearchBar";
import HourlyForecast from "../components/HourlyForecast";
import DailyForecast from "../components/DailyForecast";

export default function Dashboard() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");

  // ✅ Fetch data for a location
  const fetchAllData = useCallback(async (location) => {
    try {
      setLoading(true);
      setError(null);

      const [w, f] = await Promise.all([
        fetchWeatherData(location),
        fetchForecastData(location, 7),
      ]);

      setWeather(w);
      setForecast(f);
    } catch (err) {
      console.error("[Dashboard] Error fetching data:", err);
      setError("Failed to load weather data. Try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ Auto-fetch user’s location on mount
  useEffect(() => {
    let mounted = true;
    if (!navigator?.geolocation) {
      setError("Geolocation not supported — showing Accra as fallback.");
      fetchAllData("Accra");
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (!mounted) return;
        const { latitude, longitude } = pos.coords;
        await fetchAllData(`${latitude},${longitude}`);
      },
      (err) => {
        console.warn("[Geolocation] error", err);
        setError("Unable to access location — showing Accra as fallback.");
        fetchAllData("Accra");
      },
      { timeout: 10000 }
    );

    return () => {
      mounted = false;
    };
  }, [fetchAllData]);

  // ✅ Handle search manually
  async function handleSearch(q) {
    if (!q) return;
    setQuery(q);
    await fetchAllData(q);
  }

  // ✅ Derived forecast arrays
  const hourly = forecast?.forecastday?.[0]?.hour || [];
  const daily = forecast?.forecastday || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-sky-900 text-sky-100 py-10 px-4">
      <div className="max-w-6xl mx-auto p-6 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-sky-200">
              Dashboard
            </h1>
            <div className="text-indigo-300 text-sm mt-1">
              {weather?.location?.name ?? "Fetching location..."}
            </div>
          </div>

          <div className="w-full sm:w-96">
            <SearchBar onSearch={handleSearch} />
          </div>
        </header>

        {/* Loading & Error */}
        {loading && (
          <div className="text-center text-sky-300 py-6 animate-pulse">
            <div className="w-10 h-10 border-4 border-t-transparent border-sky-400 rounded-full animate-spin mx-auto" />
            <div className="mt-3">Loading weather data...</div>
          </div>
        )}

        {error && (
          <div className="text-center text-red-400 py-4 drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]">
            {error}
          </div>
        )}

        {/* Current Weather */}
        {weather && (
          <section className="bg-white/10 border border-white/10 rounded-2xl p-6 text-center">
            <div className="flex items-center justify-between">
              <div className="text-left">
                <div className="text-indigo-300">
                  {weather.location?.region ?? ""} · {weather.location?.country}
                </div>
                <div className="text-6xl font-extrabold text-sky-200 drop-shadow-[0_0_12px_rgba(56,189,248,0.8)]">
                  {Math.round(weather.current?.temp_c ?? 0)}°
                </div>
                <div className="text-indigo-200 mt-1">
                  {weather.current?.condition?.text}
                </div>
              </div>

              <div className="flex items-center gap-6">
                <img
                  src={weather.current?.condition?.icon}
                  alt={weather.current?.condition?.text}
                  className="w-20 h-20 mx-auto filter drop-shadow-[0_0_10px_rgba(56,189,248,0.6)]"
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-white/10 border border-white/10 rounded-2xl">
                <div className="text-sm text-sky-300">Feels like</div>
                <div className="text-white font-semibold">
                  {Math.round(weather.current?.feelslike_c ?? 0)}°C
                </div>
              </div>
              <div className="p-4 bg-white/10 border border-white/10 rounded-2xl">
                <div className="text-sm text-sky-300">Humidity</div>
                <div className="text-white font-semibold">
                  {weather.current?.humidity ?? "-"}%
                </div>
              </div>
              <div className="p-4 bg-white/10 border border-white/10 rounded-2xl">
                <div className="text-sm text-sky-300">Wind</div>
                <div className="text-white font-semibold">
                  {weather.current?.wind_kph ?? "-"} km/h
                </div>
              </div>
              <div className="p-4 bg-white/10 border border-white/10 rounded-2xl">
                <div className="text-sm text-sky-300">Pressure</div>
                <div className="text-white font-semibold">
                  {weather.current?.pressure_mb ?? "-"} mb
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Hourly Forecast */}
        {forecast && (
          <section>
            <h2 className="text-sky-300 text-lg font-semibold uppercase tracking-wider border-b border-sky-500/30 pb-2 mb-4">
              Next 7 Hours
            </h2>
            <HourlyForecast forecast={forecast} hoursToShow={7} />
          </section>
        )}

        {/* Daily Forecast */}
        {forecast && (
          <section>
            <h2 className="text-sky-300 text-lg font-semibold uppercase tracking-wider border-b border-sky-500/30 pb-2 mb-4">
              7-Day Forecast
            </h2>
            <DailyForecast forecast={daily} />
          </section>
        )}

        {/* Footer */}
        <footer className="text-center text-sm text-indigo-300">
          <div>
            Last updated:{" "}
            {weather?.current?.last_updated || weather?.location?.localtime || "-"}
          </div>
          <div className="mt-1">Data source: WeatherAPI</div>
        </footer>
      </div>
    </div>
  );
}
