import React from 'react';

const NetworkRackIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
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
    <rect x="5" y="3" width="14" height="18" rx="1" ry="1" />
    <line x1="5" y1="7" x2="19" y2="7" />
    <line x1="5" y1="12" x2="19" y2="12" />
    <line x1="5" y1="17" x2="19" y2="17" />
    <line x1="9" y1="5" x2="9" y2="5.01" />
    <line x1="15" y1="5" x2="15" y2="5.01" />
  </svg>
);

export default NetworkRackIcon;
