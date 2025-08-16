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

const CiscoMerakiMxFirewallIcon_Rear: React.FC<DeviceRearProps> = ({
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

  const powerPortId = "pwr1-meraki";
  const deviceName = "Cisco Meraki MX";
  const numFans = 0; // Meraki MX smaller units are often passively cooled or have side vents not prominent on rear.

  const psuWidth = 30 * detailScale;
  const psuHeight = 20 * detailScale;
  const psuY = mainBodyY + (mainBodyHeight - psuHeight) / 2;
  const psuX = mainBodyX + 15 * detailScale;

  const portState = portConnectionStates?.[powerPortId];
  let inletBorderColor = "stroke-slate-600";
  if (portState?.status === 'connected') inletBorderColor = "stroke-green-500";
  else if (portState?.status === 'pending-source') inletBorderColor = "stroke-yellow-400";
  else if (portState?.status === 'pending-target-compatible') inletBorderColor = "stroke-orange-400";

  const renderPsuInlet = (x: number, y: number, pId: string) => (
    <g id={pId}>
      <rect x={x} y={y} width={psuWidth} height={psuHeight} rx="2" className={`fill-slate-700 ${inletBorderColor}`} strokeWidth="0.75" />
      <rect x={x + psuWidth * 0.25} y={y + psuHeight * 0.2} width={psuWidth * 0.15} height={psuHeight * 0.6} className="fill-slate-500" />
      <rect x={x + psuWidth * 0.425} y={y + psuHeight * 0.2} width={psuWidth * 0.15} height={psuHeight * 0.6} className="fill-slate-500" />
      <rect x={x + psuWidth * 0.6} y={y + psuHeight * 0.2} width={psuWidth * 0.15} height={psuHeight * 0.6} className="fill-slate-500" />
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
      {renderPsuInlet(psuX, psuY, powerPortId)}
      {/* No fans rendered by default for this model's rear */}
      {isPreview && (<text x={w/2} y={h - 5 * detailScale} fontSize={4*detailScale} textAnchor="middle" className="fill-slate-700 font-semibold">{deviceName} (Rear)</text>)}
    </svg>
  );
};
export default CiscoMerakiMxFirewallIcon_Rear;