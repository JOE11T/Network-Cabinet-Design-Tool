

import React, { createContext, useReducer, useContext, useCallback, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  CabinetState,
  CabinetAction,
  CabinetActionType,
  CabinetContextType,
  PlacedHardwareItem,
  HardwareItemDefinition,
  CabinetSizeU,
  Connection,
  Port,
  CableType,
  ConnectionPoint,
  PendingConnectionInfo,
  CabinetOrFloor,
  ItemColorTheme,
  BulkConnectionParameter,
  ManagementInfo,
  RackAnnotation,
  CabinetMountingType,
  PowerSocketType,
  AppMode, 
  ExternalItems,
  CabinetId,
  PortType,
  DisplayMode,
} from '../types';
import { INITIAL_HARDWARE_DEFINITIONS, DEFAULT_CABINET_SIZE, CABINET_SIZES, ACTIVE_DEVICE_TYPES } from '../constants';
import GenericDeviceIcon from '../components/icons/GenericDeviceIcon';

let systemPreferredTheme: 'light' | 'dark' = 'light'; // Default fallback
if (typeof window !== 'undefined' && window.matchMedia) {
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    systemPreferredTheme = 'dark';
  }
}

// Define initial checklist items and their default completion status
const initialChecklistItems = [
  { id: 'cl-add-core-hw', completed: false },
  { id: 'cl-connect-wan-uplinks', completed: false },
  { id: 'cl-detail-wan-config', completed: false },
  { id: 'cl-config-lan-dhcp', completed: false },
  { id: 'cl-place-remaining-hw', completed: false },
  { id: 'cl-connect-devices-patching', completed: false },
  { id: 'cl-detail-device-configs', completed: false },
  { id: 'cl-power-cabling', completed: false },
  { id: 'cl-review-annotate', completed: false },
];

const initialChecklistStatus: Record<string, boolean> = initialChecklistItems.reduce((acc, item) => {
  acc[item.id] = item.completed;
  return acc;
}, {} as Record<string, boolean>);


const initialExternalItems: ExternalItems = {
  wanAppliance: undefined,
  vdslModemAppliance: undefined,
  floorItems: [],
};

const initialState: CabinetState = {
  cabinet1Name: "Cabinet 1",
  cabinetSizeU: DEFAULT_CABINET_SIZE,
  cabinet1MountingType: 'wall',
  itemsCabinet1: [],
  externalItems1: { ...initialExternalItems },

  isCabinet2Enabled: false,
  cabinet2Name: "Cabinet 2",
  cabinet2SizeU: DEFAULT_CABINET_SIZE,
  cabinet2MountingType: 'wall',
  itemsCabinet2: [],
  externalItems2: { ...initialExternalItems },

  selectedItemInstanceId: undefined,
  selectedItemCabinetIdentifier: undefined,
  selectedDefinitionIdForPreview: undefined,
  selectedConnectionId: undefined,
  selectedCabinetIdentifierForDetails: undefined,
  hardwareDefinitions: INITIAL_HARDWARE_DEFINITIONS,
  viewMode: 'front',
  connections: [],
  pendingConnection: undefined,
  highlightedCablePathSegments: [],
  zoomLevel: 1.4,
  lastRackZoomLevel: 1.4,
  filterUplinksOnly: false,
  areCablesVisible: true,
  draggedItemInstanceId: undefined,
  theme: systemPreferredTheme, // Use system preference as initial default
  appMode: 'sales', 
  rackAnnotations: [],
  checklistCompletionStatus: initialChecklistStatus, // Initialize checklist
  displayMode: 'rack',
  floorPlanImage: null,
  floorPlanItems: [],
};

interface CabinetFullState {
  current: CabinetState;
  history: CabinetState[];
  future: CabinetState[];
}

const initialFullState: CabinetFullState = {
  current: initialState,
  history: [],
  future: [],
};

interface ExtendedCabinetContextType extends CabinetContextType {
  history: CabinetState[];
  future: CabinetState[];
}

const CabinetContext = createContext<ExtendedCabinetContextType | undefined>(undefined);


const getPlacedItemArray = (state: CabinetState, identifier: CabinetOrFloor): PlacedHardwareItem[] => {
  switch (identifier) {
    case 'cabinet1': return state.itemsCabinet1;
    case 'cabinet2': return state.itemsCabinet2;
    case 'floor1': return state.externalItems1.floorItems;
    case 'floor2': return state.externalItems2.floorItems;
    case 'wan-box1': return state.externalItems1.wanAppliance ? [state.externalItems1.wanAppliance] : [];
    case 'wan-box2': return state.externalItems2.wanAppliance ? [state.externalItems2.wanAppliance] : [];
    case 'vdsl-modem-box1': return state.externalItems1.vdslModemAppliance ? [state.externalItems1.vdslModemAppliance] : [];
    case 'vdsl-modem-box2': return state.externalItems2.vdslModemAppliance ? [state.externalItems2.vdslModemAppliance] : [];
    case 'floorplan': return state.floorPlanItems;
    default: return [];
  }
};

const getExternalItems = (state: CabinetState, cabinetId: CabinetId): ExternalItems => {
  return cabinetId === 'cabinet1' ? state.externalItems1 : state.externalItems2;
};

const getCabinetIdFromExternalLocation = (location: CabinetOrFloor): CabinetId | null => {
    if (location.endsWith('1')) return 'cabinet1';
    if (location.endsWith('2')) return 'cabinet2';
    if (location === 'cabinet1' || location === 'cabinet2') return location;
    return null;
};

const getAutoSogeaModemConnectionId = (wanInstanceId?: string, modemInstanceId?: string): string | undefined => {
  if (!wanInstanceId || !modemInstanceId) return undefined;
  return `auto-sogea-modem-${wanInstanceId}-${modemInstanceId}`;
}

// Standalone utility function to get a port by ID from a definition
const getPortByIdFromDefinition = (definition: HardwareItemDefinition, portId: string): Port | undefined => {
  return definition.ports.find(p => p.id === portId);
};

function mapPortTypeToCableType(portType: PortType, powerSocketType?: PowerSocketType): CableType | undefined {
    switch (portType) {
        case 'PowerInlet':
        case 'PowerOutlet':
            return 'GenericPower';
        case 'RJ45': return 'RJ45';
        case 'SFP':
        case 'SFP+': return 'DAC';
        case 'Optical': return 'OpticalPatch';
        case 'USB': return 'USB';
        case 'RJ11': return 'RJ11Patch';
        case 'PassThrough': return undefined; // PassThrough itself doesn't dictate a cable type
        default: return undefined;
    }
}

const traceFullPathForConnection = (
    initialSegmentId: string,
    allConnections: Connection[],
    hardwareDefs: HardwareItemDefinition[],
    getPlacedItemArrayForTrace: (state: CabinetState, identifier: CabinetOrFloor) => PlacedHardwareItem[],
    currentState: CabinetState
): string[] => {
    const pathSegments = new Set<string>();
    const queue: string[] = []; // Stores segment IDs to process

    const initialSegment = allConnections.find(c => c.id === initialSegmentId);
    if (!initialSegment) return [];

    pathSegments.add(initialSegmentId);
    queue.push(initialSegmentId);

    while (queue.length > 0) {
        const currentSegmentIdInQueue = queue.shift()!; 
        const currentSegmentData = allConnections.find(c => c.id === currentSegmentIdInQueue);
        if (!currentSegmentData) continue;

        const processEndpoint = (endPoint: ConnectionPoint) => {
            const placedItem = getPlacedItemArrayForTrace(currentState, endPoint.cabinetIdentifier)
                               .find(i => i.instanceId === endPoint.instanceId);
            const itemDef = placedItem ? hardwareDefs.find(def => def.id === placedItem.definitionId) : undefined;
            const portDef = itemDef?.ports.find(p => p.id === endPoint.portId);

            // Refined condition: Only consider it a passthrough if the port type itself is 'PassThrough'.
            // This makes the item's general type ('cable-management', 'cable-organizer') secondary to the port's specific definition.
            if (itemDef && portDef && portDef.type === 'PassThrough') {
                const passthroughInstanceId = endPoint.instanceId;
                const passthroughPortId = endPoint.portId; 
                const passthroughCabinetIdentifier = endPoint.cabinetIdentifier;

                const continuingSegments = allConnections.filter(conn =>
                    conn.id !== currentSegmentIdInQueue && 
                    !pathSegments.has(conn.id) && 
                    (
                      (conn.source.instanceId === passthroughInstanceId &&
                       conn.source.portId === passthroughPortId &&
                       conn.source.cabinetIdentifier === passthroughCabinetIdentifier) ||
                      (conn.target.instanceId === passthroughInstanceId &&
                       conn.target.portId === passthroughPortId &&
                       conn.target.cabinetIdentifier === passthroughCabinetIdentifier)
                    )
                );
                
                for (const nextSegment of continuingSegments) {
                    if (!pathSegments.has(nextSegment.id)) {
                        pathSegments.add(nextSegment.id);
                        queue.push(nextSegment.id);
                    }
                }
            }
        };
        processEndpoint(currentSegmentData.source);
        processEndpoint(currentSegmentData.target);
    }
    return Array.from(pathSegments);
};


