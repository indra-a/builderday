"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui";
import { getBadgesView, type BadgeView } from "../worlds/data";

export default function BadgesPage() {
  const [badges, setBadges] = useState<BadgeView[] | null>(null);
  useEffect(() => {
    getBadgesView().then(setBadges);
  }, []);
  if (!badges)
    return <main className="mx-auto w-full max-w-md flex-1 px-4 pt-6 text-xl font-black">Loading your badges…</main>;
  const earned = badges.filter((b) => b.earned).length;
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pb-10 pt-4">
      <Link
        href="/worlds"
        className="inline-flex min-h-12 items-center rounded-2xl px-2 text-lg font-extrabold text-brand-700 focus-visible:outline-4 focus-visible:outline-sun-500"
      >
        <span aria-hidden="true">←&nbsp;</span>Worlds
      </Link>
      <h1 className="mt-2 text-3xl font-black">My badges</h1>
      <p className="font-bold text-ink-500">
        {earned} of {badges.length} earned
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {badges.map((b) => (
          <Badge key={b.id} title={b.title} description={b.description} icon={b.icon} earned={b.earned} />
        ))}
      </div>
    </main>
  );
}
