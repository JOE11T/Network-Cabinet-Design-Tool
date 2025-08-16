

import React, { useRef, useEffect, useCallback } from 'react';
import { useDrag, useDrop, XYCoord } from 'react-dnd';
import { useCabinet } from '../hooks/useCabinetStore';
import { PlacedHardwareItem, CabinetActionType, DraggableHardwareItem, ItemType, HardwareItemDefinition, Port, Connection, PendingConnectionInfo, PortDisplayStatus, ConnectionPoint, CableType, PortType, CabinetOrFloor } from '../types';
import { RACK_UNIT_HEIGHT_PX, DRAG_ITEM_TYPE, ACTIVE_DEVICE_TYPES } from '../constants';
import { ItemOnShelf } from './ItemOnShelf'; 
import TrashIcon from './icons/TrashIcon'; // Import TrashIcon

// Function to determine port connection status
const getPortDisplayStatus = (
  portDef: Port, 
  placedItem: PlacedHardwareItem,
  itemDefinition: HardwareItemDefinition,
  cabinetIdentifier: CabinetOrFloor,
  allConnections: Connection[],
  pendingConnGlobal?: PendingConnectionInfo,
  getDefById?: (id: string) => HardwareItemDefinition | undefined,
  viewMode?: 'front' | 'rear', 
  itemsCab1?: PlacedHardwareItem[],
  itemsCab2?: PlacedHardwareItem[],
  externalItems1?: PlacedHardwareItem[],
  externalItems2?: PlacedHardwareItem[],
  wanAppliance1?: PlacedHardwareItem,
  wanAppliance2?: PlacedHardwareItem,
  vdslModemAppliance1?: PlacedHardwareItem,
  vdslModemAppliance2?: PlacedHardwareItem
): PortDisplayStatus => {
  const itemInstanceId = placedItem.instanceId;
  const isFloatingItem = placedItem.xPositionPx !== undefined && placedItem.yPositionPx !== undefined;

  let portIsEffectivelyVisible = false;
  if (isFloatingItem || portDef.type === 'PassThrough' || itemDefinition.type === 'cable-management' || itemDefinition.type === 'cable-organizer' || cabinetIdentifier === 'floorplan') {
      portIsEffectivelyVisible = true;
  } else if (itemDefinition.depth === 'rear-pdu') {
      const orientation = placedItem.pduSocketOrientation || 'rear-cabinet'; 
      if (orientation === 'rear-cabinet') {
        portIsEffectivelyVisible = (viewMode === 'rear' && portDef.side === 'front') || 
                                   (viewMode === 'front' && portDef.side === 'rear');
      } else { 
        portIsEffectivelyVisible = (viewMode === 'front' && portDef.side === 'front') ||
                                   (viewMode === 'rear' && portDef.side === 'rear');
      }
  } else if (itemDefinition.depth === 'shallow') {
      portIsEffectivelyVisible = portDef.side === 'front'; 
  } else { 
      portIsEffectivelyVisible = portDef.side === viewMode;
  }


  if (!portIsEffectivelyVisible) {
      return { status: 'disabled' };
  }

  if (portDef.type === 'PassThrough') {
    if (pendingConnGlobal) {
      if (pendingConnGlobal.source.instanceId === itemInstanceId && 
          pendingConnGlobal.source.portId === portDef.id && 
          pendingConnGlobal.source.cabinetIdentifier === cabinetIdentifier) {
        return { status: 'pending-source' };
      }
      return { status: 'pending-target-compatible' }; 
    }
    return { status: 'available' }; 
  }


  const connection = allConnections.find(c =>
    (c.source.instanceId === itemInstanceId && c.source.portId === portDef.id && c.source.cabinetIdentifier === cabinetIdentifier) ||
    (c.target.instanceId === itemInstanceId && c.target.portId === portDef.id && c.target.cabinetIdentifier === cabinetIdentifier)
  );

  if (connection) {
    let isPoeActiveForThisEnd = false;
    if (connection.source.instanceId === itemInstanceId && connection.source.portId === portDef.id && connection.source.cabinetIdentifier === cabinetIdentifier) {
      isPoeActiveForThisEnd = !!connection.source.isPoeActive;
    } else if (connection.target.instanceId === itemInstanceId && connection.target.portId === portDef.id && connection.target.cabinetIdentifier === cabinetIdentifier) {
      isPoeActiveForThisEnd = !!connection.target.isPoeActive;
    }
    return { status: 'connected', isPoeActive: isPoeActiveForThisEnd };
  }

  if (pendingConnGlobal) {
    const { source } = pendingConnGlobal;
    if (source.instanceId === itemInstanceId && source.portId === portDef.id && source.cabinetIdentifier === cabinetIdentifier) {
      return { status: 'pending-source' };
    }
    if (getDefById) {
      let sourceItemArray: PlacedHardwareItem[] = [];
        if (source.cabinetIdentifier === 'cabinet1' && itemsCab1) sourceItemArray = itemsCab1;
        else if (source.cabinetIdentifier === 'cabinet2' && itemsCab2) sourceItemArray = itemsCab2;
        else if (source.cabinetIdentifier.startsWith('floor')) {
            const externals = source.cabinetIdentifier.endsWith('1') && externalItems1 ? externalItems1 : externalItems2;
            if(externals) sourceItemArray = externals;
        }
        else if (source.cabinetIdentifier.startsWith('wan-box')) {
            const wanApp = source.cabinetIdentifier.endsWith('1') ? wanAppliance1 : wanAppliance2;
            if (wanApp) sourceItemArray = [wanApp];
        }
        else if (source.cabinetIdentifier.startsWith('vdsl-modem-box')) {
            const modemApp = source.cabinetIdentifier.endsWith('1') ? vdslModemAppliance1 : vdslModemAppliance2;
            if (modemApp) sourceItemArray = [modemApp];
        }
        
      const sourcePlacedItem = sourceItemArray.find(i => i.instanceId === source.instanceId);
      const sourceDef = sourcePlacedItem ? getDefById(sourcePlacedItem.definitionId) : undefined;
      const sourcePort = sourceDef?.ports.find(p => p.id === source.portId);

      if (sourcePort) {
        if ((sourcePort.type === 'SFP+' || sourcePort.type === 'Optical') && (portDef.type === 'SFP+' || portDef.type === 'Optical')) {
            return { status: 'pending-target-compatible' };
        }
        if (portDef.type === sourcePort.type) {
            return { status: 'pending-target-compatible' };
        }
      }
      return { status: 'pending-target-incompatible' };
    }
  }
  return { status: 'available' };
};

