
import React, { useEffect, useRef } from 'react';
import { useDrag } from 'react-dnd';
import { useCabinet } from '../hooks/useCabinetStore';
import { PlacedHardwareItem, HardwareItemDefinition, CabinetActionType, PortDisplayStatus, ItemType, DraggableHardwareItem, CabinetOrFloor, ConnectionPoint, CableType, Port, PortType, PendingConnectionInfo, ExternalItems } from '../types';
import { DRAG_ITEM_TYPE, BASE_U_HEIGHT, RACK_UNIT_HEIGHT_PX, RACK_WIDTH_PX } from '../constants'; 
import { getPortDisplayStatusForExternalItem } from './WanPlacedItem';

interface ItemOnShelfProps {
  placedItem: PlacedHardwareItem;
  definition: HardwareItemDefinition;
  parentShelfItem: PlacedHardwareItem;
  parentShelfDefinition: HardwareItemDefinition;
  cabinetIdentifier: 'cabinet1' | 'cabinet2';
  zoomLevel: number;
}

const mapPortTypeToCableTypeLocal = (portType: PortType): CableType | undefined => {
    switch (portType) {
        case 'RJ45': return 'RJ45';
        case 'SFP': 
        case 'SFP+': return 'DAC';
        case 'Optical': return 'OpticalPatch';
        case 'USB': return 'USB';
        case 'RJ11': return 'RJ11Patch';
        case 'PassThrough': return undefined;
        case 'PowerInlet':
        case 'PowerOutlet': return 'GenericPower';
        default: return undefined;
    }
}

