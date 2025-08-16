
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const LeasedLineTerminationNTEIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, colorTheme, ...restProps } = props;
  const w = 100; 
  const h = 100; 
  const detailScale = isPreview ? 1 : 0.9;

  const cloudFill = "fill-sky-500 dark:fill-sky-600";
  const cloudStrokeColor = "stroke-sky-700 dark:stroke-sky-800"; // Slightly darker for better definition
  const cableStroke = "stroke-yellow-500 dark:stroke-yellow-400";
  const textFill = "fill-white dark:fill-slate-100";
  
  const portId = 'll-optical-out'; // Matches definition in constants.ts
  const portStatus = portConnectionStates?.[portId];

  // Refined cloud path for a more classic "fluffy" look
  // This path defines a cloud shape centered roughly horizontally, positioned in the upper part of the SVG.
  const cloudPathData = `
    M${w * 0.25},${h * 0.5}
    C${w * 0.1},${h * 0.5} ${w * 0.1},${h * 0.2} ${w * 0.3},${h * 0.2}
    C${w * 0.35},${h * 0.05} ${w * 0.65},${h * 0.05} ${w * 0.7},${h * 0.2}
    C${w * 0.9},${h * 0.2} ${w * 0.9},${h * 0.5} ${w * 0.75},${h * 0.5}
    C${w * 0.7},${h * 0.6} ${w * 0.55},${h * 0.65} ${w * 0.5},${h * 0.55}
    C${w * 0.45},${h * 0.65} ${w * 0.3},${h * 0.6} ${w * 0.25},${h * 0.5}
    Z
  `;
  // Cloud Y extents are roughly from h*0.05 to h*0.65. Text should be centered within this.
  const textYPosition = h * 0.35; 

  // Cable starts from the bottom-center of the cloud.
  // Based on the path, the lowest point is around h*0.65 at the center.
  const cableStartY = h * 0.60; 
  const cableStartX = w / 2;
  const cableEndY = h * 0.85; 
  const cableEndX = w / 2;

  const portVisualRadius = 4.5 * detailScale; // Slightly larger port
  const portVisualX = cableEndX;
  const portVisualY = cableEndY + portVisualRadius * 0.8; // Position port nicely at the end

  return (
    <svg viewBox={`0 0 ${w} ${h}`} data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      {/* Cloud Shape */}
      <path 
        d={cloudPathData}
        className={`${cloudFill} ${cloudStrokeColor}`}
        strokeWidth="2.5" // Thicker stroke for better definition
        strokeLinejoin="round"
      />
      
      {/* "LL" Text inside cloud */}
      <text 
        x={w / 2} 
        y={textYPosition} 
        textAnchor="middle" 
        dominantBaseline="middle"
        fontSize={16 * detailScale} // Larger text
        fontWeight="bold" 
        className={textFill}
        letterSpacing="0.5"
      >
        LL
      </text>
      
      {/* Cable coming out of the cloud */}
      <line 
        x1={cableStartX}
        y1={cableStartY}
        x2={cableEndX}
        y2={cableEndY}
        className={cableStroke}
        strokeWidth={3.5 * detailScale} // Thicker cable
        strokeLinecap="round"
      />

      {/* Symbolic Optical Port at the end of the cable */}
      <g id={portId}> {/* Ensure this ID matches the port ID in constants.ts */}
        <circle 
          cx={portVisualX} 
          y={portVisualY} 
          r={portVisualRadius}
          className={portStatus?.status === 'connected' ? "fill-green-500" : (portStatus?.status === 'pending-source' ? "fill-yellow-400" : (portStatus?.status === 'pending-target-compatible' ? "fill-orange-400" : "fill-slate-700 dark:fill-slate-600"))}
          stroke={portStatus?.status === 'connected' ? "stroke-green-700 dark:stroke-green-800" : "stroke-slate-800 dark:stroke-slate-500"}
          strokeWidth="1"
        />
        {/* Inner dot for fiber */}
         <circle 
          cx={portVisualX} 
          y={portVisualY} 
          r={portVisualRadius * 0.45}
          className={portStatus?.status === 'connected' ? "fill-green-200" : "fill-yellow-200 dark:fill-yellow-300"}
        />
      </g>

      {!isPreview && (
        <text x={w/2} y={h - 5} fontSize="8" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-medium">Leased Line</text>
      )}
    </svg>
  );
};

export default LeasedLineTerminationNTEIcon;
