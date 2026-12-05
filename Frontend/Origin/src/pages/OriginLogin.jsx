import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { OriginNavbar } from "@/ui/components/OriginNavbar";
import { Spinner } from "@/ui/components/Skeletons";

export default function OriginLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await login({ email, password });
      const fallback = res.user.role === "HOTEL_ADMIN" ? "/portal" : "/";
      navigate(location.state?.from || fallback, { replace: true });
    } catch (err) {
      setError(err.message || "Unable to log in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-start bg-[#f5f1e8]">
      <OriginNavbar />
      <div className="flex w-full grow flex-col items-center justify-center px-5 py-16 mobile:justify-start mobile:py-10">
        <form
          onSubmit={handleSubmit}
          className="flex w-full max-w-[440px] flex-col items-start gap-6 rounded-[18px] border border-solid border-[#e2dccd] bg-[#ffffff] px-8 py-9 mobile:px-5 mobile:py-7"
        >
          <div className="flex flex-col items-start gap-2">
            <h1 className="font-['Funnel_Display'] text-[30px] font-[700] leading-[36px] tracking-[-0.02em] text-[#0b3d2e]">
              Welcome back
            </h1>
            <span className="font-['Manrope'] text-[15px] font-[500] leading-[22px] text-[#6b675c]">
              Log in to see your trips and finish a booking.
            </span>
          </div>

          {error && (
            <div className="w-full rounded-[10px] border border-solid border-[#f4b7b0] bg-[#fdecea] px-3.5 py-2.5 font-['Manrope'] text-[13px] font-[600] text-[#a8352a]">
              {error}
            </div>
          )}

          <div className="flex w-full flex-col items-start gap-4">
            <div className="flex w-full flex-col items-start gap-1.5">
              <label
                htmlFor="login-email"
                className="font-['Manrope'] text-[13px] font-[700] leading-[18px] text-[#0b3d2e]"
              >
                Email
              </label>
              <input
                id="login-email"
                className="h-11 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[500] text-[#0b3d2e] outline-none placeholder:text-[#a3a3a3] focus:border-[#34c77b]"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                type="email"
              />
            </div>

            <div className="flex w-full flex-col items-start gap-1.5">
              <label
                htmlFor="login-password"
                className="font-['Manrope'] text-[13px] font-[700] leading-[18px] text-[#0b3d2e]"
              >
                Password
              </label>
              <input
                id="login-password"
                className="h-11 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[500] text-[#0b3d2e] outline-none placeholder:text-[#a3a3a3] focus:border-[#34c77b]"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                type="password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#1f7a4d] font-['Manrope'] text-[15px] font-[800] text-[#ffffff] transition-colors hover:bg-[#0b3d2e] disabled:opacity-60"
          >
            {submitting && <Spinner />}
            <span>{submitting ? "Logging in..." : "Log in"}</span>
          </button>

          <div className="flex w-full items-center justify-center gap-1 border-t border-solid border-[#ede7da] pt-5">
            <span className="font-['Manrope'] text-[14px] font-[500] text-[#6b675c]">
              New to Origin?
            </span>
            <Link
              to="/register"
              className="font-['Manrope'] text-[14px] font-[800] text-[#1f7a4d] hover:text-[#0b3d2e]"
            >
              Create an account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
