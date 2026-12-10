import { Suspense } from "react";
import MissionFlow from "./MissionFlow";

async function Flow({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MissionFlow id={id} />;
}

export default function MissionPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="p-4 text-xl font-bold">Loading mission...</main>}>
      <Flow params={params} />
    </Suspense>
  );
}
