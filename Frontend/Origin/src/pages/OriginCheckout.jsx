import { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { useTrip } from "@/context/TripContext";
import { formatShortDate, formatTime, formatUsd } from "@/lib/format";
import { OriginNavbar } from "@/ui/components/OriginNavbar";
import { Spinner } from "@/ui/components/Skeletons";

export default function OriginCheckout() {
  const { user } = useAuth();
  const { flight, stay, totalAmount, clearFlight, clearStay } = useTrip();

  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [bornOn, setBornOn] = useState("1995-01-01");
  const [gender, setGender] = useState("m");
  const [email, setEmail] = useState(user?.email || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {};
      if (stay) {
        payload.hotelStay = {
          roomId: stay.room.id,
          checkIn: stay.checkIn,
          checkOut: stay.checkOut,
        };
      }
      if (flight) {
        payload.flight = {
          duffelOfferId: flight.id,
          tripType: flight.tripType,
          passengers: [
            {
              given_name: givenName,
              family_name: familyName,
              born_on: bornOn,
              gender,
              email,
              phone_number: phoneNumber,
            },
          ],
        };
      }

      const res = await apiFetch("/bookings/checkout", {
        method: "POST",
        body: payload,
      });

      if (res?.sessionUrl) {
        window.location.href = res.sessionUrl;
      }
    } catch (err) {
      setError(err.message || "Unable to start checkout");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-[#f5f1e8]">
      <OriginNavbar />
      <div className="flex w-full max-w-[1120px] flex-col items-start gap-8 px-10 py-12 mobile:px-5 mobile:py-8">
        <div className="flex flex-col items-start gap-1">
          <h1 className="font-['Funnel_Display'] text-[38px] font-[700] leading-[44px] tracking-[-0.02em] text-[#0b3d2e] mobile:text-[30px]">
            Review &amp; pay
          </h1>
          <span className="font-['Manrope'] text-[15px] font-[500] text-[#6b675c]">
            Prices are verified on the server before Stripe Checkout opens.
          </span>
        </div>

        {!flight && !stay ? (
          <div className="flex w-full flex-col items-center gap-4 rounded-[18px] border border-solid border-[#e2dccd] bg-[#ffffff] px-6 py-12 text-center">
            <span className="font-['Funnel_Display'] text-[24px] font-[700] text-[#0b3d2e]">
              Your trip is empty
            </span>
            <span className="max-w-[420px] font-['Manrope'] text-[15px] font-[500] text-[#6b675c]">
              Pick a flight, a hotel room, or both to check out in one payment.
            </span>
            <div className="mt-2 flex items-center gap-3">
              <Link
                to="/flights"
                className="flex h-10 items-center rounded-[10px] bg-[#1f7a4d] px-5 font-['Manrope'] text-[14px] font-[700] text-[#ffffff] hover:bg-[#0b3d2e]"
              >
                Browse flights
              </Link>
              <Link
                to="/hotels"
                className="flex h-10 items-center rounded-[10px] border border-solid border-[#1f7a4d] px-5 font-['Manrope'] text-[14px] font-[700] text-[#1f7a4d] hover:bg-[#e6f4ec]"
              >
                Browse hotels
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleCheckout}
            className="flex w-full items-start gap-8 mobile:flex-col"
          >
            <div className="flex grow flex-col items-start gap-6">
              {flight && (
                <div className="flex w-full flex-col items-start gap-4 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] p-6">
                  <div className="flex w-full items-center justify-between">
                    <span className="font-['Funnel_Display'] text-[20px] font-[700] text-[#0b3d2e]">
                      Selected flight
                    </span>
                    <button
                      type="button"
                      onClick={clearFlight}
                      className="cursor-pointer font-['Manrope'] text-[13px] font-[700] text-[#a8352a]"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex w-full items-center justify-between rounded-[10px] bg-[#f5f1e8] px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-['Manrope'] text-[15px] font-[700] text-[#0b3d2e]">
                        {flight.slices?.[0]?.origin} →{" "}
                        {flight.slices?.[0]?.destination} ·{" "}
                        {flight.owner?.name}
                      </span>
                      <span className="font-['Manrope'] text-[13px] font-[500] text-[#6b675c]">
                        Departs{" "}
                        {formatTime(
                          flight.slices?.[0]?.segments?.[0]?.departingAt,
                        )}
                      </span>
                    </div>
                    <span className="font-['Funnel_Display'] text-[20px] font-[700] text-[#0b3d2e]">
                      {formatUsd(flight.totalAmount, { decimals: 2 })}
                    </span>
                  </div>

                  <div className="grid w-full grid-cols-2 gap-4 pt-2 mobile:grid-cols-1">
                    <div className="flex flex-col gap-1.5">
                      <span className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]">
                        First name
                      </span>
                      <input
                        className="h-11 rounded-[10px] border border-solid border-[#e2dccd] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                        value={givenName}
                        onChange={(e) => setGivenName(e.target.value)}
                        required
                        type="text"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]">
                        Last name
                      </span>
                      <input
                        className="h-11 rounded-[10px] border border-solid border-[#e2dccd] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                        value={familyName}
                        onChange={(e) => setFamilyName(e.target.value)}
                        required
                        type="text"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]">
                        Date of birth
                      </span>
                      <input
                        className="h-11 rounded-[10px] border border-solid border-[#e2dccd] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                        value={bornOn}
                        onChange={(e) => setBornOn(e.target.value)}
                        required
                        type="date"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]">
                        Gender
                      </span>
                      <select
                        className="h-11 rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                      >
                        <option value="m">Male</option>
                        <option value="f">Female</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]">
                        Passenger email
                      </span>
                      <input
                        className="h-11 rounded-[10px] border border-solid border-[#e2dccd] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        type="email"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]">
                        Phone
                      </span>
                      <input
                        className="h-11 rounded-[10px] border border-solid border-[#e2dccd] px-3 font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e] outline-none focus:border-[#34c77b]"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        required
                        type="tel"
                      />
                    </div>
                  </div>
                </div>
              )}

              {stay && (
                <div className="flex w-full flex-col items-start gap-4 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] p-6">
                  <div className="flex w-full items-center justify-between">
                    <span className="font-['Funnel_Display'] text-[20px] font-[700] text-[#0b3d2e]">
                      Selected hotel stay
                    </span>
                    <button
                      type="button"
                      onClick={clearStay}
                      className="cursor-pointer font-['Manrope'] text-[13px] font-[700] text-[#a8352a]"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex w-full items-center justify-between rounded-[10px] bg-[#f5f1e8] px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-['Manrope'] text-[15px] font-[700] text-[#0b3d2e]">
                        {stay.hotel.name} · Room {stay.room.roomNumber} (
                        {stay.room.type})
                      </span>
                      <span className="font-['Manrope'] text-[13px] font-[500] text-[#6b675c]">
                        {formatShortDate(stay.checkIn)} –{" "}
                        {formatShortDate(stay.checkOut)} · {stay.nights}{" "}
                        {stay.nights === 1 ? "night" : "nights"}
                      </span>
                    </div>
                    <span className="font-['Funnel_Display'] text-[20px] font-[700] text-[#0b3d2e]">
                      {formatUsd(stay.priceTotal, { decimals: 2 })}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="sticky top-24 flex w-88 flex-none flex-col items-start gap-5 rounded-[18px] border border-solid border-[#e2dccd] bg-[#ffffff] p-6 mobile:static mobile:w-full">
              <span className="font-['Funnel_Display'] text-[22px] font-[700] text-[#0b3d2e]">
                Order summary
              </span>

              <div className="flex w-full flex-col gap-2.5 border-t border-solid border-[#ede7da] pt-4 font-['Manrope'] text-[14px]">
                {flight && (
                  <div className="flex justify-between text-[#0b3d2e]">
                    <span>Flight</span>
                    <span className="font-[700]">
                      {formatUsd(flight.totalAmount, { decimals: 2 })}
                    </span>
                  </div>
                )}
                {stay && (
                  <div className="flex justify-between text-[#0b3d2e]">
                    <span>Hotel ({stay.nights} nights)</span>
                    <span className="font-[700]">
                      {formatUsd(stay.priceTotal, { decimals: 2 })}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex w-full items-baseline justify-between border-t border-solid border-[#ede7da] pt-4">
                <span className="font-['Manrope'] text-[15px] font-[700] text-[#0b3d2e]">
                  Total (USD)
                </span>
                <span className="font-['Funnel_Display'] text-[28px] font-[700] text-[#0b3d2e]">
                  {formatUsd(totalAmount, { decimals: 2 })}
                </span>
              </div>

              {error && (
                <div className="w-full rounded-[10px] border border-solid border-[#f4b7b0] bg-[#fdecea] px-3 py-2 font-['Manrope'] text-[13px] font-[600] text-[#a8352a]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#1f7a4d] font-['Manrope'] text-[15px] font-[800] text-[#ffffff] transition-colors hover:bg-[#0b3d2e] disabled:opacity-60"
              >
                {submitting && <Spinner />}
                <span>{submitting ? "Preparing Stripe..." : "Pay with Stripe"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
