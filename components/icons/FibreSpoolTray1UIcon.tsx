

import React from 'react';
import { ItemColorTheme, PortDisplayStatus, Port } from '../../types';

const BASE_U_HEIGHT = 44; 
const BASE_RACK_WIDTH = 500; 
const BASE_RACK_EAR_WIDTH = 30;

const FibreSpoolTray1UIcon: React.FC<React.SVGProps<SVGSVGElement> & { 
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

  const numSpools = 2;
  const spoolCenterXOffset = mainBodyWidth / (numSpools + 1);
  
  const clipWidth = 5 * detailScale;
  
  const portWidth = 12 * detailScale; 
  const portHeight = 9 * detailScale;
  const portSpacing = 15 * detailScale; 

  const portDefinitions: { id: string; label: string }[] = [
    { id: 'fs-opt-in', label: 'IN' },
    { id: 'fs-opt-out', label: 'OUT' },
  ];
  const numVisiblePorts = portDefinitions.length;

  const totalPortsWidthVisual = (numVisiblePorts * portWidth) + ((numVisiblePorts -1) * portSpacing);
  const portsStartXVisual = mainBodyX + (mainBodyWidth - totalPortsWidthVisual) / 2;
  const portsYVisual = mainBodyY + mainBodyHeight * 0.3;

  const spoolRadius = mainBodyHeight * 0.20 * detailScale; 
  const spoolCenterY = portsYVisual + portHeight + spoolRadius + 5 * detailScale ; 
  const clipHeight = spoolRadius * 0.4;

  const isDarkTheme = colorTheme === 'dark';
  const panelFillClass = isDarkTheme ? 'fill-slate-700' : 'fill-slate-300';
  const spoolFillClass = isDarkTheme ? 'fill-slate-600' : 'fill-slate-500';
  const spoolStrokeClass = isDarkTheme ? 'stroke-slate-500' : 'stroke-slate-600';
  const spoolInner1FillClass = isDarkTheme ? 'fill-sky-700' : 'fill-sky-300';
  const spoolInner2FillClass = isDarkTheme ? 'fill-slate-500' : 'fill-slate-400';
  const clipFillClass = isDarkTheme ? 'fill-slate-400' : 'fill-slate-600';
  const portLabelTextClass = isDarkTheme ? 'fill-slate-300' : 'fill-slate-700';
  const mainLabelTextClass = isDarkTheme ? 'fill-slate-200' : 'fill-slate-700';
  const previewTextFillClass = isDarkTheme ? 'fill-slate-300' : 'fill-slate-600';
  const portOuterFillClass = isDarkTheme ? 'fill-slate-500' : 'fill-slate-600'; // Port housing
  const portConnectedInnerFill = "fill-green-500"; // Standard connected
  const portPendingSourceFill = "fill-yellow-400";
  const portPendingTargetFill = "fill-orange-400";
  const portDefaultInnerFill = "fill-blue-500"; // Default for optical


  const getPortFillColor = (portId: string) => {
    const status = portConnectionStates?.[portId]?.status;
    if (status === 'connected') return portConnectedInnerFill;
    if (status === 'pending-source') return portPendingSourceFill;
    if (status === 'pending-target-compatible') return portPendingTargetFill;
    return portDefaultInnerFill; 
  };

  const renderOpticalPort = (portId: string, displayLabel: string, x: number, y: number) => {
    const innerFill = getPortFillColor(portId);
    return (
      <g key={portId} id={portId}>
        <rect 
          x={x} 
          y={y} 
          width={portWidth} 
          height={portHeight} 
          rx="1" 
          className={`${portOuterFillClass} ${isDarkTheme ? 'stroke-slate-400' : 'stroke-slate-500'}`} 
          strokeWidth="0.5" 
        />
        <rect 
          x={x + 0.5 * detailScale} 
          y={y + 0.5 * detailScale} 
          width={portWidth - 1 * detailScale} 
          height={portHeight - 1 * detailScale} 
          rx="0.5" 
          className={innerFill} 
        />
        <circle cx={x + portWidth/2} cy={y + portHeight/2} r={portWidth * 0.25} className={`${isDarkTheme ? 'fill-slate-300' : 'fill-slate-400'} opacity-60`}/>
        <circle cx={x + portWidth/2} cy={y + portHeight/2} r={portWidth * 0.15} className={innerFill === portConnectedInnerFill ? (isDarkTheme ? "fill-green-300" : "fill-green-200") : (isDarkTheme ? "fill-slate-600" : "fill-slate-500")}/>
        {(isPreview || !portConnectionStates) && <text x={x + portWidth/2} y={y - 2.5*detailScale } fontSize={3*detailScale} textAnchor="middle" className={`${portLabelTextClass} select-none`}>{displayLabel}</text>}
      </g>
    );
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
      
      {portDefinitions.map((pDef, i) => 
        renderOpticalPort(pDef.id, pDef.label, portsStartXVisual + i * (portWidth + portSpacing), portsYVisual)
      )}
      
      {!isPreview && portConnectionStates && (
        <>
          {[...Array(numSpools)].map((_, i) => {
            const spoolActualCenterX = mainBodyX + spoolCenterXOffset * (i + 1);
            return (
              <g key={`spool-group-${i}`}>
                <circle 
                  cx={spoolActualCenterX} 
                  cy={spoolCenterY} 
                  r={spoolRadius} 
                  className={`${spoolFillClass} ${spoolStrokeClass} opacity-60`} 
                  strokeWidth="0.5"
                />
                <circle 
                  cx={spoolActualCenterX} 
                  cy={spoolCenterY} 
                  r={spoolRadius * 0.7} 
                  className={`${spoolInner1FillClass} opacity-30`} 
                />
                <circle 
                  cx={spoolActualCenterX} 
                  cy={spoolCenterY} 
                  r={spoolRadius * 0.4} 
                  className={`${spoolInner2FillClass} opacity-70`} 
                />
                <rect 
                  x={spoolActualCenterX - spoolRadius - clipWidth/2} 
                  y={spoolCenterY - clipHeight/2} 
                  width={clipWidth} 
                  height={clipHeight} 
                  rx="1" 
                  className={clipFillClass}
                />
                <rect 
                  x={spoolActualCenterX + spoolRadius - clipWidth/2} 
                  y={spoolCenterY - clipHeight/2} 
                  width={clipWidth} 
                  height={clipHeight} 
                  rx="1" 
                  className={clipFillClass}
                />
              </g>
            );
          })}
        </>
      )}
      
      {isPreview && (!portConnectionStates || Object.keys(portConnectionStates).length === 0) && (
         <text x={w/2} y={portsYVisual + portHeight + 10*detailScale} fontSize={7*detailScale} textAnchor="middle" dominantBaseline="middle" className={`${previewTextFillClass} opacity-80 select-none`}>Fibre Spool</text>
      )}
      {!isPreview && (
         <text x={BASE_RACK_EAR_WIDTH + 10} y={h - 6} fontSize="7" className={`${mainLabelTextClass} font-medium`}>1U Fibre Spool (In/Out)</text>
      )}
    </svg>
  );
};
export default FibreSpoolTray1UIcon;
