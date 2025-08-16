import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

// Shared port dimensions
const BASE_RJ45_PORT_WIDTH = 10; // Slightly smaller to fit more
const BASE_RJ45_PORT_HEIGHT = 7;
const BASE_RJ45_PORT_SPACING_X = 1.5;
const BASE_RJ45_PORT_SPACING_Y = 1.5;
const BASE_RJ45_BLOCK_PADDING = 1;
const BASE_SFP_PORT_WIDTH = 10;
const BASE_SFP_PORT_HEIGHT = 8;
const BASE_SFP_PORT_SPACING_X = 2;
const BASE_SFP_PORT_SPACING_Y = 2;

const TPLinkSwitch48Icon: React.FC<React.SVGProps<SVGSVGElement> & {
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

  const chassisFill = "fill-slate-800"; // TP-Link dark color
  const accentFill = "fill-slate-700";
  const textFill = "fill-slate-300";
  const logoFill = "fill-teal-400"; // TP-Link teal/blueish
  const ledOffFill = "fill-slate-600";
  const lightningColor = "fill-yellow-400";

  // --- Port dimensions ---
  const RJ45_PORT_WIDTH = BASE_RJ45_PORT_WIDTH * detailScale;
  const RJ45_PORT_HEIGHT = BASE_RJ45_PORT_HEIGHT * detailScale;
  const RJ45_PORT_SPACING_X_INTERNAL = BASE_RJ45_PORT_SPACING_X * detailScale;
  const RJ45_PORT_SPACING_Y_INTERNAL = BASE_RJ45_PORT_SPACING_Y * detailScale;
  const RJ45_BLOCK_PADDING = BASE_RJ45_BLOCK_PADDING * detailScale;

  const SFP_PORT_WIDTH = BASE_SFP_PORT_WIDTH * detailScale;
  const SFP_PORT_HEIGHT = BASE_SFP_PORT_HEIGHT * detailScale;
  const SFP_PORT_SPACING_X_INTERNAL = BASE_SFP_PORT_SPACING_X * detailScale;
  const SFP_PORT_SPACING_Y_INTERNAL = BASE_SFP_PORT_SPACING_Y * detailScale;

  // --- Layout constants for 48P Switch ---
  const RJ45_PORTS_PER_BLOCK_ROW = 4;
  const RJ45_NUM_PORT_ROWS_IN_BLOCK = 2;
  const RJ45_NUM_PORT_BLOCKS = 6; // 6 blocks * 8 ports/block = 48 ports
  const SFP_COLS = 2;
  const SFP_ROWS = 2; // 2x2 SFP block for 4 SFPs

  const rj45BlockWidth = (RJ45_PORTS_PER_BLOCK_ROW * RJ45_PORT_WIDTH) + ((RJ45_PORTS_PER_BLOCK_ROW - 1) * RJ45_PORT_SPACING_X_INTERNAL) + 2 * RJ45_BLOCK_PADDING;
  const rj45BlockHeight = (RJ45_NUM_PORT_ROWS_IN_BLOCK * RJ45_PORT_HEIGHT) + ((RJ45_NUM_PORT_ROWS_IN_BLOCK - 1) * RJ45_PORT_SPACING_Y_INTERNAL) + 2 * RJ45_BLOCK_PADDING;
  const RJ45_INTER_BLOCK_SPACING_X = 3 * detailScale;

  const sfpAreaWidth = (SFP_COLS * SFP_PORT_WIDTH) + ((SFP_COLS - 1) * SFP_PORT_SPACING_X_INTERNAL);
  const sfpAreaHeight = (SFP_ROWS * SFP_PORT_HEIGHT) + ((SFP_ROWS - 1) * SFP_PORT_SPACING_Y_INTERNAL);
  const SFP_RJ45_MARGIN = 8 * detailScale;

  // Right-align port area
  const sfpAreaStartX = mainBodyX + mainBodyWidth - (10 * detailScale) - sfpAreaWidth;
  const totalRj45AreaWidth = (RJ45_NUM_PORT_BLOCKS * rj45BlockWidth) + ((RJ45_NUM_PORT_BLOCKS - 1) * RJ45_INTER_BLOCK_SPACING_X);
  const rj45AreaStartX = sfpAreaStartX - SFP_RJ45_MARGIN - totalRj45AreaWidth;
  
  const portsCenterY = mainBodyY + mainBodyHeight / 2;
  const rj45BlockYOffset = portsCenterY - rj45BlockHeight / 2;
  const sfpAreaYOffset = portsCenterY - sfpAreaHeight / 2;

  // Left area for branding & LEDs
  const brandingAreaX = mainBodyX + 15 * detailScale;
  const brandingAreaY = mainBodyY + 15 * detailScale;
  const ledRadius = 2 * detailScale;
  const ledSpacing = 5 * detailScale;

  const renderRJ45Port = (px: number, py: number, portId: string, portNumText?: string) => {
    const portState = portConnectionStates?.[portId];
    const status = portState?.status;
    const isPoeActiveOnLink = portState?.isPoeActive;
    let innerFill = "fill-slate-600"; // Default dark inner for RJ45

    if (status === 'connected') innerFill = "fill-green-500";
    else if (status === 'pending-source') innerFill = "fill-yellow-400";
    else if (status === 'pending-target-compatible') innerFill = "fill-orange-400";

    const boltPathD = `M ${RJ45_PORT_WIDTH*0.35} ${RJ45_PORT_HEIGHT*0.2} L ${RJ45_PORT_WIDTH*0.2} ${RJ45_PORT_HEIGHT*0.55} L ${RJ45_PORT_WIDTH*0.45} ${RJ45_PORT_HEIGHT*0.55} L ${RJ45_PORT_WIDTH*0.3} ${RJ45_PORT_HEIGHT*0.8} L ${RJ45_PORT_WIDTH*0.65} ${RJ45_PORT_HEIGHT*0.45} L ${RJ45_PORT_WIDTH*0.5} ${RJ45_PORT_HEIGHT*0.45} Z`;
    const boltTransform = `translate(${px}, ${py}) scale(0.6) translate(${(RJ45_PORT_WIDTH * 0.3) / detailScale}, ${(RJ45_PORT_HEIGHT * 0.25) / detailScale})`;

    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={RJ45_PORT_WIDTH} height={RJ45_PORT_HEIGHT} rx="1" className="fill-slate-700 stroke-slate-500" strokeWidth="0.5" />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={RJ45_PORT_WIDTH - 1*detailScale} height={RJ45_PORT_HEIGHT - 1*detailScale} rx="0.5" className={innerFill} />
        {isPoeActiveOnLink && (<path d={boltPathD} className={lightningColor} transform={boltTransform}/>)}
        {isPreview && portNumText && (<text x={px + RJ45_PORT_WIDTH/2} y={py - 1.5*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{portNumText}</text>)}
      </g>
    );
  };

  const renderSfpPort = (px: number, py: number, portId: string, portNumText?: string) => {
    const portState = portConnectionStates?.[portId];
    const status = portState?.status;
    let innerFill = "fill-slate-700"; // Default dark inner for SFP

    if (status === 'connected') innerFill = "fill-green-500";
    else if (status === 'pending-source') innerFill = "fill-yellow-400";
    else if (status === 'pending-target-compatible') innerFill = "fill-orange-400";

    return (
      <g key={portId} id={portId}>
        <rect x={px} y={py} width={SFP_PORT_WIDTH} height={SFP_PORT_HEIGHT} rx="1" className="fill-slate-600 stroke-slate-500" strokeWidth="0.5" />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={SFP_PORT_WIDTH - 1*detailScale} height={SFP_PORT_HEIGHT - 1*detailScale} rx="0.5" className={innerFill} />
        {isPreview && portNumText && (<text x={px + SFP_PORT_WIDTH/2} y={py + SFP_PORT_HEIGHT + 3*detailScale} fontSize={2*detailScale} textAnchor="middle" className={textFill}>{portNumText}</text>)}
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-500" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-500" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-700" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-700" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={chassisFill} />
      
      {/* Branding & LEDs Area (Left) */}
      <text x={brandingAreaX} y={brandingAreaY + 8 * detailScale} fontSize={10 * detailScale} fontWeight="bold" className={logoFill}>TP-Link</text>
      <g transform={`translate(${brandingAreaX}, ${brandingAreaY + 15 * detailScale})`}>
        <circle cx={0} cy={0} r={ledRadius} className={isPoEConfigActive ? "fill-green-400" : "fill-sky-400"} />
        <text x={ledRadius + 2} y={ledRadius*0.75} fontSize={2.5 * detailScale} className={textFill}>PWR</text>
        <circle cx={0} cy={ledSpacing} r={ledRadius} className={ledOffFill} />
        <text x={ledRadius + 2} y={ledSpacing + ledRadius*0.75} fontSize={2.5 * detailScale} className={textFill}>SYS</text>
      </g>

      {/* RJ45 Ports */}
      {[...Array(RJ45_NUM_PORT_BLOCKS)].map((_, blockIdx) => {
        const blockX = rj45AreaStartX + blockIdx * (rj45BlockWidth + RJ45_INTER_BLOCK_SPACING_X);
        return [...Array(RJ45_NUM_PORT_ROWS_IN_BLOCK)].map((_, rowIdx) => {
          const portY = rj45BlockYOffset + RJ45_BLOCK_PADDING + rowIdx * (RJ45_PORT_HEIGHT + RJ45_PORT_SPACING_Y_INTERNAL);
          return [...Array(RJ45_PORTS_PER_BLOCK_ROW)].map((_, portInRowIdx) => {
            const portX = blockX + RJ45_BLOCK_PADDING + portInRowIdx * (RJ45_PORT_WIDTH + RJ45_PORT_SPACING_X_INTERNAL);
            // Calculate port number: (block * ports_per_block_in_row * num_rows) + (row * ports_per_block_in_row) + port_in_row + 1
            // Simplified: Each block has 8 ports (2 rows of 4).
            let portNumberBase = (blockIdx * RJ45_PORTS_PER_BLOCK_ROW * RJ45_NUM_PORT_ROWS_IN_BLOCK) + (rowIdx * RJ45_PORTS_PER_BLOCK_ROW) + portInRowIdx + 1;
             if (rowIdx === 1) { // For 2xN blocks, bottom row starts after top row count for that block
                portNumberBase = (blockIdx * RJ45_PORTS_PER_BLOCK_ROW * RJ45_NUM_PORT_ROWS_IN_BLOCK / RJ45_NUM_PORT_ROWS_IN_BLOCK) + (RJ45_PORTS_PER_BLOCK_ROW * RJ45_NUM_PORT_BLOCKS) + (blockIdx * RJ45_PORTS_PER_BLOCK_ROW) + portInRowIdx +1;
             } else {
                portNumberBase = (blockIdx * RJ45_PORTS_PER_BLOCK_ROW) + portInRowIdx + 1;
             }
             // Corrected logic for 48 ports (24 per row effectively)
             if (rowIdx === 1) { // bottom row
                portNumberBase = (blockIdx * RJ45_PORTS_PER_BLOCK_ROW) + portInRowIdx + 1 + (RJ45_NUM_PORT_BLOCKS * RJ45_PORTS_PER_BLOCK_ROW);
             } else { // top row
                portNumberBase = (blockIdx * RJ45_PORTS_PER_BLOCK_ROW) + portInRowIdx + 1;
             }

            const portId = `eth${portNumberBase}`;
            return renderRJ45Port(portX, portY, portId, `${portNumberBase}`);
          });
        });
      })}

      {/* SFP Ports */}
      {[...Array(SFP_ROWS)].map((_, rowIndex) =>
        [...Array(SFP_COLS)].map((_, colIndex) => {
          const sfpX = sfpAreaStartX + colIndex * (SFP_PORT_WIDTH + SFP_PORT_SPACING_X_INTERNAL);
          const sfpY = sfpAreaYOffset + rowIndex * (SFP_PORT_HEIGHT + SFP_PORT_SPACING_Y_INTERNAL);
          const sfpNumber = rowIndex * SFP_COLS + colIndex + 1 + 48; // Start SFP numbering after RJ45s
          const portId = `sfp${sfpNumber}`;
          return renderSfpPort(sfpX, sfpY, portId, `${sfpNumber}`);
        })
      )}
      {!isPreview && (<text x={brandingAreaX} y={h - 5} fontSize="6" className={textFill}>48P Switch {isPoEConfigActive ? "PoE" : ""}</text>)}
    </svg>
  );
};
export default TPLinkSwitch48Icon;
