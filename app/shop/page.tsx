import React, { Suspense } from 'react';
import ShopCatalogClient from '@/components/ShopCatalogClient';

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="vardora-shell py-12">
          <div className="cream-panel rounded-[24px] p-10 text-center text-[#4a2b10] font-semibold">
            Loading toy collection...
          </div>
        </div>
      }
    >
      <ShopCatalogClient />
    </Suspense>
  );
}
