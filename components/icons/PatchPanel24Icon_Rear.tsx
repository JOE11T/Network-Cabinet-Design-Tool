
import React from 'react';
import { ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const PatchPanel24Icon_Rear: React.FC<React.SVGProps<SVGSVGElement> & { 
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

  const numPorts = 24;
  const portBlockWidth = (mainBodyWidth * 0.9) / numPorts - (2 * detailScale);
  const portBlockHeight = mainBodyHeight * 0.6;
  const portBlockY = mainBodyY + (mainBodyHeight - portBlockHeight) / 2;
  
  const cableTieBarHeight = 5 * detailScale;
  const cableTieBarY = portBlockY + portBlockHeight + 3 * detailScale;

  const isDarkTheme = colorTheme === 'dark';
  const panelFillClass = isDarkTheme ? 'fill-slate-600' : 'fill-slate-400'; 
  const punchDownFillClass = isDarkTheme ? 'fill-slate-500' : 'fill-slate-300';
  const previewTextClass = isDarkTheme ? 'fill-slate-300' : 'fill-slate-700';
  const tieBarFillClass = isDarkTheme ? 'fill-slate-700' : 'fill-slate-600';
  const tieSlotFillClass = isDarkTheme ? 'fill-slate-600' : 'fill-slate-500';


  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-500" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-500" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH/2} cy={h*0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH/2} cy={h*0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={panelFillClass} />
      {[...Array(numPorts)].map((_, i) => (
        <rect
          key={`punchdown-${i}`}
          x={mainBodyX + mainBodyWidth * 0.05 + i * (portBlockWidth + 2 * detailScale)}
          y={portBlockY}
          width={portBlockWidth}
          height={portBlockHeight}
          rx="1"
          className={`${punchDownFillClass} stroke-slate-400`}
          strokeWidth="0.5"
        />
      ))}
      <rect 
        x={mainBodyX + mainBodyWidth * 0.05} 
        y={cableTieBarY}
        width={mainBodyWidth * 0.9}
        height={cableTieBarHeight}
        rx="1"
        className={tieBarFillClass}
      />
      {[...Array(6)].map((_,i) => (
        <rect key={`tie-slot-${i}`}
            x={mainBodyX + mainBodyWidth * 0.1 + i * (mainBodyWidth * 0.15) }
            y={cableTieBarY + cableTieBarHeight * 0.2}
            width={10 * detailScale}
            height={cableTieBarHeight * 0.6}
            className={tieSlotFillClass}
        />
      ))}
      {isPreview && (<text x={w/2} y={h - 5 * detailScale} fontSize={5*detailScale} textAnchor="middle" className={previewTextClass + ` font-semibold`}>Patch Panel Rear</text>)}
    </svg>
  );
};
export default PatchPanel24Icon_Rear;
