// Auto-generated from data/ — one lazy loader per lesson file.
const REGISTRY = {
  'automation-scripts': () => import('./data/automation-scripts.js'),
  'burp-basics': () => import('./data/burp-basics.js'),
  'cert-prep': () => import('./data/cert-prep.js'),
  'cia-attacks': () => import('./data/cia-attacks.js'),
  'cloud-basics': () => import('./data/cloud-basics.js'),
  'cloud-logging': () => import('./data/cloud-logging.js'),
  'crypto-basics': () => import('./data/crypto-basics.js'),
  'detection-mitre': () => import('./data/detection-mitre.js'),
  'dns-dhcp': () => import('./data/dns-dhcp.js'),
  'exploitation-basics': () => import('./data/exploitation-basics.js'),
  'how-internet': () => import('./data/how-internet.js'),
  'how-websites-work': () => import('./data/how-websites-work.js'),
  'iam-access': () => import('./data/iam-access.js'),
  'incident-response': () => import('./data/incident-response.js'),
  'ip-ports': () => import('./data/ip-ports.js'),
  'linux-basics': () => import('./data/linux-basics.js'),
  'linux-permissions': () => import('./data/linux-permissions.js'),
  'logs-analysis': () => import('./data/logs-analysis.js'),
  'misconfigs': () => import('./data/misconfigs.js'),
  'nmap-scanning': () => import('./data/nmap-scanning.js'),
  'passwords-auth': () => import('./data/passwords-auth.js'),
  'phishing-social': () => import('./data/phishing-social.js'),
  'priv-esc': () => import('./data/priv-esc.js'),
  'recon-enumeration': () => import('./data/recon-enumeration.js'),
  'report-cvss': () => import('./data/report-cvss.js'),
  'siem-basics': () => import('./data/siem-basics.js'),
  'skill-gap': () => import('./data/skill-gap.js'),
  'sqli-xss-auth': () => import('./data/sqli-xss-auth.js'),
  'tcp-udp': () => import('./data/tcp-udp.js'),
  'windows-basics': () => import('./data/windows-basics.js'),
  'wireshark-lab': () => import('./data/wireshark-lab.js'),
};

export default REGISTRY;

export function hasLesson(id) {
  return Boolean(REGISTRY[id]);
}
