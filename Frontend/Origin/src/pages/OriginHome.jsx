import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "@/api/client";
import { formatUsd, getDefaultDates } from "@/lib/format";
import { OriginNavbar } from "@/ui/components/OriginNavbar";

export default function OriginHome() {
  const navigate = useNavigate();
  const defaults = getDefaultDates();

  const [tab, setTab] = useState("flights");
  const [from, setFrom] = useState("ADD");
  const [to, setTo] = useState("DXB");
  const [depart, setDepart] = useState(defaults.checkIn);
  const [ret, setRet] = useState(defaults.checkOut);
  const [travelers, setTravelers] = useState("1");
  const [hotelQuery, setHotelQuery] = useState("Addis Ababa");

  const { data: hotelsData } = useQuery({
    queryKey: ["hotels"],
    queryFn: () => apiFetch("/hotels"),
  });

  const featuredHotel = hotelsData?.hotels?.[0];

  const handleSearch = (e) => {
    e.preventDefault();
    if (tab === "hotels") {
      navigate(`/hotels?q=${encodeURIComponent(hotelQuery.trim())}`);
      return;
    }
    const params = new URLSearchParams({
      origin: from.trim().slice(0, 3).toUpperCase() || "ADD",
      destination: to.trim().slice(0, 3).toUpperCase() || "DXB",
      departureDate: depart,
      passengers: String(Math.max(1, Number(travelers) || 1)),
    });
    if (ret && ret >= depart) {
      params.set("returnDate", ret);
      params.set("tripType", "ROUND_TRIP");
    }
    navigate(`/flights?${params.toString()}`);
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-start bg-[#f5f1e8]">
      <OriginNavbar />

      <div className="relative flex w-full flex-col items-center gap-10 bg-[#0b3d2e] bg-[url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1600&q=80')] bg-cover bg-center px-10 pt-20 pb-24 mobile:px-5 mobile:py-12">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#f5f1e8]/85 via-[#f5f1e8]/70 to-[#0b3d2e]/45" />
        <div className="relative z-10 flex w-full max-w-[1120px] flex-col items-start gap-4">
          <h1 className="max-w-[680px] font-['Funnel_Display'] text-[60px] font-[700] leading-[64px] tracking-[-0.03em] text-[#0b3d2e] mobile:text-[38px] mobile:leading-[42px]">
            Book flights and hotels in one place.
          </h1>
          <p className="max-w-[520px] font-['Manrope'] text-[18px] font-[600] leading-[28px] text-[#1f3d33] mobile:text-[16px] mobile:leading-[24px]">
            Pick a flight, add a room, and pay once. One booking, one receipt,
            one trip.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="relative z-10 flex w-full max-w-[1120px] flex-col items-start gap-5 rounded-[18px] bg-[#ffffff] px-6 py-6 shadow-[0px_20px_50px_0px_#0b3d2e2e] mobile:px-4 mobile:py-4"
        >
          <div className="flex items-center gap-1 rounded-[10px] bg-[#f5f1e8] p-1">
            {[
              { id: "flights", label: "Flights" },
              { id: "hotels", label: "Hotels" },
              { id: "bundle", label: "Flight + Hotel" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex h-9 cursor-pointer items-center justify-center rounded-[8px] px-4 font-['Manrope'] text-[14px] font-[700] leading-[20px] transition-colors ${
                  tab === item.id
                    ? "bg-[#0b3d2e] text-[#ffffff]"
                    : "text-[#0b3d2e] hover:bg-[#e6f4ec]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === "hotels" ? (
            <div className="grid w-full grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:flex lg:flex-row">
              <div className="flex grow flex-col items-start gap-1.5">
                <span className="font-['Manrope'] text-[12px] font-[700] leading-[16px] text-[#6b675c]">
                  Destination or hotel
                </span>
                <input
                  className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                  placeholder="Addis Ababa, Origin Hotel..."
                  value={hotelQuery}
                  onChange={(e) => setHotelQuery(e.target.value)}
                  type="text"
                />
              </div>
              <button
                type="submit"
                className="flex h-12 cursor-pointer items-center justify-center rounded-[10px] bg-[#1f7a4d] px-7 font-['Manrope'] text-[15px] font-[800] text-[#ffffff] transition-colors hover:bg-[#0b3d2e]"
              >
                Search hotels
              </button>
            </div>
          ) : (
            <div className="grid w-full grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:flex lg:flex-row">
              <div className="flex grow flex-col items-start gap-1.5">
                <span className="font-['Manrope'] text-[12px] font-[700] leading-[16px] text-[#6b675c]">
                  From (IATA)
                </span>
                <input
                  className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[600] uppercase text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                  placeholder="ADD"
                  maxLength={3}
                  value={from}
                  onChange={(e) => setFrom(e.target.value.toUpperCase())}
                  type="text"
                />
              </div>
              <div className="flex grow flex-col items-start gap-1.5">
                <span className="font-['Manrope'] text-[12px] font-[700] leading-[16px] text-[#6b675c]">
                  To (IATA)
                </span>
                <input
                  className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[600] uppercase text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                  placeholder="DXB"
                  maxLength={3}
                  value={to}
                  onChange={(e) => setTo(e.target.value.toUpperCase())}
                  type="text"
                />
              </div>
              <div className="flex w-40 flex-none flex-col items-start gap-1.5 mobile:w-full">
                <span className="font-['Manrope'] text-[12px] font-[700] leading-[16px] text-[#6b675c]">
                  Depart
                </span>
                <input
                  className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                  value={depart}
                  onChange={(e) => setDepart(e.target.value)}
                  type="date"
                />
              </div>
              <div className="flex w-40 flex-none flex-col items-start gap-1.5 mobile:w-full">
                <span className="font-['Manrope'] text-[12px] font-[700] leading-[16px] text-[#6b675c]">
                  Return
                </span>
                <input
                  className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                  value={ret}
                  min={depart}
                  onChange={(e) => setRet(e.target.value)}
                  type="date"
                />
              </div>
              <div className="flex w-28 flex-none flex-col items-start gap-1.5 mobile:w-full">
                <span className="font-['Manrope'] text-[12px] font-[700] leading-[16px] text-[#6b675c]">
                  Travelers
                </span>
                <input
                  className="h-12 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                  min={1}
                  max={9}
                  value={travelers}
                  onChange={(e) => setTravelers(e.target.value)}
                  type="number"
                />
              </div>
              <button
                type="submit"
                className="flex h-12 cursor-pointer items-center justify-center rounded-[10px] bg-[#1f7a4d] px-6 font-['Manrope'] text-[15px] font-[800] text-[#ffffff] transition-colors hover:bg-[#0b3d2e]"
              >
                Search
              </button>
            </div>
          )}
        </form>
      </div>

      <div className="flex w-full flex-col items-center px-10 py-20 mobile:px-5 mobile:py-12">
        <div className="flex w-full max-w-[1120px] flex-col items-stretch overflow-hidden rounded-[18px] border border-solid border-[#e2dccd] bg-[#ffffff] lg:flex-row">
          <div className="flex h-60 min-h-[240px] overflow-hidden lg:h-auto lg:min-h-[420px] lg:grow lg:basis-0">
            <img
              className="h-full w-full object-cover"
              src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600&q=80"
              alt="Origin Hotel"
            />
          </div>
          <div className="flex w-full flex-none flex-col items-start justify-center gap-5 px-6 py-8 lg:w-[440px] lg:px-10 lg:py-10">
            <span className="font-['Manrope'] text-[14px] font-[700] leading-[20px] text-[#1f7a4d]">
              Featured stay
            </span>
            <h2 className="font-['Funnel_Display'] text-[36px] font-[700] leading-[40px] tracking-[-0.02em] text-[#0b3d2e] mobile:text-[28px] mobile:leading-[32px]">
              {featuredHotel
                ? `${featuredHotel.name} — ${featuredHotel.location}`
                : "Origin Hotel — Addis Ababa"}
            </h2>
            <p className="font-['Manrope'] text-[16px] font-[500] leading-[26px] text-[#6b675c]">
              {featuredHotel?.description ??
                "Ten rooms in Bole, twenty minutes from Bole International. Land, check in, and you're home for the night."}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {(featuredHotel?.roomTypes ?? ["SINGLE", "DOUBLE", "SUITE"]).map(
                (type) => (
                  <span
                    key={type}
                    className="rounded-[6px] bg-[#e6f4ec] px-2.5 py-1 font-['Manrope'] text-[12px] font-[700] text-[#0b3d2e]"
                  >
                    {type.charAt(0) + type.slice(1).toLowerCase()}
                  </span>
                ),
              )}
            </div>
            <div className="flex w-full items-center justify-between gap-4 border-t border-solid border-[#ede7da] pt-5">
              <div className="flex flex-col items-start">
                <span className="font-['Manrope'] text-[13px] font-[600] text-[#6b675c]">
                  From
                </span>
                <span className="font-['Funnel_Display'] text-[24px] font-[700] text-[#0b3d2e]">
                  {featuredHotel?.startingPricePerNight
                    ? `${formatUsd(featuredHotel.startingPricePerNight)} / night`
                    : "$85 / night"}
                </span>
              </div>
              <Link
                to={featuredHotel ? `/hotels/${featuredHotel.id}` : "/hotels"}
                className="flex h-11 items-center justify-center rounded-[10px] bg-[#1f7a4d] px-5 font-['Manrope'] text-[15px] font-[700] text-[#ffffff] transition-colors hover:bg-[#0b3d2e]"
              >
                View rooms
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col items-center bg-[#e6f4ec] px-10 py-20 mobile:px-5 mobile:py-12">
        <div className="flex w-full max-w-[1120px] flex-col items-start gap-10 mobile:gap-6">
          <h2 className="font-['Funnel_Display'] text-[40px] font-[700] leading-[44px] tracking-[-0.02em] text-[#0b3d2e] mobile:text-[30px] mobile:leading-[34px]">
            Search, combine, pay once.
          </h2>
          <div className="grid w-full grid-cols-3 items-start gap-6 mobile:grid-cols-1 mobile:gap-4">
            {[
              {
                num: "1",
                title: "Search",
                desc: "Look up flights by airport code and rooms by date, side by side.",
              },
              {
                num: "2",
                title: "Combine",
                desc: "Add a flight and a hotel stay to the same trip. Dates line up automatically.",
              },
              {
                num: "3",
                title: "Pay once",
                desc: "One secure Stripe checkout in USD. Your trip shows up in My Trips right away.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="flex flex-col items-start gap-3 self-stretch rounded-[14px] bg-[#ffffff] px-6 py-6"
              >
                <span className="font-['Funnel_Display'] text-[32px] font-[700] leading-[36px] text-[#34c77b]">
                  {step.num}
                </span>
                <span className="font-['Funnel_Display'] text-[20px] font-[600] leading-[26px] text-[#0b3d2e]">
                  {step.title}
                </span>
                <span className="font-['Manrope'] text-[15px] font-[500] leading-[24px] text-[#6b675c]">
                  {step.desc}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="mt-auto flex w-full flex-col items-center bg-[#0b3d2e] px-10 pt-14 pb-8 mobile:px-5 mobile:pt-10">
        <div className="flex w-full max-w-[1120px] flex-col items-start gap-10">
          <div className="flex w-full items-start justify-between gap-10 mobile:flex-col mobile:gap-8">
            <div className="flex flex-col items-start gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 flex-none items-start rounded-full border-[6px] border-solid border-[#34c77b]" />
                <span className="font-['Funnel_Display'] text-[22px] font-[700] text-[#ffffff]">
                  Origin
                </span>
              </div>
              <span className="font-['Manrope'] text-[14px] font-[500] text-[#a9c9b8]">
                Book flights and hotels in one place.
              </span>
            </div>
            <div className="flex items-start gap-16 mobile:gap-10">
              <div className="flex flex-col items-start gap-2.5">
                <span className="font-['Manrope'] text-[13px] font-[800] text-[#ffffff]">
                  Book
                </span>
                <Link
                  to="/flights"
                  className="font-['Manrope'] text-[14px] font-[500] text-[#a9c9b8] hover:text-[#ffffff]"
                >
                  Flights
                </Link>
                <Link
                  to="/hotels"
                  className="font-['Manrope'] text-[14px] font-[500] text-[#a9c9b8] hover:text-[#ffffff]"
                >
                  Hotels
                </Link>
                <Link
                  to="/trips"
                  className="font-['Manrope'] text-[14px] font-[500] text-[#a9c9b8] hover:text-[#ffffff]"
                >
                  My Trips
                </Link>
              </div>
              <div className="flex flex-col items-start gap-2.5">
                <span className="font-['Manrope'] text-[13px] font-[800] text-[#ffffff]">
                  Origin
                </span>
                <Link
                  to="/portal"
                  className="font-['Manrope'] text-[14px] font-[500] text-[#a9c9b8] hover:text-[#ffffff]"
                >
                  Staff Portal
                </Link>
              </div>
            </div>
          </div>
          <div className="flex w-full items-center justify-between gap-4 border-t border-solid border-[#1e5a46] pt-6 mobile:flex-col mobile:items-start">
            <span className="font-['Manrope'] text-[13px] font-[500] text-[#a9c9b8]">
              © 2026 Origin. Addis Ababa.
            </span>
            <span className="font-['Manrope'] text-[13px] font-[500] text-[#a9c9b8]">
              Payments secured by Stripe
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
