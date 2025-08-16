

import React from 'react';
import { ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const BlankPanel1UIcon: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean;
  colorTheme?: ItemColorTheme;
  definitionId?: string; 
  isPoEConfigActive?: boolean; // Added for consistency
}> = (props) => {
  const { isPreview, colorTheme, definitionId, isPoEConfigActive, ...restProps } = props;
  const h = BASE_U_HEIGHT; 
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1; 

  const mainBodyHeight = h * 0.95; 
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const isDarkTheme = colorTheme === 'dark';
  const panelFillClass = isDarkTheme ? 'fill-slate-700' : 'fill-slate-300';
  const previewTextClass = isDarkTheme ? 'fill-slate-400' : 'fill-slate-500';
  const labelTextClass = isDarkTheme ? 'fill-slate-300' : 'fill-slate-700';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={panelFillClass} />
      {isPreview && (
         <text x={w/2} y={h/2} fontSize={10*detailScale} textAnchor="middle" dominantBaseline="middle" className={`${previewTextClass} opacity-80 select-none`}>1U Blank</text>
      )}
      {!isPreview && (
         <text x={BASE_RACK_EAR_WIDTH + 10} y={h - 6} fontSize="7" className={`${labelTextClass} font-medium`}>Blank Panel 1U</text>
      )}
    </svg>
  );
};
export default BlankPanel1UIcon;
