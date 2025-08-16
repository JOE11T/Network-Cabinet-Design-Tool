

import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;
const BASE_LCD_LEFT_MARGIN = 10;
const BASE_LCD_SIZE = 35;
const BASE_HDD_BAY_WIDTH = 100; 
const BASE_HDD_LCD_MARGIN = 10;
const BASE_HDD_SWITCH_MARGIN = 10;
const BASE_RJ45_PORT_WIDTH = 10; 
const BASE_RJ45_PORT_HEIGHT = 7;
const BASE_RJ45_PORT_SPACING_X = 1.5;
const BASE_RJ45_PORT_SPACING_Y = 1.5;
const BASE_RJ45_BLOCK_PADDING = 1;
const BASE_RJ45_SWITCH_WAN_MARGIN = 8;
const BASE_RJ45_WAN_SFP_STACK_MARGIN = 6;
const BASE_SFP_PORT_WIDTH = 10;
const BASE_SFP_PORT_HEIGHT = 8;
const BASE_SFP_PORT_SPACING_Y = 2; 
const BASE_SFP_STACK_RESET_MARGIN = 6;
const BASE_RESET_RADIUS = 2;
const BASE_RESET_RIGHT_CLEARANCE = 4;

const UdmProIcon: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean; 
  isPoEConfigActive?: boolean; // Renamed from isPoEActive (device config)
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string; 
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, isPoEConfigActive, colorTheme, ...restProps } = props;
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;
  const lightningColor = "fill-yellow-400";

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const resetRadiusVisual = BASE_RESET_RADIUS * detailScale;
  const resetX = (mainBodyX + mainBodyWidth) - (BASE_RESET_RIGHT_CLEARANCE * detailScale) - resetRadiusVisual;
  const resetY = h / 2;

  const SFP_PORT_WIDTH = BASE_SFP_PORT_WIDTH * detailScale;
  const SFP_PORT_HEIGHT = BASE_SFP_PORT_HEIGHT * detailScale;
  const SFP_PORT_SPACING_Y_INTERNAL = BASE_SFP_PORT_SPACING_Y * detailScale;
  const sfpStackHeight = (2 * SFP_PORT_HEIGHT) + SFP_PORT_SPACING_Y_INTERNAL;
  const sfpStackWidth = SFP_PORT_WIDTH; 
  const sfpStackX = resetX - resetRadiusVisual - (BASE_SFP_STACK_RESET_MARGIN * detailScale) - sfpStackWidth;
  const sfpStackVisualCenterY = h / 2;
  const sfpStackVisualStartY = sfpStackVisualCenterY - sfpStackHeight / 2;
  const sfpLanY = sfpStackVisualStartY;
  const sfpWanY = sfpStackVisualStartY + SFP_PORT_HEIGHT + SFP_PORT_SPACING_Y_INTERNAL;

  const RJ45_PORT_WIDTH = BASE_RJ45_PORT_WIDTH * detailScale;
  const RJ45_PORT_HEIGHT = BASE_RJ45_PORT_HEIGHT * detailScale;
  const wanRj45PortX = sfpStackX - (BASE_RJ45_WAN_SFP_STACK_MARGIN * detailScale) - RJ45_PORT_WIDTH;
  const wanRj45PortY = sfpWanY + (SFP_PORT_HEIGHT / 2) - (RJ45_PORT_HEIGHT / 2);

  const RJ45_PORT_SPACING_X_INTERNAL = BASE_RJ45_PORT_SPACING_X * detailScale;
  const RJ45_PORT_SPACING_Y_INTERNAL = BASE_RJ45_PORT_SPACING_Y * detailScale;
  const RJ45_BLOCK_PADDING_INTERNAL = BASE_RJ45_BLOCK_PADDING * detailScale;
  const rj45BlockPortsPerRow = 4;
  const rj45BlockNumRows = 2;
  const rj45BlockContentWidth = (rj45BlockPortsPerRow * RJ45_PORT_WIDTH) + ((rj45BlockPortsPerRow - 1) * RJ45_PORT_SPACING_X_INTERNAL);
  const rj45BlockContentHeight = (rj45BlockNumRows * RJ45_PORT_HEIGHT) + ((rj45BlockNumRows - 1) * RJ45_PORT_SPACING_Y_INTERNAL);
  const rj45BlockActualWidth = rj45BlockContentWidth + 2 * RJ45_BLOCK_PADDING_INTERNAL;
  const rj45BlockActualHeight = rj45BlockContentHeight + 2 * RJ45_BLOCK_PADDING_INTERNAL;
  const rj45BlockX = wanRj45PortX - (BASE_RJ45_SWITCH_WAN_MARGIN * detailScale) - rj45BlockActualWidth;
  const rj45BlockY = mainBodyY + (mainBodyHeight - rj45BlockActualHeight) / 2;

  const hddBayWidth = BASE_HDD_BAY_WIDTH * detailScale;
  const hddBayHeight = mainBodyHeight * 0.75 * detailScale; 
  const hddBayX = rj45BlockX - (BASE_HDD_SWITCH_MARGIN * detailScale) - hddBayWidth;
  const hddBayY = mainBodyY + (mainBodyHeight - hddBayHeight) / 2; 

  const lcdSize = BASE_LCD_SIZE * detailScale;
  const lcdX = mainBodyX + (BASE_LCD_LEFT_MARGIN * detailScale); 
  const lcdY = (h - lcdSize) / 2;
  const lcdCenterX = lcdX + lcdSize / 2;
  const lcdCenterY = lcdY + lcdSize / 2;
  const lcdMainDotRadius = 5 * detailScale;
  const lcdSmallDotRadius = 1.8 * detailScale;

  const getPortFillColor = (portId: string, isWanPort?: boolean, isSfpPort?: boolean) => {
    const portState = portConnectionStates?.[portId];
    const status = portState?.status;
    if (status === 'connected') return isSfpPort ? "fill-green-600" : "fill-green-600"; // Green for connected
    if (status === 'pending-source') return "fill-yellow-500";
    if (status === 'pending-target-compatible') return "fill-orange-500";
    return isWanPort ? (isSfpPort ? "fill-blue-700" : "fill-blue-800") : (isSfpPort ? "fill-slate-700" : "fill-slate-800");
  };

  const renderSingleRJ45Port = (px: number, py: number, portId: string, isWan?: boolean, portLabel?: string) => {
    const innerFill = getPortFillColor(portId, isWan, false);
    const portState = portConnectionStates?.[portId];
    const isPoeActiveOnLink = portState?.isPoeActive;

    // Path definition relative to (0,0) of the port
    const boltPathD = `
      M ${RJ45_PORT_WIDTH * 0.35} ${RJ45_PORT_HEIGHT * 0.2} 
      L ${RJ45_PORT_WIDTH * 0.2} ${RJ45_PORT_HEIGHT * 0.55} 
      L ${RJ45_PORT_WIDTH * 0.45} ${RJ45_PORT_HEIGHT * 0.55} 
      L ${RJ45_PORT_WIDTH * 0.3} ${RJ45_PORT_HEIGHT * 0.8}
      L ${RJ45_PORT_WIDTH * 0.65} ${RJ45_PORT_HEIGHT * 0.45}
      L ${RJ45_PORT_WIDTH * 0.5} ${RJ45_PORT_HEIGHT * 0.45}
      Z`;
    // Transform to move to (px,py), then apply original scale and fine-tuning translate
    const boltTransform = `translate(${px}, ${py}) scale(0.7) translate(${(RJ45_PORT_WIDTH * 0.25) / detailScale}, ${(RJ45_PORT_HEIGHT * 0.2) / detailScale})`;

    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={RJ45_PORT_WIDTH} height={RJ45_PORT_HEIGHT} rx="1" className={`${isWan ? "fill-blue-700 stroke-blue-500" : "fill-slate-700 stroke-slate-500"}`} strokeWidth="0.5" />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={RJ45_PORT_WIDTH - 1*detailScale} height={RJ45_PORT_HEIGHT - 1*detailScale} rx="0.5" className={innerFill} />
        {isPoeActiveOnLink && (
           <path 
            d={boltPathD}
            className={lightningColor} 
            transform={boltTransform}
          />
        )}
        {isPreview && portLabel && <text x={px + RJ45_PORT_WIDTH/2} y={py + RJ45_PORT_HEIGHT + 3*detailScale} fontSize={2*detailScale} textAnchor="middle" className={`${isWan ? "fill-blue-700" : "fill-slate-700"}`}>{portLabel}</text>}
      </g>
    );
  };
  
  const renderSfpPort = (px: number, py: number, portId: string, isWan?: boolean, label?: string) => {
     const innerFill = getPortFillColor(portId, isWan, true);
     return (
       <g key={portId} id={portId}>
          <rect x={px} y={py} width={SFP_PORT_WIDTH} height={SFP_PORT_HEIGHT} rx="1" className={`${isWan ? "fill-blue-600 stroke-blue-500" : "fill-slate-600 stroke-slate-500"}`} strokeWidth="0.5" />
          <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={SFP_PORT_WIDTH - 1*detailScale} height={SFP_PORT_HEIGHT - 1*detailScale} rx="0.5" className={innerFill} />
          <line x1={px + 2*detailScale} y1={py + SFP_PORT_HEIGHT/2} x2={px + SFP_PORT_WIDTH - 2*detailScale} y2={py + SFP_PORT_HEIGHT/2} className="stroke-slate-500" strokeWidth={0.5*detailScale}/>
          {isPreview && label && <text x={px + SFP_PORT_WIDTH/2} y={py + SFP_PORT_HEIGHT + 3*detailScale} fontSize={2*detailScale} textAnchor="middle" className="fill-slate-700">{label}</text>}
        </g>
     );
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-300" />
      <g>
        <rect x={lcdX} y={lcdY} width={lcdSize} height={lcdSize} rx={2 * detailScale} className="fill-slate-800" />
        <circle cx={lcdCenterX} cy={lcdCenterY} r={lcdMainDotRadius} className="fill-sky-500">
          {isPreview && <animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite" />}
        </circle>
        <circle cx={lcdCenterX} cy={lcdCenterY} r={lcdMainDotRadius * 0.6} className="fill-sky-300" />
        <circle cx={lcdCenterX - lcdSize * 0.25} cy={lcdCenterY - lcdSize * 0.25} r={lcdSmallDotRadius} className="fill-sky-600" />
        <circle cx={lcdCenterX + lcdSize * 0.25} cy={lcdCenterY - lcdSize * 0.25} r={lcdSmallDotRadius} className="fill-slate-600" />
        <circle cx={lcdCenterX - lcdSize * 0.25} cy={lcdCenterY + lcdSize * 0.25} r={lcdSmallDotRadius} className="fill-slate-600" />
        <circle cx={lcdCenterX + lcdSize * 0.25} cy={lcdCenterY + lcdSize * 0.25} r={lcdSmallDotRadius} className="fill-sky-600" />
        {isPreview && <text x={lcdCenterX} y={lcdY + lcdSize + 4*detailScale} fontSize={2.5*detailScale} textAnchor="middle" className="fill-slate-700 font-semibold">UDM Pro</text>}
      </g>
      <rect x={hddBayX} y={hddBayY} width={hddBayWidth} height={hddBayHeight} rx={2 * detailScale} className="fill-slate-400 stroke-slate-500" strokeWidth="0.5" />
      <circle cx={hddBayX + hddBayWidth - (6 * detailScale)} cy={hddBayY + (6 * detailScale)} r={1.5 * detailScale} className="fill-slate-600 opacity-70" />
      {isPreview && <text x={hddBayX + hddBayWidth/2} y={hddBayY - 2.5*detailScale} fontSize={2.5*detailScale} textAnchor="middle" className="fill-slate-600">3.5" HDD</text>}
      {[...Array(rj45BlockNumRows)].map((_, rowIdx) => 
        [...Array(rj45BlockPortsPerRow)].map((_, colIdx) => {
          const portX = rj45BlockX + RJ45_BLOCK_PADDING_INTERNAL + colIdx * (RJ45_PORT_WIDTH + RJ45_PORT_SPACING_X_INTERNAL);
          const portY = rj45BlockY + RJ45_BLOCK_PADDING_INTERNAL + rowIdx * (RJ45_PORT_HEIGHT + RJ45_PORT_SPACING_Y_INTERNAL);
          const portNum = rowIdx * rj45BlockPortsPerRow + colIdx + 1;
          const portId = `eth${portNum}`; 
          return renderSingleRJ45Port(portX, portY, portId, false, isPreview ? `${portNum}` : undefined);
        })
      )}
      {isPreview && <text x={rj45BlockX + rj45BlockActualWidth/2} y={rj45BlockY - 2.5*detailScale} fontSize={2.5*detailScale} textAnchor="middle" className="fill-slate-600">8-Port Switch</text>}
      {renderSingleRJ45Port(wanRj45PortX, wanRj45PortY, 'wan-rj45', true, "GbE WAN")}
      {renderSfpPort(sfpStackX, sfpLanY, 'sfp-lan', false, '10G SFP+ LAN')}
      {renderSfpPort(sfpStackX, sfpWanY, 'sfp-wan', true, '10G SFP+ WAN')}
      <g>
        <circle cx={resetX} cy={resetY} r={resetRadiusVisual} className="fill-slate-500" />
        {isPreview && <text x={resetX} y={resetY - resetRadiusVisual - 1*detailScale} fontSize={2.5*detailScale} textAnchor="middle" className="fill-slate-600">RST</text>}
      </g>
      {!isPreview && (
        <text x={lcdX + 5} y={h - 5} fontSize="6" className="fill-slate-600 font-medium">UDM Pro</text>
      )}
    </svg>
  );
};
export default UdmProIcon;
