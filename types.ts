

import React from 'react';

export enum ItemType {
  HARDWARE = 'hardware',
}

export type PowerSocketType = 'IEC C14' | 'IEC C13' | 'UK Plug Type G' | 'DC Barrel Jack' | 'Proprietary';

export type PortType = 'RJ45' | 'SFP' | 'SFP+' | 'USB' | 'Optical' | 'RJ11' | 'PassThrough' | 'PowerInlet' | 'PowerOutlet'; // Added PassThrough, PowerInlet, PowerOutlet
export type CableType = 
  | 'RJ45' 
  | 'DAC' 
  | 'Fiber' // Maintained for potential legacy or specific fiber patches
  | 'USB' 
  | 'OpticalPatch' 
  | 'RJ11Patch' 
  | 'GenericPower'; // New generic power cable type

export interface PortDisplayStatus {
  status: 'available' | 'connected' | 'pending-source' | 'pending-target-compatible' | 'pending-target-incompatible' | 'disabled' | 'unknown';
  isPoeActive?: boolean;
}

export interface Port {
  id: string;
  label: string;
  type: PortType;
  side: 'front' | 'rear' | 'bottom';
  isPowerPort?: boolean; // New: Flag for power ports
  powerSocketType?: PowerSocketType; // New: Specific type of power socket
}

export type ItemColorTheme = 'light' | 'dark';
export type HardwareType =
  | 'switch'
  | 'server'
  | 'patch-panel'
  | 'gateway-router'
  | 'ups'
  | 'pdu'
  | 'cable-management' 
  | 'blank-panel'
  | 'isp-equipment'
  | 'router' 
  | 'custom' 
  | 'ups-floor'
  | 'wan-termination' 
  | 'rack-shelf'
  | 'cable-organizer'
  | 'cabinet'; // New type for Cabinet representation on floor plan


export interface HardwareItemDefinition {
  id: string;
  name: string;
  type: HardwareType;
  sizeU?: number; 
  description: string;
  partNumber?: string;
  datasheetUrl?: string;
  price?: number;
  frontSvg: React.FC<React.SVGProps<SVGSVGElement> & {
    isPreview?: boolean;
    portConnectionStates?: { [portId: string]: PortDisplayStatus };
    definitionId?: string;
    colorTheme?: ItemColorTheme;
    isPoEConfigActive?: boolean;
    // Props for cabinet icon
    name?: string;
    sizeU?: number;
    mountingType?: CabinetMountingType;
  }>;
  rearSvg?: React.FC<React.SVGProps<SVGSVGElement> & {
    isPreview?: boolean;
    portConnectionStates?: { [portId: string]: PortDisplayStatus };
    definitionId?: string;
    colorTheme?: ItemColorTheme;
    isPoEConfigActive?: boolean;
  }>;
  paletteSvg?: React.FC<React.SVGProps<SVGSVGElement> & { 
    isPreview?: boolean;
    portConnectionStates?: { [portId: string]: PortDisplayStatus };
    definitionId?: string;
    colorTheme?: ItemColorTheme;
    isPoEConfigActive?: boolean;
     // Props for cabinet icon
    name?: string;
    sizeU?: number;
    mountingType?: CabinetMountingType;
  }>;
  ports: Port[];
  portLayout?: { rows: number; cols: number; groups?: number };
  canBePoE?: boolean;
  isPoE?: boolean;
  poePriceIncrement?: number;
  providesPoe?: boolean;
  isConnectionSource?: boolean; 
  depth?: 'full' | 'shallow' | 'rear-pdu'; 
}

export interface ManagementInfo {
  ipAddress?: string;
  hostname?: string;
  notes?: string;
  // WAN Details
  wanIpAddress?: string;
  wanGateway?: string;
  wanDnsPrimary?: string;
  wanDnsSecondary?: string;
  wanConnectionType?: string; // e.g., "FTTP", "SOGEA", "Leased Line", "Other"
  wanProvider?: string;
  wanReference?: string; // e.g. Circuit ID, Order Ref
  // LAN/DHCP Details
  subnet?: string; // e.g. 192.168.1.0/24
  dhcpScopeStart?: string; // e.g. 192.168.1.100
  dhcpScopeEnd?: string; // e.g. 192.168.1.200
}

