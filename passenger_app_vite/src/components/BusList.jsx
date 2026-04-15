import React from "react";

export default function BusList({ buses }) {
  if (buses.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">No buses available</div>
    );
  }

  return (
    <div className="space-y-3">
      {buses.map((bus) => (
        <div
          key={bus.id}
          className="p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition cursor-pointer bg-gray-50 dark:bg-gray-700"
        >
          <div className="flex items-start justify-between mb-2">
            <div>
              <p className="font-semibold text-sm">{bus.busNumber || bus.id}</p>
              {bus.routeId && (
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Route: {bus.routeId}
                </p>
              )}
            </div>
            <span
              className={`text-xs px-2 py-1 rounded ${
                bus.status === "active"
                  ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                  : "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
              }`}
            >
              {bus.status || "Unknown"}
            </span>
          </div>

          <div className="space-y-1 text-xs">
            {bus.speed !== undefined && (
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Speed:</strong> {bus.speed.toFixed(1)} km/h
              </p>
            )}
            {bus.latitude && bus.longitude && (
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Location:</strong> {bus.latitude.toFixed(4)},{" "}
                {bus.longitude.toFixed(4)}
              </p>
            )}
            {bus.updatedAt && (
              <p className="text-gray-500 dark:text-gray-400">
                <strong>Updated:</strong>{" "}
                {new Date(
                  bus.updatedAt.toDate?.() || bus.updatedAt,
                ).toLocaleTimeString()}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
