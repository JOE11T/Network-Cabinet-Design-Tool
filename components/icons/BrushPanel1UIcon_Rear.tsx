

import React from 'react';
import { ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const BrushPanel1UIcon_Rear: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  definitionId?: string;
  colorTheme?: ItemColorTheme; 
}> = (props) => {
  const { isPreview, definitionId, colorTheme, ...restProps } = props;
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;
  
  const totalPassThroughAreaWidth = mainBodyWidth * 0.75;
  const sectionWidth = totalPassThroughAreaWidth / 3;
  const sectionSpacing = mainBodyWidth * 0.015;
  const passThroughOpeningHeight = mainBodyHeight * 0.4;
  
  const totalContentWidth = (sectionWidth * 3) + (sectionSpacing * 2);
  const passThroughAreaStartX = mainBodyX + (mainBodyWidth - totalContentWidth) / 2;
  const passThroughOpeningY = mainBodyY + (mainBodyHeight - passThroughOpeningHeight) / 2;

  const isDarkTheme = colorTheme === 'dark';
  // Panel itself uses its own dark theme color, ears respect global theme via parent.
  const panelFillClass = isDarkTheme ? 'fill-slate-700' : 'fill-slate-600'; 
  const passThroughSectionFillClass = isDarkTheme ? 'fill-slate-600' : 'fill-slate-500'; 
  const previewTextClass = isDarkTheme ? 'fill-slate-300 font-semibold' : 'fill-slate-700 font-semibold'; 
  
  const portIds = ['pass-through-left', 'pass-through-center', 'pass-through-right'];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" /> 
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={panelFillClass} />
      
      {portIds.map((portId, index) => {
        const sectionX = passThroughAreaStartX + index * (sectionWidth + sectionSpacing);
        return (
          <g key={portId} id={portId}> 
            <rect 
              x={sectionX} 
              y={passThroughOpeningY} 
              width={sectionWidth} 
              height={passThroughOpeningHeight} 
              rx="1" 
              className={passThroughSectionFillClass}
              opacity="0.6" 
            />
            <line 
                x1={sectionX + sectionWidth * 0.2} y1={passThroughOpeningY + passThroughOpeningHeight * 0.5}
                x2={sectionX + sectionWidth * 0.8} y2={passThroughOpeningY + passThroughOpeningHeight * 0.5}
                className={isDarkTheme ? "stroke-slate-500" : "stroke-slate-400"}
                strokeWidth={0.5 * detailScale}
                opacity={0.5}
            />
          </g>
        );
      })}

      {isPreview && (
        <text x={w/2} y={h - 5 * detailScale} fontSize={5 * detailScale} textAnchor="middle" className={previewTextClass}>
          Brush Panel Rear
        </text>
      )}
    </svg>
  );
};
export default BrushPanel1UIcon_Rear;
