

import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const GenericDeviceIcon: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean; 
  customName?: string; 
  sizeU?: number;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = ({ isPreview, customName = "Custom Device", sizeU = 1, portConnectionStates, definitionId, colorTheme, ...props }) => {
  const h = BASE_U_HEIGHT * sizeU;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1; 

  const mainBodyHeight = h * 0.95; 
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;
  
  const currentCustomName = typeof customName === 'string' ? customName : "Custom Device";
  const displayText = `${currentCustomName} (${sizeU}U)`;
  const fontSize = Math.max(8 * detailScale, Math.min((isPreview ? 18 : 12) * detailScale, (40 / sizeU) * detailScale));

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect 
        x={mainBodyX} 
        y={mainBodyY} 
        width={mainBodyWidth} 
        height={mainBodyHeight} 
        rx={1} 
        className="fill-slate-300" 
      />
      <text 
        x={w / 2} 
        y={h / 2} 
        textAnchor="middle" 
        dominantBaseline="middle" 
        fontSize={fontSize}
        className="fill-slate-700 font-medium select-none"
        stroke="none"
      >
        {displayText}
      </text>
      {!isPreview && (
         <text x={BASE_RACK_EAR_WIDTH + 10} y={h - (sizeU > 1 ? 8 : 6) } fontSize="7" className="fill-slate-600 font-medium">{currentCustomName}</text>
      )}
    </svg>
  );
};
export default GenericDeviceIcon;
