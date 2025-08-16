
import React from 'react';
import { ItemColorTheme } from '../../types'; // Ensure this import exists

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const BlankPanel1UIcon_Rear: React.FC<React.SVGProps<SVGSVGElement> & { 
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
  const previewTextClass = isDarkTheme ? 'fill-slate-300' : 'fill-slate-700';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-500" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-500" />
          <circle cx={earX+BASE_RACK_EAR_WIDTH/2} cy={h*0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earX+BASE_RACK_EAR_WIDTH/2} cy={h*0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={panelFillClass} />
      {isPreview && (<text x={w/2} y={h - 5 * detailScale} fontSize={5*detailScale} textAnchor="middle" className={previewTextClass + ` font-semibold`}>Blank Panel Rear</text>)}
    </svg>
  );
};
export default BlankPanel1UIcon_Rear;
