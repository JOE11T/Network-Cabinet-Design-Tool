
import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const Server2UIcon_Rear: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = ({ isPreview, portConnectionStates, definitionId, colorTheme, ...props }) => {
  const sizeU = 2;
  const h = BASE_U_HEIGHT * sizeU;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const psuWidth = 40 * detailScale;
  const psuHeight = 30 * detailScale;
  const psuAreaY = mainBodyY + (mainBodyHeight - (psuHeight * 2 + 5 * detailScale)) / 2;
  const psuAreaX = mainBodyX + mainBodyWidth - psuWidth - 10 * detailScale;

  const numFans = 3;
  const fanGrilleSize = 50 * detailScale;
  const fanAreaWidth = (numFans * fanGrilleSize) + ((numFans -1) * 10 * detailScale);
  const fanAreaX = mainBodyX + (mainBodyWidth - psuWidth - 20 * detailScale - fanAreaWidth) / 2;
  const fanGrilleY = mainBodyY + (mainBodyHeight - fanGrilleSize) / 2;

  const ioPanelWidth = 60 * detailScale;
  const ioPanelHeight = mainBodyHeight * 0.8;
  const ioPanelX = mainBodyX + 15 * detailScale;
  const ioPanelY = mainBodyY + (mainBodyHeight - ioPanelHeight) / 2;

  const rearUsbPortId = 'rear-usb1';
  const rearUsbState = portConnectionStates?.[rearUsbPortId];
  let rearUsbFill = "fill-blue-600"; // Default fill for USB port inner part (often blue for USB3)
  if (rearUsbState?.status === 'connected') rearUsbFill = "fill-green-600";
  else if (rearUsbState?.status === 'pending-source') rearUsbFill = "fill-yellow-500";
  else if (rearUsbState?.status === 'pending-target-compatible') rearUsbFill = "fill-orange-500";


  const renderPsuInlet = (x: number, y: number, key: string) => (
    <g key={key}>
      {/* PSU housing - remains dark */}
      <rect x={x} y={y} width={psuWidth} height={psuHeight} rx="2" className="fill-slate-700 stroke-slate-600" strokeWidth="0.5" />
       {/* PSU handle - remains dark-ish */}
      <rect x={x - 5 * detailScale} y={y + psuHeight * 0.25} width={5 * detailScale} height={psuHeight * 0.5} rx="1" className="fill-slate-600" />
      {/* PSU inner details - remain dark-ish */}
      <rect x={x + psuWidth * 0.2} y={y + psuHeight * 0.25} width={psuWidth * 0.6} height={psuHeight * 0.15} className="fill-slate-500" />
      <rect x={x + psuWidth * 0.2} y={y + psuHeight * 0.6} width={psuWidth * 0.6} height={psuHeight * 0.15} className="fill-slate-500" />
      <rect x={x + psuWidth * 0.425} y={y + psuHeight * 0.425} width={psuWidth * 0.15} height={psuHeight * 0.15} className="fill-slate-500" />
    </g>
  );

  const renderFanGrille = (x: number, y: number, key: string) => (
    <g key={key}>
      {/* Fan grille housing - lighter on dark body */}
      <rect x={x} y={y} width={fanGrilleSize} height={fanGrilleSize} rx="3" className="fill-slate-400 opacity-70" />
      {/* Fan grille lines - adjust stroke for lighter grille */}
      {[...Array(5)].map((_, i) => (
        <line
          key={`fan-line-v-${i}-${key}`}
          x1={x + (fanGrilleSize / 6) * (i + 1)} y1={y + fanGrilleSize * 0.1}
          x2={x + (fanGrilleSize / 6) * (i + 1)} y2={y + fanGrilleSize * 0.9}
          className="stroke-slate-500" strokeWidth={0.5 * detailScale}
        />
      ))}
      {[...Array(5)].map((_, i) => (
         <line
          key={`fan-line-h-${i}-${key}`}
          x1={x + fanGrilleSize * 0.1} y1={y + (fanGrilleSize / 6) * (i + 1)}
          x2={x + fanGrilleSize * 0.9} y2={y + (fanGrilleSize / 6) * (i + 1)}
          className="stroke-slate-500" strokeWidth={0.5 * detailScale}
        />
      ))}
      {/* Fan center - adjust fill for lighter grille */}
       <circle cx={x + fanGrilleSize/2} cy={y + fanGrilleSize/2} r={fanGrilleSize * 0.2} className="fill-slate-500 opacity-50"/>
    </g>
  );

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-500" /> {/* Rack ears remain slate-500 for rear view */}
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-500" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-700" /> {/* Main body dark */}

      {renderPsuInlet(psuAreaX, psuAreaY, 'psu-1')}
      {renderPsuInlet(psuAreaX, psuAreaY + psuHeight + 5*detailScale, 'psu-2')}

      <g transform={`translate(${fanAreaX}, 0)`}>
        {[...Array(numFans)].map((_, i) => renderFanGrille(i * (fanGrilleSize + 10 * detailScale), fanGrilleY, `fan-${i}`))}
      </g>
      
      {/* IO Panel: Lighter on dark body */}
      <rect x={ioPanelX} y={ioPanelY} width={ioPanelWidth} height={ioPanelHeight} rx="2" className="fill-slate-600 stroke-slate-500" strokeWidth="0.5" />
      {/* Rear USB Port - housing darker, inner part dynamic */}
      <g id={rearUsbPortId} transform={`translate(${ioPanelX + ioPanelWidth * 0.6}, ${ioPanelY + ioPanelHeight * 0.1})`}>
          <rect
              width={10 * detailScale}
              height={15 * detailScale}
              rx={1 * detailScale}
              className="fill-slate-800 stroke-slate-500" // Darker housing for USB on lighter IO panel
              strokeWidth="0.5"
          >
           <title>USB Port (Rear)</title>
          </rect>
          <rect 
                x={(1*detailScale)} 
                y={(1*detailScale)} 
                width={(10 * detailScale) - (2*detailScale)} 
                height={(15 * detailScale) - (2*detailScale)} 
                rx={0.5 * detailScale} 
                className={rearUsbFill} // Inner part color
            />
      </g>
      {/* Additional IO panel components like NICs, video outputs could be added here */}
      {[...Array(2)].map((_, i) => (
        <rect
            key={`nic-${i}`}
            x={ioPanelX + ioPanelWidth * 0.15} 
            y={ioPanelY + ioPanelHeight * 0.3 + i * (12 * detailScale + 3 * detailScale)}
            width={12 * detailScale}
            height={8 * detailScale}
            rx="1"
            className="fill-slate-700 stroke-slate-500" // NICs darker than IO panel
            strokeWidth="0.5"
        >
            <title>NIC {i+1}</title>
        </rect>
      ))}

      {!isPreview && (
        <text x={BASE_RACK_EAR_WIDTH + 10} y={h - 8} fontSize="7" className="fill-slate-300 font-medium">2U Server (Rear)</text> {/* Lighter text */}
      )}
    </svg>
  );
};
export default Server2UIcon_Rear;
