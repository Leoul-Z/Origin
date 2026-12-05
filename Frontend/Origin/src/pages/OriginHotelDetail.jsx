import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "@/api/client";
import { useTrip } from "@/context/TripContext";
import { formatShortDate, formatUsd, getDefaultDates } from "@/lib/format";
import { OriginNavbar } from "@/ui/components/OriginNavbar";
import { RoomCard } from "@/ui/components/RoomCard";
import { RoomCardSkeleton } from "@/ui/components/Skeletons";

const ROOM_IMAGES = {
  SINGLE:
    "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1000&q=80",
  DOUBLE:
    "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&q=80",
  SUITE:
    "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1000&q=80",
};

export default function OriginHotelDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { stay, selectStay } = useTrip();
  const defaults = getDefaultDates();

  const [checkIn, setCheckIn] = useState(stay?.checkIn || defaults.checkIn);
  const [checkOut, setCheckOut] = useState(stay?.checkOut || defaults.checkOut);
  const [roomType, setRoomType] = useState("ALL");
  const [guests, setGuests] = useState("1");

  const { data: hotelData, isLoading: hotelLoading } = useQuery({
    queryKey: ["hotel", id],
    queryFn: () => apiFetch(`/hotels/${id}`),
  });

  const {
    data: availData,
    isLoading: availLoading,
    error: availError,
  } = useQuery({
    queryKey: ["hotel-availability", id, checkIn, checkOut, roomType, guests],
    queryFn: () => {
      const params = new URLSearchParams({ checkIn, checkOut });
      if (roomType !== "ALL") params.set("type", roomType);
      if (guests) params.set("guests", guests);
      return apiFetch(`/hotels/${id}/availability?${params.toString()}`);
    },
    enabled: Boolean(id && checkIn && checkOut && checkOut > checkIn),
  });

  const hotel = hotelData?.hotel;
  const rooms = availData?.rooms ?? [];
  const nights = availData?.nights ?? 0;

  const handleSelectRoom = (room) => {
    selectStay({
      hotel: { id: hotel.id, name: hotel.name, location: hotel.location },
      room,
      checkIn,
      checkOut,
      nights,
      priceTotal: room.priceTotal,
    });
    navigate("/checkout");
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-[#f5f1e8]">
      <OriginNavbar />
      <div className="flex w-full max-w-[1200px] flex-col items-start gap-8 px-10 py-10 mobile:gap-6 mobile:px-5 mobile:py-6">
        <div className="flex items-center gap-2 font-['Manrope'] text-[14px] font-[600] text-[#6b675c]">
          <Link to="/hotels" className="hover:text-[#0b3d2e]">
            Hotels
          </Link>
          <span>/</span>
          <span className="text-[#0b3d2e]">
            {hotel?.name ?? "Loading..."}
          </span>
        </div>

        <div className="flex h-[420px] w-full flex-none items-stretch gap-3 mobile:h-auto mobile:flex-col">
          <div className="flex min-w-0 grow basis-0 items-start overflow-hidden rounded-[14px] mobile:h-60 mobile:grow-0">
            <img
              className="h-full w-full object-cover"
              src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1600&q=80"
              alt={hotel?.name || "Hotel"}
            />
          </div>
          <div className="flex w-[34%] flex-col items-stretch gap-3 mobile:hidden">
            <div className="flex min-h-0 grow basis-0 items-start overflow-hidden rounded-[14px]">
              <img
                className="h-full w-full object-cover"
                src="https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1000&q=80"
                alt="Suite"
              />
            </div>
            <div className="flex min-h-0 grow basis-0 items-start overflow-hidden rounded-[14px]">
              <img
                className="h-full w-full object-cover"
                src="https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1000&q=80"
                alt="Double room"
              />
            </div>
          </div>
        </div>

        {hotelLoading ? (
          <div className="font-['Manrope'] text-[15px] font-[600] text-[#6b675c]">
            Loading hotel details...
          </div>
        ) : (
          <div className="flex w-full items-start gap-10 mobile:flex-col mobile:gap-5">
            <div className="flex grow flex-col items-start gap-4">
              <div className="flex flex-col items-start gap-1.5">
                <h1 className="font-['Funnel_Display'] text-[40px] font-[700] leading-[46px] tracking-[-0.02em] text-[#0b3d2e] mobile:text-[30px] mobile:leading-[36px]">
                  {hotel?.name}
                </h1>
                <span className="font-['Manrope'] text-[15px] font-[600] text-[#6b675c]">
                  {hotel?.location}
                </span>
              </div>
              <p className="max-w-[640px] font-['Manrope'] text-[16px] font-[500] leading-[26px] text-[#3f4a44]">
                {hotel?.description}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  "Airport shuttle",
                  "Free Wi-Fi",
                  "Breakfast included",
                  "24h front desk",
                ].map((amenity) => (
                  <span
                    key={amenity}
                    className="rounded-[8px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 py-1.5 font-['Manrope'] text-[13px] font-[600] text-[#0b3d2e]"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex w-72 flex-none flex-col items-start gap-1 rounded-[14px] bg-[#e6f4ec] px-6 py-5 mobile:w-full">
              <span className="font-['Manrope'] text-[13px] font-[600] text-[#1f7a4d]">
                Rooms from
              </span>
              <span className="font-['Funnel_Display'] text-[34px] font-[700] leading-[40px] text-[#0b3d2e]">
                {hotel?.rooms?.length
                  ? `${formatUsd(Math.min(...hotel.rooms.map((r) => r.pricePerNight)))} / night`
                  : "—"}
              </span>
              <span className="font-['Manrope'] text-[13px] font-[500] leading-[20px] text-[#3f4a44]">
                Taxes included. Instant room hold during checkout.
              </span>
            </div>
          </div>
        )}

        <div className="flex w-full items-stretch gap-3 rounded-[14px] bg-[#0b3d2e] p-3 shadow-[0px_12px_32px_-16px_#0b3d2e99] mobile:flex-col">
          <div className="flex grow flex-col items-start gap-1 rounded-[10px] bg-[#ffffff] px-4 py-2.5">
            <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
              Check-in
            </span>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full font-['Manrope'] text-[15px] font-[700] text-[#0b3d2e] outline-none"
            />
          </div>
          <div className="flex grow flex-col items-start gap-1 rounded-[10px] bg-[#ffffff] px-4 py-2.5">
            <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
              Check-out
            </span>
            <input
              type="date"
              value={checkOut}
              min={checkIn}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full font-['Manrope'] text-[15px] font-[700] text-[#0b3d2e] outline-none"
            />
          </div>
          <div className="flex grow flex-col items-start gap-1 rounded-[10px] bg-[#ffffff] px-4 py-2.5">
            <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
              Room type
            </span>
            <select
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
              className="w-full font-['Manrope'] text-[15px] font-[700] text-[#0b3d2e] outline-none"
            >
              <option value="ALL">All types</option>
              <option value="SINGLE">Single</option>
              <option value="DOUBLE">Double</option>
              <option value="SUITE">Suite</option>
            </select>
          </div>
          <div className="flex grow flex-col items-start gap-1 rounded-[10px] bg-[#ffffff] px-4 py-2.5">
            <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
              Guests
            </span>
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="w-full font-['Manrope'] text-[15px] font-[700] text-[#0b3d2e] outline-none"
            >
              <option value="1">1 guest</option>
              <option value="2">2 guests</option>
              <option value="3">3 guests</option>
              <option value="4">4 guests</option>
            </select>
          </div>
        </div>

        {checkOut <= checkIn && (
          <div className="w-full rounded-[12px] border border-solid border-[#f4b7b0] bg-[#fdecea] px-4 py-3 font-['Manrope'] text-[14px] font-[600] text-[#a8352a]">
            Check-out date must be after check-in date.
          </div>
        )}

        {availError && (
          <div className="w-full rounded-[12px] border border-solid border-[#f4b7b0] bg-[#fdecea] px-4 py-3 font-['Manrope'] text-[14px] font-[600] text-[#a8352a]">
            {availError.message}
          </div>
        )}

        <div className="flex w-full flex-col items-start gap-5">
          <div className="flex w-full items-end justify-between gap-3 mobile:flex-col mobile:items-start mobile:gap-1">
            <h2 className="font-['Funnel_Display'] text-[28px] font-[700] leading-[34px] text-[#0b3d2e]">
              Available rooms
            </h2>
            <span className="font-['Manrope'] text-[14px] font-[600] text-[#6b675c]">
              {availLoading
                ? "Checking availability..."
                : `${rooms.length} rooms available for ${formatShortDate(checkIn)} – ${formatShortDate(checkOut)} · ${nights} ${nights === 1 ? "night" : "nights"}`}
            </span>
          </div>

          <div className="grid w-full grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {availLoading
              ? Array.from({ length: 3 }).map((_, idx) => (
                  <RoomCardSkeleton key={idx} />
                ))
              : rooms.map((room) => (
              <RoomCard
                key={room.id}
                className="h-full"
                image={ROOM_IMAGES[room.type]}
                roomNumber={`Room ${room.roomNumber}`}
                roomType={room.type}
                guests={`Up to ${room.capacity} ${room.capacity === 1 ? "guest" : "guests"}`}
                pricePerNight={`${formatUsd(room.pricePerNight)} / night`}
                stayTotal={`${formatUsd(room.priceTotal)} total`}
                stayDetail={`${nights} ${nights === 1 ? "night" : "nights"} · ${formatShortDate(checkIn)} – ${formatShortDate(checkOut)}`}
                selected={stay?.room?.id === room.id}
                onSelect={() => handleSelectRoom(room)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
