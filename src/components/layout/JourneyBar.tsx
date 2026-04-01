import React, { useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";

const PHASES = [
  { id: 1, label: "Details",   routes: ["/entry", "/eligibility-details"] },
  { id: 2, label: "Checking",  routes: ["/eligibility-check"] },
  { id: 3, label: "Offer",     routes: ["/offer", "/bank-statement", "/other-offers"] },
  { id: 4, label: "Agreement", routes: ["/kfs"] },
  { id: 5, label: "KYC",       routes: ["/aadhaar-intro", "/digilocker", "/selfie"] },
  { id: 6, label: "AutoPay",   routes: ["/mandate-setup"] },
  { id: 7, label: "Confirm",   routes: ["/confirm-transaction"] },
  { id: 8, label: "Done",      routes: ["/success"] },
];

function getCurrentPhase(pathname: string): number {
  for (const phase of PHASES) {
    if (phase.routes.some((r) => pathname.startsWith(r))) return phase.id;
  }
  return 1;
}

export function JourneyBar() {
  const { pathname } = useLocation();
  const current = getCurrentPhase(pathname);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll active phase into view
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const activeEl = el.querySelector("[data-active='true']") as HTMLElement;
    if (activeEl) {
      const offset = activeEl.offsetLeft - el.clientWidth / 2 + activeEl.offsetWidth / 2;
      el.scrollTo({ left: offset, behavior: "smooth" });
    }
  }, [current]);

  return (
    <div className="bg-white border-b border-stone-100">
      <div
        ref={scrollRef}
        className="flex items-center gap-0 overflow-x-auto no-scrollbar px-4 py-2.5"
      >
        {PHASES.map((phase, idx) => {
          const isComplete = phase.id < current;
          const isActive = phase.id === current;
          const isFuture = phase.id > current;

          return (
            <React.Fragment key={phase.id}>
              <div
                data-active={isActive ? "true" : "false"}
                className="flex items-center gap-1 shrink-0"
              >
                {/* Node */}
                <div
                  className={[
                    "w-4 h-4 rounded-full flex items-center justify-center shrink-0",
                    isComplete ? "bg-stone-800" : "",
                    isActive ? "bg-primary" : "",
                    isFuture ? "border border-stone-300" : "",
                  ].join(" ")}
                >
                  {isComplete && (
                    <svg viewBox="0 0 10 10" className="w-2.5 h-2.5">
                      <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {isActive && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>

                {/* Label */}
                <span
                  className={[
                    "text-[11px] tracking-[0.2px]",
                    isComplete ? "text-stone-500 font-normal" : "",
                    isActive ? "text-stone-900 font-semibold" : "",
                    isFuture ? "text-stone-300 font-normal" : "",
                  ].join(" ")}
                >
                  {phase.label}
                </span>
              </div>

              {/* Connector */}
              {idx < PHASES.length - 1 && (
                <div
                  className={[
                    "h-px mx-2 w-4 shrink-0",
                    phase.id < current ? "bg-stone-400" : "bg-stone-200",
                  ].join(" ")}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
