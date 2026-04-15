import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { db } from "../firebase";
import { collection, onSnapshot } from "firebase/firestore";

const BusIcon = L.icon({
  iconUrl:
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNSIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDI1IDQwIj4KICAKICAGPHBHDGGGZMLSBD0iIzMwODhkOCIgZD0iTSAxMiAwIEMgNS41IDAgMCA1LjUgMCAxMiBDIDAgMjAgMTIgNDAgMTIgNDAgQyAxMiA0MCAyNCAyMCAyNCA1MDogQyAyNCA1LjUgMTguNSAwIDEyIDAiIC8+Cjwvc3ZnPg==",
  iconSize: [30, 40],
  iconAnchor: [15, 40],
  popupAnchor: [0, -35],
});

export default function MapPage() {
  const [buses, setBuses] = useState([]);

  useEffect(() => {
    const q = collection(db, "buses");
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setBuses(data);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        Live Bus Tracking
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Map */}
        <div
          className="lg:col-span-3 bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden"
          style={{ height: "600px" }}
        >
          <MapContainer
            center={[12.9716, 77.5946]}
            zoom={13}
            style={{ width: "100%", height: "100%" }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            {buses.map(
              (bus) =>
                bus.latitude &&
                bus.longitude && (
                  <Marker
                    key={bus.id}
                    position={[bus.latitude, bus.longitude]}
                    icon={BusIcon}
                  >
                    <Popup>
                      <div className="space-y-1 text-sm">
                        <p className="font-bold">{bus.busNumber || bus.id}</p>
                        <p>Route: {bus.routeId || "N/A"}</p>
                        <p>Speed: {bus.speed?.toFixed(1) || 0} km/h</p>
                        <p>Status: {bus.status}</p>
                      </div>
                    </Popup>
                  </Marker>
                ),
            )}
          </MapContainer>
        </div>

        {/* Bus List Sidebar */}
        <div
          className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-y-auto"
          style={{ maxHeight: "600px" }}
        >
          <h2 className="font-semibold mb-4">Active Buses ({buses.length})</h2>
          <div className="space-y-2">
            {buses.map((bus) => (
              <div
                key={bus.id}
                className="p-3 bg-gray-50 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600 text-sm"
              >
                <p className="font-semibold text-gray-900 dark:text-white">
                  {bus.busNumber || bus.id}
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  {bus.status === "active" ? "🟢" : "🔴"} {bus.status}
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  Speed: {bus.speed?.toFixed(1) || 0} km/h
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
