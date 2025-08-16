
import React, { useRef, useLayoutEffect, useState, useCallback, useEffect } from 'react';
import { useCabinet } from '../hooks/useCabinetStore';
import { Connection, PlacedHardwareItem, HardwareItemDefinition, Port, CabinetOrFloor, CableType, ConnectionPoint, PortPositionInfo, CabinetActionType, PortType, ExternalItems } from '../types';
import { RACK_UNIT_HEIGHT_PX, RACK_WIDTH_PX } from '../constants';

interface CablePathData {
  id: string;
  d: string;
  stroke: string;
  strokeWidth: number;
  strokeDasharray: string;
  label?: string;
  labelX?: number;
  labelY?: number;
  labelRectX?: number;
  labelRectY?: number;
  labelRectWidth?: number;
  labelRectHeight?: number;
  labelTextColor?: string;
  isHighlighted?: boolean;
  visuallyHidden: boolean; // Made mandatory, defaults to false
}

// Simple hash function for deterministic "randomness"
const simpleHash = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

export const getCableColorByType = (cableType: CableType, isUplink: boolean, customColor?: string): string => {
  if (customColor) return customColor; // Prioritize custom color
  switch (cableType) {
    case 'RJ45':
      return isUplink ? '#8b5cf6' : '#3b82f6'; // Purple for uplink, Blue for client/LAN
    case 'DAC':
      return '#ef4444'; // Red
    case 'Fiber': 
      return '#f59e0b'; // Amber/Yellow
    case 'OpticalPatch':
      return '#34d399'; // Emerald/Green
    case 'USB':
      return '#6366f1'; // Indigo
    case 'RJ11Patch':
      return '#94a3b8'; // Slate
    case 'GenericPower': 
      return '#4b5563'; // Dark Slate (for power)
    default:
      return 'gray'; 
  }
};


const getTextColorForCable = (cableColor: string, theme: 'light' | 'dark'): string => {
    // Simple heuristic: if the cable color is dark, use light text, and vice-versa.
    // This might need refinement for mid-range colors.
    // Convert hex to RGB and calculate luminance if more accuracy is needed.
    const hex = cableColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    if (luminance > 0.5) { // Lighter cable color
        return theme === 'dark' ? 'rgba(30, 41, 59, 0.95)' : 'rgba(15, 23, 42, 0.95)'; // Dark text
    } else { // Darker cable color
        return theme === 'dark' ? 'rgba(226, 232, 240, 0.95)' : 'rgba(255, 255, 255, 0.95)'; // Light text
    }
};

interface ConnectionOverlayProps {
  zoomLevel: number;
  isCapturingForPdf?: boolean;
}

const DEFAULT_BOW_BASE_PX = 40;
const CABLE_TIE_BOW_BASE_PX = 20; 
const BOW_VARIATION_MODULUS = 5;
const BOW_VARIATION_STEP_PX = 2;


