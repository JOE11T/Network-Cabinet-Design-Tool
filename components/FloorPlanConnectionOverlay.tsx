
import React, { useState, useLayoutEffect } from 'react';
import { useCabinet } from '../hooks/useCabinetStore';

const FloorPlanConnectionOverlay: React.FC = () => {
    const { connections, floorPlanItems, isCabinet2Enabled } = useCabinet();
    const [pathData, setPathData] = useState<{ d: string; labelX: number; labelY: number } | null>(null);

    useLayoutEffect(() => {
        if (!isCabinet2Enabled) {
            setPathData(null);
            return;
        }

        const hasInterCabinetUplink = connections.some(c => 
            c.isUplink && 
            ((c.source.cabinetIdentifier === 'cabinet1' && c.target.cabinetIdentifier === 'cabinet2') || 
             (c.source.cabinetIdentifier === 'cabinet2' && c.target.cabinetIdentifier === 'cabinet1'))
        );

        if (!hasInterCabinetUplink) {
            setPathData(null);
            return;
        }

        const cabinet1Item = floorPlanItems.find(item => item.sourceCabinetId === 'cabinet1');
        const cabinet2Item = floorPlanItems.find(item => item.sourceCabinetId === 'cabinet2');

        if (!cabinet1Item || !cabinet2Item) {
            setPathData(null);
            return;
        }

        const cabWidth = 80;
        const cabHeight = 60;

        const sx = (cabinet1Item.xPositionPx || 0) + cabWidth / 2;
        const sy = (cabinet1Item.yPositionPx || 0) + cabHeight / 2;
        const tx = (cabinet2Item.xPositionPx || 0) + cabWidth / 2;
        const ty = (cabinet2Item.yPositionPx || 0) + cabHeight / 2;

        const midX = (sx + tx) / 2;
        const midY = (sy + ty) / 2;
        
        setPathData({
            d: `M ${sx} ${sy} L ${tx} ${ty}`,
            labelX: midX,
            labelY: midY,
        });

    }, [connections, floorPlanItems, isCabinet2Enabled]);

    if (!pathData) {
        return null;
    }

    return (
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 90 }}>
            <path
                d={pathData.d}
                stroke="rgba(234, 179, 8, 0.8)" // amber-500
                strokeWidth="3"
                strokeDasharray="8 4"
                fill="none"
            />
             <text
                x={pathData.labelX}
                y={pathData.labelY}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="white"
                fontSize="7"
                fontWeight="bold"
                paintOrder="stroke"
                stroke="rgba(0,0,0,0.7)"
                strokeWidth="2px"
                strokeLinecap="butt"
                strokeLinejoin="miter"
             >
                UPLINK
            </text>
        </svg>
    );
};

export default FloorPlanConnectionOverlay;