export interface PlacedHardwareItem {
  instanceId: string;
  definitionId: string;
  uPosition?: number; 
  customLabel?: string;
  customPrice?: number;
  isPoEConfigActive?: boolean;
  colorTheme?: ItemColorTheme;
  managementInfo?: ManagementInfo; 
  pduSocketOrientation?: 'front-cabinet' | 'rear-cabinet'; 
  isExisting?: boolean; 
  userManuallySetExistingStatus?: boolean; // New: Tracks if user explicitly set existing status
  customImageUrl?: string;
  customImageThumbnailUrl?: string; // New: For displaying a smaller version in UI
  onShelfInstanceId?: string; 
  shelfSlot?: 'slot1' | 'slot2'; 
  xPositionPx?: number; // For free-floating items like Cable Tie
  yPositionPx?: number; // For free-floating items like Cable Tie
  sourceCabinetId?: 'cabinet1' | 'cabinet2'; // New: Links a floor plan item to a source cabinet
}

export type CabinetSizeU = 9 | 12 | 15 | 18 | 24 | 32 | 42;

export type CabinetId = 'cabinet1' | 'cabinet2';
export type CabinetOrFloor = 
  | CabinetId
  | 'floor1' 
  | 'wan-box1' 
  | 'vdsl-modem-box1' 
  | 'floor2'
  | 'wan-box2'
  | 'vdsl-modem-box2'
  | 'floorplan'; // Added floorplan

export type CabinetMountingType = 'wall' | 'floor';

export interface ConnectionPoint {
  instanceId: string;
  portId: string;
  cabinetIdentifier: CabinetOrFloor;
  isPoeActive?: boolean;
}

export interface Connection {
  id: string;
  source: ConnectionPoint;
  target: ConnectionPoint;
  cableType: CableType;
  isUplink: boolean;
  label?: string; 
  customColor?: string; // New: Custom color for the cable
  customName?: string;  // New: Custom name for the cable (for key)
}

export interface PendingConnectionInfo {
  source: ConnectionPoint;
  preferredCableType?: CableType; 
}

export type RackAnnotationType = 'label' | 'groupBox';

export interface RackAnnotation {
  id: string;
  cabinetIdentifier: 'cabinet1' | 'cabinet2';
  startU: number;
  uSpan: number;
  type: RackAnnotationType;
  text?: string;
  color?: string; 
}

export type AppMode = 'design' | 'sales';
export type DisplayMode = 'rack' | 'floorplan';

export interface ExternalItems {
  wanAppliance?: PlacedHardwareItem;
  vdslModemAppliance?: PlacedHardwareItem;
  floorItems: PlacedHardwareItem[];
}

export interface CabinetState {
  cabinet1Name: string; 
  cabinetSizeU: CabinetSizeU;
  cabinet1MountingType: CabinetMountingType; 
  itemsCabinet1: PlacedHardwareItem[];
  externalItems1: ExternalItems;

  isCabinet2Enabled: boolean;
  cabinet2Name: string; 
  cabinet2SizeU: CabinetSizeU;
  cabinet2MountingType: CabinetMountingType; 
  itemsCabinet2: PlacedHardwareItem[];
  externalItems2: ExternalItems;

  selectedItemInstanceId?: string;
  selectedItemCabinetIdentifier?: CabinetOrFloor;
  selectedDefinitionIdForPreview?: string;
  selectedConnectionId?: string; 
  selectedCabinetIdentifierForDetails?: 'cabinet1' | 'cabinet2'; 
  hardwareDefinitions: HardwareItemDefinition[];
  viewMode: 'front' | 'rear';
  connections: Connection[];
  pendingConnection?: PendingConnectionInfo;
  highlightedCablePathSegments?: string[]; // New: For cable glow
  zoomLevel: number;
  lastRackZoomLevel: number;
  filterUplinksOnly: boolean;
  areCablesVisible: boolean;
  draggedItemInstanceId?: string;
  theme: 'light' | 'dark';
  appMode: AppMode; // New: Application mode
  rackAnnotations: RackAnnotation[];
  checklistCompletionStatus: Record<string, boolean>; // New: For checklist
  displayMode: DisplayMode;
  floorPlanImage: string | null;
  floorPlanItems: PlacedHardwareItem[];
}

