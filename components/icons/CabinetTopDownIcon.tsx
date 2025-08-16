
import React from 'react';
import { CabinetMountingType, CabinetSizeU } from '../../types';

interface CabinetTopDownIconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  sizeU: CabinetSizeU;
  mountingType: CabinetMountingType;
  isPreview?: boolean;
}

const CabinetTopDownIcon: React.FC<CabinetTopDownIconProps> = ({
  name,
  sizeU,
  mountingType,
  isPreview,
  ...props
}) => {
  const w = 80; // Corresponds to 800mm depth
  const h = 60; // Corresponds to 600mm width
  const detailScale = isPreview ? 1.2 : 1;

  const cabinetFill = "fill-slate-600 dark:fill-slate-700";
  const cabinetStroke = "stroke-slate-500 dark:stroke-slate-600";
  const textFill = "fill-slate-200 dark:fill-slate-100";
  const ventFill = "fill-slate-500 dark:fill-slate-600";
  const ventOpacity = "opacity-70";

  return (
    <svg viewBox={`0 0 ${w} ${h}`} shapeRendering="geometricPrecision" {...props}>
      <rect 
        x="0" 
        y="0" 
        width={w} 
        height={h} 
        rx={3 * detailScale} 
        className={`${cabinetFill} ${cabinetStroke}`} 
        strokeWidth="1" 
      />
      
      {/* Vents */}
      {[...Array(4)].map((_, i) => (
        <rect
          key={`vent-row-${i}`}
          x={w * 0.15}
          y={h * 0.15 + i * (h * 0.18)}
          width={w * 0.7}
          height={h * 0.05}
          rx={1 * detailScale}
          className={`${ventFill} ${ventOpacity}`}
        />
      ))}
      
      {/* Text Info */}
      <text 
        x={w / 2} 
        y={h / 2 - 4 * detailScale} 
        textAnchor="middle" 
        fontSize={6 * detailScale} 
        fontWeight="bold"
        className={textFill}
      >
        {name}
      </text>
      <text 
        x={w / 2} 
        y={h / 2 + 5 * detailScale} 
        textAnchor="middle" 
        fontSize={4.5 * detailScale}
        className={`${textFill} opacity-80`}
      >
        {sizeU}U - {mountingType.charAt(0).toUpperCase() + mountingType.slice(1)}
      </text>
    </svg>
  );
};

export default CabinetTopDownIcon;
