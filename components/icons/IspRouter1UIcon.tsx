
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44; 
const BASE_RACK_WIDTH = 500; 
const STANDARD_RACK_EAR_WIDTH = 30; 

const ROUTER_BODY_PROPORTION_OF_INNER_WIDTH = 0.6; // Increased to make more space on router body
const ROUTER_PLATE_PROPORTION_OF_INNER_WIDTH = (1 - ROUTER_BODY_PROPORTION_OF_INNER_WIDTH) / 2;

const ROUTER_SFP_WIDTH = 10;
const ROUTER_SFP_HEIGHT = 8;
const ROUTER_RJ45_WIDTH = 12;
const ROUTER_RJ45_HEIGHT = 8;
const ROUTER_PORT_SPACING = 3;
const ROUTER_SFP_RJ45_GROUP_SPACING = 10; // Space between WAN SFP and first LAN port group

const IspRouter1UIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
  isPoEConfigActive?: boolean; 
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, colorTheme, isPoEConfigActive, ...restProps } = props;
  const h = BASE_U_HEIGHT; 
  const w = BASE_RACK_WIDTH; 
  const detailScale = isPreview ? 1.1 : 1;

  const innerWidthForRouterAndPlates = w - 2 * STANDARD_RACK_EAR_WIDTH;
  
  const routerPlateWidth = innerWidthForRouterAndPlates * ROUTER_PLATE_PROPORTION_OF_INNER_WIDTH;
  const routerActualBodyWidth = innerWidthForRouterAndPlates * ROUTER_BODY_PROPORTION_OF_INNER_WIDTH;

  const routerBodyVisualHeight = h * 0.95; 
  const routerBodyVisualY = (h - routerBodyVisualHeight) / 2;
  
  const leftStdEarX = 0;
  const leftPlateX = STANDARD_RACK_EAR_WIDTH;
  const routerBodyX = leftPlateX + routerPlateWidth;
  const rightPlateX = routerBodyX + routerActualBodyWidth;
  const rightStdEarX = rightPlateX + routerPlateWidth;


  const sfpW = ROUTER_SFP_WIDTH * detailScale;
  const sfpH = ROUTER_SFP_HEIGHT * detailScale;
  const rj45W = ROUTER_RJ45_WIDTH * detailScale;
  const rj45H = ROUTER_RJ45_HEIGHT * detailScale;
  const portSpacing = ROUTER_PORT_SPACING * detailScale;
  const sfpRj45GroupSpacing = ROUTER_SFP_RJ45_GROUP_SPACING * detailScale;
  const lightningColor = "fill-yellow-400";

  // WAN SFP Port (Leftmost on router body)
  const wanSfpX = routerBodyX + 10 * detailScale;
  const wanSfpY = routerBodyVisualY + (routerBodyVisualHeight - sfpH) / 2;
  const wanSfpPortId = 'sfp-wan'; // Corrected ID based on constants
  const wanSfpPortState = portConnectionStates?.[wanSfpPortId];
  let wanSfpInnerFill = "fill-blue-700"; 
  if (wanSfpPortState?.status === 'connected') wanSfpInnerFill = "fill-green-600";
  else if (wanSfpPortState?.status === 'pending-source') wanSfpInnerFill = "fill-yellow-500";
  else if (wanSfpPortState?.status === 'pending-target-compatible') wanSfpInnerFill = "fill-orange-500";

  // RJ45 LAN Ports start after WAN SFP
  const rj45StartY = routerBodyVisualY + (routerBodyVisualHeight - rj45H) / 2;
  let currentRj45X = wanSfpX + sfpW + sfpRj45GroupSpacing;
  const numRj45Ports = 4;

  // New Access SFP+ Port (Rightmost on router body)
  const accessSfpX = routerBodyX + routerActualBodyWidth - (10 * detailScale) - sfpW;
  const accessSfpY = routerBodyVisualY + (routerBodyVisualHeight - sfpH) / 2;
  const accessSfpPortId = 'sfp-access';
  const accessSfpPortState = portConnectionStates?.[accessSfpPortId];
  let accessSfpInnerFill = "fill-slate-700"; // Default for LAN SFP
  if (accessSfpPortState?.status === 'connected') accessSfpInnerFill = "fill-green-600";
  else if (accessSfpPortState?.status === 'pending-source') accessSfpInnerFill = "fill-yellow-500";
  else if (accessSfpPortState?.status === 'pending-target-compatible') accessSfpInnerFill = "fill-orange-500";

  const renderRJ45Port = (px: number, py: number, portIdNum: number) => {
    const portId = `eth${portIdNum}`;
    const portState = portConnectionStates?.[portId];
    const status = portState?.status;
    const isPoeActiveOnLink = portState?.isPoeActive;
    let innerFill = "fill-slate-800"; 
    if (status === 'connected') innerFill = "fill-green-600";
    else if (status === 'pending-source') innerFill = "fill-yellow-500";
    else if (status === 'pending-target-compatible') innerFill = "fill-orange-500";

    const boltPathD = `
      M ${rj45W * 0.35} ${rj45H * 0.2} L ${rj45W * 0.2} ${rj45H * 0.55} L ${rj45W * 0.45} ${rj45H * 0.55} 
      L ${rj45W * 0.3} ${rj45H * 0.8} L ${rj45W * 0.65} ${rj45H * 0.45} L ${rj45W * 0.5} ${rj45H * 0.45} Z`;
    const boltTransform = `translate(${px}, ${py}) scale(0.7) translate(${(rj45W * 0.25) / detailScale}, ${(rj45H * 0.2) / detailScale})`;

    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={rj45W} height={rj45H} rx="1" className="fill-slate-600 stroke-slate-500" strokeWidth="0.5" />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={rj45W - 1*detailScale} height={rj45H - 1*detailScale} rx="0.5" className={innerFill} />
        {isPoeActiveOnLink && (<path d={boltPathD} className={lightningColor} transform={boltTransform}/>)}
        {isPreview && <text x={px + rj45W/2} y={py - 1.5*detailScale} fontSize={2.5*detailScale} textAnchor="middle" className="fill-slate-200 select-none">{portIdNum}</text>}
      </g>
    );
  };
  
  const renderSfpPort = (px: number, py: number, portIdStr: string, label: string, isWan: boolean) => {
    const portState = portConnectionStates?.[portIdStr];
    let innerFill = isWan ? "fill-blue-700" : "fill-slate-700";
    if (portState?.status === 'connected') innerFill = "fill-green-600";
    else if (portState?.status === 'pending-source') innerFill = "fill-yellow-500";
    else if (portState?.status === 'pending-target-compatible') innerFill = "fill-orange-500";

    return (
      <g key={portIdStr} id={portIdStr}>
        <rect x={px} y={py} width={sfpW} height={sfpH} rx="1" className={`${isWan ? "fill-blue-600 stroke-blue-500" : "fill-slate-600 stroke-slate-500"}`} strokeWidth="0.5" />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={sfpW - 1*detailScale} height={sfpH - 1*detailScale} rx="0.5" className={innerFill} />
        {isPreview && <text x={px + sfpW/2} y={py - 1.5*detailScale} fontSize={2.5*detailScale} textAnchor="middle" className="fill-slate-200 select-none">{label}</text>}
      </g>
    );
  };


  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      {[leftStdEarX, rightStdEarX].map(earXPos => (
        <g key={`ear-${earXPos}`}>
          <rect x={earXPos} y="0" width={STANDARD_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earXPos + STANDARD_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earXPos + STANDARD_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={leftPlateX} y={routerBodyVisualY} width={routerPlateWidth} height={routerBodyVisualHeight} className="fill-slate-600" />
      <rect x={rightPlateX} y={routerBodyVisualY} width={routerPlateWidth} height={routerBodyVisualHeight} className="fill-slate-600" />
      <rect x={routerBodyX} y={routerBodyVisualY} width={routerActualBodyWidth} height={routerBodyVisualHeight} rx={1 * detailScale} className="fill-slate-700 stroke-slate-500" strokeWidth="0.5"/>
      <text x={routerBodyX + routerActualBodyWidth * 0.5} y={routerBodyVisualY + routerBodyVisualHeight * 0.25} textAnchor="middle" fontSize={5 * detailScale} className="fill-slate-300 font-sans font-bold" style={{ letterSpacing: `${0.5 * detailScale}px`}}>
        M ISPs Router TIK
      </text>
      
      {renderSfpPort(wanSfpX, wanSfpY, wanSfpPortId, "SFP WAN", true)}
      
      {[...Array(numRj45Ports)].map((_, i) => {
        const portX = currentRj45X + i * (rj45W + portSpacing);
        // Ensure RJ45 ports do not overlap with the Access SFP port area
        if (portX + rj45W < accessSfpX - portSpacing) { // Check against start of Access SFP - portSpacing
            return renderRJ45Port(portX, rj45StartY, i + 1);
        }
        return null;
      })}

      {renderSfpPort(accessSfpX, accessSfpY, accessSfpPortId, "SFP LAN", false)}

      {!isPreview && (
        <text x={routerBodyX + 10} y={routerBodyVisualY + routerBodyVisualHeight - 6} fontSize="7" className="fill-slate-300 font-medium">ISP Router</text>
      )}
    </svg>
  );
};
export default IspRouter1UIcon;