export interface CabinetContextType extends CabinetState {
  dispatch: React.Dispatch<CabinetAction>;
  getDefinitionById: (id: string) => HardwareItemDefinition | undefined;
  getTotalPrice: () => number;
  getConnectionsForItem: (instanceId: string, cabinetIdentifier: CabinetOrFloor) => Connection[]; // Added cabinetIdentifier
  getPortById: (definition: HardwareItemDefinition, portId: string) => Port | undefined;
}

export enum CabinetActionType {
  ADD_ITEM_TO_RACK = 'ADD_ITEM_TO_RACK',
  REMOVE_ITEM_FROM_RACK = 'REMOVE_ITEM_FROM_RACK',
  MOVE_ITEM_IN_RACK = 'MOVE_ITEM_IN_RACK',
  PLACE_ITEM_ON_SHELF = 'PLACE_ITEM_ON_SHELF', 
  ADD_ITEM_TO_FLOOR = 'ADD_ITEM_TO_FLOOR',
  REMOVE_ITEM_FROM_FLOOR = 'REMOVE_ITEM_FROM_FLOOR',
  ADD_ITEM_TO_WAN_BOX = 'ADD_ITEM_TO_WAN_BOX', 
  REMOVE_ITEM_FROM_WAN_BOX = 'REMOVE_ITEM_FROM_WAN_BOX', 
  ADD_ITEM_TO_VDSL_MODEM_BOX = 'ADD_ITEM_TO_VDSL_MODEM_BOX', 
  REMOVE_ITEM_FROM_VDSL_MODEM_BOX = 'REMOVE_ITEM_FROM_VDSL_MODEM_BOX', 
  SET_CABINET_SIZE = 'SET_CABINET_SIZE',
  UPDATE_CABINET_NAME = 'UPDATE_CABINET_NAME', 
  SET_CABINET_MOUNTING_TYPE = 'SET_CABINET_MOUNTING_TYPE', 
  SELECT_ITEM = 'SELECT_ITEM',
  CLEAR_SELECTION = 'CLEAR_SELECTION',
  SELECT_CABINET_FOR_DETAILS = 'SELECT_CABINET_FOR_DETAILS', 
  UNDO = 'UNDO',
  REDO = 'REDO',
  LOAD_STATE = 'LOAD_STATE',
  ADD_CUSTOM_DEFINITION = 'ADD_CUSTOM_DEFINITION',
  UPDATE_ITEM_LABEL = 'UPDATE_ITEM_LABEL',
  UPDATE_ITEM_PRICE = 'UPDATE_ITEM_PRICE',
  UPDATE_ITEM_MANAGEMENT_INFO = 'UPDATE_ITEM_MANAGEMENT_INFO', 
  UPDATE_ITEM_CUSTOM_IMAGE = 'UPDATE_ITEM_CUSTOM_IMAGE',
  TOGGLE_PDU_ORIENTATION = 'TOGGLE_PDU_ORIENTATION', 
  SET_VIEW_MODE = 'SET_VIEW_MODE',
  TOGGLE_ITEM_POE_CONFIG_STATUS = 'TOGGLE_ITEM_POE_CONFIG_STATUS',
  TOGGLE_ITEM_COLOR_THEME = 'TOGGLE_ITEM_COLOR_THEME', 
  TOGGLE_ITEM_EXISTING_STATUS = 'TOGGLE_ITEM_EXISTING_STATUS', 
  SELECT_DEFINITION_FOR_PREVIEW = 'SELECT_DEFINITION_FOR_PREVIEW',
  TOGGLE_CABINET_2 = 'TOGGLE_CABINET_2',
  SET_CABINET_2_SIZE = 'SET_CABINET_2_SIZE',
  START_CONNECTION = 'START_CONNECTION',
  COMPLETE_CONNECTION = 'COMPLETE_CONNECTION',
  CANCEL_CONNECTION = 'CANCEL_CONNECTION',
  REMOVE_CONNECTION = 'REMOVE_CONNECTION',
  UPDATE_CONNECTION_DETAILS = 'UPDATE_CONNECTION_DETAILS', // Renamed from UPDATE_CONNECTION_LABEL
  SELECT_CONNECTION = 'SELECT_CONNECTION', 
  SET_HIGHLIGHTED_CABLE_PATH = 'SET_HIGHLIGHTED_CABLE_PATH', // New action for glow
  BULK_ADD_CONNECTIONS = 'BULK_ADD_CONNECTIONS',
  TOGGLE_CONNECTION_PORT_POE = 'TOGGLE_CONNECTION_PORT_POE',
  SET_ZOOM_LEVEL = 'SET_ZOOM_LEVEL',
  TOGGLE_UPLINK_FILTER = 'TOGGLE_UPLINK_FILTER',
  TOGGLE_CABLE_VISIBILITY = 'TOGGLE_CABLE_VISIBILITY',
  SET_CABLE_VISIBILITY = 'SET_CABLE_VISIBILITY', 
  SET_UPLINK_FILTER = 'SET_UPLINK_FILTER', 
  SET_DRAGGED_ITEM = 'SET_DRAGGED_ITEM',
  CLEAR_DRAGGED_ITEM = 'CLEAR_DRAGGED_ITEM',
  TOGGLE_THEME = 'TOGGLE_THEME',
  SET_APP_MODE = 'SET_APP_MODE', // New action for app mode
  ADD_RACK_ANNOTATION = 'ADD_RACK_ANNOTATION', 
  UPDATE_RACK_ANNOTATION = 'UPDATE_RACK_ANNOTATION', 
  REMOVE_RACK_ANNOTATION = 'REMOVE_RACK_ANNOTATION', 
  ADD_FLOATING_ITEM_TO_RACK = 'ADD_FLOATING_ITEM_TO_RACK',
  MOVE_FLOATING_ITEM = 'MOVE_FLOATING_ITEM',
  TOGGLE_CHECKLIST_ITEM = 'TOGGLE_CHECKLIST_ITEM', // New action for checklist
  // Floor Plan Actions
  SET_DISPLAY_MODE = 'SET_DISPLAY_MODE',
  SET_FLOOR_PLAN_IMAGE = 'SET_FLOOR_PLAN_IMAGE',
  ADD_ITEM_TO_FLOOR_PLAN = 'ADD_ITEM_TO_FLOOR_PLAN',
  MOVE_ITEM_ON_FLOOR_PLAN = 'MOVE_ITEM_ON_FLOOR_PLAN',
  REMOVE_ITEM_FROM_FLOOR_PLAN = 'REMOVE_ITEM_FROM_FLOOR_PLAN',
}

