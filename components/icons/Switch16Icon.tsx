

import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;
const BASE_LCD_LEFT_MARGIN = 10;
const BASE_LCD_SIZE = 35;
const BASE_RJ45_PORT_WIDTH = 12; 
const BASE_RJ45_PORT_HEIGHT = 8;  
const BASE_RJ45_PORT_SPACING_X = 2; 
const BASE_RJ45_PORT_SPACING_Y = 1.5; 
const BASE_RJ45_BLOCK_PADDING = 1;   
const BASE_RJ45_INTER_BLOCK_SPACING_X = 4; 
const BASE_SFP_RJ45_MARGIN = 8;
const BASE_SFP_RIGHT_MARGIN = 10;
const BASE_SFP_PORT_WIDTH = 10;
const BASE_SFP_PORT_HEIGHT = 8;
const BASE_SFP_PORT_SPACING_Y = 2; 
const BASE_RESET_SFP_MARGIN = 6;
const BASE_RESET_RADIUS = 2;

const Switch16Icon: React.FC<React.SVGProps<SVGSVGElement> & { 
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

  const lcdSize = BASE_LCD_SIZE * detailScale;
  const lcdX = mainBodyX + BASE_LCD_LEFT_MARGIN; 
  const lcdY = (h - lcdSize) / 2;
  const lcdCenterX = lcdX + lcdSize / 2;
  const lcdCenterY = lcdY + lcdSize / 2;
  const lcdMainDotRadius = 5 * detailScale;
  const lcdSmallDotRadius = 1.8 * detailScale;
  const poeIndicatorColor = isPoEConfigActive ? "fill-green-500" : "fill-sky-500";
  const poeOffColor = "fill-slate-600";
  const lightningColor = "fill-yellow-400";

  const PORTS_PER_BLOCK_ROW = 4;
  const NUM_PORT_ROWS_IN_BLOCK = 2;
  const NUM_PORT_BLOCKS = 2; 

  const RJ45_PORT_WIDTH = BASE_RJ45_PORT_WIDTH * detailScale;
  const RJ45_PORT_HEIGHT = BASE_RJ45_PORT_HEIGHT * detailScale;
  const RJ45_PORT_SPACING_X_INTERNAL = BASE_RJ45_PORT_SPACING_X * detailScale; 
  const RJ45_PORT_SPACING_Y = BASE_RJ45_PORT_SPACING_Y * detailScale;
  const RJ45_BLOCK_PADDING = BASE_RJ45_BLOCK_PADDING * detailScale;
  const RJ45_INTER_BLOCK_SPACING = BASE_RJ45_INTER_BLOCK_SPACING_X * detailScale;

  const rj45BlockWidth = (PORTS_PER_BLOCK_ROW * RJ45_PORT_WIDTH) + ((PORTS_PER_BLOCK_ROW - 1) * RJ45_PORT_SPACING_X_INTERNAL) + 2 * RJ45_BLOCK_PADDING;
  const rj45BlockHeight = (NUM_PORT_ROWS_IN_BLOCK * RJ45_PORT_HEIGHT) + ((NUM_PORT_ROWS_IN_BLOCK - 1) * RJ45_PORT_SPACING_Y) + 2 * RJ45_BLOCK_PADDING;
  
  const SFP_PORT_WIDTH = BASE_SFP_PORT_WIDTH * detailScale;
  const SFP_PORT_HEIGHT = BASE_SFP_PORT_HEIGHT * detailScale;
  const SFP_PORT_SPACING_Y_INTERNAL = BASE_SFP_PORT_SPACING_Y * detailScale; 
  const sfpRows = 2;
  const sfpAreaWidth = SFP_PORT_WIDTH; 
  const sfpAreaHeight = (sfpRows * SFP_PORT_HEIGHT) + ((sfpRows -1) * SFP_PORT_SPACING_Y_INTERNAL);
  
  const structuralSfpAreaStartX = mainBodyX + mainBodyWidth - BASE_SFP_RIGHT_MARGIN - BASE_SFP_PORT_WIDTH;
  const sfpAreaVisualCenterY = h / 2;
  const sfpAreaVisualStartY = sfpAreaVisualCenterY - sfpAreaHeight / 2;
  const structuralRj45GroupEndX = structuralSfpAreaStartX - BASE_SFP_RJ45_MARGIN;
  const totalWidthOfRj45PortBlocks = NUM_PORT_BLOCKS * rj45BlockWidth;
  const totalWidthOfRj45InterBlockSpaces = (NUM_PORT_BLOCKS > 1 ? (NUM_PORT_BLOCKS - 1) * RJ45_INTER_BLOCK_SPACING : 0);
  const rj45GroupTotalWidth = totalWidthOfRj45PortBlocks + totalWidthOfRj45InterBlockSpaces;
  const rj45GroupVisualStartX = structuralRj45GroupEndX - rj45GroupTotalWidth;

  const resetRadius = BASE_RESET_RADIUS * detailScale;
  const sfpAreaVisualEndX = structuralSfpAreaStartX + sfpAreaWidth; 
  const resetX = sfpAreaVisualEndX + (BASE_RESET_SFP_MARGIN * detailScale) + resetRadius;
  const resetY = h / 2;
  
  const renderRJ45Port = (px: number, py: number, portId: string, portNumText?: string) => {
    const portState = portConnectionStates?.[portId];
    const status = portState?.status;
    const isPoeActiveOnLink = portState?.isPoeActive;
    let innerFill = "fill-slate-800";

    if (status === 'connected') innerFill = "fill-green-600";
    else if (status === 'pending-source') innerFill = "fill-yellow-500";
    else if (status === 'pending-target-compatible') innerFill = "fill-orange-500";
    
    // Path definition relative to (0,0) of the port
    const boltPathD = `
      M ${RJ45_PORT_WIDTH * 0.35} ${RJ45_PORT_HEIGHT * 0.2} 
      L ${RJ45_PORT_WIDTH * 0.2} ${RJ45_PORT_HEIGHT * 0.55} 
      L ${RJ45_PORT_WIDTH * 0.45} ${RJ45_PORT_HEIGHT * 0.55} 
      L ${RJ45_PORT_WIDTH * 0.3} ${RJ45_PORT_HEIGHT * 0.8}
      L ${RJ45_PORT_WIDTH * 0.65} ${RJ45_PORT_HEIGHT * 0.45}
      L ${RJ45_PORT_WIDTH * 0.5} ${RJ45_PORT_HEIGHT * 0.45}
      Z`;
    // Transform to move to (px,py), then apply original scale and fine-tuning translate
    const boltTransform = `translate(${px}, ${py}) scale(0.7) translate(${(RJ45_PORT_WIDTH * 0.25) / detailScale}, ${(RJ45_PORT_HEIGHT * 0.2) / detailScale})`;
    
    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={RJ45_PORT_WIDTH} height={RJ45_PORT_HEIGHT} rx="1" className="fill-slate-700 stroke-slate-500" strokeWidth="0.5" />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={RJ45_PORT_WIDTH - 1*detailScale} height={RJ45_PORT_HEIGHT - 1*detailScale} rx="0.5" className={innerFill} />
        {isPoeActiveOnLink && (
           <path 
            d={boltPathD}
            className={lightningColor} 
            transform={boltTransform}
          />
        )}
        {isPreview && portNumText && (
          <text x={px + RJ45_PORT_WIDTH/2} y={py - 1.5*detailScale} fontSize={2.5*detailScale} textAnchor="middle" className="fill-slate-300 select-none">{portNumText}</text>
        )}
      </g>
    );
  };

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
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className="fill-slate-300" />
      <g>
        <rect x={lcdX} y={lcdY} width={lcdSize} height={lcdSize} rx={2 * detailScale} className="fill-slate-800" />
        <circle cx={lcdCenterX} cy={lcdCenterY} r={lcdMainDotRadius} className={poeIndicatorColor}>
          {isPreview && <animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite" />}
        </circle>
        <circle cx={lcdCenterX} cy={lcdCenterY} r={lcdMainDotRadius * 0.6} className={isPoEConfigActive ? "fill-green-300": "fill-sky-300"} />
        <circle cx={lcdCenterX - lcdSize * 0.25} cy={lcdCenterY - lcdSize * 0.25} r={lcdSmallDotRadius} className={isPoEConfigActive ? "fill-green-600" : "fill-sky-600"} />
        <circle cx={lcdCenterX + lcdSize * 0.25} cy={lcdCenterY - lcdSize * 0.25} r={lcdSmallDotRadius} className={poeOffColor} />
        <circle cx={lcdCenterX - lcdSize * 0.25} cy={lcdCenterY + lcdSize * 0.25} r={lcdSmallDotRadius} className={poeOffColor} />
        <circle cx={lcdCenterX + lcdSize * 0.25} cy={lcdCenterY + lcdSize * 0.25} r={lcdSmallDotRadius} className={isPoEConfigActive ? "fill-green-600" : "fill-sky-600"} />
        {isPreview && <text x={lcdCenterX} y={lcdY + lcdSize + 6*detailScale} fontSize={3.5*detailScale} textAnchor="middle" className="fill-slate-700 font-semibold">USW 16</text>}
      </g>
      {[...Array(NUM_PORT_BLOCKS)].map((_, blockIdx) => {
        const blockX = rj45GroupVisualStartX + blockIdx * (rj45BlockWidth + RJ45_INTER_BLOCK_SPACING);
        const portBlockYOffset = mainBodyY + (mainBodyHeight - rj45BlockHeight) / 2;
        return [...Array(NUM_PORT_ROWS_IN_BLOCK)].map((_, rowIdx) => {
          const portYPos = portBlockYOffset + RJ45_BLOCK_PADDING + (rowIdx * (RJ45_PORT_HEIGHT + RJ45_PORT_SPACING_Y));
          return [...Array(PORTS_PER_BLOCK_ROW)].map((_, portInBlockIdx) => {
            const portX = blockX + RJ45_BLOCK_PADDING + (portInBlockIdx * (RJ45_PORT_WIDTH + RJ45_PORT_SPACING_X_INTERNAL));
            let portNumberBase;
            if (rowIdx === 0) { portNumberBase = (blockIdx * PORTS_PER_BLOCK_ROW) + portInBlockIdx + 1;
            } else { portNumberBase = (blockIdx * PORTS_PER_BLOCK_ROW) + portInBlockIdx + 1 + (NUM_PORT_BLOCKS * PORTS_PER_BLOCK_ROW); }
            const portId = `eth${portNumberBase}`; 
            return renderRJ45Port(portX, portYPos, portId, `${portNumberBase}`);
          });
        });
      })}
      <g>
        {[...Array(sfpRows)].map((_, rowIndex) => {
            const sfpX = structuralSfpAreaStartX; 
            const sfpY = sfpAreaVisualStartY + rowIndex * (SFP_PORT_HEIGHT + SFP_PORT_SPACING_Y_INTERNAL);
            const sfpNumber = rowIndex + 1 + 16; 
            const portId = `sfp${sfpNumber}`;
            const portState = portConnectionStates?.[portId];
            const status = portState?.status;
            let innerFill = "fill-slate-700";
            if (status === 'connected') innerFill = "fill-green-600";
            else if (status === 'pending-source') innerFill = "fill-yellow-500";
            else if (status === 'pending-target-compatible') innerFill = "fill-orange-500";
            return (
              <g key={portId} id={portId}>
                <rect x={sfpX} y={sfpY} width={SFP_PORT_WIDTH} height={SFP_PORT_HEIGHT} rx="1" className="fill-slate-600 stroke-slate-500" strokeWidth="0.5" />
                <rect x={sfpX + 0.5*detailScale} y={sfpY + 0.5*detailScale} width={SFP_PORT_WIDTH - 1*detailScale} height={SFP_PORT_HEIGHT - 1*detailScale} rx="0.5" className={innerFill} />
                <line x1={sfpX + 2*detailScale} y1={sfpY + SFP_PORT_HEIGHT/2} x2={sfpX + SFP_PORT_WIDTH - 2*detailScale} y2={sfpY + SFP_PORT_HEIGHT/2} className="stroke-slate-500" strokeWidth={0.5*detailScale}/>
                {isPreview && <text x={sfpX + SFP_PORT_WIDTH/2} y={sfpY + SFP_PORT_HEIGHT + 4*detailScale} fontSize={2.5*detailScale} textAnchor="middle" className="fill-slate-700">{sfpNumber}</text>}
              </g>
            );
        })}
      </g>
      {resetX + resetRadius < mainBodyX + mainBodyWidth - (2*detailScale) && (
        <g>
          <circle cx={resetX} cy={resetY} r={resetRadius} className="fill-slate-500" />
          {isPreview && <text x={resetX} y={resetY - resetRadius - 1*detailScale} fontSize={2.5*detailScale} textAnchor="middle" className="fill-slate-600">RST</text>}
        </g>
      )}
      {!isPreview && (
        <text x={lcdX} y={h - 5} fontSize="6" className="fill-slate-600 font-medium">16P Switch {isPoEConfigActive ? "PoE" : ""}</text>
      )}
    </svg>
  );
};
export default Switch16Icon;
