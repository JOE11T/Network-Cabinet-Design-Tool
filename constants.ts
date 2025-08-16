
import { HardwareItemDefinition, CabinetSizeU, Port, PortType, PowerSocketType } from './types';
import Switch48Icon from './components/icons/Switch48Icon';
import PatchPanel24Icon from './components/icons/PatchPanel24Icon';
import Server2UIcon from './components/icons/Server2UIcon';
import Ups2UIcon from './components/icons/Ups2UIcon';
import CableManagement1UIcon from './components/icons/CableManagement1UIcon';
import BlankPanel1UIcon from './components/icons/BlankPanel1UIcon';
import BrushPanel1UIcon from './components/icons/BrushPanel1UIcon'; // Added
import PduUk6Socket1UIcon from './components/icons/PduUk6Socket1UIcon';
import Switch24Icon from './components/icons/Switch24Icon';
import Switch16Icon from './components/icons/Switch16Icon';
import UdmProIcon from './components/icons/UdmProIcon';
import FibreNte1UIcon from './components/icons/FibreNte1UIcon';
import IspRouter1UIcon from './components/icons/IspRouter1UIcon';
import FibreSpoolTray1UIcon from './components/icons/FibreSpoolTray1UIcon';
import UpsFreeStandingApcIcon from './components/icons/UpsFreeStandingApcIcon';
import OpenreachOntIcon from './components/icons/OpenreachOntIcon';
import KcomNteIcon from './components/icons/KcomNteIcon';
import OpenreachSogeaSocketIcon from './components/icons/OpenreachSogeaSocketIcon';
import TPLinkW9970Icon from './components/icons/TPLinkW9970Icon';
import LeasedLineTerminationNTEIcon from './components/icons/LeasedLineTerminationNTEIcon'; 
import LeasedLineSourceIcon from './components/icons/LeasedLineSourceIcon'; 
import CableTieIcon from './components/icons/CableTieIcon'; 
import GenericDeviceIcon from './components/icons/GenericDeviceIcon';
import Server1UIcon from './components/icons/Server1UIcon';

// New Shelf Icons
import RackShelf1UIcon from './components/icons/RackShelf1UIcon';
import RackShelf2UIcon from './components/icons/RackShelf2UIcon';
import RackShelf3UIcon from './components/icons/RackShelf3UIcon';

// New Switch Icons
import TPLinkSwitch48Icon from './components/icons/TPLinkSwitch48Icon';
import TPLinkSwitch24Icon from './components/icons/TPLinkSwitch24Icon';
import TPLinkSwitch16Icon from './components/icons/TPLinkSwitch16Icon';
import DrayTekSwitch48Icon from './components/icons/DrayTekSwitch48Icon';
import DrayTekSwitch24Icon from './components/icons/DrayTekSwitch24Icon';
import DrayTekSwitch16Icon from './components/icons/DrayTekSwitch16Icon';
import NetgearSwitch48Icon from './components/icons/NetgearSwitch48Icon';
import NetgearSwitch24Icon from './components/icons/NetgearSwitch24Icon';
import NetgearSwitch16Icon from './components/icons/NetgearSwitch16Icon';
import MikrotikCRS328Icon from './components/icons/MikrotikCRS328Icon'; 

// New Firewall Icons
import SonicWallNsa2700Icon from './components/icons/SonicWallNsa2700Icon';
import UnifiGatewayEnterpriseIcon from './components/icons/UnifiGatewayEnterpriseIcon';
import WatchguardFireboxM290Icon from './components/icons/WatchguardFireboxM290Icon';
import CiscoMerakiMxFirewallIcon from './components/icons/CiscoMerakiMxFirewallIcon';
import SonicWallSohoIcon from './components/icons/SonicWallSohoIcon'; 
import CabinetTopDownIcon from './components/icons/CabinetTopDownIcon';


// Import Rear SVGs
import Switch48Icon_Rear from './components/icons/Switch48Icon_Rear';
import Server2UIcon_Rear from './components/icons/Server2UIcon_Rear';
import UdmProIcon_Rear from './components/icons/UdmProIcon_Rear';
import Switch24Icon_Rear from './components/icons/Switch24Icon_Rear';
import Switch16Icon_Rear from './components/icons/Switch16Icon_Rear';
import PatchPanel24Icon_Rear from './components/icons/PatchPanel24Icon_Rear';
import Ups2UIcon_Rear from './components/icons/Ups2UIcon_Rear';
import PduUk6Socket1UIcon_Rear from './components/icons/PduUk6Socket1UIcon_Rear';
import CableManagement1UIcon_Rear from './components/icons/CableManagement1UIcon_Rear'; 
import BlankPanel1UIcon_Rear from './components/icons/BlankPanel1UIcon_Rear';
import BrushPanel1UIcon_Rear from './components/icons/BrushPanel1UIcon_Rear'; 
import GenericDeviceIcon_Rear from './components/icons/GenericDeviceIcon_Rear';
import Server1UIcon_Rear from './components/icons/Server1UIcon_Rear';

// New Shelf Rear Icons
import RackShelf1UIcon_Rear from './components/icons/RackShelf1UIcon_Rear';
import RackShelf2UIcon_Rear from './components/icons/RackShelf2UIcon_Rear';
import RackShelf3UIcon_Rear from './components/icons/RackShelf3UIcon_Rear';


