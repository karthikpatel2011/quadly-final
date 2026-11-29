// Screen scripts per lesson — the micro-screen layer above the old lesson data.
import ipPorts from './ip-ports.screens.js';
import dnsDhcp from './dns-dhcp.screens.js';

export const SCREENS = {
  'ip-ports': ipPorts,
  'dns-dhcp': dnsDhcp,
};

export function hasScreens(id) {
  return Boolean(SCREENS[id]);
}
