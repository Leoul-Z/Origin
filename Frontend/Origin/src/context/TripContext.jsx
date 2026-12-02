import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "origin_trip_selection";
const TripContext = createContext(null);

function loadInitialTrip() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { flight: null, stay: null };
  } catch {
    return { flight: null, stay: null };
  }
}

export function TripProvider({ children }) {
  const [trip, setTrip] = useState(loadInitialTrip);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(trip));
    } catch {
      // Ignore storage quota errors
    }
  }, [trip]);

  const selectFlight = (flight) => setTrip((prev) => ({ ...prev, flight }));
  const selectStay = (stay) => setTrip((prev) => ({ ...prev, stay }));
  const clearFlight = () => setTrip((prev) => ({ ...prev, flight: null }));
  const clearStay = () => setTrip((prev) => ({ ...prev, stay: null }));
  const clearTrip = () => setTrip({ flight: null, stay: null });

  const itemCount = (trip.flight ? 1 : 0) + (trip.stay ? 1 : 0);
  const totalAmount =
    (trip.flight?.totalAmount ?? 0) + (trip.stay?.priceTotal ?? 0);

  return (
    <TripContext.Provider
      value={{
        flight: trip.flight,
        stay: trip.stay,
        itemCount,
        totalAmount,
        selectFlight,
        selectStay,
        clearFlight,
        clearStay,
        clearTrip,
      }}
    >
      {children}
    </TripContext.Provider>
  );
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) {
    throw new Error("useTrip must be used inside TripProvider");
  }
  return ctx;
}
