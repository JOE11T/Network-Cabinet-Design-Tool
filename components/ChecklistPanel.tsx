

import React, { useState } from 'react';
import { useCabinet } from '../hooks/useCabinetStore';
import { CabinetActionType } from '../types';
import ChevronUpIcon from './icons/ChevronUpIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';
import CheckboxIcon from './icons/CheckboxIcon';
import CheckboxCheckedIcon from './icons/CheckboxCheckedIcon';

interface ChecklistItem {
  id: string;
  text: string;
  tip?: string;
}

const checklistItems: ChecklistItem[] = [
  { id: 'cl-add-core-hw', text: "Add Core Hardware: Place WAN termination, router/firewall.", tip: "Establishes your network's entry point." },
  { id: 'cl-connect-wan-uplinks', text: "Connect WAN & Uplinks: Cable WAN to router, router to core switch(es).", tip: "Defines main data paths, aids troubleshooting flow issues." },
  { id: 'cl-detail-wan-config', text: "Detail WAN Config (Router): Enter WAN IP, gateway, DNS, connection type.", tip: "Crucial for planning and documentation." },
  { id: 'cl-config-lan-dhcp', text: "Configure LAN & DHCP (Router): Define LAN subnet, DHCP scope.", tip: "Visualizes internal network addressing." },
  { id: 'cl-place-remaining-hw', text: "Place Remaining Hardware: Add switches, servers, patch panels, UPS, PDUs.", tip: "Consider airflow and cable management." },
  { id: 'cl-connect-devices-patching', text: "Connect Devices & Patching: Cable patch panels to switches, devices to switches/panels.", tip: "Use \"Quick Connect\" for patch panels." },
  { id: 'cl-detail-device-configs', text: "Detail Device Configs: Add management IPs, hostnames, notes for key devices.", tip: "Saves time in deployment/maintenance." },
  { id: 'cl-power-cabling', text: "Power Cabling: Connect PDUs to UPS, devices to PDUs/UPS.", tip: "Verify UPS capacity for power budget." },
  { id: 'cl-review-annotate', text: "Review & Annotate: Check connections, names. Add rack annotations.", tip: "Use \"View Mode\" toggle for front/rear inspection." },
];

const ChecklistPanel: React.FC = () => {
  const { theme, checklistCompletionStatus, dispatch } = useCabinet();
  const [isExpanded, setIsExpanded] = useState(true);

  const panelHeight = isExpanded ? 'h-48' : 'h-12'; 
  const contentHeight = 'h-[140px]'; 

  const handleToggleComplete = (itemId: string) => {
    const currentStatus = checklistCompletionStatus[itemId] || false;
    dispatch({
      type: CabinetActionType.TOGGLE_CHECKLIST_ITEM,
      payload: { itemId, completed: !currentStatus },
    });
  };

  return (
    <div
      className={`flex-shrink-0 ${panelHeight} bg-slate-100/90 dark:bg-slate-800/90 backdrop-blur-sm 
                 border-t border-slate-300/60 dark:border-slate-600/60 shadow-top-md transition-height duration-300 ease-in-out`}
      style={{ boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.1), 0 -2px 4px -2px rgba(0, 0, 0, 0.1)'}} 
    >
      <div className="flex items-center justify-between p-3 border-b border-slate-200/80 dark:border-slate-700/80 cursor-pointer h-12" onClick={() => setIsExpanded(!isExpanded)}>
        <h3 className="text-md font-semibold text-slate-700 dark:text-slate-200">
          Setup Checklist
        </h3>
        <button
          aria-expanded={isExpanded}
          aria-controls="checklist-content"
          className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 p-1 -mr-1 rounded-full focus:outline-none focus:ring-1 focus:ring-sky-500"
          title={isExpanded ? "Collapse Checklist" : "Expand Checklist"}
        >
          {isExpanded ? <ChevronDownIcon className="w-5 h-5" /> : <ChevronUpIcon className="w-5 h-5" />}
        </button>
      </div>

      {isExpanded && (
        <div id="checklist-content" className={`px-3 py-2 ${contentHeight} overflow-y-auto`}>
          <ul className="space-y-2.5">
            {checklistItems.map((item) => {
              const isCompleted = checklistCompletionStatus[item.id] || false;
              return (
                <li key={item.id} className="flex flex-col">
                  <div className="flex items-start">
                    <button
                      onClick={() => handleToggleComplete(item.id)}
                      aria-pressed={isCompleted}
                      className={`mr-2 mt-0.5 flex-shrink-0 rounded focus:outline-none focus:ring-1 focus:ring-offset-1 ${isCompleted ? 'focus:ring-sky-600 dark:focus:ring-sky-700 focus:ring-offset-slate-200 dark:focus:ring-offset-slate-800' : 'focus:ring-sky-500 dark:focus:ring-sky-600 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-800' }`}
                      title={isCompleted ? "Mark as incomplete" : "Mark as complete"}
                    >
                      {isCompleted ? (
                        <CheckboxCheckedIcon className="w-4 h-4 text-sky-500 dark:text-sky-600" />
                      ) : (
                        <CheckboxIcon className="w-4 h-4 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" />
                      )}
                    </button>
                    <span 
                      className={`text-sm ${isCompleted ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}
                      onClick={() => handleToggleComplete(item.id)} // Allow clicking text to toggle
                      style={{cursor: 'pointer'}}
                    >
                        {item.text}
                    </span>
                  </div>
                  {item.tip && (
                    <p className={`text-xs ml-6 italic ${isCompleted ? 'text-slate-400 dark:text-slate-500' : 'text-slate-500 dark:text-slate-400'}`}>{item.tip}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ChecklistPanel;
