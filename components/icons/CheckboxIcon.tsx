
import React from 'react';

const CheckboxIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    stroke="currentColor"
    strokeWidth="1.5"
    {...props}
  >
    <rect x="1.5" y="1.5" width="13" height="13" rx="1.5" />
  </svg>
);

export default CheckboxIcon;
