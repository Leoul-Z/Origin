import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { apiFetch } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { useTrip } from "@/context/TripContext";
import { formatShortDate, formatUsd, getInitials } from "@/lib/format";
import { OriginNavbar } from "@/ui/components/OriginNavbar";
import { Spinner } from "@/ui/components/Skeletons";

export default function OriginProfile() {
  const { user, updateProfile } = useAuth();
  const { flight, stay, itemCount, totalAmount } = useTrip();

  const { data: bookingsData } = useQuery({
    queryKey: ["bookings"],
    queryFn: () => apiFetch("/bookings"),
    retry: false,
  });

  const bookings = bookingsData?.bookings ?? [];
  const upcomingCount = bookings.filter((b) =>
    ["CONFIRMED", "PENDING"].includes(b.status),
  ).length;

  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const isDirty =
    username !== (user?.username || "") ||
    email !== (user?.email || "") ||
    phone !== (user?.phone || "");

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    setSavingProfile(true);
    try {
      await updateProfile({ username, email, phone });
      setProfileMsg("Your account details have been saved.");
    } catch (err) {
      const details = err.details
        ? Object.values(err.details).flat().join(" ")
        : "";
      setProfileErr(details || err.message || "Unable to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-[#f5f1e8]">
      <OriginNavbar />

      <div className="w-full bg-[#0b3d2e] px-10 pt-10 pb-20 mobile:px-5 mobile:pt-8 mobile:pb-16">
        <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-6 mobile:flex-col mobile:items-start">
          <div className="flex items-center gap-5 mobile:gap-4">
            <div className="flex h-20 w-20 flex-none items-center justify-center rounded-full border-4 border-solid border-[#34c77b] bg-[#175542] font-['Funnel_Display'] text-[28px] font-[700] text-[#ffffff] shadow-lg mobile:h-16 mobile:w-16 mobile:text-[22px]">
              {getInitials(user?.username)}
            </div>
            <div className="flex flex-col items-start gap-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-['Funnel_Display'] text-[34px] font-[700] leading-[38px] tracking-[-0.02em] text-[#ffffff] mobile:text-[26px]">
                  {user?.username}
                </h1>
                <span className="rounded-full bg-[#34c77b] px-3 py-0.5 font-['Manrope'] text-[11px] font-[800] uppercase tracking-wide text-[#0b3d2e]">
                  {user?.role === "HOTEL_ADMIN" ? "Hotel Staff" : "Traveler"}
                </span>
              </div>
              <span className="font-['Manrope'] text-[14px] font-[500] text-[#a9c9b8]">
                {user?.email} · {user?.phone}
              </span>
              <span className="font-['Manrope'] text-[12px] font-[600] text-[#7fb399]">
                Member since {formatShortDate(user?.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 mobile:w-full">
            <Link
              to="/trips"
              className="flex h-10 items-center justify-center rounded-[10px] border border-solid border-[#276b54] bg-[#175542] px-4 font-['Manrope'] text-[14px] font-[700] text-[#ffffff] transition-colors hover:border-[#34c77b] mobile:flex-1"
            >
              My Trips
            </Link>
            <Link
              to="/flights"
              className="flex h-10 items-center justify-center rounded-[10px] bg-[#34c77b] px-4 font-['Manrope'] text-[14px] font-[800] text-[#0b3d2e] transition-colors hover:bg-[#5ed597] mobile:flex-1"
            >
              Book a trip
            </Link>
            {user?.role === "HOTEL_ADMIN" && (
              <Link
                to="/portal"
                className="flex h-10 items-center justify-center rounded-[10px] bg-[#e8b04b] px-4 font-['Manrope'] text-[14px] font-[800] text-[#0b3d2e] transition-colors hover:opacity-90 mobile:w-full"
              >
                Staff Portal
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto -mt-10 flex w-full max-w-[1120px] flex-col items-start gap-8 px-10 pb-16 mobile:-mt-8 mobile:px-5 mobile:pb-12">
        <div className="flex w-full flex-col items-start gap-8 lg:flex-row">
          <aside className="flex w-full flex-col gap-5 lg:w-80 lg:flex-none">
            <div className="flex flex-col gap-4 rounded-[18px] border border-solid border-[#e2dccd] bg-[#ffffff] p-6 shadow-[0px_12px_32px_-20px_#0b3d2e44]">
              <span className="font-['Funnel_Display'] text-[18px] font-[700] text-[#0b3d2e]">
                Travel summary
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-0.5 rounded-[12px] bg-[#f5f1e8] p-3.5">
                  <span className="font-['Funnel_Display'] text-[26px] font-[700] text-[#0b3d2e]">
                    {bookings.length}
                  </span>
                  <span className="font-['Manrope'] text-[12px] font-[600] text-[#6b675c]">
                    Total trips
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 rounded-[12px] bg-[#e6f4ec] p-3.5">
                  <span className="font-['Funnel_Display'] text-[26px] font-[700] text-[#1f7a4d]">
                    {upcomingCount}
                  </span>
                  <span className="font-['Manrope'] text-[12px] font-[600] text-[#1f7a4d]">
                    Upcoming
                  </span>
                </div>
              </div>
              <Link
                to="/trips"
                className="font-['Manrope'] text-[13px] font-[700] text-[#1f7a4d] hover:text-[#0b3d2e]"
              >
                View all bookings →
              </Link>
            </div>

            {itemCount > 0 && (
              <div className="flex flex-col gap-3 rounded-[18px] border border-solid border-[#9fd9b8] bg-[#e6f4ec] p-6">
                <div className="flex items-center justify-between">
                  <span className="font-['Funnel_Display'] text-[18px] font-[700] text-[#0b3d2e]">
                    Pending trip
                  </span>
                  <span className="rounded-full bg-[#1f7a4d] px-2.5 py-0.5 font-['Manrope'] text-[11px] font-[800] text-[#ffffff]">
                    {itemCount} {itemCount === 1 ? "item" : "items"}
                  </span>
                </div>
                <div className="flex flex-col gap-1 font-['Manrope'] text-[13px] font-[600] text-[#0b3d2e]">
                  {flight && (
                    <span>
                      ✈ {flight.slices?.[0]?.origin} →{" "}
                      {flight.slices?.[0]?.destination}
                    </span>
                  )}
                  {stay && (
                    <span>
                      🏨 {stay.hotel?.name} · Room {stay.room?.roomNumber}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-solid border-[#bfe4cf] pt-3">
                  <span className="font-['Funnel_Display'] text-[20px] font-[700] text-[#0b3d2e]">
                    {formatUsd(totalAmount, { decimals: 2 })}
                  </span>
                  <Link
                    to="/checkout"
                    className="flex h-9 items-center rounded-[10px] bg-[#1f7a4d] px-4 font-['Manrope'] text-[13px] font-[800] text-[#ffffff] hover:bg-[#0b3d2e]"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </aside>

          <div className="flex w-full grow flex-col gap-6">
            <form
              onSubmit={handleProfileSubmit}
              className="flex flex-col gap-5 rounded-[18px] border border-solid border-[#e2dccd] bg-[#ffffff] p-7 shadow-[0px_12px_32px_-20px_#0b3d2e44] mobile:p-5"
            >
              <div className="flex items-start justify-between gap-4 border-b border-solid border-[#ede7da] pb-4">
                <div className="flex flex-col gap-1">
                  <h2 className="font-['Funnel_Display'] text-[22px] font-[700] text-[#0b3d2e]">
                    Personal information
                  </h2>
                  <span className="font-['Manrope'] text-[13px] font-[500] text-[#6b675c]">
                    Used on your bookings and hotel check-in details.
                  </span>
                </div>
                {isDirty && (
                  <span className="rounded-full bg-[#fef6e4] px-2.5 py-0.5 font-['Manrope'] text-[11px] font-[700] text-[#9b6a12]">
                    Unsaved changes
                  </span>
                )}
              </div>

              {profileMsg && (
                <div className="rounded-[10px] border border-solid border-[#9fd9b8] bg-[#e6f4ec] px-4 py-3 font-['Manrope'] text-[13px] font-[600] text-[#1f7a4d]">
                  {profileMsg}
                </div>
              )}
              {profileErr && (
                <div className="rounded-[10px] border border-solid border-[#f4b7b0] bg-[#fdecea] px-4 py-3 font-['Manrope'] text-[13px] font-[600] text-[#a8352a]">
                  {profileErr}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="profile-username"
                    className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]"
                  >
                    Username
                  </label>
                  <input
                    id="profile-username"
                    className="h-11 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#faf8f3] px-3.5 font-['Manrope'] text-[15px] font-[600] text-[#0b3d2e] outline-none transition-colors focus:border-[#34c77b] focus:bg-[#ffffff]"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    minLength={3}
                    type="text"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="profile-phone"
                    className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]"
                  >
                    Phone number
                  </label>
                  <input
                    id="profile-phone"
                    className="h-11 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#faf8f3] px-3.5 font-['Manrope'] text-[15px] font-[600] text-[#0b3d2e] outline-none transition-colors focus:border-[#34c77b] focus:bg-[#ffffff]"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    minLength={6}
                    type="tel"
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label
                    htmlFor="profile-email"
                    className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]"
                  >
                    Email address
                  </label>
                  <input
                    id="profile-email"
                    className="h-11 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#faf8f3] px-3.5 font-['Manrope'] text-[15px] font-[600] text-[#0b3d2e] outline-none transition-colors focus:border-[#34c77b] focus:bg-[#ffffff]"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    type="email"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-solid border-[#ede7da] pt-4">
                {isDirty && (
                  <button
                    type="button"
                    onClick={() => {
                      setUsername(user?.username || "");
                      setEmail(user?.email || "");
                      setPhone(user?.phone || "");
                      setProfileErr("");
                      setProfileMsg("");
                    }}
                    className="h-10 cursor-pointer rounded-[10px] px-4 font-['Manrope'] text-[14px] font-[700] text-[#6b675c] hover:text-[#0b3d2e]"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="submit"
                  disabled={savingProfile || !isDirty}
                  className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#1f7a4d] px-6 font-['Manrope'] text-[14px] font-[800] text-[#ffffff] transition-colors hover:bg-[#0b3d2e] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingProfile && <Spinner />}
                  <span>{savingProfile ? "Saving..." : "Save changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
