
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const SonicWallSohoIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
  isPoEConfigActive?: boolean;
}> = (props) => {
  const { isPreview, definitionId, portConnectionStates, ...restProps } = props;
  
  const w = 120; 
  const h = 40;  
  const detailScale = isPreview ? 1 : 0.95; 

  const bodyFill = "fill-slate-800"; 
  const bodyStroke = "stroke-slate-600";
  const topAccentFill = "fill-slate-700"; 
  const logoTextFill = "fill-slate-100"; 
  const modelTextFill = "fill-slate-300";
  const ledLabelFill = "fill-slate-400";
  const rearPortOutlineFill = "fill-slate-600"; 

  const bodyWidth = w * 0.95 * detailScale;
  const bodyHeight = h * 0.8 * detailScale;
  const bodyX = (w - bodyWidth) / 2;
  const bodyY = (h - bodyHeight) / 2; 

  const topAccentHeight = bodyHeight * 0.15; 
  const topAccentY = bodyY; 

  const ledRadius = 2.2 * detailScale;
  const ledY = bodyY + bodyHeight * 0.35; 
  const numLeds = 4; 
  const ledSpacing = bodyWidth * 0.15;
  const ledStartX = bodyX + (bodyWidth - (numLeds -1) * ledSpacing) / 2 - ledSpacing * 1.5; 

  const getLedColor = (type: 'power' | 'status' | 'wan' | 'lan') => {
    if (type === 'power') return "fill-green-400";
    if (type === 'status') return "fill-green-400"; 
    const wanPortConnected = portConnectionStates?.['wan-rj45-soho']?.status === 'connected';
    const lanPortConnected = [1,2,3,4].some(n => portConnectionStates?.[`lan${n}-rj45-soho`]?.status === 'connected');
    if (type === 'wan') return wanPortConnected ? "fill-sky-400" : "fill-slate-500";
    if (type === 'lan') return lanPortConnected ? "fill-amber-400" : "fill-slate-500";
    return "fill-slate-500"; 
  };

  const leds = [
    { label: "PWR", color: getLedColor('power') },
    { label: "STS", color: getLedColor('status') },
    { label: "WAN", color: getLedColor('wan') },
    { label: "LAN", color: getLedColor('lan') },
  ];

  const portHeight = 6 * detailScale;
  const rj45Width = 8 * detailScale;
  const portSpacing = 2.5 * detailScale;
  const portsY = bodyY + bodyHeight * 0.65; 

  const getPortInnerFill = (portId: string, defaultFill: string) => {
    const portState = portConnectionStates?.[portId];
    if (portState?.status === 'connected') return "fill-green-500";
    if (portState?.status === 'pending-source') return "fill-yellow-400";
    if (portState?.status === 'pending-target-compatible') return "fill-orange-400";
    return defaultFill;
  };

  const dcPortId = 'pwr-soho';
  const dcPortFill = getPortInnerFill(dcPortId, "fill-black");
  const powerJackRadius = 3 * detailScale;
  let currentX = bodyX + bodyWidth - (bodyWidth * 0.05) - powerJackRadius*2;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect x={bodyX} y={bodyY} width={bodyWidth} height={bodyHeight} rx={2 * detailScale} className={`${bodyFill} ${bodyStroke}`} strokeWidth="0.25"/>
      <rect x={bodyX} y={topAccentY} width={bodyWidth} height={topAccentHeight} rx={1.5 * detailScale} ry={1.5 * detailScale} className={topAccentFill}/>
      <text x={bodyX + bodyWidth * 0.05} y={bodyY + bodyHeight * 0.28} fontSize={4.5 * detailScale} fontWeight="bold" className={logoTextFill}>SONICWALL</text>
      <text x={bodyX + bodyWidth * 0.05} y={bodyY + bodyHeight * 0.48} fontSize={3.5 * detailScale} className={modelTextFill}>SOHO</text>

      <g>
        {leds.map((led, i) => (
          <g key={led.label}>
            <circle cx={ledStartX + i * ledSpacing} cy={ledY} r={ledRadius} className={led.color}>
             {isPreview && led.color !== "fill-slate-500" && <animate attributeName="opacity" values="0.6;1;0.6" dur="1.2s" repeatCount="indefinite" begin={`${i*0.1}s`} />}
            </circle>
            {isPreview && 
              <text x={ledStartX + i * ledSpacing} y={ledY + ledRadius + 4 * detailScale} textAnchor="middle" fontSize={2.5 * detailScale} className={ledLabelFill}>
                {led.label}
              </text>
            }
          </g>
        ))}
      </g>
      
      {!isPreview && (
        <g>
          <g id={dcPortId}>
            <circle cx={currentX} cy={portsY + portHeight/2} r={powerJackRadius} className={rearPortOutlineFill} />
            <circle cx={currentX} cy={portsY + portHeight/2} r={powerJackRadius * 0.5} className={dcPortFill} />
          </g>
          {currentX -= (powerJackRadius*2 + portSpacing*1.5)}

          {[4, 3, 2, 1].map(i => {
            const portId = `lan${i}-rj45-soho`;
            const lanPortFill = getPortInnerFill(portId, "fill-slate-500");
            const xPos = currentX - rj45Width;
            currentX -= (rj45Width + portSpacing);
            return (
              <g key={portId} id={portId}>
                <rect x={xPos} y={portsY} width={rj45Width} height={portHeight} rx="1" className={rearPortOutlineFill} />
                <rect x={xPos + rj45Width*0.1} y={portsY + portHeight*0.1} width={rj45Width*0.8} height={portHeight*0.8} rx="0.5" className={lanPortFill} />
              </g>
            );
          })}
          
          {(() => {
            const portId = "wan-rj45-soho";
            const wanPortFill = getPortInnerFill(portId, "fill-blue-500");
            const xPos = currentX - rj45Width;
            return (
              <g id={portId}>
                <rect x={xPos} y={portsY} width={rj45Width} height={portHeight} rx="1" className={rearPortOutlineFill} />
                <rect x={xPos + rj45Width*0.1} y={portsY + portHeight*0.1} width={rj45Width*0.8} height={portHeight*0.8} rx="0.5" className={wanPortFill} />
              </g>
            );
          })()}
        </g>
      )}
      
      {!isPreview && (
        <text x={w/2} y={h - 3} fontSize={4*detailScale} textAnchor="middle" className="fill-slate-400 font-medium">SOHO Firewall</text>
      )}
    </svg>
  );
};

export default SonicWallSohoIcon;
