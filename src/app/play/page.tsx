import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui';
import Play from './Play';

export default function PlayPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Play />
    </Suspense>
  );
}
