
import React from 'react';

const FloorPlanIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.37-1.716-.898l-4.502 2.252-.503-.252c-.381-.19-.82-.19-1.201 0L9 5.25c-.836 0-1.716.562-1.716 1.398v9.342c0 .836.88 1.37 1.716.898l4.502-2.252.503.252c.381.19.82.19 1.201 0z" 
    />
  </svg>
);

export default FloorPlanIcon;
