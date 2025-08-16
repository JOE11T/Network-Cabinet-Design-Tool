
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const CableTieIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean; // For palette
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme; // For consistency, though may not be used if always dark
}> = ({ isPreview, portConnectionStates, definitionId, colorTheme, ...props }) => {
  const w = 20; 
  const h = 20; 
  const detailScale = isPreview ? 1.2 : 1; // Slightly larger in palette if desired

  const tieRadius = 6 * detailScale;
  const centerX = w / 2;
  const centerY = h / 2;

  const portId = 'tie-point'; // Must match port ID in constants.ts
  const portState = portConnectionStates?.[portId];
  
  let baseFill = "fill-slate-700 dark:fill-slate-600"; // Default dark appearance
  let strokeFill = "stroke-slate-500 dark:stroke-slate-400";

  if (portState?.status === 'pending-source') {
    baseFill = "fill-yellow-500 dark:fill-yellow-400";
    strokeFill = "stroke-yellow-700 dark:stroke-yellow-600";
  } else if (portState?.status === 'pending-target-compatible') {
    baseFill = "fill-orange-500 dark:fill-orange-400";
    strokeFill = "stroke-orange-700 dark:stroke-orange-600";
  }
  // No 'connected' color change for pass-through elements like this

  return (
    <svg 
      viewBox={`0 0 ${w} ${h}`} 
      fill="currentColor" 
      data-definition-id={definitionId} 
      shapeRendering="geometricPrecision" 
      {...props}
    >
      <circle 
        id={portId} // Attach ID to the clickable element
        cx={centerX} 
        cy={centerY} 
        r={tieRadius} 
        className={`${baseFill} ${strokeFill}`}
        strokeWidth="1" 
      />
      {/* Optional: a small inner circle or highlight for visual depth */}
      <circle 
        cx={centerX} 
        cy={centerY} 
        r={tieRadius * 0.4} 
        className={"fill-slate-500 dark:fill-slate-400 opacity-50"} 
      />
       {isPreview && (
        <text 
            x={centerX} 
            y={centerY + tieRadius + 4 * detailScale } 
            fontSize={3*detailScale} 
            textAnchor="middle" 
            className="fill-slate-600 dark:fill-slate-300"
            style={{ display: 'none' }} // Hidden, but here if needed for palette label
        >
            Tie
        </text>
      )}
    </svg>
  );
};

export default CableTieIcon;
