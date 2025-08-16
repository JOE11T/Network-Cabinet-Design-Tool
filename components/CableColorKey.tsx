import React from 'react';
import { useCabinet } from '../hooks/useCabinetStore';
import { getCableColorByType as getBaseCableColor } from './ConnectionOverlay';

const CableColorKey: React.FC = () => {
  const { connections, theme } = useCabinet();
  const keyItemsMap = new Map<string, { color: string; label: string }>();

  connections.forEach(conn => {
    if (conn.customColor && conn.customName) {
      const key = `custom-${conn.customName}-${conn.customColor}`;
      if (!keyItemsMap.has(key)) {
        keyItemsMap.set(key, { color: conn.customColor, label: conn.customName });
      }
    } else {
      let color = getBaseCableColor(conn.cableType, conn.isUplink);
      let displayLabel: string;
      if (conn.cableType === 'RJ45') {
        displayLabel = conn.isUplink ? 'RJ45 Uplink/Node' : 'RJ45 Client/LAN';
      } else if (conn.cableType === 'DAC') {
        displayLabel = 'SFP/DAC Uplink';
      } else if (conn.cableType === 'OpticalPatch') {
        displayLabel = 'Optical Patch (FTTP/Internal)';
      } else if (conn.cableType === 'RJ11Patch') {
        displayLabel = 'RJ11 Data Link';
      } else if (conn.cableType === 'GenericPower') {
        displayLabel = 'Generic Power Cable';
      } else if (conn.cableType === 'USB') {
        displayLabel = 'USB Connection';
      } else if (conn.cableType === 'Fiber') {
         displayLabel = 'Fiber (Legacy/Specific)';
      } else {
         displayLabel = conn.cableType;
      }

      const key = `std-${displayLabel}-${color}`;
      if (!keyItemsMap.has(key)) {
          keyItemsMap.set(key, { color, label: displayLabel });
      }
    }
  });

  const keyItems = Array.from(keyItemsMap.values()).sort((a,b) => a.label.localeCompare(b.label));
  if (keyItems.length === 0 && !connections.find(c => c.customColor && c.customName)) return null;

  // Define styles based on theme for PDF capture consistency (always light for key)
  const keyTextColor = '#475569'; // slate-600 for light theme text
  const keyTitleColor = '#1E293B'; // slate-800 for light theme title
  const keyBorderColor = 'rgba(203, 213, 225, 0.7)'; // slate-300/70 for light theme border

  return (
    <div className="mt-4 pt-3 border-t" style={{ borderColor: keyBorderColor }}>
      <h4 className="font-semibold mb-2 text-sm" style={{ color: keyTitleColor }}>Active Cable Key:</h4>
      <ul className="space-y-1.5 text-xs" style={{ color: keyTextColor }}>
        {keyItems.map(item => (
          <li key={item.label + item.color} className="flex items-center">
            <svg width="20" height="10" className="mr-2.5 flex-shrink-0">
              <line x1="0" y1="5" x2="20" y2="5" style={{ stroke: item.color, strokeWidth: 3 }} />
            </svg>
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CableColorKey;
