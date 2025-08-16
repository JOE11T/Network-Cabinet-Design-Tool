

import React from 'react';
import { CabinetState, HardwareItemDefinition, CabinetSizeU, Port, Connection, PendingConnectionInfo, PlacedHardwareItem, ConnectionPoint, CabinetOrFloor, ManagementInfo, RackAnnotation, CabinetMountingType, AppMode, ExternalItems, DisplayMode } from '../types';
import { INITIAL_HARDWARE_DEFINITIONS, DEFAULT_CABINET_SIZE } from '../constants';
import GenericDeviceIcon from '../components/icons/GenericDeviceIcon';
import GenericDeviceIcon_Rear from '../components/icons/GenericDeviceIcon_Rear';
import LeasedLineSourceIcon from '../components/icons/LeasedLineSourceIcon'; 

const STORAGE_KEY = 'networkCabinetDesign_v18'; 

const initialChecklistItemsForStorage = [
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

const initialChecklistStatusForStorage: Record<string, boolean> = initialChecklistItemsForStorage.reduce((acc, item) => {
  acc[item.id] = item.completed;
  return acc;
}, {} as Record<string, boolean>);


export const saveStateToLocalStorage = (state: CabinetState): void => {
  try {
    const serializableHardwareDefinitions = state.hardwareDefinitions.map(def => {
      const serializableDef: any = { ...def };
      if (typeof def.frontSvg === 'function') {
        serializableDef.frontSvgName = def.type === 'custom' ? `custom:${def.name}:${def.sizeU}` : def.frontSvg.name;
      }
      delete serializableDef.frontSvg; 

      if (typeof def.rearSvg === 'function') {
        serializableDef.rearSvgName = def.type === 'custom' ? `custom-rear:${def.name}:${def.sizeU}` : def.rearSvg?.name;
      }
      delete serializableDef.rearSvg; 
      
      if (typeof def.paletteSvg === 'function') { 
        serializableDef.paletteSvgName = def.type === 'custom' ? `custom-palette:${def.name}:${def.sizeU}` : def.paletteSvg?.name;
      }
      delete serializableDef.paletteSvg;

      return serializableDef;
    });
    
    const mapItemsForSave = (items: PlacedHardwareItem[]): any[] => {
        return items.map(item => ({ 
            ...item, 
            managementInfo: item.managementInfo || {},
            pduSocketOrientation: item.pduSocketOrientation || undefined, 
            customImageUrl: item.customImageUrl || undefined, 
            userManuallySetExistingStatus: item.userManuallySetExistingStatus || false, // Save new flag
            xPositionPx: item.xPositionPx, 
            yPositionPx: item.yPositionPx,
            customPrice: item.customPrice,
        }));
    }

    const mapExternalItemsForSave = (externals: ExternalItems) => ({
      wanAppliance: externals.wanAppliance ? mapItemsForSave([externals.wanAppliance])[0] : undefined,
      vdslModemAppliance: externals.vdslModemAppliance ? mapItemsForSave([externals.vdslModemAppliance])[0] : undefined,
      floorItems: mapItemsForSave(externals.floorItems),
    });

    const stateToSave = { 
        ...state, 
        hardwareDefinitions: serializableHardwareDefinitions,
        connections: state.connections.map(c => ({ 
            ...c, 
            label: c.label || '',
            customColor: c.customColor || undefined,
            customName: c.customName || undefined,
        })), 
        itemsCabinet1: mapItemsForSave(state.itemsCabinet1),
        itemsCabinet2: mapItemsForSave(state.itemsCabinet2),
        floorPlanItems: mapItemsForSave(state.floorPlanItems),
        externalItems1: mapExternalItemsForSave(state.externalItems1),
        externalItems2: mapExternalItemsForSave(state.externalItems2),
        rackAnnotations: state.rackAnnotations || [],
        cabinet1MountingType: state.cabinet1MountingType || 'wall',
        cabinet2MountingType: state.cabinet2MountingType || 'wall',
        highlightedCablePathSegments: [], 
        lastRackZoomLevel: state.lastRackZoomLevel || state.zoomLevel,
        appMode: state.appMode || 'sales', 
        displayMode: state.displayMode || 'rack',
        floorPlanImage: state.floorPlanImage || null,
        checklistCompletionStatus: state.checklistCompletionStatus || initialChecklistStatusForStorage,
    };
    // Clean up deprecated fields before saving
    delete (stateToSave as any).floorItems;
    delete (stateToSave as any).wanAppliance;
    delete (stateToSave as any).vdslModemAppliance;
    
    const serializedState = JSON.stringify(stateToSave);
    localStorage.setItem(STORAGE_KEY, serializedState);
  } catch (error) {
    console.error("Error saving state to localStorage:", error);
  }
};


export const rehydrateStateFromObject = (
    storedState: any 
): CabinetState | null => {
  try {
    const initialDefsMap = new Map<string, HardwareItemDefinition>(
        INITIAL_HARDWARE_DEFINITIONS.map(def => [def.id, def])
    );
    
    const hardwareDefinitionsFromStorage = Array.isArray(storedState.hardwareDefinitions) ? storedState.hardwareDefinitions : [];

    const rehydratedDefinitions = hardwareDefinitionsFromStorage.map((storedDef: any) => {
      const initialDef = initialDefsMap.get(storedDef.id);
      let frontSvgComponent: HardwareItemDefinition['frontSvg'] = (props) => React.createElement(GenericDeviceIcon, {...props, customName: "Error Front", sizeU: 1});
      let rearSvgComponent: HardwareItemDefinition['rearSvg'] = undefined;
      let paletteSvgComponent: HardwareItemDefinition['paletteSvg'] = undefined;

      if (initialDef) { 
        frontSvgComponent = initialDef.frontSvg;
        rearSvgComponent = initialDef.rearSvg;
        paletteSvgComponent = initialDef.paletteSvg;
      } else if (storedDef.type === 'custom') {
         if (storedDef.frontSvgName?.startsWith('custom:')) {
            frontSvgComponent = (props: React.SVGProps<SVGSVGElement> & { isPreview?: boolean; customName?: string; sizeU?: number }) =>
                React.createElement(GenericDeviceIcon, { ...props, customName: storedDef.name, sizeU: storedDef.sizeU });
         }
         if (storedDef.rearSvgName?.startsWith('custom-rear:')) {
             rearSvgComponent = (props: React.SVGProps<SVGSVGElement> & { isPreview?: boolean; customName?: string; sizeU?: number }) =>
                React.createElement(GenericDeviceIcon_Rear, { ...props, customName: storedDef.name, sizeU: storedDef.sizeU });
         }
         if (storedDef.paletteSvgName?.startsWith('custom-palette:')) { 
            paletteSvgComponent = (props: React.SVGProps<SVGSVGElement> & { isPreview?: boolean; customName?: string; sizeU?: number }) =>
                React.createElement(GenericDeviceIcon, { ...props, customName: storedDef.name, sizeU: storedDef.sizeU });
         }
      }
      
      if (!paletteSvgComponent && frontSvgComponent && !initialDef?.paletteSvg && storedDef.id !== 'leased-line-termination') {
          paletteSvgComponent = frontSvgComponent;
      }
       
      if (storedDef.id === 'cable-tie' && initialDef?.paletteSvg) {
        paletteSvgComponent = initialDef.paletteSvg;
      } else if (storedDef.paletteSvgName === 'LeasedLineSourceIcon' && !paletteSvgComponent) {
          paletteSvgComponent = LeasedLineSourceIcon;
      }


      const depth = storedDef.depth || 
                    (initialDef?.depth) || 
                    (storedDef.type === 'pdu' ? 'rear-pdu' : 
                     (storedDef.sizeU ? 
                       (storedDef.type === 'patch-panel' || storedDef.type === 'cable-management' || storedDef.type === 'blank-panel' || storedDef.type === 'isp-equipment' || storedDef.type === 'router' ? 'shallow' : 'full') 
                       : undefined));
      
      return {
        ...storedDef,
        frontSvg: frontSvgComponent,
        rearSvg: rearSvgComponent,
        paletteSvg: paletteSvgComponent,
        ports: storedDef.ports || initialDef?.ports || [],
        depth: depth,
      } as HardwareItemDefinition; 
    });

    const finalDefinitionsMap = new Map<string, HardwareItemDefinition>();
    INITIAL_HARDWARE_DEFINITIONS.forEach(initDef => {
        const rehydratedVersion = rehydratedDefinitions.find(rd => rd.id === initDef.id);
        finalDefinitionsMap.set(initDef.id, rehydratedVersion || { ...initDef, ports: initDef.ports || [], depth: initDef.depth, paletteSvg: initDef.paletteSvg || initDef.frontSvg });
    });
    rehydratedDefinitions.forEach(rehydratedDef => {
        if (!finalDefinitionsMap.has(rehydratedDef.id)) { 
            finalDefinitionsMap.set(rehydratedDef.id, { ...rehydratedDef, paletteSvg: rehydratedDef.paletteSvg || rehydratedDef.frontSvg });
        }
    });

    const mapPlacedItem = (item: any, defs: HardwareItemDefinition[]): PlacedHardwareItem => {
      const definition = defs.find(d => d.id === item.definitionId);
      let itemColorTheme = item.colorTheme || undefined;
      if (itemColorTheme === undefined && definition &&
          (definition.type === 'cable-management' || definition.type === 'blank-panel' || definition.type === 'cable-organizer' || definition.type === 'rack-shelf')) {
          itemColorTheme = 'dark';
      }
      return {
        ...item,
        uPosition: item.xPositionPx === undefined && item.yPositionPx === undefined ? item.uPosition : undefined, 
        colorTheme: itemColorTheme,
        isPoEConfigActive: item.isPoEConfigActive === undefined 
                           ? (item.isPoEActive === undefined ? (definition?.isPoE || false) : item.isPoEActive) 
                           : item.isPoEConfigActive,
        managementInfo: item.managementInfo || {},
        pduSocketOrientation: item.pduSocketOrientation || (definition?.type === 'pdu' && definition?.depth === 'rear-pdu' ? 'rear-cabinet' : undefined),
        customImageUrl: item.customImageUrl || undefined,
        userManuallySetExistingStatus: item.userManuallySetExistingStatus || false, 
        onShelfInstanceId: item.onShelfInstanceId || undefined,
        shelfSlot: item.shelfSlot || undefined,
        xPositionPx: item.xPositionPx, 
        yPositionPx: item.yPositionPx,
        customPrice: item.customPrice,
      };
    };

    // --- MIGRATION LOGIC ---
    // Check if the old top-level fields exist. If so, migrate to the new structure.
    let externalItems1: ExternalItems = storedState.externalItems1 || { floorItems: [], wanAppliance: undefined, vdslModemAppliance: undefined };
    let externalItems2: ExternalItems = storedState.externalItems2 || { floorItems: [], wanAppliance: undefined, vdslModemAppliance: undefined };
    let migratedConnections = storedState.connections || [];

    if (storedState.floorItems || storedState.wanAppliance || storedState.vdslModemAppliance) {
        externalItems1 = {
            floorItems: (storedState.floorItems || []).map((item: any) => mapPlacedItem(item, Array.from(finalDefinitionsMap.values()))),
            wanAppliance: storedState.wanAppliance ? mapPlacedItem(storedState.wanAppliance, Array.from(finalDefinitionsMap.values())) : undefined,
            vdslModemAppliance: storedState.vdslModemAppliance ? mapPlacedItem(storedState.vdslModemAppliance, Array.from(finalDefinitionsMap.values())) : undefined,
        };
        // Old saves only had one set of external items, so externalItems2 is empty.
        externalItems2 = { floorItems: [], wanAppliance: undefined, vdslModemAppliance: undefined };

        // Migrate connection identifiers
        migratedConnections = (storedState.connections || []).map((conn: any) => {
            const migrateIdentifier = (id: string) => {
                if (id === 'floor') return 'floor1';
                if (id === 'wan-box') return 'wan-box1';
                if (id === 'vdsl-modem-box') return 'vdsl-modem-box1';
                if (id === 'rack1') return 'cabinet1';
                return id;
            };
            return {
                ...conn,
                source: { ...conn.source, cabinetIdentifier: migrateIdentifier(conn.source.cabinetIdentifier || conn.source.rackIdentifier) },
                target: { ...conn.target, cabinetIdentifier: migrateIdentifier(conn.target.cabinetIdentifier || conn.target.rackIdentifier) },
            }
        });
    } else if (storedState.externalItems1) {
        externalItems1 = {
            floorItems: (storedState.externalItems1.floorItems || []).map((item: any) => mapPlacedItem(item, Array.from(finalDefinitionsMap.values()))),
            wanAppliance: storedState.externalItems1.wanAppliance ? mapPlacedItem(storedState.externalItems1.wanAppliance, Array.from(finalDefinitionsMap.values())) : undefined,
            vdslModemAppliance: storedState.externalItems1.vdslModemAppliance ? mapPlacedItem(storedState.externalItems1.vdslModemAppliance, Array.from(finalDefinitionsMap.values())) : undefined,
        };
    }
    
    if (storedState.externalItems2) {
         externalItems2 = {
            floorItems: (storedState.externalItems2.floorItems || []).map((item: any) => mapPlacedItem(item, Array.from(finalDefinitionsMap.values()))),
            wanAppliance: storedState.externalItems2.wanAppliance ? mapPlacedItem(storedState.externalItems2.wanAppliance, Array.from(finalDefinitionsMap.values())) : undefined,
            vdslModemAppliance: storedState.externalItems2.vdslModemAppliance ? mapPlacedItem(storedState.externalItems2.vdslModemAppliance, Array.from(finalDefinitionsMap.values())) : undefined,
        };
    }


    const itemsFromStorageCabinet1 = storedState.itemsCabinet1 || storedState.items || [];
    const itemsFromStorageCabinet2 = storedState.itemsCabinet2 || [];
    
    let loadedItemsCabinet1 = itemsFromStorageCabinet1.map((item: any) => mapPlacedItem(item, Array.from(finalDefinitionsMap.values())));
    let loadedItemsCabinet2 = itemsFromStorageCabinet2.map((item: any) => mapPlacedItem(item, Array.from(finalDefinitionsMap.values())));
    const loadedFloorPlanItems = (storedState.floorPlanItems || []).map((item: any) => mapPlacedItem(item, Array.from(finalDefinitionsMap.values())));
    
    const rehydratedCabinetState: CabinetState = { 
        cabinet1Name: storedState.cabinet1Name || "Cabinet 1",
        cabinetSizeU: storedState.cabinetSizeU || DEFAULT_CABINET_SIZE,
        cabinet1MountingType: storedState.cabinet1MountingType || 'wall',
        itemsCabinet1: loadedItemsCabinet1,
        externalItems1,
        isCabinet2Enabled: storedState.isCabinet2Enabled === undefined ? false : storedState.isCabinet2Enabled,
        cabinet2Name: storedState.cabinet2Name || "Cabinet 2",
        cabinet2SizeU: storedState.cabinet2SizeU || DEFAULT_CABINET_SIZE,
        cabinet2MountingType: storedState.cabinet2MountingType || 'wall',
        itemsCabinet2: loadedItemsCabinet2,
        externalItems2,
        selectedItemInstanceId: storedState.selectedItemInstanceId || undefined,
        selectedItemCabinetIdentifier: storedState.selectedItemCabinetIdentifier || undefined,
        selectedDefinitionIdForPreview: storedState.selectedDefinitionIdForPreview || undefined,
        selectedConnectionId: storedState.selectedConnectionId || undefined,
        selectedCabinetIdentifierForDetails: storedState.selectedCabinetIdentifierForDetails || undefined,
        hardwareDefinitions: Array.from(finalDefinitionsMap.values()),
        viewMode: storedState.viewMode || 'front',
        connections: migratedConnections.map((conn: any): Connection => ({
          id: conn.id,
          source: {
            instanceId: conn.source.instanceId,
            portId: conn.source.portId,
            cabinetIdentifier: conn.source.cabinetIdentifier,
            isPoeActive: !!conn.source.isPoeActive,
          },
          target: {
            instanceId: conn.target.instanceId,
            portId: conn.target.portId,
            cabinetIdentifier: conn.target.cabinetIdentifier,
            isPoeActive: !!conn.target.isPoeActive,
          },
          cableType: conn.cableType,
          isUplink: !!conn.isUplink,
          label: conn.label || '',
          customColor: conn.customColor || undefined,
          customName: conn.customName || undefined,
        })),
        pendingConnection: storedState.pendingConnection || undefined,
        highlightedCablePathSegments: [], 
        zoomLevel: storedState.zoomLevel || 1.4,
        lastRackZoomLevel: storedState.lastRackZoomLevel || storedState.zoomLevel || 1.4,
        filterUplinksOnly: storedState.filterUplinksOnly || false,
        areCablesVisible: storedState.areCablesVisible === undefined ? true : storedState.areCablesVisible,
        draggedItemInstanceId: storedState.draggedItemInstanceId || undefined,
        theme: storedState.theme || 'light',
        appMode: storedState.appMode || 'sales', 
        displayMode: storedState.displayMode || 'rack',
        floorPlanImage: storedState.floorPlanImage || null,
        floorPlanItems: loadedFloorPlanItems,
        rackAnnotations: storedState.rackAnnotations || [],
        checklistCompletionStatus: storedState.checklistCompletionStatus || initialChecklistStatusForStorage,
    };
    return rehydratedCabinetState;

  } catch (error) {
    console.error("Error rehydrating state object:", error);
    return null;
  }
};


export const loadStateFromLocalStorage = (): CabinetState | null => {
  try {
    const serializedState = localStorage.getItem(STORAGE_KEY);
    if (serializedState === null) {
      console.log("No state found in localStorage for key:", STORAGE_KEY);
      return null;
    }
    const storedObject = JSON.parse(serializedState);
    return rehydrateStateFromObject(storedObject);
  } catch (error) {
    console.error("Error loading state from localStorage:", error);
    return null;
  }
};