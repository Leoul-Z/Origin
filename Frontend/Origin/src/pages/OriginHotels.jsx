import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { apiFetch } from "@/api/client";
import { formatUsd } from "@/lib/format";
import { OriginNavbar } from "@/ui/components/OriginNavbar";
import { HotelCardSkeleton } from "@/ui/components/Skeletons";

const HOTEL_IMAGES = [
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80",
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80",
];

export default function OriginHotels() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [queryInput, setQueryInput] = useState(initialQuery);
  const [roomType, setRoomType] = useState("ALL");
  const [sortBy, setSortBy] = useState("price_asc");

  const { data, isLoading, error } = useQuery({
    queryKey: ["hotels", initialQuery],
    queryFn: () => {
      const qs = initialQuery
        ? `?q=${encodeURIComponent(initialQuery)}`
        : "";
      return apiFetch(`/hotels${qs}`);
    },
  });

  const hotels = useMemo(() => {
    let list = data?.hotels ?? [];
    if (roomType !== "ALL") {
      list = list.filter((h) => h.roomTypes?.includes(roomType));
    }
    return [...list].sort((a, b) => {
      const pa = a.startingPricePerNight ?? 0;
      const pb = b.startingPricePerNight ?? 0;
      return sortBy === "price_desc" ? pb - pa : pa - pb;
    });
  }, [data, roomType, sortBy]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-[#f5f1e8]">
      <OriginNavbar />
      <div className="flex w-full max-w-[1200px] flex-col items-start gap-8 px-10 py-12 mobile:gap-6 mobile:px-5 mobile:py-8">
        <div className="flex w-full items-end justify-between gap-4 mobile:flex-col mobile:items-start mobile:gap-2">
          <div className="flex flex-col items-start gap-2">
            <h1 className="font-['Funnel_Display'] text-[44px] font-[700] leading-[48px] tracking-[-0.02em] text-[#0b3d2e] mobile:text-[32px] mobile:leading-[36px]">
              Find your stay
            </h1>
            <span className="font-['Manrope'] text-[16px] font-[500] leading-[24px] text-[#6b675c]">
              Hotels you can book together with your flight, paid once.
            </span>
          </div>
          <span className="font-['Manrope'] text-[14px] font-[600] leading-[20px] text-[#6b675c]">
            {hotels.length} {hotels.length === 1 ? "hotel" : "hotels"} found
          </span>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex w-full items-end gap-3 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] p-3 mobile:flex-col mobile:items-stretch"
        >
          <div className="flex grow flex-col items-start gap-1 rounded-[10px] bg-[#f5f1e8] px-4 py-2.5">
            <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
              Where to
            </span>
            <input
              className="w-full bg-transparent font-['Manrope'] text-[15px] font-[600] text-[#0b3d2e] outline-none placeholder:text-[#a3a3a3]"
              placeholder="City, hotel or keyword"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              type="text"
            />
          </div>

          <div className="flex w-48 flex-none flex-col items-start gap-1 rounded-[10px] bg-[#f5f1e8] px-4 py-2.5 mobile:w-full">
            <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
              Room type
            </span>
            <select
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
              className="w-full bg-transparent font-['Manrope'] text-[15px] font-[600] text-[#0b3d2e] outline-none"
            >
              <option value="ALL">Any type</option>
              <option value="SINGLE">Single</option>
              <option value="DOUBLE">Double</option>
              <option value="SUITE">Suite</option>
            </select>
          </div>

          <div className="flex w-52 flex-none flex-col items-start gap-1 rounded-[10px] bg-[#f5f1e8] px-4 py-2.5 mobile:w-full">
            <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
              Sort by
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-transparent font-['Manrope'] text-[15px] font-[600] text-[#0b3d2e] outline-none"
            >
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>

          <button
            type="submit"
            className="flex h-[62px] cursor-pointer items-center justify-center rounded-[10px] bg-[#1f7a4d] px-7 font-['Manrope'] text-[15px] font-[700] text-[#ffffff] transition-colors hover:bg-[#0b3d2e] mobile:h-12 mobile:w-full"
          >
            Search
          </button>
        </form>

        {isLoading && (
          <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <HotelCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {error && (
          <div className="w-full rounded-[14px] border border-solid border-[#f4b7b0] bg-[#fdecea] px-5 py-4 font-['Manrope'] text-[14px] font-[600] text-[#a8352a]">
            {error.message}
          </div>
        )}

        {!isLoading && !error && hotels.length === 0 && (
          <div className="w-full rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] px-6 py-10 text-center font-['Manrope'] text-[15px] font-[600] text-[#6b675c]">
            No hotels matched your search. Try clearing the search box.
          </div>
        )}

        <div className="grid w-full grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hotels.map((hotel, index) => (
            <div
              key={hotel.id}
              className="flex flex-col items-start self-stretch overflow-hidden rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff]"
            >
              <div className="flex h-52 w-full flex-none items-start overflow-hidden">
                <img
                  className="h-full w-full object-cover"
                  src={HOTEL_IMAGES[index % HOTEL_IMAGES.length]}
                  alt={hotel.name}
                />
              </div>
              <div className="flex w-full grow flex-col items-start justify-between gap-3 px-5 py-5">
                <div className="flex flex-col items-start gap-2">
                  <div className="flex flex-col items-start gap-1">
                    <span className="font-['Funnel_Display'] text-[20px] font-[600] leading-[26px] text-[#0b3d2e]">
                      {hotel.name}
                    </span>
                    <span className="font-['Manrope'] text-[14px] font-[500] text-[#6b675c]">
                      {hotel.location}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[6px] bg-[#e6f4ec] px-2 py-1 font-['Manrope'] text-[12px] font-[700] text-[#0b3d2e]">
                      {(hotel.roomTypes ?? [])
                        .map((t) => t.charAt(0) + t.slice(1).toLowerCase())
                        .join(" · ")}
                    </span>
                    <span className="font-['Manrope'] text-[13px] font-[500] text-[#6b675c]">
                      {hotel.roomCount} rooms
                    </span>
                  </div>
                </div>

                <div className="flex w-full items-center justify-between border-t border-solid border-[#ede7da] pt-4">
                  <div className="flex items-baseline gap-1">
                    <span className="font-['Manrope'] text-[13px] font-[500] text-[#6b675c]">
                      From
                    </span>
                    <span className="font-['Funnel_Display'] text-[22px] font-[700] text-[#0b3d2e]">
                      {hotel.startingPricePerNight
                        ? formatUsd(hotel.startingPricePerNight)
                        : "—"}
                    </span>
                    <span className="font-['Manrope'] text-[13px] font-[500] text-[#6b675c]">
                      / night
                    </span>
                  </div>
                  <Link
                    to={`/hotels/${hotel.id}`}
                    className="flex h-9 items-center justify-center rounded-[10px] border border-solid border-[#1f7a4d] px-3 font-['Manrope'] text-[14px] font-[700] text-[#1f7a4d] transition-colors hover:bg-[#e6f4ec]"
                  >
                    View rooms
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
