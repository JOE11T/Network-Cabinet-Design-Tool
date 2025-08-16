
import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types'; // Added PortDisplayStatus
import { useCabinet } from '../../hooks/useCabinetStore'; // Added useCabinet


const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const PduUk6Socket1UIcon_Rear: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean;
  definitionId?: string;
  colorTheme?: ItemColorTheme;
  portConnectionStates?: { [portId: string]: PortDisplayStatus }; // Added portConnectionStates
}> = ({ isPreview, definitionId, colorTheme, portConnectionStates, ...props }) => {
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.75; 
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const cordEntryDiameter = 15 * detailScale;
  const cordEntryX = mainBodyX + 20 * detailScale;
  const cordEntryY = mainBodyY + mainBodyHeight / 2;
  
  const pduInletPortId = 'pdu-inlet'; // Standardized ID for the PDU's power input port
  const portState = portConnectionStates?.[pduInletPortId];
  let inletFill = "fill-slate-800"; // Default fill
  if (portState?.status === 'connected') {
    inletFill = "fill-green-700";
  } else if (portState?.status === 'pending-target-compatible') {
    inletFill = "fill-orange-600";
  } else if (portState?.status === 'pending-source') {
    inletFill = "fill-yellow-500";
  }


  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-500" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-500" />
          <circle cx={earX+BASE_RACK_EAR_WIDTH/2} cy={h*0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earX+BASE_RACK_EAR_WIDTH/2} cy={h*0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-600" />
      
      <g id={pduInletPortId}> {/* Assign ID to the group representing the port */}
        <circle cx={cordEntryX} cy={cordEntryY} r={cordEntryDiameter / 2} className={inletFill} />
        <circle cx={cordEntryX} cy={cordEntryY} r={cordEntryDiameter / 3} className="fill-slate-700" /> {/* Inner circle, could also use portState */}
        {isPreview && <text x={cordEntryX + cordEntryDiameter + 2*detailScale} y={cordEntryY + 2 * detailScale} fontSize={4*detailScale} className="fill-slate-300">Input</text>}
      </g>

      {isPreview && (<text x={w/2} y={h - 5 * detailScale} fontSize={5*detailScale} textAnchor="middle" className="fill-slate-300 font-semibold">PDU Rear (Input)</text>)}
    </svg>
  );
};
export default PduUk6Socket1UIcon_Rear;
