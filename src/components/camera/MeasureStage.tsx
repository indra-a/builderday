'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Calibration, Point } from '@/lib/types';
import {
  REFERENCE_OBJECTS,
  angleDeg,
  calibrate,
  distanceMm,
  perimeterMm,
  polygonAreaMm2,
} from '@/lib/measure';
import { CAMERA_MESSAGES, useCamera } from './useCamera';
import { clientToSource, displayScale, hitTest, insideSource, maxPoints } from './geometry';

export type MeasureStageProps = {
  mode: 'calibrate' | 'length' | 'angle' | 'area';
  calibration: Calibration | null;
  onCalibrated: (cal: Calibration) => void;
  onResult: (value: number, snapshot: Blob | null) => void;
};

const TOUCH_PX = 28; // radius in CSS px => 56px target
const COLORS = { line: '#facc15', fill: 'rgba(250,204,21,0.25)', dot: '#ffffff', text: '#111827' };

type Computed = { value: number; label: string; extra?: string };

function compute(
  mode: MeasureStageProps['mode'],
  pts: Point[],
  closed: boolean,
  cal: Calibration | null,
): Computed | null {
  try {
    if (mode === 'length' && pts.length === 2 && cal) {
      const mm = distanceMm(pts[0], pts[1], cal);
      return { value: mm, label: `${(mm / 10).toFixed(1)} cm` };
    }
    if (mode === 'angle' && pts.length === 3) {
      const d = angleDeg(pts[0], pts[1], pts[2]);
      return { value: d, label: `${d.toFixed(0)}°` };
    }
    if (mode === 'area' && pts.length >= 3 && cal) {
      const a = polygonAreaMm2(pts, cal);
      const p = perimeterMm(pts, cal) /* polygon perimeter (closed) */;
      return {
        value: a,
        label: `${(a / 100).toFixed(1)} cm²`,
        extra: `perimeter ${(p / 10).toFixed(1)} cm`,
      };
    }
  } catch {
    return null;
  }
  return null;
}

