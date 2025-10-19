import React from 'react'

export default function WeatherOverview({ data }) {
  if (!data) return null

  const { location, current } = data
  const condition = current.condition?.text || ''
  const icon = current.condition?.icon || ''
  const temp = Math.round(current.temp_c)

  return (
    <div className="p-6 rounded-lg bg-gradient-to-br from-white/60 to-blue-50 shadow-md transition-all">
      <div className="flex items-center gap-4">
        <div>
          <img src={icon} alt={condition} className="w-20 h-20" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold">{location.name}</h2>
          <p className="text-sm text-gray-600">{condition}</p>
        </div>
      </div>

      <div className="mt-6">
        <span className="text-6xl font-bold">{temp}°</span>
        <span className="text-lg text-gray-600">C</span>
      </div>
    </div>
  )
}
