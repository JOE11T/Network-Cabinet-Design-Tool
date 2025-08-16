

import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const UpsFreeStandingApcIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme; // For consistency, though not used visually here yet
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, ...restProps } = props;
  
  // Base dimensions for a square-ish preview
  const w = 150;
  const h = 150;
  const detailScale = isPreview ? 1 : 0.8; // Slightly smaller if not preview

  const bodyWidth = w * 0.5 * detailScale;
  const bodyHeight = h * 0.8 * detailScale;
  const bodyX = (w - bodyWidth) / 2;
  const bodyY = (h - bodyHeight) / 2;

  const screenWidth = bodyWidth * 0.6;
  const screenHeight = bodyHeight * 0.2;
  const screenX = bodyX + (bodyWidth - screenWidth) / 2;
  const screenY = bodyY + bodyHeight * 0.15;

  const portWidth = bodyWidth * 0.15;
  const portHeight = bodyHeight * 0.08;
  const portSpacing = bodyWidth * 0.1;
  
  const usbPortX = bodyX + (bodyWidth - (portWidth * 2 + portSpacing)) / 2;
  const rj45PortX = usbPortX + portWidth + portSpacing;
  const portsY = bodyY + bodyHeight * 0.75;

  const getPortInnerFill = (portId: string, defaultFill: string = "fill-slate-600") => {
    const portState = portConnectionStates?.[portId];
    if (portState?.status === 'connected') return "fill-green-600";
    if (portState?.status === 'pending-source') return "fill-yellow-500";
    if (portState?.status === 'pending-target-compatible') return "fill-orange-500";
    return defaultFill;
  };
   const lightningColor = "fill-yellow-400";

  // Path definition relative to (0,0) of the port (for RJ45)
  const boltPathD = `
    M ${portWidth * 0.35} ${portHeight * 0.2} 
    L ${portWidth * 0.2} ${portHeight * 0.55} 
    L ${portWidth * 0.45} ${portHeight * 0.55} 
    L ${portWidth * 0.3} ${portHeight * 0.8}
    L ${portWidth * 0.65} ${portHeight * 0.45}
    L ${portWidth * 0.5} ${portHeight * 0.45}
    Z`;
  // Transform for RJ45 PoE: move to (rj45PortX, portsY), then apply scale and fine-tuning.
  // Note: the scale factor 0.5 and translate values here might need adjustment for this specific icon's port dimensions.
  const rj45BoltTransform = `translate(${rj45PortX}, ${portsY}) scale(0.5) translate(${(portWidth * 0.25) / detailScale / 0.5 }, ${(portHeight * 0.2) / detailScale / 0.5 })`;
  // The division by 0.5 in translate is to counteract the effect of the new scale(0.5) if the original fine-tune translate values were for scale(1) or scale(0.7)

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      {/* Main UPS Body */}
      <rect 
        x={bodyX} 
        y={bodyY} 
        width={bodyWidth} 
        height={bodyHeight} 
        rx={5 * detailScale} 
        className="fill-slate-700" 
      />
      
      {/* APC Logo (Simplified) */}
      <text 
        x={bodyX + bodyWidth / 2} 
        y={bodyY + bodyHeight * 0.08} 
        textAnchor="middle" 
        fontSize={10 * detailScale} 
        fontWeight="bold" 
        className="fill-green-400"
      >
        APC
      </text>

      {/* Status Screen */}
      <rect 
        x={screenX} 
        y={screenY} 
        width={screenWidth} 
        height={screenHeight} 
        rx={2 * detailScale} 
        className="fill-slate-900" 
      />
      <text 
        x={screenX + screenWidth / 2} 
        y={screenY + screenHeight / 2 + (3 * detailScale)} 
        textAnchor="middle" 
        fontSize={8 * detailScale} 
        className="fill-green-300 font-mono"
      >
        99%
      </text>

      {/* USB Port */}
      <g id="usb-mgmt">
        <rect 
          x={usbPortX} 
          y={portsY} 
          width={portWidth} 
          height={portHeight} 
          rx={1 * detailScale} 
          className="fill-slate-500 stroke-slate-400" 
          strokeWidth="0.5"
        />
         <rect 
            x={usbPortX + portWidth *0.3} y={portsY + portHeight*0.3} 
            width={portWidth*0.4} height={portHeight*0.4} 
            className={getPortInnerFill("usb-mgmt")} />
      </g>
      {isPreview && (
        <text x={usbPortX + portWidth/2} y={portsY + portHeight + 5*detailScale} fontSize={4*detailScale} textAnchor="middle" className="fill-slate-300">USB</text>
      )}

      {/* RJ45 Port */}
      <g id="rj45-mgmt">
        <rect 
          x={rj45PortX} 
          y={portsY} 
          width={portWidth} 
          height={portHeight} 
          rx={1 * detailScale} 
          className="fill-slate-500 stroke-slate-400" 
          strokeWidth="0.5"
        />
         <rect 
            x={rj45PortX + 0.5*detailScale} y={portsY + 0.5*detailScale} 
            width={portWidth - 1*detailScale} height={portHeight - 1*detailScale} 
            rx="0.5" className={getPortInnerFill("rj45-mgmt")} />
        {portConnectionStates?.["rj45-mgmt"]?.isPoeActive && (
             <path 
                d={boltPathD} // Uses (0,0) relative path
                className={lightningColor} 
                transform={rj45BoltTransform} // Applies translate(px,py) and then scale + fine-tune
            />
        )}
      </g>
      {isPreview && (
        <text x={rj45PortX + portWidth/2} y={portsY + portHeight + 5*detailScale} fontSize={4*detailScale} textAnchor="middle" className="fill-slate-300">RJ45</text>
      )}

      {!isPreview && (
         <text x={w/2} y={h-5} fontSize="6" className="fill-slate-300 font-medium">Tower UPS</text>
      )}
    </svg>
  );
};

export default UpsFreeStandingApcIcon;