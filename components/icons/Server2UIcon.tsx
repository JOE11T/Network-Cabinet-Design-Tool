
import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const Server2UIcon: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
  isPoEConfigActive?: boolean; // Added for consistency, though not used by server
}> = ({ isPreview, portConnectionStates, definitionId, colorTheme, isPoEConfigActive, ...props }) => {
  const sizeU = 2;
  const h = BASE_U_HEIGHT * sizeU; 
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1; 

  const mainBodyHeight = h * 0.95; 
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const ventAreaWidth = mainBodyWidth * 0.4;
  const ventSlitHeight = 4 * detailScale;
  const ventSlitSpacing = 3 * detailScale;
  const numVentSlits = Math.floor((mainBodyHeight * 0.8) / (ventSlitHeight + ventSlitSpacing));

  const driveBayAreaX = mainBodyX + ventAreaWidth + 10 * detailScale;
  const driveBayAreaWidth = mainBodyWidth * 0.5;
  const driveBayHeight = (mainBodyHeight * 0.8) / 2 - (5 * detailScale);
  const driveBayWidth = (driveBayAreaWidth / 2) - (5 * detailScale);

  const frontUsbPortId = 'front-usb1';
  const frontUsbState = portConnectionStates?.[frontUsbPortId];
  let frontUsbFill = "fill-slate-500"; // Default fill for USB port inner part
  if (frontUsbState?.status === 'connected') frontUsbFill = "fill-green-600";
  else if (frontUsbState?.status === 'pending-source') frontUsbFill = "fill-yellow-500";
  else if (frontUsbState?.status === 'pending-target-compatible') frontUsbFill = "fill-orange-500";


  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" /> {/* Rack ears remain slate-400 */}
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-700" /> {/* Main body dark */}
      
      {/* Vents: Lighter on dark body */}
      <g transform={`translate(${mainBodyX + 10 * detailScale}, ${mainBodyY + mainBodyHeight * 0.1})`}>
        {[...Array(numVentSlits)].map((_, i) => (
          <rect 
            key={`vent-${i}`} 
            x="0" 
            y={i * (ventSlitHeight + ventSlitSpacing)} 
            width={ventAreaWidth * 0.8} 
            height={ventSlitHeight} 
            rx={1 * detailScale} 
            className="fill-slate-400 opacity-70" 
          />
        ))}
      </g>

      {/* Drive Bays: Adjusted for dark body */}
      <g transform={`translate(${driveBayAreaX}, ${mainBodyY + mainBodyHeight * 0.1})`}>
        {[...Array(2)].map((_, row) => 
           [...Array(2)].map((_, col) => (
            <rect
                key={`bay-${row}-${col}`}
                x={col * (driveBayWidth + 5*detailScale)}
                y={row * (driveBayHeight + 5*detailScale)}
                width={driveBayWidth}
                height={driveBayHeight}
                rx={2*detailScale}
                className="fill-slate-600 stroke-slate-500" // Darker bays, lighter stroke for contrast
                strokeWidth="1"
            />
           ))
        )}
      </g>
      
      {/* Group for LEDs, USB, Reset Button - MOVED further right by changing - 40 to - 25 */}
      <g transform={`translate(${mainBodyX + mainBodyWidth - 25 * detailScale}, ${mainBodyY + mainBodyHeight * 0.12})`}>
        <circle cx="0" cy="0" r={3 * detailScale} className="fill-green-500">
          <title>Power LED</title>
          {isPreview && <animate attributeName="opacity" values="0.6;1;0.6" dur="1.5s" repeatCount="indefinite" />}
        </circle>
        <circle cx="0" cy={10 * detailScale} r={3 * detailScale} className="fill-yellow-500">
          <title>Activity LED</title>
        </circle>
        
        {/* Front USB Port - housing darker, inner part dynamic */}
        <g id={frontUsbPortId}>
            <rect 
                x={0 * detailScale} 
                y={15 * detailScale} 
                width={10 * detailScale} 
                height={15 * detailScale} 
                rx={1 * detailScale} 
                className="fill-slate-800 stroke-slate-600" // Darker housing for USB
                strokeWidth="0.5"
            >
             <title>USB Port (Front)</title>
            </rect>
             <rect 
                x={(0 * detailScale) + (1*detailScale)} 
                y={(15 * detailScale) + (1*detailScale)} 
                width={(10 * detailScale) - (2*detailScale)} 
                height={(15 * detailScale) - (2*detailScale)} 
                rx={0.5 * detailScale} 
                className={frontUsbFill} // Inner part color
            />
        </g>
         <rect 
            x={0 * detailScale} 
            y={35 * detailScale} 
            width={4*detailScale} 
            height={4*detailScale} 
            rx="50%" 
            className="fill-slate-500" // Reset button slightly lighter than body
        >
            <title>Reset/ID Button</title>
        </rect>
      </g>
      {!isPreview && (
        <text x={BASE_RACK_EAR_WIDTH + 10} y={h - 8} fontSize="7" className="fill-slate-300 font-medium">2U Server</text> // Lighter text
      )}
    </svg>
  );
};
export default Server2UIcon;
