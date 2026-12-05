import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { apiFetch } from "@/api/client";
import { formatShortDate, formatUsd } from "@/lib/format";
import { OriginNavbar } from "@/ui/components/OriginNavbar";
import { Spinner, TripCardSkeleton } from "@/ui/components/Skeletons";
import { StatusBadge } from "@/ui/components/StatusBadge";

export default function OriginMyTrips() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("all");

  const { data, isLoading, error } = useQuery({
    queryKey: ["bookings"],
    queryFn: () => apiFetch("/bookings"),
    retry: false,
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId) =>
      apiFetch(`/bookings/${bookingId}/cancel`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });

  const bookings = data?.bookings ?? [];

  const filtered = useMemo(() => {
    if (activeTab === "all") return bookings;
    if (activeTab === "cancelled") {
      return bookings.filter((b) =>
        ["CANCELLED", "FAILED", "EXPIRED"].includes(b.status),
      );
    }
    if (activeTab === "upcoming") {
      return bookings.filter((b) =>
        ["CONFIRMED", "PENDING"].includes(b.status),
      );
    }
    return bookings;
  }, [bookings, activeTab]);

  return (
    <div className="flex min-h-screen w-full flex-col items-start bg-[#f5f1e8]">
      <OriginNavbar />
      <div className="flex w-full flex-col items-center px-10 py-12 mobile:px-5 mobile:py-8">
        <div className="flex w-full max-w-[960px] flex-col items-start gap-8 mobile:gap-6">
          <div className="flex w-full items-end justify-between gap-4 mobile:flex-col mobile:items-start">
            <div className="flex flex-col items-start gap-2">
              <h1 className="font-['Funnel_Display'] text-[40px] font-[700] leading-[46px] tracking-[-0.02em] text-[#0b3d2e] mobile:text-[30px]">
                My Trips
              </h1>
              <span className="font-['Manrope'] text-[15px] font-[500] text-[#6b675c]">
                Your flights and hotel stays, all in one place.
              </span>
            </div>
            <Link
              to="/"
              className="flex h-10 items-center justify-center rounded-[10px] bg-[#1f7a4d] px-4 font-['Manrope'] text-[14px] font-[700] text-[#ffffff] hover:bg-[#0b3d2e]"
            >
              Plan a new trip
            </Link>
          </div>

          <div className="flex w-full items-center gap-1 overflow-x-auto border-b border-solid border-[#e2dccd]">
            {[
              { id: "all", label: "All trips" },
              { id: "upcoming", label: "Upcoming" },
              { id: "cancelled", label: "Cancelled / Expired" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer border-b-2 px-3 pb-3 font-['Manrope'] text-[14px] ${
                  activeTab === tab.id
                    ? "border-[#1f7a4d] font-[700] text-[#0b3d2e]"
                    : "border-transparent font-[600] text-[#6b675c] hover:text-[#0b3d2e]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {isLoading && (
            <div className="flex w-full flex-col gap-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <TripCardSkeleton key={idx} />
              ))}
            </div>
          )}

          {error && (
            <div className="w-full rounded-[14px] border border-solid border-[#f4b7b0] bg-[#fdecea] px-5 py-4 font-['Manrope'] text-[14px] font-[600] text-[#a8352a]">
              {error.message}
            </div>
          )}

          {!isLoading && !error && filtered.length === 0 && (
            <div className="flex w-full flex-col items-center gap-3 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] px-6 py-12 text-center">
              <span className="font-['Funnel_Display'] text-[22px] font-[700] text-[#0b3d2e]">
                No trips yet
              </span>
              <span className="font-['Manrope'] text-[14px] font-[500] text-[#6b675c]">
                Search for a flight or hotel room to start your first booking.
              </span>
            </div>
          )}

          <div className="flex w-full flex-col items-start gap-4">
            {filtered.map((booking) => (
              <div
                key={booking.id}
                className="flex w-full flex-col items-start gap-5 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] p-6 mobile:p-4"
              >
                <div className="flex w-full items-start justify-between gap-4">
                  <div className="flex flex-col items-start gap-1">
                    <span className="font-['Funnel_Display'] text-[20px] font-[700] text-[#0b3d2e]">
                      Booking {booking.id.slice(-8).toUpperCase()}
                    </span>
                    <span className="font-['Manrope'] text-[13px] font-[500] text-[#6b675c]">
                      Created {formatShortDate(booking.createdAt)}
                    </span>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="flex w-full items-stretch gap-3 mobile:flex-col">
                  {booking.flights?.map((flight) => (
                    <div
                      key={flight.id}
                      className="flex grow flex-col items-start gap-2 rounded-[10px] bg-[#f5f1e8] p-4"
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="font-['Manrope'] text-[12px] font-[800] text-[#1f7a4d]">
                          Flight
                        </span>
                        <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
                          {flight.bookingRef
                            ? `PNR ${flight.bookingRef}`
                            : "PNR pending"}
                        </span>
                      </div>
                      <span className="font-['Funnel_Display'] text-[22px] font-[700] text-[#0b3d2e]">
                        {flight.origin} → {flight.destination}
                      </span>
                      <span className="font-['Manrope'] text-[13px] font-[500] text-[#6b675c]">
                        {formatShortDate(flight.departureDate)}
                        {flight.returnDate
                          ? ` – ${formatShortDate(flight.returnDate)}`
                          : ""}
                      </span>
                    </div>
                  ))}

                  {booking.hotelStays?.map((stay) => (
                    <div
                      key={stay.id}
                      className="flex grow flex-col items-start gap-2 rounded-[10px] bg-[#f5f1e8] p-4"
                    >
                      <span className="font-['Manrope'] text-[12px] font-[800] text-[#1f7a4d]">
                        Hotel
                      </span>
                      <span className="font-['Funnel_Display'] text-[20px] font-[700] text-[#0b3d2e]">
                        {stay.room?.hotel?.name || "Origin Hotel"}
                      </span>
                      <span className="font-['Manrope'] text-[13px] font-[600] text-[#0b3d2e]">
                        Room {stay.room?.roomNumber} · {stay.room?.type}
                      </span>
                      <span className="font-['Manrope'] text-[13px] font-[500] text-[#6b675c]">
                        {formatShortDate(stay.checkIn)} –{" "}
                        {formatShortDate(stay.checkOut)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex w-full items-center justify-between gap-4 border-t border-solid border-[#ede7da] pt-4 mobile:flex-col mobile:items-start">
                  <div className="flex flex-col">
                    <span className="font-['Manrope'] text-[12px] font-[600] text-[#6b675c]">
                      Total
                    </span>
                    <span className="font-['Funnel_Display'] text-[20px] font-[700] text-[#0b3d2e]">
                      {formatUsd(booking.totalAmount, { decimals: 2 })}
                    </span>
                  </div>

                  {["PENDING", "CONFIRMED"].includes(booking.status) && (
                    <button
                      type="button"
                      disabled={cancelMutation.isPending}
                      onClick={() => cancelMutation.mutate(booking.id)}
                      className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-solid border-[#cfc8b6] bg-[#ffffff] px-4 font-['Manrope'] text-[14px] font-[700] text-[#a8352a] hover:border-[#a8352a] disabled:opacity-60 mobile:w-full"
                    >
                      {cancelMutation.isPending && (
                        <Spinner className="h-4 w-4 border-[#a8352a]" />
                      )}
                      <span>
                        {cancelMutation.isPending
                          ? "Cancelling..."
                          : "Cancel booking"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
