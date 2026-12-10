'use client';
// STUB (T0). T4 implements. API is frozen, see PROJECT.md.
import type { Calibration } from '@/lib/types';

export type MeasureStageProps = {
  mode: 'calibrate' | 'length' | 'angle' | 'area';
  calibration: Calibration | null;
  onCalibrated: (cal: Calibration) => void;
  onResult: (value: number, snapshot: Blob | null) => void;
};

export default function MeasureStage({ mode }: MeasureStageProps) {
  return <div className="p-4 text-center">MeasureStage placeholder ({mode})</div>;
}
