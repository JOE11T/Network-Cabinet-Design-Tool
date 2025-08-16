import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const TPLinkW9970Icon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, colorTheme, ...restProps } = props;
  
  const w = 150; 
  const h = 100; 
  const detailScale = isPreview ? 1 : 0.9;

  const bodyFill = "fill-slate-100 dark:fill-slate-200";
  const bodyStroke = "stroke-slate-300 dark:stroke-slate-400";
  const accentFill = "fill-slate-300 dark:fill-slate-400";
  const logoFill = "fill-sky-600 dark:fill-sky-500";
  const ledLabelFill = "fill-slate-500 dark:fill-slate-600";
  const portOutlineFill = "fill-slate-400 dark:fill-slate-500";
  const portLabelColor = "fill-slate-500 dark:fill-slate-300";

  const bodyWidth = w * 0.8 * detailScale;
  const bodyHeight = h * 0.5 * detailScale;
  const bodyX = (w - bodyWidth) / 2;
  const bodyY = h * 0.35 * detailScale; // Lowered to make space for antennas

  const antennaBaseRadius = 5 * detailScale;
  const antennaHeight = h * 0.4 * detailScale;
  const antennaWidth = 3 * detailScale;
  const antennaTilt = 15; // Degrees

  const antenna1X = bodyX + bodyWidth * 0.15;
  const antenna1Y = bodyY;
  const antenna2X = bodyX + bodyWidth * 0.85;
  const antenna2Y = bodyY;

  const ledRadius = 1.5 * detailScale;
  const ledY = bodyY + bodyHeight * 0.8;
  const numLeds = 8; 
  const ledSpacing = (bodyWidth * 0.7) / (numLeds -1);
  const ledStartX = bodyX + bodyWidth * 0.15;
  
  const getLedColor = (portId?: string, defaultStatus: 'on' | 'off' | 'blinking' = 'off') => {
    const status = portConnectionStates?.[portId || '']?.status;
    if (status === 'connected') return "fill-green-500";
    if (defaultStatus === 'on') return "fill-green-500";
    return "fill-slate-400 dark:fill-slate-500";
  };

  const leds = [
    { id: 'power', label: 'PWR', color: getLedColor(undefined, 'on')},
    { id: 'dsl', label: 'DSL', color: getLedColor('RJ11-DSL')},
    { id: 'internet', label: 'NET', color: getLedColor(undefined, 'off')},
    { id: 'wlan', label: 'WLAN', color: getLedColor(undefined, 'on')},
    { id: 'lan1', label: 'L1', color: getLedColor('LAN1')},
    { id: 'lan2', label: 'L2', color: getLedColor('LAN2')},
    { id: 'lan3', label: 'L3', color: getLedColor('LAN3')},
    { id: 'lan4', label: 'L4', color: getLedColor('LAN4')},
  ];

  const rearPortY = bodyY + bodyHeight + 2 * detailScale; // Position below the main body
  const rearPortHeight = 8 * detailScale;
  const rj11Width = 7 * detailScale;
  const rj45Width = 9 * detailScale;
  const rearPortSpacing = 3 * detailScale;
  
  const dslPortX = bodyX + bodyWidth * 0.1;
  let currentLanX = dslPortX + rj11Width + rearPortSpacing * 3;

  const getPortInnerFill = (portId: string, defaultFill: string) => {
    const portState = portConnectionStates?.[portId];
    if (portState?.status === 'connected') return "fill-green-600";
    if (portState?.status === 'pending-source') return "fill-yellow-500";
    if (portState?.status === 'pending-target-compatible') return "fill-orange-500";
    return defaultFill;
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      {/* Antennas */}
      <g>
        <rect 
          x={antenna1X - antennaWidth / 2} 
          y={antenna1Y - antennaHeight} 
          width={antennaWidth} 
          height={antennaHeight} 
          rx={antennaWidth/2} 
          className={accentFill}
          transform={`rotate(-${antennaTilt} ${antenna1X} ${antenna1Y})`}
        />
        <circle cx={antenna1X} cy={antenna1Y} r={antennaBaseRadius} className={accentFill} />
      </g>
      <g>
        <rect 
          x={antenna2X - antennaWidth / 2} 
          y={antenna2Y - antennaHeight} 
          width={antennaWidth} 
          height={antennaHeight} 
          rx={antennaWidth/2} 
          className={accentFill}
          transform={`rotate(${antennaTilt} ${antenna2X} ${antenna2Y})`}
        />
        <circle cx={antenna2X} cy={antenna2Y} r={antennaBaseRadius} className={accentFill} />
      </g>

      {/* Main Body */}
      <path 
        d={`M${bodyX},${bodyY} 
           L${bodyX + bodyWidth},${bodyY} 
           L${bodyX + bodyWidth - bodyWidth * 0.1},${bodyY + bodyHeight} 
           L${bodyX + bodyWidth * 0.1},${bodyY + bodyHeight} 
           Z`}
        className={`${bodyFill} ${bodyStroke}`}
        strokeWidth="1"
      />
      {/* Top textured part */}
      <path 
        d={`M${bodyX},${bodyY} 
           L${bodyX + bodyWidth},${bodyY} 
           L${bodyX + bodyWidth - bodyWidth * 0.05},${bodyY + bodyHeight * 0.3} 
           L${bodyX + bodyWidth * 0.05},${bodyY + bodyHeight * 0.3} 
           Z`}
        className={`${accentFill} opacity-50`}
      />
      <text x={bodyX + bodyWidth / 2} y={bodyY + bodyHeight * 0.4} textAnchor="middle" fontSize="8" fontWeight="bold" className={logoFill}>
        tp-link
      </text>

      {/* LEDs */}
      <g>
        {leds.map((led, i) => (
          <g key={led.id}>
            <circle cx={ledStartX + i * ledSpacing} cy={ledY} r={ledRadius} className={led.color} />
            {isPreview && 
              <text x={ledStartX + i * ledSpacing} y={ledY + ledRadius + 5} textAnchor="middle" fontSize="4" className={ledLabelFill}>
                {led.label}
              </text>
            }
          </g>
        ))}
      </g>

      {/* Rear/Bottom Ports */}
      {/* DSL Port (RJ11) */}
      <g id="RJ11-DSL">
        <rect 
          x={dslPortX} 
          y={rearPortY} 
          width={rj11Width} 
          height={rearPortHeight} 
          rx="1" 
          className={portOutlineFill} 
        />
        <rect
            x={dslPortX + rj11Width * 0.1} y={rearPortY + rearPortHeight * 0.15}
            width={rj11Width * 0.8} height={rearPortHeight * 0.7} rx="0.5"
            className={getPortInnerFill("RJ11-DSL", "fill-slate-600 dark:fill-slate-700")}
        />
        {isPreview && <text x={dslPortX + rj11Width/2} y={rearPortY + rearPortHeight + 5*detailScale} fontSize={4*detailScale} textAnchor="middle" className={portLabelColor}>DSL</text>}
      </g>

      {/* LAN Ports (RJ45) */}
      {[1, 2, 3, 4].map(i => {
        const portId = `LAN${i}`;
        const x = currentLanX + (i-1) * (rj45Width + rearPortSpacing);
        return (
          <g key={portId} id={portId}>
            <rect 
              x={x} 
              y={rearPortY} 
              width={rj45Width} 
              height={rearPortHeight} 
              rx="1" 
              className={portOutlineFill} 
            />
            <rect
                x={x + rj45Width * 0.1} y={rearPortY + rearPortHeight * 0.15}
                width={rj45Width * 0.8} height={rearPortHeight * 0.7} rx="0.5"
                className={getPortInnerFill(portId, "fill-yellow-600 dark:fill-yellow-700")} // Yellow for LAN
            />
            {isPreview && <text x={x + rj45Width/2} y={rearPortY + rearPortHeight + 5*detailScale} fontSize={4*detailScale} textAnchor="middle" className={portLabelColor}>L{i}</text>}
          </g>
        );
      })}
      
      {!isPreview && (
        <text x={w/2} y={h - 3} fontSize="6" textAnchor="middle" className="fill-slate-500 dark:fill-slate-600 font-medium">VDSL Modem</text>
      )}
    </svg>
  );
};
export default TPLinkW9970Icon;