import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiFetch } from "@/api/client";
import { useTrip } from "@/context/TripContext";
import {
  formatDuration,
  formatShortDate,
  formatTime,
  formatUsd,
  getDefaultDates,
} from "@/lib/format";
import { FlightCard } from "@/ui/components/FlightCard";
import { OriginNavbar } from "@/ui/components/OriginNavbar";
import { FlightCardSkeleton } from "@/ui/components/Skeletons";

export default function OriginFlights() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { flight: selectedFlight, selectFlight } = useTrip();
  const defaults = getDefaultDates();

  const initialOrigin = searchParams.get("origin") || "ADD";
  const initialDest = searchParams.get("destination") || "DXB";
  const initialDepart = searchParams.get("departureDate") || defaults.checkIn;
  const initialReturn = searchParams.get("returnDate") || defaults.checkOut;
  const initialTripType =
    searchParams.get("tripType") || (initialReturn ? "ROUND_TRIP" : "ONE_WAY");
  const initialPassengers = searchParams.get("passengers") || "1";

  const [tripType, setTripType] = useState(initialTripType);
  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDest);
  const [departureDate, setDepartureDate] = useState(initialDepart);
  const [returnDate, setReturnDate] = useState(initialReturn);
  const [passengers, setPassengers] = useState(initialPassengers);

  const [sortBy, setSortBy] = useState("cheapest");
  const [stopFilter, setStopFilter] = useState("all");
  const [selectedAirlines, setSelectedAirlines] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  const activeQuery = {
    origin: initialOrigin,
    destination: initialDest,
    departureDate: initialDepart,
    returnDate: initialTripType === "ROUND_TRIP" ? initialReturn : "",
    tripType: initialTripType,
    passengers: initialPassengers,
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ["flights", activeQuery],
    queryFn: () => {
      const params = new URLSearchParams({
        origin: activeQuery.origin,
        destination: activeQuery.destination,
        departureDate: activeQuery.departureDate,
        tripType: activeQuery.tripType,
        passengers: activeQuery.passengers,
      });
      if (activeQuery.tripType === "ROUND_TRIP" && activeQuery.returnDate) {
        params.set("returnDate", activeQuery.returnDate);
      }
      return apiFetch(`/flights/search?${params.toString()}`);
    },
    retry: false,
  });

  const offers = data?.offers ?? [];

  const airlines = useMemo(
    () =>
      [...new Set(offers.map((o) => o.owner?.name).filter(Boolean))].sort(),
    [offers],
  );

  const filteredOffers = useMemo(() => {
    let list = offers.filter((offer) => {
      const firstSlice = offer.slices?.[0];
      const stopsCount = Math.max(0, (firstSlice?.segments?.length ?? 1) - 1);
      if (stopFilter === "nonstop" && stopsCount !== 0) return false;
      if (stopFilter === "1plus" && stopsCount === 0) return false;
      if (
        selectedAirlines.length > 0 &&
        !selectedAirlines.includes(offer.owner?.name)
      ) {
        return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "earliest") {
        const ta = a.slices?.[0]?.segments?.[0]?.departingAt ?? "";
        const tb = b.slices?.[0]?.segments?.[0]?.departingAt ?? "";
        return ta.localeCompare(tb);
      }
      if (sortBy === "fastest") {
        const da = a.slices?.[0]?.duration ?? "";
        const db = b.slices?.[0]?.duration ?? "";
        return da.localeCompare(db);
      }
      return a.totalAmount - b.totalAmount;
    });

    return list;
  }, [offers, stopFilter, selectedAirlines, sortBy]);

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {
      origin: origin.trim().slice(0, 3).toUpperCase(),
      destination: destination.trim().slice(0, 3).toUpperCase(),
      departureDate,
      tripType,
      passengers: String(Math.max(1, Number(passengers) || 1)),
    };
    if (tripType === "ROUND_TRIP" && returnDate) {
      params.returnDate = returnDate;
    }
    setSearchParams(params);
  };

  const toggleAirline = (name) => {
    setSelectedAirlines((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
  };

  const handleSelectOffer = (offer) => {
    selectFlight(offer);
    navigate("/checkout");
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-start bg-[#f5f1e8]">
      <OriginNavbar />

      <div className="flex w-full flex-col items-center bg-[#0b3d2e] px-10 pt-8 pb-10 mobile:px-5 mobile:py-6">
        <div className="flex w-full max-w-[1200px] flex-col items-start gap-5">
          <h1 className="font-['Funnel_Display'] text-[36px] font-[600] leading-[42px] tracking-[-0.02em] text-[#ffffff] mobile:text-[28px] mobile:leading-[34px]">
            Find your flight
          </h1>
          <form
            onSubmit={handleSearch}
            className="flex w-full flex-col items-start gap-4 rounded-[14px] bg-[#ffffff] p-5 mobile:px-4"
          >
            <div className="flex items-center gap-1 rounded-[10px] bg-[#f5f1e8] p-1">
              <button
                type="button"
                onClick={() => setTripType("ONE_WAY")}
                className={`flex h-8 cursor-pointer items-center justify-center rounded-[8px] px-3 font-['Manrope'] text-[13px] font-[700] ${
                  tripType === "ONE_WAY"
                    ? "bg-[#0b3d2e] text-[#ffffff]"
                    : "text-[#6b675c] hover:bg-[#ffffff]"
                }`}
              >
                One way
              </button>
              <button
                type="button"
                onClick={() => setTripType("ROUND_TRIP")}
                className={`flex h-8 cursor-pointer items-center justify-center rounded-[8px] px-3 font-['Manrope'] text-[13px] font-[700] ${
                  tripType === "ROUND_TRIP"
                    ? "bg-[#0b3d2e] text-[#ffffff]"
                    : "text-[#6b675c] hover:bg-[#ffffff]"
                }`}
              >
                Round trip
              </button>
            </div>

            <div className="flex w-full items-end gap-3 mobile:flex-col mobile:items-stretch">
              <div className="flex grow items-end gap-2">
                <div className="flex grow flex-col items-start gap-1.5">
                  <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
                    From
                  </span>
                  <input
                    className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[700] uppercase text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                    maxLength={3}
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                    required
                    type="text"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSwap}
                  title="Swap airports"
                  className="flex h-12 w-10 flex-none cursor-pointer items-center justify-center rounded-[10px] bg-[#e6f4ec] text-[#1f7a4d] hover:bg-[#d3ebdd]"
                >
                  ⇄
                </button>
                <div className="flex grow flex-col items-start gap-1.5">
                  <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
                    To
                  </span>
                  <input
                    className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[700] uppercase text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                    maxLength={3}
                    value={destination}
                    onChange={(e) =>
                      setDestination(e.target.value.toUpperCase())
                    }
                    required
                    type="text"
                  />
                </div>
              </div>

              <div className="flex w-72 flex-none items-end gap-2 mobile:w-full">
                <div className="flex grow flex-col items-start gap-1.5">
                  <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
                    Departure
                  </span>
                  <input
                    className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    required
                    type="date"
                  />
                </div>
                {tripType === "ROUND_TRIP" && (
                  <div className="flex grow flex-col items-start gap-1.5">
                    <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
                      Return
                    </span>
                    <input
                      className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                      value={returnDate}
                      min={departureDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      required
                      type="date"
                    />
                  </div>
                )}
              </div>

              <div className="flex w-28 flex-none flex-col items-start gap-1.5 mobile:w-full">
                <span className="font-['Manrope'] text-[12px] font-[700] text-[#6b675c]">
                  Travelers
                </span>
                <input
                  className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                  min={1}
                  max={9}
                  value={passengers}
                  onChange={(e) => setPassengers(e.target.value)}
                  type="number"
                />
              </div>

              <button
                type="submit"
                className="flex h-12 cursor-pointer items-center justify-center rounded-[10px] bg-[#1f7a4d] px-6 font-['Manrope'] text-[15px] font-[800] text-[#ffffff] transition-colors hover:bg-[#0b3d2e] mobile:w-full"
              >
                Search flights
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="flex w-full flex-col items-center px-10 py-10 mobile:px-4 mobile:py-6">
          <div className="flex w-full max-w-[1200px] flex-col items-start gap-6 lg:flex-row lg:gap-8">
          <div className="flex w-full items-center justify-between lg:hidden">
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-4 font-['Manrope'] text-[14px] font-[700] text-[#0b3d2e]"
            >
              {showFilters ? "Hide filters" : "Filters"}
            </button>
          </div>
          <div
            className={`${
              showFilters ? "flex" : "hidden"
            } w-full flex-col items-start gap-6 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] p-5 lg:flex lg:w-60 lg:flex-none`}
          >
            <span className="font-['Funnel_Display'] text-[18px] font-[600] text-[#0b3d2e]">
              Filters
            </span>
            <div className="flex w-full flex-col items-start gap-2.5 border-t border-solid border-[#ede7da] pt-5">
              <span className="font-['Manrope'] text-[13px] font-[800] text-[#0b3d2e]">
                Stops
              </span>
              {[
                { id: "all", label: "Any stops" },
                { id: "nonstop", label: "Nonstop only" },
                { id: "1plus", label: "1+ stops" },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className="flex cursor-pointer items-center gap-2.5 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e]"
                >
                  <input
                    type="radio"
                    name="stops"
                    checked={stopFilter === opt.id}
                    onChange={() => setStopFilter(opt.id)}
                    className="accent-[#1f7a4d]"
                  />
                  {opt.label}
                </label>
              ))}
            </div>

            {airlines.length > 0 && (
              <div className="flex w-full flex-col items-start gap-2.5 border-t border-solid border-[#ede7da] pt-5">
                <span className="font-['Manrope'] text-[13px] font-[800] text-[#0b3d2e]">
                  Airlines
                </span>
                {airlines.map((airline) => (
                  <label
                    key={airline}
                    className="flex cursor-pointer items-center gap-2.5 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedAirlines.includes(airline)}
                      onChange={() => toggleAirline(airline)}
                      className="accent-[#1f7a4d]"
                    />
                    {airline}
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex grow flex-col items-start gap-4">
            <div className="flex w-full items-end justify-between gap-4 pb-1 mobile:flex-col mobile:items-start mobile:gap-3">
              <div className="flex flex-col items-start gap-1">
                <span className="font-['Funnel_Display'] text-[24px] font-[600] text-[#0b3d2e]">
                  {isLoading
                    ? `Searching ${activeQuery.origin} to ${activeQuery.destination}...`
                    : `${filteredOffers.length} flights · ${activeQuery.origin} to ${activeQuery.destination} · ${formatShortDate(activeQuery.departureDate)}`}
                </span>
                <span className="font-['Manrope'] text-[14px] font-[500] text-[#6b675c]">
                  {activeQuery.tripType === "ROUND_TRIP"
                    ? `Round trip, returning ${formatShortDate(activeQuery.returnDate)}`
                    : "One way"}{" "}
                  · {activeQuery.passengers}{" "}
                  {Number(activeQuery.passengers) === 1
                    ? "traveler"
                    : "travelers"}{" "}
                  · prices in USD
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] p-1">
                {[
                  { id: "cheapest", label: "Cheapest" },
                  { id: "fastest", label: "Fastest" },
                  { id: "earliest", label: "Earliest" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={`flex h-8 cursor-pointer items-center rounded-[8px] px-3 font-['Manrope'] text-[13px] ${
                      sortBy === opt.id
                        ? "bg-[#e6f4ec] font-[700] text-[#0b3d2e]"
                        : "font-[600] text-[#6b675c] hover:bg-[#f5f1e8]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {isLoading &&
              Array.from({ length: 4 }).map((_, idx) => (
                <FlightCardSkeleton key={idx} />
              ))}

            {error && (
              <div className="w-full rounded-[14px] border border-solid border-[#f4b7b0] bg-[#fdecea] px-5 py-4 font-['Manrope'] text-[14px] font-[600] text-[#a8352a]">
                {error.message}
              </div>
            )}

            {!isLoading && !error && filteredOffers.length === 0 && (
              <div className="w-full rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] px-6 py-10 text-center font-['Manrope'] text-[15px] font-[600] text-[#6b675c]">
                No flights found for this route and filter combination.
              </div>
            )}

            {filteredOffers.map((offer) => {
              const firstSlice = offer.slices?.[0];
              const segments = firstSlice?.segments ?? [];
              const firstSeg = segments[0];
              const lastSeg = segments[segments.length - 1];
              const stopsCount = Math.max(0, segments.length - 1);

              return (
                <FlightCard
                  key={offer.id}
                  airline={offer.owner?.name || firstSeg?.carrier || "Airline"}
                  flightNumber={`${firstSeg?.carrierCode || ""} ${firstSeg?.flightNumber || ""}`.trim()}
                  tripType={
                    offer.tripType === "ROUND_TRIP" ? "round-trip" : "one-way"
                  }
                  departTime={formatTime(firstSeg?.departingAt)}
                  fromCode={firstSlice?.origin || activeQuery.origin}
                  fromCity={firstSeg?.originName}
                  arriveTime={formatTime(lastSeg?.arrivingAt)}
                  toCode={firstSlice?.destination || activeQuery.destination}
                  toCity={lastSeg?.destinationName}
                  duration={formatDuration(firstSlice?.duration)}
                  stops={
                    stopsCount === 0
                      ? "Nonstop"
                      : `${stopsCount} ${stopsCount === 1 ? "stop" : "stops"}`
                  }
                  price={formatUsd(offer.totalAmount)}
                  selected={selectedFlight?.id === offer.id}
                  onSelect={() => handleSelectOffer(offer)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
