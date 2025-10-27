// src/components/HourlyForecast.jsx
import React from "react";

export default function HourlyForecast({ forecast, hoursToShow = 7 }) {
  if (!forecast?.forecastday?.[0]?.hour?.length) {
    return (
      <div className="text-center text-indigo-300 py-4">
        No hourly forecast available
      </div>
    );
  }

  const allHours = forecast.forecastday[0].hour;

  // ✅ Filter next hours from current time
  const now = new Date().getHours();
  const nextHours = allHours.filter((h) => {
    const hourTime = new Date(h.time).getHours();
    return hourTime >= now;
  }).slice(0, hoursToShow);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4">
      {nextHours.map((hour, index) => (
        <div
          key={index}
          className="bg-white/10 border border-white/10 rounded-2xl p-4 text-center backdrop-blur-sm hover:bg-white/20 transition"
        >
          <div className="text-sky-300 text-sm">
            {new Date(hour.time).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
          <img
            src={hour.condition?.icon}
            alt={hour.condition?.text}
            className="w-10 h-10 mx-auto my-2"
          />
          <div className="text-white font-semibold">
            {Math.round(hour.temp_c)}°C
          </div>
          <div className="text-indigo-300 text-xs">{hour.condition?.text}</div>
        </div>
      ))}
    </div>
  );
}
