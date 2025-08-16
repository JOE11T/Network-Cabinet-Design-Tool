
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const LeasedLineSourceIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus }; // Kept for prop consistency
  definitionId?: string;
  colorTheme?: ItemColorTheme;
  isPoEConfigActive?: boolean; // Kept for prop consistency
}> = (props) => {
  const { isPreview, definitionId, colorTheme, ...restProps } = props;
  const w = 100; 
  const h = 100; 
  const detailScale = isPreview ? 1 : 0.9; // Icon might be smaller in palette

  const isDark = colorTheme === 'dark';
  const cloudFill = isDark ? "fill-sky-700" : "fill-sky-500";
  const cloudStrokeColor = isDark ? "stroke-sky-800" : "stroke-sky-600";
  const textFill = isDark ? "fill-slate-100" : "fill-white";
  
  const cloudPathData = `
    M${w * 0.25},${h * 0.65}
    C${w * 0.1},${h * 0.65} ${w * 0.1},${h * 0.35} ${w * 0.3},${h * 0.35}
    C${w * 0.35},${h * 0.2} ${w * 0.65},${h * 0.2} ${w * 0.7},${h * 0.35}
    C${w * 0.9},${h * 0.35} ${w * 0.9},${h * 0.65} ${w * 0.75},${h * 0.65}
    C${w * 0.7},${h * 0.75} ${w * 0.55},${h * 0.8} ${w * 0.5},${h * 0.7}
    C${w * 0.45},${h * 0.8} ${w * 0.3},${h * 0.75} ${w * 0.25},${h * 0.65}
    Z
  `;
  // Centering text within the cloud (approx visual center of the path)
  const textYPosition = h * 0.5; 

  return (
    <svg viewBox={`0 0 ${w} ${h}`} data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      {/* Cloud Shape */}
      <path 
        d={cloudPathData}
        className={`${cloudFill} ${cloudStrokeColor}`}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      
      {/* "LL" Text inside cloud */}
      <text 
        x={w / 2} 
        y={textYPosition} 
        textAnchor="middle" 
        dominantBaseline="middle"
        fontSize={20 * detailScale} // Prominent text for palette
        fontWeight="bold" 
        className={textFill}
        letterSpacing="1"
      >
        LL
      </text>
      
      {isPreview && (
        <text x={w/2} y={h - 10} fontSize="10" textAnchor="middle" className={isDark ? "fill-slate-400" : "fill-slate-600"} style={{ display: 'none' }}>Source</text>
      )}
    </svg>
  );
};

export default LeasedLineSourceIcon;
