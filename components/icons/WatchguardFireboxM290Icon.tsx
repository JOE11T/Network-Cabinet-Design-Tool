import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const BASE_RJ45_PORT_WIDTH = 10;
const BASE_RJ45_PORT_HEIGHT = 7;
const BASE_RJ45_PORT_SPACING_X = 1.5;
const BASE_USB_PORT_WIDTH = 7;
const BASE_USB_PORT_HEIGHT = 12;

const WatchguardFireboxM290Icon: React.FC<React.SVGProps<SVGSVGElement> & {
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

  const chassisFill = "fill-red-600"; 
  const earFill = "fill-red-700"; 
  const textFill = "fill-white";
  const ledOffFill = "fill-red-300";
  const portOuterFill = "fill-black"; 
  const portInnerFillDefault = "fill-slate-700"; // Changed from yellow to dark grey

  const leftAreaX = mainBodyX + 15 * detailScale;
  const leftAreaY = mainBodyY + 8 * detailScale;
  const logoTextSize = 4 * detailScale;
  const modelTextSize = 5 * detailScale;

  const ledRadius = 1.5 * detailScale;
  const ledBlockY = leftAreaY + logoTextSize + modelTextSize + 10 * detailScale;
  const ledBlockX = leftAreaX + 25 * detailScale; 
  const ledSpacingX = 5 * detailScale;

  const usbConsoleY = mainBodyY + mainBodyHeight * 0.65;
  const usbWidth = BASE_USB_PORT_WIDTH * detailScale;
  const usbHeight = BASE_USB_PORT_HEIGHT * detailScale;
  const consoleWidth = BASE_RJ45_PORT_WIDTH * detailScale;
  const consoleHeight = BASE_RJ45_PORT_HEIGHT * detailScale;
  const usbConsoleSpacing = 3 * detailScale;
  
  const RJ45_PORT_WIDTH = BASE_RJ45_PORT_WIDTH * detailScale;
  const RJ45_PORT_HEIGHT = BASE_RJ45_PORT_HEIGHT * detailScale;
  const RJ45_PORT_SPACING_X_INTERNAL = BASE_RJ45_PORT_SPACING_X * detailScale;
  const NUM_RJ45_PORTS = 8;
  const rj45PortsTotalWidth = (NUM_RJ45_PORTS * RJ45_PORT_WIDTH) + ((NUM_RJ45_PORTS - 1) * RJ45_PORT_SPACING_X_INTERNAL);
  const rj45PortsY = mainBodyY + (mainBodyHeight - RJ45_PORT_HEIGHT) / 2;
  
  const watchGuardLogoPath = "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"; 
  const watchGuardLogoSize = 25 * detailScale;
  const watchGuardLogoX = mainBodyX + mainBodyWidth - watchGuardLogoSize - 15 * detailScale;
  const watchGuardLogoY = mainBodyY + (mainBodyHeight - watchGuardLogoSize) / 2;

  const rj45PortsStartX = watchGuardLogoX - 15 * detailScale - rj45PortsTotalWidth;

  const ventDotRadius = 0.7 * detailScale;
  const ventRows = 3;
  const ventCols = 20;
  const ventSpacingX = 3 * detailScale;
  const ventSpacingY = 2.5 * detailScale;
  const ventAreaWidth = (ventCols -1) * ventSpacingX;
  const ventAreaStartX = mainBodyX + (mainBodyWidth - ventAreaWidth) / 2;
  const ventAreaStartY = mainBodyY + 4 * detailScale;


  const renderPort = (px: number, py: number, width: number, height: number, portId: string, portNumText?: string, isConsole?: boolean) => {
    const portState = portConnectionStates?.[portId];
    let innerFill = isConsole ? "fill-sky-300" : portInnerFillDefault;
    if (portState?.status === 'connected') innerFill = "fill-green-500";
    else if (portState?.status === 'pending-source') innerFill = "fill-yellow-300"; 
    else if (portState?.status === 'pending-target-compatible') innerFill = "fill-orange-300";
    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={width} height={height} rx="1" className={portOuterFill} />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={width - 1*detailScale} height={height - 1*detailScale} rx="0.5" className={innerFill} />
        {isPreview && portNumText && (<text x={px + width/2} y={py - 1.5*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{portNumText}</text>)}
      </g>
    );
  };
  
  const renderUsbPort = (px: number, py: number, portId: string, portNumText?: string) => {
    const portState = portConnectionStates?.[portId];
    let innerFill = "fill-blue-500"; 
    if (portState?.status === 'connected') innerFill = "fill-green-400"; 
    else if (portState?.status === 'pending-source') innerFill = "fill-yellow-300";
    else if (portState?.status === 'pending-target-compatible') innerFill = "fill-orange-300";
    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={usbWidth} height={usbHeight} rx="1" className={portOuterFill} />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={usbWidth - 1*detailScale} height={usbHeight - 1*detailScale} rx="0.5" className={innerFill} />
        {isPreview && portNumText && (<text x={px + usbWidth/2} y={py - 1.5*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{portNumText}</text>)}
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className={earFill} />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className={earFill} />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-red-800" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-red-800" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={chassisFill} />
      
      {[...Array(ventRows)].map((_, rIdx) => 
        [...Array(ventCols)].map((_, cIdx) => (
          <circle key={`vent-${rIdx}-${cIdx}`} cx={ventAreaStartX + cIdx * ventSpacingX} cy={ventAreaStartY + rIdx * ventSpacingY} r={ventDotRadius} className="fill-red-500 opacity-70" />
        ))
      )}

      <text x={leftAreaX} y={leftAreaY + logoTextSize} fontSize={logoTextSize} className={textFill}>WatchGuard</text>
      <text x={leftAreaX} y={leftAreaY + logoTextSize + modelTextSize + 2*detailScale} fontSize={modelTextSize} fontWeight="bold" className={textFill}>Firebox M290</text>
      <g transform={`translate(${ledBlockX}, ${ledBlockY})`}>
        <circle cx={0} cy={0} r={ledRadius} className="fill-green-400" /><text x={-ledRadius*1.5} y={ledRadius*3} fontSize={2*detailScale} className={textFill} textAnchor="middle">PWR</text>
        <circle cx={ledSpacingX} cy={0} r={ledRadius} className="fill-green-400" /><text x={ledSpacingX} y={ledRadius*3} fontSize={2*detailScale} className={textFill} textAnchor="middle">STS</text>
        <circle cx={ledSpacingX*2} cy={0} r={ledRadius} className={ledOffFill} /><text x={ledSpacingX*2} y={ledRadius*3} fontSize={2*detailScale} className={textFill} textAnchor="middle">NET</text>
      </g>
      {renderUsbPort(leftAreaX, usbConsoleY, "usb1", "USB1")}
      {renderUsbPort(leftAreaX + usbWidth + usbConsoleSpacing, usbConsoleY, "usb2", "USB2")}
      {renderPort(leftAreaX + (usbWidth + usbConsoleSpacing)*2, usbConsoleY, consoleWidth, consoleHeight, "console", "CON", true)}

      {[...Array(NUM_RJ45_PORTS)].map((_, i) => {
        const portX = rj45PortsStartX + i * (RJ45_PORT_WIDTH + RJ45_PORT_SPACING_X_INTERNAL);
        const portId = `eth${i+1}`;
        return renderPort(portX, rj45PortsY, RJ45_PORT_WIDTH, RJ45_PORT_HEIGHT, portId, `${i}`);
      })}

      <svg x={watchGuardLogoX} y={watchGuardLogoY} width={watchGuardLogoSize} height={watchGuardLogoSize} viewBox="0 0 24 24" className={textFill}>
        <path d={watchGuardLogoPath} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      
      {!isPreview && (<text x={mainBodyX + 10} y={h - 5} fontSize="6" className={textFill}>WatchGuard M290</text>)}
    </svg>
  );
};
export default WatchguardFireboxM290Icon;