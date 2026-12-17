'use client';

import dynamic from 'next/dynamic';

// Dynamically import App with ssr disabled to avoid any canvas/qr window hydration mismatch
const DynamicApp = dynamic(() => import('../../src/App'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans text-xs font-semibold text-slate-600">
      የአቃቂ ቃሊቲ ዲጂታል ስርዓት በመጫን ላይ...
    </div>
  ),
});

export default function CatchAllPage() {
  return <DynamicApp />;
}
