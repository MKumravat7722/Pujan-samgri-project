import React from 'react';

export default function Loader({ fullPage = false }) {
  const loaderContent = (
    <div className="flex flex-col items-center justify-center p-8 space-y-3">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-orange-100"></div>
        <div className="absolute inset-0 rounded-full border-4 border-orange-600 border-t-transparent animate-spin"></div>
      </div>
      <span className="text-sm font-medium text-slate-500 animate-pulse">Loading Kumrawat Store...</span>
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50/50">
        {loaderContent}
      </div>
    );
  }

  return loaderContent;
}
