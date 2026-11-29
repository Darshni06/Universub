import React from 'react';

export function BrandLogo({ className = "w-8 h-8" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="UniverSub logo"
    >
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="14"
        fill="#5E1A2E"
        stroke="#F1C5C9"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <path
        d="M21 17V31C21 37.0751 25.9249 42 32 42C38.0751 42 43 37.0751 43 31V17"
        stroke="#F1C5C9"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <rect x="19" y="48" width="16" height="4" rx="2" fill="#C8E61C" />
      <rect x="38" y="48" width="7" height="4" rx="2" fill="#F1C5C9" />
    </svg>
  );
}
