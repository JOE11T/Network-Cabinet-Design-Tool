import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const STANDARD_RACK_EAR_WIDTH = 30;

// Keep these proportions if they define the front-view device size relative to plates
const ROUTER_BODY_PROPORTION_OF_INNER_WIDTH = 0.6;
const ROUTER_PLATE_PROPORTION_OF_INNER_WIDTH = (1 - ROUTER_BODY_PROPORTION_OF_INNER_WIDTH) / 2;


const IspRouter1UIcon_Rear: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = ({
  isPreview,
  portConnectionStates,
  definitionId,
  colorTheme,
  ...props
}) => {
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  // Calculate router body dimensions based on full rack width and proportions
  const innerWidthForRouterAndPlates = w - 2 * STANDARD_RACK_EAR_WIDTH;
  const routerPlateWidth = innerWidthForRouterAndPlates * ROUTER_PLATE_PROPORTION_OF_INNER_WIDTH;
  const routerActualBodyWidth = innerWidthForRouterAndPlates * ROUTER_BODY_PROPORTION_OF_INNER_WIDTH;

  const routerBodyVisualHeight = h * 0.95;
  const routerBodyVisualY = (h - routerBodyVisualHeight) / 2;

  // Calculate X positions
  const leftStdEarX = 0;
  const leftPlateX = STANDARD_RACK_EAR_WIDTH;
  const routerBodyX = leftPlateX + routerPlateWidth;
  // const rightPlateX = routerBodyX + routerActualBodyWidth; // Not needed for this simplified rear
  // const rightStdEarX = rightPlateX + routerPlateWidth; // Not needed

  const powerPortId = 'pwr1-isprouter'; // From constants.ts
  const deviceName = "ISP Router";
  
  // DC Jack properties
  const dcJackRadius = 3.5 * detailScale;
  const dcJackPinRadius = 1.2 * detailScale;
  // Position on the left side of the router body for rear view
  const dcJackX = routerBodyX + 15 * detailScale; 
  const dcJackY = routerBodyVisualY + routerBodyVisualHeight / 2;

  const portState = portConnectionStates?.[powerPortId];
  let jackOuterFill = "fill-slate-500";
  let jackPinFill = "fill-slate-700";

  if (portState?.status === 'connected') {
    jackOuterFill = "fill-green-500";
    jackPinFill = "fill-green-700";
  } else if (portState?.status === 'pending-source') {
    jackOuterFill = "fill-yellow-400";
    jackPinFill = "fill-yellow-600";
  } else if (portState?.status === 'pending-target-compatible') {
    jackOuterFill = "fill-orange-400";
    jackPinFill = "fill-orange-600";
  }

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...props}>
      {/* Standard Rack Ears */}
      {[leftStdEarX, routerBodyX + routerActualBodyWidth + routerPlateWidth].map(earXPos => (
        <g key={`rear-ear-${earXPos}`}>
          <rect x={earXPos} y="0" width={STANDARD_RACK_EAR_WIDTH} height={h} className="fill-slate-500" />
          <circle cx={earXPos + STANDARD_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earXPos + STANDARD_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      {/* Mounting Plates (visual fillers) */}
      <rect x={leftPlateX} y={routerBodyVisualY} width={routerPlateWidth} height={routerBodyVisualHeight} className="fill-slate-600" />
      <rect x={routerBodyX + routerActualBodyWidth} y={routerBodyVisualY} width={routerPlateWidth} height={routerBodyVisualHeight} className="fill-slate-600" />
      
      {/* Router Body - Rear View (simplified) */}
      <rect
        x={routerBodyX}
        y={routerBodyVisualY}
        width={routerActualBodyWidth}
        height={routerBodyVisualHeight}
        rx={1 * detailScale}
        className="fill-slate-700 stroke-slate-500" // Darker body for rear
        strokeWidth="0.5"
      />

      {/* DC Power Jack */}
      <g id={powerPortId}>
        <circle cx={dcJackX} cy={dcJackY} r={dcJackRadius} className={jackOuterFill} />
        <circle cx={dcJackX} cy={dcJackY} r={dcJackPinRadius} className={jackPinFill} />
      </g>
      {isPreview && (
        <text x={dcJackX + dcJackRadius + 2*detailScale} y={dcJackY + 1.5*detailScale} fontSize={3*detailScale} className="fill-slate-300">12V DC</text>
      )}
      
      {/* Optional: Add a few vent holes if desired for realism */}
      {[...Array(3)].map((_, i) => (
        <circle 
          key={`vent-${i}`}
          cx={routerBodyX + routerActualBodyWidth - (15 * detailScale) - (i * 10 * detailScale)} 
          cy={routerBodyVisualY + routerBodyVisualHeight / 2} 
          r={2 * detailScale} 
          className="fill-slate-600 opacity-70"
        />
      ))}

      {isPreview && (
        <text x={routerBodyX + routerActualBodyWidth * 0.65} y={routerBodyVisualY + routerBodyVisualHeight * 0.5} textAnchor="middle" dominantBaseline="middle" fontSize={4*detailScale} className="fill-slate-400">
          {deviceName} (Rear)
        </text>
      )}
    </svg>
  );
};
export default IspRouter1UIcon_Rear;