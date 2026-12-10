import { Suspense } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui";
import { getBadgesView } from "../worlds/data";

async function BadgesContent() {
  const badges = await getBadgesView();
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

export default function BadgesPage() {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-md flex-1 px-4 pt-6 text-xl font-black">Loading your badges…</main>}>
      <BadgesContent />
    </Suspense>
  );
}
