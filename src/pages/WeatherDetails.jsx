import React, { useEffect, useState, useCallback } from 'react'
import { fetchWeatherData, fetchForecastData, fetchAstronomyData, fetchSearchData } from '../services/Auth-Api'
import SearchBar from '../components/SearchBar'
import HourlyForecast from '../components/HourlyForecast'
import DailyForecast from '../components/DailyForecast'

// Small inline spinner
function Spinner() {
  return (
    <div className="flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-4 border-t-transparent border-sky-400 animate-spin" />
    </div>
  )
}

// Simple sparkline for hourly temps
function Sparkline({ values = [], color = '#38bdf8' }) {
  if (!values || values.length === 0) return null
  const w = 220
  const h = 48
  const max = Math.max(...values)
  const min = Math.min(...values)
  const range = Math.max(1, max - min)
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w
      const y = h - ((v - min) / range) * h
      return `${x},${y}`
    })
    .join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function WeatherDetailsPage() {
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [astronomy, setAstronomy] = useState(null)
  const [aqi, setAqi] = useState(null)
  const [alerts, setAlerts] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')

  const todayDate = new Date().toISOString().slice(0, 10)

  const fetchAllForLocation = useCallback(
    async (location) => {
      try {
        setLoading(true)
        setError(null)

        // Parallel fetches
        const [w, f, a] = await Promise.all([
          fetchWeatherData(location),
          fetchForecastData(location, 7),
          fetchAstronomyData(location, todayDate).catch(() => null),
        ])

        setWeather(w)
        setForecast(f)
        setAstronomy(a)

        // Air quality/alerts — look for common fields used by WeatherAPI-like providers
        const maybeAqi = w?.current?.air_quality || w?.current?.air_quality || null
        setAqi(maybeAqi)
        const maybeAlerts = f?.alerts || w?.alerts || null
        setAlerts(maybeAlerts)
      } catch (err) {
        console.error('[WeatherDetailsPage] fetch error', err)
        setError('Failed to load weather data. Please try again or search for a city.')
      } finally {
        setLoading(false)
      }
    },
    [todayDate]
  )

  // On mount attempt geolocation
  useEffect(() => {
    let mounted = true
    if (!navigator?.geolocation) {
      setError('Geolocation not supported — showing Accra as fallback.')
      fetchAllForLocation('Accra')
      return
    }

    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (!mounted) return
        const { latitude, longitude } = pos.coords
        const loc = `${latitude},${longitude}`
        await fetchAllForLocation(loc)
      },
      (err) => {
        console.warn('[Geolocation] error', err)
        // fallback to Accra
        setError('Unable to access location — showing Accra as fallback.')
        fetchAllForLocation('Accra')
      },
      { timeout: 10000 }
    )

    return () => {
      mounted = false
    }
  }, [fetchAllForLocation])

  async function handleSearch(q) {
    if (!q) return
    setQuery(q)
    // try search endpoint to get matching location if available
    try {
      setLoading(true)
      setError(null)
      // some APIs provide search; try to resolve to a location string
      const searchResult = await fetchSearchData(q).catch(() => null)
      const locationQuery = searchResult && searchResult[0] ? `${searchResult[0].name}` : q
      await fetchAllForLocation(locationQuery)
    } catch (err) {
      console.error('[Search] error', err)
      setError('Search failed. Try a different city name.')
    } finally {
      setLoading(false)
    }
  }

  // Derived values
  const hourly = forecast?.forecastday?.[0]?.hour || []
  const hourlyTemps = hourly.slice(0, 24).map((h) => h.temp_c)
  const daily = forecast?.forecastday || []

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-sky-900 text-sky-100 py-10 px-4">
      <div className="max-w-6xl mx-auto p-6 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-sky-300 text-sm uppercase tracking-wider">Weather Details</div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-sky-200">{weather?.location?.name ?? 'Unknown location'}</h1>
            <div className="text-indigo-300 mt-1">{weather?.location?.localtime}</div>
          </div>

          <div className="w-full sm:w-96">
            <SearchBar onSearch={handleSearch} />
          </div>
        </header>

        {/* Loading / Error */}
        {loading && (
          <div className="text-center text-sky-300 py-6 animate-pulse">
            <Spinner />
            <div className="mt-3">Loading weather data...</div>
          </div>
        )}

        {error && (
          <div className="text-center text-red-400 py-4 drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]">
            {error}
          </div>
        )}

        {/* Current Weather + Quick metrics */}
        {weather && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white/10 border border-white/10 rounded-2xl p-6 text-center">
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <div className="text-indigo-300">{weather.location?.region ?? ''} · {weather.location?.country}</div>
                  <div className="text-6xl font-extrabold text-sky-200 drop-shadow-[0_0_12px_rgba(56,189,248,0.8)]">{Math.round(weather.current?.temp_c ?? 0)}°</div>
                  <div className="text-indigo-200 mt-1">{weather.current?.condition?.text}</div>
                </div>

                <div className="flex items-center gap-6">
                  <img src={weather.current?.condition?.icon} alt={weather.current?.condition?.text} className="w-20 h-20 mx-auto filter drop-shadow-[0_0_10px_rgba(56,189,248,0.6)]" />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-white/10 border border-white/10 rounded-2xl"> 
                  <div className="text-sm text-sky-300">Feels like</div>
                  <div className="text-white font-semibold">{Math.round(weather.current?.feelslike_c ?? 0)}°C</div>
                </div>
                <div className="p-4 bg-white/10 border border-white/10 rounded-2xl"> 
                  <div className="text-sm text-sky-300">Humidity</div>
                  <div className="text-white font-semibold">{weather.current?.humidity ?? '-'}%</div>
                </div>
                <div className="p-4 bg-white/10 border border-white/10 rounded-2xl"> 
                  <div className="text-sm text-sky-300">Wind</div>
                  <div className="text-white font-semibold">{weather.current?.wind_kph ?? '-'} km/h</div>
                </div>
                <div className="p-4 bg-white/10 border border-white/10 rounded-2xl"> 
                  <div className="text-sm text-sky-300">Pressure</div>
                  <div className="text-white font-semibold">{weather.current?.pressure_mb ?? '-'} mb</div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-indigo-300">Updated: {weather.location?.localtime}</div>
                <div className="text-sm text-indigo-300">Source: WeatherAPI</div>
              </div>
            </div>

            {/* Right column: astronomy, UV, gust, visibility */}
            <aside className="bg-white/10 border border-white/10 rounded-2xl p-4 space-y-4">
              <div>
                <div className="text-sm text-sky-300 uppercase tracking-wider">Astronomy</div>
                <div className="mt-2 text-white font-semibold">Sunrise: {astronomy?.astronomy?.astro?.sunrise ?? astronomy?.astro?.sunrise ?? '-'}</div>
                <div className="text-white font-semibold">Sunset: {astronomy?.astronomy?.astro?.sunset ?? astronomy?.astro?.sunset ?? '-'}</div>
              </div>

              <div>
                <div className="text-sm text-sky-300 uppercase tracking-wider">UV & Visibility</div>
                <div className="mt-2 text-white font-semibold">UV: {weather.current?.uv ?? '-'}</div>
                <div className="text-white font-semibold">Visibility: {weather.current?.vis_km ?? '-'} km</div>
              </div>

              <div>
                <div className="text-sm text-sky-300 uppercase tracking-wider">Gust</div>
                <div className="mt-2 text-white font-semibold">{weather.current?.gust_kph ?? '-'} km/h</div>
              </div>
            </aside>
          </section>
        )}

        {/* Hourly forecast (component) */}
        {forecast && (
          <section>
            <h2 className="text-sky-300 text-lg font-semibold uppercase tracking-wider border-b border-sky-500/30 pb-2 mb-4">Hourly Forecast (24h)</h2>
            <HourlyForecast forecast={forecast} hoursToShow={24} />
          </section>
        )}

        {/* 7-day forecast (component) */}
        {forecast && (
          <section>
            <h2 className="text-sky-300 text-lg font-semibold uppercase tracking-wider border-b border-sky-500/30 pb-2 mb-4">7-Day Forecast</h2>
            <DailyForecast forecast={daily} />
          </section>
        )}

        {/* Air quality */}
        {aqi && (
          <section>
            <h2 className="text-sky-300 text-lg font-semibold uppercase tracking-wider border-b border-sky-500/30 pb-2 mb-4">Air Quality</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Object.entries(aqi).map(([k, v]) => (
                <div key={k} className="p-4 bg-white/10 border border-white/10 rounded-2xl text-center">
                  <div className="text-sm text-indigo-300">{k}</div>
                  <div className="text-white font-semibold">{Math.round(v)}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Alerts */}
        {alerts && alerts?.length > 0 && (
          <section>
            <h2 className="text-red-400 text-lg font-semibold uppercase tracking-wider border-b border-red-500/20 pb-2 mb-4">Alerts</h2>
            <div className="space-y-4">
              {alerts.map((al, i) => (
                <div key={i} className="p-4 bg-red-900/30 border border-red-700 rounded-2xl text-red-100">
                  <div className="font-semibold">{al?.headline || al?.event || 'Weather Alert'}</div>
                  <div className="text-sm mt-1">{al?.description || al?.desc || ''}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="text-center text-sm text-indigo-300">
          <div>Last updated: {weather?.current?.last_updated || weather?.location?.localtime || '-'}</div>
          <div className="mt-1">Data source: WeatherAPI</div>
        </footer>
      </div>
    </div>
  )
}
