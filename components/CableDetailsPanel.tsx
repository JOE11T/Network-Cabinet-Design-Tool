

import React, { useState, useEffect } from 'react';
import { useCabinet } from '../hooks/useCabinetStore';
import { Connection, PlacedHardwareItem, HardwareItemDefinition, Port, CabinetOrFloor, CabinetActionType, CableType } from '../types';
import TrashIcon from './icons/TrashIcon'; // Import TrashIcon

const CableDetailsPanel: React.FC = () => {
  const {
    selectedConnectionId,
    connections,
    getDefinitionById,
    getPortById,
    itemsCabinet1,
    itemsCabinet2,
    externalItems1,
    externalItems2,
    cabinet1Name,
    cabinet2Name,
    dispatch,
  } = useCabinet();

  const selectedConnection = connections.find(conn => conn.id === selectedConnectionId);

  const [connectionLabelInput, setConnectionLabelInput] = useState('');
  const [customColorInput, setCustomColorInput] = useState('#808080'); // Default to grey
  const [customNameInput, setCustomNameInput] = useState('');


  useEffect(() => {
    if (selectedConnection) {
      setConnectionLabelInput(selectedConnection.label || '');
      setCustomColorInput(selectedConnection.customColor || '#808080');
      setCustomNameInput(selectedConnection.customName || '');
    } else {
      // Reset when no connection is selected
      setConnectionLabelInput('');
      setCustomColorInput('#808080');
      setCustomNameInput('');
    }
  }, [selectedConnection]);

  if (!selectedConnection) {
    return null; 
  }

  const getItemAndDefinition = (instanceId: string, cabinetIdentifier: CabinetOrFloor): { item?: PlacedHardwareItem, definition?: HardwareItemDefinition } => {
    let itemsArray: PlacedHardwareItem[] = [];
    if (cabinetIdentifier === 'cabinet1') itemsArray = itemsCabinet1;
    else if (cabinetIdentifier === 'cabinet2') itemsArray = itemsCabinet2;
    else if (cabinetIdentifier.startsWith('floor')) {
        const externals = cabinetIdentifier.endsWith('1') ? externalItems1 : externalItems2;
        itemsArray = externals.floorItems;
    } else if (cabinetIdentifier.startsWith('wan-box')) {
        const externals = cabinetIdentifier.endsWith('1') ? externalItems1 : externalItems2;
        if(externals.wanAppliance) itemsArray = [externals.wanAppliance];
    } else if (cabinetIdentifier.startsWith('vdsl-modem-box')) {
        const externals = cabinetIdentifier.endsWith('1') ? externalItems1 : externalItems2;
        if(externals.vdslModemAppliance) itemsArray = [externals.vdslModemAppliance];
    }

    const item = itemsArray.find(i => i.instanceId === instanceId);
    if (item) {
      const definition = getDefinitionById(item.definitionId);
      return { item, definition };
    }
    return {};
  };

  const getCabinetDisplayName = (cabinetIdentifier: CabinetOrFloor): string => {
    if (cabinetIdentifier === 'cabinet1') return cabinet1Name || 'Cabinet 1';
    if (cabinetIdentifier === 'cabinet2') return cabinet2Name || 'Cabinet 2';
    if (cabinetIdentifier.startsWith('floor')) return 'Floor';
    if (cabinetIdentifier.startsWith('wan-box')) return 'WAN Box';
    if (cabinetIdentifier.startsWith('vdsl-modem-box')) return 'Modem Box';
    return 'Unknown Location';
  };

  const sourceDetails = getItemAndDefinition(selectedConnection.source.instanceId, selectedConnection.source.cabinetIdentifier);
  const targetDetails = getItemAndDefinition(selectedConnection.target.instanceId, selectedConnection.target.cabinetIdentifier);

  const sourcePort = sourceDetails.definition ? getPortById(sourceDetails.definition, selectedConnection.source.portId) : undefined;
  const targetPort = targetDetails.definition ? getPortById(targetDetails.definition, selectedConnection.target.portId) : undefined;

  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConnectionLabelInput(e.target.value);
  };
  const handleCustomNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomNameInput(e.target.value);
  };
  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    setCustomColorInput(newColor);
    // If color is reset to default grey, clear custom name as well
    if (newColor === '#808080') {
      setCustomNameInput('');
    }
  };


  const handleSaveChanges = () => {
    if (selectedConnectionId) {
      let payload: { connectionId: string; label?: string; customColor?: string; customName?: string } = {
        connectionId: selectedConnectionId,
        label: connectionLabelInput,
      };
      
      if (customColorInput && customColorInput !== '#808080') {
          if(!customNameInput.trim()) { // Check if customNameInput is empty or just whitespace
             alert("Please provide a name for the custom colored cable.");
             return;
          }
          payload.customColor = customColorInput;
          payload.customName = customNameInput.trim();
      } else {
          // Color is default grey or undefined, clear custom color and name
          payload.customColor = undefined;
          payload.customName = undefined;
      }

      dispatch({
        type: CabinetActionType.UPDATE_CONNECTION_DETAILS,
        payload,
      });
    }
  };

  const handleDeleteCable = () => {
    if (selectedConnectionId) {
        if(confirm("Are you sure you want to delete this entire cable run? This action cannot be undone.")) {
            dispatch({ type: CabinetActionType.REMOVE_CONNECTION, payload: { connectionId: selectedConnectionId }});
            // Selection will be cleared by the reducer implicitly or by CLEAR_SELECTION if called after remove.
        }
    }
  };
  
  const inputClass = "w-full p-2 bg-slate-100/80 dark:bg-slate-700/80 border border-slate-300/70 dark:border-slate-600/70 rounded-lg text-slate-700 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500/70 dark:focus:border-sky-600 focus:ring-offset-1 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 placeholder-slate-400 dark:placeholder-slate-400";
  const labelClass = "block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1";
  const valueClass = "text-sm text-slate-700 dark:text-slate-200";
  const sectionTitleClass = "text-md font-semibold text-slate-800 dark:text-slate-100 mb-2";

  return (
    <div className="p-5 flex-grow overflow-y-auto flex flex-col">
      <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Cable Details</h2>
      
      <div className="space-y-3.5 flex-grow">
        <div>
          <h3 className={sectionTitleClass}>Source</h3>
          <p className={valueClass}>Device: {sourceDetails.definition?.name || 'N/A'} {sourceDetails.item?.customLabel ? `(${sourceDetails.item.customLabel})` : ''}</p>
          <p className={valueClass}>Port: {sourcePort?.label || selectedConnection.source.portId} ({sourcePort?.type})</p>
          <p className={valueClass}>Location: {getCabinetDisplayName(selectedConnection.source.cabinetIdentifier)}</p>
        </div>

        <div>
          <h3 className={sectionTitleClass}>Target</h3>
          <p className={valueClass}>Device: {targetDetails.definition?.name || 'N/A'} {targetDetails.item?.customLabel ? `(${targetDetails.item.customLabel})` : ''}</p>
          <p className={valueClass}>Port: {targetPort?.label || selectedConnection.target.portId} ({targetPort?.type})</p>
          <p className={valueClass}>Location: {getCabinetDisplayName(selectedConnection.target.cabinetIdentifier)}</p>
        </div>

        <div>
          <h3 className={sectionTitleClass}>Cable Information</h3>
          <p className={valueClass}>Type: {selectedConnection.cableType}</p>
          <p className={valueClass}>Uplink: {selectedConnection.isUplink ? 'Yes' : 'No'}</p>
        </div>

        <div className="pt-2">
          <label htmlFor="connectionLabel" className={labelClass}>Cable Label (Tag):</label>
          <input
            type="text"
            id="connectionLabel"
            value={connectionLabelInput}
            onChange={handleLabelChange}
            className={inputClass}
            placeholder="e.g., SW1-P1 to SRV-NIC2"
          />
        </div>

        <div className="pt-2">
          <label htmlFor="customCableName" className={labelClass}>Custom Cable Name (for Key):</label>
          <input
            type="text"
            id="customCableName"
            value={customNameInput}
            onChange={handleCustomNameChange}
            className={inputClass}
            placeholder="e.g., Main Uplink Red"
          />
        </div>
        
        <div className="pt-2 flex items-center space-x-3">
          <label htmlFor="customCableColor" className={labelClass}>Custom Cable Color:</label>
          <input
            type="color"
            id="customCableColor"
            value={customColorInput}
            onChange={handleCustomColorChange}
            className="h-8 w-16 rounded border border-slate-300/70 dark:border-slate-600/70 cursor-pointer focus:outline-none focus:ring-1 focus:ring-sky-500 p-0.5"
          />
        </div>
      </div>
      
      <div className="mt-auto pt-4 border-t border-slate-300/70 dark:border-slate-700/70 space-y-3">
        <button
          onClick={handleSaveChanges}
          className="w-full p-2.5 bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-700 shadow-md hover:shadow-lg active:scale-95"
        >
          Save Cable Details
        </button>
        <button
          onClick={handleDeleteCable}
          className="w-full p-2.5 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600 rounded-lg text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-700 shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center"
        >
          <TrashIcon className="w-4 h-4 mr-2" /> Delete Cable Run
        </button>
      </div>
    </div>
  );
};

export default CableDetailsPanel;
