
import React from 'react';
import { useDrop } from 'react-dnd';
import { useCabinet } from '../hooks/useCabinetStore';
import { DRAG_ITEM_TYPE } from '../constants';
import { CabinetActionType, DraggableHardwareItem, PortType, CabinetId } from '../types';
import WanPlacedItem from './WanPlacedItem';

export const WAN_DEVICE_AREA_WIDTH_PX_BASE = 100; // Changed from 150
export const WAN_DEVICE_AREA_HEIGHT_PX_BASE = 100; // Changed from 150


interface WanDropZoneProps {
  zoomLevel: number;
  cabinetIdentifier: CabinetId;
  style?: React.CSSProperties;
}

const WanDropZone: React.FC<WanDropZoneProps> = ({ zoomLevel, cabinetIdentifier, style }) => {
  const {
    externalItems1,
    externalItems2,
    getDefinitionById,
    dispatch,
  } = useCabinet();

  const wanAppliance = cabinetIdentifier === 'cabinet1' ? externalItems1.wanAppliance : externalItems2.wanAppliance;

  const [{ isOver, canDropItem, draggedItemDefId }, drop] = useDrop(() => ({
    accept: DRAG_ITEM_TYPE,
    canDrop: (draggedItem: DraggableHardwareItem, monitor) => {
      const definition = getDefinitionById(draggedItem.id);
      if (!definition) return false;

      // Generic logic for placing WAN termination devices (ONT, SOGEA socket, Leased Line NTE)
      if (definition.type === 'wan-termination') {
        return !wanAppliance || // Can drop if box is empty
               (wanAppliance && wanAppliance.definitionId === draggedItem.id && wanAppliance.instanceId === draggedItem.instanceId) || // Can drop if it's the same item (e.g., re-dragging)
               (wanAppliance && wanAppliance.definitionId !== draggedItem.id); // Can drop if replacing a different item
      }
      return false; // Other types cannot be dropped here
    },
    drop: (draggedItem: DraggableHardwareItem, monitor) => {
      const definition = getDefinitionById(draggedItem.id);
      if (!definition) return;

      if (definition.type === 'wan-termination') {
         // If it's the same item instance being re-dropped, do nothing to avoid re-adding.
        if (wanAppliance && wanAppliance.definitionId === draggedItem.id && wanAppliance.instanceId === draggedItem.instanceId) {
            return;
        }
        dispatch({ type: CabinetActionType.ADD_ITEM_TO_WAN_BOX, payload: { definitionId: draggedItem.id, cabinetIdentifier } });
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDropItem: monitor.canDrop(),
      draggedItemDefId: (monitor.getItem() as DraggableHardwareItem)?.id,
    }),
  }), [getDefinitionById, dispatch, wanAppliance, cabinetIdentifier]);

  let bgColor = 'bg-slate-800/30 hover:bg-slate-700/40 dark:bg-slate-700/30 dark:hover:bg-slate-600/40';
  if (isOver && canDropItem) {
    bgColor = 'bg-green-600/50 dark:bg-green-700/50';
  } else if (isOver && !canDropItem) {
    bgColor = 'bg-red-600/50 dark:bg-red-700/50';
  }

  const displayHeight = WAN_DEVICE_AREA_HEIGHT_PX_BASE * zoomLevel;
  const displayWidth = WAN_DEVICE_AREA_WIDTH_PX_BASE * zoomLevel;
  const textFontSize = Math.max(7, 12 * zoomLevel);

  let titleText = "WAN Termination Area (ONT, SOGEA, Leased Line NTE)";
  if (isOver) {
    const draggedDef = draggedItemDefId ? getDefinitionById(draggedItemDefId) : null;
    if (draggedDef && draggedDef.type === 'wan-termination') {
      titleText = canDropItem ? `Place ${draggedDef.name}` : `Cannot place ${draggedDef.name} here (occupied or rule conflict)`;
    } else if (draggedDef) {
      titleText = `Cannot place ${draggedDef.name}: Not a WAN Termination device`;
    } else {
      titleText = "Cannot drop item here";
    }
  }


  return (
    <div
      ref={drop as any}
      className={`relative border-2 border-dashed border-slate-600/70 dark:border-slate-500/70 rounded-xl flex items-center justify-center ${bgColor} transition-colors duration-150 ease-in-out`}
      style={{
        width: `${displayWidth}px`,
        height: `${displayHeight}px`,
        zIndex: 5,
        ...style,
      }}
      title={titleText}
    >
      {wanAppliance ? (
        <WanPlacedItem placedItem={wanAppliance} cabinetIdentifier={cabinetIdentifier} zoomLevel={zoomLevel} />
      ) : (
        <p
            className="text-slate-500 dark:text-slate-400 text-center p-2 select-none"
            style={{ fontSize: `${textFontSize}px` }}
        >
          {isOver && canDropItem ? "Place WAN Device" : "WAN Termination"}
        </p>
      )}
    </div>
  );
};

export default WanDropZone;
