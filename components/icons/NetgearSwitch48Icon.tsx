import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';
const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;
const BASE_RJ45_PORT_WIDTH = 10;
const BASE_RJ45_PORT_HEIGHT = 7;
const BASE_RJ45_PORT_SPACING_X = 1.5;
const BASE_RJ45_PORT_SPACING_Y = 1.5;
const BASE_RJ45_BLOCK_PADDING = 1;
const BASE_SFP_PORT_WIDTH = 10;
const BASE_SFP_PORT_HEIGHT = 8;
const BASE_SFP_PORT_SPACING_X = 2;
const BASE_SFP_PORT_SPACING_Y = 2;

const NetgearSwitch48Icon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  isPoEConfigActive?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, isPoEConfigActive, portConnectionStates, definitionId, colorTheme, ...restProps } = props;
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const chassisFill = "fill-blue-800"; // Darker blue chassis
  const earFill = "fill-blue-700"; // Slightly lighter blue ears
  const portOuterFill = "fill-blue-900"; // Darkest blue for port housing
  const portStroke = "stroke-blue-700";
  const defaultInnerPortFill = "fill-slate-800"; // Standard dark inner port

  const textFill = "fill-white";
  const logoFill = "fill-white";
  const ledOffFill = "fill-blue-400"; // Keep LEDs as they contrast well
  const lightningColor = "fill-yellow-400";

  const RJ45_PORT_WIDTH = BASE_RJ45_PORT_WIDTH * detailScale;
  const RJ45_PORT_HEIGHT = BASE_RJ45_PORT_HEIGHT * detailScale;
  const RJ45_PORT_SPACING_X_INTERNAL = BASE_RJ45_PORT_SPACING_X * detailScale;
  const RJ45_PORT_SPACING_Y_INTERNAL = BASE_RJ45_PORT_SPACING_Y * detailScale;
  const RJ45_BLOCK_PADDING = BASE_RJ45_BLOCK_PADDING * detailScale;

  const SFP_PORT_WIDTH = BASE_SFP_PORT_WIDTH * detailScale;
  const SFP_PORT_HEIGHT = BASE_SFP_PORT_HEIGHT * detailScale;
  const SFP_PORT_SPACING_X_INTERNAL = BASE_SFP_PORT_SPACING_X * detailScale;
  const SFP_PORT_SPACING_Y_INTERNAL = BASE_SFP_PORT_SPACING_Y * detailScale;

  const RJ45_PORTS_PER_BLOCK_ROW = 4;
  const RJ45_NUM_PORT_ROWS_IN_BLOCK = 2;
  const RJ45_NUM_PORT_BLOCKS = 6;
  const SFP_COLS = 2;
  const SFP_ROWS = 2;

  const rj45BlockWidth = (RJ45_PORTS_PER_BLOCK_ROW * RJ45_PORT_WIDTH) + ((RJ45_PORTS_PER_BLOCK_ROW - 1) * RJ45_PORT_SPACING_X_INTERNAL) + 2 * RJ45_BLOCK_PADDING;
  const rj45BlockHeight = (RJ45_NUM_PORT_ROWS_IN_BLOCK * RJ45_PORT_HEIGHT) + ((RJ45_NUM_PORT_ROWS_IN_BLOCK - 1) * RJ45_PORT_SPACING_Y_INTERNAL) + 2 * RJ45_BLOCK_PADDING;
  const RJ45_INTER_BLOCK_SPACING_X = 2 * detailScale; 

  const sfpAreaWidth = (SFP_COLS * SFP_PORT_WIDTH) + ((SFP_COLS - 1) * SFP_PORT_SPACING_X_INTERNAL);
  const sfpAreaHeight = (SFP_ROWS * SFP_PORT_HEIGHT) + ((SFP_ROWS - 1) * SFP_PORT_SPACING_Y_INTERNAL);
  const SFP_RJ45_MARGIN = 6 * detailScale;

  const sfpAreaStartX = mainBodyX + mainBodyWidth - (5 * detailScale) - sfpAreaWidth;
  const totalRj45AreaWidth = (RJ45_NUM_PORT_BLOCKS * rj45BlockWidth) + ((RJ45_NUM_PORT_BLOCKS - 1) * RJ45_INTER_BLOCK_SPACING_X);
  const rj45AreaStartX = sfpAreaStartX - SFP_RJ45_MARGIN - totalRj45AreaWidth;
  
  const portsCenterY = mainBodyY + mainBodyHeight / 2;
  const rj45BlockYOffset = portsCenterY - rj45BlockHeight / 2;
  const sfpAreaYOffset = portsCenterY - sfpAreaHeight / 2;

  const brandingAreaX = mainBodyX + 10 * detailScale;
  const brandingAreaY = mainBodyY + 10 * detailScale;
  const ledRadius = 1.5 * detailScale;
  const ledSpacing = 4 * detailScale;

  const renderRJ45Port = (px: number, py: number, portId: string, portNumText?: string) => {
    const portState = portConnectionStates?.[portId];
    const status = portState?.status;
    const isPoeActiveOnLink = portState?.isPoeActive;
    let innerFill = defaultInnerPortFill;

    if (status === 'connected') innerFill = "fill-green-500";
    else if (status === 'pending-source') innerFill = "fill-yellow-400";
    else if (status === 'pending-target-compatible') innerFill = "fill-orange-400";

    const boltPathD = `M ${RJ45_PORT_WIDTH*0.35} ${RJ45_PORT_HEIGHT*0.2} L ${RJ45_PORT_WIDTH*0.2} ${RJ45_PORT_HEIGHT*0.55} L ${RJ45_PORT_WIDTH*0.45} ${RJ45_PORT_HEIGHT*0.55} L ${RJ45_PORT_WIDTH*0.3} ${RJ45_PORT_HEIGHT*0.8} L ${RJ45_PORT_WIDTH*0.65} ${RJ45_PORT_HEIGHT*0.45} L ${RJ45_PORT_WIDTH*0.5} ${RJ45_PORT_HEIGHT*0.45} Z`;
    const boltTransform = `translate(${px}, ${py}) scale(0.6) translate(${(RJ45_PORT_WIDTH * 0.3) / detailScale}, ${(RJ45_PORT_HEIGHT * 0.25) / detailScale})`;
    
    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={RJ45_PORT_WIDTH} height={RJ45_PORT_HEIGHT} rx="1" className={`${portOuterFill} ${portStroke}`} strokeWidth="0.5" />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={RJ45_PORT_WIDTH - 1*detailScale} height={RJ45_PORT_HEIGHT - 1*detailScale} rx="0.5" className={innerFill} />
        {isPoeActiveOnLink && (<path d={boltPathD} className={lightningColor} transform={boltTransform}/>)}
        {isPreview && portNumText && (<text x={px + RJ45_PORT_WIDTH/2} y={py - 1.5*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{portNumText}</text>)}
      </g>
    );
  };

  const renderSfpPort = (px: number, py: number, portId: string, portNumText?: string) => {
    const portState = portConnectionStates?.[portId];
    const status = portState?.status;
    let innerFill = defaultInnerPortFill;

    if (status === 'connected') innerFill = "fill-green-500";
    else if (status === 'pending-source') innerFill = "fill-yellow-400";
    else if (status === 'pending-target-compatible') innerFill = "fill-orange-400";

    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={SFP_PORT_WIDTH} height={SFP_PORT_HEIGHT} rx="1" className={`${portOuterFill} ${portStroke}`} strokeWidth="0.5" />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={SFP_PORT_WIDTH - 1*detailScale} height={SFP_PORT_HEIGHT - 1*detailScale} rx="0.5" className={innerFill} />
        {isPreview && portNumText && (<text x={px + SFP_PORT_WIDTH/2} y={py + SFP_PORT_HEIGHT + 3*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{portNumText}</text>)}
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className={earFill} />
       {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className={earFill} />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-blue-800" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-blue-800" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={chassisFill} />
      
      <text x={brandingAreaX} y={brandingAreaY + 10 * detailScale} fontSize={10 * detailScale} fontWeight="bold" className={logoFill}>NETGEAR</text>
      <g transform={`translate(${brandingAreaX + 5 * detailScale}, ${brandingAreaY + 20 * detailScale})`}>
        <circle cx={0} cy={0} r={ledRadius} className={isPoEConfigActive ? "fill-green-300" : "fill-sky-300"} /><text x={ledRadius*2} y={ledRadius*0.8} fontSize={2.5*detailScale} className={textFill}>PWR</text>
        <circle cx={0} cy={ledSpacing} r={ledRadius} className={ledOffFill} /><text x={ledRadius*2} y={ledSpacing + ledRadius*0.8} fontSize={2.5*detailScale} className={textFill}>LINK</text>
      </g>

      {[...Array(RJ45_NUM_PORT_BLOCKS)].map((_, blockIdx) => {
        const currentBlockX = rj45AreaStartX + blockIdx * (rj45BlockWidth + RJ45_INTER_BLOCK_SPACING_X);
        return [...Array(RJ45_NUM_PORT_ROWS_IN_BLOCK)].map((_, rowIdx) => {
          const portY = rj45BlockYOffset + RJ45_BLOCK_PADDING + rowIdx * (RJ45_PORT_HEIGHT + RJ45_PORT_SPACING_Y_INTERNAL);
          return [...Array(RJ45_PORTS_PER_BLOCK_ROW)].map((_, portInRowIdx) => {
            const portX = currentBlockX + RJ45_BLOCK_PADDING + portInRowIdx * (RJ45_PORT_WIDTH + RJ45_PORT_SPACING_X_INTERNAL);
             let portNumberBase;
             if (rowIdx === 1) {
                portNumberBase = (blockIdx * RJ45_PORTS_PER_BLOCK_ROW) + portInRowIdx + 1 + (RJ45_NUM_PORT_BLOCKS * RJ45_PORTS_PER_BLOCK_ROW);
             } else {
                portNumberBase = (blockIdx * RJ45_PORTS_PER_BLOCK_ROW) + portInRowIdx + 1;
             }
            const portId = `eth${portNumberBase}`;
            return renderRJ45Port(portX, portY, portId, `${portNumberBase}`);
          });
        });
      })}

      {[...Array(SFP_ROWS)].map((_, rowIndex) =>
        [...Array(SFP_COLS)].map((_, colIndex) => {
          const sfpX = sfpAreaStartX + colIndex * (SFP_PORT_WIDTH + SFP_PORT_SPACING_X_INTERNAL);
          const sfpY = sfpAreaYOffset + rowIndex * (SFP_PORT_HEIGHT + SFP_PORT_SPACING_Y_INTERNAL);
          const sfpNumber = rowIndex * SFP_COLS + colIndex + 1 + 48;
          const portId = `sfp${sfpNumber}`;
          return renderSfpPort(sfpX, sfpY, portId, `${sfpNumber}`);
        })
      )}
      {!isPreview && (<text x={brandingAreaX} y={h - 5} fontSize="6" className={textFill}>48P Switch {isPoEConfigActive ? "PoE" : ""}</text>)}
    </svg>
  );
};
export default NetgearSwitch48Icon;