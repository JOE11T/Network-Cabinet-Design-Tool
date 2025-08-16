
import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const Server1UIcon_Rear: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = ({ isPreview, portConnectionStates, definitionId, colorTheme, ...props }) => {
  const sizeU = 1;
  const h = BASE_U_HEIGHT * sizeU;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const psuWidth = 40 * detailScale;
  const psuHeight = mainBodyHeight * 0.8;
  const psuY = mainBodyY + (mainBodyHeight - psuHeight) / 2;
  const psu1X = mainBodyX + mainBodyWidth - (psuWidth * 2) - 25 * detailScale;
  const psu2X = psu1X + psuWidth + 5 * detailScale;

  const ioPanelX = mainBodyX + 15 * detailScale;
  const ioPanelWidth = 150 * detailScale;
  const ioPanelHeight = mainBodyHeight * 0.8;
  const ioPanelY = mainBodyY + (mainBodyHeight - ioPanelHeight) / 2;

  const portWidth = 10 * detailScale;
  const portHeight = 7 * detailScale;

  const getPortFillColor = (portId: string, defaultFill: string) => {
    const state = portConnectionStates?.[portId];
    if (state?.status === 'connected') return "fill-green-600";
    if (state?.status === 'pending-source') return "fill-yellow-500";
    if (state?.status === 'pending-target-compatible') return "fill-orange-500";
    return defaultFill;
  }
  
  const getPsuBorderColor = (portId: string) => {
    const portState = portConnectionStates?.[portId];
    if (portState?.status === 'connected') return "stroke-green-500";
    if (portState?.status === 'pending-source') return "stroke-yellow-400";
    if (portState?.status === 'pending-target-compatible') return "stroke-orange-400";
    return "stroke-slate-600";
  }


  const renderPsuInlet = (x: number, y: number, portId: string) => (
    <g id={portId}>
      <rect x={x} y={y} width={psuWidth} height={psuHeight} rx="2" className={`fill-slate-700 ${getPsuBorderColor(portId)}`} strokeWidth="1" />
      <rect x={x - 5 * detailScale} y={y + psuHeight * 0.25} width={5 * detailScale} height={psuHeight * 0.5} rx="1" className="fill-slate-600" />
      <rect x={x + psuWidth * 0.2} y={y + psuHeight * 0.25} width={psuWidth * 0.6} height={psuHeight * 0.15} className="fill-slate-500" />
      <rect x={x + psuWidth * 0.2} y={y + psuHeight * 0.6} width={psuWidth * 0.6} height={psuHeight * 0.15} className="fill-slate-500" />
      <rect x={x + psuWidth * 0.425} y={y + psuHeight * 0.425} width={psuWidth * 0.15} height={psuHeight * 0.15} className="fill-slate-500" />
    </g>
  );

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-500" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-500" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-700" />
      
      {renderPsuInlet(psu1X, psuY, 'pwr1-srv1u')}
      {renderPsuInlet(psu2X, psuY, 'pwr2-srv1u')}
      
      {/* IO Panel */}
      <rect x={ioPanelX} y={ioPanelY} width={ioPanelWidth} height={ioPanelHeight} rx="2" className="fill-slate-600 stroke-slate-500" strokeWidth="0.5" />
      <g id="mgmt-srv1u">
        <rect x={ioPanelX + 5*detailScale} y={ioPanelY + 5*detailScale} width={portWidth} height={portHeight} rx="1" className="fill-slate-700 stroke-slate-500" />
        <rect x={ioPanelX + 5.5*detailScale} y={ioPanelY + 5.5*detailScale} width={portWidth - 1*detailScale} height={portHeight - 1*detailScale} rx="0.5" className={getPortFillColor('mgmt-srv1u', "fill-blue-500")} />
      </g>
       <g id="eth1-srv1u">
        <rect x={ioPanelX + 5*detailScale} y={ioPanelY + ioPanelHeight - 5*detailScale - portHeight} width={portWidth} height={portHeight} rx="1" className="fill-slate-700 stroke-slate-500" />
         <rect x={ioPanelX + 5.5*detailScale} y={ioPanelY + ioPanelHeight - 5.5*detailScale - portHeight} width={portWidth - 1*detailScale} height={portHeight - 1*detailScale} rx="0.5" className={getPortFillColor('eth1-srv1u', "fill-slate-800")} />
      </g>
      <g id="eth2-srv1u">
        <rect x={ioPanelX + 10*detailScale + portWidth} y={ioPanelY + ioPanelHeight - 5*detailScale - portHeight} width={portWidth} height={portHeight} rx="1" className="fill-slate-700 stroke-slate-500" />
        <rect x={ioPanelX + 10.5*detailScale + portWidth} y={ioPanelY + ioPanelHeight - 5.5*detailScale - portHeight} width={portWidth - 1*detailScale} height={portHeight - 1*detailScale} rx="0.5" className={getPortFillColor('eth2-srv1u', "fill-slate-800")} />
      </g>

      {!isPreview && (
        <text x={BASE_RACK_EAR_WIDTH + 10} y={h - 8} fontSize="7" className="fill-slate-300 font-medium">1U Server (Rear)</text>
      )}
    </svg>
  );
};
export default Server1UIcon_Rear;
