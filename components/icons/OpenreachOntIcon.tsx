import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const OpenreachOntIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, colorTheme, ...restProps } = props;
  const w = 100; // Define base width
  const h = 120; // Define base height
  const detailScale = isPreview ? 1 : 0.9;

  const bodyFill = "fill-slate-100 dark:fill-slate-200";
  const bodyStroke = "stroke-slate-300 dark:stroke-slate-400";
  const logoFill = "fill-purple-600 dark:fill-purple-500";
  const ledLabelFill = "fill-slate-600 dark:fill-slate-700";
  const portLabelFill = "fill-slate-500 dark:fill-slate-600";

  const getLedStatusColor = (status?: 'on' | 'off' | 'blinking-green' | 'blinking-red' | 'red' | 'green') => {
    if (status === 'on' || status === 'green' || status === 'blinking-green') return "fill-green-500";
    if (status === 'red' || status === 'blinking-red') return "fill-red-500";
    return "fill-slate-400 dark:fill-slate-500"; // Off or unknown
  };
  
  // Example LED states based on port connection status or props (can be customized)
  const powerLedColor = getLedStatusColor('on');
  const ponLedColor = portConnectionStates?.['optical-in']?.status === 'connected' ? getLedStatusColor('green') : getLedStatusColor('blinking-green');
  const losLedColor = portConnectionStates?.['optical-in']?.status !== 'connected' ? getLedStatusColor('red') : getLedStatusColor('off'); // LOS if no PON
  const port1LedColor = portConnectionStates?.['lan1']?.status === 'connected' ? getLedStatusColor('green') : getLedStatusColor('off');
  const tel1LedColor = getLedStatusColor('off'); // Assuming TEL1 is not used or configured

  const ledRadius = 2.5 * detailScale;
  const ledSpacing = 12 * detailScale;
  const topLedY = 25 * detailScale;
  const topLedStartX = (w - (4 * ledSpacing) + ledSpacing/2) / 2 ; // Centering 5 LEDs

  const portSectionY = h * 0.75;
  const portHeight = 15 * detailScale;
  const opticalPortWidth = 12 * detailScale;
  const rj45PortWidth = 15 * detailScale;
  const portLabelOffsetY = 3 * detailScale;

  const opticalPortX = w * 0.35 - opticalPortWidth / 2;
  const rj45PortX = w * 0.65 - rj45PortWidth / 2;

  const opticalPortStatus = portConnectionStates?.['optical-in'];
  let opticalPortInnerFill = "fill-green-700 dark:fill-green-600"; // Default for optical (active fiber)
  if (opticalPortStatus?.status === 'pending-source') opticalPortInnerFill = "fill-yellow-500";
  else if (opticalPortStatus?.status === 'pending-target-compatible') opticalPortInnerFill = "fill-orange-500";
  // No 'connected' override as its base state is green.

  const lanPortStatus = portConnectionStates?.['lan1'];
  let lanPortInnerFill = "fill-slate-700 dark:fill-slate-800";
  if (lanPortStatus?.status === 'connected') lanPortInnerFill = "fill-green-600";
  else if (lanPortStatus?.status === 'pending-source') lanPortInnerFill = "fill-yellow-500";
  else if (lanPortStatus?.status === 'pending-target-compatible') lanPortInnerFill = "fill-orange-500";


  return (
    <svg viewBox={`0 0 ${w} ${h}`} data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect x="5" y="5" width={w - 10} height={h - 10} rx="5" className={`${bodyFill} ${bodyStroke}`} strokeWidth="1"/>
      
      {/* Openreach Logo */}
      <text x={w / 2} y={h * 0.4} textAnchor="middle" fontSize="10" fontWeight="bold" className={logoFill}>
        openreach
      </text>

      {/* Top LEDs */}
      <g>
        {[
          { label: "POWER", color: powerLedColor },
          { label: "PON", color: ponLedColor },
          { label: "LOS", color: losLedColor },
          { label: "PORT1", color: port1LedColor },
          { label: "TEL1", color: tel1LedColor }
        ].map((led, i) => (
          <g key={led.label}>
            <circle cx={topLedStartX + i * ledSpacing} cy={topLedY} r={ledRadius} className={led.color} />
            {isPreview && 
              <text x={topLedStartX + i * ledSpacing} y={topLedY - ledRadius - 2} textAnchor="middle" fontSize="5" className={ledLabelFill}>
                {led.label}
              </text>
            }
          </g>
        ))}
      </g>
      
      {/* Barcode imitation */}
      <rect x={w*0.7} y={10*detailScale} width={w*0.25} height={h*0.05} className='fill-slate-400 dark:fill-slate-500 opacity-70'/>
      <text x={w*0.3} y={12*detailScale} fontSize="3" className='fill-slate-500 dark:fill-slate-600'>SN A0B1C2D3E4F5</text>


      {/* Bottom Ports and Labels */}
      {/* Optical Port */}
      <g id="optical-in">
        <rect 
          x={opticalPortX} 
          y={portSectionY} 
          width={opticalPortWidth} 
          height={portHeight} 
          rx="2" 
          className="fill-green-500 dark:fill-green-400" // Green SC/APC housing
        />
        <rect 
            x={opticalPortX + opticalPortWidth * 0.2}
            y={portSectionY + portHeight * 0.2}
            width={opticalPortWidth * 0.6}
            height={portHeight * 0.6}
            rx="1"
            className={opticalPortInnerFill} // Central part
        />
      </g>
      <text x={opticalPortX + opticalPortWidth/2} y={portSectionY + portHeight + portLabelOffsetY} textAnchor="middle" fontSize="6" className={portLabelFill}>
        OPTICAL
      </text>

      {/* RJ45 Port1 */}
      <g id="lan1">
        <rect 
          x={rj45PortX} 
          y={portSectionY} 
          width={rj45PortWidth} 
          height={portHeight} 
          rx="2" 
          className="fill-slate-400 dark:fill-slate-500"
        />
        <rect
             x={rj45PortX + rj45PortWidth * 0.1}
             y={portSectionY + portHeight * 0.15}
             width={rj45PortWidth * 0.8}
             height={portHeight * 0.7}
             rx="1"
             className={lanPortInnerFill} // Inner RJ45
        />
      </g>
      <text x={rj45PortX + rj45PortWidth/2} y={portSectionY + portHeight + portLabelOffsetY} textAnchor="middle" fontSize="6" className={portLabelFill}>
        PORT 1
      </text>
      
      {!isPreview && (
        <text x={w/2} y={h - 3} fontSize="6" textAnchor="middle" className="fill-slate-500 dark:fill-slate-600 font-medium">FTTP ONT</text>
      )}
    </svg>
  );
};
export default OpenreachOntIcon;
