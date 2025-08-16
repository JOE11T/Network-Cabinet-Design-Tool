
import React from 'react';
import { PortDisplayStatus, ItemColorTheme } from '../../types';

// Base dimensions 
const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500; 
const BASE_RACK_EAR_WIDTH = 30;

const BASE_RJ45_PORT_WIDTH = 12; 
const BASE_RJ45_PORT_HEIGHT = 8;  
const BASE_RJ45_PORT_SPACING_X = 2; 
const BASE_RJ45_BLOCK_PADDING = 1;    
const PORTS_PER_BLOCK_ROW_PATCH_PANEL = 4;
const NUM_PORT_BLOCKS_PATCH_PANEL = 6;

const SWITCH_BASE_LCD_LEFT_MARGIN = 10;
const SWITCH_BASE_LCD_SIZE = 35;
const SWITCH_BASE_RJ45_LCD_MARGIN = 8;
const SWITCH_BASE_SFP_RIGHT_MARGIN = 10;
const SWITCH_BASE_SFP_PORT_WIDTH = 10; 
const SWITCH_BASE_SFP_PORT_SPACING_X = 2; 
const SWITCH_SFP_COLS = 2; 
const SWITCH_BASE_SFP_RJ45_MARGIN = 8;

const PatchPanel24Icon: React.FC<React.SVGProps<SVGSVGElement> & { 
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}> = (props) => {
  const { isPreview, portConnectionStates, definitionId, colorTheme, ...restProps } = props;
  const h = BASE_U_HEIGHT; 
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1; 

  const mainBodyHeight = h * 0.95; 
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const RJ45_PORT_WIDTH = BASE_RJ45_PORT_WIDTH * detailScale; 
  const RJ45_PORT_HEIGHT = BASE_RJ45_PORT_HEIGHT * detailScale;
  const RJ45_PORT_SPACING_X_INTERNAL = BASE_RJ45_PORT_SPACING_X * detailScale; 
  const RJ45_BLOCK_PADDING = BASE_RJ45_BLOCK_PADDING * detailScale;

  const switch_base_mainBodyX = BASE_RACK_EAR_WIDTH;
  const switch_mainBodyWidth_base = BASE_RACK_WIDTH - 2 * BASE_RACK_EAR_WIDTH; 
  const switch_rj45AreaStartX_base = switch_base_mainBodyX + SWITCH_BASE_LCD_LEFT_MARGIN + SWITCH_BASE_LCD_SIZE + SWITCH_BASE_RJ45_LCD_MARGIN;
  const switch_sfpBlockWidth_base = (SWITCH_SFP_COLS * SWITCH_BASE_SFP_PORT_WIDTH) + ((SWITCH_SFP_COLS -1) * SWITCH_BASE_SFP_PORT_SPACING_X);
  const switch_sfpAreaStartX_base = switch_base_mainBodyX + switch_mainBodyWidth_base - SWITCH_BASE_SFP_RIGHT_MARGIN - switch_sfpBlockWidth_base;
  const switch_totalRJ45AreaAllowed_base = switch_sfpAreaStartX_base - switch_rj45AreaStartX_base - SWITCH_BASE_SFP_RJ45_MARGIN;
  const patch_panel_rj45BlockWidth_base = (PORTS_PER_BLOCK_ROW_PATCH_PANEL * BASE_RJ45_PORT_WIDTH) + ((PORTS_PER_BLOCK_ROW_PATCH_PANEL - 1) * BASE_RJ45_PORT_SPACING_X) + 2 * BASE_RJ45_BLOCK_PADDING;
  const switch_totalWidthOfRJ45BlocksOnly_base = NUM_PORT_BLOCKS_PATCH_PANEL * patch_panel_rj45BlockWidth_base; 
  
  let calculated_base_block_spacing_x;
  if (NUM_PORT_BLOCKS_PATCH_PANEL > 1) { 
    calculated_base_block_spacing_x = (switch_totalRJ45AreaAllowed_base - switch_totalWidthOfRJ45BlocksOnly_base) / (NUM_PORT_BLOCKS_PATCH_PANEL - 1);
  } else {
    calculated_base_block_spacing_x = 0;
  }
  if (calculated_base_block_spacing_x < 1 && NUM_PORT_BLOCKS_PATCH_PANEL > 1) calculated_base_block_spacing_x = 1; 

  const RJ45_BLOCK_SPACING_X_DYNAMIC = calculated_base_block_spacing_x * detailScale; 
  const rj45BlockWidth = (PORTS_PER_BLOCK_ROW_PATCH_PANEL * RJ45_PORT_WIDTH) + ((PORTS_PER_BLOCK_ROW_PATCH_PANEL - 1) * RJ45_PORT_SPACING_X_INTERNAL) + 2 * RJ45_BLOCK_PADDING;
  const portsStartX = switch_rj45AreaStartX_base * detailScale; 
  const portsY = mainBodyY + (mainBodyHeight - RJ45_PORT_HEIGHT) / 2;

  const isDarkTheme = colorTheme ? colorTheme === 'dark' : true; // Default to dark if colorTheme is undefined
  const panelFillClass = isDarkTheme ? 'fill-slate-700' : 'fill-slate-300';
  const portOuterFillClass = isDarkTheme ? 'fill-slate-600' : 'fill-slate-700';
  const portInnerDefaultFillClass = isDarkTheme ? 'fill-slate-500' : 'fill-slate-800';
  const textPreviewClass = isDarkTheme ? 'fill-slate-300' : 'fill-slate-700';
  const textLabelClass = isDarkTheme ? 'fill-slate-300' : 'fill-slate-700';
  const lightningColor = isDarkTheme ? "fill-yellow-300" : "fill-yellow-400";

  const renderRJ45Port = (px: number, py: number, portId: string, portNumText: string) => {
    const portState = portConnectionStates?.[portId];
    const status = portState?.status;
    const isPoeActive = portState?.isPoeActive;
    let innerFill = portInnerDefaultFillClass;

    if (status === 'connected') innerFill = "fill-green-600"; // Green for connected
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
        <rect x={px} y={py} width={RJ45_PORT_WIDTH} height={RJ45_PORT_HEIGHT} rx="1" className={`${portOuterFillClass} stroke-slate-500`} strokeWidth="0.5" />
        <rect x={px + 0.5*detailScale} y={py + 0.5*detailScale} width={RJ45_PORT_WIDTH - 1*detailScale} height={RJ45_PORT_HEIGHT - 1*detailScale} rx="0.5" className={innerFill} />
        {isPoeActive && (
          <path 
            d={boltPathD}
            className={lightningColor} 
            transform={boltTransform}
          />
        )}
        {isPreview && (
          <text x={px + RJ45_PORT_WIDTH / 2} y={py - 2 * detailScale} fontSize={3 * detailScale} textAnchor="middle" className={`${textPreviewClass} select-none`}>{portNumText}</text>
        )}
      </g>
    );
  };

  const textLabelX = mainBodyX + SWITCH_BASE_LCD_LEFT_MARGIN * detailScale; 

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
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={panelFillClass} />
      {[...Array(NUM_PORT_BLOCKS_PATCH_PANEL)].map((_, blockIdx) => {
        const blockBaseX = portsStartX + blockIdx * (rj45BlockWidth + RJ45_BLOCK_SPACING_X_DYNAMIC);
        return [...Array(PORTS_PER_BLOCK_ROW_PATCH_PANEL)].map((_, portInBlockIdx) => {
          const portX = blockBaseX + RJ45_BLOCK_PADDING + (portInBlockIdx * (RJ45_PORT_WIDTH + RJ45_PORT_SPACING_X_INTERNAL));
          const portNumber = (blockIdx * PORTS_PER_BLOCK_ROW_PATCH_PANEL) + portInBlockIdx + 1;
          const portId = `port${portNumber}`; 
          return renderRJ45Port(portX, portsY, portId, `${portNumber}`);
        });
      })}
      {!isPreview && (
         <text x={textLabelX} y={h - 6} fontSize="7" className={`${textLabelClass} font-medium`}>24-Port Patch Panel</text>
      )}
    </svg>
  );
};
export default PatchPanel24Icon;
