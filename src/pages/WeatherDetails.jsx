import React, { useEffect, useState, useCallback } from "react";
import {
  fetchWeatherData,
  fetchForecastData,
  fetchAstronomyData,
  fetchSearchData,
} from "../services/Auth-Api";
import SearchBar from "../components/SearchBar";
import HourlyForecast from "../components/HourlyForecast";
import DailyForecast from "../components/DailyForecast";

/*
  WeatherDetails.jsx
  - Auto-detects user location via navigator.geolocation (fallback to Accra)
  - Fetches current, forecast (7 days), astronomy (today)
  - Allows manual search (uses fetchSearchData if available)
  - Displays Current Weather, 7-hour hourly forecast, 7-day daily forecast
  - Futuristic tailwind styling (glassmorphism + neon accents)
*/

function Spinner() {
  return (
    <div className="flex justify-center items-center">
      <div className="w-10 h-10 border-4 border-t-transparent border-sky-400 rounded-full animate-spin" />
    </div>
  );
}

export default function WeatherDetails() {
  const [weather, setWeather] = useState(null); // full response current + location
  const [forecast, setForecast] = useState(null); // forecast object (with forecastday)
  const [astronomy, setAstronomy] = useState(null);
  const [aqi, setAqi] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const todayDate = new Date().toISOString().slice(0, 10);

  const fetchAllForLocation = useCallback(
    async (locationQuery) => {
      try {
        setLoading(true);
        setError(null);

        // fetch current, forecast, and astronomy in parallel
        const [wResp, fResp, aResp] = await Promise.all([
          fetchWeatherData(locationQuery).catch((e) => {
            throw e;
          }),
          fetchForecastData(locationQuery, 7).catch(() => null),
          fetchAstronomyData(locationQuery, todayDate).catch(() => null),
        ]);

        // `fetchWeatherData` expected to return the full weather object (with .current and .location)
        setWeather(wResp || null);

        // `fetchForecastData` expected to return an object with .forecastday array
        setForecast(fResp || null);

        // astronomy might be null
        setAstronomy(aResp || null);

        // AQI: WeatherAPI may put air quality data under current.air_quality
        setAqi(wResp?.current?.air_quality || null);

        // Alerts: some providers embed alerts in forecast.alerts or top-level
        const foundAlerts = fResp?.alerts?.alert || wResp?.alerts || null;
        setAlerts(foundAlerts);
      } catch (err) {
        console.error("[WeatherDetails] fetch error:", err);
        setError(
          err?.message ||
            "Unable to fetch weather data. Try searching a different location."
        );
      } finally {
        setLoading(false);
      }
    },
    [todayDate]
  );

  // On mount: try geolocation -> else fallback to Accra
  useEffect(() => {
    let mounted = true;
    if (!navigator?.geolocation) {
      // no geolocation
      fetchAllForLocation("Accra");
      setError("Geolocation not supported — showing Accra by default.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (!mounted) return;
        const loc = `${pos.coords.latitude},${pos.coords.longitude}`;
        await fetchAllForLocation(loc);
      },
      (err) => {
        console.warn("[Geolocation] error:", err);
        fetchAllForLocation("Accra");
        setError("Unable to access location — showing Accra by default.");
      },
      { timeout: 10000 }
    );

    return () => {
      mounted = false;
    };
  }, [fetchAllForLocation]);

  // Search handler (SearchBar should call onSearch with a query string)
  async function handleSearch(query) {
    if (!query) return;
    try {
      setLoading(true);
      setError(null);
      // If a search endpoint exists, try to resolve a search result to a canonical location
      const searchResult = await fetchSearchData(query).catch(() => null);
      const resolved = searchResult && searchResult[0] ? searchResult[0].name : query;
      await fetchAllForLocation(resolved);
    } catch (err) {
      console.error("[Search] error:", err);
      setError("Search failed. Try a different city or coordinates.");
    } finally {
      setLoading(false);
    }
  }

  // Derived values
  const hourly = forecast?.forecastday?.[0]?.hour || [];
  const daily = forecast?.forecastday || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-sky-900 text-sky-100 py-10 px-4">
      <div className="max-w-6xl mx-auto p-6 bg-white/6 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="text-sky-300 text-sm uppercase tracking-wider">Weather Details</div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-sky-100 drop-shadow-[0_0_14px_rgba(56,189,248,0.12)]">
              {weather?.location?.name ?? "Loading location..."}
            </h1>
            <div className="text-indigo-300 mt-1">{weather?.location?.localtime ?? ""}</div>
          </div>

          <div className="w-full md:w-96">
            <SearchBar onSearch={handleSearch} placeholder="Search city or place (e.g. Accra)" />
          </div>
        </header>

        {/* Loading / Error */}
        {loading && (
          <div className="text-center py-6 text-sky-300">
            <Spinner />
            <div className="mt-3">Loading latest weather…</div>
          </div>
        )}

        {error && !loading && (
          <div className="bg-red-900/30 border border-red-700/30 text-red-200 rounded-2xl p-3 text-center">
            {error}
          </div>
        )}

        {/* Current & Quick Metrics */}
        {weather && !loading && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white/8 border border-white/8 rounded-2xl p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sky-300 text-sm font-semibold">
                    {weather.location?.region ? `${weather.location.region}, ` : ""}{weather.location?.country ?? ""}
                  </div>
                  <div className="text-6xl md:text-7xl font-extrabold text-white drop-shadow-[0_0_14px_rgba(56,189,248,0.12)]">
                    {Math.round(weather.current?.temp_c ?? 0)}°C
                  </div>
                  <div className="text-sky-200 mt-1">{weather.current?.condition?.text ?? ""}</div>
                </div>

                <div className="flex flex-col items-center">
                  <img
                    src={weather.current?.condition?.icon?.startsWith("//") ? `https:${weather.current.condition.icon}` : weather.current?.condition?.icon}
                    alt={weather.current?.condition?.text ?? "icon"}
                    className="w-28 h-28 drop-shadow-[0_0_12px_rgba(56,189,248,0.18)]"
                  />
                  <div className="text-sky-300 mt-2 text-sm">Feels like <span className="text-white font-semibold">{Math.round(weather.current?.feelslike_c ?? 0)}°C</span></div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 bg-white/6 border border-white/6 rounded-2xl text-center">
                  <div className="text-sky-300 text-sm">Humidity</div>
                  <div className="text-white font-semibold">{weather.current?.humidity ?? "-" }%</div>
                </div>
                <div className="p-3 bg-white/6 border border-white/6 rounded-2xl text-center">
                  <div className="text-sky-300 text-sm">Wind</div>
                  <div className="text-white font-semibold">{weather.current?.wind_kph ?? "-"} km/h</div>
                </div>
                <div className="p-3 bg-white/6 border border-white/6 rounded-2xl text-center">
                  <div className="text-sky-300 text-sm">Pressure</div>
                  <div className="text-white font-semibold">{weather.current?.pressure_mb ?? "-"} mb</div>
                </div>
                <div className="p-3 bg-white/6 border border-white/6 rounded-2xl text-center">
                  <div className="text-sky-300 text-sm">Visibility</div>
                  <div className="text-white font-semibold">{weather.current?.vis_km ?? "-"} km</div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between text-sm text-indigo-300">
                <div>Updated: {weather.current?.last_updated ?? weather.location?.localtime ?? "-"}</div>
                <div>Source: WeatherAPI</div>
              </div>
            </div>

            {/* Right column: Astronomy + UV + Gust */}
            <aside className="bg-white/8 border border-white/8 rounded-2xl p-5 space-y-4">
              <div>
                <div className="text-sky-300 text-sm uppercase tracking-wider">Astronomy</div>
                <div className="mt-2 text-white font-semibold">Sunrise: {astronomy?.astronomy?.astro?.sunrise ?? astronomy?.astro?.sunrise ?? "-"}</div>
                <div className="text-white font-semibold">Sunset: {astronomy?.astronomy?.astro?.sunset ?? astronomy?.astro?.sunset ?? "-"}</div>
              </div>

              <div>
                <div className="text-sky-300 text-sm uppercase tracking-wider">Other</div>
                <div className="mt-2 text-white font-semibold">UV Index: {weather.current?.uv ?? "-"}</div>
                <div className="text-white font-semibold">Gust: {weather.current?.gust_kph ?? "-"} km/h</div>
              </div>
            </aside>
          </section>
        )}

