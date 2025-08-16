
import React from 'react';

const SaveIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5} 
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    {/* Floppy disk outline with cut corner */}
    <path d="M4 4h13l3 3v13H4V4z" />
    {/* Shutter (top part - U shape of the opening) */}
    <path d="M8 4v6h8V4" />
    {/* Label area */}
    <path d="M6 14h12v5H6v-5z" />
    {/* Small lines for label detail */}
    <line x1="10" y1="15" x2="10" y2="18" />
    <line x1="14" y1="15" x2="14" y2="18" />
  </svg>
);

export default SaveIcon;
