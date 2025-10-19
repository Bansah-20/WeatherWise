import React from 'react'

// Single metric card used inside WeatherDetails
function MetricCard({ icon, label, value, hint }) {
  return (
    <div className="flex items-start gap-4 p-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl shadow-md hover:shadow-[0_0_12px_rgba(56,189,248,0.06)] transition-all">
      <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-sky-700/30 to-indigo-800/20 text-sky-200 text-lg drop-shadow-[0_0_8px_rgba(56,189,248,0.12)]">{icon}</div>
      <div className="flex-1">
        <div className="text-sm text-sky-200 font-medium">{label}</div>
        <div className="mt-1 text-white text-lg font-semibold drop-shadow-[0_0_10px_rgba(56,189,248,0.6)]">{value}</div>
        {hint && <div className="text-xs text-indigo-300 mt-1">{hint}</div>}
      </div>
    </div>
  )
}

export default function WeatherDetails({ data }) {
  // If no data is provided render nothing (caller handles loading/errors)
  if (!data || !data.current) return null

  const c = data.current

  // Safely read metrics using optional chaining and defaults
  const feelsLike = `${Math.round(c?.feelslike_c ?? 0)}°C`
  const humidity = `${c?.humidity ?? '-'}%`
  const wind = `${Math.round(c?.wind_kph ?? 0)} km/h`
  const pressure = `${c?.pressure_mb ?? '-'} mb`
  const uv = `${c?.uv ?? '-'} `
  const visibility = `${c?.vis_km ?? '-'} km`
  const cloud = `${c?.cloud ?? '-'}%`
  const precip = `${c?.precip_mm ?? 0} mm`

  return (
    <section aria-label="Weather details" className="text-sky-200">
      <h2 className="text-lg font-semibold text-indigo-100 mb-3">Weather Details</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <MetricCard icon={<span>🌡️</span>} label="Feels like" value={feelsLike} hint={`Temp: ${Math.round(c?.temp_c ?? 0)}°C`} />
        <MetricCard icon={<span>💧</span>} label="Humidity" value={humidity} hint={`Dew point: ${c?.dewpoint_c ?? '-'}°C`} />
        <MetricCard icon={<span>💨</span>} label="Wind" value={wind} hint={`Direction: ${c?.wind_dir ?? '-'}`} />
        <MetricCard icon={<span>🔵</span>} label="Pressure" value={pressure} hint={`Sea level pressure`} />
        <MetricCard icon={<span>🔆</span>} label="UV Index" value={uv} hint={c?.uv >= 0 ? 'Higher value = stronger UV' : ''} />
        <MetricCard icon={<span>👁️</span>} label="Visibility" value={visibility} hint={`Clouds: ${cloud}`} />
        <MetricCard icon={<span>☁️</span>} label="Cloud cover" value={cloud} hint={`Chance of precip: ${precip}`} />
        <MetricCard icon={<span>💧</span>} label="Precipitation" value={precip} hint={`Precip (mm)`} />
      </div>
    </section>
  )
}

