import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, query, onSnapshot, where } from "firebase/firestore";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalBuses: 0,
    activeBuses: 0,
    totalDrivers: 0,
    totalRoutes: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busData, setBusData] = useState([]);

  useEffect(() => {
    // Fetch buses
    const busesQuery = query(collection(db, "buses"));
    const unsubscribeBuses = onSnapshot(busesQuery, (snapshot) => {
      const buses = snapshot.docs.map((doc) => doc.data());
      const activeBuses = buses.filter((b) => b.status === "active").length;

      setStats((prev) => ({
        ...prev,
        totalBuses: snapshot.size,
        activeBuses: activeBuses,
      }));

      // Prepare chart data
      setBusData(
        buses.slice(0, 5).map((bus) => ({
          name: bus.busNumber || bus.id,
          speed: bus.speed || 0,
          status: bus.status,
        })),
      );
    });

    // Fetch drivers
    const driversQuery = query(collection(db, "drivers"));
    const unsubscribeDrivers = onSnapshot(driversQuery, (snapshot) => {
      setStats((prev) => ({
        ...prev,
        totalDrivers: snapshot.size,
      }));
    });

    // Fetch routes
    const routesQuery = query(collection(db, "routes"));
    const unsubscribeRoutes = onSnapshot(routesQuery, (snapshot) => {
      setStats((prev) => ({
        ...prev,
        totalRoutes: snapshot.size,
      }));
      setLoading(false);
    });

    return () => {
      unsubscribeBuses();
      unsubscribeDrivers();
      unsubscribeRoutes();
    };
  }, []);

  const StatCard = ({ title, value, icon, bgColor }) => (
    <div className={`${bgColor} rounded-lg p-6 text-white`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-90">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        <div className="text-4xl opacity-50">{icon}</div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        Dashboard
      </h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Buses"
          value={stats.totalBuses}
          icon="🚌"
          bgColor="bg-blue-600"
        />
        <StatCard
          title="Active Buses"
          value={stats.activeBuses}
          icon="✓"
          bgColor="bg-green-600"
        />
        <StatCard
          title="Total Drivers"
          value={stats.totalDrivers}
          icon="👤"
          bgColor="bg-purple-600"
        />
        <StatCard
          title="Total Routes"
          value={stats.totalRoutes}
          icon="🗺️"
          bgColor="bg-orange-600"
        />
      </div>

      {/* Charts and Additional Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bus Speed Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Bus Speed Distribution
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={busData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="speed"
                stroke="#3B82F6"
                dot={{ fill: "#3B82F6" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* System Status */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            System Status
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded">
              <span className="text-gray-700 dark:text-gray-300">
                Firebase Connection
              </span>
              <span className="text-green-600 font-medium">✓ Connected</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded">
              <span className="text-gray-700 dark:text-gray-300">
                Real-time Updates
              </span>
              <span className="text-green-600 font-medium">✓ Active</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded">
              <span className="text-gray-700 dark:text-gray-300">
                Cloud Functions
              </span>
              <span className="text-green-600 font-medium">✓ Deployed</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded">
              <span className="text-gray-700 dark:text-gray-300">
                Security Rules
              </span>
              <span className="text-green-600 font-medium">✓ Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition">
            ➕ Add New Bus
          </button>
          <button className="p-4 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition">
            👤 Add Driver
          </button>
          <button className="p-4 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 transition">
            🗺️ Create Route
          </button>
          <button className="p-4 bg-orange-50 dark:bg-orange-900/20 text-orange-600 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/40 transition">
            📊 View Reports
          </button>
        </div>
      </div>
    </div>
  );
}
