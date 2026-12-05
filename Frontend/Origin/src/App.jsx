import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import {
  GuestOnlyRoute,
  ProtectedRoute,
  RoleRoute,
} from "@/components/ProtectedRoute";
import { AuthProvider } from "@/context/AuthContext";
import { TripProvider } from "@/context/TripContext";
import OriginCheckout from "@/pages/OriginCheckout";
import OriginFlights from "@/pages/OriginFlights";
import OriginHome from "@/pages/OriginHome";
import OriginHotelDetail from "@/pages/OriginHotelDetail";
import OriginHotels from "@/pages/OriginHotels";
import OriginLogin from "@/pages/OriginLogin";
import OriginMyTrips from "@/pages/OriginMyTrips";
import OriginProfile from "@/pages/OriginProfile";
import OriginRegister from "@/pages/OriginRegister";
import OriginStaffPortal from "@/pages/OriginStaffPortal";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <TripProvider>
            <Routes>
              <Route path="/" element={<OriginHome />} />
              <Route path="/hotels" element={<OriginHotels />} />
              <Route path="/hotels/:id" element={<OriginHotelDetail />} />
              <Route path="/flights" element={<OriginFlights />} />

              <Route
                path="/login"
                element={
                  <GuestOnlyRoute>
                    <OriginLogin />
                  </GuestOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <GuestOnlyRoute>
                    <OriginRegister />
                  </GuestOnlyRoute>
                }
              />

              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <OriginCheckout />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trips"
                element={
                  <ProtectedRoute>
                    <OriginMyTrips />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <OriginProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal"
                element={
                  <RoleRoute role="HOTEL_ADMIN">
                    <OriginStaffPortal />
                  </RoleRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </TripProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
