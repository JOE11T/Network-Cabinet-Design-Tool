
import React, { useRef } from 'react';
import { useDrop } from 'react-dnd';
import { useCabinet } from '../hooks/useCabinetStore';
import { DRAG_ITEM_TYPE } from '../constants';
import { CabinetActionType, DraggableHardwareItem } from '../types';
import RackPlacedItem from './RackPlacedItem';
import UploadIcon from './icons/UploadIcon';
import FloorPlanConnectionOverlay from './FloorPlanConnectionOverlay';

const FloorPlanView: React.FC = () => {
  const { floorPlanImage, floorPlanItems, dispatch, zoomLevel, getDefinitionById } = useCabinet();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        dispatch({ type: CabinetActionType.SET_FLOOR_PLAN_IMAGE, payload: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: DRAG_ITEM_TYPE,
    canDrop: (item: DraggableHardwareItem) => {
      if (!floorPlanImage) return false;
      const definition = getDefinitionById(item.id);
      if (!definition) return false;

      // When dragging a new cabinet icon from the palette
      if (item.cabinetId) {
        // Check if a cabinet representing this source is already on the floor plan
        const isCabinetAlreadyPlaced = floorPlanItems.some(
          (placedItem) => placedItem.sourceCabinetId === item.cabinetId
        );
        // Can only drop if it's not already placed.
        if (isCabinetAlreadyPlaced) {
          return false;
        }
      }

      // Allow moving items that are already on the floor plan, or adding new valid items.
      return (definition.type === 'cabinet' || definition.sizeU === undefined) && definition.type !== 'cable-organizer';
    },
    drop: (item: DraggableHardwareItem, monitor) => {
      if (!floorPlanImage) return;

      const offset = monitor.getClientOffset();
      const imageContainerDiv = imageContainerRef.current;
      if (!offset || !imageContainerDiv) return;

      const imageRect = imageContainerDiv.getBoundingClientRect();

      const isWithinBounds =
        offset.x >= imageRect.left &&
        offset.x <= imageRect.right &&
        offset.y >= imageRect.top &&
        offset.y <= imageRect.bottom;

      if (!isWithinBounds) return;
      
      const floatingItemBaseSize = 80; // All floorplan items have a base size of 80px
      
      // Calculate coordinates so the item's center is at the cursor
      const x = (offset.x - imageRect.left) / zoomLevel - (floatingItemBaseSize / 2);
      const y = (offset.y - imageRect.top) / zoomLevel - (floatingItemBaseSize / 2);
      
      if (item.instanceId) {
          if(item.sourceCabinet === 'floorplan') {
              dispatch({ type: CabinetActionType.MOVE_ITEM_ON_FLOOR_PLAN, payload: { instanceId: item.instanceId, xPositionPx: x, yPositionPx: y }});
          } else {
              if(item.sourceCabinet?.startsWith('cabinet')) {
                  dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_RACK, payload: { instanceId: item.instanceId, cabinetIdentifier: item.sourceCabinet as 'cabinet1' | 'cabinet2' } });
              } else if (item.sourceCabinet?.startsWith('floor')) {
                  dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_FLOOR, payload: { instanceId: item.instanceId } });
              } else if (item.sourceCabinet?.startsWith('wan-box')) {
                  dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_WAN_BOX, payload: { instanceId: item.instanceId } });
              } else if (item.sourceCabinet?.startsWith('vdsl-modem-box')) {
                  dispatch({ type: CabinetActionType.REMOVE_ITEM_FROM_VDSL_MODEM_BOX, payload: { instanceId: item.instanceId } });
              }
              const payload: any = { definitionId: item.id, xPositionPx: x, yPositionPx: y };
              if (item.cabinetId) {
                  payload.sourceCabinetId = item.cabinetId;
              }
              dispatch({ type: CabinetActionType.ADD_ITEM_TO_FLOOR_PLAN, payload });
          }
      } else {
          const payload: any = { definitionId: item.id, xPositionPx: x, yPositionPx: y };
          if (item.cabinetId) { // This is for new cabinets from palette
              payload.sourceCabinetId = item.cabinetId;
          }
          dispatch({ type: CabinetActionType.ADD_ITEM_TO_FLOOR_PLAN, payload });
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }), [dispatch, zoomLevel, floorPlanImage, getDefinitionById, floorPlanItems]);
  
  drop(dropRef);

  return (
    <div 
        id="floorplan-container" 
        ref={dropRef} 
        className="relative w-full h-full bg-slate-200 dark:bg-slate-900 overflow-auto flex items-center justify-center p-4"
    >
      {floorPlanImage ? (
          <div
            id="floorplan-image-area"
            ref={imageContainerRef}
            className="relative bg-contain bg-no-repeat bg-center shadow-lg"
            style={{
              backgroundImage: `url(${floorPlanImage})`,
              width: '95vmin',
              height: '95vmin',
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'center center',
              transition: 'transform 0.2s ease-out',
            }}
        >
          {floorPlanItems.map((item, index) => (
            <RackPlacedItem
              key={item.instanceId}
              placedItem={item}
              zIndex={index + 10}
              cabinetIdentifier="floorplan"
              zoomLevel={1} 
            />
          ))}
          <FloorPlanConnectionOverlay />
        </div>
      ) : (
        <div className="text-center p-6 bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-lg border border-slate-300 dark:border-slate-700 shadow-lg">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">Floor Plan View</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Upload a floor plan image to start placing equipment.</p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center mx-auto"
          >
            <UploadIcon className="w-5 h-5 mr-2" />
            Upload Floor Plan
          </button>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: 'none' }}
          />
        </div>
      )}
    </div>
  );
};

export default FloorPlanView;
