import React from "react";

interface CrystalLogoProps {
  variant?: "light" | "dark";
  showSubtitle?: boolean;
}

export function CrystalLogo({ variant = "dark", showSubtitle = true }: CrystalLogoProps) {
  const textColor = variant === "light" ? "text-white" : "text-navy-900";
  const subColor = variant === "light" ? "text-slate-300" : "text-slate-500";

  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500 to-navy-800 shadow-sm ring-1 ring-white/15">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-white"
        >
          <path
            d="M12 2L20 9.5L12 22L4 9.5L12 2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M4 9.5H20M12 2V22"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeOpacity="0.65"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`text-base font-semibold tracking-tight ${textColor}`}>
          Crystal<span className="text-electric-500">Pulse</span>
        </div>
        {showSubtitle && (
          <div className={`text-[11px] font-medium tracking-wide uppercase ${subColor}`}>
            Crystal Group
          </div>
        )}
      </div>
    </div>
  );
}
