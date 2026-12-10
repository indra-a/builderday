export function XpBar({ xp, className = "" }: { xp: number; className?: string }) {
  const into = xp % 100;
  return (
    <div className={className}>
      <div
        role="progressbar"
        aria-label="XP to next level"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={into}
        className="h-4 w-full overflow-hidden rounded-full bg-ink-100"
      >
        <div
          className="h-full rounded-full bg-sun-400 transition-[width] duration-500"
          style={{ width: `${into}%` }}
        />
      </div>
      <p className="mt-1 text-sm font-bold text-ink-500">{into} / 100 XP</p>
    </div>
  );
}
