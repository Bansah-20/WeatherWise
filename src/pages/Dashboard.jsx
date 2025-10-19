import React, { useEffect, useState } from 'react'
import Greeting from '../components/Greeting'
import SearchBar from '../components/SearchBar'
import WeatherOverview from '../components/WeatherOverview'
import WeatherDetails from '../components/WeatherDetails'
import HourlyForecast from '../components/HourlyForecast'
import DailyForecast from '../components/DailyForecast'
import { fetchWeatherData, fetchForecastData } from '../services'

export default function Dashboard({ username = 'User' }) {
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [activeView, setActiveView] = useState('hourly') // 'hourly' | 'daily'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Greeting helper
  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }

  // Load weather + forecast for a given location (city or "lat,lon")
  async function loadByLocation(location) {
    try {
      setLoading(true)
      setError('')

      const [currentData, forecastData] = await Promise.all([
        fetchWeatherData(location),
        fetchForecastData(location, 7),
      ])

      setWeather(currentData)
      setForecast(forecastData)
    } catch (err) {
      console.error('[Dashboard] Error loading weather:', err)
      setError('Failed to load weather data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Attempt geolocation on mount
  useEffect(() => {
    if (!navigator?.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }

    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        const loc = `${latitude},${longitude}`
        await loadByLocation(loc)
      },
      (err) => {
        console.warn('[Geolocation] Error:', err)
        setError('Unable to access location. Please use the search bar to find weather data.')
        setLoading(false)
      },
      { enableHighAccuracy: false, timeout: 10000 }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSearch = async (query) => {
    if (!query) return
    await loadByLocation(query)
  }

  // Prepare hourly and daily slices safely
  const hourlyData = forecast?.forecastday?.[0]?.hour?.slice(0, 7) || []
  const dailyData = forecast?.forecastday?.slice(0, 7) || []

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-sky-900 text-sky-200">
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">{getGreeting()}, <span className="text-indigo-100">{username}</span></h1>
              <p className="text-sm text-indigo-300 mt-1">Your ultra-futuristic weather overview.</p>
            </div>

            <div className="w-full sm:w-80">
              <SearchBar onSearch={handleSearch} />
            </div>
          </div>

          {loading && (
            <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-sky-400 animate-pulse" />
              <div className="text-sm text-sky-200">Loading weather data...</div>
            </div>
          )}

          {error && (
            <div className="mt-6 p-4 rounded-xl bg-red-900/30 border border-red-700 text-red-100">
              {error}
            </div>
          )}

          {weather && forecast && (
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <div className="p-6 bg-white/6 backdrop-blur-xl border border-white/10 rounded-2xl shadow-lg transition-all duration-300 hover:scale-[1.01]">
                    <WeatherOverview data={weather} />
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="p-4 bg-white/6 backdrop-blur-xl border border-white/10 rounded-2xl shadow-inner">
                    <WeatherDetails data={weather} />
                  </div>

                  <div className="p-4 bg-white/6 backdrop-blur-xl border border-white/10 rounded-2xl text-sm">
                      <div className="text-indigo-300">Location</div>
                      <div className="text-indigo-200 font-semibold text-lg drop-shadow-[0_0_8px_rgba(99,102,241,0.6)]">{weather.location?.name}, {weather.location?.country}</div>
                      <div className="text-indigo-300 text-xs mt-1">Local time: {weather.location?.localtime}</div>

                      {/* Prominent temperature for contrast */}
                      <div className="mt-4 p-3 rounded-xl bg-gradient-to-br from-sky-800/30 to-indigo-800/20 border border-white/5">
                        <div className="text-sm text-indigo-300">Current</div>
                        <div className="text-4xl font-bold text-sky-300 drop-shadow-[0_0_12px_rgba(56,189,248,0.7)]">{Math.round(weather.current?.temp_c ?? 0)}°</div>
                        <div className="text-xs text-indigo-300 mt-1">Feels like {Math.round(weather.current?.feelslike_c ?? 0)}°</div>
                      </div>
                  </div>
                </div>
              </div>

              {/* Forecast toggle */}
              <div className="flex gap-4 justify-center my-6">
                <button
                  onClick={() => setActiveView('hourly')}
                  className={`px-4 py-2 rounded-full ${activeView === 'hourly' ? 'bg-sky-500 text-white' : 'bg-sky-800/40 text-sky-300 hover:bg-sky-600/40 transition-all'}`}
                >
                  7-Hour Forecast
                </button>
                <button
                  onClick={() => setActiveView('daily')}
                  className={`px-4 py-2 rounded-full ${activeView === 'daily' ? 'bg-sky-500 text-white' : 'bg-sky-800/40 text-sky-300 hover:bg-sky-600/40 transition-all'}`}
                >
                  7-Day Forecast
                </button>
              </div>

              {/* Hourly view */}
              {activeView === 'hourly' && (
                <div className="p-4 bg-white/6 backdrop-blur-2xl border border-white/10 rounded-2xl hover:shadow-[0_0_12px_rgba(56,189,248,0.7)] transition-all">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">7-Hour Forecast</h3>
                    <div className="text-sm text-indigo-300">Next hours — swipe</div>
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <div className="flex space-x-4 pb-2">
                      <HourlyForecast forecast={forecast} hoursToShow={7} />
                    </div>
                  </div>
                </div>
              )}

              {/* Daily view */}
              {activeView === 'daily' && (
                <div className="p-4 bg-white/6 backdrop-blur-2xl border border-white/10 rounded-2xl hover:shadow-[0_0_12px_rgba(56,189,248,0.7)] transition-all">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">7-Day Forecast</h3>
                    <div className="text-sm text-indigo-300">Weekly outlook</div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4">
                    <DailyForecast forecast={dailyData} />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
