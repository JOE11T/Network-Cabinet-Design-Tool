

import React, { useState, useMemo } from 'react';
import { useCabinet } from '../hooks/useCabinetStore';
import HardwareItemDraggable from './HardwareItemDraggable';
import { HardwareItemDefinition, CabinetActionType, HardwareType, AppMode, CabinetAction, DisplayMode, CabinetSizeU, CabinetMountingType, DraggableHardwareItem, ItemType } from '../types';
import GenericDeviceIcon from './icons/GenericDeviceIcon';
import GenericDeviceIcon_Rear from './icons/GenericDeviceIcon_Rear';
import { v4 as uuidv4 } from 'uuid';
import ChevronDownIcon from './icons/ChevronDownIcon';
import ChevronUpIcon from './icons/ChevronUpIcon';
import SearchIcon from './icons/SearchIcon';
import { useDrag } from 'react-dnd';
import { DRAG_ITEM_TYPE } from '../constants';
import CabinetTopDownIcon from './icons/CabinetTopDownIcon';

interface CategoryConfig {
  name: string;
  types: HardwareType[];
}

const CATEGORY_ORDER: CategoryConfig[] = [
  { name: "WAN & ISP Equipment", types: ['isp-equipment', 'wan-termination'] },
  { name: "Firewalls & Routers", types: ['gateway-router', 'router'] },
  { name: "Core Network", types: ['switch'] },
  { name: "Servers & Power", types: ['server', 'ups', 'ups-floor', 'pdu'] },
  { name: "Cabling & Organisation", types: ['patch-panel', 'cable-management', 'blank-panel', 'rack-shelf', 'cable-organizer'] },
  { name: "Custom Items", types: ['custom'] },
];

interface HardwarePaletteProps {
  appMode: AppMode;
  dispatch: React.Dispatch<CabinetAction>;
  displayMode: DisplayMode;
}