export interface BulkConnectionParameter {
  source: ConnectionPoint;
  target: ConnectionPoint;
  cableType: CableType;
  isUplink: boolean;
  label?: string;
}

export type CabinetAction =
  | { type: CabinetActionType.ADD_ITEM_TO_RACK; payload: { definitionId: string; uPosition: number; cabinetIdentifier: 'cabinet1' | 'cabinet2' } }
  | { 
      type: CabinetActionType.PLACE_ITEM_ON_SHELF; 
      payload: { 
        definitionId: string; 
        shelfInstanceId: string; 
        shelfSlot: 'slot1' | 'slot2'; 
        cabinetIdentifier: 'cabinet1' | 'cabinet2';
        existingInstanceId?: string; 
        sourceCabinet?: CabinetOrFloor; 
        sourceUPosition?: number; 
        sourceShelfInstanceId?: string; 
        sourceShelfSlot?: 'slot1' | 'slot2'; 
      } 
    }
  | { type: CabinetActionType.ADD_FLOATING_ITEM_TO_RACK; payload: { definitionId: string; cabinetIdentifier: 'cabinet1' | 'cabinet2'; xPositionPx: number; yPositionPx: number } }
  | { type: CabinetActionType.MOVE_FLOATING_ITEM; payload: { instanceId: string; cabinetIdentifier: 'cabinet1' | 'cabinet2'; xPositionPx: number; yPositionPx: number } }
  | { type: CabinetActionType.REMOVE_ITEM_FROM_RACK; payload: { instanceId: string; cabinetIdentifier: 'cabinet1' | 'cabinet2' } }
  | { type: CabinetActionType.MOVE_ITEM_IN_RACK; payload: { instanceId: string; newUPosition: number; cabinetIdentifier: 'cabinet1' | 'cabinet2' } }
  | { type: CabinetActionType.ADD_ITEM_TO_FLOOR; payload: { definitionId: string; cabinetIdentifier: 'cabinet1' | 'cabinet2' } }
  | { type: CabinetActionType.REMOVE_ITEM_FROM_FLOOR; payload: { instanceId: string } }
  | { type: CabinetActionType.ADD_ITEM_TO_WAN_BOX; payload: { definitionId: string; cabinetIdentifier: 'cabinet1' | 'cabinet2' } } 
  | { type: CabinetActionType.REMOVE_ITEM_FROM_WAN_BOX; payload: { instanceId: string } } 
  | { type: CabinetActionType.ADD_ITEM_TO_VDSL_MODEM_BOX; payload: { definitionId: string; cabinetIdentifier: 'cabinet1' | 'cabinet2' } } 
  | { type: CabinetActionType.REMOVE_ITEM_FROM_VDSL_MODEM_BOX; payload: { instanceId: string } } 
  | { type: CabinetActionType.SET_CABINET_SIZE; payload: CabinetSizeU }
  | { type: CabinetActionType.UPDATE_CABINET_NAME; payload: { cabinetIdentifier: 'cabinet1' | 'cabinet2'; name: string } } 
  | { type: CabinetActionType.SET_CABINET_MOUNTING_TYPE; payload: { cabinetIdentifier: 'cabinet1' | 'cabinet2'; mountingType: CabinetMountingType } } 
  | { type: CabinetActionType.SELECT_ITEM; payload: { instanceId: string; cabinetIdentifier: CabinetOrFloor } }
  | { type: CabinetActionType.CLEAR_SELECTION }
  | { type: CabinetActionType.SELECT_CABINET_FOR_DETAILS; payload: { cabinetIdentifier: 'cabinet1' | 'cabinet2' } } 
  | { type: CabinetActionType.UNDO }
  | { type: CabinetActionType.REDO }
  | { type: CabinetActionType.LOAD_STATE; payload: CabinetState }
  | { type: CabinetActionType.ADD_CUSTOM_DEFINITION; payload: HardwareItemDefinition }
  | { type: CabinetActionType.UPDATE_ITEM_LABEL; payload: { instanceId: string; label: string; cabinetIdentifier: CabinetOrFloor } }
  | { type: CabinetActionType.UPDATE_ITEM_PRICE; payload: { instanceId: string; price: number | undefined; cabinetIdentifier: CabinetOrFloor } }
  | { type: CabinetActionType.UPDATE_ITEM_MANAGEMENT_INFO; payload: { instanceId: string; managementInfo: ManagementInfo; cabinetIdentifier: CabinetOrFloor } } 
  | { type: CabinetActionType.UPDATE_ITEM_CUSTOM_IMAGE; payload: { instanceId: string; imageUrl?: string; thumbnailUrl?: string; cabinetIdentifier: CabinetOrFloor } }
  | { type: CabinetActionType.TOGGLE_PDU_ORIENTATION; payload: { instanceId: string; cabinetIdentifier: 'cabinet1' | 'cabinet2' } } 
  | { type: CabinetActionType.SET_VIEW_MODE; payload: 'front' | 'rear' }
  | { type: CabinetActionType.TOGGLE_ITEM_POE_CONFIG_STATUS; payload: { instanceId: string; cabinetIdentifier: CabinetOrFloor } }
  | { type: CabinetActionType.TOGGLE_ITEM_COLOR_THEME; payload: { instanceId: string; cabinetIdentifier: CabinetOrFloor } }
  | { type: CabinetActionType.TOGGLE_ITEM_EXISTING_STATUS; payload: { instanceId: string; cabinetIdentifier: CabinetOrFloor } } 
  | { type: CabinetActionType.SELECT_DEFINITION_FOR_PREVIEW; payload: { definitionId: string } }
  | { type: CabinetActionType.TOGGLE_CABINET_2 }
  | { type: CabinetActionType.SET_CABINET_2_SIZE; payload: CabinetSizeU }
  | { type: CabinetActionType.START_CONNECTION; payload: { sourcePoint: ConnectionPoint } } 
  | { type: CabinetActionType.COMPLETE_CONNECTION; payload: { target: ConnectionPoint; cableType?: CableType } } 
  | { type: CabinetActionType.CANCEL_CONNECTION }
  | { type: CabinetActionType.REMOVE_CONNECTION; payload: { connectionId: string } }
  | { type: CabinetActionType.UPDATE_CONNECTION_DETAILS; payload: { connectionId: string; label?: string; customColor?: string; customName?: string } }
  | { type: CabinetActionType.SELECT_CONNECTION; payload: { connectionId: string } } 
  | { type: CabinetActionType.SET_HIGHLIGHTED_CABLE_PATH, payload: { connectionId?: string, portInfo?: { instanceId: string, portId: string, cabinetIdentifier: CabinetOrFloor } } }
  | { type: CabinetActionType.BULK_ADD_CONNECTIONS; payload: { connections: BulkConnectionParameter[] } } 
  | { type: CabinetActionType.TOGGLE_CONNECTION_PORT_POE; payload: { connectionId: string; pointToToggle: 'source' | 'target' } }
  | { type: CabinetActionType.SET_ZOOM_LEVEL; payload: number }
  | { type: CabinetActionType.TOGGLE_UPLINK_FILTER }
  | { type: CabinetActionType.TOGGLE_CABLE_VISIBILITY }
  | { type: CabinetActionType.SET_CABLE_VISIBILITY; payload: boolean } 
  | { type: CabinetActionType.SET_UPLINK_FILTER; payload: boolean } 
  | { type: CabinetActionType.SET_DRAGGED_ITEM; payload: { instanceId: string } }
  | { type: CabinetActionType.CLEAR_DRAGGED_ITEM }
  | { type: CabinetActionType.TOGGLE_THEME }
  | { type: CabinetActionType.SET_APP_MODE; payload: AppMode } 
  | { type: CabinetActionType.ADD_RACK_ANNOTATION; payload: Omit<RackAnnotation, 'id'> } 
  | { type: CabinetActionType.UPDATE_RACK_ANNOTATION; payload: RackAnnotation } 
  | { type: CabinetActionType.REMOVE_RACK_ANNOTATION; payload: { id: string } }
  | { type: CabinetActionType.TOGGLE_CHECKLIST_ITEM; payload: { itemId: string; completed: boolean } }
  | { type: CabinetActionType.SET_DISPLAY_MODE; payload: DisplayMode }
  | { type: CabinetActionType.SET_FLOOR_PLAN_IMAGE; payload: string | null }
  | { type: CabinetActionType.ADD_ITEM_TO_FLOOR_PLAN; payload: { definitionId: string; xPositionPx: number; yPositionPx: number; sourceCabinetId?: 'cabinet1' | 'cabinet2' } }
  | { type: CabinetActionType.MOVE_ITEM_ON_FLOOR_PLAN; payload: { instanceId: string; xPositionPx: number; yPositionPx: number } }
  | { type: CabinetActionType.REMOVE_ITEM_FROM_FLOOR_PLAN; payload: { instanceId: string } };


export interface DraggableHardwareItem {
  id: string; // Definition ID
  type: ItemType.HARDWARE;
  instanceId?: string; // Instance ID if dragging an existing item
  currentUPosition?: number; // Current U position if U-slotted
  sourceCabinet?: CabinetOrFloor; // Source location
  isConnectionSource?: boolean; 
  currentOnShelfInstanceId?: string; 
  currentShelfSlot?: 'slot1' | 'slot2'; 
  itemTypeMarker?: 'EXISTING_FLOATING_ITEM' | 'EXISTING_U_SLOTTED_ITEM';
  currentX?: number; // Current X position if floating
  currentY?: number; // Current Y position if floating
  cabinetId?: 'cabinet1' | 'cabinet2'; // Identifier for dragging a cabinet
}

export interface PortPositionInfo {
  x: number;
  y: number;
}

export interface PdfImageViews {
  allCables: string;    
  noCables: string;     
  uplinksOnly: string;  
}