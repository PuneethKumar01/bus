import React from "react";

export default function RouteFilter({ routes, selectedRoute, onRouteChange }) {
  return (
    <select
      value={selectedRoute}
      onChange={(e) => onRouteChange(e.target.value)}
      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="all">All Routes</option>
      {routes.map((route) => (
        <option key={route.id} value={route.id}>
          {route.routeName || route.id}
        </option>
      ))}
    </select>
  );
}
