import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import { formatShortDate, formatUsd } from "@/lib/format";
import { OriginNavbar } from "@/ui/components/OriginNavbar";
import { PortalRoomSkeleton } from "@/ui/components/Skeletons";
import { StatusBadge } from "@/ui/components/StatusBadge";

export default function OriginStaffPortal() {
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const { data: roomsData, isLoading: roomsLoading } = useQuery({
    queryKey: ["portal", "rooms"],
    queryFn: () => apiFetch("/portal/rooms"),
  });

  const { data: resvData, isLoading: resvLoading } = useQuery({
    queryKey: ["portal", "reservations", dateFilter, statusFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (dateFilter) params.set("date", dateFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      const qs = params.toString();
      return apiFetch(`/portal/reservations${qs ? `?${qs}` : ""}`);
    },
  });

  const rooms = roomsData?.rooms ?? [];
  const reservations = resvData?.reservations ?? [];
  const todayStr = roomsData?.date || new Date().toISOString().slice(0, 10);

  const bookedCount = rooms.filter((r) => r.occupancyStatus === "Booked").length;
  const freeCount = rooms.length - bookedCount;
  const checkInsToday = reservations.filter(
    (r) => r.status === "CONFIRMED" && r.checkIn === todayStr,
  ).length;
  const checkOutsToday = reservations.filter(
    (r) => r.status === "CONFIRMED" && r.checkOut === todayStr,
  ).length;
  const confirmedRevenue = reservations
    .filter((r) => r.status === "CONFIRMED")
    .reduce((sum, r) => sum + (r.priceTotal ?? 0), 0);

  const visibleReservations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reservations;
    return reservations.filter(
      (r) =>
        r.guest?.username?.toLowerCase().includes(q) ||
        r.guest?.email?.toLowerCase().includes(q) ||
        r.bookingId?.toLowerCase().includes(q) ||
        r.room?.roomNumber?.includes(q),
    );
  }, [reservations, search]);

  return (
    <div className="flex min-h-screen w-full flex-col items-start bg-[#f5f1e8]">
      <OriginNavbar />
      <div className="flex w-full flex-col items-center px-10 py-10 mobile:px-5 mobile:py-8">
        <div className="flex w-full max-w-[1200px] flex-col items-start gap-8">
          <div className="flex flex-col items-start gap-1">
            <span className="font-['Manrope'] text-[14px] font-[600] text-[#6b675c]">
              {formatShortDate(todayStr)} · Staff Portal
            </span>
            <h1 className="font-['Funnel_Display'] text-[36px] font-[700] leading-[42px] tracking-[-0.02em] text-[#0b3d2e] mobile:text-[28px]">
              {roomsData?.hotel
                ? `${roomsData.hotel.name}, ${roomsData.hotel.location}`
                : "Hotel Portal"}
            </h1>
          </div>

          <div className="grid w-full grid-cols-4 items-start gap-4 mobile:grid-cols-2 mobile:gap-3">
            <div className="flex flex-col items-start gap-1 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] px-5 py-4">
              <span className="font-['Manrope'] text-[13px] font-[600] text-[#6b675c]">
                Occupancy tonight
              </span>
              <span className="font-['Funnel_Display'] text-[28px] font-[700] text-[#0b3d2e]">
                {bookedCount} / {rooms.length || 10}
              </span>
              <span className="font-['Manrope'] text-[12px] font-[600] text-[#1f7a4d]">
                {rooms.length
                  ? `${Math.round((bookedCount / rooms.length) * 100)}% booked`
                  : "—"}
              </span>
            </div>

            <div className="flex flex-col items-start gap-1 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] px-5 py-4">
              <span className="font-['Manrope'] text-[13px] font-[600] text-[#6b675c]">
                Check-ins today
              </span>
              <span className="font-['Funnel_Display'] text-[28px] font-[700] text-[#0b3d2e]">
                {checkInsToday}
              </span>
              <span className="font-['Manrope'] text-[12px] font-[600] text-[#6b675c]">
                Confirmed arrivals
              </span>
            </div>

            <div className="flex flex-col items-start gap-1 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] px-5 py-4">
              <span className="font-['Manrope'] text-[13px] font-[600] text-[#6b675c]">
                Check-outs today
              </span>
              <span className="font-['Funnel_Display'] text-[28px] font-[700] text-[#0b3d2e]">
                {checkOutsToday}
              </span>
              <span className="font-['Manrope'] text-[12px] font-[600] text-[#6b675c]">
                Due today
              </span>
            </div>

            <div className="flex flex-col items-start gap-1 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] px-5 py-4">
              <span className="font-['Manrope'] text-[13px] font-[600] text-[#6b675c]">
                Confirmed revenue
              </span>
              <span className="font-['Funnel_Display'] text-[28px] font-[700] text-[#0b3d2e]">
                {formatUsd(confirmedRevenue)}
              </span>
              <span className="font-['Manrope'] text-[12px] font-[600] text-[#1f7a4d]">
                Filtered stays
              </span>
            </div>
          </div>

          <div className="flex w-full flex-col items-start gap-4">
            <div className="flex w-full items-end justify-between gap-3">
              <span className="font-['Funnel_Display'] text-[22px] font-[700] text-[#0b3d2e]">
                Rooms
              </span>
              <span className="font-['Manrope'] text-[13px] font-[600] text-[#6b675c]">
                {roomsLoading
                  ? "Loading rooms..."
                  : `${bookedCount} booked · ${freeCount} free`}
              </span>
            </div>

            <div className="grid w-full grid-cols-2 items-start gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {roomsLoading
                ? Array.from({ length: 10 }).map((_, idx) => (
                    <PortalRoomSkeleton key={idx} />
                  ))
                : rooms.map((room) => {
                const isFree = room.occupancyStatus === "Free";
                return (
                  <div
                    key={room.id}
                    className={`flex flex-col items-start gap-3 self-stretch rounded-[14px] border border-solid bg-[#ffffff] p-4 ${
                      isFree ? "border-[#9fd9b8]" : "border-[#e2dccd]"
                    }`}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="font-['Funnel_Display'] text-[22px] font-[700] text-[#0b3d2e]">
                          {room.roomNumber}
                        </span>
                        <span className="font-['Manrope'] text-[12px] font-[600] text-[#6b675c]">
                          {room.type.charAt(0) + room.type.slice(1).toLowerCase()}
                        </span>
                      </div>
                      <StatusBadge status={isFree ? "free" : "booked"} />
                    </div>
                    <span
                      className={`font-['Manrope'] text-[12px] font-[700] ${
                        isFree ? "text-[#1f7a4d]" : "text-[#0b3d2e]"
                      }`}
                    >
                      {isFree
                        ? "Ready for guests"
                        : `Check-out ${formatShortDate(room.dueDate)}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex w-full flex-col items-start overflow-hidden rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff]">
            <div className="flex w-full items-center justify-between gap-4 p-5 mobile:flex-col mobile:items-stretch">
              <div className="flex flex-col gap-1">
                <span className="font-['Funnel_Display'] text-[22px] font-[700] text-[#0b3d2e]">
                  Reservations
                </span>
                <span className="font-['Manrope'] text-[13px] font-[500] text-[#6b675c]">
                  {resvLoading
                    ? "Loading reservations..."
                    : `${visibleReservations.length} reservations`}
                </span>
              </div>

              <div className="flex items-center gap-2 mobile:flex-col mobile:items-stretch">
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="h-10 rounded-[10px] border border-solid border-[#e2dccd] bg-[#f5f1e8] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 rounded-[10px] border border-solid border-[#e2dccd] bg-[#f5f1e8] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none"
                >
                  <option value="ALL">All statuses</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="PENDING">Pending</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="EXPIRED">Expired</option>
                </select>
                <input
                  type="text"
                  placeholder="Guest, room, or ref"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-10 w-52 rounded-[10px] border border-solid border-[#e2dccd] bg-[#f5f1e8] px-3 font-['Manrope'] text-[14px] font-[500] text-[#0b3d2e] outline-none placeholder:text-[#a3a3a3] mobile:w-full"
                />
              </div>
            </div>

            <div className="w-full overflow-x-auto border-t border-solid border-[#e2dccd]">
              <div className="min-w-[720px]">
                <div className="flex w-full items-center gap-4 border-b border-solid border-[#e2dccd] bg-[#f5f1e8] px-5 py-3 font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
                  <span className="grow">Guest</span>
                  <span className="w-32 flex-none">Room</span>
                  <span className="w-28 flex-none">Check-in</span>
                  <span className="w-28 flex-none">Check-out</span>
                  <span className="w-28 flex-none">Status</span>
                </div>

                {visibleReservations.length === 0 ? (
                  <div className="px-5 py-8 text-center font-['Manrope'] text-[14px] font-[600] text-[#6b675c]">
                    No reservations match the current filters.
                  </div>
                ) : (
                  visibleReservations.map((resv) => (
                    <div
                      key={resv.id}
                      className="flex w-full items-center gap-4 border-b border-solid border-[#ede7da] px-5 py-3.5 last:border-b-0 hover:bg-[#faf8f3]"
                    >
                      <div className="flex grow flex-col">
                        <span className="font-['Manrope'] text-[14px] font-[700] text-[#0b3d2e]">
                          {resv.guest?.username}
                        </span>
                        <span className="font-['Manrope'] text-[12px] font-[500] text-[#6b675c]">
                          {resv.guest?.email}
                        </span>
                      </div>
                      <span className="w-32 flex-none font-['Manrope'] text-[14px] font-[500] text-[#0b3d2e]">
                        {resv.room?.roomNumber} · {resv.room?.type}
                      </span>
                      <span className="w-28 flex-none font-['Manrope'] text-[14px] font-[500] text-[#0b3d2e]">
                        {formatShortDate(resv.checkIn)}
                      </span>
                      <span className="w-28 flex-none font-['Manrope'] text-[14px] font-[500] text-[#0b3d2e]">
                        {formatShortDate(resv.checkOut)}
                      </span>
                      <div className="w-28 flex-none">
                        <StatusBadge status={resv.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