// NEW REAR ICONS - START
import SonicWallNsa2700Icon_Rear from './components/icons/SonicWallNsa2700Icon_Rear';
import UnifiGatewayEnterpriseIcon_Rear from './components/icons/UnifiGatewayEnterpriseIcon_Rear';
import WatchguardFireboxM290Icon_Rear from './components/icons/WatchguardFireboxM290Icon_Rear';
import CiscoMerakiMxFirewallIcon_Rear from './components/icons/CiscoMerakiMxFirewallIcon_Rear';
import IspRouter1UIcon_Rear from './components/icons/IspRouter1UIcon_Rear';
import TPLinkSwitch48Icon_Rear from './components/icons/TPLinkSwitch48Icon_Rear';
import TPLinkSwitch24Icon_Rear from './components/icons/TPLinkSwitch24Icon_Rear';
import TPLinkSwitch16Icon_Rear from './components/icons/TPLinkSwitch16Icon_Rear';
import DrayTekSwitch48Icon_Rear from './components/icons/DrayTekSwitch48Icon_Rear';
import DrayTekSwitch24Icon_Rear from './components/icons/DrayTekSwitch24Icon_Rear';
import DrayTekSwitch16Icon_Rear from './components/icons/DrayTekSwitch16Icon_Rear';
import NetgearSwitch48Icon_Rear from './components/icons/NetgearSwitch48Icon_Rear';
import NetgearSwitch24Icon_Rear from './components/icons/NetgearSwitch24Icon_Rear';
import NetgearSwitch16Icon_Rear from './components/icons/NetgearSwitch16Icon_Rear';
import SonicWallSohoIcon_Rear from './components/icons/SonicWallSohoIcon_Rear'; 
import MikrotikCRS328Icon_Rear from './components/icons/MikrotikCRS328Icon_Rear'; 
// NEW REAR ICONS - END

export const BASE_U_HEIGHT = 44;
export const BASE_RACK_EAR_WIDTH = 30;

