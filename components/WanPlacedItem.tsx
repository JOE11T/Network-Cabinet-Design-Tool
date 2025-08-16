
import React, {useRef, useEffect} from 'react';
import { useCabinet } from '../hooks/useCabinetStore';
import { PlacedHardwareItem, CabinetActionType, PortDisplayStatus, Connection, PendingConnectionInfo, HardwareItemDefinition, CabinetOrFloor, DraggableHardwareItem, PortType, ItemType, Port, CabinetId, ExternalItems, CableType } from '../types';
import TrashIcon from './icons/TrashIcon'; // Import TrashIcon

export const getPortDisplayStatusForExternalItem = (
  port: Port, 
  itemInstanceId: string,
  definition: HardwareItemDefinition | null,
  allConnections: Connection[],
  pendingConnGlobal?: PendingConnectionInfo,
  getDefById?: (id: string) => HardwareItemDefinition | undefined,
  currentCabinetId?: CabinetOrFloor, 
  itemsCab1?: PlacedHardwareItem[], 
  itemsCab2?: PlacedHardwareItem[],
  externalItems1?: ExternalItems,
  externalItems2?: ExternalItems
): PortDisplayStatus => {
  if (!definition || !currentCabinetId) return { status: 'unknown' };

  if (port.type === 'PassThrough') {
    if (pendingConnGlobal) {
      if (pendingConnGlobal.source.instanceId === itemInstanceId && 
          pendingConnGlobal.source.portId === port.id && 
          pendingConnGlobal.source.cabinetIdentifier === currentCabinetId) {
        return { status: 'pending-source' };
      }
      return { status: 'pending-target-compatible' }; 
    }
    return { status: 'available' }; 
  }


  const connection = allConnections.find(c =>
    (c.source.instanceId === itemInstanceId && c.source.portId === port.id && c.source.cabinetIdentifier === currentCabinetId) ||
    (c.target.instanceId === itemInstanceId && c.target.portId === port.id && c.target.cabinetIdentifier === currentCabinetId)
  );

  if (connection) {
    let isPoeActiveForThisEnd = false;
    if (connection.source.instanceId === itemInstanceId && connection.source.portId === port.id) {
      isPoeActiveForThisEnd = !!connection.source.isPoeActive;
    } else if (connection.target.instanceId === itemInstanceId && connection.target.portId === port.id) {
      isPoeActiveForThisEnd = !!connection.target.isPoeActive;
    }
    return { status: 'connected', isPoeActive: isPoeActiveForThisEnd };
  }

  if (pendingConnGlobal) {
    const { source } = pendingConnGlobal;
    if (source.instanceId === itemInstanceId && source.portId === port.id && source.cabinetIdentifier === currentCabinetId) {
      return { status: 'pending-source' };
    }
    if (getDefById) {
      let sourceItemDef: HardwareItemDefinition | undefined;
      let sourceItems: PlacedHardwareItem[] = [];
      const sourceCabId = source.cabinetIdentifier;

      if (sourceCabId === 'cabinet1' && itemsCab1) sourceItems = itemsCab1;
      else if (sourceCabId === 'cabinet2' && itemsCab2) sourceItems = itemsCab2;
      else if (sourceCabId.startsWith('floor') && externalItems1 && externalItems2) {
          const externals = sourceCabId.endsWith('1') ? externalItems1 : externalItems2;
          sourceItems = externals.floorItems;
      }
      else if (sourceCabId.startsWith('wan-box') && externalItems1 && externalItems2) {
          const externals = sourceCabId.endsWith('1') ? externalItems1 : externalItems2;
          if (externals?.wanAppliance) sourceItems = [externals.wanAppliance];
      }
      else if (sourceCabId.startsWith('vdsl-modem-box') && externalItems1 && externalItems2) {
          const externals = sourceCabId.endsWith('1') ? externalItems1 : externalItems2;
          if (externals?.vdslModemAppliance) sourceItems = [externals.vdslModemAppliance];
      }
      
      const si = sourceItems.find(i => i.instanceId === source.instanceId);
      if(si) sourceItemDef = getDefById(si.definitionId);
      
      const sourcePort = sourceItemDef?.ports.find(p => p.id === source.portId);
      
      if (sourcePort) {
        if ((sourcePort.type === 'SFP+' || sourcePort.type === 'Optical') && (port.type === 'SFP+' || port.type === 'Optical')) {
            return { status: 'pending-target-compatible' };
        }
        if (port.type === sourcePort.type) {
            return { status: 'pending-target-compatible' };
        }
      }
      return { status: 'pending-target-incompatible' };
    }
  }
  return { status: 'available' };
};


