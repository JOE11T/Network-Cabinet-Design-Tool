

import React from 'react';
import { useDrop } from 'react-dnd';
import { useCabinet } from '../hooks/useCabinetStore';
import { DRAG_ITEM_TYPE } from '../constants';
import { CabinetActionType, DraggableHardwareItem, CabinetId } from '../types';
import VdslModemPlacedItem from './VdslModemPlacedItem';
import { WAN_DEVICE_AREA_WIDTH_PX_BASE, WAN_DEVICE_AREA_HEIGHT_PX_BASE } from './WanDropZone'; // Import shared dimensions

interface VdslModemDropZoneProps {
  zoomLevel: number;
  cabinetIdentifier: CabinetId;
  style?: React.CSSProperties;
}

const VdslModemDropZone: React.FC<VdslModemDropZoneProps> = ({ zoomLevel, cabinetIdentifier, style }) => {
  const {
    externalItems1,
    externalItems2,
    getDefinitionById,
    dispatch,
  } = useCabinet();

  const externals = cabinetIdentifier === 'cabinet1' ? externalItems1 : externalItems2;
  const { vdslModemAppliance, wanAppliance } = externals;

  const isSogeaActive = wanAppliance?.definitionId === 'openreach-sogea-socket';

  const [{ isOver, canDropItem }, drop] = useDrop(() => ({
    accept: DRAG_ITEM_TYPE,
    canDrop: (item: DraggableHardwareItem) => {
      const definition = getDefinitionById(item.id);
      // Only allow drop if SOGEA is active and the item is the VDSL modem and no modem is already placed
      return isSogeaActive && definition?.id === 'tplink-td-w9970' && !vdslModemAppliance;
    },
    drop: (item: DraggableHardwareItem) => {
      dispatch({ type: CabinetActionType.ADD_ITEM_TO_VDSL_MODEM_BOX, payload: { definitionId: item.id, cabinetIdentifier } });
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDropItem: monitor.canDrop(),
    }),
  }), [getDefinitionById, dispatch, vdslModemAppliance, isSogeaActive, cabinetIdentifier]);
  
  if (!isSogeaActive) {
      return null; // Don't render if SOGEA is not the active WAN type for this cabinet
  }

  let bgColor = 'bg-slate-800/30 hover:bg-slate-700/40 dark:bg-slate-700/30 dark:hover:bg-slate-600/40';
  if (isOver && canDropItem) {
    bgColor = 'bg-green-600/50 dark:bg-green-700/50';
  } else if (isOver && !canDropItem && isSogeaActive) { // Show red only if SOGEA active but can't drop (e.g., wrong item)
    bgColor = 'bg-red-600/50 dark:bg-red-700/50';
  }
  
  const displayHeight = WAN_DEVICE_AREA_HEIGHT_PX_BASE * zoomLevel;
  const displayWidth = WAN_DEVICE_AREA_WIDTH_PX_BASE * zoomLevel;
  const textFontSize = Math.max(7, 12 * zoomLevel);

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
      title="VDSL Modem Area (Requires SOGEA Socket)"
    >
      {vdslModemAppliance ? (
        <VdslModemPlacedItem placedItem={vdslModemAppliance} cabinetIdentifier={cabinetIdentifier} zoomLevel={zoomLevel} />
      ) : (
        <p 
            className="text-slate-500 dark:text-slate-400 text-center p-2 select-none"
            style={{ fontSize: `${textFontSize}px` }}
        >
          {canDropItem && isOver ? "Place VDSL Modem" : "VDSL Modem"}
        </p>
      )}
    </div>
  );
};

export default VdslModemDropZone;
