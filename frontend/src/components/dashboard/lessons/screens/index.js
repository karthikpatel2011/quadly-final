// Auto-generated from the *.screens.js files — one per lesson.
import automation_scripts from './automation-scripts.screens.js';
import burp_basics from './burp-basics.screens.js';
import cert_prep from './cert-prep.screens.js';
import cia_attacks from './cia-attacks.screens.js';
import cloud_basics from './cloud-basics.screens.js';
import cloud_logging from './cloud-logging.screens.js';
import crypto_basics from './crypto-basics.screens.js';
import detection_mitre from './detection-mitre.screens.js';
import dns_dhcp from './dns-dhcp.screens.js';
import exploitation_basics from './exploitation-basics.screens.js';
import how_internet from './how-internet.screens.js';
import how_websites_work from './how-websites-work.screens.js';
import iam_access from './iam-access.screens.js';
import incident_response from './incident-response.screens.js';
import ip_ports from './ip-ports.screens.js';
import linux_basics from './linux-basics.screens.js';
import linux_permissions from './linux-permissions.screens.js';
import logs_analysis from './logs-analysis.screens.js';
import misconfigs from './misconfigs.screens.js';
import nmap_scanning from './nmap-scanning.screens.js';
import passwords_auth from './passwords-auth.screens.js';
import phishing_social from './phishing-social.screens.js';
import priv_esc from './priv-esc.screens.js';
import recon_enumeration from './recon-enumeration.screens.js';
import report_cvss from './report-cvss.screens.js';
import siem_basics from './siem-basics.screens.js';
import skill_gap from './skill-gap.screens.js';
import sqli_xss_auth from './sqli-xss-auth.screens.js';
import tcp_udp from './tcp-udp.screens.js';
import windows_basics from './windows-basics.screens.js';
import wireshark_lab from './wireshark-lab.screens.js';

export const SCREENS = {
  'automation-scripts': automation_scripts,
  'burp-basics': burp_basics,
  'cert-prep': cert_prep,
  'cia-attacks': cia_attacks,
  'cloud-basics': cloud_basics,
  'cloud-logging': cloud_logging,
  'crypto-basics': crypto_basics,
  'detection-mitre': detection_mitre,
  'dns-dhcp': dns_dhcp,
  'exploitation-basics': exploitation_basics,
  'how-internet': how_internet,
  'how-websites-work': how_websites_work,
  'iam-access': iam_access,
  'incident-response': incident_response,
  'ip-ports': ip_ports,
  'linux-basics': linux_basics,
  'linux-permissions': linux_permissions,
  'logs-analysis': logs_analysis,
  'misconfigs': misconfigs,
  'nmap-scanning': nmap_scanning,
  'passwords-auth': passwords_auth,
  'phishing-social': phishing_social,
  'priv-esc': priv_esc,
  'recon-enumeration': recon_enumeration,
  'report-cvss': report_cvss,
  'siem-basics': siem_basics,
  'skill-gap': skill_gap,
  'sqli-xss-auth': sqli_xss_auth,
  'tcp-udp': tcp_udp,
  'windows-basics': windows_basics,
  'wireshark-lab': wireshark_lab,
};

export function hasScreens(id) {
  return Boolean(SCREENS[id]);
}
