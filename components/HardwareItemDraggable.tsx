
import React from 'react';
import { useDrag } from 'react-dnd';
import { HardwareItemDefinition, ItemType, DraggableHardwareItem, CabinetActionType, PortDisplayStatus, ItemColorTheme } from '../types';
import { DRAG_ITEM_TYPE } from '../constants';
import { useCabinet } from '../hooks/useCabinetStore';

interface HardwareItemDraggableProps {
  item: HardwareItemDefinition;
}

const HardwareItemDraggable: React.FC<HardwareItemDraggableProps> = ({ item }) => {
  const { dispatch } = useCabinet();
  const [{ isDragging }, drag] = useDrag(() => ({
    type: DRAG_ITEM_TYPE,
    item: { 
      id: item.id, 
      type: ItemType.HARDWARE,
      isConnectionSource: item.isConnectionSource // Pass this new flag
    } as DraggableHardwareItem,
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  const SvgIcon = item.paletteSvg || item.frontSvg; // Use paletteSvg if available, else frontSvg
  const priceString = item.price !== undefined ? `£${item.price.toFixed(2)}` : '';
  const poeString = item.canBePoE && item.poePriceIncrement && item.poePriceIncrement > 0 ? ` (+ £${item.poePriceIncrement.toFixed(2)} PoE)` : '';
  const itemTitle = item.isConnectionSource 
    ? item.description // Use full description for special items
    : `${item.name} (${item.sizeU ? `${item.sizeU}U` : 'Floor/External Item'}). Click to see details, drag to add. Price: ${priceString}${poeString}`;


  const handleClick = () => {
    // For connection sources, clicking might not show a typical details panel,
    // or it might show a simplified one. For now, it will behave like other items.
    dispatch({ type: CabinetActionType.SELECT_DEFINITION_FOR_PREVIEW, payload: { definitionId: item.id } });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      handleClick();
    }
  };

  let paletteItemColorTheme: ItemColorTheme | undefined = undefined;
  if (['cable-management', 'blank-panel', 'cable-organizer', 'rack-shelf', 'patch-panel'].includes(item.type)) {
    paletteItemColorTheme = 'dark';
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`p-3 border border-slate-300/70 dark:border-slate-700/70 rounded-xl shadow-sm hover:shadow-md bg-slate-100/70 dark:bg-slate-800/70 transition-all duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800 
                  ${isDragging ? 'opacity-50 scale-95 shadow-lg' : 'hover:bg-slate-200/80 dark:hover:bg-slate-700/80'}`}
      title={itemTitle}
    >
      <div ref={drag as any} className="cursor-grab"> 
        <div className="flex flex-col items-center text-center pointer-events-none"> 
          <div className="w-full h-20 mb-2 flex items-center justify-center">
            <SvgIcon
              className="w-full h-full object-contain"
              isPreview={true}
              isPoEConfigActive={item.isPoE} 
              colorTheme={paletteItemColorTheme} // Pass determined theme
            />
          </div>
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">{item.name}</h3>
          {!item.isConnectionSource && ( // Don't show U size or price for connection sources
            <>
              <p className="text-sm text-slate-600 dark:text-slate-400">{item.sizeU ? `${item.sizeU}U` : (item.type === 'custom' && !item.sizeU ? 'Source Item' : 'Floor/External Item')}</p>
              {item.price !== undefined && item.price > 0 && (
                <p className="text-sm text-sky-500 dark:text-sky-400 mt-1">
                  {priceString}
                  {item.canBePoE && item.poePriceIncrement && item.poePriceIncrement > 0 && <span className="text-sky-600 dark:text-sky-500 text-xs">{poeString}</span>}
                </p>
              )}
            </>
          )}
          {item.isConnectionSource && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Connection Source</p>}
        </div>
      </div>
    </div>
  );
};

export default HardwareItemDraggable;
