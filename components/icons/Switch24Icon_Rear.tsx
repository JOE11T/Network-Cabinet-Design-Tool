
import React from 'react';
import { ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const Switch24Icon_Rear: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean; 
  definitionId?: string;
  colorTheme?: ItemColorTheme; // Added colorTheme
}> = ({ isPreview, definitionId, colorTheme, ...props }) => {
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
  const psuX = mainBodyX + 15 * detailScale; 

  const numFans = 2;
  const fanGrilleSize = 25 * detailScale;
  const fanAreaX = mainBodyX + mainBodyWidth - (numFans * fanGrilleSize) - ((numFans-1) * 8 * detailScale) - 15 * detailScale; 
  const fanGrilleY = mainBodyY + (mainBodyHeight - fanGrilleSize) / 2;
  
  const consolePortX = psuX + psuWidth + 20 * detailScale;
  const consolePortY = psuY + psuHeight/2 - (5 * detailScale);


  const renderPsuInlet = (x: number, y: number, key: string) => (
    <g key={key}>
      <rect x={x} y={y} width={psuWidth} height={psuHeight} rx="2" className="fill-slate-700 stroke-slate-600" strokeWidth="0.5" />
      <rect x={x + psuWidth*0.2} y={y + psuHeight*0.25} width={psuWidth*0.6} height={psuHeight*0.15} className="fill-slate-500" />
      <rect x={x + psuWidth*0.2} y={y + psuHeight*0.6} width={psuWidth*0.6} height={psuHeight*0.15} className="fill-slate-500" />
      <rect x={x + psuWidth*0.425} y={y + psuHeight*0.425} width={psuWidth*0.15} height={psuHeight*0.15} className="fill-slate-500" />
    </g>
  );

  const renderFanGrille = (x: number, y: number, key: string) => (
    <g key={key}>
      <rect x={x} y={y} width={fanGrilleSize} height={fanGrilleSize} rx="2" className="fill-slate-500 opacity-70" />
      {[...Array(2)].map((_, i) => (<line key={`fgvl-${i}`} x1={x + (fanGrilleSize / 3) * (i + 1)} y1={y + fanGrilleSize*0.1} x2={x + (fanGrilleSize / 3) * (i + 1)} y2={y + fanGrilleSize*0.9} className="stroke-slate-600" strokeWidth={0.5 * detailScale}/>))}
      {[...Array(2)].map((_, i) => (<line key={`fghl-${i}`} x1={x + fanGrilleSize*0.1} y1={y + (fanGrilleSize / 3) * (i + 1)} x2={x + fanGrilleSize*0.9} y2={y + (fanGrilleSize / 3) * (i + 1)} className="stroke-slate-600" strokeWidth={0.5 * detailScale}/>))}
      <circle cx={x + fanGrilleSize/2} cy={y + fanGrilleSize/2} r={fanGrilleSize * 0.15} className="fill-slate-600 opacity-50"/>
    </g>
  );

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
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-400" />
      {renderPsuInlet(psuX, psuY, 'psu-sw24')}
      {[...Array(numFans)].map((_, i) => renderFanGrille(fanAreaX + i * (fanGrilleSize + 8 * detailScale), fanGrilleY, `fan-sw24-${i}`))}
      <rect x={consolePortX} y={consolePortY} width={15 * detailScale} height={10 * detailScale} rx="1" className="fill-slate-600 stroke-slate-500" strokeWidth="0.5"><title>Console Port</title></rect>
      {isPreview && (<text x={w/2} y={h - 5 * detailScale} fontSize={5*detailScale} textAnchor="middle" className="fill-slate-700 font-semibold">24P Switch Rear</text>)}
    </svg>
  );
};
export default Switch24Icon_Rear;
