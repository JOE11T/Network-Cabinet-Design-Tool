
import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const Ups2UIcon: React.FC<React.SVGProps<SVGSVGElement> & { 
    isPreview?: boolean;
    portConnectionStates?: { [portId: string]: PortDisplayStatus };
    definitionId?: string;
    colorTheme?: ItemColorTheme;
    isPoEConfigActive?: boolean; // Added for consistency
}> = ({ isPreview, portConnectionStates, definitionId, colorTheme, isPoEConfigActive, ...props }) => {
  const sizeU = 2;
  const h = BASE_U_HEIGHT * sizeU; 
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1; 

  const mainBodyHeight = h * 0.95; 
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const lcdPanelX = mainBodyX + 20 * detailScale;
  const lcdPanelY = mainBodyY + mainBodyHeight * 0.2;
  const lcdPanelWidth = 100 * detailScale;
  const lcdPanelHeight = mainBodyHeight * 0.6;

  const buttonRadius = 8 * detailScale;
  const buttonAreaX = lcdPanelX + lcdPanelWidth + 40 * detailScale;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" /> {/* Rack ears remain slate-400 */}
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-700" /> {/* Main body dark */}
      
      {/* LCD Panel - already dark, no change needed */}
      <g>
        <rect 
          x={lcdPanelX} 
          y={lcdPanelY} 
          width={lcdPanelWidth} 
          height={lcdPanelHeight} 
          rx={2 * detailScale} 
          className="fill-slate-800" 
        />
        <text 
          x={lcdPanelX + lcdPanelWidth / 2} 
          y={lcdPanelY + lcdPanelHeight / 2 + (isPreview ? 5 : 3) * detailScale} 
          textAnchor="middle" 
          fontSize={(isPreview ? 18 : 10) * detailScale} 
          className="fill-green-400 font-mono select-none">
          99%
        </text>
         {isPreview && <text x={lcdPanelX + lcdPanelWidth / 2} y={lcdPanelY + lcdPanelHeight - 5 * detailScale} textAnchor="middle" fontSize={6*detailScale} className="fill-slate-400">ONLINE</text>}
      </g>

      {/* Buttons - lighter on dark body */}
      <g transform={`translate(${buttonAreaX}, ${mainBodyY + mainBodyHeight / 2})`}>
        <circle cx="0" cy="0" r={buttonRadius} className="fill-slate-400 hover:fill-slate-300 stroke-slate-500" strokeWidth="1">
          <title>Power Button</title>
        </circle>
        <circle cx={buttonRadius * 2.5} cy="0" r={buttonRadius*0.8} className="fill-slate-400 hover:fill-slate-300 stroke-slate-500" strokeWidth="1">
          <title>Menu Button</title>
        </circle>
        <circle cx={buttonRadius * 2.5 + buttonRadius * 1.8} cy="0" r={buttonRadius*0.8} className="fill-slate-400 hover:fill-slate-300 stroke-slate-500" strokeWidth="1">
          <title>Test Button</title>
        </circle>
      </g>

      {/* Vent-like area - lighter on dark body */}
      <g transform={`translate(${mainBodyX + mainBodyWidth - 80 * detailScale}, ${mainBodyY + mainBodyHeight * 0.25})`}>
        <rect width={60*detailScale} height={mainBodyHeight * 0.5} rx={2*detailScale} className="fill-slate-500 opacity-60"/>
        {[...Array(3)].map((_, i) => (
            <line key={i} x1={5*detailScale} y1={(10 + i*10)*detailScale} x2={55*detailScale} y2={(10 + i*10)*detailScale} className="stroke-slate-400" strokeWidth={2*detailScale}/>
        ))}
      </g>
      {!isPreview && (
        <text x={BASE_RACK_EAR_WIDTH + 10} y={h - 8} fontSize="7" className="fill-slate-300 font-medium">2U Rackmount UPS</text> {/* Lighter text */}
      )}
    </svg>
  );
};
export default Ups2UIcon;
