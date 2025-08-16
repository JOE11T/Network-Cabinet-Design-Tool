
import React from 'react';
import { ItemColorTheme } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

interface RackShelfRearProps extends React.SVGProps<SVGSVGElement> {
  isPreview?: boolean;
  sizeU: 1 | 2 | 3;
  definitionId?: string;
  colorTheme?: ItemColorTheme;
}

// Re-using the RackShelfRearIcon structure from 1U, just need to export with sizeU=2
const RackShelfRearIcon: React.FC<RackShelfRearProps> = ({
  isPreview,
  sizeU,
  definitionId,
  colorTheme,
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

  const isDarkTheme = colorTheme === 'dark';
  const panelFillClass = isDarkTheme ? 'fill-slate-600' : 'fill-slate-400'; 
  const previewTextClass = isDarkTheme ? 'fill-slate-300' : 'fill-slate-700';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...props}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" />
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`rear-ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={panelFillClass} />
      {isPreview && (
        <text x={w/2} y={h/2} fontSize={Math.max(6,10*detailScale/sizeU)} textAnchor="middle" dominantBaseline="middle" className={`${previewTextClass} opacity-70 select-none`}>
          {sizeU}U Shelf (Rear)
        </text>
      )}
    </svg>
  );
};

const RackShelf2UIcon_Rear: React.FC<Omit<RackShelfRearProps, 'sizeU'>> = (props) => <RackShelfRearIcon {...props} sizeU={2} />;

export default RackShelf2UIcon_Rear;
