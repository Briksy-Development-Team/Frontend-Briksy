import { useNavigate } from "react-router-dom";
import secondsection from "../../../assets/mobile_app/hero/secondsection.svg";

export default function AppVerifiedPromo() {
  const navigate = useNavigate();

  return (
    <div className="relative flex items-center justify-between gap-4 overflow-hidden rounded-[22px] px-5 py-4 text-white">
      <img
        src={secondsection}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      <div className="relative z-10 min-w-0 flex-1">
        <h3 className="text-[1.125rem] font-semibold leading-snug text-white">
          Verified this week
        </h3>
        <p className="mt-1 text-[0.8125rem] leading-[1.35] text-white/85">
          38 new builders and trades passed licence and insurance checks near you.
        </p>
      </div>

      <button
        type="button"
        onClick={() => navigate("/result")}
        className="relative z-10 shrink-0 cursor-pointer rounded-full bg-cream-soft px-5 py-2.5 text-[0.8125rem] font-medium text-primary-brown transition-all active:scale-95"
      >
        Explore
      </button>
    </div>
  );
}