{forecast && (
  <section>
    <h2 className="text-sky-300 text-lg font-semibold uppercase tracking-wider border-b border-sky-500/30 pb-2 mb-4">
      Next 7 Hours
    </h2>
    <HourlyForecast forecast={forecast} hoursToShow={7} />
  </section>
)}

{forecast && (
  <section>
    <h2 className="text-sky-300 text-lg font-semibold uppercase tracking-wider border-b border-sky-500/30 pb-2 mb-4">
      7-Day Forecast
    </h2>
    <DailyForecast forecast={forecast.forecastday} />
  </section>
)}


        {/* Air quality */}
        {aqi && (
          <section>
            <h2 className="text-sky-300 text-lg font-semibold uppercase tracking-wider border-b border-sky-500/20 pb-2 mb-4">
              Air Quality
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Object.entries(aqi).map(([k, v]) => (
                <div key={k} className="p-3 bg-white/6 border border-white/6 rounded-2xl text-center">
                  <div className="text-sky-300 text-sm">{k}</div>
                  <div className="text-white font-semibold">{Math.round(v)}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Alerts */}
        {alerts && alerts.length > 0 && (
          <section>
            <h2 className="text-red-400 text-lg font-semibold uppercase tracking-wider border-b border-red-600/20 pb-2 mb-4">
              Alerts
            </h2>
            <div className="space-y-3">
              {alerts.map((al, i) => (
                <div key={i} className="p-4 bg-red-900/30 border border-red-700 rounded-2xl text-red-100">
                  <div className="font-semibold">{al.title || al.headline || al.event}</div>
                  <div className="text-sm mt-1">{al.desc || al.description || al.message}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="text-center text-sm text-indigo-300 mt-4">
          <div>Last updated: {weather?.current?.last_updated || weather?.location?.localtime || "-"}</div>
          <div className="mt-1">Data: WeatherAPI</div>
        </footer>
      </div>
    </div>
  );
}