const HardwarePalette: React.FC<HardwarePaletteProps> = ({ appMode, dispatch, displayMode }) => {
  const { hardwareDefinitions, cabinet1Name, cabinet2Name, isCabinet2Enabled, cabinetSizeU, cabinet1MountingType, cabinet2SizeU, cabinet2MountingType } = useCabinet();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customSizeU, setCustomSizeU] = useState<number>(1);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => {
    const initialState: Record<string, boolean> = {};
    CATEGORY_ORDER.forEach(cat => initialState[cat.name] = true);
    const customCategory = CATEGORY_ORDER.find(cat => cat.name === "Custom Items");
    if (customCategory) {
        const customItemsExist = hardwareDefinitions.some(item => customCategory.types.includes(item.type));
        if (!customItemsExist) {
            initialState["Custom Items"] = false;
        }
    }
    return initialState;
  });

  const handleToggleAppMode = () => {
    const newMode: AppMode = appMode === 'sales' ? 'design' : 'sales';
    dispatch({ type: CabinetActionType.SET_APP_MODE, payload: newMode });
  };

  const categorizedAndFilteredItems = useMemo(() => {
    const searchFilteredItems = hardwareDefinitions.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.partNumber && item.partNumber.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return CATEGORY_ORDER.map(category => {
      const items = searchFilteredItems.filter(item => category.types.includes(item.type));
      return { categoryName: category.name, items };
    }).filter(group => group.items.length > 0 || group.categoryName === "Custom Items");

  }, [hardwareDefinitions, searchTerm]);

  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName || customSizeU < 1) return;
    const newCustomItem: HardwareItemDefinition = {
      id: `custom-${uuidv4()}`,
      name: customName,
      type: 'custom',
      sizeU: customSizeU,
      description: `Custom ${customSizeU}U device: ${customName}`,
      frontSvg: (props) => <GenericDeviceIcon {...props} customName={customName} sizeU={customSizeU} />,
      rearSvg: (props) => <GenericDeviceIcon_Rear {...props} customName={customName} sizeU={customSizeU} />,
      paletteSvg: (props) => <GenericDeviceIcon {...props} customName={customName} sizeU={customSizeU} isPreview={true} />,
      ports: [],
      price: 0,
    };
    dispatch({ type: CabinetActionType.ADD_CUSTOM_DEFINITION, payload: newCustomItem });
    setCustomName('');
    setCustomSizeU(1);
    setShowCustomForm(false);
    setExpandedCategories(prev => ({ ...prev, "Custom Items": true }));
  };

  const toggleCategory = (categoryName: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryName]: !prev[categoryName],
    }));
  };
  
  if (displayMode === 'floorplan') {
     const CabinetDraggable: React.FC<{
        cabinetId: 'cabinet1' | 'cabinet2',
        name: string,
        sizeU: CabinetSizeU,
        mountingType: CabinetMountingType
    }> = ({ cabinetId, name, sizeU, mountingType }) => {
        const [{ isDragging }, drag] = useDrag(() => ({
            type: DRAG_ITEM_TYPE,
            item: { 
                id: 'cabinet-template', 
                type: ItemType.HARDWARE,
                cabinetId: cabinetId
            } as DraggableHardwareItem,
            collect: (monitor) => ({
                isDragging: !!monitor.isDragging(),
            }),
        }));
        
        return (
             <div
                ref={drag as any}
                className={`p-4 border border-slate-300/70 dark:border-slate-700/70 rounded-xl shadow-sm bg-slate-100/70 dark:bg-slate-800/70 cursor-grab hover:bg-slate-200/80 dark:hover:bg-slate-700/80 transition-all ${isDragging ? 'opacity-50 scale-95' : ''}`}
                title={`Drag to place ${name} on the floor plan`}
            >
                <CabinetTopDownIcon name={name} sizeU={sizeU} mountingType={mountingType} isPreview />
            </div>
        );
    }
    return (
      <div className="w-full lg:w-96 bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur-sm p-4 shadow-xl flex-shrink-0 flex flex-col overflow-hidden border-r border-slate-300/60 dark:border-slate-700/60">
        <div className="pb-4 mb-4 border-b border-slate-300/70 dark:border-slate-700/70 flex-shrink-0">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3 text-center">
            Cabinets
          </h2>
        </div>
        <div className="flex-grow overflow-y-auto space-y-3.5 pr-1 -mr-1.5">
          <CabinetDraggable cabinetId="cabinet1" name={cabinet1Name} sizeU={cabinetSizeU} mountingType={cabinet1MountingType} />
          {isCabinet2Enabled && (
            <CabinetDraggable cabinetId="cabinet2" name={cabinet2Name} sizeU={cabinet2SizeU} mountingType={cabinet2MountingType} />
          )}
        </div>
      </div>
    );
  }


  return (
    <div className="w-full lg:w-96 bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur-sm p-4 shadow-xl flex-shrink-0 flex flex-col overflow-hidden border-r border-slate-300/60 dark:border-slate-700/60">
      {/* Palette Header */}
      <div className="pb-4 mb-4 border-b border-slate-300/70 dark:border-slate-700/70 flex-shrink-0">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3 text-center">
          Hardware Library
        </h2>
        <button
          onClick={handleToggleAppMode}
          className={`w-full py-2.5 px-3 mb-3 text-sm rounded-lg transition-colors duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 shadow-md hover:shadow-lg active:scale-95 font-medium
            ${appMode === 'sales'
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white focus:ring-emerald-400'
              : 'bg-purple-500 hover:bg-purple-600 text-white focus:ring-purple-400'
            }`}
          title={`Current mode: ${appMode === 'sales' ? 'Sales (New items will be priced)' : 'Design (New items will be marked existing)'}. Click to switch.`}
        >
          Mode: {appMode === 'sales' ? 'Sales (New Items Priced)' : 'Design (New Items Existing)'}
        </button>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <SearchIcon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search hardware by name, type, PN..."
            className="w-full p-3 pl-10 bg-slate-200/70 dark:bg-slate-700/70 border border-slate-400/60 dark:border-slate-600/60 rounded-xl text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:focus:ring-sky-600 focus:border-sky-500/80 dark:focus:border-sky-600/80 text-sm placeholder-slate-500 dark:placeholder-slate-400 shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search hardware library"
          />
        </div>
      </div>

      {/* Scrollable Categories Area */}
      <div className="flex-grow overflow-y-auto space-y-3.5 pr-1 -mr-1.5"> {/* Adjust mr for scrollbar */}
        {categorizedAndFilteredItems.map(({ categoryName, items }) => (
          <div key={categoryName} className="bg-white/60 dark:bg-slate-800/50 rounded-xl shadow-lg border border-slate-300/50 dark:border-slate-700/40 transition-all duration-200 ease-in-out hover:shadow-xl dark:hover:shadow-slate-700/50">
            <button
              onClick={() => toggleCategory(categoryName)}
              className="w-full flex justify-between items-center p-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 dark:focus-visible:ring-offset-slate-800 rounded-t-xl hover:bg-slate-50/30 dark:hover:bg-slate-700/30 transition-colors"
              aria-expanded={expandedCategories[categoryName]}
              aria-controls={`category-items-${categoryName.replace(/\s+/g, '-')}`}
            >
              <span className="font-semibold text-md text-slate-700 dark:text-slate-200">{categoryName} <span className="text-xs text-slate-500 dark:text-slate-400">({items.length})</span></span>
              {expandedCategories[categoryName] ? <ChevronUpIcon className="w-5 h-5 text-slate-600 dark:text-slate-300" /> : <ChevronDownIcon className="w-5 h-5 text-slate-600 dark:text-slate-300" />}
            </button>
            {expandedCategories[categoryName] && (
              <div
                id={`category-items-${categoryName.replace(/\s+/g, '-')}`}
                className="p-3 border-t border-slate-200/70 dark:border-slate-700/50 rounded-b-xl bg-slate-50/30 dark:bg-transparent" // transparent dark to inherit card bg for content
              >
                {items.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {items.map(item => (
                      <HardwareItemDraggable key={item.id} item={item} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
                    {categoryName === "Custom Items" ? "No custom items created yet." : "No items match your search."}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Custom Item Section */}
      <div className="mt-4 pt-4 border-t border-slate-300/70 dark:border-slate-700/70 flex-shrink-0">
        <button
            onClick={() => {
                setShowCustomForm(!showCustomForm);
                if (!showCustomForm && CATEGORY_ORDER.find(co => co.name === "Custom Items")) {
                    setExpandedCategories(prev => ({ ...prev, "Custom Items": true }));
                }
            }}
            className="w-full p-3 bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 rounded-lg text-white font-semibold transition-all duration-150 ease-in-out text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 shadow-md hover:shadow-lg active:scale-95"
            aria-expanded={showCustomForm}
            aria-controls="custom-item-form-section"
        >
            {showCustomForm ? 'Cancel Custom Rack Item' : 'Add Custom Rack Item'}
        </button>

        {showCustomForm && (
            <form
              id="custom-item-form-section"
              onSubmit={handleAddCustomItem}
              className="mt-3 p-4 bg-slate-200/50 dark:bg-slate-700/50 rounded-xl space-y-3 border border-slate-300/50 dark:border-slate-600/50 shadow-inner"
            >
            <h3 className="text-md font-semibold text-slate-700 dark:text-slate-200">New Custom Rack Item</h3>
            <div>
                <label htmlFor="customNamePalette" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Name:</label>
                <input
                  type="text"
                  id="customNamePalette"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full p-2.5 bg-white/90 dark:bg-slate-600/90 border border-slate-400/70 dark:border-slate-500/70 rounded-lg text-slate-700 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500/70 dark:focus:border-sky-600 focus:ring-offset-1 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-700 placeholder-slate-400 dark:placeholder-slate-400"
                  required
                  aria-required="true"
                />
            </div>
            <div>
                <label htmlFor="customSizeUPalette" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Size (U):</label>
                <input
                  type="number"
                  id="customSizeUPalette"
                  value={customSizeU}
                  min="1"
                  max="10"
                  onChange={(e) => setCustomSizeU(parseInt(e.target.value, 10))}
                  className="w-full p-2.5 bg-white/90 dark:bg-slate-600/90 border border-slate-400/70 dark:border-slate-500/70 rounded-lg text-slate-700 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500/70 dark:focus:border-sky-600 focus:ring-offset-1 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-700 placeholder-slate-400 dark:placeholder-slate-400"
                  required
                  aria-required="true"
                />
            </div>
            <button type="submit" className="w-full p-3 bg-green-600 hover:bg-green-500 rounded-lg text-white font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-700 shadow-md hover:shadow-lg active:scale-95">
                Create Rack Item
            </button>
            </form>
        )}
        </div>
    </div>
  );
};

export default HardwarePalette;
