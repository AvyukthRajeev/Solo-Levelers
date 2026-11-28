import React from 'react';

export const SLLogo: React.FC<{ size?: number; className?: string }> = ({ size = 28, className = '' }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g filter="url(#glow)">
        <path d="M45 25H25V50H40V75H20" stroke="url(#gradient)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M55 25V75H80" stroke="url(#gradient)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M50 15L60 30L50 45" stroke="var(--secondary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.8"/>
      </g>
      <defs>
        <linearGradient id="gradient" x1="20" y1="25" x2="80" y2="75" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--secondary)" />
        </linearGradient>
        <filter id="glow" x="-10" y="-10" width="120" height="120" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
    </svg>
  );
};
