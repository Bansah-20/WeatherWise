import React from "react";

export default function HourlyForecast({ forecast, hoursToShow = 7 }) {
  if (!forecast?.forecastday?.length) return null;

  const hours = forecast.forecastday[0].hour.slice(0, hoursToShow);

  return (
    <div className="bg-white shadow-md rounded-2xl p-4">
      <h2 className="text-xl font-semibold mb-3">Next {hoursToShow} Hours</h2>
      <div className="flex gap-4 overflow-x-auto scrollbar-thin">
        {hours.map((h, i) => (
          <div
            key={i}
            className="flex flex-col items-center p-2 bg-blue-50 rounded-xl min-w-[80px]"
          >
            <span className="text-sm text-gray-600">{h.time.split(" ")[1]}</span>
            <img
              src={`https:${h.condition.icon}`}
              alt={h.condition.text}
              className="w-10 h-10"
            />
            <span className="font-semibold">{h.temp_c}°C</span>
          </div>
        ))}
      </div>
    </div>
  );
}
