import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "success" | "ghost";

const styles: Record<Variant, string> = {
  primary: "bg-brand-500 text-white shadow-[0_5px_0_var(--color-brand-700)]",
  secondary: "bg-white text-brand-700 border-2 border-ink-100 shadow-[0_5px_0_var(--color-ink-100)]",
  success: "bg-mint-500 text-white shadow-[0_5px_0_#146b49]",
  ghost: "bg-transparent text-brand-700",
};

const base =
  "inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-lg font-extrabold transition-transform active:translate-y-1 active:shadow-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-sun-500 disabled:opacity-50 disabled:pointer-events-none";

type CommonProps = { variant?: Variant; className?: string; children: ReactNode };

export function Button({
  variant = "primary",
  className = "",
  children,
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`${base} ${styles[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  className = "",
  children,
}: CommonProps & { href: string }) {
  return (
    <Link href={href} className={`${base} ${styles[variant]} ${className}`}>
      {children}
    </Link>
  );
}
