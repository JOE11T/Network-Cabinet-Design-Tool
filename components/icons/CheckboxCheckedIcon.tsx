
import React from 'react';

const CheckboxCheckedIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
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
    <rect x="1.5" y="1.5" width="13" height="13" rx="1.5" className="fill-current text-sky-500 dark:text-sky-600" />
    <path 
      d="M4.5 8.5L6.5 10.5L11.5 5.5" 
      stroke="white" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
);

export default CheckboxCheckedIcon;
