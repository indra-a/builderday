'use client';
import { useState } from 'react';
import type { Calibration } from '@/lib/types';
import MeasureStage from '../MeasureStage';

const MODES = ['calibrate', 'length', 'angle', 'area'] as const;

export default function DevCamera() {
  const [mode, setMode] = useState<(typeof MODES)[number]>('calibrate');
  const [cal, setCal] = useState<Calibration | null>(null);
  const [out, setOut] = useState('');
  return (
    <div className="relative">
      <MeasureStage
        mode={mode}
        calibration={cal}
        onCalibrated={(c) => {
          setCal(c);
          setOut(`pxPerMm = ${c.pxPerMm.toFixed(3)}`);
        }}
        onResult={(v, blob) => setOut(`value=${v.toFixed(2)} (mm|deg|mm2), snapshot=${blob ? `${blob.size} bytes` : 'null'}`)}
      />
      <div className="absolute inset-x-0 top-14 flex flex-col items-center gap-1 p-2">
        <div className="flex gap-1">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`min-h-10 rounded-lg px-3 text-sm font-bold ${m === mode ? 'bg-yellow-400 text-black' : 'bg-white/80 text-black'}`}
            >
              {m}
            </button>
          ))}
        </div>
        {out && <p className="rounded bg-black/70 px-2 py-1 text-xs text-white">{out}</p>}
      </div>
    </div>
  );
}
