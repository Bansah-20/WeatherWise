import React from "react";

export default function DailyForecast({ forecast }) {
  if (!forecast?.length) return null;

  return (
    <div className="bg-white shadow-md rounded-2xl p-4">
      <h2 className="text-xl font-semibold mb-3">7-Day Forecast</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {forecast.map((day, i) => (
          <div
            key={i}
            className="flex flex-col items-center p-3 bg-blue-50 rounded-xl"
          >
            <span className="font-medium">
              {new Date(day.date).toLocaleDateString("en-US", {
                weekday: "short",
              })}
            </span>
            <img
              src={`https:${day.day.condition.icon}`}
              alt={day.day.condition.text}
              className="w-12 h-12"
            />
            <span className="text-sm text-gray-700">{day.day.condition.text}</span>
            <span className="font-semibold">{day.day.avgtemp_c}°C</span>
          </div>
        ))}
      </div>
    </div>
  );
}
