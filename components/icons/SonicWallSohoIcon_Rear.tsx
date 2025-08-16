
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const SonicWallSohoIcon_Rear: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, ...restProps } = props;
  
  const w = 120; 
  const h = 80;  
  const detailScale = isPreview ? 1 : 0.9;

  const bodyFill = "fill-slate-200"; // Lighter rear panel
  const bodyStroke = "stroke-slate-400";
  const portOutlineFill = "fill-slate-400";
  const textFill = "fill-slate-600";

  const bodyWidth = w * 0.9 * detailScale;
  const bodyHeight = h * 0.7 * detailScale;
  const bodyX = (w - bodyWidth) / 2;
  const bodyY = (h - bodyHeight) / 2;

  const portHeight = 10 * detailScale;
  const rj45Width = 12 * detailScale;
  const portSpacing = 4 * detailScale;
  const portY = bodyY + (bodyHeight - portHeight) / 2;

  const numLanPorts = 4;
  const totalLanPortsWidth = (numLanPorts * rj45Width) + ((numLanPorts - 1) * portSpacing);
  
  const powerJackRadius = 4 * detailScale;
  const powerJackX = bodyX + bodyWidth * 0.15;
  
  const wanPortX = powerJackX + powerJackRadius + portSpacing * 2.5;
  const lanPortsStartX = wanPortX + rj45Width + portSpacing * 2;

  const getPortInnerFill = (portId: string, defaultFill: string) => {
    const portState = portConnectionStates?.[portId];
    if (portState?.status === 'connected') return "fill-green-500";
    if (portState?.status === 'pending-source') return "fill-yellow-400";
    if (portState?.status === 'pending-target-compatible') return "fill-orange-400";
    return defaultFill;
  };
  
  const dcPortId = 'pwr-soho';
  const dcPortFill = getPortInnerFill(dcPortId, "fill-black");


  return (
    <svg viewBox={`0 0 ${w} ${h}`} data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      {/* Main Body */}
      <rect 
        x={bodyX} 
        y={bodyY} 
        width={bodyWidth} 
        height={bodyHeight} 
        rx={4 * detailScale} 
        className={`${bodyFill} ${bodyStroke}`}
        strokeWidth="0.5"
      />

      {/* DC Power Port */}
      <g id={dcPortId}>
        <circle cx={powerJackX} cy={portY + portHeight/2} r={powerJackRadius} className={portOutlineFill} />
        <circle cx={powerJackX} cy={portY + portHeight/2} r={powerJackRadius * 0.5} className={dcPortFill} />
      </g>
      {isPreview && <text x={powerJackX} y={portY - 2*detailScale} textAnchor="middle" fontSize={3.5*detailScale} className={textFill}>PWR</text>}


      {/* WAN Port (RJ45) */}
      <g id="wan-rj45-soho">
        <rect x={wanPortX} y={portY} width={rj45Width} height={portHeight} rx="1" className={portOutlineFill} />
        <rect 
            x={wanPortX + rj45Width*0.1} y={portY + portHeight*0.1} 
            width={rj45Width*0.8} height={portHeight*0.8} rx="0.5" 
            className={getPortInnerFill("wan-rj45-soho", "fill-blue-500")} />
      </g>
      {isPreview && <text x={wanPortX + rj45Width/2} y={portY - 2*detailScale} textAnchor="middle" fontSize={3.5*detailScale} className={textFill}>WAN</text>}


      {/* LAN Ports (RJ45) */}
      {[...Array(numLanPorts)].map((_, i) => {
        const portX = lanPortsStartX + i * (rj45Width + portSpacing);
        const portId = `lan${i+1}-rj45-soho`;
        return (
          <g key={portId} id={portId}>
            <rect x={portX} y={portY} width={rj45Width} height={portHeight} rx="1" className={portOutlineFill} />
             <rect 
                x={portX + rj45Width*0.1} y={portY + portHeight*0.1} 
                width={rj45Width*0.8} height={portHeight*0.8} rx="0.5" 
                className={getPortInnerFill(portId, "fill-slate-600")} />
            {isPreview && <text x={portX + rj45Width/2} y={portY + portHeight + 5*detailScale} textAnchor="middle" fontSize={3.5*detailScale} className={textFill}>{i+1}</text>}
          </g>
        );
      })}
      {isPreview && <text x={lanPortsStartX + totalLanPortsWidth/2} y={portY - 2*detailScale} textAnchor="middle" fontSize={3.5*detailScale} className={textFill}>LAN</text>}
      
      {!isPreview && (
        <text x={w/2} y={h - 5} fontSize={5*detailScale} textAnchor="middle" className="fill-slate-600 font-medium">SOHO (Rear)</text>
      )}
    </svg>
  );
};

export default SonicWallSohoIcon_Rear;
