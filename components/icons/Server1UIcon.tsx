
import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const Server1UIcon: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
  isPoEConfigActive?: boolean; 
}> = ({ isPreview, portConnectionStates, definitionId, colorTheme, isPoEConfigActive, ...props }) => {
  const sizeU = 1;
  const h = BASE_U_HEIGHT * sizeU; 
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1; 

  const mainBodyHeight = h * 0.95; 
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const ventAreaX = mainBodyX + 10 * detailScale;
  const ventAreaWidth = mainBodyWidth * 0.5;
  const ventSlitHeight = 2.5 * detailScale;
  const numVentSlits = 6;
  const ventSlitSpacing = (mainBodyHeight * 0.8 - (numVentSlits * ventSlitHeight)) / (numVentSlits -1);

  const driveBayAreaX = ventAreaX + ventAreaWidth + 15 * detailScale;
  const driveBayWidth = 50 * detailScale;
  const driveBayHeight = mainBodyHeight * 0.7;
  const driveBayY = mainBodyY + (mainBodyHeight - driveBayHeight) / 2;

  const controlAreaX = driveBayAreaX + driveBayWidth * 2 + 10 * detailScale;
  
  const frontUsbPortId = 'front-usb1-1u';
  const frontUsbState = portConnectionStates?.[frontUsbPortId];
  let frontUsbFill = "fill-slate-500";
  if (frontUsbState?.status === 'connected') frontUsbFill = "fill-green-600";
  else if (frontUsbState?.status === 'pending-source') frontUsbFill = "fill-yellow-500";
  else if (frontUsbState?.status === 'pending-target-compatible') frontUsbFill = "fill-orange-500";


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
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-700" />
      
      {/* Vents */}
      <g transform={`translate(${ventAreaX}, ${mainBodyY + mainBodyHeight * 0.1})`}>
        {[...Array(numVentSlits)].map((_, i) => (
          <rect 
            key={`vent-${i}`} 
            x="0" 
            y={i * (ventSlitHeight + ventSlitSpacing)} 
            width={ventAreaWidth} 
            height={ventSlitHeight} 
            rx={1 * detailScale} 
            className="fill-slate-400 opacity-70" 
          />
        ))}
      </g>

      {/* Drive Bays */}
      <g>
         {[...Array(2)].map((_, i) => (
             <rect
                key={`bay-${i}`}
                x={driveBayAreaX + i * (driveBayWidth + 5*detailScale)}
                y={driveBayY}
                width={driveBayWidth}
                height={driveBayHeight}
                rx={2*detailScale}
                className="fill-slate-600 stroke-slate-500"
                strokeWidth="1"
            />
         ))}
      </g>
      
      {/* Controls Area */}
       <g transform={`translate(${controlAreaX}, ${mainBodyY + mainBodyHeight / 2})`}>
        {/* Power Button */}
        <circle cx="0" cy="0" r={4 * detailScale} className="fill-slate-500 hover:fill-slate-400">
           <title>Power Button</title>
        </circle>
         <path d={`M -1 -2.5 a 2.5 2.5 0 1 1 2 0 M 0 -2.5 v 2.5`} stroke="white" strokeWidth="0.8" fill="none" />
        
        {/* LEDs */}
        <circle cx={10 * detailScale} cy={-4 * detailScale} r={1.5 * detailScale} className="fill-green-500">
            <title>Power/Status LED</title>
             {isPreview && <animate attributeName="opacity" values="0.6;1;0.6" dur="1.5s" repeatCount="indefinite" />}
        </circle>
         <circle cx={10 * detailScale} cy={4 * detailScale} r={1.5 * detailScale} className="fill-yellow-500">
            <title>Activity LED</title>
        </circle>

        {/* USB Port */}
        <g id={frontUsbPortId} transform={`translate(${18*detailScale}, ${-6 * detailScale})`}>
            <rect 
                width={8 * detailScale} 
                height={12 * detailScale} 
                rx={1 * detailScale} 
                className="fill-slate-800 stroke-slate-600"
                strokeWidth="0.5"
            >
             <title>USB Port (Front)</title>
            </rect>
             <rect 
                x={1*detailScale} y={1*detailScale} 
                width={(8 * detailScale) - (2*detailScale)} 
                height={(12 * detailScale) - (2*detailScale)} 
                rx={0.5 * detailScale} 
                className={frontUsbFill}
            />
        </g>
      </g>

      {!isPreview && (
        <text x={BASE_RACK_EAR_WIDTH + 10} y={h - 8} fontSize="7" className="fill-slate-300 font-medium">1U Server</text>
      )}
    </svg>
  );
};
export default Server1UIcon;
