
import React from 'react';
import { ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const Ups2UIcon_Rear: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean;
  definitionId?: string;
  colorTheme?: ItemColorTheme; // Added colorTheme
}> = ({ isPreview, definitionId, colorTheme, ...props }) => {
  const sizeU = 2;
  const h = BASE_U_HEIGHT * sizeU;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const psuInWidth = 30 * detailScale;
  const psuInHeight = 20 * detailScale;
  const psuInY = mainBodyY + 10 * detailScale;
  const psuInX = mainBodyX + 15 * detailScale;

  const numOutputSockets = 6;
  const outputSocketWidth = 25 * detailScale;
  const outputSocketHeight = 18 * detailScale;
  const outputSocketSpacingX = 8 * detailScale;
  const outputSocketTotalWidth = (numOutputSockets * outputSocketWidth) + ((numOutputSockets - 1) * outputSocketSpacingX);
  const outputSocketStartX = mainBodyX + mainBodyWidth - outputSocketTotalWidth - 15 * detailScale;
  const outputSocketY = mainBodyY + mainBodyHeight * 0.25;
  
  const fanGrilleSize = 40 * detailScale;
  const fanGrilleY = mainBodyY + mainBodyHeight - fanGrilleSize - 10 * detailScale;
  const fanGrilleX = psuInX + psuInWidth + 30 * detailScale;


  const renderIECInlet = (x: number, y: number, key: string) => (
    <g key={key}><title>IEC C14 Input</title>
      {/* Inlet housing remains dark */}
      <rect x={x} y={y} width={psuInWidth} height={psuInHeight} rx="2" className="fill-slate-700 stroke-slate-600" strokeWidth="0.5" />
      {/* Inner details remain darkish */}
      <rect x={x+psuInWidth*0.2} y={y+psuInHeight*0.25} width={psuInWidth*0.6} height={psuInHeight*0.15} className="fill-slate-500" />
      <rect x={x+psuInWidth*0.2} y={y+psuInHeight*0.6} width={psuInWidth*0.6} height={psuInHeight*0.15} className="fill-slate-500" />
      <rect x={x+psuInWidth*0.425} y={y+psuInHeight*0.425} width={psuInWidth*0.15} height={psuInHeight*0.15} className="fill-slate-500" />
    </g>
  );
  
  const renderIECOutlet = (x: number, y: number, key: string) => (
    <g key={key}><title>IEC C13 Output</title>
      {/* Outlet housing remains dark */}
      <rect x={x} y={y} width={outputSocketWidth} height={outputSocketHeight} rx="1" className="fill-slate-700 stroke-slate-600" strokeWidth="0.5" />
      {/* Inner details remain darkish */}
      <circle cx={x + outputSocketWidth/2} cy={y + outputSocketHeight*0.25} r={outputSocketHeight*0.1} className="fill-slate-500" />
      <circle cx={x + outputSocketWidth*0.25} cy={y + outputSocketHeight*0.7} r={outputSocketHeight*0.1} className="fill-slate-500" />
      <circle cx={x + outputSocketWidth*0.75} cy={y + outputSocketHeight*0.7} r={outputSocketHeight*0.1} className="fill-slate-500" />
    </g>
  );

  const renderFanGrille = (x: number, y: number, key: string) => (
    <g key={key}>
      {/* Fan grille housing lighter */}
      <rect x={x} y={y} width={fanGrilleSize} height={fanGrilleSize} rx="2" className="fill-slate-400 opacity-70" />
      {/* Lines and center darker for contrast */}
      {[...Array(4)].map((_, i) => (<line key={`fgvl-${i}`} x1={x+(fanGrilleSize/5)*(i+1)} y1={y+fanGrilleSize*0.1} x2={x+(fanGrilleSize/5)*(i+1)} y2={y+fanGrilleSize*0.9} className="stroke-slate-500" strokeWidth={0.5*detailScale}/>))}
      {[...Array(4)].map((_, i) => (<line key={`fghl-${i}`} x1={x+fanGrilleSize*0.1} y1={y+(fanGrilleSize/5)*(i+1)} x2={x+fanGrilleSize*0.9} y2={y+(fanGrilleSize/5)*(i+1)} className="stroke-slate-500" strokeWidth={0.5*detailScale}/>))}
      <circle cx={x+fanGrilleSize/2} cy={y+fanGrilleSize/2} r={fanGrilleSize*0.2} className="fill-slate-500 opacity-50"/>
    </g>
  );

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-500" /> {/* Rack ears remain slate-500 for rear */}
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-500" />
          <circle cx={earX+BASE_RACK_EAR_WIDTH/2} cy={h*0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earX+BASE_RACK_EAR_WIDTH/2} cy={h*0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-700" /> {/* Main body dark */}
      {renderIECInlet(psuInX, psuInY, 'ups-input')}
      {renderFanGrille(fanGrilleX, fanGrilleY, 'ups-fan')}
      {[...Array(numOutputSockets)].map((_, i) => renderIECOutlet(outputSocketStartX + i * (outputSocketWidth + outputSocketSpacingX), outputSocketY, `ups-output-${i}`))}
      {isPreview && (<text x={w/2} y={h - 8 * detailScale} fontSize={7*detailScale} textAnchor="middle" className="fill-slate-300 font-semibold">2U UPS Rear</text>)} {/* Lighter text for preview on dark body */}
    </svg>
  );
};
export default Ups2UIcon_Rear;
