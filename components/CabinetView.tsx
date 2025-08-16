
import React from 'react';
import { useDrop } from 'react-dnd';
import { useCabinet } from '../hooks/useCabinetStore';
import RackPlacedItem from './RackPlacedItem';
import { RACK_UNIT_HEIGHT_PX, RACK_WIDTH_PX, DRAG_ITEM_TYPE, DEFAULT_CABINET_SIZE } from '../constants';
import { CabinetActionType, DraggableHardwareItem, HardwareItemDefinition, PlacedHardwareItem, CabinetSizeU, RackAnnotation, CabinetMountingType } from '../types';

const CasterWheel: React.FC<{ cx: number; cy: number; radius: number; zoom: number }> = ({ cx, cy, radius, zoom }) => (
  <circle
    cx={cx}
    cy={cy}
    r={radius}
    className="fill-slate-500 dark:fill-slate-400 stroke-slate-600 dark:stroke-slate-500"
    strokeWidth={Math.max(0.5, 1 * zoom)} // Ensure stroke is visible at low zoom
  />
);

const CabinetView: React.FC<{ cabinetIdentifier: 'cabinet1' | 'cabinet2'; zoomLevel: number }> = ({ cabinetIdentifier, zoomLevel }) => {
  const {
    cabinet1Name,
    cabinetSizeU,
    cabinet1MountingType,
    cabinet2Name,
    cabinet2SizeU,
    cabinet2MountingType,
    isCabinet2Enabled,
    itemsCabinet1,
    itemsCabinet2,
    getDefinitionById,
    dispatch,
    viewMode,
    rackAnnotations,
    theme,
    selectedCabinetIdentifierForDetails,
  } = useCabinet();

  const currentCabinetItems = cabinetIdentifier === 'cabinet1' ? itemsCabinet1 : itemsCabinet2;
  const currentDisplaySizeU = cabinetIdentifier === 'cabinet1'
    ? cabinetSizeU
    : (isCabinet2Enabled ? cabinet2SizeU : DEFAULT_CABINET_SIZE);
  const currentCabinetName = cabinetIdentifier === 'cabinet1' ? cabinet1Name : cabinet2Name;
  const currentMountingType = cabinetIdentifier === 'cabinet1' ? cabinet1MountingType : cabinet2MountingType;
  const currentAnnotations = rackAnnotations.filter(ann => ann.cabinetIdentifier === cabinetIdentifier);
  const isSelectedForDetails = selectedCabinetIdentifierForDetails === cabinetIdentifier;

  const CabinetUSlot: React.FC<{ uNumber: number; isTopSlot: boolean; isBottomSlot: boolean }> = ({ uNumber, isTopSlot, isBottomSlot }) => {
    const [{ isOver, canDropItem: canDropInSlot }, dropSlot] = useDrop(() => ({
      accept: DRAG_ITEM_TYPE,
      canDrop: (item: DraggableHardwareItem) => {
        const definition = getDefinitionById(item.id);
        if (!definition) return false;
        // Reject floating items explicitly in U-slots
        if (definition.type === 'cable-organizer') return false;
        if (item.instanceId && item.itemTypeMarker === 'EXISTING_FLOATING_ITEM') return false;
        
        if (!definition.sizeU) return false; // Only U-slotted items
        if (cabinetIdentifier === 'cabinet2' && !isCabinet2Enabled) return false;
        if (item.instanceId && item.sourceCabinet === cabinetIdentifier && item.currentUPosition === uNumber) return false; // No drop on self

        for (let i = 0; i < definition.sizeU; i++) {
          const targetUSlot = uNumber + i;
          if (targetUSlot > currentDisplaySizeU) return false;
          const isOccupiedByOtherItem = currentCabinetItems.some(placedItem => {
            if (item.instanceId && placedItem.instanceId === item.instanceId && item.sourceCabinet === cabinetIdentifier) return false;
            if (placedItem.xPositionPx !== undefined || placedItem.yPositionPx !== undefined) return false; // Ignore floating items for U-slot occupancy
            const placedItemDef = getDefinitionById(placedItem.definitionId);
            if (!placedItemDef || !placedItemDef.sizeU) return false;
            return targetUSlot >= (placedItem.uPosition ?? Infinity) && targetUSlot < ((placedItem.uPosition ?? Infinity) + placedItemDef.sizeU);
          });
          if (isOccupiedByOtherItem) return false;
        }
        
        if (definition.depth === 'full') {
          for (let i = 0; i < definition.sizeU; i++) {
            const targetUSlot = uNumber + i;
            const hasRearConflict = currentCabinetItems.some(placedItem => {
              const placedItemDef = getDefinitionById(placedItem.definitionId);
              return placedItemDef?.depth === 'rear-pdu' && placedItem.uPosition && placedItemDef.sizeU &&
                     targetUSlot >= placedItem.uPosition && targetUSlot < (placedItem.uPosition + placedItemDef.sizeU);
            });
            if (hasRearConflict) return false;
          }
        } else if (definition.depth === 'rear-pdu') {
           for (let i = 0; i < definition.sizeU; i++) {
            const targetUSlot = uNumber + i;
            const hasFrontConflict = currentCabinetItems.some(placedItem => {
              const placedItemDef = getDefinitionById(placedItem.definitionId);
              return placedItemDef?.depth === 'full' && placedItem.uPosition && placedItemDef.sizeU &&
                     targetUSlot >= placedItem.uPosition && targetUSlot < (placedItem.uPosition + placedItemDef.sizeU);
            });
            if (hasFrontConflict) return false;
          }
        }
        return true;
      },
      drop: (item: DraggableHardwareItem) => {
        const definition = getDefinitionById(item.id);
        if (!definition || !definition.sizeU || definition.type === 'cable-organizer') return;
        if (cabinetIdentifier === 'cabinet2' && !isCabinet2Enabled) return;
        
        const targetUPosition = uNumber;
        if (item.instanceId) { // Existing item
          if (item.sourceCabinet && item.sourceCabinet !== cabinetIdentifier) { // Item from a DIFFERENT location
            // Dispatch appropriate removal action based on sourceCabinet
            if (item.sourceCabinet === 'cabinet1' || item.sourceCabinet === 'cabinet2') {
              dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_RACK, payload: { instanceId: item.instanceId, cabinetIdentifier: item.sourceCabinet } });
            } else if (item.sourceCabinet.startsWith('floor')) {
              dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_FLOOR, payload: { instanceId: item.instanceId } });
            } else if (item.sourceCabinet.startsWith('wan-box')) {
              dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_WAN_BOX, payload: { instanceId: item.instanceId } });
            } else if (item.sourceCabinet.startsWith('vdsl-modem-box')) {
              dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_VDSL_MODEM_BOX, payload: { instanceId: item.instanceId } });
            }
            // Then add to the new rack
            dispatch({ type: CabinetActionType.ADD_ITEM_TO_RACK, payload: { definitionId: item.id, uPosition: targetUPosition, cabinetIdentifier } });
          } else if (item.sourceCabinet === cabinetIdentifier) { // Item from the SAME cabinet
            dispatch({ type: CabinetActionType.MOVE_ITEM_IN_RACK, payload: { instanceId: item.instanceId, newUPosition: targetUPosition, cabinetIdentifier } });
          }
        } else { // New item from palette
          dispatch({ type: CabinetActionType.ADD_ITEM_TO_RACK, payload: { definitionId: item.id, uPosition: targetUPosition, cabinetIdentifier } });
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver({ shallow: true }) && monitor.canDrop(),
        canDropItem: monitor.canDrop(),
      }),
    }), [uNumber, currentCabinetItems, currentDisplaySizeU, getDefinitionById, dispatch, cabinetIdentifier, isCabinet2Enabled]);

    let bgColor = 'bg-transparent';
    if (isOver && canDropInSlot) {
      bgColor = 'bg-green-500/40 dark:bg-green-600/40';
    } else if (isOver && !canDropInSlot) {
      bgColor = 'bg-red-500/40 dark:bg-red-600/40';
    }

    const uSlotHeight = RACK_UNIT_HEIGHT_PX * zoomLevel;

    return (
      <div
        ref={dropSlot as any}
        className={`relative ${bgColor} transition-colors duration-100 border-b border-slate-300/50 dark:border-slate-700/50`}
        style={{ height: `${uSlotHeight}px` }}
        title={`U-Slot Area ${uNumber}`}
      >
      </div>
    );
  };

  const svgWidth = RACK_WIDTH_PX * zoomLevel + 2 * (19 * zoomLevel) + 2 * (1.5 * zoomLevel);
  const svgHeight = currentDisplaySizeU * RACK_UNIT_HEIGHT_PX * zoomLevel + 2 * (8 * zoomLevel) + 2 * (1.5 * zoomLevel) + (currentMountingType === 'floor' ? (8 * 2 + 4) * zoomLevel : 0);
  
  const internalRackAreaX = (1.5 * zoomLevel) + (19 * zoomLevel);
  const internalRackAreaY = (1.5 * zoomLevel) + (8 * zoomLevel);
  const internalRackAreaWidth = RACK_WIDTH_PX * zoomLevel;
  const internalRackAreaHeight = currentDisplaySizeU * RACK_UNIT_HEIGHT_PX * zoomLevel;

  const cabinetDomId = cabinetIdentifier === 'cabinet1' ? 'cabinet-visualization' : `cabinet-visualization-${cabinetIdentifier}`;
  const cabinetTitleFontSize = Math.max(10, 16 * zoomLevel);
  const rackRef = React.useRef<HTMLDivElement>(null);

  const [{ isOverRack, canDropOnRack }, dropRack] = useDrop(() => ({
    accept: DRAG_ITEM_TYPE,
    canDrop: (dragged: DraggableHardwareItem, monitor) => {
      const def = getDefinitionById(dragged.id);
      if (!def) return false;
      if (cabinetIdentifier === 'cabinet2' && !isCabinet2Enabled) return false;

      if (dragged.instanceId) { // Existing item
        return dragged.itemTypeMarker === 'EXISTING_FLOATING_ITEM' && dragged.sourceCabinet === cabinetIdentifier;
      } else { // New item from palette
        return def.type === 'cable-organizer'; // Only floating types
      }
    },
    drop: (dragged: DraggableHardwareItem, monitor) => {
      const def = getDefinitionById(dragged.id);
      if (!def) return;

      const clientOffset = monitor.getClientOffset();
      const targetElement = rackRef.current; // Use the ref of the drop target
      if (!clientOffset || !targetElement) return;
      
      const rect = targetElement.getBoundingClientRect();
      const dropX = (clientOffset.x - rect.left) / zoomLevel;
      const dropY = (clientOffset.y - rect.top) / zoomLevel;
      
      // Constrain drop within the visual bounds of the rack's internal drawing area
      const cableTieSizeApprox = 20; // Approximate base size of the cable tie icon
      const constrainedX = Math.max(0, Math.min(dropX, RACK_WIDTH_PX - cableTieSizeApprox));
      const constrainedY = Math.max(0, Math.min(dropY, (currentDisplaySizeU * RACK_UNIT_HEIGHT_PX) - cableTieSizeApprox));

      if (dragged.instanceId && dragged.itemTypeMarker === 'EXISTING_FLOATING_ITEM') {
        dispatch({
          type: CabinetActionType.MOVE_FLOATING_ITEM,
          payload: {
            instanceId: dragged.instanceId,
            cabinetIdentifier: cabinetIdentifier,
            xPositionPx: constrainedX,
            yPositionPx: constrainedY,
          },
        });
      } else if (!dragged.instanceId && def.type === 'cable-organizer') {
        dispatch({
          type: CabinetActionType.ADD_FLOATING_ITEM_TO_RACK,
          payload: {
            definitionId: dragged.id,
            cabinetIdentifier: cabinetIdentifier,
            xPositionPx: constrainedX,
            yPositionPx: constrainedY,
          },
        });
      }
    },
    collect: (monitor) => ({
      isOverRack: monitor.isOver({ shallow: true }) && monitor.canDrop(),
      canDropOnRack: monitor.canDrop(),
    }),
  }), [cabinetDomId, zoomLevel, currentDisplaySizeU, getDefinitionById, dispatch, cabinetIdentifier, isCabinet2Enabled, RACK_WIDTH_PX, RACK_UNIT_HEIGHT_PX]);
  
  dropRack(rackRef); // Attach drop target to the ref


  const rackBgFillClass = theme === 'dark' ? 'rgb(30 41 59 / 0.7)' : 'rgb(226 232 240 / 0.7)';
  const cabinetShellFill = theme === 'dark' ? 'rgb(51 65 85)' : 'rgb(100 116 139)';
  const cabinetShellStroke = theme === 'dark' ? 'rgb(71 85 105)' : 'rgb(148 163 184)';
  const stripWidthVisual = 18 * zoomLevel;
  const stripFillColor = theme === 'dark' ? 'rgb(15 23 42)' : 'rgb(71 85 105)';
  const squareHoleColor = theme === 'dark' ? 'rgb(51 65 85)' : 'rgb(100 116 139)';
  const cageNutSize = 4.5 * zoomLevel;
  const casterAreaHeight = currentMountingType === 'floor' ? (8 * 2 + 4) * zoomLevel : 0;
  const uSlotHeightVisual = RACK_UNIT_HEIGHT_PX * zoomLevel;

  return (
    <div 
      data-testid={cabinetIdentifier === 'cabinet1' ? "cabinet-wrapper-1" : "cabinet-wrapper-2"}
      className={`flex-shrink-0 p-5 flex flex-col justify-start items-center bg-transparent ${cabinetIdentifier === 'cabinet2' ? 'ml-0 lg:ml-5' : ''} ${isSelectedForDetails ? 'ring-2 ring-sky-500 dark:ring-sky-400 rounded-lg' : ''}`}
      style={{ cursor: 'pointer' }} 
      onClick={(e) => { 
        if (e.target === e.currentTarget || (e.target as HTMLElement).tagName === 'H3') {
          dispatch({ type: CabinetActionType.SELECT_CABINET_FOR_DETAILS, payload: { cabinetIdentifier } });
        }
      }}
    >
      <h3
        className="text-slate-700 dark:text-slate-200 font-semibold mb-3 select-none text-center"
        style={{ fontSize: `${cabinetTitleFontSize}px` }}
      >
        {currentCabinetName} ({currentDisplaySizeU}U - {currentMountingType === 'floor' ? 'Floor Mounted' : 'Wall Mounted'})
      </h3>
      <div 
        className={`flex flex-col items-center relative rounded-lg shadow-lg ${isOverRack && canDropOnRack ? 'bg-green-500/20' : (isOverRack && !canDropOnRack ? 'bg-red-500/20' : '')}`}
        style={{
            width: `${svgWidth}px`,
            height: `${svgHeight}px`,
            filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1)) drop-shadow(0 2px 4px rgba(0,0,0,0.06))'
        }}
      >
        <svg 
            width="100%" 
            height="100%" 
            viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
            shapeRendering="crispEdges"
            aria-label={`${currentCabinetName} rack diagram`}
        >
          <rect x="0" y="0" width={svgWidth} height={svgHeight - casterAreaHeight} fill={cabinetShellFill} stroke={cabinetShellStroke} strokeWidth={1.5 * zoomLevel} rx={3*zoomLevel} />
          <rect 
            x={internalRackAreaX} 
            y={internalRackAreaY} 
            width={internalRackAreaWidth} 
            height={internalRackAreaHeight} 
            fill={rackBgFillClass} 
          />
          <rect x={internalRackAreaX} y={internalRackAreaY} width={stripWidthVisual} height={internalRackAreaHeight} fill={stripFillColor} rx={0.5 * zoomLevel} />
          <rect x={internalRackAreaX + internalRackAreaWidth - stripWidthVisual} y={internalRackAreaY} width={stripWidthVisual} height={internalRackAreaHeight} fill={stripFillColor} rx={0.5 * zoomLevel} />
          {Array.from({ length: currentDisplaySizeU }).map((_, uIdx) => {
            const uSlotVisualTopY = internalRackAreaY + uIdx * uSlotHeightVisual;
            const cageNutYPositions = [
              uSlotVisualTopY + (uSlotHeightVisual * 0.25) - cageNutSize / 2, 
              uSlotVisualTopY + (uSlotHeightVisual * 0.50) - cageNutSize / 2, 
              uSlotVisualTopY + (uSlotHeightVisual * 0.75) - cageNutSize / 2, 
            ];
            const cageNutLeftActualX = internalRackAreaX + (stripWidthVisual - cageNutSize) / 2 + (0.25 * zoomLevel);
            const cageNutRightActualX = internalRackAreaX + internalRackAreaWidth - stripWidthVisual + (stripWidthVisual - cageNutSize) / 2 - (0.25 * zoomLevel);
            return (
              <React.Fragment key={`uslot-detail-${uIdx}`}>
                {uIdx < currentDisplaySizeU -1 && (
                    <line 
                        x1={internalRackAreaX} 
                        y1={uSlotVisualTopY + uSlotHeightVisual} 
                        x2={internalRackAreaX + internalRackAreaWidth} 
                        y2={uSlotVisualTopY + uSlotHeightVisual}
                        stroke={theme === 'dark' ? 'rgba(71, 85, 105, 0.3)' : 'rgba(203, 213, 225, 0.5)'}
                        strokeWidth={0.25 * zoomLevel} 
                    />
                )}
                {cageNutYPositions.map((nutY, nutIdx) => (
                  <React.Fragment key={`nut-${uIdx}-${nutIdx}`}>
                    <rect x={cageNutLeftActualX} y={nutY} width={cageNutSize} height={cageNutSize} rx={cageNutSize * 0.15} fill={squareHoleColor}/>
                    <rect x={cageNutRightActualX} y={nutY} width={cageNutSize} height={cageNutSize} rx={cageNutSize * 0.15} fill={squareHoleColor}/>
                  </React.Fragment>
                ))}
              </React.Fragment>
            );
          })}
          {currentMountingType === 'floor' && (
            <g>
              {[0.2, 0.8].map(factor => (
                <CasterWheel 
                  key={`caster-${factor}`}
                  cx={internalRackAreaX + internalRackAreaWidth * factor} 
                  cy={svgHeight - (1.5*zoomLevel) - (8 + 2) * zoomLevel}
                  radius={8 * zoomLevel} 
                  zoom={zoomLevel} 
                />
              ))}
            </g>
          )}
           {viewMode === 'rear' && (
            <rect
                x={internalRackAreaX} 
                y={internalRackAreaY} 
                width={internalRackAreaWidth} 
                height={internalRackAreaHeight} 
                fill="rgba(0,0,0,0.6)" 
                className="pointer-events-none"
            >
                <title>Rear View Overlay</title>
            </rect>
          )}
        </svg>
        <div
          id={cabinetDomId} 
          ref={rackRef}
          className="absolute" 
          style={{
            width: `${internalRackAreaWidth}px`,
            height: `${internalRackAreaHeight}px`,
            top: `${internalRackAreaY}px`,
            left: `${internalRackAreaX}px`,
          }}
          onClick={(e) => { 
            if (e.target === e.currentTarget) {
                 dispatch({ type: CabinetActionType.SELECT_CABINET_FOR_DETAILS, payload: { cabinetIdentifier } });
            }
          }}
        >
          {[...Array(currentDisplaySizeU)].map((_, i) => (
            <CabinetUSlot
              key={`${cabinetIdentifier}-html-u${i + 1}`}
              uNumber={i + 1}
              isTopSlot={i === 0}
              isBottomSlot={i === currentDisplaySizeU - 1}
            />
          ))}
          {currentAnnotations.map(ann => {
            const top = (ann.startU - 1) * RACK_UNIT_HEIGHT_PX * zoomLevel;
            const height = ann.uSpan * RACK_UNIT_HEIGHT_PX * zoomLevel;
            const annotationStyle: React.CSSProperties = {
              position: 'absolute',
              top: `${top}px`,
              left: '0px',
              width: '100%',
              height: `${height}px`,
              pointerEvents: 'none',
              zIndex: 5, 
            };
            if (ann.type === 'groupBox') {
              return (
                <div
                  key={ann.id}
                  style={{
                    ...annotationStyle,
                    backgroundColor: ann.color || (theme === 'dark' ? 'rgba(100, 116, 139, 0.15)' : 'rgba(71, 85, 105, 0.15)'), 
                    border: `1px dashed ${ann.color ? 'transparent' : (theme === 'dark' ? 'rgba(156, 163, 175, 0.3)' : 'rgba(100, 116, 139, 0.3)')}`,
                    borderRadius: '4px',
                  }}
                  title={ann.text || 'Group Box'}
                />
              );
            } else if (ann.type === 'label') {
              return (
                <div
                  key={ann.id}
                  style={{
                    ...annotationStyle,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: `${2 * zoomLevel}px ${5 * zoomLevel}px`,
                  }}
                  title={ann.text || 'Label'}
                >
                  <span style={{
                    fontSize: `${Math.max(8, 12 * zoomLevel)}px`,
                    color: ann.color || (theme === 'dark' ? '#cbd5e1' : '#334155'),
                    fontWeight: 'bold',
                    textAlign: 'center',
                    wordBreak: 'break-word',
                    backgroundColor: theme === 'dark' ? 'rgba(30, 41, 59, 0.6)' : 'rgba(226, 232, 240, 0.6)',
                    padding: `${1 * zoomLevel}px ${3 * zoomLevel}px`,
                    borderRadius: '3px',
                  }}>
                    {ann.text}
                  </span>
                </div>
              );
            }
            return null;
          })}
          {currentCabinetItems.map((item, index) => (
            <RackPlacedItem
              key={item.instanceId}
              placedItem={item}
              zIndex={index + 10} 
              cabinetIdentifier={cabinetIdentifier}
              zoomLevel={zoomLevel}
            />
          ))}
          {viewMode === 'rear' && (
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <p
                    className="text-white/80 font-bold tracking-wider transform -rotate-3 opacity-70 select-none" 
                    style={{ fontSize: `${Math.max(16, 32 * zoomLevel)}px`, textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}
                >REAR VIEW</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CabinetView;
