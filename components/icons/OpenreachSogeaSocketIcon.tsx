import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const OpenreachSogeaSocketIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, colorTheme, ...restProps } = props;
  const w = 100; 
  const h = 100; 
  const detailScale = isPreview ? 1 : 0.9;

  const bodyFill = "fill-slate-100 dark:fill-slate-200";
  const bodyStroke = "stroke-slate-300 dark:stroke-slate-400";
  const textFill = "fill-slate-500 dark:fill-slate-600";
  const logoFill = "fill-slate-500 dark:fill-slate-600";
  const portOutlineFill = "fill-slate-300 dark:fill-slate-400";

  const portBaseWidth = 25 * detailScale; // Original RJ45 width
  const rj11PortWidth = portBaseWidth * 0.75; // RJ11 is narrower
  const phonePortWidth = portBaseWidth; // Keep phone port visually as RJ45 width for distinction
  const portHeight = 18 * detailScale;
  const portY = h * 0.55;
  const portSpacing = 15 * detailScale;
  
  const dataPortX = (w / 2) - portSpacing / 2 - rj11PortWidth; // Adjusted for narrower RJ11
  const phonePortX = (w / 2) + portSpacing / 2;

  const dataPortStatus = portConnectionStates?.['sogea-in'];
  let dataPortInnerFill = "fill-slate-700 dark:fill-slate-800";
  if (dataPortStatus?.status === 'connected') dataPortInnerFill = "fill-green-600";
  else if (dataPortStatus?.status === 'pending-source') dataPortInnerFill = "fill-yellow-500";
  else if (dataPortStatus?.status === 'pending-target-compatible') dataPortInnerFill = "fill-orange-500";

  // Phone port is typically unused for SoGEA data, visual only
  const phonePortInnerFill = "fill-slate-700 dark:fill-slate-800";


  return (
    <svg viewBox={`0 0 ${w} ${h}`} data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      {/* Main Body with curved top */}
      <path 
        d={`M${5*detailScale},${h*0.2} 
           Q${5*detailScale},${5*detailScale} ${w*0.2},${5*detailScale} 
           L${w*0.8},${5*detailScale} 
           Q${w-5*detailScale},${5*detailScale} ${w-5*detailScale},${h*0.2} 
           L${w-5*detailScale},${h-5*detailScale} 
           Q${w-5*detailScale},${h-2*detailScale} ${w*0.8},${h-2*detailScale}
           L${w*0.2},${h-2*detailScale}
           Q${5*detailScale},${h-2*detailScale} ${5*detailScale},${h-5*detailScale}
           Z`}
        className={`${bodyFill} ${bodyStroke}`} 
        strokeWidth="1"
      />

      {/* "Master Socket 5C" Text */}
      <text x={w / 2} y={h * 0.15} textAnchor="middle" fontSize="7" fontWeight="bold" className={textFill}>
        Master Socket 5C
      </text>

      {/* "openreach" Logo */}
      <text x={w / 2} y={h * 0.45} textAnchor="middle" fontSize="10" fontWeight="bold" className={logoFill}>
        openreach
      </text>

      {/* Data Port (Left - RJ11) */}
      <g id="sogea-in">
        <rect x={dataPortX} y={portY} width={rj11PortWidth} height={portHeight} rx="2" className={portOutlineFill} />
        <rect 
            x={dataPortX + rj11PortWidth * 0.1} y={portY + portHeight * 0.15} 
            width={rj11PortWidth * 0.8} height={portHeight * 0.7} rx="1" 
            className={dataPortInnerFill} />
        {/* WiFi/Data Symbol */}
        <path d={`M${dataPortX + rj11PortWidth*0.3},${portY + portHeight + 8*detailScale} Q${dataPortX + rj11PortWidth*0.5},${portY + portHeight + 4*detailScale} ${dataPortX + rj11PortWidth*0.7},${portY + portHeight + 8*detailScale} M${dataPortX + rj11PortWidth*0.2},${portY + portHeight + 11*detailScale} Q${dataPortX + rj11PortWidth*0.5},${portY + portHeight + 6*detailScale} ${dataPortX + rj11PortWidth*0.8},${portY + portHeight + 11*detailScale}`} stroke={textFill} strokeWidth="1" fill="none" />
        <circle cx={dataPortX + rj11PortWidth*0.5} cy={portY + portHeight + 12*detailScale} r="1" fill={textFill} />
      </g>
      <text x={dataPortX + rj11PortWidth/2} y={portY + portHeight + 20*detailScale} textAnchor="middle" fontSize="5" className={textFill}>G.fast</text>


      {/* Phone Port (Right - Visually RJ45 width) */}
      <g id="phone-visual">
        <rect x={phonePortX} y={portY} width={phonePortWidth} height={portHeight} rx="2" className={portOutlineFill} />
         <rect 
            x={phonePortX + phonePortWidth * 0.1} y={portY + portHeight * 0.15} 
            width={phonePortWidth * 0.8} height={portHeight * 0.7} rx="1" 
            className={phonePortInnerFill} />
        {/* Phone Symbol */}
        <path d={`M${phonePortX + phonePortWidth*0.3},${portY + portHeight + 5*detailScale} q0,-3 3,-3 h${phonePortWidth*0.4} q3,0 3,3 v5 q0,3 -3,3 h-${phonePortWidth*0.4} q-3,0 -3,-3 z M${phonePortX + phonePortWidth*0.5},${portY + portHeight + 11*detailScale} h0.1`} stroke={textFill} strokeWidth="1.2" fill="none" strokeLinecap='round' />
      </g>
      
      {!isPreview && (
        <text x={w/2} y={h - 3} fontSize="6" textAnchor="middle" className="fill-slate-500 dark:fill-slate-600 font-medium">SOGEA Socket</text>
      )}
    </svg>
  );
};
export default OpenreachSogeaSocketIcon;