import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

export default function BusesPage() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    busNumber: "",
    routeId: "",
    capacity: "",
    status: "active",
  });

  useEffect(() => {
    const q = collection(db, "buses");
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setBuses(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddBus = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "buses"), {
        ...formData,
        latitude: 12.9716,
        longitude: 77.5946,
        speed: 0,
        status: formData.status,
        updatedAt: new Date(),
      });
      setFormData({
        busNumber: "",
        routeId: "",
        capacity: "",
        status: "active",
      });
      setShowForm(false);
    } catch (error) {
      console.error("Error adding bus:", error);
    }
  };

  const handleDeleteBus = async (id) => {
    if (window.confirm("Are you sure you want to delete this bus?")) {
      try {
        await deleteDoc(doc(db, "buses", id));
      } catch (error) {
        console.error("Error deleting bus:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Manage Buses
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          + Add New Bus
        </button>
      </div>

      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md">
          <form onSubmit={handleAddBus} className="space-y-4">
            <input
              type="text"
              placeholder="Bus Number"
              value={formData.busNumber}
              onChange={(e) =>
                setFormData({ ...formData, busNumber: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              required
            />
            <input
              type="text"
              placeholder="Route ID"
              value={formData.routeId}
              onChange={(e) =>
                setFormData({ ...formData, routeId: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
            />
            <input
              type="number"
              placeholder="Bus Capacity"
              value={formData.capacity}
              onChange={(e) =>
                setFormData({ ...formData, capacity: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
            />
            <button
              type="submit"
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              Add Bus
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {buses.map((bus) => (
            <div
              key={bus.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {bus.busNumber || bus.id}
                </h3>
                <button
                  onClick={() => handleDeleteBus(bus.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  ✕
                </button>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Route:</strong> {bus.routeId || "N/A"}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Status:</strong> {bus.status}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Speed:</strong> {bus.speed || 0} km/h
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
