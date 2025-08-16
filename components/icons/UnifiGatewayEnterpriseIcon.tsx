import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const BASE_RJ45_PORT_WIDTH = 10;
const BASE_RJ45_PORT_HEIGHT = 7;
const BASE_SFP_PORT_WIDTH = 10;
const BASE_SFP_PORT_HEIGHT = 8;

const UnifiGatewayEnterpriseIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  isPoEConfigActive?: boolean; 
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, isPoEConfigActive, portConnectionStates, definitionId, colorTheme, ...restProps } = props;
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const chassisFill = "fill-slate-300"; 
  const earFill = "fill-slate-400";
  const textFill = "fill-slate-700";
  const screenFill = "fill-slate-800"; // For the screen background
  // Screen dot colors (similar to UDM Pro / UniFi Switch)
  const screenMainDotColor = "fill-sky-500";
  const screenMainDotInnerColor = "fill-sky-300";
  const screenActiveSmallDotColor = "fill-sky-600";
  const screenInactiveSmallDotColor = "fill-slate-600";

  const resetFill = "fill-slate-500";

  // --- Left Area: Screen ---
  const screenContainerWidth = 35 * detailScale; // Slightly wider for the multi-dot screen
  const screenContainerHeight = 35 * detailScale;
  const screenContainerX = mainBodyX + 15 * detailScale;
  const screenContainerY = mainBodyY + (mainBodyHeight - screenContainerHeight) / 2;
  
  const lcdSize = screenContainerWidth * 0.8; // Actual screen part is smaller than its container
  const lcdX = screenContainerX + (screenContainerWidth - lcdSize) / 2;
  const lcdY = screenContainerY + (screenContainerHeight - lcdSize) / 2;
  const lcdCenterX = lcdX + lcdSize / 2;
  const lcdCenterY = lcdY + lcdSize / 2;
  const lcdMainDotRadius = 5 * detailScale;
  const lcdSmallDotRadius = 1.8 * detailScale;

  const screenTextY = screenContainerY + screenContainerHeight + 6 * detailScale;


  // --- Right Area: Ports ---
  const portAreaRightMargin = 10 * detailScale;
  const portSpacing = 4 * detailScale;
  const portCenterY = mainBodyY + mainBodyHeight / 2;

  const RJ45_PORT_WIDTH = BASE_RJ45_PORT_WIDTH * detailScale;
  const RJ45_PORT_HEIGHT = BASE_RJ45_PORT_HEIGHT * detailScale;
  const SFP_PORT_WIDTH = BASE_SFP_PORT_WIDTH * detailScale;
  const SFP_PORT_HEIGHT = BASE_SFP_PORT_HEIGHT * detailScale;

  const resetRadius = 2 * detailScale;
  const resetX = mainBodyX + mainBodyWidth - portAreaRightMargin - resetRadius;
  
  const sfp28Lan2X = resetX - resetRadius - portSpacing - SFP_PORT_WIDTH; // LAN4 SFP28
  const sfpPlusLan2X = sfp28Lan2X - portSpacing - SFP_PORT_WIDTH;      // LAN3 SFP+
  const sfpPlusLan1X = sfpPlusLan2X - portSpacing - SFP_PORT_WIDTH;      // LAN2 SFP+
  const rj45LanX = sfpPlusLan1X - portSpacing - RJ45_PORT_WIDTH;       // LAN1 RJ45
  const sfp28WanX = rj45LanX - portSpacing - SFP_PORT_WIDTH;       // WAN2 SFP28
  const rj45WanX = sfp28WanX - portSpacing - RJ45_PORT_WIDTH;       // WAN1 RJ45
  

  const renderPort = (px: number, py: number, width: number, height: number, portId: string, portLabel: string, isWan?: boolean, isSfp28?: boolean) => {
    const portState = portConnectionStates?.[portId];
    let innerFill = isSfp28 ? "fill-teal-600" : (isWan ? "fill-blue-700" : "fill-slate-700"); 
    if (portState?.status === 'connected') innerFill = "fill-green-500";
    else if (portState?.status === 'pending-source') innerFill = "fill-yellow-400";
    else if (portState?.status === 'pending-target-compatible') innerFill = "fill-orange-400";
    
    const outerFill = isSfp28 ? "fill-teal-500" : (isWan ? "fill-blue-600" : "fill-slate-600");

    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py - height / 2} width={width} height={height} rx="1" className={`${outerFill} stroke-slate-500`} strokeWidth="0.5" />
        <rect x={px + 0.5*detailScale} y={py - height/2 + 0.5*detailScale} width={width - 1*detailScale} height={height - 1*detailScale} rx="0.5" className={innerFill} />
        {isPreview && (<text x={px + width/2} y={py - height/2 - 1.5*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{portLabel}</text>)}
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className={earFill} />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className={earFill} />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={chassisFill} />
      
      {/* UniFi Screen */}
      <g>
        <rect x={lcdX} y={lcdY} width={lcdSize} height={lcdSize} rx={2 * detailScale} className={screenFill} />
        <circle cx={lcdCenterX} cy={lcdCenterY} r={lcdMainDotRadius} className={screenMainDotColor}>
          {isPreview && <animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite" />}
        </circle>
        <circle cx={lcdCenterX} cy={lcdCenterY} r={lcdMainDotRadius * 0.6} className={screenMainDotInnerColor} />
        <circle cx={lcdCenterX - lcdSize * 0.25} cy={lcdCenterY - lcdSize * 0.25} r={lcdSmallDotRadius} className={screenActiveSmallDotColor} />
        <circle cx={lcdCenterX + lcdSize * 0.25} cy={lcdCenterY - lcdSize * 0.25} r={lcdSmallDotRadius} className={screenInactiveSmallDotColor} />
        <circle cx={lcdCenterX - lcdSize * 0.25} cy={lcdCenterY + lcdSize * 0.25} r={lcdSmallDotRadius} className={screenInactiveSmallDotColor} />
        <circle cx={lcdCenterX + lcdSize * 0.25} cy={lcdCenterY + lcdSize * 0.25} r={lcdSmallDotRadius} className={screenActiveSmallDotColor} />
        {isPreview && <text x={screenContainerX + screenContainerWidth/2} y={screenTextY} fontSize={3.5*detailScale} textAnchor="middle" className={textFill}>UXG Ent</text>}
      </g>

      {/* Ports - Rendered visually L-R */}
      {renderPort(rj45WanX, portCenterY, RJ45_PORT_WIDTH, RJ45_PORT_HEIGHT, "wan-rj45-2.5g", "W1", true)}
      {renderPort(sfp28WanX, portCenterY, SFP_PORT_WIDTH, SFP_PORT_HEIGHT, "wan-sfp28-25g", "W2", true, true)}
      {renderPort(rj45LanX, portCenterY, RJ45_PORT_WIDTH, RJ45_PORT_HEIGHT, "lan-rj45-2.5g", "L1")}
      {renderPort(sfpPlusLan1X, portCenterY, SFP_PORT_WIDTH, SFP_PORT_HEIGHT, "lan-sfp-plus1-10g", "L2")}
      {renderPort(sfpPlusLan2X, portCenterY, SFP_PORT_WIDTH, SFP_PORT_HEIGHT, "lan-sfp-plus2-10g", "L3")}
      {renderPort(sfp28Lan2X, portCenterY, SFP_PORT_WIDTH, SFP_PORT_HEIGHT, "lan-sfp28-25g", "L4", false, true)}

      <circle cx={resetX} cy={portCenterY} r={resetRadius} className={resetFill}><title>Reset Button</title></circle>
      
      {!isPreview && (<text x={mainBodyX + 10} y={h - 5} fontSize="6" className={textFill}>UniFi UXG Enterprise</text>)}
    </svg>
  );
};
export default UnifiGatewayEnterpriseIcon;