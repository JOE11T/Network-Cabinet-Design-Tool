

import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const Switch48Icon_Rear: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean; 
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = ({ isPreview, portConnectionStates, definitionId, colorTheme, ...props }) => {
  const h = BASE_U_HEIGHT; 
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const psuWidth = 30 * detailScale;
  const psuHeight = 20 * detailScale;
  const psuY = mainBodyY + (mainBodyHeight - psuHeight) / 2;
  const psuLeftX = mainBodyX + 15 * detailScale;
  const psuRightX = mainBodyX + mainBodyWidth - (15 * detailScale) - psuWidth;

  const numFans = 3;
  const fanGrilleSize = 30 * detailScale;
  const fanSpacing = (mainBodyWidth - (psuWidth * 2) - (30 * detailScale * 2) - (numFans * fanGrilleSize)) / (numFans + 1);
  const fanGrilleY = mainBodyY + (mainBodyHeight - fanGrilleSize) / 2;

  const renderPsuInlet = (x: number, y: number, key: string) => (
    <g key={key}>
      <rect x={x} y={y} width={psuWidth} height={psuHeight} rx="2" className="fill-slate-700 stroke-slate-600" strokeWidth="0.5" />
      <rect x={x + psuWidth * 0.2} y={y + psuHeight * 0.25} width={psuWidth * 0.6} height={psuHeight * 0.15} className="fill-slate-500" />
      <rect x={x + psuWidth * 0.2} y={y + psuHeight * 0.6} width={psuWidth * 0.6} height={psuHeight * 0.15} className="fill-slate-500" />
      <rect x={x + psuWidth * 0.425} y={y + psuHeight * 0.425} width={psuWidth * 0.15} height={psuHeight * 0.15} className="fill-slate-500" />
    </g>
  );

  const renderFanGrille = (x: number, y: number, key: string) => (
    <g key={key}>
      <rect x={x} y={y} width={fanGrilleSize} height={fanGrilleSize} rx="2" className="fill-slate-500 opacity-70" />
      {[...Array(3)].map((_, i) => (
        <line 
          key={`fan-line-v-${i}-${key}`}
          x1={x + (fanGrilleSize / 4) * (i + 1)} y1={y + fanGrilleSize * 0.1}
          x2={x + (fanGrilleSize / 4) * (i + 1)} y2={y + fanGrilleSize * 0.9}
          className="stroke-slate-600" strokeWidth={0.5 * detailScale}
        />
      ))}
      {[...Array(3)].map((_, i) => (
         <line 
          key={`fan-line-h-${i}-${key}`}
          x1={x + fanGrilleSize * 0.1} y1={y + (fanGrilleSize / 4) * (i + 1)}
          x2={x + fanGrilleSize * 0.9} y2={y + (fanGrilleSize / 4) * (i + 1)}
          className="stroke-slate-600" strokeWidth={0.5 * detailScale}
        />
      ))}
       <circle cx={x + fanGrilleSize/2} cy={y + fanGrilleSize/2} r={fanGrilleSize * 0.2} className="fill-slate-600 opacity-50"/>
    </g>
  );

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-500" /> 
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-500" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-400" />
      {renderPsuInlet(psuLeftX, psuY, 'psu-left')}
      {renderPsuInlet(psuRightX, psuY, 'psu-right')}
      {[...Array(numFans)].map((_, i) => {
        const fanX = psuLeftX + psuWidth + fanSpacing + i * (fanGrilleSize + fanSpacing);
        return renderFanGrille(fanX, fanGrilleY, `fan-${i}`);
      })}
      {isPreview && (
         <text x={w/2} y={h - 5 * detailScale} fontSize={5*detailScale} textAnchor="middle" className="fill-slate-700 font-semibold">Switch Rear</text>
      )}
    </svg>
  );
};
export default Switch48Icon_Rear;
