/** Badge tile. `icon` is an emoji. */
export function Badge({
  title,
  description,
  icon,
  earned,
}: {
  title: string;
  description: string;
  icon: string;
  earned: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center rounded-3xl border-2 p-3 text-center ${
        earned
          ? "border-sun-400 bg-white shadow-[0_4px_0_var(--color-sun-400)]"
          : "border-ink-100 bg-ink-100/50"
      }`}
    >
      <span
        role="img"
        aria-label={earned ? `${title} badge, earned` : `${title} badge, locked`}
        className={`flex h-16 w-16 items-center justify-center rounded-full text-4xl ${
          earned ? "bg-sun-400/30" : "bg-ink-100 opacity-70"
        }`}
      >
        {earned ? icon : "🔒"}
      </span>
      <p className={`mt-2 text-base font-extrabold ${earned ? "" : "text-ink-500"}`}>{title}</p>
      <p className="text-sm font-semibold text-ink-500">{description}</p>
    </div>
  );
}
