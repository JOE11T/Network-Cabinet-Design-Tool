
import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

interface RackShelfProps extends React.SVGProps<SVGSVGElement> {
  isPreview?: boolean;
  sizeU: 1 | 2 | 3;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme;
  isPoEConfigActive?: boolean;
}

// Using the corrected RackShelfIcon logic from RackShelf1UIcon.tsx
const RackShelfIcon: React.FC<RackShelfProps> = ({
  isPreview,
  sizeU,
  definitionId,
  colorTheme,
  isPoEConfigActive, 
  portConnectionStates, 
  ...props
}) => {
  const h_unit = BASE_U_HEIGHT;
  const h = h_unit * sizeU;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95; 
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const shelfPlatformVisualDepth = 120 * detailScale; 
  const shelfPlatformThickness = 4 * detailScale;
  
  const one_u_panel_height_equivalent = h_unit * 0.95;
  const one_u_panel_top_inset_equivalent = (h_unit * (1 - 0.95)) / 2;
  const platform_visual_offset_within_one_u = one_u_panel_height_equivalent * 0.4;
  const shelfPlatformY = mainBodyY + one_u_panel_top_inset_equivalent + platform_visual_offset_within_one_u;


  const shelfPlatformWidth = mainBodyWidth;
  const shelfPlatformX = mainBodyX;

  const numPlacementAreas = 2;
  const placementAreaSpacing = 8 * detailScale;
  const totalPlacementAreaContentWidth = shelfPlatformWidth * 0.85 - ((numPlacementAreas - 1) * placementAreaSpacing);
  const placementAreaWidth = totalPlacementAreaContentWidth / numPlacementAreas;
  
  const placementAreaRectY = shelfPlatformY + shelfPlatformThickness * 0.2; 
  const placementAreaRectHeight = shelfPlatformThickness * 0.6; // Corrected calculation
  const placementAreaStartX = shelfPlatformX + (shelfPlatformWidth - ((placementAreaWidth * numPlacementAreas) + (placementAreaSpacing * (numPlacementAreas -1)))) / 2;

  const isDarkTheme = colorTheme === 'dark';
  const panelFillClass = isDarkTheme ? 'fill-slate-700' : 'fill-slate-300';
  const shelfPlatformFillClass = isDarkTheme ? 'fill-slate-500' : 'fill-slate-400';
  const placementAreaFillClass = isDarkTheme ? 'fill-slate-600' : 'fill-slate-200';
  const placementAreaStrokeClass = isDarkTheme ? 'stroke-slate-500' : 'stroke-slate-400';
  const labelTextClass = isDarkTheme ? 'fill-slate-300' : 'fill-slate-700';
  const previewTextClass = isDarkTheme ? 'fill-slate-400' : 'fill-slate-500';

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
        x={shelfPlatformX} 
        y={shelfPlatformY} 
        width={shelfPlatformWidth} 
        height={shelfPlatformThickness * 3} 
        className={shelfPlatformFillClass}
        transform={`skewX(-20) translate(${shelfPlatformThickness * 2.5}, 0)`} 
        opacity="0.7"
      />
       <rect 
        x={shelfPlatformX} 
        y={shelfPlatformY} 
        width={shelfPlatformWidth} 
        height={shelfPlatformThickness} 
        className={shelfPlatformFillClass} 
      />
      <rect 
        x={shelfPlatformX} 
        y={shelfPlatformY + shelfPlatformThickness} 
        width={shelfPlatformWidth} 
        height={shelfPlatformThickness * 0.8} 
        className={isDarkTheme ? 'fill-slate-600' : 'fill-slate-500'} 
      />
      {[...Array(numPlacementAreas)].map((_, i) => (
        <rect
          key={`placement-area-${i}`}
          data-slot={i === 0 ? 'slot1' : 'slot2'}
          x={placementAreaStartX + i * (placementAreaWidth + placementAreaSpacing)}
          y={placementAreaRectY}
          width={placementAreaWidth}
          height={placementAreaRectHeight}
          rx="1"
          ry="1"
          className={`${placementAreaFillClass} ${placementAreaStrokeClass}`}
          strokeWidth="0.3"
          strokeDasharray="1.5 1.5"
          opacity="0.6"
        />
      ))}
      {isPreview && (
         <text x={w/2} y={mainBodyY + mainBodyHeight / (sizeU > 1 ? 1.5 : 2.5) } fontSize={Math.max(6,10*detailScale/sizeU)} textAnchor="middle" dominantBaseline="middle" className={`${previewTextClass} opacity-80 select-none`}>{sizeU}U Shelf</text>
      )}
      {!isPreview && (
         <text x={BASE_RACK_EAR_WIDTH + 10} y={h - 6} fontSize="7" className={`${labelTextClass} font-medium`}>Rack Shelf {sizeU}U</text>
      )}
    </svg>
  );
};

const RackShelf2UIcon: React.FC<Omit<RackShelfProps, 'sizeU'>> = (props) => <RackShelfIcon {...props} sizeU={2} />;

export default RackShelf2UIcon;
