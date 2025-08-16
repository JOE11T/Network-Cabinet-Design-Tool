
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CabinetProvider, useCabinet } from './hooks/useCabinetStore';
import HardwarePalette from './components/HardwarePalette';
import CabinetView from './components/CabinetView';
import ItemDetailsPanel from './components/ItemDetailsPanel';
import CableDetailsPanel from './components/CableDetailsPanel';
import Toolbar from './components/Toolbar';
import ConnectionOverlay from './components/ConnectionOverlay';
import FloorDropZone from './components/FloorDropZone';
import WanDropZone, { WAN_DEVICE_AREA_WIDTH_PX_BASE, WAN_DEVICE_AREA_HEIGHT_PX_BASE } from './components/WanDropZone';
import VdslModemDropZone from './components/VdslModemDropZone';
import { CabinetActionType, CabinetState, HardwareItemDefinition, Port, RackAnnotation, PdfImageViews, AppMode, DisplayMode } from './types';
import ZoomInIcon from './components/icons/ZoomInIcon';
import ZoomOutIcon from './components/icons/ZoomOutIcon';
import ResetZoomIcon from './components/icons/ResetZoomIcon';
import EyeIcon from './components/icons/EyeIcon';
import EyeSlashIcon from './components/icons/EyeSlashIcon';
import ViewToggleIcon from './components/icons/ViewToggleIcon';
import FilterIcon from './components/icons/FilterIcon';
import Cabinet2Icon from './components/icons/Cabinet2Icon';
import UndoIcon from './components/icons/UndoIcon';
import RedoIcon from './components/icons/RedoIcon';
import ChevronDoubleLeftIcon from './components/icons/ChevronDoubleLeftIcon';
import ChevronDoubleRightIcon from './components/icons/ChevronDoubleRightIcon';
import ExportIcon from './components/icons/ExportIcon';
import SaveIcon from './components/icons/SaveIcon';
import LoadIcon from './components/icons/LoadIcon';
import SunIcon from './components/icons/SunIcon';
import MoonIcon from './components/icons/MoonIcon';
import BugIcon from './components/icons/BugIcon';
import { exportToJson, exportToPng, exportToPdf } from './services/exportUtils';
import { rehydrateStateFromObject, loadStateFromLocalStorage as loadStateUtil } from './services/localStorageUtils';
import { RACK_UNIT_HEIGHT_PX, RACK_WIDTH_PX } from './constants';
import html2canvas from 'html2canvas';
import CableColorKey from './components/CableColorKey';
import StartupModal from './components/StartupModal';
import ChecklistPanel from './components/ChecklistPanel';
import FloorPlanIcon from './components/icons/FloorPlanIcon';
import FloorPlanView from './components/FloorPlanView';


const IconButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode, title: string, isActive?: boolean }> = ({ children, title, isActive, className, ...props }) => (
  <button
    className={`w-11 h-11 flex items-center justify-center rounded-lg transition-all duration-150 ease-in-out focus:outline-none focus:ring-2 disabled:opacity-50
                hover:scale-105 active:scale-95 transform shadow-sm hover:shadow-md
                ${isActive
                  ? 'bg-primary-blue-light text-white dark:bg-primary-blue-dark-header dark:text-slate-100 focus:ring-primary-blue-light dark:focus:ring-primary-blue-dark-focus'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-slate-700/80 dark:hover:bg-slate-600/90 dark:text-slate-200 focus:ring-primary-blue-light dark:focus:ring-primary-blue-dark-focus focus:ring-offset-1 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-800/80'
                } ${className}`}
    title={title}
    {...props}
  >
    {children}
  </button>
);

interface AppControlsProps {
  onPreparePdfCapture: (isPreparing: boolean) => void;
  isSaveIconPulsing: boolean;
  onActualSave: () => void;
  actualFileInputRef: React.RefObject<HTMLInputElement>;
}

const ControlGroupSeparator: React.FC = () => (
  <div className="my-2 border-t border-slate-300/80 dark:border-slate-700/70 w-full"></div>
);

