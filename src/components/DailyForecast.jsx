import React from "react";

export default function DailyForecast({ forecast = [] }) {
  if (!forecast.length) {
    return (
      <div className="bg-white/10 text-center text-sky-300 py-4 rounded-2xl">
        No daily forecast data available.
      </div>
    );
  }

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-white/10">
      <h2 className="text-xl font-semibold mb-3 text-sky-200">7-Day Forecast</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {forecast.map((day, i) => (
          <div
            key={i}
            className="flex flex-col items-center p-3 bg-sky-900/30 hover:bg-sky-800/40 rounded-xl transition"
          >
            <span className="font-medium text-sky-300">
              {new Date(day.date).toLocaleDateString("en-US", {
                weekday: "short",
              })}
            </span>
            <img
              src={`https:${day.day.condition.icon}`}
              alt={day.day.condition.text}
              className="w-12 h-12"
            />
            <span className="text-sm text-sky-200">{day.day.condition.text}</span>
            <span className="font-semibold text-sky-100">
              {day.day.avgtemp_c}°C
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