const ConnectionOverlay: React.FC<ConnectionOverlayProps> = ({ zoomLevel, isCapturingForPdf = false }) => {
  const {
    connections,
    itemsCabinet1, 
    itemsCabinet2, 
    externalItems1,
    externalItems2,
    hardwareDefinitions, 
    dispatch, 
    viewMode,
    filterUplinksOnly,
    areCablesVisible,
    draggedItemInstanceId,
    isCabinet2Enabled,
    theme,
    selectedConnectionId,
    highlightedCablePathSegments,
  } = useCabinet();
  const overlayRef = useRef<SVGSVGElement>(null);
  const [cablePaths, setCablePaths] = useState<CablePathData[]>([]);
  const textMeasureRef = useRef<SVGTextElement>(null);

  const getPlacedItemStable = useCallback((instanceId: string, cabinetIdentifier: CabinetOrFloor): PlacedHardwareItem | undefined => {
    let itemsArray: PlacedHardwareItem[] = [];
    if (cabinetIdentifier === 'cabinet1') itemsArray = itemsCabinet1;
    else if (cabinetIdentifier === 'cabinet2') itemsArray = itemsCabinet2;
    else {
        const externals = cabinetIdentifier.endsWith('1') ? externalItems1 : externalItems2;
        if (cabinetIdentifier.startsWith('floor')) itemsArray = externals.floorItems;
        else if (cabinetIdentifier.startsWith('wan-box') && externals.wanAppliance) itemsArray = [externals.wanAppliance];
        else if (cabinetIdentifier.startsWith('vdsl-modem-box') && externals.vdslModemAppliance) itemsArray = [externals.vdslModemAppliance];
    }
    return itemsArray.find(i => i.instanceId === instanceId);
  }, [itemsCabinet1, itemsCabinet2, externalItems1, externalItems2]);

  const getHardwareDefStable = useCallback((defId: string): HardwareItemDefinition | undefined => {
    return hardwareDefinitions.find(def => def.id === defId);
  }, [hardwareDefinitions]);


  const getAbsPosStable = useCallback((connectionPoint: ConnectionPoint, connectionId: string ): PortPositionInfo | null => {
    if (!overlayRef.current) return null;
    // Use 'pdf-export-area' as the reference container.
    // This is the common parent for ConnectionOverlay and all connectable items.
    const referenceContainer = document.getElementById('pdf-export-area');
    if (!referenceContainer) {
        console.warn("ConnectionOverlay: pdf-export-area container not found for position calculation.");
        return null;
    }
    
    const { instanceId, portId, cabinetIdentifier } = connectionPoint;

    const placedItem = getPlacedItemStable(instanceId, cabinetIdentifier);
    if (!placedItem) return null;

    const definition = getHardwareDefStable(placedItem.definitionId);
    if (!definition) return null;

    const portDef = definition.ports.find(p => p.id === portId);
    if (!portDef) return null;
    
    const isExternalNonRackItem = cabinetIdentifier.startsWith('floor') || cabinetIdentifier.startsWith('wan-box') || cabinetIdentifier.startsWith('vdsl-modem-box');
    const isOnShelf = !!placedItem.onShelfInstanceId;

    let isPortEffectivelyVisible = false;
    if (isExternalNonRackItem || isOnShelf || portDef.type === 'PassThrough' || definition.type === 'cable-organizer' || definition.type === 'cable-management') { 
        isPortEffectivelyVisible = true;
    } else if (definition.depth === 'rear-pdu') {
        const orientation = placedItem.pduSocketOrientation || 'rear-cabinet';
        if (orientation === 'rear-cabinet') {
          isPortEffectivelyVisible = (viewMode === 'rear' && portDef.side === 'front') || 
                                     (viewMode === 'front' && portDef.side === 'rear');
        } else { 
          isPortEffectivelyVisible = (viewMode === 'front' && portDef.side === 'front') ||
                                     (viewMode === 'rear' && portDef.side === 'rear');
        }
    } else if (definition.depth === 'shallow') {
        isPortEffectivelyVisible = portDef.side === 'front';
    } else { 
        isPortEffectivelyVisible = portDef.side === viewMode;
    }

    if (!isPortEffectivelyVisible) return null; 

    let itemDiv: HTMLElement | null = null;
    if (isOnShelf) {
        // Items on shelf are rendered inside their parent RackPlacedItem, which is inside a CabinetView's visualization div.
        const parentShelfCabinetId = placedItem.onShelfInstanceId && 
                                     [...itemsCabinet1, ...itemsCabinet2].find(i => i.instanceId === placedItem.onShelfInstanceId) ?
                                     (itemsCabinet1.some(i=>i.instanceId === placedItem.onShelfInstanceId) ? 'cabinet1' : 'cabinet2')
                                     : cabinetIdentifier; // Fallback, though should be inferable

        const parentShelfVizId = parentShelfCabinetId === 'cabinet1' ? 'cabinet-visualization' : `cabinet-visualization-${parentShelfCabinetId}`;
        const parentShelfVizDiv = referenceContainer.querySelector(`#${parentShelfVizId}`);
        if (parentShelfVizDiv) {
            itemDiv = parentShelfVizDiv.querySelector(`[data-instance-id="${instanceId}"][data-item-type="item-on-shelf"]`) as HTMLElement;
        }
    } else if (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2') {
      const cabinetHtmlOverlayId = cabinetIdentifier === 'cabinet1' ? 'cabinet-visualization' : `cabinet-visualization-${cabinetIdentifier}`;
      const cabinetVisualizationDiv = referenceContainer.querySelector(`#${cabinetHtmlOverlayId}`);
      if (cabinetVisualizationDiv) itemDiv = cabinetVisualizationDiv.querySelector(`[data-instance-id="${instanceId}"]`) as HTMLElement;
    } else if (cabinetIdentifier.startsWith('floor')) {
      const cabId = cabinetIdentifier === 'floor1' ? 'cabinet1' : 'cabinet2';
      itemDiv = referenceContainer.querySelector(`[data-instance-id="${instanceId}"][data-item-type="floor-item-${cabId}"]`) as HTMLElement;
    } else if (cabinetIdentifier.startsWith('wan-box')) {
      const cabId = cabinetIdentifier === 'wan-box1' ? 'cabinet1' : 'cabinet2';
      itemDiv = referenceContainer.querySelector(`[data-instance-id="${instanceId}"][data-item-type="wan-item-${cabId}"]`) as HTMLElement;
    } else if (cabinetIdentifier.startsWith('vdsl-modem-box')) {
      const cabId = cabinetIdentifier === 'vdsl-modem-box1' ? 'cabinet1' : 'cabinet2';
      itemDiv = referenceContainer.querySelector(`[data-instance-id="${instanceId}"][data-item-type="vdsl-modem-item-${cabId}"]`) as HTMLElement;
    }

    if (!itemDiv) {
        console.warn(`ConnectionOverlay: Item div not found for instance ${instanceId} in ${cabinetIdentifier}`);
        return null;
    }
    const targetSvgElement = itemDiv.querySelector(`svg[data-definition-id="${String(definition.id)}"]`) as SVGSVGElement;
    if (!targetSvgElement) {
         console.warn(`ConnectionOverlay: SVG not found for instance ${instanceId}, def ${definition.id}`);
        return null;
    }
    const portElement = targetSvgElement.querySelector(`#${portId}`) as SVGGElement;
    if (!portElement) {
        console.warn(`ConnectionOverlay: Port element #${portId} not found in SVG for instance ${instanceId}`);
        return null;
    }

    const portRect = portElement.getBoundingClientRect();
    const overlayRect = overlayRef.current.getBoundingClientRect(); // overlayRef is the SVG ConnectionOverlay itself
    if (!portRect || !overlayRect) return null;
    
    // Coordinates are relative to the overlay SVG.
    let finalX, finalY;
     if ((definition.type === 'cable-management' || definition.type === 'cable-organizer') && portDef.type === 'PassThrough') {
        finalX = (portRect.left + portRect.width / 2) - overlayRect.left;
        finalY = (portRect.top + portRect.height * 0.5) - overlayRect.top; 
    } else {
        finalX = (portRect.left + portRect.width / 2) - overlayRect.left;
        finalY = (portRect.top + portRect.height / 2) - overlayRect.top;
    }
    return { x: finalX, y: finalY };
  }, [viewMode, getPlacedItemStable, getHardwareDefStable, itemsCabinet1, itemsCabinet2, isCabinet2Enabled]);


  const calculateAndUpdatePaths = useCallback(() => {
    if (!overlayRef.current || !textMeasureRef.current) {
      setCablePaths([]);
      return;
    }
    
    let currentConnectionsToRender = connections;
    if (!areCablesVisible) {
      currentConnectionsToRender = [];
    } else if (filterUplinksOnly) {
      currentConnectionsToRender = connections.filter(conn => conn.isUplink || conn.cableType === 'DAC' || conn.cableType === 'Fiber' || conn.cableType === 'OpticalPatch');
    }

    const newPaths: CablePathData[] = [];
    const shiftAmount = isCapturingForPdf ? 15 : 0;

    currentConnectionsToRender.forEach(conn => {
      const sourcePosInfo = getAbsPosStable(conn.source, conn.id);
      const targetPosInfo = getAbsPosStable(conn.target, conn.id);

      if (!sourcePosInfo || !targetPosInfo) return;

      const sx = sourcePosInfo.x - shiftAmount;
      const sy = sourcePosInfo.y;
      const tx = targetPosInfo.x - shiftAmount;
      const ty = targetPosInfo.y;
      
      const sourcePlacedItem = getPlacedItemStable(conn.source.instanceId, conn.source.cabinetIdentifier);
      const targetPlacedItem = getPlacedItemStable(conn.target.instanceId, conn.target.cabinetIdentifier);
      const sourceItemDef = sourcePlacedItem ? getHardwareDefStable(sourcePlacedItem.definitionId) : undefined;
      const targetItemDef = targetPlacedItem ? getHardwareDefStable(targetPlacedItem.definitionId) : undefined;
      const sourcePortDef = sourceItemDef?.ports.find(p => p.id === conn.source.portId);
      const targetPortDef = targetItemDef?.ports.find(p => p.id === conn.target.portId);

      const strokeColor = getCableColorByType(conn.cableType, conn.isUplink, conn.customColor);
      let strokeW = 1.5 * zoomLevel;
      let sDasharray = '';
      
      if (conn.cableType === 'Fiber' || conn.cableType === 'OpticalPatch') sDasharray = `${5 * zoomLevel} ${2.5 * zoomLevel}`;

      const isHighlightedSegment = highlightedCablePathSegments?.includes(conn.id) || false;
      
      strokeW = (isHighlightedSegment ? 3.5 : (conn.isUplink || conn.cableType === 'DAC' || conn.cableType === 'Fiber' || conn.cableType === 'OpticalPatch' ? 2.5 : 1.5)) * zoomLevel;
      if (conn.cableType === 'GenericPower') strokeW = (isHighlightedSegment ? 3.0 : 2.0) * zoomLevel; 

      let visuallyHiddenSegment = false;
      if (sourceItemDef?.id === 'brush-panel-1u' && targetItemDef?.id === 'brush-panel-1u' &&
          sourcePortDef?.type === 'PassThrough' && targetPortDef?.type === 'PassThrough'
      ) {
          visuallyHiddenSegment = true; 
      }


      let cp1x, cp1y, cp2x, cp2y;
      
      const isSourcePassThrough = sourcePortDef?.type === 'PassThrough';
      const isTargetPassThrough = targetPortDef?.type === 'PassThrough';
      
      const connHash = simpleHash(conn.id);
      const bowVariation = (connHash % BOW_VARIATION_MODULUS) * BOW_VARIATION_STEP_PX;

      let currentBowBase = DEFAULT_BOW_BASE_PX;
      if ((isSourcePassThrough && sourceItemDef?.type === 'cable-organizer' && !isTargetPassThrough) ||
          (isTargetPassThrough && targetItemDef?.type === 'cable-organizer' && !isSourcePassThrough)) {
          currentBowBase = CABLE_TIE_BOW_BASE_PX;
      }
      const effectiveBowMagnitude = (currentBowBase + bowVariation) * zoomLevel;


      if (isSourcePassThrough && isTargetPassThrough) { 
        cp1x = sx + (tx - sx) * 0.25;
        cp1y = sy;
        cp2x = tx - (tx - sx) * 0.25;
        cp2y = ty;
      } else if (isSourcePassThrough) { 
        cp1x = sx + (tx - sx) * 0.1;
        cp1y = sy;
        
        const vecX = tx - sx; const vecY = ty - sy;
        let perpX = -vecY; let perpY = vecX;
        const perpLen = Math.sqrt(perpX*perpX + perpY*perpY);
        if (perpLen > 0) { perpX /= perpLen; perpY /= perpLen; } else { perpX = 1; perpY = 0; }
        const bowDirection = vecY > 0 ? -1 : 1; 
        cp2x = tx - vecX * 0.25 + perpX * effectiveBowMagnitude * bowDirection;
        cp2y = ty - vecY * 0.25 + perpY * effectiveBowMagnitude * bowDirection;
      } else if (isTargetPassThrough) { 
        const vecX = tx - sx; const vecY = ty - sy;
        let perpX = -vecY; let perpY = vecX;
        const perpLen = Math.sqrt(perpX*perpX + perpY*perpY);
        if (perpLen > 0) { perpX /= perpLen; perpY /= perpLen; } else { perpX = 1; perpY = 0; }
        const bowDirection = vecY > 0 ? -1 : 1;
        cp1x = sx + vecX * 0.25 + perpX * effectiveBowMagnitude * bowDirection;
        cp1y = sy + vecY * 0.25 + perpY * effectiveBowMagnitude * bowDirection;
        
        cp2x = tx - (tx - sx) * 0.1;
        cp2y = ty;
      } else { // Device to Device
          let useSpecificUsbRearLoopLogic = false;
          if (conn.cableType === 'USB' && targetPortDef?.side === 'rear' && viewMode === 'rear') {
              const isTargetExternal = conn.target.cabinetIdentifier.startsWith('floor') || conn.target.cabinetIdentifier.startsWith('wan-box') || conn.target.cabinetIdentifier.startsWith('vdsl-modem-box');
              if (!isTargetExternal) useSpecificUsbRearLoopLogic = true;
          }

          const USB_REAR_LEFTWARD_EXCURSION = 120;
          const deviceToDeviceBowMagnitude = (DEFAULT_BOW_BASE_PX + bowVariation) * zoomLevel;

          const ALONG_LINE_FRACTION = 0.25;
          const scaledUsbExcursion = USB_REAR_LEFTWARD_EXCURSION * zoomLevel;
          
          const isSourceExternal = conn.source.cabinetIdentifier.startsWith('floor') || conn.source.cabinetIdentifier.startsWith('wan-box') || conn.source.cabinetIdentifier.startsWith('vdsl-modem-box');
          const isTargetExternal = conn.target.cabinetIdentifier.startsWith('floor') || conn.target.cabinetIdentifier.startsWith('wan-box') || conn.target.cabinetIdentifier.startsWith('vdsl-modem-box');

          if (useSpecificUsbRearLoopLogic) {
              cp1x = sx - scaledUsbExcursion; cp1y = sy;
              cp2x = tx - scaledUsbExcursion; cp2y = ty;
          } else {
              const vecX = tx - sx; const vecY = ty - sy;
              let perpX = -vecY; let perpY = vecX;
              const perpLen = Math.sqrt(perpX*perpX + perpY*perpY);
              if (perpLen > 0) { perpX /= perpLen; perpY /= perpLen; } else { perpX = 1; perpY = 0; }

              const bowDirection = vecY > 0 ? -1 : 1;
              let finalDeviceBowMagnitude = deviceToDeviceBowMagnitude;
              
              if (conn.source.cabinetIdentifier === conn.target.cabinetIdentifier && !isSourceExternal && !isTargetExternal) {
                  const itemsArray = conn.source.cabinetIdentifier === 'cabinet1' ? itemsCabinet1 : itemsCabinet2;
                  const sourceItem = itemsArray.find(i => i.instanceId === conn.source.instanceId);
                  const targetItem = itemsArray.find(i => i.instanceId === conn.target.instanceId);
                  const sourceDefItem = sourceItem ? getHardwareDefStable(sourceItem.definitionId) : undefined;
                  const targetDefItem = targetItem ? getHardwareDefStable(targetItem.definitionId) : undefined;

                  if (sourceItem?.uPosition && sourceDefItem?.sizeU && targetItem?.uPosition && targetDefItem?.sizeU) {
                      const sourceTop = sourceItem.uPosition;
                      const sourceBottom = sourceItem.uPosition + sourceDefItem.sizeU -1;
                      const targetTop = targetItem.uPosition;
                      const targetBottom = targetItem.uPosition + targetDefItem.sizeU - 1;
                      if (sourceBottom + 1 === targetTop || targetBottom + 1 === sourceTop) finalDeviceBowMagnitude *= 0.3;
                  }
              }
              cp1x = sx + vecX * ALONG_LINE_FRACTION + perpX * finalDeviceBowMagnitude * bowDirection;
              cp1y = sy + vecY * ALONG_LINE_FRACTION + perpY * finalDeviceBowMagnitude * bowDirection;
              cp2x = tx - vecX * ALONG_LINE_FRACTION + perpX * finalDeviceBowMagnitude * bowDirection;
              cp2y = ty - vecY * ALONG_LINE_FRACTION + perpY * finalDeviceBowMagnitude * bowDirection;
          }
      }
      
      const pathD = `M ${sx} ${sy} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${tx} ${ty}`;
      
      let labelX, labelY, labelRectX, labelRectY, labelRectWidth, labelRectHeight;
      const labelTextColor = getTextColorForCable(strokeColor, theme);
      const baseLabelFontSize = 9;
      const currentLabelFontSize = Math.max(6, baseLabelFontSize * zoomLevel);
      if (conn.label && textMeasureRef.current) {
          textMeasureRef.current.style.fontSize = `${currentLabelFontSize}px`;
          textMeasureRef.current.textContent = conn.label;
          const textBBox = textMeasureRef.current.getBBox();
          const paddingX = 2 * zoomLevel; const paddingY = 1 * zoomLevel;
          labelRectWidth = textBBox.width + 2 * paddingX; labelRectHeight = textBBox.height + 2 * paddingY;
          const midX = 0.125 * sx + 0.375 * cp1x + 0.375 * cp2x + 0.125 * tx;
          const midY = 0.125 * sy + 0.375 * cp1y + 0.375 * cp2y + 0.125 * ty;
          labelRectX = midX - labelRectWidth / 2; labelRectY = midY - labelRectHeight / 2; 
          labelX = midX; labelY = midY; 
      }
      newPaths.push({
        id: conn.id, d: pathD, stroke: strokeColor, strokeWidth: strokeW, strokeDasharray: sDasharray,
        label: conn.label, labelX, labelY, labelRectX, labelRectY, labelRectWidth, labelRectHeight, labelTextColor,
        isHighlighted: isHighlightedSegment,
        visuallyHidden: visuallyHiddenSegment,
      });
    });
    setCablePaths(newPaths);
  }, [
    connections, areCablesVisible, filterUplinksOnly, zoomLevel, theme, selectedConnectionId, highlightedCablePathSegments,
    getAbsPosStable, getPlacedItemStable, getHardwareDefStable,
    isCapturingForPdf,
  ]);

  useLayoutEffect(() => {
    const animationFrameId = requestAnimationFrame(calculateAndUpdatePaths);
    return () => cancelAnimationFrame(animationFrameId);
  }, [calculateAndUpdatePaths]);

  useEffect(() => {
    const POLLING_INTERVAL = 300; 
    const intervalId = setInterval(() => {
      requestAnimationFrame(calculateAndUpdatePaths);
    }, POLLING_INTERVAL);
    return () => clearInterval(intervalId);
  }, [calculateAndUpdatePaths]); 

  const handleCableClick = (connectionId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    dispatch({ type: CabinetActionType.SELECT_CONNECTION, payload: { connectionId } });
    dispatch({ type: CabinetActionType.SET_HIGHLIGHTED_CABLE_PATH, payload: { connectionId } });
  };

  return (
    <svg
      ref={overlayRef}
      className="absolute top-0 left-0 w-full h-full z-[150] pointer-events-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/> 
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <text ref={textMeasureRef} style={{ visibility: 'hidden', position: 'absolute' }}></text>
      {cablePaths.map(path => (
        <g
            key={path.id}
            onClick={(e) => handleCableClick(path.id, e)}
            className="cursor-pointer"
            style={{ pointerEvents: 'auto' }}
        >
          <path
            d={path.d}
            stroke={path.isHighlighted ? 'rgba(250, 204, 21, 1)' : path.stroke} 
            strokeWidth={path.isHighlighted ? path.strokeWidth * 1.6 : path.strokeWidth}
            strokeDasharray={path.strokeDasharray}
            fill="none"
            opacity={path.visuallyHidden ? 0 : (draggedItemInstanceId ? 0.3 : (path.isHighlighted ? 1 : 0.85))}
            filter={path.isHighlighted ? "url(#glow)" : "none"}
            strokeLinecap="round"
          />
          {path.label && !path.visuallyHidden && path.labelX !== undefined && path.labelY !== undefined && path.labelRectX !== undefined && path.labelRectY !== undefined && path.labelRectWidth !== undefined && path.labelRectHeight !== undefined && (
            <g opacity={path.visuallyHidden ? 0 : (path.isHighlighted ? 1 : 0.85)}>
                 <rect
                    x={path.labelRectX}
                    y={path.labelRectY}
                    width={path.labelRectWidth}
                    height={path.labelRectHeight}
                    fill={path.isHighlighted ? 'rgba(250, 204, 21, 0.9)' : path.stroke} 
                    rx={3 * zoomLevel}
                    ry={3 * zoomLevel}
                    opacity={draggedItemInstanceId ? 0.3 : (path.isHighlighted ? 0.95 : 0.85)}
                  />
                <text
                    x={path.labelX}
                    y={path.labelY}
                    fontSize={Math.max(6, 9 * zoomLevel)}
                    fill={path.isHighlighted ? 'black' : path.labelTextColor} 
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="font-medium select-none"
                    opacity={draggedItemInstanceId ? 0.3 : 1}
                >
                    {path.label}
                </text>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
};

export default ConnectionOverlay;
