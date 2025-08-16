import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useCabinet } from '../hooks/useCabinetStore';
import { CabinetActionType, HardwareItemDefinition, PlacedHardwareItem, Port, CableType, ConnectionPoint, PortType, ItemColorTheme, PortDisplayStatus, Connection, CabinetOrFloor, CabinetSizeU, BulkConnectionParameter, ManagementInfo, CabinetMountingType, PowerSocketType, CabinetState, ExternalItems } from '../types';
import { CABINET_SIZES, ACTIVE_DEVICE_TYPES } from '../constants';
import PlusIcon from './icons/PlusIcon';
import MinusIcon from './icons/MinusIcon';
import TrashIcon from './icons/TrashIcon';
import UploadIcon from './icons/UploadIcon';
import { rehydrateStateFromObject } from '../services/localStorageUtils';
import CableColorKey from './CableColorKey'; // Import the new component

const SizeControlButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => (
  <button
    className="w-9 h-9 flex items-center justify-center bg-slate-200/80 hover:bg-slate-300/90 text-slate-700 dark:bg-slate-600/80 dark:hover:bg-slate-500/90 dark:text-slate-200 rounded-lg transition-colors focus:outline-none focus:ring-1 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-700/60 disabled:opacity-50 active:scale-95 shadow-sm hover:shadow-md"
    {...props}
  >
    {children}
  </button>
);

const extractPortParts = (portId: string): [string, number, string] => {
  const match = portId.match(/^([a-zA-Z-]*)(\d+)([a-zA-Z-]*)$/);
  if (match) {
    return [match[1] || '', parseInt(match[2], 10), match[3] || ''];
  }
  const simpleMatch = portId.match(/(\d+)$/);
  if (simpleMatch) {
      return [portId.substring(0, portId.length - simpleMatch[1].length), parseInt(simpleMatch[1],10), ''];
  }
  return [portId, Infinity, ''];
};

const naturalSortByPortId = (a: Port, b: Port): number => {
  const [prefixA, numA, suffixA] = extractPortParts(a.id.toLowerCase());
  const [prefixB, numB, suffixB] = extractPortParts(b.id.toLowerCase());

  if (prefixA < prefixB) return -1;
  if (prefixA > prefixB) return 1;

  if (numA < numB) return -1;
  if (numA > numB) return 1;

  if (suffixA < suffixA) return -1;
  if (suffixA > suffixB) return 1;

  return 0;
};

const getUltimateEndpoint = (
    startQueryPoint: ConnectionPoint,
    allConnections: Connection[],
    getDefByIdLocal: (id: string) => HardwareItemDefinition | undefined,
    getPlacedItemArrayByIdLocal: (id: CabinetOrFloor) => PlacedHardwareItem[],
    maxHops: number = 10
): { endpoint?: ConnectionPoint, deviceDef?: HardwareItemDefinition, portDef?: Port, item?: PlacedHardwareItem } => {

    let currentTracePoint = startQueryPoint;
    let lastSegmentIdTraversed: string | undefined = undefined;

    for (let hop = 0; hop < maxHops; hop++) {
        const connectedSegment = allConnections.find(c =>
            c.id !== lastSegmentIdTraversed &&
            ((c.source.instanceId === currentTracePoint.instanceId &&
              c.source.portId === currentTracePoint.portId &&
              c.source.cabinetIdentifier === currentTracePoint.cabinetIdentifier) ||
             (c.target.instanceId === currentTracePoint.instanceId &&
              c.target.portId === currentTracePoint.portId &&
              c.target.cabinetIdentifier === currentTracePoint.cabinetIdentifier))
        );

        if (!connectedSegment) {
            const itemArray = getPlacedItemArrayByIdLocal(currentTracePoint.cabinetIdentifier);
            const item = itemArray.find(it => it.instanceId === currentTracePoint.instanceId);
            const def = item ? getDefByIdLocal(item.definitionId) : undefined;
            const port = def?.ports.find(p => p.id === currentTracePoint.portId);
            return { endpoint: currentTracePoint, deviceDef: def, portDef: port, item };
        }

        const isCurrentTracePointSourceOfSegment =
            connectedSegment.source.instanceId === currentTracePoint.instanceId &&
            connectedSegment.source.portId === currentTracePoint.portId &&
            connectedSegment.source.cabinetIdentifier === currentTracePoint.cabinetIdentifier;

        const nextPotentialEndpoint = isCurrentTracePointSourceOfSegment ? connectedSegment.target : connectedSegment.source;

        const nextItemArray = getPlacedItemArrayByIdLocal(nextPotentialEndpoint.cabinetIdentifier);
        const nextItem = nextItemArray.find(it => it.instanceId === nextPotentialEndpoint.instanceId);
        const nextItemDef = nextItem ? getDefByIdLocal(nextItem.definitionId) : undefined;
        const nextPortDef = nextItemDef?.ports.find(p => p.id === nextPotentialEndpoint.portId);

        if (!nextItemDef || !nextPortDef) {
            console.warn("getUltimateEndpoint: Data inconsistency finding next item/port details.", nextPotentialEndpoint);
            const itemArray = getPlacedItemArrayByIdLocal(currentTracePoint.cabinetIdentifier);
            const item = itemArray.find(it => it.instanceId === currentTracePoint.instanceId);
            const def = item ? getDefByIdLocal(item.definitionId) : undefined;
            const port = def?.ports.find(p => p.id === currentTracePoint.portId);
            return { endpoint: currentTracePoint, deviceDef: def, portDef: port, item };
        }

        const isPassthroughDeviceType = nextItemDef.type === 'cable-management' || nextItemDef.type === 'cable-organizer';
        const isPassthroughPortType = nextPortDef.type === 'PassThrough';

        if (!isPassthroughDeviceType && !isPassthroughPortType) {
            return { endpoint: nextPotentialEndpoint, deviceDef: nextItemDef, portDef: nextPortDef, item: nextItem };
        } else {
            // It IS a passthrough. Try to find the "outgoing" segment from this passthrough ITEM.
            const passthroughInstanceId = nextPotentialEndpoint.instanceId;
            const passthroughCabinetId = nextPotentialEndpoint.cabinetIdentifier;

            const otherSegmentsOnPassthroughItem = allConnections.filter(c =>
                c.id !== connectedSegment.id &&
                ((c.source.instanceId === passthroughInstanceId && c.source.cabinetIdentifier === passthroughCabinetId) ||
                 (c.target.instanceId === passthroughInstanceId && c.target.cabinetIdentifier === passthroughCabinetId))
            );

            if (otherSegmentsOnPassthroughItem.length === 1) {
                const outgoingSegment = otherSegmentsOnPassthroughItem[0];
                // The new currentTracePoint is the FAR END of this outgoingSegment.
                const isOutgoingSourceOnPassthrough = outgoingSegment.source.instanceId === passthroughInstanceId && outgoingSegment.source.cabinetIdentifier === passthroughCabinetId;
                currentTracePoint = isOutgoingSourceOnPassthrough ? outgoingSegment.target : outgoingSegment.source;
                lastSegmentIdTraversed = outgoingSegment.id;
                // Continue loop
            } else {
                // Ambiguous passthrough (0 or >1 other segments) or dead end on this passthrough device for this specific "cable run".
                // Treat the passthrough point as the effective endpoint for this trace.
                return { endpoint: nextPotentialEndpoint, deviceDef: nextItemDef, portDef: nextPortDef, item: nextItem };
            }
        }
    }

    console.warn("getUltimateEndpoint: Max hops reached. Returning last point in trace:", currentTracePoint);
    const itemArray = getPlacedItemArrayByIdLocal(currentTracePoint.cabinetIdentifier);
    const item = itemArray.find(it => it.instanceId === currentTracePoint.instanceId);
    const def = item ? getDefByIdLocal(item.definitionId) : undefined;
    const port = def?.ports.find(p => p.id === currentTracePoint.portId);
    return { endpoint: currentTracePoint, deviceDef: def, portDef: port, item };
};

const generateThumbnail = async (imageUrl: string, maxWidth: number = 128, maxHeight: number = 128): Promise<string | null> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        console.error("Failed to get 2D context for thumbnail generation.");
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7); // 0.7 quality JPEG
        resolve(dataUrl);
      } catch (e) {
        console.error("Error generating thumbnail data URL:", e);
        resolve(null);
      }
    };
    img.onerror = () => {
      console.error("Failed to load image for thumbnail generation.");
      resolve(null); 
    };
    img.src = imageUrl;
  });
};


