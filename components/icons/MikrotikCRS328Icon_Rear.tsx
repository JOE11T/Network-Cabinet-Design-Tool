
import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

interface DeviceRearProps extends React.SVGProps<SVGSVGElement> {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}

const MikrotikCRS328Icon_Rear: React.FC<DeviceRearProps> = ({
  isPreview,
  portConnectionStates,
  definitionId,
  colorTheme,
  ...props
}) => {
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const powerPortId = "pwr1-crs328"; 
  // const powerPort2Id = "pwr2-crs328"; // If dual PSU
  const deviceName = "MikroTik CRS328-24P-4S+RM";
  const numFans = 2; // Typical for a PoE switch of this size

  const psuWidth = 30 * detailScale;
  const psuHeight = 20 * detailScale;
  const psuY = mainBodyY + (mainBodyHeight - psuHeight) / 2;
  
  const psuLeftX = mainBodyX + 10 * detailScale;
  // const psuRightX = mainBodyX + mainBodyWidth - psuWidth - 10 * detailScale; // For dual PSU

  const fanGrilleSize = 25 * detailScale;
  const fanAreaStartX = psuLeftX + psuWidth + 20 * detailScale;
  const fanAreaAvailableWidth = mainBodyX + mainBodyWidth - (15 * detailScale) - fanAreaStartX;
  const fanSpacing = numFans > 1 ? (fanAreaAvailableWidth - numFans * fanGrilleSize) / (numFans -1) : 0;
  const fanGrilleY = mainBodyY + (mainBodyHeight - fanGrilleSize) / 2;
  
  const getInletBorderColor = (portId: string) => {
    const portState = portConnectionStates?.[portId];
    if (portState?.status === 'connected') return "stroke-green-500 dark:stroke-green-400";
    if (portState?.status === 'pending-source') return "stroke-yellow-400 dark:stroke-yellow-300";
    if (portState?.status === 'pending-target-compatible') return "stroke-orange-400 dark:stroke-orange-300";
    return "stroke-slate-600 dark:stroke-slate-400";
  }

  const renderPsuInlet = (x: number, y: number, pId: string) => (
    <g id={pId}>
      <rect 
        x={x} y={y} width={psuWidth} height={psuHeight} rx="2" 
        className={`fill-slate-700 dark:fill-slate-800 ${getInletBorderColor(pId)}`} 
        strokeWidth="0.75" 
      />
      <rect x={x + psuWidth * 0.25} y={y + psuHeight * 0.2} width={psuWidth * 0.15} height={psuHeight * 0.6} className="fill-slate-500 dark:fill-slate-600" />
      <rect x={x + psuWidth * 0.425} y={y + psuHeight * 0.2} width={psuWidth * 0.15} height={psuHeight * 0.6} className="fill-slate-500 dark:fill-slate-600" />
      <rect x={x + psuWidth * 0.6} y={y + psuHeight * 0.2} width={psuWidth * 0.15} height={psuHeight * 0.6} className="fill-slate-500 dark:fill-slate-600" />
    </g>
  );

   const renderFanGrille = (xPos: number, yPos: number, keySuffix: string) => (
    <g key={`fan-${keySuffix}`}>
      <rect x={xPos} y={yPos} width={fanGrilleSize} height={fanGrilleSize} rx="2" className="fill-slate-500 dark:fill-slate-600 opacity-70" />
      {[...Array(2)].map((_, i) => (<line key={`fgvl-${i}-${keySuffix}`} x1={xPos + (fanGrilleSize / 3) * (i + 1)} y1={yPos + fanGrilleSize*0.1} x2={xPos + (fanGrilleSize / 3) * (i + 1)} y2={yPos + fanGrilleSize*0.9} className="stroke-slate-600 dark:stroke-slate-500" strokeWidth={0.5 * detailScale}/>))}
      {[...Array(2)].map((_, i) => (<line key={`fghl-${i}-${keySuffix}`} x1={xPos + fanGrilleSize*0.1} y1={yPos + (fanGrilleSize / 3) * (i + 1)} x2={xPos + fanGrilleSize*0.9} y2={yPos + (fanGrilleSize / 3) * (i + 1)} className="stroke-slate-600 dark:stroke-slate-500" strokeWidth={0.5 * detailScale}/>))}
      <circle cx={xPos + fanGrilleSize/2} cy={yPos + fanGrilleSize/2} r={fanGrilleSize * 0.15} className="fill-slate-600 dark:fill-slate-700 opacity-50"/>
    </g>
  );

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-500 dark:fill-slate-600" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-500 dark:fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH/2} cy={h*0.25} r={3 * detailScale} className="fill-slate-700 dark:fill-slate-800" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH/2} cy={h*0.75} r={3 * detailScale} className="fill-slate-700 dark:fill-slate-800" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-400 dark:fill-slate-500" />
      
      {renderPsuInlet(psuLeftX, psuY, powerPortId)}
      {/* {renderPsuInlet(psuRightX, psuY, powerPort2Id)} // Uncomment if dual PSU */}
      
      {numFans > 0 && [...Array(numFans)].map((_, i) => {
         if(fanAreaAvailableWidth >= fanGrilleSize) { // Ensure there's enough space for at least one fan
            const fanX = fanAreaStartX + i * (fanGrilleSize + (numFans > 1 ? fanSpacing : 0));
            // Check if this fan would overflow the available area
            if (fanX + fanGrilleSize <= fanAreaStartX + fanAreaAvailableWidth + 0.1 ) { // Add a small tolerance
                 return renderFanGrille(fanX, fanGrilleY, `fan-${i}`);
            }
         }
         return null;
      })}
      
      {isPreview && (
        <text x={w/2} y={h - 5 * detailScale} fontSize={4*detailScale} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-semibold">
          {deviceName} (Rear)
        </text>
      )}
    </svg>
  );
};

export default MikrotikCRS328Icon_Rear;
