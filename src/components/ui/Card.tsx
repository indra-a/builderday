import type { HTMLAttributes } from "react";

export function Card({ className = "", ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-3xl border-2 border-ink-100 bg-white p-4 shadow-[0_4px_0_var(--color-ink-100)] ${className}`}
      {...rest}
    />
  );
}
