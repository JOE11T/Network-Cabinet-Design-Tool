import React from 'react';

const BugIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    {/* Body */}
    <ellipse cx="12" cy="14" rx="5" ry="7" />
    {/* Head */}
    <circle cx="12" cy="8" r="2.5" />
    {/* Line down the back */}
    <line x1="12" y1="9" x2="12" y2="20" />
    {/* Legs - Left side */}
    <path d="M9.5 12.5 L7 10" />
    <path d="M9.5 14.5 L6 14.5" />
    <path d="M9.5 16.5 L7 19" />
    {/* Legs - Right side */}
    <path d="M14.5 12.5 L17 10" />
    <path d="M14.5 14.5 L18 14.5" />
    <path d="M14.5 16.5 L17 19" />
    {/* Antennae */}
    <path d="M11 6 L9.5 4" />
    <path d="M13 6 L14.5 4" />
  </svg>
);

export default BugIcon;