export const ItemOnShelf: React.FC<ItemOnShelfProps> = ({
  placedItem,
  definition,
  parentShelfItem,
  parentShelfDefinition,
  cabinetIdentifier,
  zoomLevel,
}) => {
  const {
    dispatch,
    selectedItemInstanceId,
    selectedItemCabinetIdentifier,
    connections,
    pendingConnection,
    getDefinitionById: getDefByIdGlobal,
    itemsCabinet1, itemsCabinet2, externalItems1, externalItems2,
    draggedItemInstanceId: draggedItemInstanceIdGlobal,
    // viewMode is not directly used by ItemOnShelf as it always shows front view
  } = useCabinet();
  
  const itemRef = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag(() => ({
    type: DRAG_ITEM_TYPE,
    item: {
        id: definition.id,
        instanceId: placedItem.instanceId,
        type: ItemType.HARDWARE,
        sourceCabinet: cabinetIdentifier,
        currentOnShelfInstanceId: placedItem.onShelfInstanceId,
        currentShelfSlot: placedItem.shelfSlot,
    } as DraggableHardwareItem,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
    end: (item, monitor) => {
      if (draggedItemInstanceIdGlobal === placedItem.instanceId) {
        dispatch({ type: CabinetActionType.CLEAR_DRAGGED_ITEM });
      }
    }
  }), [
    definition.id,
    placedItem.instanceId,
    cabinetIdentifier,
    placedItem.onShelfInstanceId,
    placedItem.shelfSlot,
    dispatch,
    draggedItemInstanceIdGlobal
  ]);

  drag(itemRef);

  const SvgIcon = definition.frontSvg; 
  const isSelected = selectedItemInstanceId === placedItem.instanceId &&
                     selectedItemCabinetIdentifier === cabinetIdentifier;


  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    dispatch({ type: CabinetActionType.SELECT_ITEM, payload: { instanceId: placedItem.instanceId, cabinetIdentifier: cabinetIdentifier } });
  };
  
  useEffect(() => {
    const currentItemDiv = itemRef.current;
    if (!currentItemDiv || !definition) return;

    const handlePortClick = (event: MouseEvent) => {
      let clickedPortElement = event.target as HTMLElement;
      let portIdFromSVG: string | null = null;

      while (clickedPortElement && clickedPortElement !== currentItemDiv) {
        if (clickedPortElement.id && definition.ports.some(p => p.id === clickedPortElement.id)) {
          portIdFromSVG = clickedPortElement.id;
          break;
        }
         if (clickedPortElement instanceof SVGUseElement) {
             const svgUseElement = clickedPortElement as SVGUseElement;
             if (svgUseElement.href && typeof svgUseElement.href.baseVal === 'string') {
                 const useTargetId = svgUseElement.href.baseVal.substring(1); 
                 if (useTargetId && definition.ports.some(p => p.id === useTargetId)) {
                    portIdFromSVG = useTargetId;
                    break;
                 }
             }
        }
        clickedPortElement = clickedPortElement.parentNode as HTMLElement;
      }
      
      if (portIdFromSVG) {
        const targetPortDef = definition.ports.find(p => p.id === portIdFromSVG);
        if (!targetPortDef) return;

        if (pendingConnection) {
          let sourceItemsArray: PlacedHardwareItem[] = [];
          const sourceCabId = pendingConnection.source.cabinetIdentifier;
          if (sourceCabId === 'cabinet1') sourceItemsArray = itemsCabinet1;
          else if (sourceCabId === 'cabinet2') sourceItemsArray = itemsCabinet2;
          else if (sourceCabId.startsWith('floor')) {
            const externals = sourceCabId.endsWith('1') ? externalItems1 : externalItems2;
            sourceItemsArray = externals.floorItems;
          } else if (sourceCabId.startsWith('wan-box')) {
            const externals = sourceCabId.endsWith('1') ? externalItems1 : externalItems2;
            if(externals.wanAppliance) sourceItemsArray = [externals.wanAppliance];
          } else if (sourceCabId.startsWith('vdsl-modem-box')) {
            const externals = sourceCabId.endsWith('1') ? externalItems1 : externalItems2;
            if(externals.vdslModemAppliance) sourceItemsArray = [externals.vdslModemAppliance];
          }
          
          const sourcePlacedDefItem = sourceItemsArray.find(i => i.instanceId === pendingConnection.source.instanceId);
          const sourceDef = sourcePlacedDefItem ? getDefByIdGlobal(sourcePlacedDefItem.definitionId) : undefined;
          const sourcePort = sourceDef?.ports.find(p => p.id === pendingConnection.source.portId);
          
          if (!sourcePort) {
            dispatch({ type: CabinetActionType.CANCEL_CONNECTION });
            return;
          }

          let decidedCableType: CableType | undefined = pendingConnection.preferredCableType;
          if (!decidedCableType) {
             if (sourcePort.isPowerPort && targetPortDef.isPowerPort) {
                 if ((sourcePort.type === 'PowerOutlet' && targetPortDef.type === 'PowerInlet') || (sourcePort.type === 'PowerInlet' && targetPortDef.type === 'PowerOutlet')) {
                     decidedCableType = 'GenericPower';
                 } else {
                     console.error("Incompatible power port types for item on shelf.");
                     dispatch({type: CabinetActionType.CANCEL_CONNECTION }); return;
                 }
             } else if (!sourcePort.isPowerPort && !targetPortDef.isPowerPort) {
                 if (sourcePort.type === targetPortDef.type) decidedCableType = mapPortTypeToCableTypeLocal(sourcePort.type);
                 else if (sourcePort.type === 'PassThrough') decidedCableType = mapPortTypeToCableTypeLocal(targetPortDef.type);
                 else if (targetPortDef.type === 'PassThrough') decidedCableType = mapPortTypeToCableTypeLocal(sourcePort.type);
                 else {
                     console.error(`Port type mismatch for item on shelf: ${sourcePort.type} to ${targetPortDef.type}`);
                     dispatch({type: CabinetActionType.CANCEL_CONNECTION }); return;
                 }
             }
          }
          if (!decidedCableType) decidedCableType = 'RJ45'; 

          const targetCP: ConnectionPoint = { instanceId: placedItem.instanceId, portId: portIdFromSVG, cabinetIdentifier };
          dispatch({ type: CabinetActionType.COMPLETE_CONNECTION, payload: { target: targetCP, cableType: decidedCableType } });
        } else {
          const sourceCP: ConnectionPoint = { instanceId: placedItem.instanceId, portId: portIdFromSVG, cabinetIdentifier };
          dispatch({ type: CabinetActionType.START_CONNECTION, payload: { sourcePoint: sourceCP } });
        }
      }
    };

    currentItemDiv.addEventListener('click', handlePortClick);
    return () => {
      currentItemDiv.removeEventListener('click', handlePortClick);
    };
  }, [
    definition, placedItem.instanceId, cabinetIdentifier, pendingConnection, dispatch,
    itemsCabinet1, itemsCabinet2, externalItems1, externalItems2, getDefByIdGlobal
  ]);
  
  const portConnectionStates: { [portId: string]: PortDisplayStatus } = {};
  if (definition.ports) {
    definition.ports.forEach(portDef => {
      portConnectionStates[portDef.id] = getPortDisplayStatusForExternalItem(
        portDef,
        placedItem.instanceId,
        definition,
        connections,
        pendingConnection,
        getDefByIdGlobal,
        cabinetIdentifier, 
        itemsCabinet1,
        itemsCabinet2,
        externalItems1,
        externalItems2
      );
    });
  }

  // --- Positioning Logic ---
  const itemVisualHeightFraction = 0.6; 
  const itemVisualHeightUnscaled = BASE_U_HEIGHT * 0.95 * itemVisualHeightFraction; 
  const itemVisualHeight = itemVisualHeightUnscaled * zoomLevel;

  const itemVisualWidthFraction = 0.4;  
  const parentShelfInternalWidth = RACK_WIDTH_PX; 
  const itemVisualWidth = parentShelfInternalWidth * itemVisualWidthFraction * zoomLevel;
  
  const parentShelfContainerHeight = (parentShelfDefinition.sizeU || 1) * RACK_UNIT_HEIGHT_PX * zoomLevel;
  const parentShelfCenterY = parentShelfContainerHeight / 2;
  const topCssValue = parentShelfCenterY - (itemVisualHeight / 2);
  
  let leftOffsetPercentage = 25; 
  if (placedItem.shelfSlot === 'slot2') {
    leftOffsetPercentage = 75; 
  }

  const itemStyle: React.CSSProperties = {
    position: 'absolute',
    top: `${topCssValue}px`,
    left: `${leftOffsetPercentage}%`,
    width: `${itemVisualWidth}px`,
    height: `${itemVisualHeight}px`,
    transform: `translateX(-50%)`, 
    zIndex: isDragging ? 150 : (isSelected ? 110 : 100),
    opacity: isDragging ? 0.4 : 1, // Removed placedItem.isExisting condition for opacity
    cursor: 'grab',
  };

  const removeButtonBaseSize = 16;
  const removeButtonSize = Math.max(8, removeButtonBaseSize * zoomLevel);
  const removeButtonTextBaseSize = 10;
  const removeButtonTextSize = Math.max(5, removeButtonTextBaseSize * zoomLevel);

  const labelBaseFontSize = 8;
  const labelFontSize = Math.max(5, labelBaseFontSize * zoomLevel);

  return (
    <div
      ref={itemRef}
      data-instance-id={placedItem.instanceId}
      data-item-type="item-on-shelf"
      data-shelf-slot={placedItem.shelfSlot}
      className={`group flex items-center justify-center p-0.5 transition-all duration-150 ease-in-out rounded-sm opacity-100
                  ${isSelected ? 'ring-1 ring-sky-400 dark:ring-sky-500 shadow-md' : 'hover:shadow-sm'}`}
      style={itemStyle}
      onClick={handleClick}
      title={`${definition.name}${placedItem.customLabel ? ` (${placedItem.customLabel})` : ''}`}
    >
      <SvgIcon
        className="max-w-full max-h-full object-contain" 
        definitionId={definition.id}
        isPreview={false} 
        portConnectionStates={portConnectionStates}
        isPoEConfigActive={placedItem.isPoEConfigActive}
        colorTheme={placedItem.colorTheme}
      />
      {placedItem.customLabel && (
        <div
            className="absolute bg-black/60 text-white rounded-xs shadow-sm pointer-events-none font-medium"
            style={{
                bottom: `${Math.max(0.5, 1 * zoomLevel)}px`,
                left: `${Math.max(0.5, 1 * zoomLevel)}px`,
                padding: `${0.5 * zoomLevel}px ${1 * zoomLevel}px`,
                fontSize: `${labelFontSize}px`,
                lineHeight: `${labelFontSize * 1.2}px`,
            }}
        >
          {placedItem.customLabel}
        </div>
      )}
      <div
        className="absolute opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{
            top: `${Math.max(0.5, 0.5 * zoomLevel)}px`,
            right: `${Math.max(0.5, 0.5 * zoomLevel)}px`,
        }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            // Removing an item from a shelf is effectively removing it from the rack list for that cabinet
            dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_RACK, payload: { instanceId: placedItem.instanceId, cabinetIdentifier } });
          }}
          className="bg-red-600/70 hover:bg-red-500/80 text-white rounded-full flex items-center justify-center shadow-sm hover:shadow-md focus:outline-none focus:ring-1 focus:ring-red-300"
          style={{
                width: `${removeButtonSize}px`,
                height: `${removeButtonSize}px`,
                fontSize: `${removeButtonTextSize}px`,
                lineHeight: `${removeButtonSize}px`,
            }}
          title={`Remove ${definition.name}`}
        >
          &times;
        </button>
      </div>
    </div>
  );
};
