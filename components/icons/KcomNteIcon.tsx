
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const KcomNteIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, colorTheme, ...restProps } = props;
  const w = 140; // Wider than Openreach ONT
  const h = 100; // Shorter than Openreach ONT
  const detailScale = isPreview ? 1 : 0.9;

  const bodyFill = "fill-slate-100 dark:fill-slate-200";
  const bodyStroke = "stroke-slate-300 dark:stroke-slate-400";
  const logoFill = "fill-teal-600 dark:fill-teal-500"; // KCOM Teal
  const ledLabelFill = "fill-slate-600 dark:fill-slate-700";
  const portLabelFill = "fill-slate-500 dark:fill-slate-600";
  const portSectionFill = "fill-slate-200 dark:fill-slate-300";

  const getLedStatusColor = (status?: 'on' | 'off' | 'blinking-green' | 'blinking-red' | 'red' | 'green') => {
    if (status === 'on' || status === 'green' || status === 'blinking-green') return "fill-green-500";
    if (status === 'red' || status === 'blinking-red') return "fill-red-500";
    return "fill-slate-400 dark:fill-slate-500";
  };

  const powerLedColor = getLedStatusColor('on');
  const opticalLedColor = portConnectionStates?.['optical-in-kcom']?.status === 'connected' ? getLedStatusColor('green') : getLedStatusColor('blinking-green');
  const alarmLedColor = portConnectionStates?.['optical-in-kcom']?.status !== 'connected' ? getLedStatusColor('red') : getLedStatusColor('off');
  const lanLedColor = portConnectionStates?.['lan1-kcom']?.status === 'connected' ? getLedStatusColor('green') : getLedStatusColor('off');

  const ledRadius = 3 * detailScale;
  const ledSpacing = 15 * detailScale;
  const topLedY = h * 0.35;
  const topLedStartX = (w - (3 * ledSpacing) - ledRadius) / 2;

  const portSectionHeight = h * 0.3;
  const portSectionY = h - 5 - portSectionHeight;
  const portVisualHeight = 12 * detailScale;
  const opticalPortWidth = 10 * detailScale;
  const rj45PortWidth = 12 * detailScale;
  const dcJackRadius = 4 * detailScale;
  const portLabelOffsetY = 3 * detailScale;

  const portVisualCenterY = portSectionY + portSectionHeight / 2;

  const opticalPortX = w * 0.25 - opticalPortWidth / 2;
  const rj45PortX = w * 0.5 - rj45PortWidth / 2;
  const dcJackX = w * 0.75;

  const opticalPortStatus = portConnectionStates?.['optical-in-kcom'];
  let opticalPortInnerFill = "fill-green-700 dark:fill-green-600";
  if (opticalPortStatus?.status === 'pending-source') opticalPortInnerFill = "fill-yellow-500";
  else if (opticalPortStatus?.status === 'pending-target-compatible') opticalPortInnerFill = "fill-orange-500";

  const lanPortStatus = portConnectionStates?.['lan1-kcom'];
  let lanPortInnerFill = "fill-slate-700 dark:fill-slate-800";
  if (lanPortStatus?.status === 'connected') lanPortInnerFill = "fill-green-600";
  else if (lanPortStatus?.status === 'pending-source') lanPortInnerFill = "fill-yellow-500";
  else if (lanPortStatus?.status === 'pending-target-compatible') lanPortInnerFill = "fill-orange-500";
  
  const dcPortStatus = portConnectionStates?.['pwr-kcom'];
  let dcJackOuterFill = "fill-slate-500";
  let dcJackPinFill = "fill-black";
   if (dcPortStatus?.status === 'connected') { dcJackOuterFill = "fill-green-600"; dcJackPinFill="fill-green-800";}
  else if (dcPortStatus?.status === 'pending-source') {dcJackOuterFill = "fill-yellow-500"; dcJackPinFill="fill-yellow-700";}
  else if (dcPortStatus?.status === 'pending-target-compatible') {dcJackOuterFill = "fill-orange-500"; dcJackPinFill="fill-orange-700";}


  return (
    <svg viewBox={`0 0 ${w} ${h}`} data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect x="5" y="5" width={w - 10} height={h - 10} rx="15" className={`${bodyFill} ${bodyStroke}`} strokeWidth="1"/>
      
      {/* KCOM Logo */}
      <text x={w / 2} y={h * 0.18} textAnchor="middle" fontSize="12" fontWeight="bold" className={logoFill}>
        KCOM
      </text>

      {/* LEDs */}
      <g>
        {[
          { label: "PWR", color: powerLedColor },
          { label: "OPT", color: opticalLedColor },
          { label: "ALM", color: alarmLedColor },
          { label: "LAN", color: lanLedColor }
        ].map((led, i) => (
          <g key={led.label}>
            <circle cx={topLedStartX + i * ledSpacing} cy={topLedY} r={ledRadius} className={led.color} />
            {isPreview && 
              <text x={topLedStartX + i * ledSpacing} y={topLedY + ledRadius + 7} textAnchor="middle" fontSize="6" className={ledLabelFill}>
                {led.label}
              </text>
            }
          </g>
        ))}
      </g>
      
      {/* Bottom Port Section */}
      <rect x="5" y={portSectionY} width={w - 10} height={portSectionHeight} className={portSectionFill} />

      {/* Optical Port */}
      <g id="optical-in-kcom">
        <rect x={opticalPortX} y={portVisualCenterY - portVisualHeight/2} width={opticalPortWidth} height={portVisualHeight} rx="2" className="fill-green-500 dark:fill-green-400" />
        <rect x={opticalPortX + opticalPortWidth * 0.2} y={portVisualCenterY - portVisualHeight*0.3} width={opticalPortWidth*0.6} height={portVisualHeight*0.6} rx="1" className={opticalPortInnerFill} />
      </g>
      {isPreview && <text x={opticalPortX + opticalPortWidth/2} y={portVisualCenterY + portVisualHeight/2 + portLabelOffsetY + 2} textAnchor="middle" fontSize="5" className={portLabelFill}>OPTICAL</text>}

      {/* RJ45 Port */}
      <g id="lan1-kcom">
        <rect x={rj45PortX} y={portVisualCenterY - portVisualHeight/2} width={rj45PortWidth} height={portVisualHeight} rx="2" className="fill-slate-400 dark:fill-slate-500" />
        <rect x={rj45PortX + rj45PortWidth*0.1} y={portVisualCenterY - portVisualHeight*0.35} width={rj45PortWidth*0.8} height={portVisualHeight*0.7} rx="1" className={lanPortInnerFill} />
      </g>
      {isPreview && <text x={rj45PortX + rj45PortWidth/2} y={portVisualCenterY + portVisualHeight/2 + portLabelOffsetY + 2} textAnchor="middle" fontSize="5" className={portLabelFill}>LAN</text>}

      {/* DC Power Jack */}
      <g id="pwr-kcom">
        <circle cx={dcJackX} cy={portVisualCenterY} r={dcJackRadius} className={dcJackOuterFill} />
        <circle cx={dcJackX} cy={portVisualCenterY} r={dcJackRadius * 0.4} className={dcJackPinFill} />
      </g>
      {isPreview && <text x={dcJackX} y={portVisualCenterY + dcJackRadius + portLabelOffsetY + 2} textAnchor="middle" fontSize="5" className={portLabelFill}>POWER</text>}
      
      {!isPreview && (
        <text x={w/2} y={h - 3} fontSize="6" textAnchor="middle" className="fill-slate-500 dark:fill-slate-600 font-medium">KCOM NTE</text>
      )}
    </svg>
  );
};
export default KcomNteIcon;

