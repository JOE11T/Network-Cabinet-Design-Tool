
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

// Scaled base values for ports and other elements
const BASE_RJ45_PORT_WIDTH = 8.5; // Slightly smaller for dense packing
const BASE_RJ45_PORT_HEIGHT = 6;
const BASE_SFP_PORT_WIDTH = 8.5;
const BASE_SFP_PORT_HEIGHT = 7;
const BASE_USB_WIDTH = 6; 
const BASE_USB_HEIGHT = 3.2; 
const BASE_CONSOLE_WIDTH = BASE_RJ45_PORT_WIDTH;
const BASE_CONSOLE_HEIGHT = BASE_RJ45_PORT_HEIGHT;


const SonicWallNsa2700Icon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  isPoEConfigActive?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, isPoEConfigActive, portConnectionStates, definitionId, colorTheme, ...restProps } = props;
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.05 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const chassisFill = "fill-slate-800"; 
  const earFill = "fill-slate-500";     
  const accentPanelFill = "fill-slate-700"; 
  const textFillDarkBg = "fill-slate-300"; 
  const logoTextFill = "fill-slate-100";  
  const modelTextFill = "fill-yellow-400"; 
  const modelNFill = "fill-orange-500";   
  const modelSAFill = "fill-slate-100";   
  const portOuterFill = "fill-slate-900"; 
  const portStrokeColor = "stroke-slate-600";
  const defaultInnerPortFill = "fill-slate-600"; 
  const mgmtPortInnerFill = "fill-slate-600"; // Mgmt usually not colored for link
  const consolePortInnerFill = "fill-sky-500";   
  const usbPortInnerFill = "fill-blue-500";     
  
  const powerLedFill = "fill-green-500";
  const statusLedFill = "fill-green-500"; 
  const alarmLedFill = "fill-red-500";
  const sfpIndicatorLedFill = "fill-green-400";
  const rj45LinkLedFill = "fill-green-500";
  const rj45ActLedFill = "fill-amber-500";
  const powerButtonSymbolFill = "fill-slate-400";

  // --- Accent Panel (Left) ---
  const accentPanelWidth = 70 * detailScale; 
  const accentPanelX = mainBodyX;
  const accentPanelPaddingX = 4 * detailScale;
  const accentPanelVerticalPadding = 3 * detailScale;
  let currentElementY = mainBodyY + accentPanelVerticalPadding;

  const sonicwallTextSize = 3 * detailScale;
  const sonicwallTextX = accentPanelX + accentPanelPaddingX;
  const sonicwallTextY = currentElementY + sonicwallTextSize;
  currentElementY += sonicwallTextSize + 1.2 * detailScale;

  const nLogoSize = 3.5 * detailScale;
  const saTextSize = 2.8 * detailScale;
  const num2700TextSize = 3.2 * detailScale;
  const nLogoX = sonicwallTextX;
  const nLogoY = currentElementY + nLogoSize * 0.8; 
  const saTextX = nLogoX + nLogoSize + 0.5 * detailScale;
  const saTextY = currentElementY + saTextSize * 0.9;
  const num2700TextX = saTextX + saTextSize * 1.5 + 0.5 * detailScale; 
  const num2700TextY = currentElementY + num2700TextSize * 0.9;
  currentElementY += Math.max(nLogoSize, num2700TextSize) + 2.5 * detailScale;
  
  const ledRadius = 1.2 * detailScale;
  const ledSymbolSize = 2.0 * detailScale;
  const ledStackX = sonicwallTextX + ledSymbolSize * 0.3; 
  const ledLabelX = ledStackX + ledSymbolSize * 1.2;
  const ledLabelFontSize = 1.6 * detailScale;
  const ledVerticalSpacing = ledSymbolSize + 1.8 * detailScale;

  const mgmtPortWidth = BASE_CONSOLE_WIDTH * detailScale; // MGMT is RJ45
  const mgmtPortHeight = BASE_CONSOLE_HEIGHT * detailScale;
  const mgmtPortX = accentPanelX + accentPanelWidth - mgmtPortWidth - accentPanelPaddingX; // Right align on accent
  const mgmtPortY = currentElementY - mgmtPortHeight * 0.3; 
  
  const powerLedSymbolY = currentElementY + ledSymbolSize/2;
  const statusLedSymbolY = powerLedSymbolY + ledVerticalSpacing;
  const alarmLedSymbolY = statusLedSymbolY + ledVerticalSpacing;
  currentElementY = alarmLedSymbolY + ledSymbolSize/2 + 2.2 * detailScale; 

  const consolePortWidth = BASE_CONSOLE_WIDTH * detailScale;
  const consolePortHeight = BASE_CONSOLE_HEIGHT * detailScale;
  const consolePortX = mgmtPortX; 
  const consolePortY = currentElementY;
  currentElementY += consolePortHeight + 1.2 * detailScale;
  
  const usbPortWidth = BASE_USB_WIDTH * detailScale;
  const usbPortHeight = BASE_USB_HEIGHT * detailScale;
  const usbPortSpacing = 0.8 * detailScale;
  const usb1X = mgmtPortX + (mgmtPortWidth - usbPortWidth) / 2; 
  const usb1Y = currentElementY;
  const usb2Y = usb1Y + usbPortHeight + usbPortSpacing;

  // --- Main Port Area (Dark Section) ---
  const darkPanelStartX = accentPanelX + accentPanelWidth;
  const darkPanelWidth = mainBodyWidth - accentPanelWidth;

  const SFP_PORT_WIDTH = BASE_SFP_PORT_WIDTH * detailScale;
  const SFP_PORT_HEIGHT = BASE_SFP_PORT_HEIGHT * detailScale;
  const SFP_SPACING_X = 1.8 * detailScale;
  const SFP_SPACING_Y = 1.2 * detailScale; 
  const SFP_BLOCK_COLS = 2;
  const SFP_BLOCK_ROWS = 2;
  const sfpBlockVisualWidth = (SFP_BLOCK_COLS * SFP_PORT_WIDTH) + ((SFP_BLOCK_COLS -1) * SFP_SPACING_X);
  const sfpBlockTotalHeight = (SFP_BLOCK_ROWS * SFP_PORT_HEIGHT) + ((SFP_BLOCK_ROWS - 1) * SFP_SPACING_Y);
  const sfpBlockYOffset = mainBodyY + (mainBodyHeight - sfpBlockTotalHeight) / 2;
  const sfpIndicatorLedRadius = 0.5 * detailScale;
  const sfpIndicatorLedY = sfpBlockYOffset - sfpIndicatorLedRadius - 0.8 * detailScale;
  const sfpBlockLabelY = sfpIndicatorLedY - 0.6 * detailScale;

  const RJ45_PORT_WIDTH = BASE_RJ45_PORT_WIDTH * detailScale;
  const RJ45_PORT_HEIGHT = BASE_RJ45_PORT_HEIGHT * detailScale;
  const RJ45_SPACING_X = 1.5 * detailScale; 
  const RJ45_SPACING_Y = 1.5 * detailScale;
  const NUM_RJ45_ROWS = 2;
  const RJ45_PORTS_PER_ROW = 8;
  const rj45BlockVisualWidth = (RJ45_PORTS_PER_ROW * RJ45_PORT_WIDTH) + ((RJ45_PORTS_PER_ROW -1) * RJ45_SPACING_X);
  const rj45BlockTotalHeight = (NUM_RJ45_ROWS * RJ45_PORT_HEIGHT) + ((NUM_RJ45_ROWS - 1) * RJ45_SPACING_Y);
  const rj45BlockYOffset = mainBodyY + (mainBodyHeight - rj45BlockTotalHeight) / 2;
  const rj45LedSize = 0.7 * detailScale;

  const powerButtonRadius = 3.2 * detailScale;
  const powerButtonMarginFromRightEdge = 6 * detailScale;
  const resetPinholeRadius = 0.6 * detailScale;
  const spaceBetweenPowerAndReset = 1.5 * detailScale;
  
  const powerButtonActualX = mainBodyX + mainBodyWidth - powerButtonMarginFromRightEdge - powerButtonRadius;
  const powerButtonActualY = mainBodyY + mainBodyHeight / 2;
  const resetPinholeActualX = powerButtonActualX - powerButtonRadius - spaceBetweenPowerAndReset - resetPinholeRadius;
  const resetPinholeActualY = powerButtonActualY;

  const portsAreaMarginFromPowerGroup = 5 * detailScale;
  const portsAreaEndX = resetPinholeActualX - resetPinholeRadius - portsAreaMarginFromPowerGroup;
  
  const sfpRj45InternalMargin = 5 * detailScale;
  const totalDataPortsClusterWidth = sfpBlockVisualWidth + sfpRj45InternalMargin + rj45BlockVisualWidth;
  
  // Position the data port cluster to the left of the power button area
  const rj45BlockActualX = portsAreaEndX - rj45BlockVisualWidth;
  const sfpBlockActualX = rj45BlockActualX - sfpRj45InternalMargin - sfpBlockVisualWidth;

  const ventAreaStartX = darkPanelStartX + 5 * detailScale; // Start vents after accent panel
  const ventAreaEndX = sfpBlockActualX - 5 * detailScale; // End vents before SFP block
  const ventSlitWidth = ventAreaEndX - ventAreaStartX;
  const ventSlitHeight = 0.8 * detailScale;
  const ventSlitSpacing = 1.5 * detailScale;
  const ventBlockPaddingY = 1.2 * detailScale;

  const ventTopY1 = rj45BlockYOffset - ventBlockPaddingY - ventSlitHeight; // Align with RJ45 block's vertical span
  const ventTopY2 = ventTopY1 - ventSlitSpacing - ventSlitHeight;
  const ventBottomY1 = rj45BlockYOffset + rj45BlockTotalHeight + ventBlockPaddingY;
  const ventBottomY2 = ventBottomY1 + ventSlitSpacing + ventSlitHeight;
  

  const renderGenericPort = (px: number, py: number, wVal: number, hVal: number, portId: string, portLabel: string, baseInnerFill: string, labelAbove:boolean = true) => {
    const portState = portConnectionStates?.[portId];
    let currentInnerFill = baseInnerFill;
    if (portState?.status === 'connected') currentInnerFill = "fill-green-500";
    else if (portState?.status === 'pending-source') currentInnerFill = "fill-yellow-400";
    else if (portState?.status === 'pending-target-compatible') currentInnerFill = "fill-orange-400";

    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={wVal} height={hVal} rx="0.5" className={`${portOuterFill} ${portStrokeColor}`} strokeWidth="0.25" />
        <rect x={px + 0.25*detailScale} y={py + 0.25*detailScale} width={wVal - 0.5*detailScale} height={hVal - 0.5*detailScale} rx="0.25" className={currentInnerFill} />
        {isPreview && (<text x={px + wVal/2} y={labelAbove ? (py - 0.8*detailScale) : (py + hVal + 1.8*detailScale)} fontSize={1.4*detailScale} textAnchor="middle" className={textFillDarkBg} style={{ letterSpacing: "-0.05em" }}>{portLabel}</text>)}
      </g>
    );
  };
  
  const renderRj45WithLeds = (px: number, py: number, portId: string, portLabel: string) => {
    const portState = portConnectionStates?.[portId];
    let currentInnerFill = defaultInnerPortFill;
    if (portState?.status === 'connected') currentInnerFill = "fill-green-500";
    else if (portState?.status === 'pending-source') currentInnerFill = "fill-yellow-400";
    else if (portState?.status === 'pending-target-compatible') currentInnerFill = "fill-orange-400";

    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={RJ45_PORT_WIDTH} height={RJ45_PORT_HEIGHT} rx="0.5" className={`${portOuterFill} ${portStrokeColor}`} strokeWidth="0.25" />
        <rect x={px + 0.25*detailScale} y={py + 0.25*detailScale} width={RJ45_PORT_WIDTH - 0.5*detailScale} height={RJ45_PORT_HEIGHT - 0.5*detailScale} rx="0.25" className={currentInnerFill} />
        <rect x={px + RJ45_PORT_WIDTH - rj45LedSize*1.2 - 0.2*detailScale} y={py + 0.2*detailScale} width={rj45LedSize} height={rj45LedSize} className={rj45LinkLedFill} />
        <rect x={px + RJ45_PORT_WIDTH - rj45LedSize*1.2 - 0.2*detailScale} y={py + RJ45_PORT_HEIGHT - rj45LedSize - 0.2*detailScale} width={rj45LedSize} height={rj45LedSize} className={rj45ActLedFill} />
        {isPreview && (<text x={px + RJ45_PORT_WIDTH/2} y={py - 0.8*detailScale} fontSize={1.4*detailScale} textAnchor="middle" className={textFillDarkBg} style={{ letterSpacing: "-0.05em" }}>{portLabel}</text>)}
      </g>
    );
  };

  const rj45PortMapping = { 
    top: ["X14", "X12", "X10", "X8", "X6", "X4", "X2", "X0"],
    bottom: ["X15", "X13", "X11", "X9", "X7", "X5", "X3", "X1"]
  };
  const sfpPortMapping = { 
    top: ["X18", "X16"],
    bottom: ["X19", "X17"]
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className={earFill} />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className={earFill} />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={chassisFill} />

      {/* Accent Panel */}
      <rect x={accentPanelX} y={mainBodyY} width={accentPanelWidth} height={mainBodyHeight} className={accentPanelFill} rx="1"/>
      <text x={sonicwallTextX} y={sonicwallTextY} fontSize={sonicwallTextSize} fontWeight="bold" className={logoTextFill}>SONICWALL</text>
      <text x={nLogoX} y={nLogoY} fontSize={nLogoSize} fontWeight="bold" className={modelNFill}>N</text>
      <text x={saTextX} y={saTextY} fontSize={saTextSize} className={modelSAFill}>SA</text>
      <text x={num2700TextX} y={num2700TextY} fontSize={num2700TextSize} fontWeight="bold" className={modelTextFill}>2700</text>

      <path d={`M${ledStackX - ledSymbolSize*0.15} ${powerLedSymbolY - ledSymbolSize*0.3} a ${ledSymbolSize*0.35} ${ledSymbolSize*0.35} 0 1 1 0 ${ledSymbolSize*0.01} M${ledStackX} ${powerLedSymbolY - ledSymbolSize*0.3} v ${ledSymbolSize*0.3}`} className={powerLedFill} stroke={powerLedFill} strokeWidth={0.5*detailScale} fill="none" strokeLinecap="round"/>
      {isPreview && <text x={ledLabelX} y={powerLedSymbolY + ledRadius*0.3} fontSize={ledLabelFontSize} className={textFillDarkBg}>PWR</text>}
      <path d={`M${ledStackX} ${statusLedSymbolY - ledSymbolSize*0.35} L${ledStackX + ledSymbolSize*0.4} ${statusLedSymbolY + ledSymbolSize*0.3} L${ledStackX - ledSymbolSize*0.4} ${statusLedSymbolY + ledSymbolSize*0.3} Z`} className={statusLedFill} />
      {isPreview && <text x={ledLabelX} y={statusLedSymbolY + ledRadius*0.3} fontSize={ledLabelFontSize} className={textFillDarkBg}>STS</text>}
      <path d={`M${ledStackX - ledSymbolSize*0.3} ${alarmLedSymbolY - ledSymbolSize*0.25} q ${ledSymbolSize*0.3} -${ledSymbolSize*0.35} ${ledSymbolSize*0.6} 0 v ${ledSymbolSize*0.35} h -${ledSymbolSize*0.6} Z M${ledStackX} ${alarmLedSymbolY + ledSymbolSize*0.35} a ${ledSymbolSize*0.08} ${ledSymbolSize*0.08} 0 1 0 0 -${ledSymbolSize*0.01} Z`} className={alarmLedFill} />
      {isPreview && <text x={ledLabelX} y={alarmLedSymbolY + ledRadius*0.3} fontSize={ledLabelFontSize} className={textFillDarkBg}>ALM</text>}
      
      {renderGenericPort(mgmtPortX, mgmtPortY, mgmtPortWidth, mgmtPortHeight, "mgmt", "MGMT", mgmtPortInnerFill, false)}
      {renderGenericPort(consolePortX, consolePortY, consolePortWidth, consolePortHeight, "console", "CONSOLE", consolePortInnerFill, false)}
      {renderGenericPort(usb1X, usb1Y, usbPortWidth, usbPortHeight, "usb1", "", usbPortInnerFill, false)}
      {renderGenericPort(usb1X, usb2Y, usbPortWidth, usbPortHeight, "usb2", "", usbPortInnerFill, false)}
      {isPreview && <text x={usb1X - 2.5*detailScale} y={(usb1Y + usb2Y + usbPortHeight)/2 + ledLabelFontSize/2.5 } fontSize={ledLabelFontSize*1} className={textFillDarkBg} textAnchor="end">USB</text>}

      {/* Dark Panel Content */}
      { ventSlitWidth > 5 * detailScale && (
          <g className="opacity-50">
            <rect x={ventAreaStartX} y={ventTopY2} width={ventSlitWidth} height={ventSlitHeight} className="fill-slate-700" />
            <rect x={ventAreaStartX} y={ventTopY1} width={ventSlitWidth} height={ventSlitHeight} className="fill-slate-700" />
            <rect x={ventAreaStartX} y={ventBottomY1} width={ventSlitWidth} height={ventSlitHeight} className="fill-slate-700" />
            <rect x={ventAreaStartX} y={ventBottomY2} width={ventSlitWidth} height={ventSlitHeight} className="fill-slate-700" />
          </g>
        )
      }
      
      {isPreview && <text x={sfpBlockActualX + sfpBlockVisualWidth/2} y={sfpBlockLabelY} fontSize={1.5*detailScale} textAnchor="middle" className={textFillDarkBg}>10G/5G/2.5/1GE</text>}
      {sfpPortMapping.top.map((portId, colIdx) => renderGenericPort(sfpBlockActualX + colIdx * (SFP_PORT_WIDTH + SFP_SPACING_X), sfpBlockYOffset, SFP_PORT_WIDTH, SFP_PORT_HEIGHT, portId, portId, defaultInnerPortFill))}
      {sfpPortMapping.bottom.map((portId, colIdx) => renderGenericPort(sfpBlockActualX + colIdx * (SFP_PORT_WIDTH + SFP_SPACING_X), sfpBlockYOffset + SFP_PORT_HEIGHT + SFP_SPACING_Y, SFP_PORT_WIDTH, SFP_PORT_HEIGHT, portId, portId, defaultInnerPortFill))}
      
      <circle cx={sfpBlockActualX + SFP_PORT_WIDTH/2 - sfpIndicatorLedRadius*1.2} cy={sfpIndicatorLedY} r={sfpIndicatorLedRadius} className={sfpIndicatorLedFill} />
      <circle cx={sfpBlockActualX + SFP_PORT_WIDTH/2 + sfpIndicatorLedRadius*1.2} cy={sfpIndicatorLedY} r={sfpIndicatorLedRadius} className={sfpIndicatorLedFill} />

      {rj45PortMapping.top.map((portId, colIdx) => renderRj45WithLeds(rj45BlockActualX + colIdx * (RJ45_PORT_WIDTH + RJ45_SPACING_X), rj45BlockYOffset, portId, portId))}
      {rj45PortMapping.bottom.map((portId, colIdx) => renderRj45WithLeds(rj45BlockActualX + colIdx * (RJ45_PORT_WIDTH + RJ45_SPACING_X), rj45BlockYOffset + RJ45_PORT_HEIGHT + RJ45_SPACING_Y, portId, portId))}

      <circle cx={resetPinholeActualX} cy={resetPinholeActualY} r={resetPinholeRadius} className="fill-slate-600" ><title>Reset Pinhole</title></circle>
      <circle cx={powerButtonActualX} cy={powerButtonActualY} r={powerButtonRadius} className="fill-slate-600 hover:fill-slate-500" ><title>Power Button</title></circle>
      <path d={`M ${powerButtonActualX - powerButtonRadius*0.35} ${powerButtonActualY - powerButtonRadius*0.35} A ${powerButtonRadius*0.5} ${powerButtonRadius*0.5} 0 1 1 ${powerButtonActualX + powerButtonRadius*0.35} ${powerButtonActualY - powerButtonRadius*0.35}`} stroke={powerButtonSymbolFill} strokeWidth={0.6 * detailScale} fill="none" />
      <line x1={powerButtonActualX} y1={powerButtonActualY - powerButtonRadius*0.5} x2={powerButtonActualX} y2={powerButtonActualY + powerButtonRadius*0.05} stroke={powerButtonSymbolFill} strokeWidth={0.6*detailScale} />

      {!isPreview && (<text x={mainBodyX + 6*detailScale} y={h - 5} fontSize="5.5" className={textFillDarkBg}>SonicWall NSa 2700</text>)}
    </svg>
  );
};
export default SonicWallNsa2700Icon;

