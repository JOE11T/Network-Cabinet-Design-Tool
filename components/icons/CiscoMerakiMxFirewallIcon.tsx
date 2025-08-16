import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const BASE_RJ45_PORT_WIDTH = 10;
const BASE_RJ45_PORT_HEIGHT = 7;
const BASE_SFP_PORT_WIDTH = 10;
const BASE_SFP_PORT_HEIGHT = 8;
const BASE_USB_PORT_WIDTH = 6;
const BASE_USB_PORT_HEIGHT = 10; 

const CiscoMerakiMxFirewallIcon: React.FC<React.SVGProps<SVGSVGElement> & {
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

  const chassisFill = "fill-slate-200"; 
  const earFill = "fill-slate-300";
  const textFill = "fill-slate-600";
  const logoFill = "fill-slate-500";
  const ledOffFill = "fill-slate-400";
  const portOuterFill = "fill-slate-400";
  const portInnerDefaultFill = "fill-slate-600";

  const ledAreaX = mainBodyX + 15 * detailScale;
  const ledAreaY = mainBodyY + (mainBodyHeight / 2) - (2 * 4 * detailScale) / 2; 
  const ledRadius = 2 * detailScale;
  const ledSpacingY = 5 * detailScale;

  const logoWidth = 30 * detailScale;
  const logoHeight = logoWidth * (14/50); // Aspect ratio of Cisco logo
  const logoX = mainBodyX + mainBodyWidth - logoWidth - 15 * detailScale;
  const logoY = mainBodyY + (mainBodyHeight - logoHeight) / 2;

  const portAreaRightMargin = 10 * detailScale;
  const portSpacing = 3 * detailScale;
  const portBlockSpacing = 8 * detailScale; 
  const portCenterY = mainBodyY + mainBodyHeight / 2;

  const RJ45_PORT_WIDTH = BASE_RJ45_PORT_WIDTH * detailScale;
  const RJ45_PORT_HEIGHT = BASE_RJ45_PORT_HEIGHT * detailScale;
  const SFP_PORT_WIDTH = BASE_SFP_PORT_WIDTH * detailScale;
  const SFP_PORT_HEIGHT = BASE_SFP_PORT_HEIGHT * detailScale;
  const USB_PORT_WIDTH = BASE_USB_PORT_WIDTH * detailScale;
  const USB_PORT_HEIGHT = BASE_USB_PORT_HEIGHT * detailScale;
  
  const usbX = logoX - portBlockSpacing - USB_PORT_WIDTH; // USB to the left of logo
  const sfp2X = usbX - portSpacing - SFP_PORT_WIDTH;
  const sfp1X = sfp2X - portSpacing - SFP_PORT_WIDTH;
  
  const numLanRj45 = 8;
  const lanRj45BlockWidth = (numLanRj45 * RJ45_PORT_WIDTH) + ((numLanRj45 - 1) * portSpacing);
  const lanRj45StartX = sfp1X - portBlockSpacing - lanRj45BlockWidth;

  const wanRj45_2X = lanRj45StartX - portBlockSpacing - RJ45_PORT_WIDTH;
  const wanRj45_1X = wanRj45_2X - portSpacing - RJ45_PORT_WIDTH;
  

  const renderPort = (px: number, py: number, width: number, height: number, portId: string, portLabel: string, isWan?: boolean) => {
    const portState = portConnectionStates?.[portId];
    let innerFill = portInnerDefaultFill;
    if (isWan) innerFill = "fill-sky-600"; 

    if (portState?.status === 'connected') innerFill = "fill-green-500";
    else if (portState?.status === 'pending-source') innerFill = "fill-yellow-400";
    else if (portState?.status === 'pending-target-compatible') innerFill = "fill-orange-400";
    
    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py - height / 2} width={width} height={height} rx="1" className={portOuterFill} />
        <rect x={px + 0.5*detailScale} y={py - height/2 + 0.5*detailScale} width={width - 1*detailScale} height={height - 1*detailScale} rx="0.5" className={innerFill} />
        {isPreview && (<text x={px + width/2} y={py - height/2 - 1.5*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{portLabel}</text>)}
      </g>
    );
  };
  
  const renderUsbPort = (px: number, py: number, portId: string, portLabel: string) => {
    const portState = portConnectionStates?.[portId];
    let innerFill = "fill-blue-600"; 
    if (portState?.status === 'connected') innerFill = "fill-green-500";
    else if (portState?.status === 'pending-source') innerFill = "fill-yellow-400";
    else if (portState?.status === 'pending-target-compatible') innerFill = "fill-orange-400";
    
    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py - USB_PORT_HEIGHT / 2} width={USB_PORT_WIDTH} height={USB_PORT_HEIGHT} rx="1" className={portOuterFill} />
        <rect x={px + 0.5*detailScale} y={py - USB_PORT_HEIGHT/2 + 0.5*detailScale} width={USB_PORT_WIDTH - 1*detailScale} height={USB_PORT_HEIGHT - 1*detailScale} rx="0.5" className={innerFill} />
        {isPreview && (<text x={px + USB_PORT_WIDTH/2} y={py - USB_PORT_HEIGHT/2 - 1.5*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{portLabel}</text>)}
      </g>
    );
  };


  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className={earFill} />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className={earFill} />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-500" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-500" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={chassisFill} />
      
      <g transform={`translate(${ledAreaX}, ${ledAreaY})`}>
        <circle cx={0} cy={0} r={ledRadius} className="fill-green-500" /><text x={ledRadius*2} y={ledRadius*0.75} fontSize={2*detailScale} className={textFill}>PWR</text>
        <circle cx={0} cy={ledSpacingY} r={ledRadius} className={ledOffFill} /><text x={ledRadius*2} y={ledSpacingY + ledRadius*0.75} fontSize={2*detailScale} className={textFill}>STS</text>
      </g>

      {/* Cisco Logo SVG Path */}
      <g transform={`translate(${logoX}, ${logoY}) scale(${detailScale * 0.55})`} className={logoFill}>
        <path d="M2.24 14.16V9.84h2.52v4.32H2.24zM5.28 14.16V9.84h2.52v4.32H5.28zM8.32 14.16V9.84h2.52v4.32H8.32zM12.415 14.16l2.24-4.32h2.605l-3.44 6.48h-2.8l-3.44-6.48H10.22l2.195 4.32zM18.335 14.16l2.24-4.32h2.605l-3.44 6.48h-2.8l-3.44-6.48h2.645l2.195 4.32zM24.98 14.16V9.84h2.52v4.32h-2.52zM28.02 14.16V9.84h2.52v4.32h-2.52zM31.06 14.16V9.84h2.52v4.32h-2.52z"/>
        <path d="M19.82 4.8V7.2h2.88V4.8h-2.88zM23.26 4.8V7.2h2.88V4.8h-2.88zM26.72 4.8V7.2h2.88V4.8h-2.88zM31.34 4.8l2.48 2.4h2.88L33.28 0h-3.12l-2.48 2.4V4.8zM37.98 4.8l2.48 2.4h2.88L39.92 0H36.8l-2.48 2.4V4.8zM44.02 4.8V7.2h2.88V4.8h-2.88zM47.46 4.8V7.2h2.88V4.8h-2.88zM50.92 4.8V7.2h2.88V4.8h-2.88z"/>
      </g>


      {renderPort(wanRj45_1X, portCenterY, RJ45_PORT_WIDTH, RJ45_PORT_HEIGHT, "wan1-rj45", "W1", true)}
      {renderPort(wanRj45_2X, portCenterY, RJ45_PORT_WIDTH, RJ45_PORT_HEIGHT, "wan2-rj45", "W2", true)}
      
      {[...Array(numLanRj45)].map((_, i) => {
        const portX = lanRj45StartX + i * (RJ45_PORT_WIDTH + portSpacing);
        return renderPort(portX, portCenterY, RJ45_PORT_WIDTH, RJ45_PORT_HEIGHT, `lan${i+1}-rj45`, `L${i+1}`);
      })}
      
      {renderPort(sfp1X, portCenterY, SFP_PORT_WIDTH, SFP_PORT_HEIGHT, "lan-sfp1", "S1")}
      {renderPort(sfp2X, portCenterY, SFP_PORT_WIDTH, SFP_PORT_HEIGHT, "lan-sfp2", "S2")}
      {renderUsbPort(usbX, portCenterY, "usb1", "USB")}
      
      {!isPreview && (<text x={mainBodyX + 10} y={h - 5} fontSize="6" className={textFill}>Meraki MX</text>)}
    </svg>
  );
};
export default CiscoMerakiMxFirewallIcon;