const cabinetReducer = (state: CabinetFullState, action: CabinetAction): CabinetFullState => {
  const { current, history } = state;
  let newCurrent = { ...current };

  const clearConnectionsForInstance = (instanceId: string) => {
    const connectionsToRemove = newCurrent.connections.filter(conn =>
        conn.source.instanceId === instanceId || conn.target.instanceId === instanceId
    ).map(c => c.id);

    connectionsToRemove.forEach(connId => {
        const fullPath = traceFullPathForConnection(connId, newCurrent.connections, newCurrent.hardwareDefinitions, getPlacedItemArray, newCurrent);
        newCurrent.connections = newCurrent.connections.filter(c => !fullPath.includes(c.id));
        if (newCurrent.selectedConnectionId && fullPath.includes(newCurrent.selectedConnectionId)) {
            newCurrent.selectedConnectionId = undefined;
            newCurrent.highlightedCablePathSegments = [];
        }
    });

    if (newCurrent.pendingConnection?.source.instanceId === instanceId) {
      newCurrent.pendingConnection = undefined;
    }
  };

  const createPlacedItem = (definitionId: string, uPosition?: number, xPositionPx?: number, yPositionPx?:number, existingInstanceId?: string): PlacedHardwareItem => {
    const definition = newCurrent.hardwareDefinitions.find(d => d.id === definitionId); 
    const newItemIsExisting = newCurrent.appMode === 'design'; 
    let defaultColorTheme: ItemColorTheme | undefined = undefined;
    if (definition && (definition.type === 'cable-management' || definition.type === 'blank-panel' || definition.type === 'cable-organizer' || definition.type === 'rack-shelf' || definition.type === 'patch-panel')) {
        defaultColorTheme = 'dark';
    }

    const newItem: PlacedHardwareItem = {
      instanceId: existingInstanceId || uuidv4(),
      definitionId: definitionId,
      uPosition: uPosition,
      xPositionPx: xPositionPx,
      yPositionPx: yPositionPx,
      isPoEConfigActive: definition?.isPoE,
      colorTheme: defaultColorTheme,
      managementInfo: {},
      isExisting: newItemIsExisting, 
      userManuallySetExistingStatus: false, 
      customImageUrl: undefined,
      customImageThumbnailUrl: undefined,
    };
    if (definition?.type === 'pdu' && definition.depth === 'rear-pdu') {
      newItem.pduSocketOrientation = 'rear-cabinet';
    }
    return newItem;
  };


  switch (action.type) {
    case CabinetActionType.ADD_ITEM_TO_RACK: {
      const definition = current.hardwareDefinitions.find(d => d.id === action.payload.definitionId);
      if (!definition || definition.type === 'cable-organizer') return state; 
      if (!definition.sizeU) return state; 

      const newItem = createPlacedItem(action.payload.definitionId, action.payload.uPosition);

      if (action.payload.cabinetIdentifier === 'cabinet1') {
        newCurrent.itemsCabinet1 = [...current.itemsCabinet1, newItem];
      } else if (action.payload.cabinetIdentifier === 'cabinet2' && newCurrent.isCabinet2Enabled) {
        newCurrent.itemsCabinet2 = [...current.itemsCabinet2, newItem];
      } else {
        return state;
      }
      newCurrent.selectedItemInstanceId = newItem.instanceId;
      newCurrent.selectedItemCabinetIdentifier = action.payload.cabinetIdentifier;
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.selectedCabinetIdentifierForDetails = undefined;
      break;
    }
     case CabinetActionType.ADD_FLOATING_ITEM_TO_RACK: {
      const definition = current.hardwareDefinitions.find(d => d.id === action.payload.definitionId);
      if (!definition || definition.sizeU !== undefined) return state; 

      const newItem = createPlacedItem(action.payload.definitionId, undefined, action.payload.xPositionPx, action.payload.yPositionPx);

      if (action.payload.cabinetIdentifier === 'cabinet1') {
        newCurrent.itemsCabinet1 = [...current.itemsCabinet1, newItem];
      } else if (action.payload.cabinetIdentifier === 'cabinet2' && newCurrent.isCabinet2Enabled) {
        newCurrent.itemsCabinet2 = [...current.itemsCabinet2, newItem];
      } else {
        return state;
      }
      newCurrent.selectedItemInstanceId = newItem.instanceId;
      newCurrent.selectedItemCabinetIdentifier = action.payload.cabinetIdentifier;
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.selectedCabinetIdentifierForDetails = undefined;
      break;
    }
    case CabinetActionType.MOVE_FLOATING_ITEM: {
      const { instanceId, cabinetIdentifier, xPositionPx, yPositionPx } = action.payload;
      const mapFn = (item: PlacedHardwareItem) =>
        item.instanceId === instanceId
          ? { ...item, xPositionPx, yPositionPx, uPosition: undefined, onShelfInstanceId: undefined, shelfSlot: undefined }
          : item;

      if (cabinetIdentifier === 'cabinet1') {
        newCurrent.itemsCabinet1 = current.itemsCabinet1.map(mapFn);
      } else if (cabinetIdentifier === 'cabinet2' && newCurrent.isCabinet2Enabled) {
        newCurrent.itemsCabinet2 = current.itemsCabinet2.map(mapFn);
      } else {
        return state;
      }
      break;
    }
    case CabinetActionType.PLACE_ITEM_ON_SHELF: {
      const {
        definitionId,
        shelfInstanceId,
        shelfSlot,
        cabinetIdentifier: targetCabinetIdentifier,
        existingInstanceId,
        sourceCabinet,
      } = action.payload;

      const definitionOfItemToPlace = getDefinitionById(definitionId, current.hardwareDefinitions);
      if (!definitionOfItemToPlace) return state;

      let itemToPlace: PlacedHardwareItem;

      if (existingInstanceId) {
        let sourceItemsList: PlacedHardwareItem[] = [];
        const originalSourceCabinet = sourceCabinet || targetCabinetIdentifier;
        const sourceCabinetId = getCabinetIdFromExternalLocation(originalSourceCabinet);
        
        const allPlacedItems: PlacedHardwareItem[] = [
            ...newCurrent.itemsCabinet1, ...newCurrent.itemsCabinet2, 
            ...newCurrent.externalItems1.floorItems, ...newCurrent.externalItems2.floorItems,
            ...(newCurrent.externalItems1.wanAppliance ? [newCurrent.externalItems1.wanAppliance] : []),
            ...(newCurrent.externalItems2.wanAppliance ? [newCurrent.externalItems2.wanAppliance] : []),
            ...(newCurrent.externalItems1.vdslModemAppliance ? [newCurrent.externalItems1.vdslModemAppliance] : []),
            ...(newCurrent.externalItems2.vdslModemAppliance ? [newCurrent.externalItems2.vdslModemAppliance] : []),
        ];

        const itemIndex = allPlacedItems.findIndex(item => item.instanceId === existingInstanceId);

        if (itemIndex === -1) {
          itemToPlace = createPlacedItem(definitionId, undefined); 
        } else {
          itemToPlace = { ...allPlacedItems[itemIndex] };
          
          if (originalSourceCabinet === 'cabinet1') newCurrent.itemsCabinet1 = newCurrent.itemsCabinet1.filter(i => i.instanceId !== existingInstanceId);
          else if (originalSourceCabinet === 'cabinet2') newCurrent.itemsCabinet2 = newCurrent.itemsCabinet2.filter(i => i.instanceId !== existingInstanceId);
          else if (sourceCabinetId) {
            const externals = getExternalItems(newCurrent, sourceCabinetId);
            if (originalSourceCabinet.startsWith('floor')) externals.floorItems = externals.floorItems.filter(i => i.instanceId !== existingInstanceId);
            else if (originalSourceCabinet.startsWith('wan-box')) externals.wanAppliance = undefined;
            else if (originalSourceCabinet.startsWith('vdsl-modem-box')) externals.vdslModemAppliance = undefined;
          }
        }

        itemToPlace.definitionId = definitionId;
        itemToPlace.uPosition = undefined;
        itemToPlace.xPositionPx = undefined; 
        itemToPlace.yPositionPx = undefined;
        itemToPlace.onShelfInstanceId = shelfInstanceId;
        itemToPlace.shelfSlot = shelfSlot;
      } else {
        itemToPlace = createPlacedItem(definitionId, undefined); 
        itemToPlace.onShelfInstanceId = shelfInstanceId;
        itemToPlace.shelfSlot = shelfSlot;
      }

      if (targetCabinetIdentifier === 'cabinet1') {
        newCurrent.itemsCabinet1 = [...newCurrent.itemsCabinet1.filter(i => i.instanceId !== itemToPlace.instanceId), itemToPlace];
      } else if (targetCabinetIdentifier === 'cabinet2') {
        newCurrent.itemsCabinet2 = [...newCurrent.itemsCabinet2.filter(i => i.instanceId !== itemToPlace.instanceId), itemToPlace];
      }

      newCurrent.selectedItemInstanceId = itemToPlace.instanceId;
      newCurrent.selectedItemCabinetIdentifier = targetCabinetIdentifier;
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.selectedCabinetIdentifierForDetails = undefined;
      break;
    }
     case CabinetActionType.ADD_ITEM_TO_FLOOR: {
      const { definitionId, cabinetIdentifier } = action.payload;
      const definition = current.hardwareDefinitions.find(d => d.id === definitionId);
      if (!definition || definition.type !== 'ups-floor') return state;

      const externals = getExternalItems(newCurrent, cabinetIdentifier);
      const existingFloorItemInstanceId = externals.floorItems.length > 0 ? externals.floorItems[0].instanceId : null;
      const newItem = createPlacedItem(definitionId);

      externals.floorItems = [newItem];
      const newCabinetOrFloor: CabinetOrFloor = cabinetIdentifier === 'cabinet1' ? 'floor1' : 'floor2';
      newCurrent.selectedItemInstanceId = newItem.instanceId;
      newCurrent.selectedItemCabinetIdentifier = newCabinetOrFloor;
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.selectedCabinetIdentifierForDetails = undefined;

      if (existingFloorItemInstanceId) {
        clearConnectionsForInstance(existingFloorItemInstanceId);
      }
      break;
    }
    case CabinetActionType.ADD_ITEM_TO_WAN_BOX: {
      const { definitionId, cabinetIdentifier } = action.payload;
      const definition = current.hardwareDefinitions.find(d => d.id === definitionId);
      if (!definition || definition.type !== 'wan-termination') return state;

      const externals = getExternalItems(newCurrent, cabinetIdentifier);
      const existingInstanceId = externals.wanAppliance?.instanceId;
      if (existingInstanceId) clearConnectionsForInstance(existingInstanceId);

      if (externals.wanAppliance?.definitionId === 'openreach-sogea-socket' && definition.id !== 'openreach-sogea-socket' && externals.vdslModemAppliance) {
          const autoLinkId = getAutoSogeaModemConnectionId(externals.wanAppliance.instanceId, externals.vdslModemAppliance.instanceId);
          if (autoLinkId) {
            newCurrent.connections = newCurrent.connections.filter(c => c.id !== autoLinkId);
          }
          clearConnectionsForInstance(externals.vdslModemAppliance.instanceId);
          externals.vdslModemAppliance = undefined;
      }

      const newItem = createPlacedItem(definitionId);
      externals.wanAppliance = newItem;
      const newCabinetOrFloor: CabinetOrFloor = cabinetIdentifier === 'cabinet1' ? 'wan-box1' : 'wan-box2';
      newCurrent.selectedItemInstanceId = newItem.instanceId;
      newCurrent.selectedItemCabinetIdentifier = newCabinetOrFloor;
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.selectedCabinetIdentifierForDetails = undefined;

      if (newItem.definitionId === 'openreach-sogea-socket' && externals.vdslModemAppliance) {
        const autoLinkId = getAutoSogeaModemConnectionId(newItem.instanceId, externals.vdslModemAppliance.instanceId);
        if (autoLinkId && !newCurrent.connections.find(c => c.id === autoLinkId)) {
          const sogeaModemConnection: Connection = {
            id: autoLinkId,
            source: { instanceId: newItem.instanceId, portId: 'sogea-in', cabinetIdentifier: newCabinetOrFloor, isPoeActive: false },
            target: { instanceId: externals.vdslModemAppliance.instanceId, portId: 'RJ11-DSL', cabinetIdentifier: cabinetIdentifier === 'cabinet1' ? 'vdsl-modem-box1' : 'vdsl-modem-box2', isPoeActive: false },
            cableType: 'RJ11Patch',
            isUplink: true,
            label: '',
          };
          newCurrent.connections = [...newCurrent.connections, sogeaModemConnection];
        }
      }
      break;
    }
    case CabinetActionType.ADD_ITEM_TO_VDSL_MODEM_BOX: {
      const { definitionId, cabinetIdentifier } = action.payload;
      const externals = getExternalItems(newCurrent, cabinetIdentifier);
      const definition = current.hardwareDefinitions.find(d => d.id === definitionId);
      if (!definition || definition.id !== 'tplink-td-w9970' || externals.wanAppliance?.definitionId !== 'openreach-sogea-socket') return state;
      
      const existingInstanceId = externals.vdslModemAppliance?.instanceId;
      if (existingInstanceId) {
          const autoLinkId = getAutoSogeaModemConnectionId(externals.wanAppliance!.instanceId, existingInstanceId);
          if (autoLinkId) {
            newCurrent.connections = newCurrent.connections.filter(c => c.id !== autoLinkId);
          }
          clearConnectionsForInstance(existingInstanceId);
      }

      const newItem = createPlacedItem(definitionId);
      externals.vdslModemAppliance = newItem;
      const newCabinetOrFloor: CabinetOrFloor = cabinetIdentifier === 'cabinet1' ? 'vdsl-modem-box1' : 'vdsl-modem-box2';
      newCurrent.selectedItemInstanceId = newItem.instanceId;
      newCurrent.selectedItemCabinetIdentifier = newCabinetOrFloor;
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.selectedCabinetIdentifierForDetails = undefined;

      if (externals.wanAppliance && externals.wanAppliance.definitionId === 'openreach-sogea-socket') {
        const autoLinkId = getAutoSogeaModemConnectionId(externals.wanAppliance.instanceId, newItem.instanceId);
        if (autoLinkId && !newCurrent.connections.find(c => c.id === autoLinkId)) {
          const sogeaModemConnection: Connection = {
            id: autoLinkId,
            source: { instanceId: externals.wanAppliance.instanceId, portId: 'sogea-in', cabinetIdentifier: cabinetIdentifier === 'cabinet1' ? 'wan-box1' : 'wan-box2', isPoeActive: false },
            target: { instanceId: newItem.instanceId, portId: 'RJ11-DSL', cabinetIdentifier: newCabinetOrFloor, isPoeActive: false },
            cableType: 'RJ11Patch',
            isUplink: true,
            label: '',
          };
          newCurrent.connections = [...newCurrent.connections, sogeaModemConnection];
        }
      }
      break;
    }
    case CabinetActionType.REMOVE_ITEM_FROM_RACK: {
      const cabinetItems = action.payload.cabinetIdentifier === 'cabinet1' ? current.itemsCabinet1 : current.itemsCabinet2;
      const itemToRemove = cabinetItems.find(item => item.instanceId === action.payload.instanceId);

      if (!itemToRemove) return state;

      const definitionOfRemoved = getDefinitionById(itemToRemove.definitionId, current.hardwareDefinitions);
      if (definitionOfRemoved?.type === 'rack-shelf') {
        const itemsOnThisShelf = (action.payload.cabinetIdentifier === 'cabinet1' ? current.itemsCabinet1 : current.itemsCabinet2)
            .filter(itm => itm.onShelfInstanceId === itemToRemove.instanceId);
        itemsOnThisShelf.forEach(itemOnShelf => {
            clearConnectionsForInstance(itemOnShelf.instanceId);
        });
         if (action.payload.cabinetIdentifier === 'cabinet1') {
            newCurrent.itemsCabinet1 = current.itemsCabinet1.filter(itm => itm.onShelfInstanceId !== itemToRemove.instanceId);
        } else {
            newCurrent.itemsCabinet2 = current.itemsCabinet2.filter(itm => itm.onShelfInstanceId !== itemToRemove.instanceId);
        }
      }


      if (action.payload.cabinetIdentifier === 'cabinet1') {
        newCurrent.itemsCabinet1 = newCurrent.itemsCabinet1.filter(item => item.instanceId !== action.payload.instanceId);
      } else {
        newCurrent.itemsCabinet2 = newCurrent.itemsCabinet2.filter(item => item.instanceId !== action.payload.instanceId);
      }
      if (current.selectedItemInstanceId === action.payload.instanceId && current.selectedItemCabinetIdentifier === action.payload.cabinetIdentifier) {
        newCurrent.selectedItemInstanceId = undefined;
        newCurrent.selectedItemCabinetIdentifier = undefined;
        newCurrent.selectedDefinitionIdForPreview = undefined;
        newCurrent.selectedConnectionId = undefined;
        newCurrent.highlightedCablePathSegments = [];
        newCurrent.selectedCabinetIdentifierForDetails = undefined;
      }
      clearConnectionsForInstance(action.payload.instanceId);
      break;
    }
     case CabinetActionType.REMOVE_ITEM_FROM_FLOOR: {
        const { instanceId } = action.payload;
        const cabinet1FloorItemIndex = newCurrent.externalItems1.floorItems.findIndex(i => i.instanceId === instanceId);
        const cabinet2FloorItemIndex = newCurrent.externalItems2.floorItems.findIndex(i => i.instanceId === instanceId);

        let removedFrom: CabinetOrFloor | undefined;

        if(cabinet1FloorItemIndex > -1) {
            newCurrent.externalItems1.floorItems = newCurrent.externalItems1.floorItems.filter(i => i.instanceId !== instanceId);
            removedFrom = 'floor1';
        } else if (cabinet2FloorItemIndex > -1) {
            newCurrent.externalItems2.floorItems = newCurrent.externalItems2.floorItems.filter(i => i.instanceId !== instanceId);
            removedFrom = 'floor2';
        }
      
        if (removedFrom && newCurrent.selectedItemInstanceId === instanceId && newCurrent.selectedItemCabinetIdentifier === removedFrom) {
            newCurrent.selectedItemInstanceId = undefined;
            newCurrent.selectedItemCabinetIdentifier = undefined;
        }
        clearConnectionsForInstance(instanceId);
        break;
    }
    case CabinetActionType.REMOVE_ITEM_FROM_WAN_BOX: {
        const { instanceId } = action.payload;
        let externals: ExternalItems | null = null;
        let removedFrom: CabinetOrFloor | undefined;
        if (newCurrent.externalItems1.wanAppliance?.instanceId === instanceId) {
            externals = newCurrent.externalItems1;
            removedFrom = 'wan-box1';
        } else if (newCurrent.externalItems2.wanAppliance?.instanceId === instanceId) {
            externals = newCurrent.externalItems2;
            removedFrom = 'wan-box2';
        }

        if (externals && externals.wanAppliance) {
            const wasSogeaSocket = externals.wanAppliance.definitionId === 'openreach-sogea-socket';
            clearConnectionsForInstance(instanceId);

            if (wasSogeaSocket && externals.vdslModemAppliance) {
              const modemInstanceId = externals.vdslModemAppliance.instanceId;
              const autoLinkId = getAutoSogeaModemConnectionId(instanceId, modemInstanceId);
              if (autoLinkId) newCurrent.connections = newCurrent.connections.filter(c => c.id !== autoLinkId);
              clearConnectionsForInstance(modemInstanceId);
              externals.vdslModemAppliance = undefined;
              if (newCurrent.selectedItemInstanceId === modemInstanceId) {
                  newCurrent.selectedItemInstanceId = undefined;
                  newCurrent.selectedItemCabinetIdentifier = undefined;
              }
            }
            externals.wanAppliance = undefined;

            if (newCurrent.selectedItemInstanceId === instanceId && newCurrent.selectedItemCabinetIdentifier === removedFrom) {
                newCurrent.selectedItemInstanceId = undefined;
                newCurrent.selectedItemCabinetIdentifier = undefined;
            }
        }
        break;
    }
    case CabinetActionType.REMOVE_ITEM_FROM_VDSL_MODEM_BOX: {
        const { instanceId } = action.payload;
        let externals: ExternalItems | null = null;
        let removedFrom: CabinetOrFloor | undefined;
        if (newCurrent.externalItems1.vdslModemAppliance?.instanceId === instanceId) {
            externals = newCurrent.externalItems1;
            removedFrom = 'vdsl-modem-box1';
        } else if (newCurrent.externalItems2.vdslModemAppliance?.instanceId === instanceId) {
            externals = newCurrent.externalItems2;
            removedFrom = 'vdsl-modem-box2';
        }

        if (externals && externals.vdslModemAppliance) {
            if (externals.wanAppliance && externals.wanAppliance.definitionId === 'openreach-sogea-socket') {
                const autoLinkId = getAutoSogeaModemConnectionId(externals.wanAppliance.instanceId, instanceId);
                if (autoLinkId) newCurrent.connections = newCurrent.connections.filter(c => c.id !== autoLinkId);
            }
            clearConnectionsForInstance(instanceId);
            externals.vdslModemAppliance = undefined;

            if (newCurrent.selectedItemInstanceId === instanceId && newCurrent.selectedItemCabinetIdentifier === removedFrom) {
                newCurrent.selectedItemInstanceId = undefined;
                newCurrent.selectedItemCabinetIdentifier = undefined;
            }
        }
        break;
    }
    case CabinetActionType.MOVE_ITEM_IN_RACK: { 
      const mapFn = (item: PlacedHardwareItem) =>
        item.instanceId === action.payload.instanceId
          ? { ...item, uPosition: action.payload.newUPosition, onShelfInstanceId: undefined, shelfSlot: undefined, xPositionPx: undefined, yPositionPx: undefined } 
          : item;
      if (action.payload.cabinetIdentifier === 'cabinet1') {
        newCurrent.itemsCabinet1 = current.itemsCabinet1.map(mapFn);
      } else if (action.payload.cabinetIdentifier === 'cabinet2' && newCurrent.isCabinet2Enabled) {
        newCurrent.itemsCabinet2 = current.itemsCabinet2.map(mapFn);
      } else {
          return state;
      }
      break;
    }
    case CabinetActionType.SET_CABINET_SIZE: {
      newCurrent.cabinetSizeU = action.payload;
      const validItems = newCurrent.itemsCabinet1.filter(item => {
        const def = getDefinitionById(item.definitionId, newCurrent.hardwareDefinitions);
        if (item.onShelfInstanceId || (item.xPositionPx !== undefined && item.yPositionPx !== undefined) ) return true; 
        return def && def.sizeU && (item.uPosition && (item.uPosition + def.sizeU -1) <= newCurrent.cabinetSizeU);
      });
      const removedInstanceIds = newCurrent.itemsCabinet1.filter(item => !validItems.includes(item)).map(i => i.instanceId);
      newCurrent.itemsCabinet1 = validItems;
      removedInstanceIds.forEach(clearConnectionsForInstance);
      break;
    }
    case CabinetActionType.UPDATE_CABINET_NAME: {
      const { cabinetIdentifier, name } = action.payload;
      if (cabinetIdentifier === 'cabinet1') {
        newCurrent.cabinet1Name = name;
      } else if (cabinetIdentifier === 'cabinet2') {
        newCurrent.cabinet2Name = name;
      }
      break;
    }
    case CabinetActionType.SET_CABINET_MOUNTING_TYPE: {
      const { cabinetIdentifier, mountingType } = action.payload;
      if (cabinetIdentifier === 'cabinet1') {
        newCurrent.cabinet1MountingType = mountingType;
      } else if (cabinetIdentifier === 'cabinet2') {
        newCurrent.cabinet2MountingType = mountingType;
      }
      break;
    }
    case CabinetActionType.TOGGLE_CABINET_2: {
        newCurrent.isCabinet2Enabled = !current.isCabinet2Enabled;
        if (!newCurrent.isCabinet2Enabled) {
            const removedRackInstanceIds = newCurrent.itemsCabinet2.map(i => i.instanceId);
            const removedExternalInstanceIds = [
                ...newCurrent.externalItems2.floorItems.map(i => i.instanceId),
                ...(newCurrent.externalItems2.wanAppliance ? [newCurrent.externalItems2.wanAppliance.instanceId] : []),
                ...(newCurrent.externalItems2.vdslModemAppliance ? [newCurrent.externalItems2.vdslModemAppliance.instanceId] : []),
            ];
            const allRemovedIds = [...removedRackInstanceIds, ...removedExternalInstanceIds];

            newCurrent.itemsCabinet2 = [];
            newCurrent.externalItems2 = { ...initialExternalItems };

            if (newCurrent.selectedItemCabinetIdentifier?.endsWith('2')) {
                newCurrent.selectedItemInstanceId = undefined;
                newCurrent.selectedItemCabinetIdentifier = undefined;
                newCurrent.selectedConnectionId = undefined;
                newCurrent.highlightedCablePathSegments = [];
            }
            if (newCurrent.selectedCabinetIdentifierForDetails === 'cabinet2') {
                newCurrent.selectedCabinetIdentifierForDetails = undefined;
            }
            allRemovedIds.forEach(clearConnectionsForInstance);
            newCurrent.rackAnnotations = newCurrent.rackAnnotations.filter(ann => ann.cabinetIdentifier !== 'cabinet2');
        }
        if (newCurrent.isCabinet2Enabled && !CABINET_SIZES.includes(newCurrent.cabinet2SizeU)) {
            newCurrent.cabinet2SizeU = DEFAULT_CABINET_SIZE;
        }
        break;
    }
    case CabinetActionType.SET_CABINET_2_SIZE: {
        if (newCurrent.isCabinet2Enabled) {
            newCurrent.cabinet2SizeU = action.payload;
            const validItems = newCurrent.itemsCabinet2.filter(item => {
                const def = getDefinitionById(item.definitionId, newCurrent.hardwareDefinitions);
                 if (item.onShelfInstanceId || (item.xPositionPx !== undefined && item.yPositionPx !== undefined) ) return true; 
                return def && def.sizeU && (item.uPosition && (item.uPosition + def.sizeU -1) <= newCurrent.cabinet2SizeU);
            });
            const removedInstanceIds = newCurrent.itemsCabinet2.filter(item => !validItems.includes(item)).map(i => i.instanceId);
            newCurrent.itemsCabinet2 = validItems;
            removedInstanceIds.forEach(clearConnectionsForInstance);
            newCurrent.rackAnnotations = newCurrent.rackAnnotations.filter(ann => {
                if (ann.cabinetIdentifier === 'cabinet2') {
                    return (ann.startU + ann.uSpan - 1) <= newCurrent.cabinet2SizeU;
                }
                return true;
            });
        }
        break;
    }
    case CabinetActionType.SELECT_ITEM:
      newCurrent.selectedItemInstanceId = action.payload.instanceId;
      newCurrent.selectedItemCabinetIdentifier = action.payload.cabinetIdentifier;
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined; 
      newCurrent.highlightedCablePathSegments = []; 
      newCurrent.selectedCabinetIdentifierForDetails = undefined;
      break;
    case CabinetActionType.SELECT_DEFINITION_FOR_PREVIEW:
      newCurrent.selectedDefinitionIdForPreview = action.payload.definitionId;
      newCurrent.selectedItemInstanceId = undefined;
      newCurrent.selectedItemCabinetIdentifier = undefined;
      newCurrent.pendingConnection = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.selectedCabinetIdentifierForDetails = undefined;
      break;
    case CabinetActionType.SELECT_CABINET_FOR_DETAILS:
      newCurrent.selectedCabinetIdentifierForDetails = action.payload.cabinetIdentifier;
      newCurrent.selectedItemInstanceId = undefined;
      newCurrent.selectedItemCabinetIdentifier = undefined;
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.pendingConnection = undefined;
      break;
    case CabinetActionType.CLEAR_SELECTION:
      newCurrent.selectedItemInstanceId = undefined;
      newCurrent.selectedItemCabinetIdentifier = undefined;
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.selectedCabinetIdentifierForDetails = undefined;
      newCurrent.pendingConnection = undefined;
      break;
    case CabinetActionType.LOAD_STATE:
      const loaded = action.payload;
      const mapLoadedItem = (item: any, defs: HardwareItemDefinition[]): PlacedHardwareItem => {
          const definition = defs.find(d => d.id === item.definitionId);
          let itemColorTheme = item.colorTheme || undefined;
          if (itemColorTheme === undefined && definition &&
              (definition.type === 'cable-management' || definition.type === 'blank-panel' || definition.type === 'patch-panel' || definition.type === 'cable-organizer' || definition.type === 'rack-shelf')) {
              itemColorTheme = 'dark';
          }
          return {
            ...item,
            colorTheme: itemColorTheme,
            isPoEConfigActive: item.isPoEConfigActive === undefined ? (definition?.isPoE || false) : item.isPoEConfigActive,
            managementInfo: item.managementInfo || {},
            pduSocketOrientation: item.pduSocketOrientation || (definition?.type === 'pdu' && definition?.depth === 'rear-pdu' ? 'rear-cabinet' : undefined),
            isExisting: item.isExisting || false,
            userManuallySetExistingStatus: item.userManuallySetExistingStatus || false,
            customImageUrl: item.customImageUrl || undefined,
            customImageThumbnailUrl: item.customImageThumbnailUrl || undefined,
            onShelfInstanceId: item.onShelfInstanceId || undefined,
            shelfSlot: item.shelfSlot || undefined,
            xPositionPx: item.xPositionPx || undefined,
            yPositionPx: item.yPositionPx || undefined,
            customPrice: item.customPrice,
          };
      };

      const ensureConnectionsHavePoeAndLabelAndCustom = (connections: Connection[]): Connection[] => {
        return connections.map(conn => ({
          ...conn,
          source: { ...conn.source, isPoeActive: conn.source.isPoeActive || false, cabinetIdentifier: conn.source.cabinetIdentifier || ( (conn.source as any).rackIdentifier === 'rack1' ? 'cabinet1' : 'cabinet2') },
          target: { ...conn.target, isPoeActive: conn.target.isPoeActive || false, cabinetIdentifier: conn.target.cabinetIdentifier || ( (conn.target as any).rackIdentifier === 'rack1' ? 'cabinet1' : 'cabinet2') },
          label: conn.label || '',
          customColor: conn.customColor || undefined,
          customName: conn.customName || undefined,
        }));
      };

      const loadedDefs = loaded.hardwareDefinitions || INITIAL_HARDWARE_DEFINITIONS;
      const loadedDefsWithDepth = loadedDefs.map(def => ({
        ...def,
        depth: def.depth || (def.type === 'pdu' ? 'rear-pdu' : (def.sizeU ? (def.type === 'patch-panel' || def.type === 'cable-management' || def.type === 'blank-panel' || def.type === 'rack-shelf' ? 'shallow' : 'full') : undefined))
      }));
      
      let effectiveTheme = loaded.theme || systemPreferredTheme;

      return {
        current: {
          ...initialState, 
          ...loaded,      
          theme: effectiveTheme, 
          cabinet1Name: loaded.cabinet1Name || "Cabinet 1",
          cabinet1MountingType: loaded.cabinet1MountingType || 'wall',
          cabinet2Name: loaded.cabinet2Name || "Cabinet 2",
          cabinet2MountingType: loaded.cabinet2MountingType || 'wall',
          appMode: loaded.appMode || 'sales',
          itemsCabinet1: (loaded.itemsCabinet1 || (loaded as any).items || []).map(item => mapLoadedItem(item, loadedDefsWithDepth)),
          itemsCabinet2: (loaded.itemsCabinet2 || []).map(item => mapLoadedItem(item, loadedDefsWithDepth)),
          externalItems1: loaded.externalItems1 || initialExternalItems,
          externalItems2: loaded.externalItems2 || initialExternalItems,
          selectedItemCabinetIdentifier: loaded.selectedItemCabinetIdentifier || undefined,
          selectedDefinitionIdForPreview: loaded.selectedDefinitionIdForPreview || undefined,
          selectedConnectionId: loaded.selectedConnectionId || undefined,
          selectedCabinetIdentifierForDetails: loaded.selectedCabinetIdentifierForDetails || undefined,
          isCabinet2Enabled: loaded.isCabinet2Enabled === undefined ? false : loaded.isCabinet2Enabled,
          cabinet2SizeU: loaded.cabinet2SizeU || DEFAULT_CABINET_SIZE,
          connections: ensureConnectionsHavePoeAndLabelAndCustom(loaded.connections || []),
          pendingConnection: loaded.pendingConnection || undefined,
          highlightedCablePathSegments: [], 
          hardwareDefinitions: loadedDefsWithDepth,
          zoomLevel: loaded.zoomLevel || 1.4,
          lastRackZoomLevel: loaded.lastRackZoomLevel || loaded.zoomLevel || 1.4,
          filterUplinksOnly: loaded.filterUplinksOnly || false,
          areCablesVisible: loaded.areCablesVisible === undefined ? true : loaded.areCablesVisible,
          draggedItemInstanceId: loaded.draggedItemInstanceId || undefined,
          rackAnnotations: loaded.rackAnnotations || [],
          checklistCompletionStatus: loaded.checklistCompletionStatus || initialChecklistStatus, // Load checklist
          displayMode: loaded.displayMode || 'rack',
          floorPlanImage: loaded.floorPlanImage || null,
          floorPlanItems: (loaded.floorPlanItems || []).map(item => mapLoadedItem(item, loadedDefsWithDepth)),
        },
        history: [],
        future: []
      };
    case CabinetActionType.ADD_CUSTOM_DEFINITION:
      newCurrent.hardwareDefinitions = [...current.hardwareDefinitions, { ...action.payload, depth: action.payload.depth || 'shallow' }];
      break;
    case CabinetActionType.UPDATE_ITEM_LABEL: {
      const { instanceId, label, cabinetIdentifier } = action.payload;
      const cabinetId = getCabinetIdFromExternalLocation(cabinetIdentifier);
      const mapFn = (item: PlacedHardwareItem) => item.instanceId === instanceId ? { ...item, customLabel: label } : item;

      if (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2') {
        if (cabinetIdentifier === 'cabinet1') newCurrent.itemsCabinet1 = current.itemsCabinet1.map(mapFn);
        else newCurrent.itemsCabinet2 = current.itemsCabinet2.map(mapFn);
      } else if (cabinetIdentifier === 'floorplan') {
        newCurrent.floorPlanItems = current.floorPlanItems.map(mapFn);
      } else if (cabinetId) {
        const externals = getExternalItems(newCurrent, cabinetId);
        if (cabinetIdentifier.startsWith('floor')) externals.floorItems = externals.floorItems.map(mapFn);
        else if (cabinetIdentifier.startsWith('wan-box') && externals.wanAppliance?.instanceId === instanceId) externals.wanAppliance = mapFn(externals.wanAppliance);
        else if (cabinetIdentifier.startsWith('vdsl-modem-box') && externals.vdslModemAppliance?.instanceId === instanceId) externals.vdslModemAppliance = mapFn(externals.vdslModemAppliance);
      }
      break;
    }
    case CabinetActionType.UPDATE_ITEM_PRICE: {
      const { instanceId, price, cabinetIdentifier } = action.payload;
      const cabinetId = getCabinetIdFromExternalLocation(cabinetIdentifier);
      const mapFn = (item: PlacedHardwareItem) => item.instanceId === instanceId ? { ...item, customPrice: price } : item;

      if (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2') {
        if (cabinetIdentifier === 'cabinet1') newCurrent.itemsCabinet1 = current.itemsCabinet1.map(mapFn);
        else newCurrent.itemsCabinet2 = current.itemsCabinet2.map(mapFn);
      } else if (cabinetIdentifier === 'floorplan') {
        newCurrent.floorPlanItems = current.floorPlanItems.map(mapFn);
      } else if (cabinetId) {
        const externals = getExternalItems(newCurrent, cabinetId);
        if (cabinetIdentifier.startsWith('floor')) externals.floorItems = externals.floorItems.map(mapFn);
        else if (cabinetIdentifier.startsWith('wan-box') && externals.wanAppliance?.instanceId === instanceId) externals.wanAppliance = mapFn(externals.wanAppliance);
        else if (cabinetIdentifier.startsWith('vdsl-modem-box') && externals.vdslModemAppliance?.instanceId === instanceId) externals.vdslModemAppliance = mapFn(externals.vdslModemAppliance);
      }
      break;
    }
    case CabinetActionType.UPDATE_ITEM_MANAGEMENT_INFO: {
      const { instanceId, managementInfo, cabinetIdentifier } = action.payload;
      const cabinetId = getCabinetIdFromExternalLocation(cabinetIdentifier);
      const mapFn = (item: PlacedHardwareItem) => item.instanceId === instanceId ? { ...item, managementInfo } : item;
      
      if (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2') {
        if (cabinetIdentifier === 'cabinet1') newCurrent.itemsCabinet1 = current.itemsCabinet1.map(mapFn);
        else newCurrent.itemsCabinet2 = current.itemsCabinet2.map(mapFn);
      } else if (cabinetIdentifier === 'floorplan') {
        newCurrent.floorPlanItems = current.floorPlanItems.map(mapFn);
      } else if (cabinetId) {
        const externals = getExternalItems(newCurrent, cabinetId);
        if (cabinetIdentifier.startsWith('floor')) externals.floorItems = externals.floorItems.map(mapFn);
        else if (cabinetIdentifier.startsWith('wan-box') && externals.wanAppliance?.instanceId === instanceId) externals.wanAppliance = mapFn(externals.wanAppliance);
        else if (cabinetIdentifier.startsWith('vdsl-modem-box') && externals.vdslModemAppliance?.instanceId === instanceId) externals.vdslModemAppliance = mapFn(externals.vdslModemAppliance);
      }
      break;
    }
    case CabinetActionType.UPDATE_ITEM_CUSTOM_IMAGE: {
      const { instanceId, imageUrl, thumbnailUrl, cabinetIdentifier } = action.payload;
      const cabinetId = getCabinetIdFromExternalLocation(cabinetIdentifier);
      const mapFn = (item: PlacedHardwareItem) =>
        item.instanceId === instanceId ? { ...item, customImageUrl: imageUrl, customImageThumbnailUrl: thumbnailUrl } : item;

      if (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2') {
        if (cabinetIdentifier === 'cabinet1') newCurrent.itemsCabinet1 = current.itemsCabinet1.map(mapFn);
        else newCurrent.itemsCabinet2 = current.itemsCabinet2.map(mapFn);
      } else if (cabinetIdentifier === 'floorplan') {
        newCurrent.floorPlanItems = current.floorPlanItems.map(mapFn);
      } else if (cabinetId) {
        const externals = getExternalItems(newCurrent, cabinetId);
        if (cabinetIdentifier.startsWith('floor')) externals.floorItems = externals.floorItems.map(mapFn);
        else if (cabinetIdentifier.startsWith('wan-box') && externals.wanAppliance?.instanceId === instanceId) externals.wanAppliance = mapFn(externals.wanAppliance);
        else if (cabinetIdentifier.startsWith('vdsl-modem-box') && externals.vdslModemAppliance?.instanceId === instanceId) externals.vdslModemAppliance = mapFn(externals.vdslModemAppliance);
      }
      break;
    }
    case CabinetActionType.TOGGLE_PDU_ORIENTATION: {
      const { instanceId, cabinetIdentifier } = action.payload;
      const mapFn = (item: PlacedHardwareItem): PlacedHardwareItem => {
        if (item.instanceId === instanceId) {
          const newOrientation = item.pduSocketOrientation === 'front-cabinet' ? 'rear-cabinet' : 'front-cabinet';
          return { ...item, pduSocketOrientation: newOrientation };
        }
        return item;
      };
      if (cabinetIdentifier === 'cabinet1') newCurrent.itemsCabinet1 = current.itemsCabinet1.map(mapFn);
      else if (cabinetIdentifier === 'cabinet2') newCurrent.itemsCabinet2 = current.itemsCabinet2.map(mapFn);
      break;
    }
    case CabinetActionType.SET_VIEW_MODE:
      newCurrent.viewMode = action.payload;
      break;
    case CabinetActionType.TOGGLE_ITEM_POE_CONFIG_STATUS: {
      const { instanceId, cabinetIdentifier } = action.payload;
      const cabinetId = getCabinetIdFromExternalLocation(cabinetIdentifier);
      const mapFn = (item: PlacedHardwareItem) => item.instanceId === instanceId ? { ...item, isPoEConfigActive: !item.isPoEConfigActive } : item;

      if (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2') {
        if (cabinetIdentifier === 'cabinet1') newCurrent.itemsCabinet1 = current.itemsCabinet1.map(mapFn);
        else newCurrent.itemsCabinet2 = current.itemsCabinet2.map(mapFn);
      } else if (cabinetIdentifier === 'floorplan') {
        newCurrent.floorPlanItems = current.floorPlanItems.map(mapFn);
      } else if (cabinetId) {
        const externals = getExternalItems(newCurrent, cabinetId);
        if (cabinetIdentifier.startsWith('floor')) externals.floorItems = externals.floorItems.map(mapFn);
        else if (cabinetIdentifier.startsWith('wan-box') && externals.wanAppliance?.instanceId === instanceId) externals.wanAppliance = mapFn(externals.wanAppliance);
        else if (cabinetIdentifier.startsWith('vdsl-modem-box') && externals.vdslModemAppliance?.instanceId === instanceId) externals.vdslModemAppliance = mapFn(externals.vdslModemAppliance);
      }
      break;
    }
     case CabinetActionType.TOGGLE_ITEM_COLOR_THEME: {
      const { instanceId, cabinetIdentifier } = action.payload;
      const cabinetId = getCabinetIdFromExternalLocation(cabinetIdentifier);
      const mapFn = (item: PlacedHardwareItem): PlacedHardwareItem => {
        if (item.instanceId === instanceId) {
          return { ...item, colorTheme: item.colorTheme === 'dark' ? 'light' : 'dark' };
        }
        return item;
      };

      if (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2') {
        if (cabinetIdentifier === 'cabinet1') newCurrent.itemsCabinet1 = current.itemsCabinet1.map(mapFn);
        else newCurrent.itemsCabinet2 = current.itemsCabinet2.map(mapFn);
      } else if (cabinetIdentifier === 'floorplan') {
        newCurrent.floorPlanItems = current.floorPlanItems.map(mapFn);
      } else if (cabinetId) {
        const externals = getExternalItems(newCurrent, cabinetId);
        if (cabinetIdentifier.startsWith('floor')) externals.floorItems = externals.floorItems.map(mapFn);
        else if (cabinetIdentifier.startsWith('wan-box') && externals.wanAppliance?.instanceId === instanceId) externals.wanAppliance = mapFn(externals.wanAppliance);
        else if (cabinetIdentifier.startsWith('vdsl-modem-box') && externals.vdslModemAppliance?.instanceId === instanceId) externals.vdslModemAppliance = mapFn(externals.vdslModemAppliance);
      }
      break;
    }
    case CabinetActionType.TOGGLE_ITEM_EXISTING_STATUS: {
      const { instanceId, cabinetIdentifier } = action.payload;
      const cabinetId = getCabinetIdFromExternalLocation(cabinetIdentifier);
      const mapFn = (item: PlacedHardwareItem) => item.instanceId === instanceId ? { ...item, isExisting: !item.isExisting, userManuallySetExistingStatus: true } : item; // Set manual flag

      if (cabinetIdentifier === 'cabinet1' || cabinetIdentifier === 'cabinet2') {
        if (cabinetIdentifier === 'cabinet1') newCurrent.itemsCabinet1 = current.itemsCabinet1.map(mapFn);
        else newCurrent.itemsCabinet2 = current.itemsCabinet2.map(mapFn);
      } else if (cabinetIdentifier === 'floorplan') {
        newCurrent.floorPlanItems = current.floorPlanItems.map(mapFn);
      } else if (cabinetId) {
        const externals = getExternalItems(newCurrent, cabinetId);
        if (cabinetIdentifier.startsWith('floor')) externals.floorItems = externals.floorItems.map(mapFn);
        else if (cabinetIdentifier.startsWith('wan-box') && externals.wanAppliance?.instanceId === instanceId) externals.wanAppliance = mapFn(externals.wanAppliance);
        else if (cabinetIdentifier.startsWith('vdsl-modem-box') && externals.vdslModemAppliance?.instanceId === instanceId) externals.vdslModemAppliance = mapFn(externals.vdslModemAppliance);
      }
      break;
    }
    case CabinetActionType.START_CONNECTION: {
      const { sourcePoint } = action.payload;
      const getPlacedItemLocal = (cp: ConnectionPoint, stateToSearch: CabinetState): PlacedHardwareItem | undefined => {
        const itemsArray = getPlacedItemArray(stateToSearch, cp.cabinetIdentifier);
        return itemsArray.find(i => i.instanceId === cp.instanceId);
      };

      const sourcePIP = getPlacedItemLocal(sourcePoint, current);
      const sourceItemDefP = sourcePIP ? getDefinitionById(sourcePIP.definitionId, current.hardwareDefinitions) : undefined;
      const sourcePortDefP = sourceItemDefP ? getPortByIdFromDefinition(sourceItemDefP, sourcePoint.portId) : undefined;

      let inferredPreferredCableTypeP: CableType | undefined = undefined;
      if (sourcePortDefP) {
        inferredPreferredCableTypeP = mapPortTypeToCableType(sourcePortDefP.type, sourcePortDefP.powerSocketType);
      }

      newCurrent.pendingConnection = {
        source: { ...sourcePoint, isPoeActive: false },
        preferredCableType: inferredPreferredCableTypeP,
      };
      newCurrent.selectedItemInstanceId = sourcePoint.instanceId;
      newCurrent.selectedItemCabinetIdentifier = sourcePoint.cabinetIdentifier;
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.selectedCabinetIdentifierForDetails = undefined;
      break;
    }
    case CabinetActionType.CANCEL_CONNECTION:
      newCurrent.pendingConnection = undefined;
      break;
    case CabinetActionType.COMPLETE_CONNECTION:
      if (!current.pendingConnection) return state;

      const { source } = current.pendingConnection;
      const { target } = action.payload;
      let finalCableType = action.payload.cableType;

      const getPlacedItem = (cp: ConnectionPoint): PlacedHardwareItem | undefined => {
        const itemsArray = getPlacedItemArray(current, cp.cabinetIdentifier);
        return itemsArray.find(i => i.instanceId === cp.instanceId);
      }

      const sourcePlacedItem = getPlacedItem(source);
      const targetPlacedItem = getPlacedItem(target);

      const sourceItemDef = sourcePlacedItem ? getDefinitionById(sourcePlacedItem.definitionId, current.hardwareDefinitions) : undefined;
      const targetItemDef = targetPlacedItem ? getDefinitionById(targetPlacedItem.definitionId, current.hardwareDefinitions) : undefined;

      if (!sourceItemDef || !targetItemDef) {
        newCurrent.pendingConnection = undefined;
        return state;
      }

      const sourcePortDef = sourceItemDef ? getPortByIdFromDefinition(sourceItemDef, source.portId) : undefined;
      const targetPortDef = targetItemDef ? getPortByIdFromDefinition(targetItemDef, target.portId) : undefined;

      if (!sourcePortDef || !targetPortDef) {
        newCurrent.pendingConnection = undefined;
        return state;
      }

      if (!finalCableType) {
          if (sourcePortDef.isPowerPort && targetPortDef.isPowerPort) {
              if ((sourcePortDef.type === 'PowerOutlet' && targetPortDef.type === 'PowerInlet') ||
                  (sourcePortDef.type === 'PowerInlet' && targetPortDef.type === 'PowerOutlet')) {
                  finalCableType = 'GenericPower';
              } else {
                  console.error(`Incompatible power connection: Cannot connect ${sourcePortDef.type} to ${targetPortDef.type}. Must be Outlet to Inlet or vice-versa.`);
                  newCurrent.pendingConnection = undefined;
                  return state;
              }
          } else if (sourcePortDef.isPowerPort || targetPortDef.isPowerPort) {
              
              console.error(`Incompatible connection: Cannot connect power port ${sourcePortDef.type} to data port ${targetPortDef.type}.`);
              newCurrent.pendingConnection = undefined;
              return state;
          } else { 
              const sourceT = sourcePortDef.type;
              const targetT = targetPortDef.type;

              if (sourceT === 'PassThrough' && targetT === 'PassThrough') {
                  finalCableType = current.pendingConnection?.preferredCableType || 'RJ45'; 
              } else if (sourceT === 'PassThrough') { 
                  finalCableType = mapPortTypeToCableType(targetT, targetPortDef.powerSocketType);
              } else if (targetT === 'PassThrough') { 
                  finalCableType = mapPortTypeToCableType(sourceT, sourcePortDef.powerSocketType);
              } else { 
                  if (current.pendingConnection?.preferredCableType) {
                      finalCableType = current.pendingConnection.preferredCableType;
                      
                  } else {
                      
                      if (sourceT === 'RJ11' && targetT === 'RJ11') finalCableType = 'RJ11Patch';
                      else if ((sourceT === 'SFP' || sourceT === 'SFP+') && (targetT === 'SFP' || targetT === 'SFP+')) finalCableType = 'DAC';
                      else if (sourceT === 'USB' && targetT === 'USB') finalCableType = 'USB';
                      else if (sourceT === 'RJ45' && targetT === 'RJ45') finalCableType = 'RJ45';
                      else if ((sourceT === 'Optical' && targetT === 'Optical') ||
                               (sourceT === 'SFP+' && targetT === 'Optical') ||
                               (sourceT === 'Optical' && targetT === 'SFP+')) {
                          finalCableType = 'OpticalPatch';
                      } else if (sourceT === targetT) {
                          finalCableType = mapPortTypeToCableType(sourceT, sourcePortDef.powerSocketType);
                      }
                  }
              }
          }
      }


      if(!finalCableType) {
        console.error(`Could not determine cable type for connection between ${sourcePortDef.type} (${sourcePortDef.powerSocketType || 'N/A'}) and ${targetPortDef.type} (${targetPortDef.powerSocketType || 'N/A'}).`);
        newCurrent.pendingConnection = undefined;
        return state;
      }

      const isSourceActive = ACTIVE_DEVICE_TYPES.includes(sourceItemDef.type);
      const isTargetActive = ACTIVE_DEVICE_TYPES.includes(targetItemDef.type);
      const isUplink = (finalCableType !== 'GenericPower') && (isSourceActive && isTargetActive);

      const newConnection: Connection = {
        id: uuidv4(),
        source: { ...source, isPoeActive: false },
        target: { ...target, isPoeActive: false },
        cableType: finalCableType,
        isUplink,
        label: '',
      };
      newCurrent.connections = [...current.connections, newConnection];

      if (targetPortDef.type === 'PassThrough' && targetItemDef.type !== 'cable-organizer') { 
        newCurrent.pendingConnection = {
            source: target,
            preferredCableType: finalCableType,
        };
        newCurrent.selectedItemInstanceId = target.instanceId;
        newCurrent.selectedItemCabinetIdentifier = target.cabinetIdentifier;
        newCurrent.selectedConnectionId = undefined;
        newCurrent.highlightedCablePathSegments = [];
        newCurrent.selectedCabinetIdentifierForDetails = undefined;
      } else {
        newCurrent.pendingConnection = undefined;
      }
      break;
    case CabinetActionType.REMOVE_CONNECTION: {
      const { connectionId: idToDelete } = action.payload;
      const pathToRemove = traceFullPathForConnection(idToDelete, current.connections, current.hardwareDefinitions, getPlacedItemArray, current);

      
      if (pathToRemove.length > 0) {
        newCurrent.connections = current.connections.filter(conn => !pathToRemove.includes(conn.id));
      } else {
        
        newCurrent.connections = current.connections.filter(conn => conn.id !== idToDelete);
      }

      
      let shouldClearSelection = false;
      if (current.selectedConnectionId === idToDelete) {
        shouldClearSelection = true;
      } else if (current.highlightedCablePathSegments && current.highlightedCablePathSegments.includes(idToDelete)) {
        shouldClearSelection = true;
      } else if (current.selectedConnectionId && pathToRemove.includes(current.selectedConnectionId)) {
        
        shouldClearSelection = true;
      }


      if (shouldClearSelection) {
        newCurrent.selectedItemInstanceId = undefined;
        newCurrent.selectedItemCabinetIdentifier = undefined;
        newCurrent.selectedDefinitionIdForPreview = undefined;
        newCurrent.selectedConnectionId = undefined;
        newCurrent.highlightedCablePathSegments = [];
        newCurrent.pendingConnection = undefined;
        newCurrent.selectedCabinetIdentifierForDetails = undefined;
      }

      
      const pendingSource = newCurrent.pendingConnection?.source;
      if (pendingSource) {
        
        const wasPendingSourceAffected = current.connections.some(conn =>
          pathToRemove.includes(conn.id) && 
          (
            (conn.source.instanceId === pendingSource.instanceId && conn.source.portId === pendingSource.portId && conn.source.cabinetIdentifier === pendingSource.cabinetIdentifier) ||
            (conn.target.instanceId === pendingSource.instanceId && conn.target.portId === pendingSource.portId && conn.target.cabinetIdentifier === pendingSource.cabinetIdentifier)
          )
        );
        if (wasPendingSourceAffected) {
          newCurrent.pendingConnection = undefined;
        }
      }
      break;
    }
    case CabinetActionType.UPDATE_CONNECTION_DETAILS: {
      const { connectionId, label, customColor, customName } = action.payload;
      newCurrent.connections = current.connections.map(conn => {
        if (conn.id === connectionId) {
          const updatedConn = { ...conn, label: label !== undefined ? label : conn.label };
          if (customColor && customColor !== '#808080') {
            updatedConn.customColor = customColor;
            updatedConn.customName = customName || conn.customName || `Custom Cable ${connectionId.substring(0,4)}`;
          } else if (customColor === '#808080' || customColor === undefined) {
            updatedConn.customColor = undefined;
            updatedConn.customName = undefined;
          }
          return updatedConn;
        }
        return conn;
      });
      break;
    }
    case CabinetActionType.SELECT_CONNECTION:
        newCurrent.selectedConnectionId = action.payload.connectionId;
        newCurrent.selectedItemInstanceId = undefined;
        newCurrent.selectedItemCabinetIdentifier = undefined;
        newCurrent.selectedDefinitionIdForPreview = undefined;
        newCurrent.pendingConnection = undefined;
        newCurrent.selectedCabinetIdentifierForDetails = undefined;
        break;
    case CabinetActionType.SET_HIGHLIGHTED_CABLE_PATH: {
        const { connectionId, portInfo } = action.payload;
        let startConnIdToTrace: string | undefined = connectionId;

        if (!startConnIdToTrace && portInfo) {
            const connFromPort = newCurrent.connections.find(c =>
                (c.source.instanceId === portInfo.instanceId && c.source.portId === portInfo.portId && c.source.cabinetIdentifier === portInfo.cabinetIdentifier) ||
                (c.target.instanceId === portInfo.instanceId && c.target.portId === portInfo.portId && c.target.cabinetIdentifier === portInfo.cabinetIdentifier)
            );
            if (connFromPort) {
              startConnIdToTrace = connFromPort.id;
            }
        }

        if (startConnIdToTrace) {
            newCurrent.highlightedCablePathSegments = traceFullPathForConnection(
                startConnIdToTrace,
                newCurrent.connections,
                newCurrent.hardwareDefinitions,
                getPlacedItemArray,
                newCurrent
            );
        } else {
            newCurrent.highlightedCablePathSegments = [];
        }
        break;
    }
    case CabinetActionType.BULK_ADD_CONNECTIONS: {
      const newConnsToAdd: Connection[] = action.payload.connections.map(params => ({
        id: uuidv4(),
        source: { ...params.source, isPoeActive: false },
        target: { ...params.target, isPoeActive: false },
        cableType: params.cableType,
        isUplink: params.isUplink,
        label: params.label || '',
      }));
      newCurrent.connections = [...current.connections, ...newConnsToAdd];
      break;
    }
    case CabinetActionType.TOGGLE_CONNECTION_PORT_POE: {
      const { connectionId, pointToToggle } = action.payload;
      newCurrent.connections = current.connections.map(conn => {
        if (conn.id === connectionId) {
          const updatedConn = { ...conn };
          if (pointToToggle === 'source') {
            updatedConn.source = { ...conn.source, isPoeActive: !conn.source.isPoeActive };
          } else {
            updatedConn.target = { ...conn.target, isPoeActive: !conn.target.isPoeActive };
          }
          return updatedConn;
        }
        return conn;
      });
      break;
    }
    case CabinetActionType.SET_ZOOM_LEVEL:
      const newZoom = Math.max(0.5, Math.min(action.payload, 2.0));
      newCurrent.zoomLevel = newZoom;
      if (current.displayMode === 'rack') {
        newCurrent.lastRackZoomLevel = newZoom;
      }
      break;
    case CabinetActionType.TOGGLE_UPLINK_FILTER:
      newCurrent.filterUplinksOnly = !current.filterUplinksOnly;
      break;
    case CabinetActionType.TOGGLE_CABLE_VISIBILITY:
      newCurrent.areCablesVisible = !current.areCablesVisible;
      break;
    case CabinetActionType.SET_CABLE_VISIBILITY:
      newCurrent.areCablesVisible = action.payload;
      return { ...state, current: newCurrent };
    case CabinetActionType.SET_UPLINK_FILTER:
      newCurrent.filterUplinksOnly = action.payload;
      return { ...state, current: newCurrent };
    case CabinetActionType.SET_DRAGGED_ITEM:
      newCurrent.draggedItemInstanceId = action.payload.instanceId;
      break;
    case CabinetActionType.CLEAR_DRAGGED_ITEM:
      newCurrent.draggedItemInstanceId = undefined;
      break;
    case CabinetActionType.TOGGLE_THEME:
      newCurrent.theme = current.theme === 'light' ? 'dark' : 'light';
      break;
    case CabinetActionType.SET_APP_MODE:
      const newMode = action.payload;
      newCurrent.appMode = newMode;
      const updateItemExistingStatus = (item: PlacedHardwareItem): PlacedHardwareItem => {
        if (item.userManuallySetExistingStatus) {
          return item; // User manually set it, so don't change
        }
        return {
          ...item,
          isExisting: newMode === 'design', // Design mode means existing=true, Sales mode means existing=false
        };
      };
      newCurrent.itemsCabinet1 = newCurrent.itemsCabinet1.map(updateItemExistingStatus);
      newCurrent.itemsCabinet2 = newCurrent.itemsCabinet2.map(updateItemExistingStatus);
      newCurrent.floorPlanItems = newCurrent.floorPlanItems.map(updateItemExistingStatus);
      newCurrent.externalItems1.floorItems = newCurrent.externalItems1.floorItems.map(updateItemExistingStatus);
      if (newCurrent.externalItems1.wanAppliance) newCurrent.externalItems1.wanAppliance = updateItemExistingStatus(newCurrent.externalItems1.wanAppliance);
      if (newCurrent.externalItems1.vdslModemAppliance) newCurrent.externalItems1.vdslModemAppliance = updateItemExistingStatus(newCurrent.externalItems1.vdslModemAppliance);
      newCurrent.externalItems2.floorItems = newCurrent.externalItems2.floorItems.map(updateItemExistingStatus);
      if (newCurrent.externalItems2.wanAppliance) newCurrent.externalItems2.wanAppliance = updateItemExistingStatus(newCurrent.externalItems2.wanAppliance);
      if (newCurrent.externalItems2.vdslModemAppliance) newCurrent.externalItems2.vdslModemAppliance = updateItemExistingStatus(newCurrent.externalItems2.vdslModemAppliance);
      break;
    case CabinetActionType.ADD_RACK_ANNOTATION: {
        const newAnnotation: RackAnnotation = {
            ...action.payload,
            id: uuidv4(),
        };
        newCurrent.rackAnnotations = [...current.rackAnnotations, newAnnotation];
        break;
    }
    case CabinetActionType.UPDATE_RACK_ANNOTATION: {
        newCurrent.rackAnnotations = current.rackAnnotations.map(ann =>
            ann.id === action.payload.id ? { ...ann, ...action.payload } : ann
        );
        break;
    }
    case CabinetActionType.REMOVE_RACK_ANNOTATION: {
        newCurrent.rackAnnotations = current.rackAnnotations.filter(ann => ann.id !== action.payload.id);
        break;
    }
    case CabinetActionType.TOGGLE_CHECKLIST_ITEM: {
        const { itemId, completed } = action.payload;
        newCurrent.checklistCompletionStatus = {
            ...current.checklistCompletionStatus,
            [itemId]: completed,
        };
        break;
    }
    case CabinetActionType.SET_DISPLAY_MODE: {
      const newDisplayMode = action.payload;
      if (newDisplayMode === 'floorplan' && current.displayMode === 'rack') {
        newCurrent.lastRackZoomLevel = current.zoomLevel;
        newCurrent.zoomLevel = 1.0;
      } else if (newDisplayMode === 'rack' && current.displayMode === 'floorplan') {
        newCurrent.zoomLevel = current.lastRackZoomLevel || 1.4;
      }
      newCurrent.displayMode = newDisplayMode;
      break;
    }
    case CabinetActionType.SET_FLOOR_PLAN_IMAGE: {
      newCurrent.floorPlanImage = action.payload;
      break;
    }
    case CabinetActionType.ADD_ITEM_TO_FLOOR_PLAN: {
      const { definitionId, xPositionPx, yPositionPx, sourceCabinetId } = action.payload;
      const definition = current.hardwareDefinitions.find(d => d.id === definitionId);
      
      if (!definition || (definition.type !== 'cabinet' && definition.sizeU !== undefined)) {
        return state;
      }

      const newItem = createPlacedItem(definitionId, undefined, xPositionPx, yPositionPx);
      
      if (sourceCabinetId) {
        newItem.sourceCabinetId = sourceCabinetId;
      }
      
      newCurrent.floorPlanItems = [...current.floorPlanItems, newItem];
      newCurrent.selectedItemInstanceId = newItem.instanceId;
      newCurrent.selectedItemCabinetIdentifier = 'floorplan';
      
      newCurrent.selectedDefinitionIdForPreview = undefined;
      newCurrent.selectedConnectionId = undefined;
      newCurrent.highlightedCablePathSegments = [];
      newCurrent.selectedCabinetIdentifierForDetails = undefined;
      break;
    }
    case CabinetActionType.MOVE_ITEM_ON_FLOOR_PLAN: {
      const { instanceId, xPositionPx, yPositionPx } = action.payload;
      newCurrent.floorPlanItems = current.floorPlanItems.map(item => 
        item.instanceId === instanceId 
          ? { ...item, xPositionPx, yPositionPx } 
          : item
      );
      break;
    }
    case CabinetActionType.REMOVE_ITEM_FROM_FLOOR_PLAN: {
      const { instanceId } = action.payload;
      clearConnectionsForInstance(instanceId);
      newCurrent.floorPlanItems = current.floorPlanItems.filter(item => item.instanceId !== instanceId);
      if (current.selectedItemInstanceId === instanceId) {
        newCurrent.selectedItemInstanceId = undefined;
        newCurrent.selectedItemCabinetIdentifier = undefined;
      }
      break;
    }
    case CabinetActionType.UNDO:
      if (history.length > 0) {
        const previous = history[history.length - 1];
        const newHistory = history.slice(0, history.length - 1);
        return { current: previous, history: newHistory, future: [current, ...state.future] };
      }
      return state;
    case CabinetActionType.REDO:
      if (state.future.length > 0) {
        const next = state.future[0];
        const newFuture = state.future.slice(1);
        return { current: next, history: [...history, current], future: newFuture };
      }
      return state;
    default:
      return state;
  }

  const nonHistoryActions = [
    CabinetActionType.SELECT_ITEM,
    CabinetActionType.CLEAR_SELECTION,
    CabinetActionType.SELECT_DEFINITION_FOR_PREVIEW,
    CabinetActionType.SELECT_CONNECTION,
    CabinetActionType.SELECT_CABINET_FOR_DETAILS,
    CabinetActionType.SET_HIGHLIGHTED_CABLE_PATH,
    CabinetActionType.UNDO,
    CabinetActionType.REDO,
    CabinetActionType.LOAD_STATE,
    CabinetActionType.SET_CABLE_VISIBILITY,
    CabinetActionType.SET_UPLINK_FILTER,
    CabinetActionType.SET_DRAGGED_ITEM,
    CabinetActionType.CLEAR_DRAGGED_ITEM,
  ];

  const itemSnapshotMapper = (item: PlacedHardwareItem) => ({
    ...item,
    managementInfo: item.managementInfo || {},
    pduSocketOrientation: item.pduSocketOrientation,
    isExisting: item.isExisting || false,
    userManuallySetExistingStatus: item.userManuallySetExistingStatus || false,
    customImageUrl: item.customImageUrl,
    customImageThumbnailUrl: item.customImageThumbnailUrl, // Include thumbnail
    onShelfInstanceId: item.onShelfInstanceId,
    shelfSlot: item.shelfSlot,
    xPositionPx: item.xPositionPx,
    yPositionPx: item.yPositionPx,
    customPrice: item.customPrice,
    sourceCabinetId: item.sourceCabinetId,
  });

  const externalItemsSnapshotMapper = (externals: ExternalItems) => ({
      floorItems: externals.floorItems.map(itemSnapshotMapper),
      wanAppliance: externals.wanAppliance ? itemSnapshotMapper(externals.wanAppliance) : undefined,
      vdslModemAppliance: externals.vdslModemAppliance ? itemSnapshotMapper(externals.vdslModemAppliance) : undefined,
  });


  if (!nonHistoryActions.includes(action.type) || action.type === CabinetActionType.SET_APP_MODE || action.type === CabinetActionType.TOGGLE_THEME || action.type === CabinetActionType.TOGGLE_CHECKLIST_ITEM) { 
     const relevantCurrentStateSnapshot: Partial<CabinetState> = {
        cabinet1Name: newCurrent.cabinet1Name,
        cabinetSizeU: newCurrent.cabinetSizeU,
        cabinet1MountingType: newCurrent.cabinet1MountingType,
        itemsCabinet1: newCurrent.itemsCabinet1.map(itemSnapshotMapper),
        externalItems1: externalItemsSnapshotMapper(newCurrent.externalItems1),
        isCabinet2Enabled: newCurrent.isCabinet2Enabled,
        cabinet2Name: newCurrent.cabinet2Name,
        cabinet2SizeU: newCurrent.cabinet2SizeU,
        cabinet2MountingType: newCurrent.cabinet2MountingType,
        itemsCabinet2: newCurrent.itemsCabinet2.map(itemSnapshotMapper),
        externalItems2: externalItemsSnapshotMapper(newCurrent.externalItems2),
        selectedCabinetIdentifierForDetails: newCurrent.selectedCabinetIdentifierForDetails,
        viewMode: newCurrent.viewMode,
        connections: newCurrent.connections.map(c => ({...c, label: c.label || '', customColor: c.customColor, customName: c.customName })),
        rackAnnotations: newCurrent.rackAnnotations,
        filterUplinksOnly: newCurrent.filterUplinksOnly,
        areCablesVisible: newCurrent.areCablesVisible,
        pendingConnection: newCurrent.pendingConnection,
        selectedConnectionId: newCurrent.selectedConnectionId,
        highlightedCablePathSegments: newCurrent.highlightedCablePathSegments,
        zoomLevel: newCurrent.zoomLevel,
        lastRackZoomLevel: newCurrent.lastRackZoomLevel,
        appMode: newCurrent.appMode, 
        theme: newCurrent.theme,
        checklistCompletionStatus: newCurrent.checklistCompletionStatus,
        displayMode: newCurrent.displayMode,
        floorPlanImage: newCurrent.floorPlanImage,
        floorPlanItems: newCurrent.floorPlanItems.map(itemSnapshotMapper),
     };
     const relevantOldStateSnapshot: Partial<CabinetState> = {
        cabinet1Name: current.cabinet1Name,
        cabinetSizeU: current.cabinetSizeU,
        cabinet1MountingType: current.cabinet1MountingType,
        itemsCabinet1: current.itemsCabinet1.map(itemSnapshotMapper),
        externalItems1: externalItemsSnapshotMapper(current.externalItems1),
        isCabinet2Enabled: current.isCabinet2Enabled,
        cabinet2Name: current.cabinet2Name,
        cabinet2SizeU: current.cabinet2SizeU,
        cabinet2MountingType: current.cabinet2MountingType,
        itemsCabinet2: current.itemsCabinet2.map(itemSnapshotMapper),
        externalItems2: externalItemsSnapshotMapper(current.externalItems2),
        selectedCabinetIdentifierForDetails: current.selectedCabinetIdentifierForDetails,
        viewMode: current.viewMode,
        connections: current.connections.map(c => ({...c, label: c.label || '', customColor: c.customColor, customName: c.customName })),
        rackAnnotations: current.rackAnnotations,
        filterUplinksOnly: current.filterUplinksOnly,
        areCablesVisible: current.areCablesVisible,
        pendingConnection: current.pendingConnection,
        selectedConnectionId: current.selectedConnectionId,
        highlightedCablePathSegments: current.highlightedCablePathSegments,
        zoomLevel: current.zoomLevel,
        lastRackZoomLevel: current.lastRackZoomLevel,
        appMode: current.appMode, 
        theme: current.theme,
        checklistCompletionStatus: current.checklistCompletionStatus,
        displayMode: current.displayMode,
        floorPlanImage: current.floorPlanImage,
        floorPlanItems: current.floorPlanItems.map(itemSnapshotMapper),
     };

    if (JSON.stringify(relevantCurrentStateSnapshot) !== JSON.stringify(relevantOldStateSnapshot)) {
      return { current: newCurrent, history: [...history, current], future: [] };
    }
  }
  return { ...state, current: newCurrent };
};

