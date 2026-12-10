"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import MeasureStage from "@/components/camera/MeasureStage";
import { Button, Card, LinkButton, StarRating, XpBar } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import type { Calibration, Mission, Profile } from "@/lib/types";
import {
  bestStarsFromAttempts,
  isMissionUnlocked,
  nextMission,
  unitLabel,
} from "@/lib/game";
import {
  fetchAttemptRows,
  fetchMissions,
} from "@/lib/game/missions";
import { finishAttempt, type AttemptResult } from "@/lib/game/persist";

type Step = "loading" | "missing" | "locked" | "brief" | "estimate" | "calibrate" | "measure" | "saving" | "result";

const CAL_KEY = "mathlens.calibration";

function loadCalibration(): Calibration | null {
  try {
    const raw = sessionStorage.getItem(CAL_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Calibration;
    return Number.isFinite(v.pxPerMm) && v.pxPerMm > 0 ? v : null;
  } catch {
    return null;
  }
}

function goal(m: Mission): string {
  const u = unitLabel(m.unit);
  if (m.kind === "guess") return "Guess first, then measure. The closer your guess, the more stars!";
  const what = m.type === "length" ? "length" : m.type === "angle" ? "angle" : "area";
  return `Find something with a ${what} of about ${m.targetValue}${m.unit === "deg" ? "" : " "}${u}.`;
}

export default function MissionFlow({ id }: { id: string }) {
  const [step, setStep] = useState<Step>("loading");
  const [mission, setMission] = useState<Mission | null>(null);
  const [all, setAll] = useState<Mission[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [estimateText, setEstimateText] = useState("");
  const [estimate, setEstimate] = useState<number | null>(null);
  const [cal, setCal] = useState<Calibration | null>(null);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [badgeNames, setBadgeNames] = useState<Record<string, string>>({});
  const submitting = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const missions = await fetchMissions(supabase);
      let prof: Profile | null = null;
      let best = {};
      if (supabase) {
        const user = (await supabase.auth.getUser()).data.user;
        if (user) {
          const { data } = await supabase
            .from("profiles")
            .select("id, nickname, avatar, xp, level")
            .eq("id", user.id)
            .maybeSingle();
          prof = (data as Profile | null) ?? null;
          best = bestStarsFromAttempts(
            (await fetchAttemptRows(supabase, user.id)).map((r) => ({ missionId: r.mission_id, stars: r.stars })),
          );
        }
      }
      if (cancelled) return;
      const m = missions.find((x) => x.id === id) ?? null;
      setAll(missions);
      setProfile(prof);
      setCal(loadCalibration());
      setMission(m);
      if (!m) setStep("missing");
      else if (prof && !isMissionUnlocked(missions, best, id)) setStep("locked");
      else setStep("brief");
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const needsCal = mission !== null && mission.type !== "angle";

  const afterEstimate = () => setStep(needsCal && !cal ? "calibrate" : "measure");

  const handleCalibrated = useCallback((c: Calibration) => {
    setCal(c);
    try {
      sessionStorage.setItem(CAL_KEY, JSON.stringify(c));
    } catch {
      /* ignore */
    }
    setStep("measure");
  }, []);

  const handleResult = useCallback(
    async (value: number, snapshot: Blob | null) => {
      if (!mission || submitting.current) return;
      submitting.current = true;
      setStep("saving");
      const supabase = createClient();
      const res = await finishAttempt({ supabase, profile, mission, engineValue: value, estimate, snapshot });
      if (res.newBadges.length > 0 && supabase) {
        const { data } = await supabase.from("badges").select("id, title").in("id", res.newBadges);
        const names: Record<string, string> = {};
        (data as { id: string; title: string }[] | null)?.forEach((b) => (names[b.id] = b.title));
        setBadgeNames(names);
      }
      if (res.saved) setProfile(res.profile);
      setResult(res);
      setStep("result");
      submitting.current = false;
    },
    [mission, profile, estimate],
  );

  const retry = () => {
    setResult(null);
    setEstimateText("");
    setEstimate(null);
    setStep(mission?.kind === "guess" ? "estimate" : "brief");
  };

  const shell = "mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 pb-10 pt-4";

  if (step === "loading") return <main className={shell}><p className="text-xl font-bold">Loading mission...</p></main>;
  if (step === "missing" || !mission)
    return (
      <main className={shell}>
        <h1 className="text-2xl font-black">Mission not found</h1>
        <LinkButton href="/worlds">Back to worlds</LinkButton>
      </main>
    );
  if (step === "locked")
    return (
      <main className={shell}>
        <h1 className="text-2xl font-black">This world is still locked</h1>
        <p className="font-bold text-ink-500">Finish the missions in the world before it to open this one.</p>
        <LinkButton href="/worlds">Back to worlds</LinkButton>
      </main>
    );

  if (step === "calibrate")
    return (
      <MeasureStage mode="calibrate" calibration={cal} onCalibrated={handleCalibrated} onResult={() => {}} />
    );
  if (step === "measure")
    return (
      <MeasureStage mode={mission.type} calibration={cal} onCalibrated={handleCalibrated} onResult={handleResult} />
    );

  if (step === "saving")
    return <main className={shell}><p className="text-xl font-bold">Scoring...</p></main>;

  if (step === "estimate") {
    const n = Number(estimateText);
    const valid = estimateText.trim() !== "" && Number.isFinite(n) && n > 0;
    const optional = mission.kind === "find";
    return (
      <main className={shell}>
        <h1 className="text-3xl font-black">{optional ? "Guess first (bonus)" : "Make your guess"}</h1>
        <p className="font-bold text-ink-500">
          {optional ? "Want to guess before measuring? It is optional." : "How big do you think it is?"}
        </p>
        <label className="flex items-center gap-2 text-xl font-extrabold">
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={estimateText}
            onChange={(e) => setEstimateText(e.target.value)}
            className="min-h-14 w-full rounded-2xl border-2 border-ink-100 bg-white px-4 text-2xl"
            aria-label={`Your estimate in ${unitLabel(mission.unit)}`}
          />
          <span>{unitLabel(mission.unit)}</span>
        </label>
        <Button
          disabled={!valid}
          onClick={() => {
            setEstimate(n);
            afterEstimate();
          }}
        >
          Lock in my guess
        </Button>
        {optional && (
          <Button
            variant="ghost"
            onClick={() => {
              setEstimate(null);
              afterEstimate();
            }}
          >
            Skip
          </Button>
        )}
      </main>
    );
  }

  if (step === "result" && result) {
    const pct = Number.isFinite(result.errorPct) ? result.errorPct.toFixed(1) : "--";
    const next = nextMission(all, mission.id);
    const msg = result.stars === 3 ? "Amazing!" : result.stars === 2 ? "Great job!" : result.stars === 1 ? "Nice try!" : "So close! Try again.";
    return (
      <main className={shell}>
        <h1 className="text-center text-3xl font-black">{msg}</h1>
        <div className="flex justify-center">
          <StarRating stars={result.stars} size={56} animate />
        </div>
        <Card className="flex flex-col gap-1 text-center">
          <p className="text-lg font-bold">
            You measured {result.measuredDisplay.toFixed(1)} {unitLabel(mission.unit)}
          </p>
          {estimate !== null && (
            <p className="font-bold text-ink-500">
              Your guess: {estimate} {unitLabel(mission.unit)}
            </p>
          )}
          <p className="font-bold text-ink-500">Off by {pct}%</p>
          <p className="text-xl font-black text-brand-700">+{result.xpGained} XP</p>
          {result.saved && <XpBar xp={result.profile.xp} />}
        </Card>
        {result.newBadges.length > 0 && (
          <Card className="text-center">
            <p className="text-lg font-black">New badge!</p>
            {result.newBadges.map((b) => (
              <p key={b} className="font-bold">🏅 {badgeNames[b] ?? b}</p>
            ))}
          </Card>
        )}
        {result.warnings.length > 0 && (
          <p role="status" className="rounded-2xl bg-sun-400/30 p-3 font-bold">
            {result.warnings.join(" ")}
          </p>
        )}
        {next ? <LinkButton href={`/mission/${next.id}`}>Next mission</LinkButton> : <LinkButton href="/worlds">Back to worlds</LinkButton>}
        <Button variant="secondary" onClick={retry}>Try again</Button>
        <Link href="/worlds" className="text-center font-extrabold text-brand-700">Back to worlds</Link>
      </main>
    );
  }

  // brief
  return (
    <main className={shell}>
      <Link href="/worlds" className="font-extrabold text-brand-700">← Worlds</Link>
      <p className="font-extrabold text-ink-500">{mission.world}</p>
      <h1 className="text-3xl font-black">{mission.title}</h1>
      <p className="text-lg font-bold">{mission.description}</p>
      <Card>
        <p className="text-lg font-extrabold">Your goal</p>
        <p className="font-bold">{goal(mission)}</p>
      </Card>
      <Button
        onClick={() => {
          if (mission.kind === "guess" || mission.kind === "find") setStep("estimate");
        }}
      >
        {mission.kind === "guess" ? "Make a guess" : "Let's go!"}
      </Button>
    </main>
  );
}
