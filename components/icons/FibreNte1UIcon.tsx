
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const FibreNte1UIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
  isPoEConfigActive?: boolean; // Added for consistency
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, colorTheme, isPoEConfigActive, ...restProps } = props;
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const chassisFill = "fill-slate-200"; 
  const textFill = "fill-slate-800";
  const portFill = "fill-slate-700";
  const portStroke = "stroke-slate-500";
  const ledRadius = 1.5 * detailScale;
  const lightningColor = "fill-yellow-400";

  const getPortInnerFill = (portId: string, defaultFill: string = "fill-slate-600") => {
    const portState = portConnectionStates?.[portId];
    if (portState?.status === 'connected') return "fill-green-600";
    if (portState?.status === 'pending-source') return "fill-yellow-500";
    if (portState?.status === 'pending-target-compatible') return "fill-orange-500";
    return defaultFill;
  };
  
  const psuWidth = 20 * detailScale;
  const psuHeight = 15 * detailScale;
  const psuSpacing = 3 * detailScale;
  const psuStartX = mainBodyX + 10 * detailScale;
  const psuY = mainBodyY + (mainBodyHeight - psuHeight) / 2;

  const mgmtStartX = psuStartX + psuWidth * 2 + psuSpacing + 15 * detailScale;
  const serialPortWidth = 12 * detailScale;
  const serialPortHeight = 8 * detailScale;
  const serialPortY = mainBodyY + mainBodyHeight * 0.6;
  const ledBlockY = mainBodyY + mainBodyHeight * 0.25;

  const deviceInfoX = mgmtStartX + serialPortWidth + 25 * detailScale;
  const deviceInfoWidth = 130 * detailScale;

  const rj45Width = 10 * detailScale;
  const rj45Height = 7 * detailScale;
  const sfpWidth = 10 * detailScale;
  const sfpHeight = 8 * detailScale;

  // Calculate absolute X positions for port groups
  const accessPortsBaseX = deviceInfoX + deviceInfoWidth + 15 * detailScale;
  const networkPortsBaseX = accessPortsBaseX + Math.max(rj45Width, sfpWidth) + 20 * detailScale;
  
  const accessPortBlockY = mainBodyY + mainBodyHeight * 0.42; 
  const networkPortY = accessPortBlockY; // Same Y alignment for simplicity in this layout

  const renderLed = (cx: number, cy: number, color: string, label?: string) => (
    <g>
      <circle cx={cx} cy={cy} r={ledRadius} className={color} />
      {isPreview && label && <text x={cx + ledRadius + 1} y={cy + ledRadius*0.5} fontSize={2*detailScale} className={textFill}>{label}</text>}
    </g>
  );

  const renderRJ45Port = (x:number, y:number, portId: string, label?:string) => {
    const innerFill = getPortInnerFill(portId, "fill-slate-800");
    const portState = portConnectionStates?.[portId];
    const isPoeActiveOnLink = portState?.isPoeActive;

    const boltPathD = `
      M ${rj45Width * 0.35} ${rj45Height * 0.2} 
      L ${rj45Width * 0.2} ${rj45Height * 0.55} 
      L ${rj45Width * 0.45} ${rj45Height * 0.55} 
      L ${rj45Width * 0.3} ${rj45Height * 0.8}
      L ${rj45Width * 0.65} ${rj45Height * 0.45}
      L ${rj45Width * 0.5} ${rj45Height * 0.45}
      Z`;
    const boltTransform = `translate(${x}, ${y}) scale(0.7) translate(${(rj45Width * 0.25) / detailScale}, ${(rj45Height * 0.2) / detailScale})`;
    
    return (
      <g id={portId}>
        <rect x={x} y={y} width={rj45Width} height={rj45Height} rx="1" className={`${portFill} ${portStroke}`} strokeWidth="0.5" />
        <rect x={x+0.5*detailScale} y={y+0.5*detailScale} width={rj45Width-1*detailScale} height={rj45Height-1*detailScale} rx="0.5" className={innerFill} />
        {isPoeActiveOnLink && (
           <path 
            d={boltPathD}
            className={lightningColor} 
            transform={boltTransform}
          />
        )}
        {isPreview && label && <text x={x+rj45Width/2} y={y - 1.5*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{label}</text>}
      </g>
    );
  };

  const renderSfpPort = (x:number, y:number, portId: string, label?: string, isFiberDefault?: boolean) => {
    const defaultInner = isFiberDefault ? "fill-green-700" : "fill-slate-700";
    const innerFill = getPortInnerFill(portId, defaultInner);
    return (
      <g id={portId}>
        <rect x={x} y={y} width={sfpWidth} height={sfpHeight} rx="1" className={`${portFill} ${portStroke}`} strokeWidth="0.5" />
        <rect x={x+0.5*detailScale} y={y+0.5*detailScale} width={sfpWidth-1*detailScale} height={sfpHeight-1*detailScale} rx="0.5" className={innerFill} />
        {isPreview && label && <text x={x+sfpWidth/2} y={y - 1.5*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{label}</text>}
         {isFiberDefault && <circle cx={x+sfpWidth/2} cy={y+sfpHeight/2} r={1*detailScale} className="fill-green-300/70" />}
      </g>
    );
  };
  
  // Calculate absolute coordinates for each port
  const accessRj45X = accessPortsBaseX;
  const accessRj45Y = accessPortBlockY;

  const uplinkSfpX = accessPortsBaseX;
  const uplinkSfpY = accessPortBlockY + rj45Height + 5*detailScale;

  const networkSfp1X = networkPortsBaseX;
  const networkSfp1Y = networkPortY;

  const networkSfp2X = networkPortsBaseX + sfpWidth + 3*detailScale;
  const networkSfp2Y = networkPortY;


  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={chassisFill} />
      
      {/* PSU Section - Assign IDs here */}
      {[0, 1].map(i => {
        const portId = i === 0 ? 'pwr1-adva' : 'pwr2-adva';
        const portStatus = portConnectionStates?.[portId];
        let psuOutlineFill = "fill-black";
        if (portStatus?.status === 'pending-target-compatible') psuOutlineFill = "fill-orange-500";
        else if (portStatus?.status === 'pending-source') psuOutlineFill = "fill-yellow-400";
        else if (portStatus?.status === 'connected') psuOutlineFill = "fill-green-600";

        return (
          <g key={`psu-${i}`} id={portId} transform={`translate(${psuStartX + i * (psuWidth + psuSpacing)}, ${psuY})`}>
            <rect width={psuWidth} height={psuHeight} rx="1" className={psuOutlineFill} />
            <rect x={psuWidth*0.2} y={psuHeight*0.25} width={psuWidth*0.6} height={psuHeight*0.15} className={chassisFill} />
            <rect x={psuWidth*0.2} y={psuHeight*0.6} width={psuWidth*0.6} height={psuHeight*0.15} className={chassisFill} />
            <rect x={psuWidth*0.425} y={psuHeight*0.425} width={psuWidth*0.15} height={psuHeight*0.15} className={chassisFill} />
            {isPreview && <text x={psuWidth/2} y={-2*detailScale} fontSize={2.5*detailScale} textAnchor="middle" className={textFill}>PSU {i+1}</text>}
          </g>
        );
      })}
      {isPreview && <text x={psuStartX + psuWidth + psuSpacing/2} y={psuY + psuHeight + 4*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>100-240V AC</text>}
      
      {/* Management & LED Section */}
      <g transform={`translate(${mgmtStartX}, 0)`}>
        <g transform={`translate(0, ${ledBlockY})`}>
            {renderLed(0, 0, "fill-green-500", "PSU1")}
            {renderLed(0, ledRadius * 3, "fill-green-500", "PSU2")}
            {renderLed(0, ledRadius * 6, "fill-green-500", "FAN")}
        </g>
        <g transform={`translate(${ledRadius * 8}, ${ledBlockY})`}>
            {renderLed(0, 0, "fill-red-500", "Crit")}
            {renderLed(0, ledRadius * 3, "fill-yellow-500", "Maj")}
            {renderLed(0, ledRadius * 6, "fill-amber-500", "Min")}
        </g>
        <rect x="0" y={serialPortY} width={serialPortWidth} height={serialPortHeight} rx="1" className="fill-gray-500" />
        {isPreview && <text x={serialPortWidth/2} y={serialPortY - 2*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>Serial</text>}
      </g>

      {/* Device Info Section */}
      <g transform={`translate(${deviceInfoX}, ${mainBodyY + mainBodyHeight * 0.15})`}>
        <text x="0" y={5*detailScale} fontSize={4*detailScale} fontWeight="bold" className={textFill}>FBT-ORNT-11-B</text>
        <rect x="0" y={10*detailScale} width={deviceInfoWidth * 0.45} height={6*detailScale} stroke={textFill} strokeWidth="0.5" fill="none" />
        <text x={2*detailScale} y={14*detailScale} fontSize={3*detailScale} className={textFill}>Circuit No:</text>
        <text x={deviceInfoWidth * 0.5} y={17*detailScale} fontSize={10*detailScale} fontWeight="bold" className="fill-blue-600">21cn</text>
        <rect x="0" y={20*detailScale} width={deviceInfoWidth * 0.45} height={6*detailScale} stroke={textFill} strokeWidth="0.5" fill="none" />
        <text x={2*detailScale} y={24*detailScale} fontSize={3*detailScale} className={textFill}>SNEIQ:</text>
        <circle cx={deviceInfoWidth * 0.38} cy={23*detailScale} r={1.5*detailScale} className={textFill}/>
        <rect x={deviceInfoWidth * 0.38 + 0.5*detailScale} y={23*detailScale} width={2*detailScale} height={0.5*detailScale} className={textFill} transform={`rotate(45 ${deviceInfoWidth * 0.38 + 0.5*detailScale} ${23*detailScale})`}/>
        <circle cx={deviceInfoWidth * 0.2} cy={32*detailScale} r={3*detailScale} fill="none" stroke={textFill} strokeWidth="0.5"/>
        <text x={deviceInfoWidth * 0.2} y={32.5*detailScale} fontSize={3*detailScale} textAnchor="middle" className={textFill}>BT</text>
      </g>
      
      {/* Access Ports - Rendered directly, not in a transformed group */}
      {isPreview && <text x={accessPortsBaseX + sfpWidth/2} y={mainBodyY + mainBodyHeight*0.25} fontSize={3*detailScale} textAnchor="middle" className={textFill}>Access</text>}
      {renderRJ45Port(accessRj45X, accessRj45Y, 'access-rj45', "RJ45")}
      {renderSfpPort(uplinkSfpX, uplinkSfpY, 'uplink-sfp', "SFP", true)}
      <polygon points={`${uplinkSfpX + sfpWidth+2*detailScale},${uplinkSfpY + sfpHeight/2-2*detailScale} ${uplinkSfpX + sfpWidth+5*detailScale},${uplinkSfpY + sfpHeight/2} ${uplinkSfpX + sfpWidth+2*detailScale},${uplinkSfpY + sfpHeight/2+2*detailScale}`} className="fill-yellow-400"/>
      
      {/* Network Ports - Rendered directly */}
      {isPreview && <text x={networkPortsBaseX + sfpWidth} y={mainBodyY + mainBodyHeight*0.25} fontSize={3*detailScale} textAnchor="middle" className={textFill}>Network</text>}
      {renderSfpPort(networkSfp1X, networkSfp1Y, 'network-sfp1', "SFP 1", true)}
      {renderSfpPort(networkSfp2X, networkSfp2Y, 'network-sfp2', "SFP 2", true)}

      {/* Model Info Section */}
      <g transform={`translate(${networkPortsBaseX + sfpWidth * 2 + 5 * detailScale + 15 * detailScale}, ${mainBodyY + mainBodyHeight * 0.2})`}>
        <text x="0" y={5*detailScale} fontSize={5*detailScale} fontWeight="bold" className={textFill}>FSP150CP</text>
        <text x="0" y={12*detailScale} fontSize={2*detailScale} className={textFill}>FSP150CP/GE110/SFP-AC</text>
        <text x="0" y={mainBodyHeight * 0.65} fontSize={5*detailScale} fontWeight="bold" className="fill-red-600">ADVA</text>
      </g>

      {!isPreview && (
        <text x={mainBodyX + 10} y={h - 6} fontSize="7" className="fill-slate-700 font-medium">ISP NTE (FSP150CP)</text>
      )}
    </svg>
  );
};
export default FibreNte1UIcon;