const getDefinitionById = (definitionId: string, definitions: HardwareItemDefinition[]): HardwareItemDefinition | undefined => {
  return definitions.find(def => def.id === definitionId);
};


export const CabinetProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cabinetReducer, initialFullState);

  const getDefByIdCallback = useCallback((id: string): HardwareItemDefinition | undefined => {
    return state.current.hardwareDefinitions.find(def => def.id === id);
  }, [state.current.hardwareDefinitions]);

  const getPortByIdCallback = useCallback((definition: HardwareItemDefinition, portId: string): Port | undefined => {
    return definition.ports.find(p => p.id === portId);
  }, []);

  const getConnectionsForItemCallback = useCallback((instanceId: string, cabinetIdentifier: CabinetOrFloor): Connection[] => {
    return state.current.connections.filter(
      conn => (conn.source.instanceId === instanceId && conn.source.cabinetIdentifier === cabinetIdentifier) ||
              (conn.target.instanceId === instanceId && conn.target.cabinetIdentifier === cabinetIdentifier)
    );
  }, [state.current.connections]);

  const getTotalPriceCallback = useCallback((): number => {
    let total = 0;
    const allPlacedItems: PlacedHardwareItem[] = [
      ...state.current.itemsCabinet1, ...state.current.itemsCabinet2,
      ...state.current.externalItems1.floorItems, ...state.current.externalItems2.floorItems,
      ...state.current.floorPlanItems,
    ];
    if (state.current.externalItems1.wanAppliance) allPlacedItems.push(state.current.externalItems1.wanAppliance);
    if (state.current.externalItems1.vdslModemAppliance) allPlacedItems.push(state.current.externalItems1.vdslModemAppliance);
    if (state.current.externalItems2.wanAppliance) allPlacedItems.push(state.current.externalItems2.wanAppliance);
    if (state.current.externalItems2.vdslModemAppliance) allPlacedItems.push(state.current.externalItems2.vdslModemAppliance);

    total = allPlacedItems.reduce((subTotal, placedItem) => {
      if (placedItem.isExisting) return subTotal;
      if (placedItem.customPrice !== undefined) {
        return subTotal + placedItem.customPrice;
      }
      const definition = getDefByIdCallback(placedItem.definitionId);
      let itemPrice = definition?.price || 0;
      if (definition?.canBePoE && placedItem.isPoEConfigActive && definition.poePriceIncrement) {
        itemPrice += definition.poePriceIncrement;
      }
      return subTotal + itemPrice;
    }, 0);
    
    return total;
  }, [state.current, getDefByIdCallback]);

  const contextValue: ExtendedCabinetContextType = {
    ...state.current,
    history: state.history,
    future: state.future,
    dispatch,
    getDefinitionById: getDefByIdCallback,
    getTotalPrice: getTotalPriceCallback,
    getConnectionsForItem: getConnectionsForItemCallback,
    getPortById: getPortByIdCallback,
  };

  return <CabinetContext.Provider value={contextValue}>{children}</CabinetContext.Provider>;
};

export const useCabinet = (): ExtendedCabinetContextType => {
  const context = useContext(CabinetContext);
  if (!context) {
    throw new Error('useCabinet must be used within a CabinetProvider');
  }
  return context;
};