const AppControls: React.FC<AppControlsProps> = ({ onPreparePdfCapture, isSaveIconPulsing, onActualSave, actualFileInputRef }) => {
  const cabinetControls = useCabinet();
  const {
    zoomLevel,
    areCablesVisible,
    viewMode,
    displayMode,
    filterUplinksOnly,
    isCabinet2Enabled,
    history,
    future,
    theme,
    appMode,
    cabinet1Name, cabinetSizeU, cabinet1MountingType, itemsCabinet1, externalItems1,
    cabinet2Name, cabinet2SizeU, cabinet2MountingType, itemsCabinet2, externalItems2,
    selectedItemInstanceId, selectedItemCabinetIdentifier, selectedDefinitionIdForPreview, selectedConnectionId, selectedCabinetIdentifierForDetails,
    hardwareDefinitions, connections, pendingConnection, draggedItemInstanceId,
    rackAnnotations, floorPlanImage, floorPlanItems,
    checklistCompletionStatus,
    getDefinitionById, getPortById,
    lastRackZoomLevel,
  } = cabinetControls;

  const [showExportOptions, setShowExportOptions] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);


  const handleUndo = () => cabinetControls.dispatch({ type: CabinetActionType.UNDO });
  const handleRedo = () => cabinetControls.dispatch({ type: CabinetActionType.REDO });
  const handleZoomIn = () => cabinetControls.dispatch({ type: CabinetActionType.SET_ZOOM_LEVEL, payload: zoomLevel + 0.1 });
  const handleZoomOut = () => cabinetControls.dispatch({ type: CabinetActionType.SET_ZOOM_LEVEL, payload: zoomLevel - 0.1 });
  const handleResetZoom = () => cabinetControls.dispatch({ type: CabinetActionType.SET_ZOOM_LEVEL, payload: 1.0 });
  const handleToggleCables = () => cabinetControls.dispatch({ type: CabinetActionType.TOGGLE_CABLE_VISIBILITY });
  const handleToggleViewMode = () => cabinetControls.dispatch({type: CabinetActionType.SET_VIEW_MODE, payload: viewMode === 'front' ? 'rear' : 'front' });
  const handleToggleDisplayMode = () => cabinetControls.dispatch({ type: CabinetActionType.SET_DISPLAY_MODE, payload: displayMode === 'rack' ? 'floorplan' : 'rack' });
  const handleToggleUplinkFilter = () => cabinetControls.dispatch({ type: CabinetActionType.TOGGLE_UPLINK_FILTER });
  const handleToggleCabinet2 = () => cabinetControls.dispatch({ type: CabinetActionType.TOGGLE_CABINET_2 });
  const handleToggleTheme = () => cabinetControls.dispatch({ type: CabinetActionType.TOGGLE_THEME });

  const getCurrentCabinetStateSnapshot = (): CabinetState => ({
    cabinet1Name, cabinetSizeU, cabinet1MountingType, itemsCabinet1, externalItems1,
    cabinet2Name, isCabinet2Enabled, cabinet2SizeU, cabinet2MountingType, itemsCabinet2, externalItems2,
    selectedItemInstanceId, selectedItemCabinetIdentifier, selectedDefinitionIdForPreview, selectedConnectionId, selectedCabinetIdentifierForDetails,
    hardwareDefinitions, viewMode, connections, pendingConnection, zoomLevel, lastRackZoomLevel,
    filterUplinksOnly, areCablesVisible, draggedItemInstanceId, theme, appMode,
    rackAnnotations,
    checklistCompletionStatus,
    displayMode, floorPlanImage, floorPlanItems,
    highlightedCablePathSegments: [],
  });

  const handleSaveToFile = () => {
    exportToJson(getCurrentCabinetStateSnapshot());
    onActualSave();
  };

  const handleLoadFileClick = () => {
    actualFileInputRef.current?.click();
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
            cabinetControls.dispatch({ type: CabinetActionType.LOAD_STATE, payload: rehydratedState });
            alert('Design loaded successfully!');
             onActualSave();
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


  const handleExportJsonLocal = () => {
    exportToJson(getCurrentCabinetStateSnapshot());
    setShowExportOptions(false);
    onActualSave();
  };
  const handleExportPngLocal = async () => {
    if (zoomLevel !== 1.0) {
        alert("For best export quality, please reset zoom to 1.0x before exporting to PNG.");
    }
    const bgColor = theme === 'dark' ? '#1e293b' : '#f1f5f9';
    await exportToPng('pdf-export-area', bgColor);
    setShowExportOptions(false);
  };

  const captureCabinetView = useCallback(async (
    targetAreCablesVisible: boolean,
    targetFilterUplinksOnly: boolean
  ): Promise<string> => {
    cabinetControls.dispatch({ type: CabinetActionType.SET_CABLE_VISIBILITY, payload: targetAreCablesVisible });
    cabinetControls.dispatch({ type: CabinetActionType.SET_UPLINK_FILTER, payload: targetFilterUplinksOnly });

    await new Promise(resolve => setTimeout(resolve, 500));

    const exportAreaElement = document.getElementById("pdf-export-area");
    if (!exportAreaElement) throw new Error(`Element pdf-export-area not found for capture`);
    
    const originalWidth = exportAreaElement.style.width;
    const originalHeight = exportAreaElement.style.height;

    const bounds = exportAreaElement.getBoundingClientRect();
    const children = Array.from(exportAreaElement.children) as HTMLElement[];
    let requiredWidth = 0;
    let requiredHeight = 0;

    children.forEach(child => {
      // Ignore the absolutely positioned ConnectionOverlay which fills the viewport
      if (child.tagName.toLowerCase() === 'svg' && child.classList.contains('absolute')) {
        return;
      }
      const childRect = child.getBoundingClientRect();
      const rightEdge = (childRect.right - bounds.left);
      const bottomEdge = (childRect.bottom - bounds.top);
      if (rightEdge > requiredWidth) requiredWidth = rightEdge;
      if (bottomEdge > requiredHeight) requiredHeight = bottomEdge;
    });

    requiredWidth += 20; 
    requiredHeight += 20;

    exportAreaElement.style.width = `${requiredWidth}px`;
    exportAreaElement.style.height = `${requiredHeight}px`;

    const canvas = await html2canvas(exportAreaElement, {
      useCORS: true,
      backgroundColor: '#f1f5f9',
      scale: 2,
    });
    
    exportAreaElement.style.width = originalWidth;
    exportAreaElement.style.height = originalHeight;

    return canvas.toDataURL('image/png');
  }, [cabinetControls]);


  const handleExportPdfLocal = async () => {
    if (zoomLevel !== 1.0) {
        alert("For best PDF export quality, please reset zoom to 1.0x before proceeding.");
    }
    setIsExportingPdf(true);
    setShowExportOptions(false);
    onPreparePdfCapture(true);

    await new Promise(resolve => setTimeout(resolve, 200));

    let keyImgDataUrl = '';
    try {
        const keyCaptureElement = document.getElementById('pdf-key-capture-area');
        if (keyCaptureElement) {
            const keyCanvas = await html2canvas(keyCaptureElement, { backgroundColor: '#FFFFFF', scale: 2});
            keyImgDataUrl = keyCanvas.toDataURL('image/png');
        } else {
            console.warn("PDF Key capture area not found.");
        }
    } catch (e) {
        console.error("Error capturing cable key for PDF:", e);
    }

    const originalAreCablesVisible = areCablesVisible;
    const originalFilterUplinksOnly = filterUplinksOnly;

    try {
        const imgAllCables = await captureCabinetView(true, false);
        const imgNoCables = await captureCabinetView(false, false);
        const imgUplinksOnly = await captureCabinetView(true, true);

        const imageViews: PdfImageViews = {
            allCables: imgAllCables,
            noCables: imgNoCables,
            uplinksOnly: imgUplinksOnly,
        };

        await exportToPdf(getCurrentCabinetStateSnapshot(), getDefinitionById, getPortById, imageViews, keyImgDataUrl);
        onActualSave();
    } catch (error) {
        console.error("Error during PDF export image capture:", error);
        alert("Failed to capture views for PDF export. Check console for details.");
    } finally {
        cabinetControls.dispatch({ type: CabinetActionType.SET_CABLE_VISIBILITY, payload: originalAreCablesVisible });
        cabinetControls.dispatch({ type: CabinetActionType.SET_UPLINK_FILTER, payload: originalFilterUplinksOnly });
        onPreparePdfCapture(false);
        setIsExportingPdf(false);
    }
  };

  const handleReportBug = () => {
    const subject = "Bug Report - Network Cabinet Planner";
    const appState = getCurrentCabinetStateSnapshot();
    const appStateString = JSON.stringify(appState, null, 2);

    const body = `
Please describe the bug you encountered in detail below.

---------------------------------
DEVICE & BROWSER INFORMATION:
User Agent: ${navigator.userAgent}

---------------------------------
DESIGN DATA (may be truncated if very large, please also consider attaching a saved JSON design file):

--- BEGIN DESIGN DATA ---
${appStateString}
--- END DESIGN DATA ---

---------------------------------
BUG DESCRIPTION (Please provide steps to reproduce, what you expected, and what happened):

[Enter your bug description here]
---------------------------------
    `;
    const mailtoUrl = `mailto:web@joe11t.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };


  const ExportModal: React.FC = () => (
    <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-[500] p-4"
        onClick={() => setShowExportOptions(false)}
    >
      <div
        className="bg-slate-200 dark:bg-slate-700/90 p-6 rounded-xl shadow-2xl relative w-auto min-w-[280px] max-w-sm border border-slate-300 dark:border-slate-600/70"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-5 text-center">Export Design As</h3>
        <div className="space-y-3.5">
          <button onClick={handleExportJsonLocal} className="w-full px-4 py-2.5 bg-primary-blue-light hover:bg-blue-500 dark:bg-primary-blue-dark-header dark:hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-blue-light dark:focus:ring-primary-blue-dark-focus focus:ring-offset-2 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-700 shadow-md hover:shadow-lg">
            JSON
          </button>
          <button onClick={handleExportPngLocal} className="w-full px-4 py-2.5 bg-primary-blue-light hover:bg-blue-500 dark:bg-primary-blue-dark-header dark:hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-blue-light dark:focus:ring-primary-blue-dark-focus focus:ring-offset-2 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-700 shadow-md hover:shadow-lg">
            PNG
          </button>
          <button
            onClick={handleExportPdfLocal}
            disabled={isExportingPdf}
            className="w-full px-4 py-2.5 bg-primary-blue-light hover:bg-blue-500 dark:bg-primary-blue-dark-header dark:hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-blue-light dark:focus:ring-primary-blue-dark-focus focus:ring-offset-2 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-700 shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isExportingPdf ? 'Generating PDF...' : 'PDF Report'}
          </button>
        </div>
        <button
          onClick={() => setShowExportOptions(false)}
          className="absolute top-3 right-3 p-1 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 text-3xl focus:outline-none focus:ring-1 focus:ring-primary-blue-light dark:focus:ring-primary-blue-dark-focus rounded-full leading-none flex items-center justify-center w-8 h-8"
          title="Close"
        >
          &times;
        </button>
      </div>
    </div>
  );

  return (
    <>
      <input
        type="file"
        ref={actualFileInputRef}
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleFileSelected}
      />
      <div className="flex flex-col space-y-2.5">
        <IconButton onClick={handleUndo} disabled={history.length === 0} title="Undo">
          <UndoIcon className="w-5 h-5" />
        </IconButton>
        <IconButton onClick={handleRedo} disabled={future.length === 0} title="Redo">
          <RedoIcon className="w-5 h-5" />
        </IconButton>

        <ControlGroupSeparator />

        <IconButton onClick={handleZoomIn} disabled={zoomLevel >= 2.0} title="Zoom In">
          <ZoomInIcon className="w-5 h-5" />
        </IconButton>
        <IconButton onClick={handleZoomOut} disabled={zoomLevel <= 0.5} title="Zoom Out">
          <ZoomOutIcon className="w-5 h-5" />
        </IconButton>
        <IconButton onClick={handleResetZoom} disabled={zoomLevel === 1.0} title={`Reset Zoom (${zoomLevel.toFixed(1)}x)`}>
          <ResetZoomIcon className="w-5 h-5" />
        </IconButton>

        <ControlGroupSeparator />

        <IconButton onClick={handleToggleDisplayMode} title={displayMode === 'rack' ? "Switch to Floor Plan View" : "Switch to Rack View"} isActive={displayMode === 'floorplan'}>
          <FloorPlanIcon className="w-5 h-5" />
        </IconButton>
        <IconButton onClick={handleToggleViewMode} title={`Switch to ${viewMode === 'front' ? 'Rear' : 'Front'} View`} disabled={displayMode === 'floorplan'}>
          <ViewToggleIcon className="w-5 h-5" currentView={viewMode} />
        </IconButton>
        <IconButton onClick={handleToggleCables} title={areCablesVisible ? "Hide All Cables" : "Show All Cables"} isActive={!areCablesVisible}>
          {areCablesVisible ? <EyeIcon className="w-5 h-5" /> : <EyeSlashIcon className="w-5 h-5" />}
        </IconButton>
        <IconButton onClick={handleToggleUplinkFilter} title={filterUplinksOnly ? 'Show All Cables (filter on)' : 'Filter: Show Uplinks Only'} isActive={filterUplinksOnly}>
          <FilterIcon className="w-5 h-5" />
        </IconButton>
        <IconButton onClick={handleToggleCabinet2} title={isCabinet2Enabled ? 'Disable Cabinet 2' : 'Enable Cabinet 2'} isActive={isCabinet2Enabled} disabled={displayMode === 'floorplan'}>
          <Cabinet2Icon className="w-5 h-5" />
        </IconButton>
      </div>

      <div className="flex flex-col items-center space-y-2.5 pt-2.5 mt-auto border-t border-slate-300 dark:border-slate-700/60 w-full">
        <IconButton
            onClick={handleSaveToFile}
            title="Save Design to File"
            className={isSaveIconPulsing ? 'save-icon-pulse' : ''}
        >
          <SaveIcon className="w-5 h-5" />
        </IconButton>
        <IconButton onClick={handleLoadFileClick} title="Load Design from File">
          <LoadIcon className="w-5 h-5" />
        </IconButton>
        <div className="relative">
          <IconButton onClick={() => setShowExportOptions(true)} title="Export Options" disabled={isExportingPdf}>
            <ExportIcon className="w-5 h-5" />
          </IconButton>
          {showExportOptions && <ExportModal />}
        </div>

        <ControlGroupSeparator />

        <IconButton onClick={handleToggleTheme} title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}>
          {theme === 'light' ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
        </IconButton>
        <IconButton onClick={handleReportBug} title="Report a Bug">
          <BugIcon className="w-5 h-5" />
        </IconButton>
      </div>
      {isExportingPdf && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[1000]">
            <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-lg shadow-2xl text-slate-700 dark:text-slate-200">
                <svg className="animate-spin h-8 w-8 text-primary-blue-light dark:text-primary-blue-dark-focus mx-auto mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating PDF Report...
            </div>
        </div>
      )}
    </>
  );
};

const SAVE_REMINDER_DURATION_MS = 3 * 60 * 1000;

const AppContent: React.FC = () => {
  const cabinetApp = useCabinet(); 
  const {
    isCabinet2Enabled,
    zoomLevel,
    theme,
    appMode,
    displayMode,
    selectedConnectionId,
    externalItems1,
    externalItems2,
  } = cabinetApp;
  const [isDetailsPanelVisible, setIsDetailsPanelVisible] = useState(true);
  const [isCapturingForPdf, setIsCapturingForPdf] = useState(false);
  const [showStartupModal, setShowStartupModal] = useState(false); // Default to false, useEffect will manage
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initialLoadAttempted = useRef(false); // Ref to track if initial load attempt has been made

  const [isSaveIconPulsing, setIsSaveIconPulsing] = useState(false);
  const lastSaveTimestampRef = useRef<number | null>(null);
  const saveReminderTimerIdRef = useRef<number | null>(null);

  const clearSaveReminderTimer = useCallback(() => {
    if (saveReminderTimerIdRef.current) {
      clearTimeout(saveReminderTimerIdRef.current);
      saveReminderTimerIdRef.current = null;
    }
  },[]);

  const startSaveReminderTimer = useCallback(() => {
    clearSaveReminderTimer();
    saveReminderTimerIdRef.current = window.setTimeout(() => {
      setIsSaveIconPulsing(true);
    }, SAVE_REMINDER_DURATION_MS);
  }, [clearSaveReminderTimer]);

  const handleActualSave = useCallback(() => {
    setIsSaveIconPulsing(false);
    lastSaveTimestampRef.current = Date.now();
    startSaveReminderTimer();
  }, [startSaveReminderTimer]);

  useEffect(() => {
    // This effect should run only once on mount to handle initial load
    if (initialLoadAttempted.current) {
      return; 
    }
    initialLoadAttempted.current = true;

    const storedState = loadStateUtil();
    if (storedState) {
      cabinetApp.dispatch({ type: CabinetActionType.LOAD_STATE, payload: storedState });
      setShowStartupModal(false); // Hide modal if state is loaded
      lastSaveTimestampRef.current = Date.now();
      setIsSaveIconPulsing(false);
      startSaveReminderTimer();
    } else {
      setShowStartupModal(true); // Show modal if no state is found
      startSaveReminderTimer();
    }
  }, [cabinetApp.dispatch, startSaveReminderTimer]);


  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const [toolbarHeight, setToolbarHeight] = useState(60);
  useEffect(() => {
    const tbElement = document.querySelector('.sticky.top-0.z-50') as HTMLElement;
    if (tbElement) {
      setToolbarHeight(tbElement.offsetHeight);
    }
  }, []);
  
  const showCableDetailsPanel = !!selectedConnectionId;
  const showPrimaryDetailsPanel = !showCableDetailsPanel;

  const handleRacksContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      cabinetApp.dispatch({ type: CabinetActionType.CLEAR_SELECTION });
    }
  };

  const detailsPanelWidth = 'w-96'; 
  const detailsPanelHiddenWidth = 'w-0';

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 dark:bg-slate-900 overflow-hidden">
      <Toolbar />
      {showStartupModal && (
        <StartupModal
          onLoadDesign={() => {
            fileInputRef.current?.click();
            setShowStartupModal(false);
            handleActualSave();
          }}
          onStartNew={() => {
            setShowStartupModal(false);
            handleActualSave();
          }}
        />
      )}
      <div className="flex flex-row flex-grow overflow-hidden relative" style={{height: `calc(100% - ${toolbarHeight}px)`}}>
        <HardwarePalette appMode={appMode} dispatch={cabinetApp.dispatch} displayMode={displayMode} />

        <div className="flex-grow flex flex-col overflow-hidden relative bg-slate-200/50 dark:bg-slate-800/50">
          <div
            id="racks-container-outer"
            className="flex-grow p-4 overflow-auto relative"
            onClick={handleRacksContainerClick}
          >
             {displayMode === 'rack' ? (
                <div id="pdf-export-area" className="relative flex flex-row items-start space-x-4">
                  {/* Cabinet 1 and its external items */}
                  <div className="flex flex-row items-start space-x-4">
                      <CabinetView cabinetIdentifier="cabinet1" zoomLevel={zoomLevel} />
                      <div className="flex flex-col space-y-3 pt-12">
                          <WanDropZone cabinetIdentifier="cabinet1" zoomLevel={zoomLevel} />
                          {externalItems1.wanAppliance?.definitionId === 'openreach-sogea-socket' && <VdslModemDropZone cabinetIdentifier="cabinet1" zoomLevel={zoomLevel}/>}
                          <FloorDropZone cabinetIdentifier="cabinet1" zoomLevel={zoomLevel} />
                      </div>
                  </div>
                  {/* Cabinet 2 and its external items */}
                  {isCabinet2Enabled && (
                      <div className="flex flex-row items-start space-x-4">
                        <CabinetView cabinetIdentifier="cabinet2" zoomLevel={zoomLevel} />
                        <div className="flex flex-col space-y-3 pt-12">
                          <WanDropZone cabinetIdentifier="cabinet2" zoomLevel={zoomLevel} />
                          {externalItems2.wanAppliance?.definitionId === 'openreach-sogea-socket' && <VdslModemDropZone cabinetIdentifier="cabinet2" zoomLevel={zoomLevel}/>}
                          <FloorDropZone cabinetIdentifier="cabinet2" zoomLevel={zoomLevel} />
                        </div>
                      </div>
                  )}
                  <ConnectionOverlay zoomLevel={zoomLevel} isCapturingForPdf={isCapturingForPdf} />
                </div>
             ) : (
                <FloorPlanView />
             )}
          </div>
          {displayMode === 'rack' && <ChecklistPanel />}
        </div>

        <div
          className="flex-shrink-0 flex items-center justify-center w-6 bg-slate-200/80 dark:bg-slate-700/60 border-l border-r border-slate-300/70 dark:border-slate-600/70 cursor-pointer hover:bg-slate-300/90 dark:hover:bg-slate-600/80 transition-colors duration-150 ease-in-out"
          onClick={() => setIsDetailsPanelVisible(!isDetailsPanelVisible)}
          title={isDetailsPanelVisible ? "Hide Details" : "Show Details"}
          role="button"
          aria-pressed={isDetailsPanelVisible}
          aria-controls="details-panel-container"
        >
          {isDetailsPanelVisible ?
            <ChevronDoubleRightIcon className="w-5 h-5 text-slate-600 dark:text-slate-300" /> :
            <ChevronDoubleLeftIcon className="w-5 h-5 text-slate-600 dark:text-slate-300" />}
        </div>

        <div
          id="details-panel-container"
          className={`flex-shrink-0 flex flex-row items-stretch bg-slate-50/90 dark:bg-slate-800/90 backdrop-blur-md shadow-lg overflow-hidden transition-all duration-300 ease-in-out border-l border-slate-300/70 dark:border-slate-600/70
                      ${isDetailsPanelVisible ? detailsPanelWidth : detailsPanelHiddenWidth}`}
        >
          <div className={`p-3 flex flex-col justify-between h-full items-center w-16 flex-shrink-0 bg-slate-100/80 dark:bg-slate-700/80 border-r border-slate-300/70 dark:border-slate-600/70 overflow-y-auto transition-opacity duration-200 ${isDetailsPanelVisible ? 'opacity-100' : 'opacity-0'}`}>
            {isDetailsPanelVisible && ( 
              <AppControls
                  onPreparePdfCapture={setIsCapturingForPdf}
                  isSaveIconPulsing={isSaveIconPulsing}
                  onActualSave={handleActualSave}
                  actualFileInputRef={fileInputRef}
              />
            )}
          </div>
          <div className={`flex-grow overflow-y-auto transition-opacity duration-200 ${isDetailsPanelVisible ? 'opacity-100' : 'opacity-0'}`}>
            {isDetailsPanelVisible && ( 
              <>
                {showCableDetailsPanel && <CableDetailsPanel />}
                {showPrimaryDetailsPanel && <ItemDetailsPanel />}
              </>
            )}
          </div>
        </div>
      </div>
      <div
        id="pdf-key-capture-area"
        style={{
            position: 'fixed',
            left: '-9999px',
            top: '-9999px',
            zIndex: -1,
            padding: '10px',
            backgroundColor: '#FFFFFF',
            width: '250px'
        }}
      >
        {isCapturingForPdf && <CableColorKey />}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <CabinetProvider>
      <AppContent />
    </CabinetProvider>
  );
};

export default App;