const UDM_PRO_FRONT_PORTS: Port[] = [
  // WAN Ports (Grouped first for logical clarity in definition)
  { id: 'wan-rj45', label: 'WAN GbE', type: 'RJ45', side: 'front' },
  { id: 'sfp-wan', label: 'WAN SFP+', type: 'SFP+', side: 'front' },
  // LAN Switch Ports
  ...Array.from({ length: 8 }, (_, i) => ({ id: `eth${i + 1}`, label: `Port ${i + 1}`, type: 'RJ45' as PortType, side: 'front' as Port['side'] })),
  // LAN SFP+ Port
  { id: 'sfp-lan', label: 'LAN SFP+', type: 'SFP+', side: 'front' },
  // Power Port
  { id: 'pwr1-udmpro', label: 'Power In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
];


const SWITCH_48P_PORTS: Port[] = [];
const SW48_PORTS_PER_BLOCK_ROW = 4; 
const SW48_NUM_PORT_BLOCKS = 6; 
for (let blockIdx = 0; blockIdx < SW48_NUM_PORT_BLOCKS; blockIdx++) {
  for (let rowIdx = 0; rowIdx < 2; rowIdx++) { 
    for (let portInBlockIdx = 0; portInBlockIdx < SW48_PORTS_PER_BLOCK_ROW; portInBlockIdx++) {
      let portNumberBase = (blockIdx * SW48_PORTS_PER_BLOCK_ROW) + portInBlockIdx + 1;
      if (rowIdx === 1) { portNumberBase += (SW48_NUM_PORT_BLOCKS * SW48_PORTS_PER_BLOCK_ROW); }
      SWITCH_48P_PORTS.push({ id: `eth${portNumberBase}`, label: `Port ${portNumberBase}`, type: 'RJ45', side: 'front' });
    }
  }
}
const sw48_sfpRows = 2; 
const sw48_sfpCols = 2; 
for (let rowIndex = 0; rowIndex < sw48_sfpRows; rowIndex++) {
  for (let colIndex = 0; colIndex < sw48_sfpCols; colIndex++) {
    const sfpNumber = rowIndex * sw48_sfpCols + colIndex + 1 + 48;
    SWITCH_48P_PORTS.push({ id: `sfp${sfpNumber}`, label: `SFP+ ${sfpNumber}`, type: 'SFP+', side: 'front' });
  }
}
SWITCH_48P_PORTS.push({ id: 'pwr1-sw48', label: 'Power In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType });


const SWITCH_24P_PORTS: Port[] = [];
const SW24_PORTS_PER_BLOCK_ROW = 4; 
const SW24_NUM_PORT_BLOCKS = 3;     
for (let blockIdx = 0; blockIdx < SW24_NUM_PORT_BLOCKS; blockIdx++) {
  for (let rowIdx = 0; rowIdx < 2; rowIdx++) { 
    for (let portInBlockIdx = 0; portInBlockIdx < SW24_PORTS_PER_BLOCK_ROW; portInBlockIdx++) {
      let portNumberBase = (blockIdx * SW24_PORTS_PER_BLOCK_ROW) + portInBlockIdx + 1;
      if (rowIdx === 1) { portNumberBase += (SW24_NUM_PORT_BLOCKS * SW24_PORTS_PER_BLOCK_ROW); }
      SWITCH_24P_PORTS.push({ id: `eth${portNumberBase}`, label: `Port ${portNumberBase}`, type: 'RJ45', side: 'front' });
    }
  }
}
SWITCH_24P_PORTS.push({ id: `sfp25`, label: `SFP+ 25`, type: 'SFP+', side: 'front' });
SWITCH_24P_PORTS.push({ id: `sfp26`, label: `SFP+ 26`, type: 'SFP+', side: 'front' });
SWITCH_24P_PORTS.push({ id: 'pwr1-sw24', label: 'Power In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType });


const SWITCH_16P_PORTS: Port[] = [];
const SW16_PORTS_PER_BLOCK_ROW = 4; 
const SW16_NUM_PORT_BLOCKS = 2;     
for (let blockIdx = 0; blockIdx < SW16_NUM_PORT_BLOCKS; blockIdx++) {
  for (let rowIdx = 0; rowIdx < 2; rowIdx++) { 
    for (let portInBlockIdx = 0; portInBlockIdx < SW16_PORTS_PER_BLOCK_ROW; portInBlockIdx++) {
      let portNumberBase = (blockIdx * SW16_PORTS_PER_BLOCK_ROW) + portInBlockIdx + 1;
      if (rowIdx === 1) { portNumberBase += (SW16_NUM_PORT_BLOCKS * SW16_PORTS_PER_BLOCK_ROW); }
      SWITCH_16P_PORTS.push({ id: `eth${portNumberBase}`, label: `Port ${portNumberBase}`, type: 'RJ45', side: 'front' });
    }
  }
}
SWITCH_16P_PORTS.push({ id: `sfp17`, label: `SFP+ 17`, type: 'SFP+', side: 'front' });
SWITCH_16P_PORTS.push({ id: `sfp18`, label: `SFP+ 18`, type: 'SFP+', side: 'front' });
SWITCH_16P_PORTS.push({ id: 'pwr1-sw16', label: 'Power In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType });


const generateSwitchPorts = (rj45Count: number, sfpCount: number, deviceIdPrefix: string): Port[] => {
  const ports: Port[] = [];
  for (let i = 0; i < rj45Count; i++) {
    ports.push({ id: `eth${i + 1}`, label: `Port ${i + 1}`, type: 'RJ45', side: 'front' });
  }
  for (let i = 0; i < sfpCount; i++) {
    ports.push({ id: `sfp${rj45Count + i + 1}`, label: `SFP+ ${rj45Count + i + 1}`, type: 'SFP+', side: 'front' });
  }
  ports.push({ id: `pwr1-${deviceIdPrefix}`, label: 'Power In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType });
  return ports;
};

const TPLINK_SWITCH_48_PORTS: Port[] = generateSwitchPorts(48, 4, 'tplink48');
const TPLINK_SWITCH_24_PORTS: Port[] = generateSwitchPorts(24, 2, 'tplink24');
const TPLINK_SWITCH_16_PORTS: Port[] = generateSwitchPorts(16, 2, 'tplink16');

const DRAYTEK_SWITCH_48_PORTS: Port[] = generateSwitchPorts(48, 4, 'draytek48');
const DRAYTEK_SWITCH_24_PORTS: Port[] = generateSwitchPorts(24, 2, 'draytek24');
const DRAYTEK_SWITCH_16_PORTS: Port[] = generateSwitchPorts(16, 2, 'draytek16');

const NETGEAR_SWITCH_48_PORTS: Port[] = generateSwitchPorts(48, 4, 'netgear48');
const NETGEAR_SWITCH_24_PORTS: Port[] = generateSwitchPorts(24, 2, 'netgear24');
const NETGEAR_SWITCH_16_PORTS: Port[] = generateSwitchPorts(16, 2, 'netgear16');

const MIKROTIK_CRS328_PORTS: Port[] = [
    ...Array.from({ length: 24 }, (_, i) => ({ id: `eth${i + 1}`, label: `Port ${i + 1}`, type: 'RJ45' as PortType, side: 'front' as Port['side'] })),
    ...Array.from({ length: 4 }, (_, i) => ({ id: `sfpPlus${25 + i}`, label: `SFP+ ${25 + i}`, type: 'SFP+' as PortType, side: 'front' as Port['side'] })),
    { id: 'console', label: 'Console', type: 'RJ45', side: 'front' },
    { id: 'pwr1-crs328', label: 'Power In 1', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
];


// --- Firewall Port Definitions ---
const SONICWALL_NSA2700_PORTS: Port[] = [
    { id: 'mgmt', label: 'MGMT', type: 'RJ45', side: 'front' },
    { id: 'console', label: 'CONSOLE', type: 'RJ45', side: 'front' },
    { id: 'usb1', label: 'USB 1', type: 'USB', side: 'front' },
    { id: 'usb2', label: 'USB 2', type: 'USB', side: 'front' },
    ...Array.from({ length: 16 }, (_, i) => ({ id: `X${i}`, label: `X${i}`, type: 'RJ45' as PortType, side: 'front' as Port['side'] })),
    ...Array.from({ length: 4 }, (_, i) => ({ id: `X${16 + i}`, label: `X${16 + i}`, type: 'SFP+' as PortType, side: 'front' as Port['side'] })),
    { id: 'pwr1-sonicwall', label: 'Power In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
];

const UNIFI_UXG_ENTERPRISE_PORTS: Port[] = [
    { id: 'wan-rj45-2.5g', label: 'WAN1 2.5G', type: 'RJ45', side: 'front' },
    { id: 'wan-sfp28-25g', label: 'WAN2 SFP28', type: 'SFP+', side: 'front' }, 
    { id: 'lan-rj45-2.5g', label: 'LAN1 2.5G', type: 'RJ45', side: 'front' },
    { id: 'lan-sfp-plus1-10g', label: 'LAN2 SFP+', type: 'SFP+', side: 'front' },
    { id: 'lan-sfp-plus2-10g', label: 'LAN3 SFP+', type: 'SFP+', side: 'front' },
    { id: 'lan-sfp28-25g', label: 'LAN4 SFP28', type: 'SFP+', side: 'front' }, 
    { id: 'pwr1-uxg', label: 'Power In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
];

const WATCHGUARD_M290_PORTS: Port[] = [
    { id: 'usb1', label: 'USB 1', type: 'USB', side: 'front' },
    { id: 'usb2', label: 'USB 2', type: 'USB', side: 'front' },
    { id: 'console', label: 'Console', type: 'RJ45', side: 'front' },
    ...Array.from({ length: 8 }, (_, i) => ({ id: `eth${i + 1}`, label: `Port ${i}`, type: 'RJ45' as PortType, side: 'front' as Port['side'] })), 
    { id: 'pwr1-watchguard', label: 'Power In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
];

const MERAKI_MX_PORTS: Port[] = [
    { id: 'wan1-rj45', label: 'WAN 1', type: 'RJ45', side: 'front' },
    { id: 'wan2-rj45', label: 'WAN 2', type: 'RJ45', side: 'front' },
    ...Array.from({ length: 8 }, (_, i) => ({ id: `lan${i + 1}-rj45`, label: `LAN ${i + 1}`, type: 'RJ45' as PortType, side: 'front' as Port['side'] })),
    { id: 'lan-sfp1', label: 'SFP LAN 1', type: 'SFP', side: 'front' },
    { id: 'lan-sfp2', label: 'SFP LAN 2', type: 'SFP', side: 'front' },
    { id: 'usb1', label: 'USB', type: 'USB', side: 'front' },
    { id: 'pwr1-meraki', label: 'Power In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
];

const SONICWALL_SOHO_PORTS: Port[] = [
    { id: 'wan-rj45-soho', label: 'WAN', type: 'RJ45', side: 'rear'},
    ...Array.from({length: 4}, (_, i) => ({ id: `lan${i+1}-rj45-soho`, label: `LAN ${i+1}`, type: 'RJ45' as PortType, side: 'rear' as Port['side']})),
    { id: 'pwr-soho', label: 'DC In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'DC Barrel Jack' as PowerSocketType },
];


const PATCH_PANEL_24P_PORTS: Port[] = [];
const PP24_PORTS_PER_BLOCK_ROW = 4; 
const PP24_NUM_PORT_BLOCKS = 6;     
for (let blockIdx = 0; blockIdx < PP24_NUM_PORT_BLOCKS; blockIdx++) {
    for (let portInBlockIdx = 0; portInBlockIdx < PP24_PORTS_PER_BLOCK_ROW; portInBlockIdx++) {
        const portNumber = (blockIdx * PP24_PORTS_PER_BLOCK_ROW) + portInBlockIdx + 1;
        PATCH_PANEL_24P_PORTS.push({ id: `port${portNumber}`, label: `Port ${portNumber}`, type: 'RJ45', side: 'front' });
    }
}

const ISP_ROUTER_PORTS: Port[] = [
    { id: 'sfp-wan', label: 'SFP WAN', type: 'SFP+', side: 'front' },
    ...Array.from({ length: 4 }, (_, i) => ({ id: `eth${i + 1}`, label: `LAN ${i + 1}`, type: 'RJ45' as PortType, side: 'front' as Port['side'] })),
    { id: 'sfp-access', label: 'SFP Access', type: 'SFP+', side: 'front' },
    { id: 'pwr1-isprouter', label: 'DC In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'DC Barrel Jack' as PowerSocketType },
];

const ISP_FIBRE_NTE_FSP150CP_STYLE_PORTS: Port[] = [
    { id: 'uplink-sfp', label: 'Access SFP (WAN)', type: 'SFP+', side: 'front' }, 
    { id: 'access-rj45', label: 'Access RJ45', type: 'RJ45', side: 'front' },
    { id: 'network-sfp1', label: 'Network SFP 1', type: 'SFP+', side: 'front' },
    { id: 'network-sfp2', label: 'Network SFP 2', type: 'SFP+', side: 'front' },
    { id: 'pwr1-adva', label: 'DC IN 1', type: 'PowerInlet', side: 'front', isPowerPort: true, powerSocketType: 'DC Barrel Jack' as PowerSocketType },
    { id: 'pwr2-adva', label: 'DC IN 2', type: 'PowerInlet', side: 'front', isPowerPort: true, powerSocketType: 'DC Barrel Jack' as PowerSocketType },
];

const SERVER_2U_PORTS: Port[] = [
    { id: 'front-usb1', label: 'USB (Front)', type: 'USB', side: 'front'},
    { id: 'rear-usb1', label: 'USB (Rear)', type: 'USB', side: 'rear'},
    { id: 'pwr1-srv2u', label: 'Power In 1', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
    { id: 'pwr2-srv2u', label: 'Power In 2', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
];

const SERVER_1U_PORTS: Port[] = [
    { id: 'front-usb1-1u', label: 'USB (Front)', type: 'USB', side: 'front'},
    { id: 'mgmt-srv1u', label: 'Management', type: 'RJ45', side: 'rear'},
    { id: 'eth1-srv1u', label: 'NIC 1', type: 'RJ45', side: 'rear'},
    { id: 'eth2-srv1u', label: 'NIC 2', type: 'RJ45', side: 'rear'},
    { id: 'pwr1-srv1u', label: 'Power In 1', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
    { id: 'pwr2-srv1u', label: 'Power In 2', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
];

const UPS_2U_PORTS: Port[] = [
    { id: 'pwr-in-ups2u', label: 'Power Input', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType },
];

const FREE_STANDING_UPS_PORTS: Port[] = [
    { id: 'usb-mgmt', label: 'USB Management', type: 'USB', side: 'front' },
    { id: 'rj45-mgmt', label: 'RJ45 Management', type: 'RJ45', side: 'front' },
];

const OPENREACH_ONT_PORTS: Port[] = [
  { id: 'optical-in', label: 'Optical In', type: 'Optical', side: 'bottom' }, 
  { id: 'lan1', label: 'LAN 1', type: 'RJ45', side: 'bottom' },
  { id: 'pwr-ont', label: 'DC In', type: 'PowerInlet', side: 'bottom', isPowerPort: true, powerSocketType: 'DC Barrel Jack' as PowerSocketType },
];

const KCOM_NTE_PORTS: Port[] = [
  { id: 'optical-in-kcom', label: 'Optical In', type: 'Optical', side: 'bottom' },
  { id: 'lan1-kcom', label: 'LAN 1', type: 'RJ45', side: 'bottom' },
  { id: 'pwr-kcom', label: 'DC In', type: 'PowerInlet', side: 'bottom', isPowerPort: true, powerSocketType: 'DC Barrel Jack' as PowerSocketType },
];

const OPENREACH_SOGEA_SOCKET_PORTS: Port[] = [
  { id: 'sogea-in', label: 'SOGEA In', type: 'RJ11', side: 'front' }, 
];

const TPLINK_W9970_PORTS: Port[] = [
    { id: 'RJ11-DSL', label: 'DSL', type: 'RJ11', side: 'rear' },
    ...Array.from({ length: 4 }, (_, i) => ({ id: `LAN${i + 1}`, label: `LAN ${i + 1}`, type: 'RJ45' as PortType, side: 'rear' as Port['side'] })),
    { id: 'USB1', label: 'USB', type: 'USB', side: 'rear' },
    { id: 'pwr-w9970', label: 'DC In', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'DC Barrel Jack' as PowerSocketType },
];

const FIBRE_SPOOL_TRAY_PORTS: Port[] = [
    { id: 'fs-opt-in', label: 'Fibre In', type: 'Optical', side: 'front' },
    { id: 'fs-opt-out', label: 'Fibre Out', type: 'Optical', side: 'front' },
];

const LEASED_LINE_TERMINATION_PORTS: Port[] = [
    { id: 'll-optical-out', label: 'LL Fibre Out', type: 'Optical', side: 'bottom' },
];

const BRUSH_PANEL_PORTS: Port[] = [
    { id: 'pass-through-left', label: 'Pass-Through Left', type: 'PassThrough', side: 'front' },
    { id: 'pass-through-center', label: 'Pass-Through Center', type: 'PassThrough', side: 'front' },
    { id: 'pass-through-right', label: 'Pass-Through Right', type: 'PassThrough', side: 'front' },
];

const CABLE_MANAGEMENT_1U_PORTS: Port[] = Array.from({ length: 5 }, (_, i) => ({
  id: `cm-slot${i + 1}`,
  label: `Slot ${i + 1}`,
  type: 'PassThrough' as PortType,
  side: 'front' as Port['side'],
}));

const CABLE_TIE_PORTS: Port[] = [
  { id: 'tie-point', label: 'Tie Point', type: 'PassThrough', side: 'front' },
];


const PDU_UK6_PORTS: Port[] = Array.from({ length: 6 }, (_, i) => ({
  id: `outlet${i + 1}`,
  label: `Outlet ${i + 1}`,
  type: 'PowerOutlet' as PortType,
  side: 'front', 
  isPowerPort: true,
  powerSocketType: 'UK Plug Type G' as PowerSocketType,
}));
PDU_UK6_PORTS.push({ id: 'pdu-inlet', label: 'PDU Input', type: 'PowerInlet', side: 'rear', isPowerPort: true, powerSocketType: 'IEC C14' as PowerSocketType});


export const INITIAL_HARDWARE_DEFINITIONS: HardwareItemDefinition[] = [
  {
    id: 'cabinet-template',
    name: 'Cabinet',
    type: 'cabinet',
    description: 'A representation of a network cabinet for floor plans.',
    frontSvg: CabinetTopDownIcon,
    paletteSvg: CabinetTopDownIcon,
    ports: [],
    // sizeU and other properties will be dynamic
  },
  {
    id: 'udm-pro', name: 'UDM Pro', type: 'gateway-router', sizeU: 1,
    description: 'All-in-one enterprise-grade gateway with 8-port switch, HDD bay, and 10G SFP+ WAN/LAN.',
    partNumber: 'UDM-PRO', price: 273.38, frontSvg: UdmProIcon, rearSvg: UdmProIcon_Rear, paletteSvg: UdmProIcon, ports: UDM_PRO_FRONT_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'sonicwall-nsa2700', name: 'SonicWall NSa 2700', type: 'gateway-router', sizeU: 1,
    description: 'SonicWall NSa 2700 Next-Generation Firewall with 16x2.5G RJ45 and 4x10G SFP+ ports.',
    partNumber: '02-SSC-2124', price: 2200, frontSvg: SonicWallNsa2700Icon, rearSvg: SonicWallNsa2700Icon_Rear, paletteSvg: SonicWallNsa2700Icon, ports: SONICWALL_NSA2700_PORTS, depth: 'full', 
  },
  {
    id: 'sonicwall-soho', name: 'SonicWall SOHO Firewall', type: 'router', 
    description: 'Compact SonicWall SOHO series firewall for small offices and home offices.',
    partNumber: 'SOHO 250', price: 350, frontSvg: SonicWallSohoIcon, rearSvg: SonicWallSohoIcon_Rear, paletteSvg: SonicWallSohoIcon, ports: SONICWALL_SOHO_PORTS, depth: undefined, 
  },
  {
    id: 'unifi-uxg-enterprise', name: 'UniFi Gateway Enterprise', type: 'gateway-router', sizeU: 1,
    description: 'Ubiquiti UniFi Next-generation Gateway Enterprise with high-speed WAN/LAN interfaces.',
    partNumber: 'UXG-Enterprise', price: 500, frontSvg: UnifiGatewayEnterpriseIcon, rearSvg: UnifiGatewayEnterpriseIcon_Rear, paletteSvg: UnifiGatewayEnterpriseIcon, ports: UNIFI_UXG_ENTERPRISE_PORTS, depth: 'full', 
  },
  {
    id: 'watchguard-m290', name: 'WatchGuard Firebox M290', type: 'gateway-router', sizeU: 1,
    description: 'WatchGuard Firebox M290 tabletop/rack-mountable firewall with 8xGbE ports.',
    partNumber: 'WGM29001', price: 1300, frontSvg: WatchguardFireboxM290Icon, rearSvg: WatchguardFireboxM290Icon_Rear, paletteSvg: WatchguardFireboxM290Icon, ports: WATCHGUARD_M290_PORTS, depth: 'full', 
  },
  {
    id: 'meraki-mx-series', name: 'Cisco Meraki MX Firewall', type: 'gateway-router', sizeU: 1,
    description: 'Cisco Meraki MX Series Security & SD-WAN Appliance (generic model).',
    partNumber: 'MX68CW-HW', price: 850, frontSvg: CiscoMerakiMxFirewallIcon, rearSvg: CiscoMerakiMxFirewallIcon_Rear, paletteSvg: CiscoMerakiMxFirewallIcon, ports: MERAKI_MX_PORTS, depth: 'full', 
  },
  {
    id: 'switch-48p', name: 'UniFi 48-Port Gigabit Switch', type: 'switch', sizeU: 1,
    description: 'UniFi High-performance 48-port managed Gigabit Ethernet switch. PoE optional.',
    partNumber: 'USW-Pro-48-PoE', price: 319.71, frontSvg: Switch48Icon, rearSvg: Switch48Icon_Rear, paletteSvg: Switch48Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 114.42, ports: SWITCH_48P_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'switch-24p', name: 'UniFi 24-Port Gigabit Switch', type: 'switch', sizeU: 1,
    description: 'UniFi 24-port managed Gigabit Ethernet switch with SFP+ uplinks. PoE optional.',
    partNumber: 'USW-24-PoE', price: 173.46, frontSvg: Switch24Icon, rearSvg: Switch24Icon_Rear, paletteSvg: Switch24Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 95.59, ports: SWITCH_24P_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'switch-16p-poe', name: 'UniFi 16-Port PoE Switch', type: 'switch', sizeU: 1,
    description: 'UniFi 16-port managed Gigabit PoE Ethernet switch with SFP+ uplinks.',
    partNumber: 'USW-16-PoE', price: 215.74, frontSvg: Switch16Icon, rearSvg: Switch16Icon_Rear, paletteSvg: Switch16Icon,
    canBePoE: true, isPoE: true, poePriceIncrement: 0, ports: SWITCH_16P_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'tplink-switch-48p', name: 'TP-Link 48-Port Switch', type: 'switch', sizeU: 1,
    description: 'TP-Link 48-port Gigabit managed switch with SFP+ uplinks. PoE optional.',
    partNumber: 'TL-SG3452P', price: 300, frontSvg: TPLinkSwitch48Icon, rearSvg: TPLinkSwitch48Icon_Rear, paletteSvg: TPLinkSwitch48Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 100, ports: TPLINK_SWITCH_48_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'tplink-switch-24p', name: 'TP-Link 24-Port Switch', type: 'switch', sizeU: 1,
    description: 'TP-Link 24-port Gigabit managed switch with SFP+ uplinks. PoE optional.',
    partNumber: 'TL-SG3428XMP', price: 200, frontSvg: TPLinkSwitch24Icon, rearSvg: TPLinkSwitch24Icon_Rear, paletteSvg: TPLinkSwitch24Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 80, ports: TPLINK_SWITCH_24_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'tplink-switch-16p', name: 'TP-Link 16-Port Switch', type: 'switch', sizeU: 1,
    description: 'TP-Link 16-port Gigabit managed switch with SFP+ uplinks. PoE optional.',
    partNumber: 'TL-SG2218P', price: 150, frontSvg: TPLinkSwitch16Icon, rearSvg: TPLinkSwitch16Icon_Rear, paletteSvg: TPLinkSwitch16Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 60, ports: TPLINK_SWITCH_16_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'draytek-switch-48p', name: 'DrayTek VigorSwitch 48P', type: 'switch', sizeU: 1,
    description: 'DrayTek VigorSwitch 48-port Gigabit managed switch with SFP+ uplinks. PoE optional.',
    partNumber: 'VIGOR-P2540X', price: 320, frontSvg: DrayTekSwitch48Icon, rearSvg: DrayTekSwitch48Icon_Rear, paletteSvg: DrayTekSwitch48Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 110, ports: DRAYTEK_SWITCH_48_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'draytek-switch-24p', name: 'DrayTek VigorSwitch 24P', type: 'switch', sizeU: 1,
    description: 'DrayTek VigorSwitch 24-port Gigabit managed switch with SFP+ uplinks. PoE optional.',
    partNumber: 'VIGOR-P2280X', price: 220, frontSvg: DrayTekSwitch24Icon, rearSvg: DrayTekSwitch24Icon_Rear, paletteSvg: DrayTekSwitch24Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 85, ports: DRAYTEK_SWITCH_24_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'draytek-switch-16p', name: 'DrayTek VigorSwitch 16P', type: 'switch', sizeU: 1,
    description: 'DrayTek VigorSwitch 16-port Gigabit managed switch with SFP+ uplinks. PoE optional.',
    partNumber: 'VIGOR-G2180X', price: 170, frontSvg: DrayTekSwitch16Icon, rearSvg: DrayTekSwitch16Icon_Rear, paletteSvg: DrayTekSwitch16Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 65, ports: DRAYTEK_SWITCH_16_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'netgear-switch-48p', name: 'Netgear 48-Port Switch', type: 'switch', sizeU: 1,
    description: 'Netgear 48-port Gigabit Smart Managed Pro Switch with SFP+ uplinks. PoE optional.',
    partNumber: 'GSM7248P', price: 310, frontSvg: NetgearSwitch48Icon, rearSvg: NetgearSwitch48Icon_Rear, paletteSvg: NetgearSwitch48Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 105, ports: NETGEAR_SWITCH_48_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'netgear-switch-24p', name: 'Netgear 24-Port Switch', type: 'switch', sizeU: 1,
    description: 'Netgear 24-port Gigabit Smart Managed Pro Switch with SFP+ uplinks. PoE optional.',
    partNumber: 'GS728TXP', price: 210, frontSvg: NetgearSwitch24Icon, rearSvg: NetgearSwitch24Icon_Rear, paletteSvg: NetgearSwitch24Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 80, ports: NETGEAR_SWITCH_24_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'netgear-switch-16p', name: 'Netgear 16-Port Switch', type: 'switch', sizeU: 1,
    description: 'Netgear 16-port Gigabit Smart Managed Pro Switch with SFP+ uplinks. PoE optional.',
    partNumber: 'GS716TP', price: 160, frontSvg: NetgearSwitch16Icon, rearSvg: NetgearSwitch16Icon_Rear, paletteSvg: NetgearSwitch16Icon,
    canBePoE: true, isPoE: false, poePriceIncrement: 60, ports: NETGEAR_SWITCH_16_PORTS, providesPoe: true, depth: 'full',
  },
  {
    id: 'mikrotik-crs328-24p-4srm', name: 'MikroTik CRS328-24P-4S+RM', type: 'switch', sizeU: 1,
    description: 'MikroTik Cloud Router Switch with 24 Gigabit PoE out ports and 4 SFP+ ports.',
    partNumber: 'CRS328-24P-4S+RM', price: 350, frontSvg: MikrotikCRS328Icon, rearSvg: MikrotikCRS328Icon_Rear, paletteSvg: MikrotikCRS328Icon,
    ports: MIKROTIK_CRS328_PORTS, canBePoE: true, isPoE: true, providesPoe: true, depth: 'full',
  },
  {
    id: 'patch-panel-24p', name: '24-Port Cat6 Patch Panel', type: 'patch-panel', sizeU: 1,
    description: 'Standard 19-inch 24-port Cat6 unshielded patch panel.',
    partNumber: 'PP-C6-24U', price: 45, frontSvg: PatchPanel24Icon, rearSvg: PatchPanel24Icon_Rear, paletteSvg: PatchPanel24Icon, ports: PATCH_PANEL_24P_PORTS, depth: 'shallow',
  },
  {
    id: 'server-1u', name: '1U Rackmount Server', type: 'server', sizeU: 1,
    description: 'Compact and efficient 1U server for high-density environments.',
    partNumber: 'SRV-R1-STD', price: 950, frontSvg: Server1UIcon, rearSvg: Server1UIcon_Rear, paletteSvg: Server1UIcon, ports: SERVER_1U_PORTS, depth: 'full',
  },
  {
    id: 'server-2u', name: '2U Rackmount Server', type: 'server', sizeU: 2,
    description: 'Versatile 2U server for general purpose applications. Includes USB ports.',
    partNumber: 'SRV-R2-STD', price: 1250, frontSvg: Server2UIcon, rearSvg: Server2UIcon_Rear, paletteSvg: Server2UIcon, ports: SERVER_2U_PORTS, depth: 'full',
  },
   {
    id: 'ups-2u', name: '2U Rackmount UPS', type: 'ups', sizeU: 2,
    description: '1500VA/900W Line-interactive UPS for network equipment.',
    partNumber: 'UPS-R2-1500', price: 700, frontSvg: Ups2UIcon, rearSvg: Ups2UIcon_Rear, paletteSvg: Ups2UIcon, ports: UPS_2U_PORTS, depth: 'full',
  },
  {
    id: 'pdu-1u-6uk', name: '1U PDU (6 UK Sockets)', type: 'pdu', sizeU: 1,
    description: 'Horizontal 1U PDU with 6 standard UK power sockets.',
    partNumber: 'PDU-H1-6UK', price: 75, frontSvg: PduUk6Socket1UIcon, rearSvg: PduUk6Socket1UIcon_Rear, paletteSvg: PduUk6Socket1UIcon, ports: PDU_UK6_PORTS, depth: 'rear-pdu',
  },
  {
    id: 'cable-mgmt-1u', name: '1U Cable Management Bar', type: 'cable-management', sizeU: 1,
    description: 'Horizontal cable manager with 5 passthrough slots.',
    partNumber: 'CM-H1-SLOTS', price: 20, frontSvg: CableManagement1UIcon, rearSvg: CableManagement1UIcon_Rear, paletteSvg: CableManagement1UIcon, ports: CABLE_MANAGEMENT_1U_PORTS, depth: 'shallow',
  },
  {
    id: 'brush-panel-1u', name: '1U Brush Panel', type: 'cable-management', sizeU: 1, 
    description: '1U Brush Panel for cable pass-through, improving airflow and aesthetics.',
    partNumber: 'BP-1U-BRUSH', price: 15, frontSvg: BrushPanel1UIcon, rearSvg: BrushPanel1UIcon_Rear, paletteSvg: BrushPanel1UIcon, ports: BRUSH_PANEL_PORTS, depth: 'shallow',
  },
  {
    id: 'blank-panel-1u', name: '1U Blank Panel', type: 'blank-panel', sizeU: 1,
    description: 'Fills unused rack space for improved airflow and aesthetics.',
    partNumber: 'BP-1U-STL', price: 16, frontSvg: BlankPanel1UIcon, rearSvg: BlankPanel1UIcon_Rear, paletteSvg: BlankPanel1UIcon, ports: [], depth: 'shallow',
  },
  {
    id: 'cable-tie', name: 'Cable Tie Point', type: 'cable-organizer', sizeU: undefined,
    description: 'Small, draggable anchor point for routing cables neatly within the rack.',
    partNumber: 'CT-ANCHOR', price: 1, 
    frontSvg: CableTieIcon, 
    paletteSvg: CableTieIcon, 
    rearSvg: undefined, 
    ports: CABLE_TIE_PORTS, 
    depth: undefined, 
  },
  {
    id: 'rack-shelf-1u', name: '1U Rack Shelf', type: 'rack-shelf', sizeU: 1,
    description: '1U utility rack shelf with two placement areas.',
    partNumber: 'SHELF-1U', price: 25, frontSvg: RackShelf1UIcon, rearSvg: RackShelf1UIcon_Rear, paletteSvg: RackShelf1UIcon, ports: [], depth: 'shallow',
  },
  {
    id: 'rack-shelf-2u', name: '2U Rack Shelf', type: 'rack-shelf', sizeU: 2,
    description: '2U utility rack shelf with two placement areas.',
    partNumber: 'SHELF-2U', price: 30, frontSvg: RackShelf2UIcon, rearSvg: RackShelf2UIcon_Rear, paletteSvg: RackShelf2UIcon, ports: [], depth: 'shallow',
  },
  {
    id: 'rack-shelf-3u', name: '3U Rack Shelf', type: 'rack-shelf', sizeU: 3,
    description: '3U utility rack shelf with two placement areas.',
    partNumber: 'SHELF-3U', price: 35, frontSvg: RackShelf3UIcon, rearSvg: RackShelf3UIcon_Rear, paletteSvg: RackShelf3UIcon, ports: [], depth: 'shallow',
  },
  {
    id: 'fibre-nte-1u', name: 'ISP Fibre NTE (FSP150CP Style)', type: 'isp-equipment', sizeU: 1,
    description: 'Advanced ISP Fibre Network Termination Equipment, similar to ADVA FSP150CP, with multiple SFP and RJ45 interfaces.',
    partNumber: 'FSP150CP', price: 0, frontSvg: FibreNte1UIcon, rearSvg: GenericDeviceIcon_Rear, paletteSvg: FibreNte1UIcon, ports: ISP_FIBRE_NTE_FSP150CP_STYLE_PORTS, depth: 'shallow',
  },
  {
    id: 'isp-router-1u', name: 'ISP Router (MikroTik Style)', type: 'isp-equipment', sizeU: 1,
    description: 'ISP-provided compact router, similar to MikroTik hEX S, with SFP WAN, 4x RJ45 LAN, and 1x SFP Access ports.',
    partNumber: 'ISP-ROUTER-HEXS-PLUS', price: 0, frontSvg: IspRouter1UIcon, rearSvg: IspRouter1UIcon_Rear, paletteSvg: IspRouter1UIcon, ports: ISP_ROUTER_PORTS, depth: 'shallow',
  },
  { 
    id: 'fibre-spool-tray-1u', name: '1U Fibre Spool Tray (In/Out)', type: 'isp-equipment', sizeU: 1,
    description: '1U rack-mountable tray for managing fibre optic connections. Features one input and one output optical port.',
    partNumber: 'FS-TRAY-1U-2OPT', price: 0, frontSvg: FibreSpoolTray1UIcon, rearSvg: BlankPanel1UIcon_Rear, paletteSvg: FibreSpoolTray1UIcon,
    ports: FIBRE_SPOOL_TRAY_PORTS, depth: 'shallow',
  },
  { 
    id: 'ups-floor-apc',
    name: 'Free-Standing UPS (APC Style)',
    type: 'ups-floor', 
    sizeU: undefined, 
    description: 'Tower-style UPS with APC branding, status screen, USB, and RJ45 management ports.',
    partNumber: 'APC-UPS-TOWER',
    price: 360,
    frontSvg: UpsFreeStandingApcIcon,
    rearSvg: undefined, 
    paletteSvg: UpsFreeStandingApcIcon,
    ports: FREE_STANDING_UPS_PORTS,
    depth: undefined, 
  },
  {
    id: 'openreach-ont',
    name: 'Openreach FTTP ONT',
    type: 'wan-termination', 
    sizeU: undefined,
    description: 'Openreach Optical Network Terminator for FTTP connections.',
    partNumber: 'OR-ONT-1P',
    price: 0, 
    frontSvg: OpenreachOntIcon,
    rearSvg: undefined,
    paletteSvg: OpenreachOntIcon,
    ports: OPENREACH_ONT_PORTS,
    depth: undefined,
  },
  {
    id: 'kcom-nte',
    name: 'KCOM FTTP NTE',
    type: 'wan-termination',
    sizeU: undefined,
    description: 'KCOM Fibre Network Termination Equipment for FTTP services.',
    partNumber: 'KCOM-NTE-FTTP',
    price: 0,
    frontSvg: KcomNteIcon,
    rearSvg: undefined,
    paletteSvg: KcomNteIcon,
    ports: KCOM_NTE_PORTS,
    depth: undefined,
  },
  {
    id: 'openreach-sogea-socket',
    name: 'Openreach SOGEA Socket',
    type: 'wan-termination', 
    sizeU: undefined,
    description: 'Openreach Master Socket 5C for SOGEA connections.',
    partNumber: 'OR-MS5C-SOGEA',
    price: 0,
    frontSvg: OpenreachSogeaSocketIcon,
    rearSvg: undefined,
    paletteSvg: OpenreachSogeaSocketIcon,
    ports: OPENREACH_SOGEA_SOCKET_PORTS,
    depth: undefined,
  },
  {
    id: 'tplink-td-w9970',
    name: 'TP-Link TD-W9970 Modem',
    type: 'isp-equipment', 
    sizeU: undefined,
    description: 'VDSL/ADSL Modem Router with Wireless N functionality.',
    partNumber: 'TD-W9970',
    price: 20,
    frontSvg: TPLinkW9970Icon,
    rearSvg: undefined, 
    paletteSvg: TPLinkW9970Icon,
    ports: TPLINK_W9970_PORTS,
    depth: undefined,
  },
  {
    id: 'leased-line-termination', name: 'Leased Line', type: 'wan-termination', sizeU: undefined,
    description: 'Represents a Leased Line termination. Place in WAN box and connect its fibre output to an internal Fibre Spool Tray.',
    partNumber: 'LL-TERM-FIBRE', price: 0, 
    frontSvg: LeasedLineTerminationNTEIcon, 
    paletteSvg: LeasedLineSourceIcon, 
    rearSvg: undefined,
    ports: LEASED_LINE_TERMINATION_PORTS,
    isConnectionSource: false, 
    depth: undefined,
  },
];

export const CABINET_SIZES: CabinetSizeU[] = [9, 12, 15, 18, 24, 32, 42];
export const DEFAULT_CABINET_SIZE: CabinetSizeU = 24; 
export const RACK_UNIT_HEIGHT_PX = 28; 
export const RACK_WIDTH_PX = 305; 

export const DRAG_ITEM_TYPE = 'HARDWARE_ITEM';

export const ACTIVE_DEVICE_TYPES = ['switch', 'gateway-router', 'server', 'router', 'wan-termination', 'isp-equipment'];
// Note: 'cable-management' type (like brush plates or CM bars with passthrough) are NOT considered "active" for uplink determination.