import { notFound } from 'next/navigation';
import DevCamera from '@/components/camera/dev/DevCamera';

// Dev-only playground for MeasureStage. Hidden in production builds.
export default function DevCameraPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <DevCamera />;
}
