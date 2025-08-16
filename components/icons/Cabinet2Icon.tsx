import React from 'react';

const Cabinet2Icon: React.FC<React.SVGProps<SVGSVGElement> & { isEnabled?: boolean }> = ({ isEnabled, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect x="2" y="3" width="20" height="18" rx="2" ry="2" />
    <line x1="2" y1="8" x2="22" y2="8" />
    <line x1="2" y1="16" x2="22" y2="16" />
    <line x1="10" y1="12" x2="10" y2="12" /> 
    <text x="12" y="14.5" fontSize="8" fill="currentColor" textAnchor="middle" className="font-bold">
      2
    </text>
  </svg>
);

export default Cabinet2Icon;