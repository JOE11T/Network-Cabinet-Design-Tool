
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types'; // Import if needed for prop type

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

// Updated props to include those passed by RackPlacedItem for type compatibility
const GenericDeviceIcon_Rear: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean; 
  customName?: string; 
  sizeU?: number;
  isPoEActive?: boolean; // Added for type compatibility - might be isPoEConfigActive in newer components
  portConnectionStates?: { [portId: string]: PortDisplayStatus }; // Changed PortConnectionStatus to PortDisplayStatus
  definitionId?: string; // Added for type compatibility
  colorTheme?: ItemColorTheme; // Added
}> = (props) => {
  const { 
    isPreview, 
    customName = "Custom Device", 
    sizeU = 1, 
    // isPoEActive, portConnectionStates, definitionId are destructured but might not be used visually by this generic icon
    definitionId,
    isPoEActive, // This might be isPoEConfigActive if used
    portConnectionStates,
    colorTheme,
    ...restProps 
  } = props;

  const h = BASE_U_HEIGHT * sizeU;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const psuPlaceholderX = mainBodyX + 15 * detailScale;
  const psuPlaceholderY = mainBodyY + mainBodyHeight * 0.3;
  const psuPlaceholderWidth = 30 * detailScale;
  const psuPlaceholderHeight = 20 * detailScale;

  const currentCustomName = typeof customName === 'string' ? customName : "Custom Device";
  const displayText = `${currentCustomName} (${sizeU}U) - Rear`;
  const fontSize = Math.max(8 * detailScale, Math.min((isPreview ? 14 : 10) * detailScale, (30 / sizeU) * detailScale));


  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-500" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-500" />
          <circle cx={earX+BASE_RACK_EAR_WIDTH/2} cy={h*0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earX+BASE_RACK_EAR_WIDTH/2} cy={h*0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-400" />
      
      {/* Placeholder for a power inlet */}
      <rect x={psuPlaceholderX} y={psuPlaceholderY} width={psuPlaceholderWidth} height={psuPlaceholderHeight} rx="1" className="fill-slate-300 opacity-60" />
      <text x={psuPlaceholderX + psuPlaceholderWidth + 5*detailScale} y={psuPlaceholderY + psuPlaceholderHeight/2 + 2*detailScale} fontSize={6*detailScale} className="fill-slate-600">PWR</text>

      <text
        x={w / 2}
        y={h / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={fontSize}
        className="fill-slate-700 font-medium select-none"
      >
        {isPreview ? displayText : `${currentCustomName} (Rear)`}
      </text>
    </svg>
  );
};
export default GenericDeviceIcon_Rear;
