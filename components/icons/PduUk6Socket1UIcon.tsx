
import React from 'react';
import { ItemColorTheme, PortDisplayStatus, Port } from '../../types'; // Added Port
import { useCabinet } from '../../hooks/useCabinetStore'; // Added useCabinet

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const PduUk6Socket1UIcon: React.FC<React.SVGProps<SVGSVGElement> & { 
    isPreview?: boolean;
    portConnectionStates?: { [portId: string]: PortDisplayStatus };
    definitionId?: string;
    colorTheme?: ItemColorTheme;
    isPoEConfigActive?: boolean; 
}> = ({ isPreview, portConnectionStates, definitionId, colorTheme, isPoEConfigActive, ...props }) => {
  const h = BASE_U_HEIGHT; 
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.75; 
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const socketWidth = 30 * detailScale;
  const socketHeight = 30 * detailScale;
  
  const { getDefinitionById } = useCabinet();
  const pduDefinition = definitionId ? getDefinitionById(definitionId) : undefined;
  const outletPorts = pduDefinition?.ports.filter(p => p.type === 'PowerOutlet' && p.side === 'front') || [];
  const numSocketsToRender = outletPorts.length > 0 ? outletPorts.length : 6; // Fallback if ports not found

  const socketSpacing = (mainBodyWidth - numSocketsToRender * socketWidth) / (numSocketsToRender + 1); 

  const renderUkSocket = (x: number, y: number, portIdFromDef: string) => {
    const portState = portConnectionStates?.[portIdFromDef];
    let socketOuterFill = "fill-slate-800"; // Default
    // Example: Change color if port is in a pending connection state
    if (portState?.status === 'pending-target-compatible') {
        socketOuterFill = "fill-orange-600";
    } else if (portState?.status === 'connected') {
        socketOuterFill = "fill-green-700"; // Example for connected
    }


    return (
    <g key={portIdFromDef} id={portIdFromDef} transform={`translate(${x}, ${y})`}>
      <rect width={socketWidth} height={socketHeight} rx="2" className={socketOuterFill} />
      <rect x={socketWidth * 0.4} y={socketHeight * 0.15} width={socketWidth * 0.2} height={socketHeight * 0.25} className="fill-slate-500" /> 
      <rect x={socketWidth * 0.15} y={socketHeight * 0.55} width={socketWidth * 0.2} height={socketHeight * 0.3} className="fill-slate-500" /> 
      <rect x={socketWidth * 0.65} y={socketHeight * 0.55} width={socketWidth * 0.2} height={socketHeight * 0.3} className="fill-slate-500" /> 
      <circle cx={socketWidth * 0.85} cy={socketHeight * 0.2} r={socketWidth*0.08} className="fill-red-500" />
    </g>
  )};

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
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-600" /> 
      {outletPorts.map((port, i) => renderUkSocket(
        mainBodyX + socketSpacing * (i + 1) + socketWidth * i,
        mainBodyY + (mainBodyHeight - socketHeight) / 2,
        port.id // Pass the actual port ID
      ))}
      {/* Fallback rendering if ports couldn't be loaded, for visual consistency in editor */}
      {outletPorts.length === 0 && [...Array(numSocketsToRender)].map((_, i) => renderUkSocket(
         mainBodyX + socketSpacing * (i + 1) + socketWidth * i,
         mainBodyY + (mainBodyHeight - socketHeight) / 2,
         `outlet${i+1}` // Fallback ID, not ideal for interaction but visually consistent
      ))}
      {isPreview && (
         <text x={w/2} y={mainBodyY + mainBodyHeight + 8 * detailScale} fontSize={4*detailScale} textAnchor="middle" className="fill-slate-700 font-semibold">6x UK PDU</text>
      )}
      {!isPreview && (
        <text x={mainBodyX + 10} y={h - 5} fontSize="6" className="fill-slate-300 font-medium">1U PDU - 6 UK Sockets</text>
      )}
    </svg>
  );
};
export default PduUk6Socket1UIcon;
