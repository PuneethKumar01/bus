import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { db } from "./firebase";
import { collection, query, onSnapshot } from "firebase/firestore";
import MapControls from "./components/MapControls";
import BusList from "./components/BusList";
import RouteFilter from "./components/RouteFilter";
import "./App.css";

const BusIcon = L.icon({
  iconUrl:
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNSIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDI1IDQwIj4KICAKICAGPHBHDGGGZMLSBD0iIzMwODhkOCIgZD0iTSAxMiAwIEMgNS41IDAgMCA1LjUgMCAxMiBDIDAgMjAgMTIgNDAgMTIgNDAgQyAxMiA0MCAyNCAyMCAyNCA1MDogQyAyNCA1LjUgMTguNSAwIDEyIDAiIC8+Cjwvc3ZnPg==",
  iconSize: [30, 40],
  iconAnchor: [15, 40],
  popupAnchor: [0, -35],
});

function App() {
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Fetch buses in real-time
    const q = query(collection(db, "buses"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const busesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBuses(busesData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching buses:", error);
        setError("Failed to fetch bus data");
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Fetch routes
    const q = query(collection(db, "routes"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const routesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setRoutes(routesData);
      },
      (error) => {
        console.error("Error fetching routes:", error);
      },
    );

    return () => unsubscribe();
  }, []);

  const filteredBuses =
    selectedRoute === "all"
      ? buses
      : buses.filter((bus) => bus.routeId === selectedRoute);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <div className={isDarkMode ? "dark bg-gray-900 text-white" : "bg-white"}>
      <div className="flex h-screen">
        {/* Sidebar */}
        <aside className="w-80 border-r border-gray-200 dark:border-gray-700 overflow-y-auto bg-white dark:bg-gray-800">
          <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-xl font-bold text-blue-600">Bus Tracking</h1>
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              {isDarkMode ? "☀️" : "🌙"}
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Route Filter */}
            <div>
              <h2 className="text-lg font-semibold mb-3">Filter by Route</h2>
              <RouteFilter
                routes={routes}
                selectedRoute={selectedRoute}
                onRouteChange={setSelectedRoute}
              />
            </div>

            {/* Bus List */}
            <div>
              <h2 className="text-lg font-semibold mb-3">Active Buses</h2>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : error ? (
                <div className="bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 p-4 rounded">
                  {error}
                </div>
              ) : (
                <BusList buses={filteredBuses} />
              )}
            </div>

            {/* Stats */}
            <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Total Active Buses: <strong>{filteredBuses.length}</strong>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                Last Updated: <strong>{new Date().toLocaleTimeString()}</strong>
              </p>
            </div>
          </div>
        </aside>

        {/* Map */}
        <main className="flex-1 flex flex-col">
          <div className="flex-1">
            <MapContainer
              center={[12.9716, 77.5946]}
              zoom={13}
              className="w-full h-full"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <MapControls />
              {filteredBuses.map(
                (bus) =>
                  bus.latitude &&
                  bus.longitude && (
                    <Marker
                      key={bus.id}
                      position={[bus.latitude, bus.longitude]}
                      icon={BusIcon}
                    >
                      <Popup>
                        <div className="space-y-2">
                          <p className="font-bold">{bus.busNumber || bus.id}</p>
                          {bus.routeId && (
                            <p className="text-sm">Route: {bus.routeId}</p>
                          )}
                          <p className="text-sm">
                            Speed: {bus.speed ? bus.speed.toFixed(1) : "N/A"}{" "}
                            km/h
                          </p>
                          <p className="text-sm">
                            Status: {bus.status || "Unknown"}
                          </p>
                          {bus.updatedAt && (
                            <p className="text-xs text-gray-500">
                              Updated:{" "}
                              {new Date(
                                bus.updatedAt.toDate?.() || bus.updatedAt,
                              ).toLocaleTimeString()}
                            </p>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  ),
              )}
            </MapContainer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
