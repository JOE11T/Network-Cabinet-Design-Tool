
import React from 'react';
import { useDrop } from 'react-dnd';
import { useCabinet } from '../hooks/useCabinetStore';
import { DRAG_ITEM_TYPE } from '../constants';
import { CabinetActionType, DraggableHardwareItem, CabinetId } from '../types';
import FloorPlacedItem from './FloorPlacedItem';
import { WAN_DEVICE_AREA_WIDTH_PX_BASE, WAN_DEVICE_AREA_HEIGHT_PX_BASE } from './WanDropZone'; // For consistent sizing

const FLOOR_ITEM_AREA_WIDTH_PX_BASE = WAN_DEVICE_AREA_WIDTH_PX_BASE;
const FLOOR_ITEM_AREA_HEIGHT_PX_BASE = WAN_DEVICE_AREA_HEIGHT_PX_BASE;

interface FloorDropZoneProps {
  zoomLevel: number;
  cabinetIdentifier: CabinetId;
  style?: React.CSSProperties; 
}

const FloorDropZone: React.FC<FloorDropZoneProps> = ({ zoomLevel, cabinetIdentifier, style }) => {
  const {
    externalItems1,
    externalItems2,
    getDefinitionById,
    dispatch,
  } = useCabinet();

  const floorItems = cabinetIdentifier === 'cabinet1' ? externalItems1.floorItems : externalItems2.floorItems;

  const [{ isOver, canDropItem }, drop] = useDrop(() => ({
    accept: DRAG_ITEM_TYPE,
    canDrop: (item: DraggableHardwareItem) => {
      const definition = getDefinitionById(item.id);
      return definition?.type === 'ups-floor' && floorItems.length === 0;
    },
    drop: (item: DraggableHardwareItem) => {
      const definition = getDefinitionById(item.id);
      if (definition && definition.type === 'ups-floor') {
        dispatch({ type: CabinetActionType.ADD_ITEM_TO_FLOOR, payload: { definitionId: item.id, cabinetIdentifier } });
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDropItem: monitor.canDrop(),
    }),
  }), [getDefinitionById, dispatch, floorItems, cabinetIdentifier]);

  let bgColor = 'bg-slate-800/40 hover:bg-slate-700/50 dark:bg-slate-700/40 dark:hover:bg-slate-600/40';
  if (isOver && canDropItem) {
    bgColor = 'bg-green-600/50 dark:bg-green-700/50';
  } else if (isOver && !canDropItem) {
    bgColor = 'bg-red-600/50 dark:bg-red-700/50';
  }
  
  const floorItemAreaDisplayHeight = FLOOR_ITEM_AREA_HEIGHT_PX_BASE * zoomLevel;
  const floorItemAreaDisplayWidth = FLOOR_ITEM_AREA_WIDTH_PX_BASE * zoomLevel;
  const textFontSize = Math.max(8, 12 * zoomLevel);


  return (
    <div
      ref={drop as any}
      className={`relative border-2 border-dashed border-slate-600/70 dark:border-slate-500/70 rounded-xl flex items-center justify-center ${bgColor} transition-colors duration-150 ease-in-out`}
      style={{
        width: `${floorItemAreaDisplayWidth}px`,
        height: `${floorItemAreaDisplayHeight}px`,
        zIndex: 5,
        ...style, 
      }}
      title="Floor Area for Tower UPS"
    >
      {floorItems.length > 0 ? (
        floorItems.map(item => <FloorPlacedItem key={item.instanceId} placedItem={item} cabinetIdentifier={cabinetIdentifier} zoomLevel={zoomLevel} />)
      ) : (
        <p 
            className="text-slate-500 dark:text-slate-400 text-center p-2 select-none"
            style={{ fontSize: `${textFontSize}px` }}
        >
          {canDropItem && isOver ? "Release to place UPS" : "Drag Tower UPS Here"}
        </p>
      )}
    </div>
  );
};

export default FloorDropZone;
