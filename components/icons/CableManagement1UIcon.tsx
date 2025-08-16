
import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const CableManagement1UIcon: React.FC<React.SVGProps<SVGSVGElement> & { 
    isPreview?: boolean;
    portConnectionStates?: { [portId: string]: PortDisplayStatus };
    definitionId?: string;
    colorTheme?: ItemColorTheme;
    isPoEConfigActive?: boolean; 
}> = ({ isPreview, portConnectionStates, definitionId, colorTheme, isPoEConfigActive, ...props }) => {
  const h = BASE_U_HEIGHT; 
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1; 

  const mainBodyHeight = h * 0.95; 
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const barHeight = mainBodyHeight * 0.6 * detailScale;
  const barY = mainBodyY + (mainBodyHeight - barHeight) / 2;
  const numSlots = 5;
  const slotWidth = (mainBodyWidth * 0.8) / numSlots - (10 * detailScale);
  const slotHeight = barHeight * 0.7;

  const isDarkTheme = colorTheme === 'dark';
  const panelFillClass = isDarkTheme ? 'fill-slate-700' : 'fill-slate-300';
  const barFillClass = isDarkTheme ? 'fill-slate-600' : 'fill-slate-500';
  const defaultSlotFillClass = isDarkTheme ? 'fill-slate-500' : 'fill-slate-300';
  const labelTextClass = isDarkTheme ? 'fill-slate-300' : 'fill-slate-700';

  const getSlotFill = (portId: string) => {
    const status = portConnectionStates?.[portId]?.status;
    if (status === 'pending-source') return isDarkTheme ? 'fill-yellow-600' : 'fill-yellow-400';
    if (status === 'pending-target-compatible') return isDarkTheme ? 'fill-orange-600' : 'fill-orange-400';
    if (status === 'connected') return isDarkTheme ? 'fill-slate-500' : 'fill-slate-400'; // Changed from green
    return defaultSlotFillClass;
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={panelFillClass} />
      <rect 
        x={mainBodyX + mainBodyWidth * 0.05} 
        y={barY} 
        width={mainBodyWidth * 0.9} 
        height={barHeight} 
        rx={2 * detailScale} 
        className={barFillClass} 
      />
      {[...Array(numSlots)].map((_, i) => {
        const portId = `cm-slot${i + 1}`;
        const slotFill = getSlotFill(portId);
        return (
          <rect 
            key={portId}
            id={portId} // Assign ID for port interaction
            x={mainBodyX + mainBodyWidth * 0.1 + i * (slotWidth + 10*detailScale) }
            y={barY + (barHeight - slotHeight) / 2}
            width={slotWidth}
            height={slotHeight}
            rx={1 * detailScale}
            className={slotFill} 
          />
        );
      })}
      {!isPreview && (
        <text x={BASE_RACK_EAR_WIDTH + 10} y={h - 6} fontSize="7" className={`${labelTextClass} font-medium`}>Cable Management</text>
      )}
    </svg>
  );
};
export default CableManagement1UIcon;
