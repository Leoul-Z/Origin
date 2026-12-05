import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { OriginNavbar } from "@/ui/components/OriginNavbar";
import { Spinner } from "@/ui/components/Skeletons";

export default function OriginRegister() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register({ username, email, phone, password });
      navigate("/", { replace: true });
    } catch (err) {
      const fieldErrors = err.details
        ? Object.values(err.details).flat().join(" ")
        : "";
      setError(fieldErrors || err.message || "Unable to create account");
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
              Create your account
            </h1>
            <span className="font-['Manrope'] text-[15px] font-[500] leading-[22px] text-[#6b675c]">
              Book flights and rooms together, and keep every trip in one place.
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
                htmlFor="reg-username"
                className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]"
              >
                Username
              </label>
              <input
                id="reg-username"
                className="h-11 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[500] text-[#0b3d2e] outline-none placeholder:text-[#a3a3a3] focus:border-[#34c77b]"
                placeholder="selam_t"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={3}
                type="text"
              />
            </div>

            <div className="flex w-full flex-col items-start gap-1.5">
              <label
                htmlFor="reg-email"
                className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]"
              >
                Email
              </label>
              <input
                id="reg-email"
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
                htmlFor="reg-phone"
                className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]"
              >
                Phone
              </label>
              <input
                id="reg-phone"
                className="h-11 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[500] text-[#0b3d2e] outline-none placeholder:text-[#a3a3a3] focus:border-[#34c77b]"
                placeholder="+251 91 234 5678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                minLength={6}
                type="tel"
              />
            </div>

            <div className="flex w-full flex-col items-start gap-1.5">
              <label
                htmlFor="reg-password"
                className="font-['Manrope'] text-[13px] font-[700] text-[#0b3d2e]"
              >
                Password
              </label>
              <input
                id="reg-password"
                className="h-11 w-full rounded-[10px] border border-solid border-[#e2dccd] bg-[#ffffff] px-3 font-['Manrope'] text-[15px] font-[500] text-[#0b3d2e] outline-none placeholder:text-[#a3a3a3] focus:border-[#34c77b]"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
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
            <span>{submitting ? "Creating account..." : "Create account"}</span>
          </button>

          <div className="flex w-full items-center justify-center gap-1 border-t border-solid border-[#ede7da] pt-5">
            <span className="font-['Manrope'] text-[14px] font-[500] text-[#6b675c]">
              Already have an account?
            </span>
            <Link
              to="/login"
              className="font-['Manrope'] text-[14px] font-[800] text-[#1f7a4d] hover:text-[#0b3d2e]"
            >
              Log in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
