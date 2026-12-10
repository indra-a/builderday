import type { ReactNode } from "react";

export function WorldCard({
  title,
  skill,
  emoji,
  color,
  locked,
  stars,
  maxStars,
  children,
}: {
  title: string;
  skill: string;
  emoji: string;
  color: string; // tailwind bg class for the header band
  locked: boolean;
  stars: number;
  maxStars: number;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={`${title}${locked ? " (locked)" : ""}`}
      className={`overflow-hidden rounded-3xl border-2 border-ink-100 bg-white ${
        locked ? "" : "shadow-[0_4px_0_var(--color-ink-100)]"
      }`}
    >
      <header className={`flex items-center gap-3 p-4 ${locked ? "bg-ink-100 text-ink-500" : `${color} text-white`}`}>
        <span aria-hidden="true" className="text-4xl">{locked ? "🔒" : emoji}</span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-black leading-tight">{title}</h2>
          <p className="text-sm font-bold">{skill}</p>
        </div>
        {!locked && (
          <span className="rounded-full bg-black/20 px-3 py-1 text-sm font-extrabold">
            ★ {stars}/{maxStars}
          </span>
        )}
      </header>
      <div className="flex flex-col gap-1 p-3">
        {locked && (
          <p className="px-1 pb-1 text-sm font-bold text-ink-500">Finish the world above to unlock!</p>
        )}
        {children}
      </div>
    </section>
  );
}
