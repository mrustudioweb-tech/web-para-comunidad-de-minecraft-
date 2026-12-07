import React from 'react';

export function VoxelCrestIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 2L20 6.5V17.5L12 22L4 17.5V6.5L12 2Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="miter"
      />
      <path
        d="M12 2V12M12 12L20 6.5M12 12L4 6.5M12 12V22"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeOpacity="0.65"
      />
      <rect x="10" y="9.5" width="4" height="4" fill="currentColor" fillOpacity="0.85" />
    </svg>
  );
}

export function VoxelTorchIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="10" y="4" width="4" height="4" fill="currentColor" />
      <rect x="9" y="8" width="6" height="2" fill="currentColor" fillOpacity="0.65" />
      <rect x="10.5" y="10" width="3" height="10" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function VoxelPortalIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="4" y="3" width="16" height="18" stroke="currentColor" strokeWidth="1.75" />
      <rect x="7" y="6" width="10" height="12" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.2" />
      <rect x="10" y="9" width="4" height="6" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
}