function drawOverlay(
  canvas: HTMLCanvasElement,
  mode: MeasureStageProps['mode'],
  pts: Point[],
  closed: boolean,
  result: Computed | null,
  scale: number,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const u = 1 / (scale || 1); // one CSS px in canvas px
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (pts.length === 0) return;
  ctx.lineWidth = 3 * u;
  ctx.strokeStyle = COLORS.line;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (mode === 'area' && pts.length >= 3 && closed) {
    ctx.fillStyle = COLORS.fill;
  }
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  if (mode === 'area' && closed) {
    ctx.closePath();
    ctx.fill();
  }
  ctx.stroke();

  if (mode === 'angle' && pts.length === 3) {
    const [a, v, c] = pts;
    const a1 = Math.atan2(a.y - v.y, a.x - v.x);
    const a2 = Math.atan2(c.y - v.y, c.x - v.x);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    ctx.beginPath();
    ctx.arc(v.x, v.y, 36 * u, a1, a1 + diff, diff < 0);
    ctx.stroke();
  }

  pts.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 11 * u, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.dot;
    ctx.fill();
    ctx.lineWidth = 3 * u;
    ctx.strokeStyle = COLORS.line;
    ctx.stroke();
  });

  if (result) {
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    const lines = result.extra ? [result.label, result.extra] : [result.label];
    ctx.font = `bold ${22 * u}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 20 * u;
    const lh = 28 * u;
    const h = lh * lines.length + 8 * u;
    const oy = mode === 'length' || mode === 'angle' ? -40 * u : 0;
    ctx.fillStyle = COLORS.line;
    ctx.fillRect(cx - w / 2, cy + oy - h / 2, w, h);
    ctx.fillStyle = COLORS.text;
    lines.forEach((l, i) => ctx.fillText(l, cx, cy + oy - h / 2 + 4 * u + lh * (i + 0.5)));
  }
}

export default function MeasureStage({ mode, calibration, onCalibrated, onResult }: MeasureStageProps) {
  const { videoRef, status, retry } = useCamera();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [src, setSrc] = useState({ width: 1280, height: 720 });
  const [pts, setPts] = useState<Point[]>([]);
  const [closed, setClosed] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [refId, setRefId] = useState(REFERENCE_OBJECTS[0]?.id ?? '');
  const [note, setNote] = useState<string | null>(null);
  const dragRef = useRef<number>(-1);

  // Reset when the mode changes (adjust state during render, per React docs).
  const [lastMode, setLastMode] = useState(mode);
  if (lastMode !== mode) {
    setLastMode(mode);
    setPts([]);
    setClosed(false);
    setNote(null);
    setFrozen(false);
  }
  useEffect(() => {
    const v = videoRef.current;
    if (!frozen && v && v.paused && v.srcObject) void v.play().catch(() => undefined);
  }, [frozen, videoRef]);

  const syncSize = useCallback(() => {
    const v = videoRef.current;
    if (v && v.videoWidth > 0) setSrc({ width: v.videoWidth, height: v.videoHeight });
  }, [videoRef]);

  const result = useMemo(() => compute(mode, pts, closed, calibration), [mode, pts, closed, calibration]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.width = src.width;
    c.height = src.height;
    const rect = c.getBoundingClientRect();
    const scale = rect.width > 0 ? displayScale(rect, src) : 1;
    drawOverlay(c, mode, pts, closed, result, scale);
  }, [mode, pts, closed, result, src, status, frozen]);

  const eventPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const p = clientToSource({ x: e.clientX, y: e.clientY }, r, src);
    return { p, scale: displayScale(r, src) };
  };

  const max = maxPoints(mode);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (status !== 'ready') return;
    const { p, scale } = eventPoint(e);
    const hit = hitTest(pts, p, TOUCH_PX / scale);
    if (hit >= 0) {
      dragRef.current = hit;
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    if (closed || !insideSource(p, src)) return;
    if (max !== null && pts.length >= max) return;
    setNote(null);
    setPts((prev) => [...prev, p]);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const i = dragRef.current;
    if (i < 0) return;
    const { p } = eventPoint(e);
    const clamped = {
      x: Math.min(Math.max(p.x, 0), src.width),
      y: Math.min(Math.max(p.y, 0), src.height),
    };
    setPts((prev) => prev.map((q, j) => (j === i ? clamped : q)));
  };
  const endDrag = () => {
    dragRef.current = -1;
  };

  const undo = () => {
    setNote(null);
    if (closed) setClosed(false);
    else setPts((p) => p.slice(0, -1));
  };
  const reset = () => {
    setPts([]);
    setClosed(false);
    setNote(null);
  };

  const toggleFreeze = () => {
    const v = videoRef.current;
    if (!v) return;
    if (frozen) {
      void v.play().catch(() => undefined);
      setFrozen(false);
    } else {
      v.pause();
      setFrozen(true);
    }
  };

  const snapshot = (): Promise<Blob | null> => {
    const v = videoRef.current;
    const overlay = canvasRef.current;
    if (!v || !overlay || v.videoWidth === 0) return Promise.resolve(null);
    const off = document.createElement('canvas');
    off.width = v.videoWidth;
    off.height = v.videoHeight;
    const ctx = off.getContext('2d');
    if (!ctx) return Promise.resolve(null);
    ctx.drawImage(v, 0, 0, off.width, off.height);
    ctx.drawImage(overlay, 0, 0, off.width, off.height);
    return new Promise((resolve) => off.toBlob((b) => resolve(b), 'image/jpeg', 0.85));
  };

  const ref = REFERENCE_OBJECTS.find((r) => r.id === refId) ?? REFERENCE_OBJECTS[0];

  const setScale = () => {
    if (pts.length !== 2 || !ref) return;
    try {
      const cal = calibrate(pts[0], pts[1], ref.widthMm);
      onCalibrated(cal);
      setNote('Scale set! Now you can measure.');
    } catch {
      setNote('That did not work. Tap the two ends of the object again.');
    }
  };

  const finish = async () => {
    if (!result) return;
    const blob = await snapshot();
    onResult(result.value, blob);
  };

  const needCal = mode !== 'calibrate' && mode !== 'angle' && !calibration;
  const canFinish = !!result && !(mode === 'area' && !closed);
  const hint = (() => {
    if (needCal) return 'First calibrate with a reference object.';
    if (mode === 'calibrate') return `Tap the two ends of the ${ref?.label.toLowerCase() ?? 'object'} width.`;
    if (mode === 'length') return 'Tap the start and end of what you are measuring.';
    if (mode === 'angle') return 'Tap one end, then the corner, then the other end.';
    return closed ? 'Shape closed! Drag dots to fine-tune.' : 'Tap each corner, then press Done.';
  })();

  const errorKey = status !== 'starting' && status !== 'ready' ? status : null;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black select-none">
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        onLoadedMetadata={syncSize}
        onResize={syncSize}
        className="absolute inset-0 h-full w-full object-contain"
      />
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="absolute inset-0 h-full w-full object-contain"
        style={{ touchAction: 'none' }}
      />

      {status === 'starting' && (
        <div className="absolute inset-0 flex items-center justify-center text-lg text-white">
          Starting camera...
        </div>
      )}
      {errorKey && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-indigo-900 p-8 text-center text-white">
          <p className="text-xl">{CAMERA_MESSAGES[errorKey]}</p>
          <button onClick={retry} className="min-h-12 rounded-full bg-yellow-400 px-6 font-bold text-black">
            Try again
          </button>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 p-3">
        <p className="mx-auto w-fit max-w-full rounded-2xl bg-black/60 px-4 py-2 text-center text-sm text-white">
          {note ?? hint}
        </p>
      </div>

      {status === 'ready' && (
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-black/50 p-3 pb-6">
          {mode === 'calibrate' && (
            <div className="flex items-center gap-2">
              <select
                value={refId}
                onChange={(e) => setRefId(e.target.value)}
                className="min-h-11 flex-1 rounded-xl bg-white px-3 text-black"
                aria-label="Reference object"
              >
                {REFERENCE_OBJECTS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} ({r.widthMm} mm)
                  </option>
                ))}
              </select>
              <button
                onClick={setScale}
                disabled={pts.length !== 2}
                className="min-h-11 rounded-xl bg-green-500 px-4 font-bold text-white disabled:opacity-40"
              >
                Set scale
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Btn onClick={undo} disabled={pts.length === 0}>Undo</Btn>
            <Btn onClick={reset} disabled={pts.length === 0}>Reset</Btn>
            <Btn onClick={toggleFreeze}>{frozen ? 'Unfreeze' : 'Freeze'}</Btn>
            {mode === 'area' && !closed && (
              <Btn onClick={() => setClosed(true)} disabled={pts.length < 3} primary>
                Done
              </Btn>
            )}
            {mode !== 'calibrate' && (
              <Btn onClick={finish} disabled={!canFinish} primary>
                Use this
              </Btn>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Btn({
  children,
  onClick,
  disabled,
  primary,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`min-h-11 min-w-20 rounded-xl px-4 font-bold disabled:opacity-40 ${
        primary ? 'bg-green-500 text-white' : 'bg-white text-black'
      }`}
    >
      {children}
    </button>
  );
}
