
import React from 'react';
import { ItemColorTheme, PortDisplayStatus } from '../../types';

const BASE_U_HEIGHT = 44;
const BASE_RACK_WIDTH = 500;
const BASE_RACK_EAR_WIDTH = 30;

const BrushPanel1UIcon: React.FC<React.SVGProps<SVGSVGElement> & {
  isPreview?: boolean;
  portConnectionStates?: { [portId: string]: PortDisplayStatus };
  definitionId?: string;
  colorTheme?: ItemColorTheme; // This prop will be used for global theme consistency on ears
  isPoEConfigActive?: boolean;
}> = (props) => {
  const { isPreview, definitionId, portConnectionStates, colorTheme, ...restProps } = props;
  const h = BASE_U_HEIGHT;
  const w = BASE_RACK_WIDTH;
  const detailScale = isPreview ? 1.1 : 1;

  const mainBodyHeight = h * 0.95;
  const mainBodyY = (h - mainBodyHeight) / 2;
  const mainBodyX = BASE_RACK_EAR_WIDTH;
  const mainBodyWidth = w - 2 * BASE_RACK_EAR_WIDTH;

  const totalBrushAreaWidth = mainBodyWidth * 0.8; 
  const sectionWidth = totalBrushAreaWidth / 3;
  const sectionSpacing = mainBodyWidth * 0.015; 
  const brushOpeningHeight = mainBodyHeight * 0.5;
  
  const totalContentWidth = (sectionWidth * 3) + (sectionSpacing * 2);
  const brushAreaStartX = mainBodyX + (mainBodyWidth - totalContentWidth) / 2;
  const brushOpeningY = mainBodyY + (mainBodyHeight - brushOpeningHeight) / 2;

  const numBristlesPerVisualUnit = 10; // Bristles per a small unit of width
  const bristleWidthUnit = sectionWidth / numBristlesPerVisualUnit;
  const bristleActualWidth = 0.7 * detailScale;


  // Brush panel itself is always dark, ears respect global theme
  const panelFillClass = 'fill-slate-700'; // Dark panel
  const brushFillClass = 'fill-slate-600'; // Darker bristles
  const brushFrameClass = "fill-slate-800"; // Very dark frame for brush opening
  const labelTextClass = colorTheme === 'dark' ? 'fill-slate-300' : 'fill-slate-700'; // Label respects theme
  const previewTextClass = colorTheme === 'dark' ? 'fill-slate-400' : 'fill-slate-500'; // Preview text respects theme
  
  const portIds = ['pass-through-left', 'pass-through-center', 'pass-through-right'];

  const getSectionStatus = (portId: string) => portConnectionStates?.[portId]?.status;

  // Seeded random for consistent bristle appearance per instance (if needed, not implemented here for simplicity)
  const generateBristles = (sectionBaseX: number, sectionIdx: number) => {
    const bristles = [];
    for (let i = 0; i < numBristlesPerVisualUnit * 2; i++) { // Increased density
      const randomXOffset = (Math.random() - 0.5) * bristleWidthUnit * 0.5;
      const randomHeightFactor = 0.9 + Math.random() * 0.2; // 90% to 110% of opening height
      const randomOpacity = 0.6 + Math.random() * 0.4;
      const rotation = (Math.random() - 0.5) * 5; // Slight rotation +/- 2.5 degrees

      const bristleX = sectionBaseX + (i * bristleWidthUnit * 0.5) + randomXOffset - (bristleActualWidth / 2); // Center the bristle
      
      // Ensure bristle stays within section bounds mostly
      if (bristleX < sectionBaseX - bristleActualWidth || bristleX > sectionBaseX + sectionWidth) continue;


      bristles.push(
        <rect
          key={`bristle-${sectionIdx}-${i}`}
          x={bristleX}
          y={brushOpeningY}
          width={bristleActualWidth}
          height={brushOpeningHeight * randomHeightFactor}
          className={brushFillClass}
          opacity={randomOpacity}
          transform={`rotate(${rotation} ${bristleX + bristleActualWidth/2} ${brushOpeningY + (brushOpeningHeight * randomHeightFactor)/2})`}
        />
      );
    }
    return bristles;
  };


  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="currentColor" data-definition-id={definitionId} shapeRendering="geometricPrecision" {...restProps}>
      <rect width={w} height={h} rx="2" ry="2" className="fill-slate-400" /> {/* Ears still match global theme for consistency with other items */}
      {[0, w - BASE_RACK_EAR_WIDTH].map(earX => (
        <g key={`ear-${earX}`}>
          <rect x={earX} y="0" width={BASE_RACK_EAR_WIDTH} height={h} className="fill-slate-400" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.25} r={3 * detailScale} className="fill-slate-600" />
          <circle cx={earX + BASE_RACK_EAR_WIDTH / 2} cy={h * 0.75} r={3 * detailScale} className="fill-slate-600" />
        </g>
      ))}
      <rect x={mainBodyX} y={mainBodyY} width={mainBodyWidth} height={mainBodyHeight} rx="1" className={panelFillClass} />
      
      {portIds.map((portId, index) => {
        const sectionX = brushAreaStartX + index * (sectionWidth + sectionSpacing);
        const status = getSectionStatus(portId);
        let sectionHighlightStyle: React.CSSProperties = {};
        
        if (status === 'pending-source' || status === 'pending-target-compatible') {
           sectionHighlightStyle = { fill: 'rgba(250, 204, 21, 0.3)', stroke: 'rgba(234, 179, 8, 0.7)', strokeWidth: 0.5 * detailScale };
        }

        return (
          <g key={portId} id={portId}>
            {/* Frame for the brush opening section */}
            <rect 
              x={sectionX - 1*detailScale} 
              y={brushOpeningY - 1*detailScale} 
              width={sectionWidth + 2*detailScale} 
              height={brushOpeningHeight + 2*detailScale} 
              rx="1" 
              className={brushFrameClass}
              style={sectionHighlightStyle} // Apply highlight to frame
            />
            {/* Clip path to contain bristles within the section's opening */}
            <defs>
              <clipPath id={`brushClipPath-${definitionId}-${index}`}>
                <rect 
                  x={sectionX} 
                  y={brushOpeningY} 
                  width={sectionWidth} 
                  height={brushOpeningHeight} 
                />
              </clipPath>
            </defs>
            {/* Bristles drawn within the clip path */}
            <g clipPath={`url(#brushClipPath-${definitionId}-${index})`}>
              {generateBristles(sectionX, index)}
            </g>
          </g>
        );
      })}

      {isPreview && (
         <text x={w/2} y={h/2} fontSize={8*detailScale} textAnchor="middle" dominantBaseline="middle" className={`${previewTextClass} opacity-80 select-none`} style={{pointerEvents: 'none'}}>1U Brush Panel</text>
      )}
      {!isPreview && (
         <text x={BASE_RACK_EAR_WIDTH + 10} y={h - 6} fontSize="7" className={`${labelTextClass} font-medium`}>Brush Panel 1U</text>
      )}
    </svg>
  );
};
export default BrushPanel1UIcon;
