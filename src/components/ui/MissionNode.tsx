import Link from "next/link";
import { StarRating } from "./StarRating";

type Props = {
  id: string;
  title: string;
  stars: 0 | 1 | 2 | 3;
  done: boolean;
  locked: boolean;
  index: number;
};

export function MissionNode({ id, title, stars, done, locked, index }: Props) {
  const circle = locked
    ? "bg-ink-100 text-ink-500"
    : done
      ? "bg-mint-500 text-white shadow-[0_4px_0_#146b49]"
      : "bg-brand-500 text-white shadow-[0_4px_0_var(--color-brand-700)]";
  const inner = (
    <>
      <span
        aria-hidden="true"
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-black ${circle}`}
      >
        {locked ? "🔒" : index}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className={`text-base font-extrabold ${locked ? "text-ink-500" : ""}`}>{title}</span>
        {locked ? (
          <span className="text-sm font-semibold text-ink-500">Locked</span>
        ) : (
          <StarRating stars={stars} size={20} />
        )}
      </span>
    </>
  );
  const cls = "flex min-h-14 items-center gap-3 rounded-2xl p-1";
  if (locked) return <div className={cls} aria-disabled="true">{inner}</div>;
  return (
    <Link
      href={`/mission/${id}`}
      className={`${cls} focus-visible:outline-4 focus-visible:outline-sun-500 active:scale-[0.98]`}
    >
      {inner}
    </Link>
  );
}
