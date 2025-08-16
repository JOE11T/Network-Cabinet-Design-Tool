

import React from 'react';
import { ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const CableManagement1UIcon_Rear: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean;
  definitionId?: string;
  colorTheme?: ItemColorTheme; 
}> = ({ isPreview, definitionId, colorTheme, ...props }) => {
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const isDarkTheme = colorTheme === 'dark';
  const panelFillClass = isDarkTheme ? 'fill-slate-600' : 'fill-slate-400';
  const innerRectFillClass = isDarkTheme ? 'fill-slate-500 opacity-50' : 'fill-slate-300 opacity-50';
  const previewTextClass = isDarkTheme ? 'fill-slate-300 font-semibold' : 'fill-slate-700 font-semibold';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX+BASE_RACK_EAR_WIDTH/2} cy={h*0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX+BASE_RACK_EAR_WIDTH/2} cy={h*0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={panelFillClass} />
       <rect 
        x={mainBodyX + mainBodyWidth * 0.05} 
        y={mainBodyY + mainBodyHeight * 0.2} 
        width={mainBodyWidth * 0.9} 
        height={mainBodyHeight * 0.6} 
        rx={2 * detailScale} 
        className={innerRectFillClass} 
      />
      {isPreview && (<text x={w/2} y={h - 5 * detailScale} fontSize={5*detailScale} textAnchor="middle" className={previewTextClass}>Cable Mgmt Rear</text>)}
    </svg>
  );
};
export default CableManagement1UIcon_Rear;
