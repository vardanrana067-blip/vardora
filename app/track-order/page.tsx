import React, { Suspense } from 'react';
import TrackOrderClient from '@/components/TrackOrderClient';

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="vardora-shell py-12">
          <div className="cream-panel rounded-[24px] p-10 text-center text-[#4a2b10] font-semibold">
            Loading order tracker...
          </div>
        </div>
      }
    >
      <TrackOrderClient />
    </Suspense>
  );
}
