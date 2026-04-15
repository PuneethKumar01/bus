import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

export default function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    routeName: "",
    startPoint: "",
    endPoint: "",
    totalDistance: "",
  });

  useEffect(() => {
    const q = collection(db, "routes");
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRoutes(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddRoute = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "routes"), {
        ...formData,
        totalDistance: parseFloat(formData.totalDistance),
        createdAt: new Date(),
      });
      setFormData({
        routeName: "",
        startPoint: "",
        endPoint: "",
        totalDistance: "",
      });
      setShowForm(false);
    } catch (error) {
      console.error("Error adding route:", error);
    }
  };

  const handleDeleteRoute = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await deleteDoc(doc(db, "routes", id));
      } catch (error) {
        console.error("Error deleting route:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Manage Routes
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          + Add Route
        </button>
      </div>

      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md">
          <form onSubmit={handleAddRoute} className="space-y-4">
            <input
              type="text"
              placeholder="Route Name"
              value={formData.routeName}
              onChange={(e) =>
                setFormData({ ...formData, routeName: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              required
            />
            <input
              type="text"
              placeholder="Start Point"
              value={formData.startPoint}
              onChange={(e) =>
                setFormData({ ...formData, startPoint: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              required
            />
            <input
              type="text"
              placeholder="End Point"
              value={formData.endPoint}
              onChange={(e) =>
                setFormData({ ...formData, endPoint: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              required
            />
            <input
              type="number"
              placeholder="Total Distance (km)"
              value={formData.totalDistance}
              onChange={(e) =>
                setFormData({ ...formData, totalDistance: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              required
            />
            <button
              type="submit"
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Add Route
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {routes.map((route) => (
            <div
              key={route.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold">
                  {route.routeName || route.id}
                </h3>
                <button
                  onClick={() => handleDeleteRoute(route.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  ✕
                </button>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>From:</strong> {route.startPoint}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>To:</strong> {route.endPoint}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Distance:</strong> {route.totalDistance} km
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
