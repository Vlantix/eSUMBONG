"use client";

import { useEffect, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Button } from "@/components/ui/button";

export type SignupLocation = {
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  source: "device" | "map";
};

type SignupLocationPickerProps = {
  value: SignupLocation | null;
  onChange: (location: SignupLocation) => void;
};

const PHILIPPINES_CENTER: [number, number] = [12.8797, 121.774];

function MapSelection({ onSelect }: { onSelect: SignupLocationPickerProps["onChange"] }) {
  useMapEvents({
    click(event) {
      onSelect({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
        accuracyMeters: null,
        source: "map",
      });
    },
  });
  return null;
}

function RecenterOnDeviceLocation({ location }: { location: SignupLocation | null }) {
  const map = useMap();
  useEffect(() => {
    if (location?.source === "device") {
      map.setView([location.latitude, location.longitude], 16);
    }
  }, [location, map]);
  return null;
}

export function SignupLocationPicker({ value, onChange }: SignupLocationPickerProps) {
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  function useDeviceLocation() {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("This browser does not support device location. Select a point on the map instead.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracyMeters: position.coords.accuracy,
          source: "device",
        });
        setIsLocating(false);
      },
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? "Location permission was denied. Allow it in your browser or choose a point on the map."
            : error.code === error.TIMEOUT
              ? "Could not get your location in time. Try again or choose a point on the map."
              : "Could not get your location. Choose a point on the map instead.";
        setLocationError(message);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          Choose your location on the map or use your device’s GPS.
        </p>
        <Button type="button" variant="outline" onClick={useDeviceLocation} disabled={isLocating}>
          {isLocating ? "Finding location…" : "Use my current location"}
        </Button>
      </div>

      <div className="h-[340px] overflow-hidden rounded-md border">
        <MapContainer
          center={PHILIPPINES_CENTER}
          zoom={5}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          />
          <MapSelection onSelect={onChange} />
          <RecenterOnDeviceLocation location={value} />
          {value && (
            <CircleMarker
              center={[value.latitude, value.longitude]}
              radius={9}
              pathOptions={{ color: "#2563eb", fillColor: "#3b82f6", fillOpacity: 0.85 }}
            />
          )}
        </MapContainer>
      </div>

      {value ? (
        <p className="text-xs text-muted-foreground" aria-live="polite">
          Selected: {value.latitude.toFixed(6)}, {value.longitude.toFixed(6)}
          {value.accuracyMeters !== null &&
            ` · GPS accuracy about ${Math.round(value.accuracyMeters)} m`}
          {value.source === "map" && " · Map pin"}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Click the map to place a pin. A location is required to create your account.
        </p>
      )}
      {locationError && (
        <p role="alert" className="text-sm text-destructive">
          {locationError}
        </p>
      )}
    </div>
  );
}
