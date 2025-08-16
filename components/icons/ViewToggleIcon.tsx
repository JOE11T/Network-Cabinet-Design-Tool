
import React from 'react';

const ViewToggleIcon: React.FC<React.SVGProps<SVGSVGElement> & { currentView?: 'front' | 'rear' }> = ({ currentView, ...props }) => {
  if (currentView === 'rear') {
    // Icon suggesting "Switch to Front View" (e.g., front of a device)
    return (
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
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="3" y1="15" x2="21" y2="15" />
        <line x1="9" y1="3" x2="9" y2="21" />
        <line x1="15" y1="3" x2="15" y2="21" />
        {/* Small arrow pointing to front */}
        <path d="M12 12L10 10M12 12L10 14M12 12h4" /> 
        <title>Switch to Front View</title>
      </svg>
    );
  }

  // Icon suggesting "Switch to Rear View" (e.g., back of a device with fans)
  return (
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
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="9" cy="9" r="1.5" />
      <circle cx="15" cy="9" r="1.5" />
      <circle cx="9" cy="15" r="1.5" />
      <circle cx="15" cy="15" r="1.5" />
      {/* Small arrow pointing to back */}
       <path d="M12 12L14 10M12 12L14 14M12 12H8" />
       <title>Switch to Rear View</title>
    </svg>
  );
};

export default ViewToggleIcon;
