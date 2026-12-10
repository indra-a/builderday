"use client";

import { useEffect } from "react";

export function Toast({
  message,
  onDone,
  durationMs = 3000,
}: {
  message: string;
  onDone?: () => void;
  durationMs?: number;
}) {
  useEffect(() => {
    if (!onDone) return;
    const t = setTimeout(onDone, durationMs);
    return () => clearTimeout(t);
  }, [onDone, durationMs]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-in fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-foreground px-4 py-3 text-center text-base font-extrabold text-white shadow-lg"
    >
      {message}
    </div>
  );
}