const ItemDetailsPanel: React.FC = () => {
  const {
    selectedItemInstanceId,
    selectedItemCabinetIdentifier,
    selectedDefinitionIdForPreview,
    selectedCabinetIdentifierForDetails,
    itemsCabinet1,
    itemsCabinet2,
    externalItems1,
    externalItems2,
    getDefinitionById,
    dispatch,
    viewMode,
    connections,
    pendingConnection,
    getConnectionsForItem,
    getPortById,
    cabinet1Name,
    cabinetSizeU,
    cabinet1MountingType,
    isCabinet2Enabled,
    cabinet2Name,
    cabinet2SizeU,
    cabinet2MountingType,
    getTotalPrice,
    theme,
  } = useCabinet();
  const [customLabelInput, setCustomLabelInput] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [managementInfoInput, setManagementInfoInput] = useState<ManagementInfo>({});
  const [connectionLabels, setConnectionLabels] = useState<{ [connId: string]: string }>({});
  const [adjacentSwitchAbove, setAdjacentSwitchAbove] = useState<PlacedHardwareItem | null>(null);
  const [adjacentSwitchBelow, setAdjacentSwitchBelow] = useState<PlacedHardwareItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const customImageInputRef = useRef<HTMLInputElement>(null);

  let currentPlacedItem: PlacedHardwareItem | null = null;
  let currentDefinition: HardwareItemDefinition | null = null;
  let isInstance = false;

  const getPlacedItemArrayByCabinetId = useCallback((cabinetId: CabinetOrFloor): PlacedHardwareItem[] => {
    if (cabinetId.startsWith('cabinet')) {
      return cabinetId === 'cabinet1' ? itemsCabinet1 : itemsCabinet2;
    }
    const externals: ExternalItems = cabinetId.endsWith('1') ? externalItems1 : externalItems2;
    if (cabinetId.startsWith('floor')) return externals.floorItems;
    if (cabinetId.startsWith('wan-box') && externals.wanAppliance) return [externals.wanAppliance];
    if (cabinetId.startsWith('vdsl-modem-box') && externals.vdslModemAppliance) return [externals.vdslModemAppliance];
    return [];
  }, [itemsCabinet1, itemsCabinet2, externalItems1, externalItems2]);


  if (selectedItemInstanceId && selectedItemCabinetIdentifier) {
    const targetItemsArray = getPlacedItemArrayByCabinetId(selectedItemCabinetIdentifier);
    currentPlacedItem = targetItemsArray?.find(item => item.instanceId === selectedItemInstanceId) || null;

    if (currentPlacedItem) {
      currentDefinition = getDefinitionById(currentPlacedItem.definitionId) || null;
      isInstance = true;
    }
  } else if (selectedDefinitionIdForPreview) {
    currentDefinition = getDefinitionById(selectedDefinitionIdForPreview) || null;
    isInstance = false;
  }
  
  let currentPrice = 0;
  if (currentDefinition) {
    if (isInstance && currentPlacedItem) {
        if (currentPlacedItem.isExisting) {
            currentPrice = 0;
        } else if (currentPlacedItem.customPrice !== undefined) {
            currentPrice = currentPlacedItem.customPrice;
        } else {
            currentPrice = currentDefinition.price || 0;
            if (currentDefinition.canBePoE && currentPlacedItem.isPoEConfigActive && currentDefinition.poePriceIncrement) {
                currentPrice += currentDefinition.poePriceIncrement;
            }
        }
    } else {
        currentPrice = currentDefinition.price || 0;
        if (currentDefinition.canBePoE && currentDefinition.isPoE && currentDefinition.poePriceIncrement) {
            currentPrice += currentDefinition.poePriceIncrement;
        }
    }
  }


  useEffect(() => {
    if (isInstance && currentPlacedItem && selectedItemCabinetIdentifier) {
      setCustomLabelInput(currentPlacedItem.customLabel || '');
      setManagementInfoInput(currentPlacedItem.managementInfo || {});
      setPriceInput(currentPrice.toFixed(2));
      const itemConns = getConnectionsForItem(currentPlacedItem.instanceId, selectedItemCabinetIdentifier);
      const initialLabels = itemConns.reduce((acc, conn) => {
        acc[conn.id] = conn.label || '';
        return acc;
      }, {} as { [connId: string]: string });
      setConnectionLabels(initialLabels);

      if (currentDefinition?.type === 'patch-panel' && currentPlacedItem.uPosition && selectedItemCabinetIdentifier && (selectedItemCabinetIdentifier === 'cabinet1' || selectedItemCabinetIdentifier === 'cabinet2')) {
        const itemsInSameCabinet = selectedItemCabinetIdentifier === 'cabinet1' ? itemsCabinet1 : itemsCabinet2;
        const panelDef = currentDefinition;

        const switchAbove = itemsInSameCabinet.find(item => {
          const def = getDefinitionById(item.definitionId);
          return def?.type === 'switch' && item.uPosition && panelDef.sizeU && item.uPosition + (def.sizeU || 1) === currentPlacedItem!.uPosition;
        });
        setAdjacentSwitchAbove(switchAbove || null);

        const switchBelow = itemsInSameCabinet.find(item => {
          const def = getDefinitionById(item.definitionId);
          return def?.type === 'switch' && item.uPosition && panelDef.sizeU && item.uPosition === currentPlacedItem!.uPosition! + panelDef.sizeU;
        });
        setAdjacentSwitchBelow(switchBelow || null);

      } else {
        setAdjacentSwitchAbove(null);
        setAdjacentSwitchBelow(null);
      }

    } else {
      setCustomLabelInput('');
      setPriceInput('');
      setManagementInfoInput({});
      setConnectionLabels({});
      setAdjacentSwitchAbove(null);
      setAdjacentSwitchBelow(null);
    }
  }, [currentPlacedItem, currentDefinition, isInstance, getConnectionsForItem, itemsCabinet1, itemsCabinet2, selectedItemCabinetIdentifier, getDefinitionById, currentPrice]);

  const createSizeHandlers = (currentSize: CabinetSizeU, cabinetId: 'cabinet1' | 'cabinet2') => {
    const currentIndex = CABINET_SIZES.indexOf(currentSize);
    const canDecrease = currentIndex > 0;
    const canIncrease = currentIndex < CABINET_SIZES.length - 1;

    const decrease = () => {
      if (canDecrease) {
        if (cabinetId === 'cabinet1') {
          dispatch({ type: CabinetActionType.SET_CABINET_SIZE, payload: CABINET_SIZES[currentIndex - 1] });
        } else {
          dispatch({ type: CabinetActionType.SET_CABINET_2_SIZE, payload: CABINET_SIZES[currentIndex - 1] });
        }
      }
    };
    const increase = () => {
      if (canIncrease) {
        if (cabinetId === 'cabinet1') {
          dispatch({ type: CabinetActionType.SET_CABINET_SIZE, payload: CABINET_SIZES[currentIndex + 1] });
        } else {
          dispatch({ type: CabinetActionType.SET_CABINET_2_SIZE, payload: CABINET_SIZES[currentIndex + 1] });
        }
      }
    };
    return { decrease, increase, canDecrease, canIncrease };
  };

  const handleQuickConnect = (targetSwitchInstanceId: string, targetSwitchCabinet: CabinetOrFloor, isSwitchAbovePanel: boolean) => {
    if (!currentPlacedItem || !currentDefinition || currentDefinition.type !== 'patch-panel' || !selectedItemCabinetIdentifier) return;

    const panelDef = currentDefinition;
    const panelPorts = panelDef.ports.filter(p => p.type === 'RJ45' && !p.isPowerPort).sort(naturalSortByPortId);

    const targetSwitchDef = getDefinitionById(getPlacedItemArrayByCabinetId(targetSwitchCabinet).find(i => i.instanceId === targetSwitchInstanceId)!.definitionId);
    if (!targetSwitchDef || targetSwitchDef.type !== 'switch') return;

    const switchPortsAll = targetSwitchDef.ports.filter(p => p.type === 'RJ45' && !p.isPowerPort).sort(naturalSortByPortId);
    const switchConnections = getConnectionsForItem(targetSwitchInstanceId, targetSwitchCabinet);
    const availableSwitchPorts = switchPortsAll.filter(sp =>
      !switchConnections.some(conn =>
        (conn.source.instanceId === targetSwitchInstanceId && conn.source.portId === sp.id) ||
        (conn.target.instanceId === targetSwitchInstanceId && conn.target.portId === sp.id)
      )
    );

    if (availableSwitchPorts.length < panelPorts.length) {
      alert("Not enough available RJ45 ports on the switch.");
      return;
    }

    const connectionsToCreate: BulkConnectionParameter[] = [];

    const switchPortsToUse = isSwitchAbovePanel
      ? availableSwitchPorts.slice(availableSwitchPorts.length - panelPorts.length)
      : availableSwitchPorts.slice(0, panelPorts.length);

    for (let i = 0; i < panelPorts.length; i++) {
        const panelPort = panelPorts[i];
        const switchPort = switchPortsToUse[i];

        connectionsToCreate.push({
            source: { instanceId: currentPlacedItem.instanceId, portId: panelPort.id, cabinetIdentifier: selectedItemCabinetIdentifier, isPoeActive: false },
            target: { instanceId: targetSwitchInstanceId, portId: switchPort.id, cabinetIdentifier: targetSwitchCabinet, isPoeActive: false },
            cableType: 'RJ45',
            isUplink: false,
            label: '',
        });
    }

    if (connectionsToCreate.length > 0) {
        dispatch({ type: CabinetActionType.BULK_ADD_CONNECTIONS, payload: { connections: connectionsToCreate } });
    }
  };

  const inputClass = "w-full p-2 bg-slate-100/80 dark:bg-slate-700/80 border border-slate-300/70 dark:border-slate-600/70 rounded-lg text-slate-700 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500/70 dark:focus:border-sky-600 focus:ring-offset-1 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 placeholder-slate-400 dark:placeholder-slate-400";
  const labelClass = "block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1";

  const handleLoadFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileContent = e.target?.result as string;
        try {
          const parsedJson = JSON.parse(fileContent);
          const rehydratedState = rehydrateStateFromObject(parsedJson);
          if (rehydratedState) {
            dispatch({ type: CabinetActionType.LOAD_STATE, payload: rehydratedState as CabinetState });
            alert('Design loaded successfully!');
          } else {
            alert('Failed to process the loaded file. It might be corrupted or in an invalid format.');
          }
        } catch (err) {
          console.error("Error parsing or rehydrating loaded file:", err);
          alert('Error loading file. Please ensure it is a valid JSON configuration file.');
        } finally {
          if (event.target) {
            event.target.value = '';
          }
        }
      };
      reader.onerror = () => {
        alert('Error reading file.');
        if (event.target) {
          event.target.value = '';
        }
      };
      reader.readAsText(file);
    }
  };

  const handleCustomImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentPlacedItem || !selectedItemCabinetIdentifier) return;
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const fullImageUrl = reader.result as string;
        const thumbnailUrl = await generateThumbnail(fullImageUrl); 

        dispatch({
          type: CabinetActionType.UPDATE_ITEM_CUSTOM_IMAGE,
          payload: {
            instanceId: currentPlacedItem!.instanceId,
            cabinetIdentifier: selectedItemCabinetIdentifier!,
            imageUrl: fullImageUrl,
            thumbnailUrl: thumbnailUrl || undefined,
          },
        });
      };
      reader.readAsDataURL(file);
    }
    if (customImageInputRef.current) customImageInputRef.current.value = '';
  };

  const handleRemoveCustomImage = () => {
    if (currentPlacedItem && selectedItemCabinetIdentifier) {
      dispatch({
        type: CabinetActionType.UPDATE_ITEM_CUSTOM_IMAGE,
        payload: {
          instanceId: currentPlacedItem.instanceId,
          cabinetIdentifier: selectedItemCabinetIdentifier,
          imageUrl: undefined,
          thumbnailUrl: undefined, 
        },
      });
    }
  };

  const getCabinetDisplayName = (cabinetIdentifier: CabinetOrFloor): string => {
    if (cabinetIdentifier === 'cabinet1') return cabinet1Name || 'Cabinet 1';
    if (cabinetIdentifier === 'cabinet2') return cabinet2Name || 'Cabinet 2';
    if (cabinetIdentifier.startsWith('floor')) return 'Floor';
    if (cabinetIdentifier.startsWith('wan-box')) return 'WAN Box';
    if (cabinetIdentifier.startsWith('vdsl-modem-box')) return 'Modem Box';
    return 'Unknown Location';
  };

  if (selectedCabinetIdentifierForDetails) {
    const cabinetId = selectedCabinetIdentifierForDetails;
    const cabinetNameForEdit = cabinetId === 'cabinet1' ? cabinet1Name : cabinet2Name;
    const cabinetSizeForEdit = cabinetId === 'cabinet1' ? cabinetSizeU : cabinet2SizeU;
    const cabinetMountingForEdit = cabinetId === 'cabinet1' ? cabinet1MountingType : cabinet2MountingType;
    const isThisCabinetActuallyEnabled = cabinetId === 'cabinet1' || (cabinetId === 'cabinet2' && isCabinet2Enabled);
    const itemsInThisCabinet = cabinetId === 'cabinet1' ? itemsCabinet1 : itemsCabinet2;

    const handleSelectedCabNameChange = (name: string) => {
      dispatch({ type: CabinetActionType.UPDATE_CABINET_NAME, payload: { cabinetIdentifier: cabinetId, name } });
    };
    const handleSelectedCabMountingChange = (mountingType: CabinetMountingType) => {
      dispatch({ type: CabinetActionType.SET_CABINET_MOUNTING_TYPE, payload: { cabinetIdentifier: cabinetId, mountingType } });
    };

    const selectedCabSizeHandlers = createSizeHandlers(cabinetSizeForEdit, cabinetId);

    return (
      <div className="w-full lg:w-80 p-5 flex-shrink-0 flex flex-col overflow-y-auto">
        <div className="flex-grow">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4">
            {cabinetNameForEdit} Details
          </h2>
          {isThisCabinetActuallyEnabled ? (
            <div className="space-y-3.5">
              <div>
                <label htmlFor={`${cabinetId}NameEdit`} className={labelClass}>Name:</label>
                <input
                  type="text"
                  id={`${cabinetId}NameEdit`}
                  value={cabinetNameForEdit}
                  onChange={(e) => handleSelectedCabNameChange(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <p className="text-sm text-slate-700 dark:text-slate-200 mb-1.5 font-medium">Size:</p>
                <div className="flex items-center space-x-2.5">
                  <SizeControlButton onClick={selectedCabSizeHandlers.decrease} disabled={!selectedCabSizeHandlers.canDecrease} title={`Decrease ${cabinetNameForEdit} Size`}>
                    <MinusIcon className="w-4 h-4" />
                  </SizeControlButton>
                  <span className="text-sm text-slate-800 dark:text-slate-100 w-12 text-center tabular-nums bg-slate-100/70 dark:bg-slate-600/70 px-2 py-1.5 rounded-md">{cabinetSizeForEdit}U</span>
                  <SizeControlButton onClick={selectedCabSizeHandlers.increase} disabled={!selectedCabSizeHandlers.canIncrease} title={`Increase ${cabinetNameForEdit} Size`}>
                    <PlusIcon className="w-4 h-4" />
                  </SizeControlButton>
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-700 dark:text-slate-200 mb-1.5 font-medium">Mounting:</p>
                <div className="flex space-x-3">
                  {(['wall', 'floor'] as CabinetMountingType[]).map(type => (
                    <label key={`${cabinetId}-${type}-edit`} className="flex items-center space-x-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name={`${cabinetId}MountingEdit`}
                        value={type}
                        checked={cabinetMountingForEdit === type}
                        onChange={() => handleSelectedCabMountingChange(type)}
                        className="form-radio h-4 w-4 text-sky-600 dark:text-sky-500 bg-slate-100 dark:bg-slate-600 border-slate-300 dark:border-slate-500 focus:ring-sky-500 dark:focus:ring-sky-600 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-700"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-200 capitalize">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-300/70 dark:border-slate-700/70">
                <h4 className="text-md font-semibold text-slate-700 dark:text-slate-200 mb-1">Contents: ({itemsInThisCabinet.length} items)</h4>
              </div>
            </div>
          ) : (
            <p className="text-slate-600 dark:text-slate-400 text-sm">{cabinetNameForEdit} is currently disabled.</p>
          )}
        </div>
        <div className="mt-auto flex-shrink-0">
          <div className="mt-4 pt-3 border-t border-slate-300/70 dark:border-slate-700/70">
            <h4 className="font-semibold mb-1 text-slate-700 dark:text-slate-100 text-sm">Total Estimated Project Price:</h4>
            <p className="text-xl text-sky-500 dark:text-sky-400 font-bold">£{getTotalPrice().toFixed(2)}</p>
          </div>
          <CableColorKey />
        </div>
      </div>
    );
  }

  if (!currentDefinition) {
    return (
      <div className="w-full lg:w-80 p-5 flex-shrink-0 flex flex-col">
         <input
            type="file"
            ref={fileInputRef}
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleFileSelected}
        />
        <div className="flex-grow">
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Project Overview</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mb-3">Select a cabinet by clicking its background, an item in a cabinet, or an item from the library to see more details. Click a cable to edit its label.</p>

            <button
                onClick={handleLoadFileClick}
                className="w-full mb-3 p-2.5 bg-green-500 hover:bg-green-600 dark:bg-green-600 dark:hover:bg-green-500 rounded-lg text-white font-medium transition-all duration-150 ease-in-out text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-700 shadow-md hover:shadow-lg active:scale-95"
            >
                Load Configuration from File
            </button>

            {pendingConnection && (
                <div className="mt-4 p-3 bg-slate-200/60 dark:bg-slate-700/60 rounded-lg border border-slate-300/50 dark:border-slate-600/50">
                    <p className="text-sky-600 dark:text-sky-300 text-sm">Connecting from:</p>
                    <p className="text-slate-700 dark:text-slate-300 text-xs">Device ID: {pendingConnection.source.instanceId.substring(0,8)} ({pendingConnection.source.cabinetIdentifier})</p>
                    <p className="text-slate-700 dark:text-slate-300 text-xs">Port ID: {pendingConnection.source.portId}</p>
                    {pendingConnection.preferredCableType && <p className="text-slate-700 dark:text-slate-300 text-xs">Cable Type: {pendingConnection.preferredCableType}</p>}
                    <button
                        onClick={() => dispatch({type: CabinetActionType.CANCEL_CONNECTION})}
                        className="mt-2.5 w-full p-2 bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-500 rounded-md text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-700 shadow-sm hover:shadow-md active:scale-95"
                    >Cancel Current Connection</button>
                </div>
            )}

            <div className="mt-6 pt-4 border-t border-slate-300/60 dark:border-slate-700/60">
              <h3 className="text-md font-semibold text-slate-800 dark:text-slate-100 mb-3">Project Settings</h3>
              <button
                onClick={() => dispatch({ type: CabinetActionType.TOGGLE_CABINET_2 })}
                className={`w-full p-2.5 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 shadow-md hover:shadow-lg active:scale-95
                            ${isCabinet2Enabled
                                ? 'bg-amber-500 hover:bg-amber-600 text-white focus:ring-amber-500 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-700'
                                : 'bg-sky-500 hover:bg-sky-600 text-white focus:ring-sky-500 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-700'
                            }`}
              >
                {isCabinet2Enabled ? 'Disable Second Cabinet' : 'Enable Second Cabinet'}
              </button>
            </div>
        </div>
        <div className="mt-auto flex-shrink-0">
           <div className="mt-4 pt-3 border-t border-slate-300/70 dark:border-slate-700/70">
            <h4 className="font-semibold mb-1 text-slate-700 dark:text-slate-100 text-sm">Total Estimated Project Price:</h4>
            <p className="text-xl text-sky-500 dark:text-sky-400 font-bold">£{getTotalPrice().toFixed(2)}</p>
          </div>
          <CableColorKey />
        </div>
      </div>
    );
  }

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPriceInput(e.target.value);
  };
  
  const handlePriceSave = () => {
    if (isInstance && currentPlacedItem && selectedItemCabinetIdentifier) {
      const newPrice = parseFloat(priceInput);
      if (!isNaN(newPrice)) {
        dispatch({
          type: CabinetActionType.UPDATE_ITEM_PRICE,
          payload: {
            instanceId: currentPlacedItem.instanceId,
            price: newPrice,
            cabinetIdentifier: selectedItemCabinetIdentifier,
          },
        });
      }
    }
  };

  const handleRevertPrice = () => {
    if (isInstance && currentPlacedItem && selectedItemCabinetIdentifier) {
      dispatch({
        type: CabinetActionType.UPDATE_ITEM_PRICE,
        payload: {
          instanceId: currentPlacedItem.instanceId,
          price: undefined,
          cabinetIdentifier: selectedItemCabinetIdentifier,
        },
      });
    }
  };

  const isExternalItem = selectedItemCabinetIdentifier?.startsWith('floor') || selectedItemCabinetIdentifier?.startsWith('wan-box') || selectedItemCabinetIdentifier?.startsWith('vdsl-modem-box');
  const isShelfItem = currentPlacedItem?.onShelfInstanceId !== undefined;

  let SvgIconToRender = currentDefinition.frontSvg;
  let svgIsPreview = !isInstance;

  if (currentDefinition.isConnectionSource) {
    SvgIconToRender = currentDefinition.frontSvg;
    svgIsPreview = true;
  } else if (isShelfItem) {
    SvgIconToRender = currentDefinition.frontSvg;
    svgIsPreview = false;
  } else if (isExternalItem) {
    SvgIconToRender = currentDefinition.frontSvg;
    svgIsPreview = false;
  } else {
    if (currentDefinition.depth === 'rear-pdu' && currentPlacedItem) {
      const orientation = currentPlacedItem.pduSocketOrientation || 'rear-cabinet';
      if (orientation === 'rear-cabinet') {
        SvgIconToRender = viewMode === 'rear' ? currentDefinition.frontSvg : (currentDefinition.rearSvg || currentDefinition.frontSvg);
      } else {
        SvgIconToRender = viewMode === 'front' ? currentDefinition.frontSvg : (currentDefinition.rearSvg || currentDefinition.frontSvg);
      }
    } else if (currentDefinition.depth === 'shallow') {
      SvgIconToRender = currentDefinition.frontSvg;
    } else {
       SvgIconToRender = (viewMode === 'rear' && currentDefinition.rearSvg)
        ? currentDefinition.rearSvg
        : currentDefinition.frontSvg;
    }
    if (isInstance) svgIsPreview = false;
  }

  let tempVisiblePorts: Port[] = [];
  let tempVisiblePowerPorts: Port[] = [];

  if (currentDefinition.isConnectionSource) {
  } else if (isShelfItem || isExternalItem) {
    tempVisiblePorts = [...currentDefinition.ports.filter(p => !p.isPowerPort)];
    tempVisiblePowerPorts = [...currentDefinition.ports.filter(p => p.isPowerPort)];
  } else {
    if (currentDefinition.depth === 'rear-pdu' && currentPlacedItem) {
      const orientation = currentPlacedItem.pduSocketOrientation || 'rear-cabinet';
      const visibleSideForSockets = orientation === 'rear-cabinet' ? (viewMode === 'rear' ? 'front' : 'rear') : (viewMode === 'front' ? 'front' : 'rear');

      tempVisiblePorts = currentDefinition.ports.filter(p => !p.isPowerPort && p.side === visibleSideForSockets);
      tempVisiblePowerPorts = currentDefinition.ports.filter(p => p.isPowerPort && p.side === visibleSideForSockets);
    } else if (currentDefinition.depth === 'shallow') {
      tempVisiblePorts = currentDefinition.ports.filter(p => !p.isPowerPort && p.side === 'front');
      tempVisiblePowerPorts = currentDefinition.ports.filter(p => p.isPowerPort && p.side === 'front');
    } else {
      tempVisiblePorts = currentDefinition.ports.filter(p => !p.isPowerPort && (p.type === 'PassThrough' || p.side === viewMode));
      tempVisiblePowerPorts = currentDefinition.ports.filter(p => p.isPowerPort && p.side === viewMode);
    }
  }

  tempVisiblePorts.sort(naturalSortByPortId);
  tempVisiblePowerPorts.sort(naturalSortByPortId);
  const visiblePorts = tempVisiblePorts;
  const visiblePowerPorts = tempVisiblePowerPorts;


  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => setCustomLabelInput(e.target.value);
  const handleLabelSave = () => {
    if (isInstance && currentPlacedItem && selectedItemCabinetIdentifier) {
      dispatch({type: CabinetActionType.UPDATE_ITEM_LABEL, payload: {instanceId: currentPlacedItem.instanceId, label: customLabelInput, cabinetIdentifier: selectedItemCabinetIdentifier }});
    }
  };

  const handleManagementInfoChange = (field: keyof ManagementInfo, value: string) => {
    setManagementInfoInput(prev => ({ ...prev, [field]: value }));
  };
  const handleManagementInfoSave = () => {
    if (isInstance && currentPlacedItem && selectedItemCabinetIdentifier) {
      dispatch({ type: CabinetActionType.UPDATE_ITEM_MANAGEMENT_INFO, payload: { instanceId: currentPlacedItem.instanceId, managementInfo: managementInfoInput, cabinetIdentifier: selectedItemCabinetIdentifier } });
    }
  };

  const handleConnectionLabelChange = (connId: string, newLabel: string) => {
    setConnectionLabels(prev => ({ ...prev, [connId]: newLabel }));
  };
  const handleConnectionLabelSave = (connId: string) => {
    dispatch({ type: CabinetActionType.UPDATE_CONNECTION_DETAILS, payload: { connectionId: connId, label: connectionLabels[connId] || '' } });
  };

  const handlePoeConfigToggle = () => {
    if (isInstance && currentPlacedItem && currentDefinition?.canBePoE && selectedItemCabinetIdentifier) {
      dispatch({ type: CabinetActionType.TOGGLE_ITEM_POE_CONFIG_STATUS, payload: { instanceId: currentPlacedItem.instanceId, cabinetIdentifier: selectedItemCabinetIdentifier } });
    }
  };

  const handlePduOrientationToggle = () => {
    if (isInstance && currentPlacedItem && currentDefinition?.type === 'pdu' && currentDefinition?.depth === 'rear-pdu' && selectedItemCabinetIdentifier && (selectedItemCabinetIdentifier === 'cabinet1' || selectedItemCabinetIdentifier === 'cabinet2')) {
        dispatch({ type: CabinetActionType.TOGGLE_PDU_ORIENTATION, payload: { instanceId: currentPlacedItem.instanceId, cabinetIdentifier: selectedItemCabinetIdentifier }});
    }
  };

  const handleThemeToggle = () => {
    if (isInstance && currentPlacedItem && selectedItemCabinetIdentifier &&
        (currentDefinition?.type === 'patch-panel' || currentDefinition?.type === 'blank-panel' || currentDefinition?.type === 'cable-management' || currentDefinition?.type === 'rack-shelf')) {
      dispatch({ type: CabinetActionType.TOGGLE_ITEM_COLOR_THEME, payload: { instanceId: currentPlacedItem.instanceId, cabinetIdentifier: selectedItemCabinetIdentifier } });
    }
  };

  const handleExistingStatusToggle = () => {
    if (isInstance && currentPlacedItem && selectedItemCabinetIdentifier) {
      dispatch({ type: CabinetActionType.TOGGLE_ITEM_EXISTING_STATUS, payload: { instanceId: currentPlacedItem.instanceId, cabinetIdentifier: selectedItemCabinetIdentifier } });
    }
  };

  let poeConfigIsActiveForDisplay = currentDefinition.isPoE;
  let currentColorTheme: ItemColorTheme | undefined = undefined;

  if (isInstance && currentPlacedItem) {
    poeConfigIsActiveForDisplay = currentPlacedItem.isPoEConfigActive;
    currentColorTheme = currentPlacedItem.colorTheme;
  }


  const handleStartConnection = (portId: string) => {
    if (!currentPlacedItem || !selectedItemCabinetIdentifier) return;
    dispatch({ type: CabinetActionType.START_CONNECTION, payload: { sourcePoint: { instanceId: currentPlacedItem.instanceId, portId, cabinetIdentifier: selectedItemCabinetIdentifier } } });
  };

  const handleCompleteConnection = (targetPortId: string) => {
    if (!pendingConnection || !currentPlacedItem || !selectedItemCabinetIdentifier || !currentDefinition) return;

    const sourceItemsArray = getPlacedItemArrayByCabinetId(pendingConnection.source.cabinetIdentifier);
    const sourcePlacedDefItem = sourceItemsArray.find(i => i.instanceId === pendingConnection.source.instanceId);
    const sourceDef = sourcePlacedDefItem ? getDefinitionById(sourcePlacedDefItem.definitionId) : undefined;

    const sourcePort = sourceDef ? getPortById(sourceDef, pendingConnection.source.portId) : undefined;
    const targetPort = getPortById(currentDefinition, targetPortId);

    if (!sourcePort || !targetPort) {
        console.error("Source or target port definition not found for connection.");
        dispatch({type: CabinetActionType.CANCEL_CONNECTION });
        return;
    }

    let decidedCableType: CableType | undefined = pendingConnection.preferredCableType;

    if (sourcePort.isPowerPort && targetPort.isPowerPort) {
        if ((sourcePort.type === 'PowerOutlet' && targetPort.type === 'PowerInlet') ||
            (sourcePort.type === 'PowerInlet' && targetPort.type === 'PowerOutlet')) {
            decidedCableType = 'GenericPower';
        } else {
            alert(`Incompatible power connection: Cannot connect ${sourcePort.type} to ${targetPort.type}. Must be Outlet to Inlet or vice-versa.`);
            dispatch({ type: CabinetActionType.CANCEL_CONNECTION });
            return;
        }
    } else if (!decidedCableType) {
        if (sourcePort.type === 'RJ11' && targetPort.type === 'RJ11') decidedCableType = 'RJ11Patch';
        else if ((sourcePort.type === 'SFP' || sourcePort.type === 'SFP+') && (targetPort.type === 'SFP' || targetPort.type === 'SFP+')) decidedCableType = 'DAC';
        else if (sourcePort.type === 'USB' && targetPort.type === 'USB') decidedCableType = 'USB';
        else if (sourcePort.type === 'RJ45' && targetPort.type === 'RJ45') decidedCableType = 'RJ45';
        else if ((sourcePort.type === 'Optical' || sourcePort.type === 'SFP+') && (targetPort.type === 'Optical' || targetPort.type === 'SFP+')) decidedCableType = 'OpticalPatch';
        else if (sourcePort.type === 'PassThrough' && targetPort.type === 'PassThrough') decidedCableType = 'RJ45';
        else if (sourcePort.type === 'PassThrough') decidedCableType = mapPortTypeToCableType(targetPort.type, targetPort.powerSocketType);
        else if (targetPort.type === 'PassThrough') decidedCableType = mapPortTypeToCableType(sourcePort.type, sourcePort.powerSocketType);
        else if (sourcePort.type !== targetPort.type) {
          alert(`Port type mismatch: Cannot connect ${sourcePort.type} to ${targetPort.type}.`);
          dispatch({type: CabinetActionType.CANCEL_CONNECTION });
          return;
        } else {
          decidedCableType = mapPortTypeToCableType(sourcePort.type, sourcePort.powerSocketType);
        }
    }

    if(!decidedCableType){
      console.error(`Could not determine cable type for connection between ${sourcePort.type} and ${targetPort.type}. Defaulting to RJ45 for data.`);
      decidedCableType = 'RJ45';
      if (!decidedCableType && !(sourcePort.isPowerPort && targetPort.isPowerPort) ) {
         dispatch({type: CabinetActionType.CANCEL_CONNECTION }); return;
      }
    }

    const targetCP: ConnectionPoint = { instanceId: currentPlacedItem.instanceId, portId: targetPortId, cabinetIdentifier: selectedItemCabinetIdentifier };
    dispatch({ type: CabinetActionType.COMPLETE_CONNECTION, payload: { target: targetCP, cableType: decidedCableType } });
  };

  function mapPortTypeToCableType(portType: PortType, powerSocketType?: PowerSocketType): CableType | undefined {
    switch (portType) {
        case 'RJ45': return 'RJ45';
        case 'SFP':
        case 'SFP+': return 'DAC';
        case 'Optical': return 'OpticalPatch';
        case 'USB': return 'USB';
        case 'RJ11': return 'RJ11Patch';
        case 'PassThrough': return undefined;
        case 'PowerInlet':
        case 'PowerOutlet':
             return 'GenericPower';
        default: return undefined;
    }
  }

  const itemConnections = currentPlacedItem && selectedItemCabinetIdentifier ? getConnectionsForItem(currentPlacedItem.instanceId, selectedItemCabinetIdentifier) : [];

 const getPortDisplayStatusDetails = (port: Port): { displayStatus: PortDisplayStatus; connectedToLabel?: string; connectionId?: string; thisEndIsSource?: boolean; connectionLabel?: string; } => {
    if (!currentPlacedItem || !selectedItemCabinetIdentifier || !currentDefinition) return { displayStatus: { status: 'unknown' } };

    const connection = itemConnections.find(c =>
        (c.source.instanceId === currentPlacedItem!.instanceId && c.source.portId === port.id && c.source.cabinetIdentifier === selectedItemCabinetIdentifier) ||
        (c.target.instanceId === currentPlacedItem!.instanceId && c.target.portId === port.id && c.target.cabinetIdentifier === selectedItemCabinetIdentifier)
    );

    if (connection) {
        const thisEndIsSource = connection.source.instanceId === currentPlacedItem.instanceId && connection.source.portId === port.id && connection.source.cabinetIdentifier === selectedItemCabinetIdentifier;
        const otherEndInitial = thisEndIsSource ? connection.target : connection.source;

        const ultimateDest = getUltimateEndpoint(otherEndInitial, connections, getDefinitionById, getPlacedItemArrayByCabinetId);
        let connectedToLabelString = "Error resolving ultimate endpoint";

        if (ultimateDest.endpoint && ultimateDest.deviceDef && ultimateDest.portDef) {
            const otherLabel = ultimateDest.deviceDef.name || 'Unknown Device';
            const otherCustomLabel = ultimateDest.item?.customLabel ? ` (${ultimateDest.item.customLabel})` : '';
            const otherPortLabel = ultimateDest.portDef.label || ultimateDest.endpoint.portId;
            const otherCabLabel = getCabinetDisplayName(ultimateDest.endpoint.cabinetIdentifier);
            connectedToLabelString = `${otherLabel}${otherCustomLabel} (${otherPortLabel}) [${otherCabLabel}]`;
        } else {
            // Fallback if ultimate endpoint resolution somehow fails (should ideally not happen with the improved logic)
            const otherItemArray = getPlacedItemArrayByCabinetId(otherEndInitial.cabinetIdentifier);
            const otherItem = otherItemArray.find(i => i.instanceId === otherEndInitial.instanceId);
            const otherItemDef = otherItem ? getDefinitionById(otherItem.definitionId) : null;
            const otherPortDef = otherItemDef ? getPortById(otherItemDef, otherEndInitial.portId) : null;
            connectedToLabelString = `${otherItemDef?.name || 'Unknown'} (${otherPortDef?.label || otherEndInitial.portId}) [${getCabinetDisplayName(otherEndInitial.cabinetIdentifier)}]`;
        }

        const isPoeActiveForThisEnd = thisEndIsSource ? !!connection.source.isPoeActive : !!connection.target.isPoeActive;
        return {
            displayStatus: { status: 'connected', isPoeActive: isPoeActiveForThisEnd },
            connectedToLabel: connectedToLabelString,
            connectionId: connection.id,
            thisEndIsSource: thisEndIsSource,
            connectionLabel: connection.label || '',
        };
    }

    if (pendingConnection) {
        if (currentPlacedItem && pendingConnection.source.instanceId === currentPlacedItem.instanceId && pendingConnection.source.portId === port.id && pendingConnection.source.cabinetIdentifier === selectedItemCabinetIdentifier) {
            return { displayStatus: { status: 'pending-source' } };
        }
        const sourceItemsArray = getPlacedItemArrayByCabinetId(pendingConnection.source.cabinetIdentifier);
        const sourcePlacedDefItem = sourceItemsArray.find(i => i.instanceId === pendingConnection.source.instanceId);
        const sourceDef = sourcePlacedDefItem ? getDefinitionById(sourcePlacedDefItem.definitionId) : undefined;
        const sourcePortDef = sourceDef ? getPortById(sourceDef, pendingConnection.source.portId) : undefined;

        if (sourcePortDef) {
            const isPassthroughType = (pType: PortType, dType?: HardwareItemDefinition['type']) =>
                pType === 'PassThrough' || dType === 'cable-management' || dType === 'cable-organizer';

            if (sourcePortDef.isPowerPort && port.isPowerPort) {
                if ((sourcePortDef.type === 'PowerInlet' && port.type === 'PowerOutlet') || (sourcePortDef.type === 'PowerOutlet' && port.type === 'PowerInlet')) {
                    return { displayStatus: { status: 'pending-target-compatible'} };
                }
            }
            else if (!sourcePortDef.isPowerPort && !port.isPowerPort) {
                if (isPassthroughType(sourcePortDef.type, sourceDef?.type) || isPassthroughType(port.type, currentDefinition?.type)) return { displayStatus: { status: 'pending-target-compatible' } };
                if ((sourcePortDef.type === 'SFP+' || sourcePortDef.type === 'Optical') && (port.type === 'SFP+' || port.type === 'Optical')) return { displayStatus: { status: 'pending-target-compatible' } };
                if (port.type === sourcePortDef.type) return { displayStatus: { status: 'pending-target-compatible' } };
            }
        }
        return { displayStatus: { status: 'pending-target-incompatible'}};
    }
    return { displayStatus: { status: 'available' } };
  };


  const handleTogglePoeOnLink = (connectionId: string, pointToToggle: 'source' | 'target') => {
    dispatch({ type: CabinetActionType.TOGGLE_CONNECTION_PORT_POE, payload: { connectionId, pointToToggle } });
  };

  const isUdmPro = currentDefinition.id === 'udm-pro';
  const isSwitchType = currentDefinition.type === 'switch';
  const canHaveManagementInfo = isInstance && currentDefinition && ['switch', 'server', 'router', 'gateway-router', 'ups', 'ups-floor', 'isp-equipment', 'pdu'].includes(currentDefinition.type);
  const isRackPdu = isInstance && currentDefinition.type === 'pdu' && currentDefinition.depth === 'rear-pdu';
  const canHaveWanDetails = isInstance && currentDefinition && (currentDefinition.type === 'wan-termination' || currentDefinition.type === 'isp-equipment' || currentDefinition.type === 'router' || currentDefinition.type === 'gateway-router');
  const canHaveLanDetails = isInstance && currentDefinition && (currentDefinition.type === 'router' || currentDefinition.type === 'gateway-router');


  let udmWanPorts: Port[] = [];
  let udmLanRj45Ports: Port[] = [];
  let udmLanSfpPorts: Port[] = [];

  let switchTopRowRj45Ports: Port[] = [];
  let switchBottomRowRj45Ports: Port[] = [];
  let generalRj45Ports: Port[] = [];
  let generalSfpPorts: Port[] = [];
  let generalUsbPorts: Port[] = [];
  let generalOpticalPorts: Port[] = [];
  let generalRj11Ports: Port[] = [];
  let generalPassThroughPorts: Port[] = [];

  if (isUdmPro) {
    udmWanPorts = visiblePorts.filter(p => p.id === 'wan-rj45' || p.id === 'sfp-wan');
    udmLanRj45Ports = visiblePorts.filter(p => p.type === 'RJ45' && p.id !== 'wan-rj45');
    udmLanSfpPorts = visiblePorts.filter(p => p.id === 'sfp-lan');
  } else if (isSwitchType) {
    const allRj45PortsForSwitch = visiblePorts.filter(p => p.type === 'RJ45');
    const midPoint = Math.ceil(allRj45PortsForSwitch.length / 2);
    switchTopRowRj45Ports = allRj45PortsForSwitch.slice(0, midPoint);
    switchBottomRowRj45Ports = allRj45PortsForSwitch.slice(midPoint);
    generalSfpPorts = visiblePorts.filter(p => p.type === 'SFP' || p.type === 'SFP+');
    generalUsbPorts = visiblePorts.filter(p => p.type === 'USB');
    generalOpticalPorts = visiblePorts.filter(p => p.type === 'Optical');
  } else {
    generalRj45Ports = visiblePorts.filter(p => p.type === 'RJ45');
    generalSfpPorts = visiblePorts.filter(p => p.type === 'SFP' || p.type === 'SFP+');
    generalUsbPorts = visiblePorts.filter(p => p.type === 'USB');
    generalOpticalPorts = visiblePorts.filter(p => p.type === 'Optical');
    generalRj11Ports = visiblePorts.filter(p => p.type === 'RJ11');
    generalPassThroughPorts = visiblePorts.filter(p => p.type === 'PassThrough');
  }

  const renderPortListSection = (ports: Port[], title: string, maxHeightClass: string, isPowerSection: boolean = false) => {
    if (ports.length === 0) return null;
    return (
      <>
        <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-3.5 mb-2">{title}:</h4>
        <div className={`space-y-2.5 ${maxHeightClass} overflow-y-auto text-xs pr-1.5 border border-slate-300/60 dark:border-slate-700/60 rounded-lg p-2 bg-slate-100/30 dark:bg-slate-800/30`}>
          {ports.map(port => {
            const portDetails = getPortDisplayStatusDetails(port);
            const { displayStatus, connectedToLabel, connectionId, thisEndIsSource, connectionLabel } = portDetails;
            const portTypeDisplay = isPowerSection && port.powerSocketType ? `${port.type} (${port.powerSocketType})` : port.type;

            return (
              <div key={port.id} className={`p-2.5 rounded-md shadow-sm ${displayStatus.status === 'available' ? 'bg-slate-200/80 dark:bg-slate-700/80' : displayStatus.status.startsWith('pending') ? 'bg-yellow-200/60 dark:bg-yellow-700/60 border border-yellow-400/70 dark:border-yellow-500/70' : 'bg-slate-300/90 dark:bg-slate-600/90' }`}>
                <div className="flex justify-between items-center">
                  <span className="text-slate-700 dark:text-slate-200 font-medium">{port.label} ({portTypeDisplay})</span>
                  {displayStatus.status === 'available' && !pendingConnection && (
                    <button onClick={() => handleStartConnection(port.id)} className="px-2.5 py-1 bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 text-white rounded-md text-[11px] font-medium focus:outline-none focus:ring-1 focus:ring-sky-500 focus:ring-offset-1 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-700 shadow-sm hover:shadow-md active:scale-95">Connect</button>
                  )}
                  {displayStatus.status === 'pending-target-compatible' && pendingConnection && (
                     <button onClick={() => handleCompleteConnection(port.id)} className="px-2.5 py-1 bg-green-500 hover:bg-green-600 dark:bg-green-600 dark:hover:bg-green-500 text-white rounded-md text-[11px] font-medium focus:outline-none focus:ring-1 focus:ring-green-500 focus:ring-offset-1 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-700 shadow-sm hover:shadow-md active:scale-95">Complete</button>
                  )}
                </div>
                {displayStatus.status === 'connected' && connectionId && (
                  <>
                    <div className="text-green-600 dark:text-green-400 text-[11px] mt-1">
                        Connected to: {connectedToLabel}
                        <button
                            onClick={() => dispatch({type: CabinetActionType.REMOVE_CONNECTION, payload: {connectionId}})}
                            className="ml-2.5 text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 text-[10px] font-medium focus:outline-none focus:ring-1 focus:ring-red-400 rounded-sm px-1"
                        >
                           (Remove)
                        </button>
                    </div>
                    <div className="mt-1.5 flex gap-1.5 items-center">
                        <input
                            type="text"
                            value={connectionLabels[connectionId] || ''}
                            onChange={(e) => handleConnectionLabelChange(connectionId, e.target.value)}
                            onBlur={() => handleConnectionLabelSave(connectionId)}
                            placeholder="Cable Label"
                            className="flex-grow p-1.5 bg-slate-100/70 dark:bg-slate-600/70 border border-slate-300/60 dark:border-slate-500/60 rounded-md text-slate-700 dark:text-slate-200 text-[10px] focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500/70 dark:focus:border-sky-600 focus:ring-offset-1 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-600"
                        />
                        <button
                            onClick={() => handleConnectionLabelSave(connectionId)}
                            className="px-2 py-1 bg-sky-500 hover:bg-sky-600 text-white rounded text-[9px] font-medium focus:outline-none focus:ring-1 focus:ring-sky-500 focus:ring-offset-1 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-600"
                        >Save Label</button>
                    </div>
                    {port.type === 'RJ45' && currentDefinition?.providesPoe && (
                        <label className="flex items-center text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                            <input
                                type="checkbox"
                                checked={displayStatus.isPoeActive || false}
                                onChange={() => handleTogglePoeOnLink(connectionId, thisEndIsSource ? 'source' : 'target')}
                                className="mr-1.5 h-3.5 w-3.5 rounded-sm border-slate-400/80 dark:border-slate-500/80 text-yellow-500 focus:ring-yellow-500 focus:ring-offset-1 focus:ring-offset-slate-300 dark:focus:ring-offset-slate-600 bg-slate-200/80 dark:bg-slate-700/80"
                            />
                            PoE Active
                        </label>
                    )}
                  </>
                )}
                 {displayStatus.status === 'pending-source' && <p className="text-yellow-600 dark:text-yellow-400 text-[11px] mt-1">Select target port on another device.</p>}
                 {displayStatus.status === 'pending-target-incompatible' && <p className="text-red-600 dark:text-red-400 text-[11px] mt-1">Incompatible port type.</p>}
              </div>
            );
          })}
        </div>
      </>
    );
  };

  const renderQuickConnectButton = (
    switchItem: PlacedHardwareItem | null,
    isSwitchAbovePanel: boolean
  ) => {
    if (!switchItem || !currentPlacedItem || !currentDefinition || currentDefinition.type !== 'patch-panel' || !selectedItemCabinetIdentifier) return null;

    const switchDef = getDefinitionById(switchItem.definitionId);
    if (!switchDef || switchDef.type !== 'switch') return null;

    const panelPortsCount = currentDefinition.ports.filter(p => p.type === 'RJ45' && !p.isPowerPort).length;
    const switchRj45Ports = switchDef.ports.filter(p => p.type === 'RJ45' && !p.isPowerPort);
    const switchConnections = getConnectionsForItem(switchItem.instanceId, selectedItemCabinetIdentifier);
    const availableSwitchPortsCount = switchRj45Ports.filter(sp =>
      !switchConnections.some(conn =>
        (conn.source.instanceId === switchItem.instanceId && conn.source.portId === sp.id && conn.source.cabinetIdentifier === selectedItemCabinetIdentifier) ||
        (conn.target.instanceId === switchItem.instanceId && conn.target.portId === sp.id && conn.target.cabinetIdentifier === selectedItemCabinetIdentifier)
      )
    ).length;

    const canQuickConnect = availableSwitchPortsCount >= panelPortsCount;
    const buttonText = `Connect All to Switch ${isSwitchAbovePanel ? 'Above' : 'Below'}`;
    const titleText = canQuickConnect ? buttonText : `Not enough free ports on Switch ${isSwitchAbovePanel ? 'Above' : 'Below'}`;

    return (
      <button
        onClick={() => handleQuickConnect(switchItem.instanceId, selectedItemCabinetIdentifier, isSwitchAbovePanel)}
        disabled={!canQuickConnect}
        title={titleText}
        className="w-full mt-2 p-2 bg-purple-500 hover:bg-purple-600 dark:bg-purple-600 dark:hover:bg-purple-500 text-white rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 shadow-sm hover:shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {buttonText}
      </button>
    );
  };

  const valueClass = "text-sm text-slate-700 dark:text-slate-200";
  const sectionTitleClass = "text-md font-semibold text-slate-800 dark:text-slate-100 mb-2";
  const wanConnectionTypes = ["FTTP", "FTTC/SOGEA", "Leased Line", "Cable (DOCSIS)", "4G/5G LTE", "Other"];


  return (
    <div className="w-full lg:w-80 p-5 flex-shrink-0 flex flex-col overflow-y-auto">
      <div className="flex-grow">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">{currentDefinition.name}</h2>

        {!currentDefinition.isConnectionSource && (
          <>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Type: {currentDefinition.type} ({currentDefinition.sizeU || (currentDefinition.type === 'ups-floor' || currentDefinition.type === 'wan-termination' || (currentDefinition.type === 'router' && !currentDefinition.sizeU) ? 'External' : 'N/A')} {currentDefinition.sizeU ? 'U' : ''})</p>
            {currentDefinition.partNumber && <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">PN: {currentDefinition.partNumber}</p>}
          </>
        )}
        {currentDefinition.isConnectionSource && <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Type: Connection Source</p>}

        <div className="w-full h-36 mb-4 border border-slate-300/70 dark:border-slate-700/70 rounded-lg bg-slate-200/40 dark:bg-slate-700/40 flex items-center justify-center p-2 shadow-inner">
         {isInstance && currentPlacedItem && (currentPlacedItem.customImageThumbnailUrl || currentPlacedItem.customImageUrl) ? (
            <img 
                src={currentPlacedItem.customImageThumbnailUrl || currentPlacedItem.customImageUrl} 
                alt={currentDefinition.name || "Custom item image"}
                className="max-w-full max-h-full object-contain rounded"
            />
          ) : (
            <SvgIconToRender
                className="max-w-full max-h-full object-contain"
                isPreview={svgIsPreview}
                portConnectionStates={{}}
                colorTheme={currentColorTheme}
                isPoEConfigActive={poeConfigIsActiveForDisplay}
            />
          )}
        </div>

        {isInstance && (
          <div className="mb-4 flex space-x-2">
            <input type="file" accept="image/*" ref={customImageInputRef} onChange={handleCustomImageUpload} style={{ display: 'none' }} />
            <button
              onClick={() => customImageInputRef.current?.click()}
              className="flex-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 text-white rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center"
              title="Upload custom photo for this device"
            >
              <UploadIcon className="w-3.5 h-3.5 mr-1.5" /> Upload Photo
            </button>
            {(currentPlacedItem?.customImageUrl || currentPlacedItem?.customImageThumbnailUrl) && (
              <button
                onClick={handleRemoveCustomImage}
                className="flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500 text-white rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center"
                title="Remove custom photo"
              >
                 <TrashIcon className="w-3.5 h-3.5 mr-1.5" /> Remove Photo
              </button>
            )}
          </div>
        )}

        <p className="text-sm text-slate-700 dark:text-slate-300 mb-3 leading-relaxed">{currentDefinition.description}</p>

        {currentDefinition.datasheetUrl && (
          <a href={currentDefinition.datasheetUrl} target="_blank" rel="noopener noreferrer" className="text-sky-500 dark:text-sky-400 hover:text-sky-600 dark:hover:text-sky-300 text-sm mb-3 inline-block focus:outline-none focus:ring-1 focus:ring-sky-500 rounded-sm underline hover:no-underline">
            View Datasheet ↗
          </a>
        )}

        {isInstance && currentPlacedItem && (
          <div className="mb-4">
            <button
              onClick={handleExistingStatusToggle}
              className={`w-full px-3.5 py-2.5 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 shadow-md hover:shadow-lg active:scale-95
                          ${currentPlacedItem.isExisting ? 'bg-orange-500 hover:bg-orange-600 text-white focus:ring-orange-500' : 'bg-teal-500 hover:bg-teal-600 text-white focus:ring-teal-500'}`}
            >
              {currentPlacedItem.isExisting ? 'Mark as New Equipment' : 'Mark as Existing Equipment'}
            </button>
            {currentPlacedItem.isExisting && <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">This item is marked as existing and will not be included in the total price or BOM.</p>}
          </div>
        )}

        {isInstance && currentPlacedItem && !currentPlacedItem.isExisting && (
          <div className="mb-4">
            <label htmlFor="itemPrice" className={labelClass}>
              Price (£):
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                id="itemPrice"
                value={priceInput}
                onChange={handlePriceChange}
                onBlur={handlePriceSave}
                className={inputClass}
                step="0.01"
                min="0"
              />
              {currentPlacedItem.customPrice !== undefined && (
                 <button 
                    onClick={handleRevertPrice} 
                    className="p-2 text-xs bg-slate-200 hover:bg-slate-300 dark:bg-slate-600 dark:hover:bg-slate-500 rounded-md shadow-sm"
                    title="Revert to default price calculation"
                >
                    Revert
                </button>
              )}
            </div>
            {currentPlacedItem.customPrice === undefined && currentDefinition.canBePoE && currentPlacedItem.isPoEConfigActive && currentDefinition.poePriceIncrement && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Includes +£{currentDefinition.poePriceIncrement.toFixed(2)} for PoE configuration.
                </p>
            )}
          </div>
        )}
        
        {(!isInstance || (currentPlacedItem && currentPlacedItem.isExisting)) && currentDefinition.price !== undefined && (
             <p className="text-sm text-slate-700 dark:text-slate-300 mb-3 font-medium">
                Est. Price: <span className="text-sky-500 dark:text-sky-400">
                  {currentPlacedItem?.isExisting ? '£0.00 (Existing)' : `£${currentPrice.toFixed(2)}`}
                </span>
              </p>
        )}

        {isInstance && currentPlacedItem && (currentDefinition.sizeU || isExternalItem) && !currentDefinition.isConnectionSource && (
          <div className="mb-4">
            <label htmlFor="customLabel" className={labelClass}>Custom Label:</label>
            <div className="flex gap-2.5">
              <input
                type="text"
                id="customLabel"
                value={customLabelInput}
                onChange={handleLabelChange}
                onBlur={handleLabelSave}
                className={inputClass}
                placeholder="e.g., Core Switch"
              />
            </div>
          </div>
        )}
        
        {/* Standard Management Info Section */}
        {canHaveManagementInfo && (
          <div className="my-3 py-3 border-y border-slate-300/70 dark:border-slate-700/70">
            <h4 className="text-md font-semibold text-slate-700 dark:text-slate-200 mb-2">Device Management:</h4>
            <div className="space-y-2.5">
              <div>
                <label htmlFor="mgmtIp" className={labelClass}>Device IP Address:</label>
                <input type="text" id="mgmtIp" value={managementInfoInput.ipAddress || ''} onChange={(e) => handleManagementInfoChange('ipAddress', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., 192.168.1.10" />
              </div>
              <div>
                <label htmlFor="mgmtHostname" className={labelClass}>Device Hostname:</label>
                <input type="text" id="mgmtHostname" value={managementInfoInput.hostname || ''} onChange={(e) => handleManagementInfoChange('hostname', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., core-switch-01" />
              </div>
              <div>
                <label htmlFor="mgmtNotes" className={labelClass}>Device Notes:</label>
                <textarea id="mgmtNotes" value={managementInfoInput.notes || ''} onChange={(e) => handleManagementInfoChange('notes', e.target.value)} onBlur={handleManagementInfoSave} className={`${inputClass} h-20 resize-none`} placeholder="e.g., VLAN config, admin credentials location" />
              </div>
            </div>
          </div>
        )}

        {/* WAN Connection Details Section */}
        {canHaveWanDetails && (
          <div className="my-3 py-3 border-y border-slate-300/70 dark:border-slate-700/70">
            <h4 className="text-md font-semibold text-slate-700 dark:text-slate-200 mb-2">WAN Connection Details:</h4>
            <div className="space-y-2.5">
              <div>
                <label htmlFor="wanIp" className={labelClass}>WAN IP Address:</label>
                <input type="text" id="wanIp" value={managementInfoInput.wanIpAddress || ''} onChange={(e) => handleManagementInfoChange('wanIpAddress', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., 80.1.2.3" />
              </div>
              <div>
                <label htmlFor="wanGateway" className={labelClass}>WAN Gateway:</label>
                <input type="text" id="wanGateway" value={managementInfoInput.wanGateway || ''} onChange={(e) => handleManagementInfoChange('wanGateway', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., 80.1.2.1" />
              </div>
              <div>
                <label htmlFor="wanDns1" className={labelClass}>WAN Primary DNS:</label>
                <input type="text" id="wanDns1" value={managementInfoInput.wanDnsPrimary || ''} onChange={(e) => handleManagementInfoChange('wanDnsPrimary', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., 1.1.1.1" />
              </div>
              <div>
                <label htmlFor="wanDns2" className={labelClass}>WAN Secondary DNS:</label>
                <input type="text" id="wanDns2" value={managementInfoInput.wanDnsSecondary || ''} onChange={(e) => handleManagementInfoChange('wanDnsSecondary', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., 8.8.8.8 (Optional)" />
              </div>
              <div>
                <label htmlFor="wanType" className={labelClass}>Connection Type:</label>
                <select id="wanType" value={managementInfoInput.wanConnectionType || ''} onChange={(e) => handleManagementInfoChange('wanConnectionType', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass}>
                  <option value="">Select Type...</option>
                  {wanConnectionTypes.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="wanProvider" className={labelClass}>Provider:</label>
                <input type="text" id="wanProvider" value={managementInfoInput.wanProvider || ''} onChange={(e) => handleManagementInfoChange('wanProvider', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., BT, Virgin Media, KCOM" />
              </div>
              <div>
                <label htmlFor="wanRef" className={labelClass}>Reference/Circuit ID:</label>
                <input type="text" id="wanRef" value={managementInfoInput.wanReference || ''} onChange={(e) => handleManagementInfoChange('wanReference', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., AB12345678" />
              </div>
            </div>
          </div>
        )}

        {/* LAN Configuration Section */}
        {canHaveLanDetails && (
           <div className="my-3 py-3 border-y border-slate-300/70 dark:border-slate-700/70">
            <h4 className="text-md font-semibold text-slate-700 dark:text-slate-200 mb-2">LAN Configuration:</h4>
            <div className="space-y-2.5">
              <div>
                <label htmlFor="subnet" className={labelClass}>Subnet:</label>
                <input type="text" id="subnet" value={managementInfoInput.subnet || ''} onChange={(e) => handleManagementInfoChange('subnet', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., 192.168.1.0/24" />
              </div>
              <div>
                <label htmlFor="dhcpStart" className={labelClass}>DHCP Scope Start:</label>
                <input type="text" id="dhcpStart" value={managementInfoInput.dhcpScopeStart || ''} onChange={(e) => handleManagementInfoChange('dhcpScopeStart', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., 192.168.1.100" />
              </div>
              <div>
                <label htmlFor="dhcpEnd" className={labelClass}>DHCP Scope End:</label>
                <input type="text" id="dhcpEnd" value={managementInfoInput.dhcpScopeEnd || ''} onChange={(e) => handleManagementInfoChange('dhcpScopeEnd', e.target.value)} onBlur={handleManagementInfoSave} className={inputClass} placeholder="e.g., 192.168.1.200" />
              </div>
            </div>
          </div>
        )}


        {isInstance && currentDefinition.canBePoE && (
          <div className="mb-4 p-2.5 bg-slate-200/50 dark:bg-slate-700/50 rounded-lg">
            <label className="flex items-center text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={currentPlacedItem?.isPoEConfigActive || false}
                onChange={handlePoeConfigToggle}
                className="mr-2.5 h-4 w-4 rounded-sm border-slate-400/80 dark:border-slate-500/80 text-sky-500 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 bg-slate-100/80 dark:bg-slate-700/80 cursor-pointer"
              />
              Enable PoE Device Configuration {currentDefinition.poePriceIncrement && currentDefinition.poePriceIncrement > 0 ? `(+£${currentDefinition.poePriceIncrement.toFixed(2)})` : ''}
            </label>
          </div>
        )}

        {isRackPdu && currentPlacedItem && selectedItemCabinetIdentifier && (
          <div className="mb-4">
            <button
              onClick={handlePduOrientationToggle}
              className="w-full px-3.5 py-2.5 bg-cyan-500 hover:bg-cyan-600 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 shadow-md hover:shadow-lg active:scale-95"
            >
              Toggle PDU Sockets: {currentPlacedItem.pduSocketOrientation === 'front-cabinet' ? 'Front of Cab' : 'Rear of Cab'}
            </button>
          </div>
        )}

        {isInstance && (currentDefinition.type === 'patch-panel' || currentDefinition.type === 'blank-panel' || currentDefinition.type === 'cable-management' || currentDefinition.type === 'rack-shelf') && (
          <div className="mb-4">
            <button
              onClick={handleThemeToggle}
              className="w-full px-3.5 py-2.5 bg-indigo-500 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 shadow-md hover:shadow-lg active:scale-95"
            >
              Switch to {currentPlacedItem?.colorTheme === 'dark' ? 'Light' : 'Dark'} Theme
            </button>
          </div>
        )}
        {currentDefinition?.type === 'patch-panel' && isInstance && selectedItemCabinetIdentifier && (
          <div className="my-3 py-3 border-t border-b border-slate-300/70 dark:border-slate-700/70">
            <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Quick Connect:</h4>
            {renderQuickConnectButton(adjacentSwitchAbove, true)}
            {renderQuickConnectButton(adjacentSwitchBelow, false)}
            {(!adjacentSwitchAbove && !adjacentSwitchBelow) && <p className="text-xs text-slate-500 dark:text-slate-400">No compatible switch found directly above or below.</p>}
          </div>
        )}

        {isInstance && visiblePorts.length > 0 && !currentDefinition.isConnectionSource && (
          <div className="mt-2 border-t border-slate-300/70 dark:border-slate-700/70 pt-3 flex-grow flex flex-col min-h-0">
            <h3 className="text-md font-semibold text-slate-700 dark:text-slate-200 mb-2">
              {(isExternalItem || isShelfItem)
                ? 'Data Ports'
                : (viewMode === 'front' ? 'Front' : 'Rear') + ' Data Ports'}:
            </h3>
            <div className="flex-grow overflow-hidden flex flex-col space-y-2.5">
              {isUdmPro ? (
                <>
                  {renderPortListSection(udmWanPorts, "WAN Ports", "max-h-24")}
                  {renderPortListSection(udmLanRj45Ports, "LAN Switch Ports", "max-h-36")}
                  {renderPortListSection(udmLanSfpPorts, "LAN SFP+ Port", "max-h-20")}
                </>
              ) : isSwitchType ? (
                <>
                  {renderPortListSection(switchTopRowRj45Ports, "RJ45 Ports (Top Row)", "max-h-28")}
                  {renderPortListSection(switchBottomRowRj45Ports, "RJ45 Ports (Bottom Row)", "max-h-28")}
                  {renderPortListSection(generalSfpPorts, "SFP/SFP+ Ports", "max-h-32")}
                  {renderPortListSection(generalUsbPorts, "USB Ports", "max-h-24")}
                  {renderPortListSection(generalOpticalPorts, "Optical Ports", "max-h-24")}
                  {renderPortListSection(generalRj11Ports, "RJ11 Ports", "max-h-24")}
                </>
              ) : (
                <>
                  {renderPortListSection(generalRj45Ports, "RJ45 Ports", "max-h-48")}
                  {renderPortListSection(generalSfpPorts, "SFP/SFP+ Ports", "max-h-32")}
                  {renderPortListSection(generalUsbPorts, "USB Ports", "max-h-24")}
                  {renderPortListSection(generalOpticalPorts, "Optical Ports", "max-h-24")}
                  {renderPortListSection(generalRj11Ports, "RJ11 Ports", "max-h-24")}
                  {renderPortListSection(generalPassThroughPorts, "Pass-Through Ports", "max-h-24")}
                </>
              )}
            </div>
          </div>
        )}
         {isInstance && visiblePowerPorts.length > 0 && !currentDefinition.isConnectionSource && (
          <div className="mt-2 border-t border-slate-300/70 dark:border-slate-700/70 pt-3 flex-grow flex flex-col min-h-0">
            <h3 className="text-md font-semibold text-slate-700 dark:text-slate-200 mb-2">
              {(isExternalItem || isShelfItem)
                ? 'Power Ports'
                : (viewMode === 'front' ? 'Front' : 'Rear') + ' Power Ports'}:
            </h3>
            <div className="flex-grow overflow-hidden flex flex-col space-y-2.5">
              {renderPortListSection(visiblePowerPorts, "Power Inlets/Outlets", "max-h-32", true)}
            </div>
          </div>
        )}

        {(isInstance && (visiblePorts.length > 0 || visiblePowerPorts.length > 0)) && pendingConnection && currentPlacedItem && pendingConnection.source.instanceId === currentPlacedItem.instanceId && (
           <button
              onClick={() => dispatch({type: CabinetActionType.CANCEL_CONNECTION})}
              className="mt-3.5 w-full p-2 bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-500 rounded-md text-white text-xs font-medium flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 shadow-sm hover:shadow-md active:scale-95"
          >Cancel Current Connection</button>
        )}

         {!isInstance && currentDefinition.ports.length > 0 && !currentDefinition.isConnectionSource && (
           <div className="mt-2 border-t border-slate-300/70 dark:border-slate-700/70 pt-3">
               <h3 className="text-md font-semibold text-slate-700 dark:text-slate-200 mb-2">Ports (Definition Preview):</h3>
               <p className="text-xs text-slate-500 dark:text-slate-400">Total Data Ports: {currentDefinition.ports.filter(p => !p.isPowerPort).length}</p>
               <div className="text-xs text-slate-500 dark:text-slate-400">
                  {currentDefinition.ports.filter(p=>p.type==='RJ45' && !p.isPowerPort).length > 0 && <p>RJ45: {currentDefinition.ports.filter(p=>p.type==='RJ45' && !p.isPowerPort).length}</p>}
                  {currentDefinition.ports.filter(p=>(p.type==='SFP' || p.type==='SFP+') && !p.isPowerPort).length > 0 && <p>SFP/SFP+: {currentDefinition.ports.filter(p=>(p.type==='SFP' || p.type==='SFP+') && !p.isPowerPort).length}</p>}
                  {currentDefinition.ports.filter(p=>p.type==='USB' && !p.isPowerPort).length > 0 && <p>USB: {currentDefinition.ports.filter(p=>p.type==='USB' && !p.isPowerPort).length}</p>}
                  {currentDefinition.ports.filter(p=>p.type==='Optical' && !p.isPowerPort).length > 0 && <p>Optical: {currentDefinition.ports.filter(p=>p.type==='Optical' && !p.isPowerPort).length}</p>}
                   {currentDefinition.ports.filter(p=>p.type==='RJ11' && !p.isPowerPort).length > 0 && <p>RJ11: {currentDefinition.ports.filter(p=>p.type==='RJ11' && !p.isPowerPort).length}</p>}
                   {currentDefinition.ports.filter(p=>p.type==='PassThrough' && !p.isPowerPort).length > 0 && <p>Pass-Through: {currentDefinition.ports.filter(p=>p.type==='PassThrough' && !p.isPowerPort).length}</p>}
               </div>
               <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Total Power Ports: {currentDefinition.ports.filter(p => p.isPowerPort).length}</p>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                 {currentDefinition.ports.filter(p=>p.isPowerPort && p.powerSocketType==='IEC C14').length > 0 && <p>IEC C14 Inlets: {currentDefinition.ports.filter(p=>p.isPowerPort && p.powerSocketType==='IEC C14').length}</p>}
                 {currentDefinition.ports.filter(p=>p.isPowerPort && p.powerSocketType==='UK Plug Type G').length > 0 && <p>UK Outlets: {currentDefinition.ports.filter(p=>p.isPowerPort && p.powerSocketType==='UK Plug Type G').length}</p>}
                 {currentDefinition.ports.filter(p=>p.isPowerPort && p.powerSocketType==='DC Barrel Jack').length > 0 && <p>DC Inlets: {currentDefinition.ports.filter(p=>p.isPowerPort && p.powerSocketType==='DC Barrel Jack').length}</p>}
                </div>
           </div>
         )}
      </div>
      <div className="mt-auto flex-shrink-0">
        <div className="mt-4 pt-3 border-t border-slate-300/70 dark:border-slate-700/70">
          <h4 className="font-semibold mb-1 text-slate-700 dark:text-slate-100 text-sm">Total Estimated Project Price:</h4>
          <p className="text-xl text-sky-500 dark:text-sky-400 font-bold">£{getTotalPrice().toFixed(2)}</p>
        </div>
        <CableColorKey />
      </div>
    </div>
  );
};

export default ItemDetailsPanel;
