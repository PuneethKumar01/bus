import React from "react";
import { useMap } from "react-leaflet";

export default function MapControls() {
  const map = useMap();

  const handleZoomIn = () => {
    map.zoomIn();
  };

  const handleZoomOut = () => {
    map.zoomOut();
  };

  const handleCenterMap = () => {
    map.setView([12.9716, 77.5946], 13);
  };

  return (
    <div className="leaflet-top leaflet-right">
      <div className="leaflet-control">
        <button
          onClick={handleZoomIn}
          className="p-2 bg-white border border-gray-300 rounded-t cursor-pointer hover:bg-gray-100"
        >
          +
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2 bg-white border border-gray-300 border-t-0 cursor-pointer hover:bg-gray-100"
        >
          −
        </button>
        <button
          onClick={handleCenterMap}
          className="p-2 bg-white border border-gray-300 border-t-0 rounded-b cursor-pointer hover:bg-gray-100"
          title="Center Map"
        >
          ⊙
        </button>
      </div>
    </div>
  );
}
