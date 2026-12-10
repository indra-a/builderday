"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Avatar, MissionNode, WorldCard, XpBar } from "@/components/ui";
import { getWorldsView, type WorldsView } from "./data";

export default function WorldsPage() {
  const [view, setView] = useState<WorldsView | null>(null);
  useEffect(() => {
    getWorldsView().then(setView);
  }, []);
  if (!view)
    return <main className="mx-auto w-full max-w-md flex-1 px-4 pt-6 text-xl font-black">Loading your worlds…</main>;
  const { profile, worlds } = view;
  if (worlds.length === 0)
    return (
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-6 text-xl font-black">
        Could not load missions. Check your internet and try again.
      </main>
    );
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pb-10 pt-4">
      <header className="flex items-center gap-3 rounded-3xl bg-white p-3 shadow-[0_4px_0_var(--color-ink-100)] border-2 border-ink-100">
        <Avatar avatar={profile.avatar} label={profile.nickname} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-black">{profile.nickname}</p>
          <p className="text-sm font-extrabold text-brand-700">Level {profile.level}</p>
          <XpBar xp={profile.xp} />
        </div>
        <Link
          href="/badges"
          aria-label="My badges"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sun-400 text-2xl focus-visible:outline-4 focus-visible:outline-brand-500"
        >
          <span aria-hidden="true">🏅</span>
        </Link>
      </header>

      <h1 className="mt-6 text-3xl font-black">Pick your world</h1>
      <div className="mt-4 flex flex-col gap-5">
        {worlds.map((w) => (
          <WorldCard
            key={w.name}
            title={w.name}
            skill={w.skill}
            emoji={w.emoji}
            color={w.color}
            locked={w.locked}
            stars={w.stars}
            maxStars={w.maxStars}
          >
            {w.missions.map((mv, i) => (
              <MissionNode
                key={mv.mission.id}
                id={mv.mission.id}
                title={mv.mission.title}
                stars={mv.stars}
                done={mv.done}
                locked={mv.locked}
                index={i + 1}
              />
            ))}
          </WorldCard>
        ))}
      </div>
    </main>
  );
}
