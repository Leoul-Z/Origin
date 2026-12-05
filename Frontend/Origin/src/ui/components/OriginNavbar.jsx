import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useTrip } from "@/context/TripContext";
import { getInitials } from "@/lib/format";

export function OriginNavbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useTrip();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `font-['Manrope'] text-[14px] font-[700] leading-[20px] transition-colors ${
      isActive ? "text-[#34c77b]" : "text-[#e6f4ec] hover:text-[#34c77b]"
    }`;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-solid border-[#175542] bg-[#0b3d2e]">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-7 w-7 flex-none items-start rounded-full border-[6px] border-solid border-[#34c77b]" />
          <span className="font-['Funnel_Display'] text-[22px] font-[700] leading-[26px] text-[#ffffff]">
            Origin
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/flights" className={navLinkClass}>
            Flights
          </NavLink>
          <NavLink to="/hotels" className={navLinkClass}>
            Hotels
          </NavLink>
          {user && (
            <NavLink to="/trips" className={navLinkClass}>
              My Trips
            </NavLink>
          )}
          {user?.role === "HOTEL_ADMIN" && (
            <NavLink to="/portal" className={navLinkClass}>
              Staff Portal
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          {itemCount > 0 && (
            <Link
              to="/checkout"
              onClick={() => setMenuOpen(false)}
              className="flex h-9 items-center gap-2 rounded-[10px] bg-[#34c77b] px-3 font-['Manrope'] text-[13px] font-[800] text-[#0b3d2e] transition-colors hover:bg-[#5ed597]"
            >
              <span>Checkout</span>
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0b3d2e] px-1.5 text-[11px] font-[800] text-[#ffffff]">
                {itemCount}
              </span>
            </Link>
          )}

          <div className="hidden items-center gap-2 md:flex">
            {!user ? (
              <>
                <Link
                  to="/login"
                  className="flex h-9 items-center justify-center rounded-[10px] px-3.5 font-['Manrope'] text-[14px] font-[700] text-[#ffffff] transition-colors hover:bg-[#175542]"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="flex h-9 items-center justify-center rounded-[10px] bg-[#1f7a4d] px-4 font-['Manrope'] text-[14px] font-[700] text-[#ffffff] transition-colors hover:bg-[#34c77b] hover:text-[#0b3d2e]"
                >
                  Sign up
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-full bg-[#175542] py-1 pl-1.5 pr-3 transition-colors hover:bg-[#1f7a4d]"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#34c77b] font-['Manrope'] text-[12px] font-[800] text-[#0b3d2e]">
                    {getInitials(user.username)}
                  </div>
                  <span className="font-['Manrope'] text-[13px] font-[700] text-[#ffffff]">
                    {user.username}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer rounded-[10px] border border-solid border-[#276b54] px-3 py-1.5 font-['Manrope'] text-[13px] font-[700] text-[#e6f4ec] transition-colors hover:border-[#34c77b] hover:text-[#ffffff]"
                >
                  Log out
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-solid border-[#276b54] text-[#ffffff] md:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="flex flex-col gap-3 border-t border-solid border-[#175542] bg-[#0b3d2e] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-2.5">
            <NavLink
              to="/flights"
              onClick={() => setMenuOpen(false)}
              className={navLinkClass}
            >
              Flights
            </NavLink>
            <NavLink
              to="/hotels"
              onClick={() => setMenuOpen(false)}
              className={navLinkClass}
            >
              Hotels
            </NavLink>
            {user && (
              <NavLink
                to="/trips"
                onClick={() => setMenuOpen(false)}
                className={navLinkClass}
              >
                My Trips
              </NavLink>
            )}
            {user?.role === "HOTEL_ADMIN" && (
              <NavLink
                to="/portal"
                onClick={() => setMenuOpen(false)}
                className={navLinkClass}
              >
                Staff Portal
              </NavLink>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-solid border-[#175542] pt-3">
            {!user ? (
              <div className="flex w-full items-center gap-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-10 flex-1 items-center justify-center rounded-[10px] border border-solid border-[#276b54] font-['Manrope'] text-[14px] font-[700] text-[#ffffff]"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-10 flex-1 items-center justify-center rounded-[10px] bg-[#1f7a4d] font-['Manrope'] text-[14px] font-[700] text-[#ffffff]"
                >
                  Sign up
                </Link>
              </div>
            ) : (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#34c77b] font-['Manrope'] text-[12px] font-[800] text-[#0b3d2e]">
                    {getInitials(user.username)}
                  </div>
                  <span className="font-['Manrope'] text-[13px] font-[700] text-[#ffffff]">
                    {user.username}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer rounded-[10px] border border-solid border-[#276b54] px-3 py-1.5 font-['Manrope'] text-[13px] font-[700] text-[#e6f4ec]"
                >
                  Log out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
