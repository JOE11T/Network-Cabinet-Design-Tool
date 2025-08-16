
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const MikrotikCRS328Icon: React.FC<React.SVGProps<SVGSVGElement> & {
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

  const chassisFill = "fill-slate-100"; 
  const earFill = "fill-slate-400";
  const earDetailFill = "fill-slate-600";
  const textFillDark = "fill-slate-700";
  const textFillLight = "fill-slate-500";
  const logoTextFill = "fill-slate-600";
  const portOuterFill = "fill-slate-300";
  const portInnerDefaultFill = "fill-slate-800";
  const portStroke = "stroke-slate-400";
  const accentLineFill = "fill-amber-400"; 
  const ledFillActive = "fill-green-500";
  const ledFillInactive = "fill-slate-400";
  const lightningColor = "fill-yellow-400";


  // Port dimensions
  const RJ45_PORT_WIDTH = 9 * detailScale;
  const RJ45_PORT_HEIGHT = 6.5 * detailScale;
  const RJ45_PORT_SPACING_X = 1.5 * detailScale;
  const RJ45_PORT_SPACING_Y = 1.5 * detailScale;
  const RJ45_BLOCK_PADDING = 1 * detailScale;
  const SFP_PORT_WIDTH = 9 * detailScale;
  const SFP_PORT_HEIGHT = 7.5 * detailScale;
  const SFP_PORT_SPACING_X = 1.5 * detailScale;

  // Layout constants
  const RJ45_PORTS_PER_ROW_IN_BLOCK = 4;
  const RJ45_NUM_ROWS_IN_BLOCK = 2;
  const NUM_RJ45_BLOCKS = 3;
  const SFP_COLS = 2;
  const SFP_ROWS = 2;
  const RJ45_INTER_BLOCK_SPACING_X = 4 * detailScale;
  const SFP_GROUP_MARGIN_LEFT = 6 * detailScale;
  const CONSOLE_AREA_MARGIN_LEFT = 6 * detailScale;
  const BRANDING_AREA_MARGIN_LEFT = 10 * detailScale;

  const rj45BlockWidth = (RJ45_PORTS_PER_ROW_IN_BLOCK * RJ45_PORT_WIDTH) + ((RJ45_PORTS_PER_ROW_IN_BLOCK - 1) * RJ45_PORT_SPACING_X) + 2 * RJ45_BLOCK_PADDING;
  const rj45BlockHeight = (RJ45_NUM_ROWS_IN_BLOCK * RJ45_PORT_HEIGHT) + ((RJ45_NUM_ROWS_IN_BLOCK - 1) * RJ45_PORT_SPACING_Y) + 2 * RJ45_BLOCK_PADDING;
  const accentLineHeight = 1.5 * detailScale;

  const totalRj45AreaWidth = (NUM_RJ45_BLOCKS * rj45BlockWidth) + ((NUM_RJ45_BLOCKS - 1) * RJ45_INTER_BLOCK_SPACING_X);
  const rj45AreaStartX = mainBodyX + 10 * detailScale;

  const sfpAreaWidth = (SFP_COLS * SFP_PORT_WIDTH) + ((SFP_COLS - 1) * SFP_PORT_SPACING_X);
  const sfpAreaHeight = (SFP_ROWS * SFP_PORT_HEIGHT) + ((SFP_ROWS -1) * SFP_PORT_SPACING_X); // Assuming square SFP layout needs square overall area
  const sfpAreaStartX = rj45AreaStartX + totalRj45AreaWidth + SFP_GROUP_MARGIN_LEFT;
  
  const consolePortWidth = RJ45_PORT_WIDTH;
  const consolePortHeight = RJ45_PORT_HEIGHT;
  const consoleAreaStartX = sfpAreaStartX + sfpAreaWidth + CONSOLE_AREA_MARGIN_LEFT;
  
  const ledRadius = 1.5 * detailScale;
  const statusLedY = mainBodyY + mainBodyHeight * 0.35;
  const resetRadius = 1.5 * detailScale;

  const brandingTextSize = 4.5 * detailScale;
  const modelTextSize = 3.0 * detailScale;
  const logoTextSize = 3.5 * detailScale;
  const brandingAreaStartX = consoleAreaStartX + consolePortWidth + BRANDING_AREA_MARGIN_LEFT;


  const renderRJ45Port = (px: number, py: number, portId: string, portNumText?: string) => {
    const portState = portConnectionStates?.[portId];
    const status = portState?.status;
    const isPoeActiveOnLink = portState?.isPoeActive;
    let innerFill = portInnerDefaultFill;

    if (status === 'connected') innerFill = "fill-green-600";
    else if (status === 'pending-source') innerFill = "fill-yellow-500";
    else if (status === 'pending-target-compatible') innerFill = "fill-orange-500";

    const boltPathD = `M ${RJ45_PORT_WIDTH*0.35} ${RJ45_PORT_HEIGHT*0.2} L ${RJ45_PORT_WIDTH*0.2} ${RJ45_PORT_HEIGHT*0.55} L ${RJ45_PORT_WIDTH*0.45} ${RJ45_PORT_HEIGHT*0.55} L ${RJ45_PORT_WIDTH*0.3} ${RJ45_PORT_HEIGHT*0.8} L ${RJ45_PORT_WIDTH*0.65} ${RJ45_PORT_HEIGHT*0.45} L ${RJ45_PORT_WIDTH*0.5} ${RJ45_PORT_HEIGHT*0.45} Z`;
    const boltTransform = `translate(${px}, ${py}) scale(0.55) translate(${(RJ45_PORT_WIDTH * 0.4) / detailScale}, ${(RJ45_PORT_HEIGHT * 0.35) / detailScale})`;
    
    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={RJ45_PORT_WIDTH} height={RJ45_PORT_HEIGHT} rx="0.5" className={`${portOuterFill} ${portStroke}`} strokeWidth="0.25" />
        <rect x={px + 0.25*detailScale} y={py + 0.25*detailScale} width={RJ45_PORT_WIDTH - 0.5*detailScale} height={RJ45_PORT_HEIGHT - 0.5*detailScale} rx="0.25" className={innerFill} />
        {isPoeActiveOnLink && isPoEConfigActive && (<path d={boltPathD} className={lightningColor} transform={boltTransform}/>)}
        {isPreview && portNumText && (<text x={px + RJ45_PORT_WIDTH/2} y={py - 1*detailScale} fontSize={1.8*detailScale} textAnchor="middle" className={textFillDark}>{portNumText}</text>)}
      </g>
    );
  };

  const renderSfpPort = (px: number, py: number, portId: string, portNumText?: string) => {
    const portState = portConnectionStates?.[portId];
    const status = portState?.status;
    let innerFill = portInnerDefaultFill;

    if (status === 'connected') innerFill = "fill-green-600";
    else if (status === 'pending-source') innerFill = "fill-yellow-500";
    else if (status === 'pending-target-compatible') innerFill = "fill-orange-500";
    
    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={SFP_PORT_WIDTH} height={SFP_PORT_HEIGHT} rx="0.5" className={`${portOuterFill} ${portStroke}`} strokeWidth="0.25" />
        <rect x={px + 0.25*detailScale} y={py + 0.25*detailScale} width={SFP_PORT_WIDTH - 0.5*detailScale} height={SFP_PORT_HEIGHT - 0.5*detailScale} rx="0.25" className={innerFill} />
        {isPreview && portNumText && (<text x={px + SFP_PORT_WIDTH/2} y={py - 1*detailScale} fontSize={1.8*detailScale} textAnchor="middle" className={textFillDark}>{portNumText}</text>)}
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className={earFill} />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className={earFill} />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className={earDetailFill} />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className={earDetailFill} />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={chassisFill} />
      
      {/* RJ45 Ports */}
      {[...Array(NUM_RJ45_BLOCKS)].map((_, blockIdx) => {
        const blockX = rj45AreaStartX + blockIdx * (rj45BlockWidth + RJ45_INTER_BLOCK_SPACING_X);
        const blockAccentY = mainBodyY + (mainBodyHeight - rj45BlockHeight - accentLineHeight - RJ45_PORT_SPACING_Y) / 2;
        const portBlockYOffset = blockAccentY + accentLineHeight + RJ45_PORT_SPACING_Y;

        return (
          <g key={`rj45-block-${blockIdx}`}>
            <rect x={blockX} y={blockAccentY} width={rj45BlockWidth} height={accentLineHeight} className={accentLineFill} />
            {[...Array(RJ45_NUM_ROWS_IN_BLOCK)].map((_, rowIdx) => {
              const portY = portBlockYOffset + RJ45_BLOCK_PADDING + rowIdx * (RJ45_PORT_HEIGHT + RJ45_PORT_SPACING_Y);
              return [...Array(RJ45_PORTS_PER_ROW_IN_BLOCK)].map((_, portInRowIdx) => {
                const portX = blockX + RJ45_BLOCK_PADDING + portInRowIdx * (RJ45_PORT_WIDTH + RJ45_PORT_SPACING_X);
                const portNumber = (blockIdx * RJ45_PORTS_PER_ROW_IN_BLOCK * RJ45_NUM_ROWS_IN_BLOCK) + 
                                   (rowIdx * RJ45_PORTS_PER_ROW_IN_BLOCK) + portInRowIdx + 1;
                const portId = `eth${portNumber}`;
                return renderRJ45Port(portX, portY, portId, `${portNumber}`);
              });
            })}
          </g>
        );
      })}

      {/* SFP+ Ports */}
      {[...Array(SFP_ROWS)].map((_, rowIndex) =>
        [...Array(SFP_COLS)].map((_, colIndex) => {
          const sfpX = sfpAreaStartX + colIndex * (SFP_PORT_WIDTH + SFP_PORT_SPACING_X);
          const sfpY = mainBodyY + (mainBodyHeight - sfpAreaHeight)/2 + rowIndex * (SFP_PORT_HEIGHT + SFP_PORT_SPACING_X); // Use SFP_PORT_SPACING_X for Y too if square
          const sfpNumber = 25 + rowIndex * SFP_COLS + colIndex;
          const portId = `sfpPlus${sfpNumber}`;
          return renderSfpPort(sfpX, sfpY, portId, `S${sfpNumber - 24}`);
        })
      )}

      {/* Console & Status Area */}
      <g transform={`translate(${consoleAreaStartX}, ${mainBodyY + (mainBodyHeight - consolePortHeight - ledRadius*2 - 2*detailScale)/2})`}>
        {renderRJ45Port(0, 0, "console", "Console")}
        <circle cx={consolePortWidth / 2 - ledRadius*1.5} y={consolePortHeight + 3*detailScale + ledRadius} r={ledRadius} className={ledFillActive} />
        <text x={consolePortWidth / 2 - ledRadius*1.5} y={consolePortHeight + 3*detailScale + ledRadius*3.5} fontSize={1.5*detailScale} textAnchor="middle" className={textFillLight}>USR</text>
        <circle cx={consolePortWidth / 2 + ledRadius*1.5} y={consolePortHeight + 3*detailScale + ledRadius} r={ledRadius} className={ledFillActive} />
        <text x={consolePortWidth / 2 + ledRadius*1.5} y={consolePortHeight + 3*detailScale + ledRadius*3.5} fontSize={1.5*detailScale} textAnchor="middle" className={textFillLight}>MODE</text>
        <circle cx={consolePortWidth + resetRadius + 3*detailScale} cy={consolePortHeight/2} r={resetRadius} className={portOuterFill} />
      </g>
      
      {/* Branding Text */}
      <text x={brandingAreaStartX} y={mainBodyY + mainBodyHeight * 0.35} fontSize={brandingTextSize} className={textFillDark}>Cloud Router Switch</text>
      <text x={brandingAreaStartX} y={mainBodyY + mainBodyHeight * 0.35 + modelTextSize + 1*detailScale} fontSize={modelTextSize} className={textFillLight}>CRS328-24P-4S+RM</text>
      <text x={mainBodyX + mainBodyWidth - 10*detailScale} y={mainBodyY + mainBodyHeight - 5*detailScale} fontSize={logoTextSize} textAnchor="end" fontWeight="bold" className={logoTextFill}>MikroTik</text>

      {!isPreview && (<text x={rj45AreaStartX} y={h - 5} fontSize="6" className={textFillLight}>CRS328 24P PoE 4S+</text>)}
    </svg>
  );
};

export default MikrotikCRS328Icon;