interface WanPlacedItemProps {
  placedItem: PlacedHardwareItem;
  cabinetIdentifier: CabinetId;
  zoomLevel: number;
}

const mapPortTypeToCableType = (portType: PortType): CableType | undefined => {
    switch (portType) {
        case 'RJ45': return 'RJ45';
        case 'SFP': case 'SFP+': return 'DAC';
        case 'Optical': return 'OpticalPatch';
        case 'USB': return 'USB';
        case 'RJ11': return 'RJ11Patch';
        case 'PowerInlet': case 'PowerOutlet': return 'GenericPower';
        default: return undefined;
    }
}

const WanPlacedItem: React.FC<WanPlacedItemProps> = ({ placedItem, cabinetIdentifier, zoomLevel }) => {
  const { 
    getDefinitionById, 
    getPortById,
    dispatch, 
    selectedItemInstanceId, 
    selectedItemCabinetIdentifier,
    connections,
    pendingConnection,
    itemsCabinet1,
    itemsCabinet2,
    externalItems1,
    externalItems2,
  } = useCabinet();
  const definition = getDefinitionById(placedItem.definitionId);
  const itemRef = useRef<HTMLDivElement>(null);
  const fullCabinetIdentifier: CabinetOrFloor = cabinetIdentifier === 'cabinet1' ? 'wan-box1' : 'wan-box2';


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
        clickedPortElement = clickedPortElement.parentNode as HTMLElement;
      }
      
      if (portIdFromSVG) {
        event.stopPropagation();
        const targetPortDef = getPortById(definition, portIdFromSVG);
        if (!targetPortDef) return;

        if (pendingConnection) {
          const sourceCabId = pendingConnection.source.cabinetIdentifier;
          let sourceItemsArray: PlacedHardwareItem[] = [];
          if (sourceCabId === 'cabinet1') sourceItemsArray = itemsCabinet1;
          else if (sourceCabId === 'cabinet2') sourceItemsArray = itemsCabinet2;
          else if (sourceCabId.startsWith('floor')) sourceItemsArray = sourceCabId.endsWith('1') ? externalItems1.floorItems : externalItems2.floorItems;
          else if (sourceCabId.startsWith('wan-box')) {
            const externals = sourceCabId.endsWith('1') ? externalItems1 : externalItems2;
            if(externals.wanAppliance) sourceItemsArray = [externals.wanAppliance];
          } else if (sourceCabId.startsWith('vdsl-modem-box')) {
            const externals = sourceCabId.endsWith('1') ? externalItems1 : externalItems2;
            if(externals.vdslModemAppliance) sourceItemsArray = [externals.vdslModemAppliance];
          }
          
          const sourcePlacedDefItem = sourceItemsArray.find(i => i.instanceId === pendingConnection.source.instanceId);
          const sourceDef = sourcePlacedDefItem ? getDefinitionById(sourcePlacedDefItem.definitionId) : undefined;
          const sourcePort = sourceDef ? getPortById(sourceDef, pendingConnection.source.portId) : undefined;
          
          if(!sourcePort) {
            dispatch({ type: CabinetActionType.CANCEL_CONNECTION });
            return;
          }

          let cableType = mapPortTypeToCableType(targetPortDef.type);
          if(!cableType) cableType = 'RJ45';

          dispatch({
            type: CabinetActionType.COMPLETE_CONNECTION,
            payload: { target: { instanceId: placedItem.instanceId, portId: portIdFromSVG, cabinetIdentifier: fullCabinetIdentifier }, cableType },
          });
        } else {
          dispatch({
            type: CabinetActionType.START_CONNECTION,
            payload: { sourcePoint: { instanceId: placedItem.instanceId, portId: portIdFromSVG, cabinetIdentifier: fullCabinetIdentifier } },
          });
        }
      }
    };
    
    currentItemDiv.addEventListener('click', handlePortClick);
    return () => {
      currentItemDiv.removeEventListener('click', handlePortClick);
    };
  }, [
    definition, placedItem.instanceId, fullCabinetIdentifier, pendingConnection, dispatch,
    getDefinitionById, getPortById, connections, itemsCabinet1, itemsCabinet2, externalItems1, externalItems2
  ]);


  if (!definition) return null;

  const SvgIcon = definition.frontSvg;
  const isSelected = selectedItemInstanceId === placedItem.instanceId && selectedItemCabinetIdentifier === fullCabinetIdentifier;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch({ type: CabinetActionType.SELECT_ITEM, payload: { instanceId: placedItem.instanceId, cabinetIdentifier: fullCabinetIdentifier } });
  };

  const portConnectionStates: { [portId: string]: PortDisplayStatus } = {};
  if (definition.ports) {
    definition.ports.forEach(portDef => { 
      portConnectionStates[portDef.id] = getPortDisplayStatusForExternalItem(
        portDef, 
        placedItem.instanceId,
        definition,
        connections,
        pendingConnection,
        getDefinitionById,
        fullCabinetIdentifier,
        itemsCabinet1,
        itemsCabinet2,
        externalItems1,
        externalItems2
      );
    });
  }
  
  const labelBaseFontSize = 10 * 0.8; 
  const labelFontSize = Math.max(6, labelBaseFontSize * zoomLevel);
  const labelPaddingBase = { x: 1.5, y: 0.3 };
  const labelPaddingX = Math.max(0.8, labelPaddingBase.x * zoomLevel);
  const labelPaddingY = Math.max(0.4, labelPaddingBase.y * zoomLevel);

  const removeButtonBaseSize = 16; // Adjusted for smaller icon
  const removeButtonSize = Math.max(8, removeButtonBaseSize * zoomLevel);

  const existingBadgeBaseSize = 10 * 0.7;
  const existingBadgeSize = Math.max(5, existingBadgeBaseSize * zoomLevel);

  let itemClasses = `relative group w-full h-full flex items-center justify-center p-1 transition-all duration-150 ease-in-out rounded-lg opacity-100`;
  if (isSelected) {
    itemClasses += " ring-2 ring-sky-400 dark:ring-sky-500 shadow-xl";
  } else {
    itemClasses += " hover:shadow-lg";
  }

  return (
    <div
      ref={itemRef}
      data-instance-id={placedItem.instanceId}
      data-item-type={`wan-item-${cabinetIdentifier}`}
      className={itemClasses}
      style={{ 
        zIndex: 10,
        padding: `${Math.max(1, 3 * zoomLevel)}px`
      }}
      onClick={handleClick}
      title={`${definition.name}${placedItem.customLabel ? ` (${placedItem.customLabel})` : ''}${placedItem.isExisting ? ' [EXISTING]' : ''}`}
    >
      <SvgIcon
        className="max-w-full max-h-full object-contain"
        definitionId={definition.id}
        isPreview={false} 
        portConnectionStates={portConnectionStates}
      />
      {placedItem.customLabel && (
        <div 
            className="absolute bg-black/70 text-white rounded-sm shadow-sm pointer-events-none font-medium"
            style={{
                bottom: `${Math.max(1, 1 * zoomLevel)}px`,
                left: `${Math.max(1, 1 * zoomLevel)}px`,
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
            top: `${Math.max(1, 0.5 * zoomLevel)}px`,
            left: `${Math.max(1, 0.5 * zoomLevel)}px`,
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
            top: `${Math.max(1, 1 * zoomLevel)}px`,
            right: `${Math.max(1, 1 * zoomLevel)}px`,
        }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_WAN_BOX, payload: { instanceId: placedItem.instanceId } });
          }}
          className="bg-red-600/80 hover:bg-red-500/90 text-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg focus:outline-none focus:ring-1 focus:ring-red-400 focus:ring-offset-1 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800"
          style={{
                width: `${removeButtonSize}px`,
                height: `${removeButtonSize}px`,
            }}
          title={`Remove ${definition.name}`}
        >
          <TrashIcon className="w-2/3 h-2/3" />
        </button>
      </div>
    </div>
  );
};

export default WanPlacedItem;