const getPortByIdFromDefinition = (definition?: HardwareItemDefinition, portId?: string): Port | undefined => {
  if (!definition || !portId) return undefined;
  return definition.ports.find(p => p.id === portId);
};

function mapPortTypeToCableType(portType: PortType): CableType | undefined {
    switch (portType) {
        case 'RJ45': return 'RJ45';
        case 'SFP': 
        case 'SFP+': return 'DAC';
        case 'Optical': return 'OpticalPatch';
        case 'USB': return 'USB';
        case 'RJ11': return 'RJ11Patch';
        case 'PassThrough': return undefined; 
        default: return undefined;
    }
}

interface RackPlacedItemProps {
  placedItem: PlacedHardwareItem;
  zIndex: number;
  cabinetIdentifier: CabinetOrFloor;
  zoomLevel: number;
}

const RackPlacedItem: React.FC<RackPlacedItemProps> = ({ placedItem, zIndex, cabinetIdentifier, zoomLevel }) => {
  const {
    getDefinitionById,
    dispatch,
    selectedItemInstanceId,
    selectedItemCabinetIdentifier,
    viewMode,
    connections,
    pendingConnection,
    itemsCabinet1,
    itemsCabinet2,
    externalItems1,
    externalItems2,
    draggedItemInstanceId: draggedItemInstanceIdGlobal,
    cabinet1Name, cabinet1MountingType, cabinetSizeU,
    cabinet2Name, cabinet2MountingType, cabinet2SizeU,
  } = useCabinet();
  const definition = getDefinitionById(placedItem.definitionId);
  const itemDivRef = useRef<HTMLDivElement>(null);

  const isFloating = (placedItem.xPositionPx !== undefined && placedItem.yPositionPx !== undefined) || cabinetIdentifier === 'floorplan';
  const isSelected = selectedItemInstanceId === placedItem.instanceId && selectedItemCabinetIdentifier === cabinetIdentifier;


  const [{ isDraggingActual }, drag] = useDrag(() => {
    let dragItemPayload: DraggableHardwareItem;

    if (isFloating) {
      dragItemPayload = {
        id: definition?.id || 'unknown-floating-def', 
        instanceId: placedItem.instanceId,
        type: ItemType.HARDWARE,
        itemTypeMarker: 'EXISTING_FLOATING_ITEM',
        sourceCabinet: cabinetIdentifier,
        currentX: placedItem.xPositionPx,
        currentY: placedItem.yPositionPx,
      };
    } else { 
      dragItemPayload = {
        id: definition?.id || 'unknown-u-slotted-def',
        instanceId: placedItem.instanceId,
        currentUPosition: placedItem.uPosition,
        type: ItemType.HARDWARE,
        sourceCabinet: cabinetIdentifier,
        itemTypeMarker: 'EXISTING_U_SLOTTED_ITEM',
      };
    }
    return {
      type: DRAG_ITEM_TYPE,
      item: dragItemPayload,
      collect: (monitor) => ({
        isDraggingActual: monitor.isDragging(),
      }),
      end: (item, monitor) => {
        if (draggedItemInstanceIdGlobal === placedItem.instanceId) {
          dispatch({ type: CabinetActionType.CLEAR_DRAGGED_ITEM });
        }
      },
    };
  }, [placedItem, definition, cabinetIdentifier, dispatch, draggedItemInstanceIdGlobal, isFloating]);

  const [{ isOverShelf, canDropOnShelf }, dropOnShelfTarget] = useDrop(() => ({
    accept: DRAG_ITEM_TYPE,
    canDrop: (draggedDraggableItem: DraggableHardwareItem, monitor) => {
      if (!definition || definition.type !== 'rack-shelf') return false; 
      const draggedItemDefinition = getDefinitionById(draggedDraggableItem.id);
      if (!draggedItemDefinition || draggedItemDefinition.sizeU !== undefined) return false;
      if (draggedItemDefinition.type === 'rack-shelf') return false;
      if (draggedDraggableItem.instanceId === placedItem.instanceId) return false;

      const itemsOnThisShelf = (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2')
        ? (cabinetIdentifier === 'cabinet1' ? itemsCabinet1 : itemsCabinet2).filter(itm => itm.onShelfInstanceId === placedItem.instanceId)
        : [];

      if (draggedDraggableItem.instanceId && itemsOnThisShelf.some(i => i.instanceId === draggedDraggableItem.instanceId)) {
        return true; 
      }
      
      const targetRect = itemDivRef.current?.getBoundingClientRect();
      const clientOffset = monitor.getClientOffset();
      if (!targetRect || !clientOffset) return false; 

      const relativeX = clientOffset.x - targetRect.left;
      const targetSlot = (relativeX < targetRect.width / 2) ? 'slot1' : 'slot2';
      
      const isSlotOccupied = itemsOnThisShelf.some(itm => itm.shelfSlot === targetSlot);
      
      return !isSlotOccupied || itemsOnThisShelf.length < 2 ;
    },
    drop: (draggedDraggableItem: DraggableHardwareItem, monitor) => {
        if (!definition || definition.type !== 'rack-shelf' || !(cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2')) return;
        const draggedItemDefinition = getDefinitionById(draggedDraggableItem.id);
        if (!draggedItemDefinition) return;

        const targetRect = itemDivRef.current?.getBoundingClientRect();
        const clientOffset = monitor.getClientOffset();
        if (!targetRect || !clientOffset) return;

        const relativeX = clientOffset.x - targetRect.left;
        const targetSlot = (relativeX < targetRect.width / 2) ? 'slot1' : 'slot2';
        
        const itemsOnThisShelf = (cabinetIdentifier === 'cabinet1' ? itemsCabinet1 : itemsCabinet2)
            .filter(itm => itm.onShelfInstanceId === placedItem.instanceId);
        const slotOccupant = itemsOnThisShelf.find(itm => itm.shelfSlot === targetSlot);

        if (slotOccupant && slotOccupant.instanceId !== draggedDraggableItem.instanceId) {
            console.warn(`Slot ${targetSlot} on shelf ${placedItem.instanceId} is already occupied by ${slotOccupant.instanceId}.`);
            return; 
        }

        dispatch({
            type: CabinetActionType.PLACE_ITEM_ON_SHELF,
            payload: {
                definitionId: draggedDraggableItem.id,
                shelfInstanceId: placedItem.instanceId,
                shelfSlot: targetSlot,
                cabinetIdentifier: cabinetIdentifier,
                existingInstanceId: draggedDraggableItem.instanceId,
                sourceCabinet: draggedDraggableItem.sourceCabinet,
                sourceUPosition: draggedDraggableItem.currentUPosition,
                sourceShelfInstanceId: draggedDraggableItem.currentOnShelfInstanceId,
                sourceShelfSlot: draggedDraggableItem.currentShelfSlot,
            }
        });
    },
    collect: (monitor) => ({
        isOverShelf: monitor.isOver() && monitor.canDrop(),
        canDropOnShelf: monitor.canDrop(),
    }),
  }), [definition, placedItem.instanceId, cabinetIdentifier, itemsCabinet1, itemsCabinet2, getDefinitionById, dispatch]);

  drag(itemDivRef); 
  if (definition?.type === 'rack-shelf') {
      dropOnShelfTarget(itemDivRef); 
  }


  const handleItemDivClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (cabinetIdentifier === 'floorplan' && definition?.type === 'cabinet' && placedItem.sourceCabinetId) {
      dispatch({ type: CabinetActionType.SELECT_CABINET_FOR_DETAILS, payload: { cabinetIdentifier: placedItem.sourceCabinetId } });
    } else {
      dispatch({ type: CabinetActionType.SELECT_ITEM, payload: { instanceId: placedItem.instanceId, cabinetIdentifier } });
    }
  }, [dispatch, placedItem.instanceId, placedItem.sourceCabinetId, cabinetIdentifier, definition?.type]);


  useEffect(() => {
    const currentItemDiv = itemDivRef.current;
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
        if (definition.type === 'rack-shelf' || definition.type === 'cabinet') { 
          event.stopPropagation(); 
          return;
        }

        const targetPortDef = getPortByIdFromDefinition(definition, portIdFromSVG);
        if (!targetPortDef) return;

        let isPortOnVisibleSide = false;
        const isItemFloating = placedItem.xPositionPx !== undefined && placedItem.yPositionPx !== undefined;

        if (definition.type === 'cable-management' || definition.type === 'cable-organizer' || targetPortDef.type === 'PassThrough' || isItemFloating || cabinetIdentifier === 'floorplan') {
             isPortOnVisibleSide = true; 
        } else if (definition.depth === 'rear-pdu') {
            const orientation = placedItem.pduSocketOrientation || 'rear-cabinet';
            if (orientation === 'rear-cabinet') {
              isPortOnVisibleSide = (viewMode === 'rear' && targetPortDef.side === 'front') || 
                                    (viewMode === 'front' && targetPortDef.side === 'rear');
            } else { 
              isPortOnVisibleSide = (viewMode === 'front' && targetPortDef.side === 'front') ||
                                    (viewMode === 'rear' && targetPortDef.side === 'rear');
            }
        } else if (definition.depth === 'shallow') {
            isPortOnVisibleSide = targetPortDef.side === 'front'; 
        } else { 
            isPortOnVisibleSide = targetPortDef.side === viewMode;
        }


        if (!isPortOnVisibleSide) {
            return; 
        }

        const existingConnection = connections.find(conn =>
            (conn.source.instanceId === placedItem.instanceId && conn.source.portId === portIdFromSVG && conn.source.cabinetIdentifier === cabinetIdentifier) ||
            (conn.target.instanceId === placedItem.instanceId && conn.target.portId === portIdFromSVG && conn.target.cabinetIdentifier === cabinetIdentifier)
        );
        
        if (existingConnection && targetPortDef.type !== 'PassThrough') {
            dispatch({ type: CabinetActionType.SELECT_CONNECTION, payload: { connectionId: existingConnection.id } });
            dispatch({ type: CabinetActionType.SET_HIGHLIGHTED_CABLE_PATH, payload: { connectionId: existingConnection.id } });
            return; 
        }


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
            if (externals.wanAppliance) sourceItemsArray = [externals.wanAppliance];
          } else if (sourceCabId.startsWith('vdsl-modem-box')) {
            const externals = sourceCabId.endsWith('1') ? externalItems1 : externalItems2;
            if (externals.vdslModemAppliance) sourceItemsArray = [externals.vdslModemAppliance];
          }
          
          const sourcePlacedDefItem = sourceItemsArray.find(i => i.instanceId === pendingConnection.source.instanceId);
          const sourceDef = sourcePlacedDefItem ? getDefinitionById(sourcePlacedDefItem.definitionId) : undefined;
          const sourcePort = getPortByIdFromDefinition(sourceDef, pendingConnection.source.portId);
          
          if (!sourcePort) {
            dispatch({ type: CabinetActionType.CANCEL_CONNECTION });
            return;
          }

          let decidedCableType: CableType | undefined = pendingConnection.preferredCableType;
          
          if (sourcePort.isPowerPort && targetPortDef.isPowerPort) {
             if ((sourcePort.type === 'PowerOutlet' && targetPortDef.type === 'PowerInlet') ||
                 (sourcePort.type === 'PowerInlet' && targetPortDef.type === 'PowerOutlet')) {
                 decidedCableType = 'GenericPower';
             } else {
                 dispatch({ type: CabinetActionType.CANCEL_CONNECTION }); return;
             }
          } else if (targetPortDef.type === 'PassThrough') { 
            decidedCableType = pendingConnection.preferredCableType; 
          } else if (!decidedCableType) { 
            if (sourcePort.type === 'RJ11' && targetPortDef.type === 'RJ11') decidedCableType = 'RJ11Patch';
            else if ((sourcePort.type === 'SFP' || sourcePort.type === 'SFP+') && (targetPortDef.type === 'SFP' || targetPortDef.type === 'SFP+')) decidedCableType = 'DAC';
            else if (sourcePort.type === 'USB' && targetPortDef.type === 'USB') decidedCableType = 'USB';
            else if (sourcePort.type === 'RJ45' && targetPortDef.type === 'RJ45') decidedCableType = 'RJ45';
            else if ((sourcePort.type === 'Optical' || sourcePort.type === 'SFP+') && (targetPortDef.type === 'Optical' || targetPortDef.type === 'SFP+')) decidedCableType = 'OpticalPatch';
            else if (sourcePort.type === 'PassThrough') { 
                decidedCableType = mapPortTypeToCableType(targetPortDef.type);
            }
            else if (sourcePort.type !== targetPortDef.type) {
              dispatch({type: CabinetActionType.CANCEL_CONNECTION }); return;
            } else {
              decidedCableType = mapPortTypeToCableType(sourcePort.type);
            }
          }
          if(!decidedCableType && !(sourcePort.isPowerPort && targetPortDef.isPowerPort)) {
             decidedCableType = 'RJ45'; 
          }
          if(!decidedCableType){ dispatch({type: CabinetActionType.CANCEL_CONNECTION }); return;}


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
    definition, 
    placedItem.instanceId, 
    placedItem.pduSocketOrientation, 
    placedItem.xPositionPx, 
    placedItem.yPositionPx, 
    cabinetIdentifier, 
    pendingConnection, 
    dispatch, 
    viewMode,
    itemsCabinet1, itemsCabinet2, externalItems1, externalItems2, getDefinitionById,
    connections 
  ]);


  if (!definition) return null;
  if (!isFloating && !placedItem.uPosition && definition.type !== 'rack-shelf') return null; 
  if (definition.type === 'rack-shelf' && !placedItem.uPosition) return null; 


  let SvgIconToRender;
  const svgProps: any = {
    className: "w-full h-full object-cover rounded-md",
    definitionId: definition.id,
    portConnectionStates: {},
    colorTheme: placedItem.colorTheme,
    isPoEConfigActive: placedItem.isPoEConfigActive,
  };
  
  if (cabinetIdentifier === 'floorplan' && placedItem.sourceCabinetId) {
      SvgIconToRender = definition.paletteSvg || definition.frontSvg;
      if (placedItem.sourceCabinetId === 'cabinet1') {
          svgProps.name = cabinet1Name;
          svgProps.sizeU = cabinetSizeU;
          svgProps.mountingType = cabinet1MountingType;
      } else if (placedItem.sourceCabinetId === 'cabinet2') {
          svgProps.name = cabinet2Name;
          svgProps.sizeU = cabinet2SizeU;
          svgProps.mountingType = cabinet2MountingType;
      }
  } else if (isFloating && cabinetIdentifier !== 'floorplan') {
      SvgIconToRender = definition.paletteSvg || definition.frontSvg; 
  } else if (definition.depth === 'rear-pdu') {
    const orientation = placedItem.pduSocketOrientation || 'rear-cabinet';
    if (orientation === 'rear-cabinet') {
      SvgIconToRender = viewMode === 'rear' ? definition.frontSvg : (definition.rearSvg || definition.frontSvg);
    } else { 
      SvgIconToRender = viewMode === 'front' ? definition.frontSvg : (definition.rearSvg || definition.frontSvg);
    }
  } else if (definition.depth === 'shallow') {
    SvgIconToRender = definition.frontSvg; 
  } else { 
    SvgIconToRender = (viewMode === 'rear' && definition.rearSvg) ? definition.rearSvg : definition.frontSvg;
  }

  const portConnectionStates: { [portId: string]: PortDisplayStatus } = {};
  if (definition.ports) {
    definition.ports.forEach(port => {
        portConnectionStates[port.id] = getPortDisplayStatus(
          port,
          placedItem, 
          definition,
          cabinetIdentifier,
          connections,
          pendingConnection,
          getDefinitionById,
          viewMode, 
          itemsCabinet1,
          itemsCabinet2,
          externalItems1.floorItems,
          externalItems2.floorItems,
          externalItems1.wanAppliance,
          externalItems2.wanAppliance,
          externalItems1.vdslModemAppliance,
          externalItems2.vdslModemAppliance
        );
    });
  }
  svgProps.portConnectionStates = portConnectionStates;


  const labelBaseFontSize = 10;
  const labelFontSize = Math.max(isFloating ? 6 : 8, (isFloating ? labelBaseFontSize * 0.7 : labelBaseFontSize) * zoomLevel);
  const labelPaddingBase = { x: isFloating ? 1 : 2, y: isFloating ? 0.25 : 0.5 };
  const labelPaddingX = Math.max(0.5, labelPaddingBase.x * zoomLevel);
  const labelPaddingY = Math.max(0.25, labelPaddingBase.y * zoomLevel);

  const removeButtonBaseSize = isFloating ? 14 : 20; // Slightly smaller remove button for floating items
  const removeButtonSize = Math.max(isFloating ? 7 : 10, removeButtonBaseSize * zoomLevel);

  const existingBadgeBaseSize = isFloating ? 6 : 8;
  const existingBadgeSize = Math.max(isFloating ? 4 : 6, existingBadgeBaseSize * zoomLevel);

  const itemsOnThisShelf = (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2')
    ? (cabinetIdentifier === 'cabinet1' ? itemsCabinet1 : itemsCabinet2).filter(itm => itm.onShelfInstanceId === placedItem.instanceId)
    : [];

  const floatingItemBaseSize = cabinetIdentifier === 'floorplan' ? 80 : 20;
  const itemStyle: React.CSSProperties = {
    position: 'absolute',
    width: isFloating ? `${floatingItemBaseSize * zoomLevel}px` : '100%',
    height: isFloating ? `${floatingItemBaseSize * zoomLevel}px` : `${(definition.sizeU || 1) * RACK_UNIT_HEIGHT_PX * zoomLevel}px`,
    top: isFloating ? `${placedItem.yPositionPx! * zoomLevel}px` : `${(placedItem.uPosition! - 1) * RACK_UNIT_HEIGHT_PX * zoomLevel}px`,
    left: isFloating ? `${placedItem.xPositionPx! * zoomLevel}px` : '0',
    zIndex: isDraggingActual ? 100 : (isSelected ? zIndex + 5 : zIndex),
  };
  
  const removeButtonContainerTop = isFloating ? `${-removeButtonSize / 2.5}px` : `${Math.max(1, 1.5 * zoomLevel)}px`; // Adjusted for smaller trash icon
  const removeButtonContainerRight = isFloating ? `${-removeButtonSize / 2.5}px` : `${Math.max(1, 1.5 * zoomLevel)}px`;


  return (
    <div
      ref={itemDivRef}
      data-instance-id={placedItem.instanceId}
      className={`absolute group transition-all duration-150 ease-in-out opacity-100
                  ${isDraggingActual ? 'opacity-30' : ''}
                  ${isSelected ? `ring-2 ${isFloating ? 'ring-offset-1 ring-offset-slate-800/50 ring-sky-300' : 'ring-sky-400'} shadow-xl` : 'hover:shadow-lg'}
                  ${isOverShelf && canDropOnShelf ? 'bg-green-500/30' : (isOverShelf && !canDropOnShelf ? 'bg-red-500/30' : '')}
                  ${isFloating ? 'rounded-lg' : 'rounded-md'}
                  `}
      style={itemStyle}
      onClick={handleItemDivClick} 
      title={`${definition.name}${placedItem.customLabel ? ` (${placedItem.customLabel})` : ''}${!isFloating && definition.sizeU ? ` - ${definition.sizeU}U` : ''}${definition.canBePoE ? (placedItem.isPoEConfigActive ? ' (PoE Cfg Active)' : ' (PoE Cfg Inactive)') : ''}${placedItem.isExisting ? ' [EXISTING]' : ''}${!isFloating ? ` - View: ${viewMode}`: ''}`}
    >
      <SvgIconToRender {...svgProps} />
      {definition.type === 'rack-shelf' && itemsOnThisShelf.map(itemOnShelf => {
        const itemOnShelfDef = getDefinitionById(itemOnShelf.definitionId);
        if (!itemOnShelfDef) return null;
        return (
          <ItemOnShelf
            key={itemOnShelf.instanceId}
            placedItem={itemOnShelf}
            definition={itemOnShelfDef}
            parentShelfItem={placedItem}
            parentShelfDefinition={definition}
            cabinetIdentifier={cabinetIdentifier as 'cabinet1' | 'cabinet2'}
            zoomLevel={zoomLevel}
          />
        );
      })}
      {placedItem.customLabel && !isFloating && (
        <div
            className="absolute bg-black/70 text-white rounded-sm shadow-sm pointer-events-none font-medium"
            style={{
                bottom: `${Math.max(1, 1.5 * zoomLevel)}px`,
                left: `${Math.max(1, 1.5 * zoomLevel)}px`,
                fontSize: `${labelFontSize}px`,
                padding: `${labelPaddingY}px ${labelPaddingX}px`,
            }}
        >
          {placedItem.customLabel}
        </div>
      )}
      {placedItem.isExisting && (
        <div
          className="absolute bg-orange-500/80 text-white rounded-full shadow-sm pointer-events-none font-bold flex items-center justify-center"
          style={{
            top: `${Math.max(1, (isFloating ? 0.5 : 2) * zoomLevel)}px`,
            left: `${Math.max(1, (isFloating ? 0.5 : 2) * zoomLevel)}px`,
            width: `${existingBadgeSize * 2}px`,
            height: `${existingBadgeSize * 2}px`,
            fontSize: `${existingBadgeSize}px`,
            lineHeight: `${existingBadgeSize * 2}px`,
          }}
          title="Existing Equipment"
        >
          E
        </div>
      )}
      <div
        className="absolute opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{
            top: removeButtonContainerTop,
            right: removeButtonContainerRight,
        }}
      >
        <button
            onClick={(e) => {
                e.stopPropagation();
                if (cabinetIdentifier === 'floorplan') {
                    dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_FLOOR_PLAN, payload: { instanceId: placedItem.instanceId } });
                } else if (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2') {
                    dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_RACK, payload: { instanceId: placedItem.instanceId, cabinetIdentifier } });
                }
            }}
            className="bg-red-600/80 hover:bg-red-500/90 text-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg focus:outline-none focus:ring-1 focus:ring-red-400 focus:ring-offset-1 focus:ring-offset-slate-800"
            style={{
                width: `${removeButtonSize}px`,
                height: `${removeButtonSize}px`,
            }}
            title="Remove item"
        >
          <TrashIcon className="w-2/3 h-2/3" />
        </button>
      </div>
    </div>
  );
};

export default RackPlacedItem;
