import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import path from 'node:path';

/* The practice benches — Labs, SOC Shift, Incident of the Week, Command
   Trainer. Stores live in backend/data (file-backed like everything else);
   catalogs are seeded once on first read. Every user score is computed on
   the server; the client only ever renders what these helpers return. */

const DATA = path.resolve(import.meta.dirname, '../../data/');

export function readStore(name, seed) {
  const file = path.join(DATA, name);
  if (!existsSync(file)) {
    try {
      mkdirSync(DATA, { recursive: true });
      writeFileSync(file, JSON.stringify(seed, null, 2));
    } catch { /* read-only fs — memory only */ }
    return seed;
  }
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return seed;
  }
}

export function writeStore(name, doc) {
  try {
    mkdirSync(DATA, { recursive: true });
    const tmp = path.join(DATA, name + '.tmp');
    writeFileSync(tmp, JSON.stringify(doc, null, 2));
    renameSync(tmp, path.join(DATA, name));
  } catch { /* best-effort persist */ }
}

/* ---------------- Labs catalog (Phase 1: simulated) ---------------- */

export const LABS = [
  {
    id: 'lab-fee-mail',
    title: 'The fee-payment mail',
    type: 'email',
    difficulty: 'easy',
    skill: 'phishing',
    stepTag: 'phishing-social',
    config: {
      brief: 'This landed in the college mailbox this morning. Read it like an analyst.',
      email: {
        from: 'accounts@college-fees-pay.com',
        fromName: 'College Accounts',
        subject: 'URGENT: Semester fee payment — last warning',
        body: 'Dear Student, your semester fee is PENDING. Pay within 6 hours through the secure portal below or your exam hall ticket will be BLOCKED. Pay now: http://college-fees-pay.com/pay?id=STU2026',
        headers: {
          'Return-Path': 'bounce@mailer.masssend.net',
          'Reply-To': 'payments.helpdesk@gmail.com',
          'Received': 'from unknown (45.33.12.8) by mx.college.edu',
        },
      },
      questions: [
        { q: 'Is this mail legitimate?', options: ['Yes', 'No — it is phishing', 'Cannot tell'], answer: 1, why: 'Urgency + a lookalike domain + a Reply-To on a free mail service: the classic three.' },
        { q: 'Which single detail gives it away first?', options: ['The greeting', 'The lookalike domain and free-mail Reply-To', 'The signature'], answer: 1, why: 'Real college mail never comes from college-fees-pay.com or replies to a Gmail address.' },
        { q: 'What is the safest action?', options: ['Click to verify', 'Reply asking if real', 'Report it and pay only via the official portal'], answer: 2, why: 'Never use the link — go to the official site yourself or call the office.' },
      ],
    },
  },
  {
    id: 'lab-upi-refund',
    title: 'The UPI refund that wasn\'t',
    type: 'email',
    difficulty: 'easy',
    skill: 'phishing',
    config: {
      brief: 'A text-to-email push about a UPI "refund". Same lens: who sent it, what does it want.',
      email: {
        from: 'refunds@upi-india-alerts.net',
        fromName: 'UPI Refund Desk',
        subject: '₹2,400 failed transaction refund — verify to receive',
        body: 'Your refund of ₹2,400 is READY. Verify your UPI PIN once to receive it instantly. Verify: http://upi-refund-verify.top',
        headers: { 'Received': 'from 91.203.x.x', 'SPF': 'fail' },
      },
      questions: [
        { q: 'Real UPI refunds need your PIN?', options: ['Yes, always', 'No — a PIN is only for PAYING', 'Only on weekends'], answer: 1, why: 'Money coming IN never needs your PIN. Anyone asking wants to PAY from your account.' },
        { q: 'The strongest tell here?', options: ['The amount', 'The SPF fail + unknown sender + PIN ask', 'The emoji'], answer: 1, why: 'SPF fail means the sender is forged; no refund ever needs a PIN entry.' },
        { q: 'What do you tell the user who got it?', options: ['Delete and report; money never needs a PIN to arrive', 'Click and check', 'Forward to friends'], answer: 0, why: 'Report, delete, and say the sentence out loud — it protects everyone around them.' },
      ],
    },
  },
  {
    id: 'lab-ceo-giftcards',
    title: 'The director\'s "urgent favour"',
    type: 'email',
    difficulty: 'medium',
    skill: 'phishing',
    config: {
      brief: 'Business email compromise. The name is right — everything else is off.',
      email: {
        from: 'r.mehta@colIege.edu',
        fromName: 'R. Mehta (Director)',
        subject: 'Quick favour — are you at your desk?',
        body: 'I am in a meeting, can\'t talk. Buy 5 × ₹5,000 gift cards for client gifts and mail me the codes TODAY. I will reimburse tomorrow. Keep this between us — it\'s a surprise.',
        headers: { 'Reply-To': 'rmehta.finance@gmail.com', 'Sent from iPhone': 'yes' },
      },
      questions: [
        { q: 'Why does this work on smart people?', options: ['Authority + secrecy + urgency', 'The grammar is bad', 'It has an attachment'], answer: 0, why: 'BEC plays on rank, discretion and a deadline — not on bad spelling.' },
        { q: 'The technical tell?', options: ['Capital I in the display name is a capital l in the real address', 'The time sent', 'The font'], answer: 0, why: 'colIege.edu with a capital I — the display name hides a lookalike domain.' },
        { q: 'Correct response?', options: ['Buy the cards fast', 'Verify in person/on the known number first', 'Reply asking for details'], answer: 1, why: 'Out-of-band verification kills BEC. A real director will not mind a 30-second call.' },
      ],
    },
  },
  {
    id: 'lab-bruteforce-3am',
    title: 'Three in the morning',
    type: 'logs',
    difficulty: 'easy',
    skill: 'logs',
    stepTag: 'logs-analysis',
    config: {
      brief: '/var/log/auth.log from a lab server. One night of lines. Find the stranger.',
      logs: [
        'Jan 12 21:02:14 lab sshd[881]: Accepted password for arjun from 192.168.1.7 port 40022',
        'Jan 13 03:41:22 lab sshd[903]: Failed password for root from 45.33.12.8 port 51022',
        'Jan 13 03:41:25 lab sshd[905]: Failed password for root from 45.33.12.8 port 51044',
        'Jan 13 03:41:29 lab sshd[907]: Failed password for root from 45.33.12.8 port 51060',
        'Jan 13 03:41:33 lab sshd[909]: Failed password for admin from 45.33.12.8 port 51080',
        'Jan 13 03:42:01 lab sshd[911]: Accepted password for arjun from 45.33.12.8 port 51100',
        'Jan 13 03:44:10 lab sudo: arjun : TTY=pts/1 ; COMMAND=/bin/cat /etc/shadow',
      ],
      questions: [
        { q: 'Which IP is attacking?', options: ['192.168.1.7', '45.33.12.8', '127.0.0.1'], answer: 1, why: 'Repeated rapid failures for many usernames from one external IP — textbook brute force.' },
        { q: 'What finally succeeded?', options: ['Nothing', 'A password guess for arjun', 'A port scan'], answer: 1, why: 'The pattern flips from Failed to Accepted for arjun from the attacker IP — the door opened.' },
        { q: 'The last sudo line means…', options: ['Routine admin work', 'The attacker is reading password hashes', 'A backup ran'], answer: 1, why: 'arjun\'s account from the attacker IP just read /etc/shadow — the hash file. This is now an incident.' },
      ],
    },
  },
  {
    id: 'lab-portscan',
    title: 'A knock on every door',
    type: 'logs',
    difficulty: 'easy',
    skill: 'logs',
    stepTag: 'nmap-scanning',
    config: {
      brief: 'Firewall logs from the lab network. Someone is mapping the hallway.',
      logs: [
        'Jan 14 10:00:01 fw: DROP tcp 10.0.0.55:52100 -> 10.0.0.10:21',
        'Jan 14 10:00:01 fw: DROP tcp 10.0.0.55:52101 -> 10.0.0.10:22',
        'Jan 14 10:00:02 fw: DROP tcp 10.0.0.55:52102 -> 10.0.0.10:23',
        'Jan 14 10:00:02 fw: DROP tcp 10.0.0.55:52103 -> 10.0.0.10:80',
        'Jan 14 10:00:03 fw: ALLOW tcp 10.0.0.55:52104 -> 10.0.0.10:443',
        'Jan 14 10:00:03 fw: DROP tcp 10.0.0.55:52105 -> 10.0.0.10:3389',
      ],
      questions: [
        { q: 'What is 10.0.0.55 doing?', options: ['A port scan — sequential doors in one second', 'Normal browsing', 'A backup'], answer: 0, why: 'Many distinct destination ports in rapid sequence from one source is a scan signature.' },
        { q: 'Which door actually opened?', options: ['21', '443', '3389'], answer: 1, why: 'One ALLOW among the DROPs — the scanner found 443 reachable and will come back for it.' },
        { q: 'First move for the defender?', options: ['Ignore — it was dropped', 'Investigate 10.0.0.55 and check what 443 exposes', 'Open more ports'], answer: 1, why: 'The scan was recon; the ALLOW means something answered. Look before it returns.' },
      ],
    },
  },
  {
    id: 'lab-quiet-exfil',
    title: 'The quiet exit',
    type: 'logs',
    difficulty: 'hard',
    skill: 'logs',
    config: {
      brief: 'Proxy logs, one week apart. Nothing screams — that is the point.',
      logs: [
        'Feb 03 02:15:00 proxy: ALLOW 10.0.0.71 -> 203.0.113.9:443 bytes=2100000 (backup window)',
        'Feb 10 02:15:00 proxy: ALLOW 10.0.0.71 -> 203.0.113.9:443 bytes=2100000 (backup window)',
        'Feb 17 02:15:00 proxy: ALLOW 10.0.0.71 -> 198.51.100.77:443 bytes=1900000000 (backup window)',
        'Feb 17 02:16:40 proxy: ALLOW 10.0.0.71 -> 203.0.113.9:443 bytes=2100000 (backup window)',
      ],
      questions: [
        { q: 'Which line does not belong?', options: ['The 1.9 GB one to a NEW destination', 'The 2.1 MB backups', 'All are normal'], answer: 0, why: 'Same claimed "backup window", a thousand times the size, to an IP never seen before.' },
        { q: 'What is the likely story?', options: ['A big backup', 'Data being exfiltrated disguised as backup traffic', 'A software update'], answer: 1, why: 'Volume + new destination + trusted time window = exfil wearing a backup badge.' },
        { q: 'What makes this hard to catch?', options: ['It is encrypted', 'It borrows a normal pattern and a quiet hour', 'It is too small'], answer: 1, why: 'Attackers hide inside routines. Baselines are what make the abnormal visible.' },
      ],
    },
  },
  {
    id: 'lab-open-bucket',
    title: 'The wide-open bucket',
    type: 'config',
    difficulty: 'medium',
    skill: 'cloud',
    stepTag: 'misconfigs',
    config: {
      brief: 'A storage bucket config from a startup\'s cloud account. Audit it.',
      config: [
        'Bucket: student-records-prod',
        'Access: public-read',
        'Encryption: none',
        'Versioning: disabled',
        'Logging: disabled',
        'Members: everyone@company (Admin)',
      ],
      questions: [
        { q: 'The most urgent fix?', options: ['Turn off public access — student records are exposed', 'Add a description', 'Rename the bucket'], answer: 0, why: 'Public read on student records is an active leak — fix exposure before anything else.' },
        { q: 'Why does versioning matter here?', options: ['Faster downloads', 'Recovery when data is deleted or overwritten', 'It looks professional'], answer: 1, why: 'Without versions, a delete (accident or ransomware) is unrecoverable.' },
        { q: 'Everyone-as-Admin breaks which principle?', options: ['Least privilege', 'Backups', 'Naming'], answer: 0, why: 'Admin-for-everyone means one phished account owns the whole estate.' },
      ],
    },
  },
  {
    id: 'lab-iam-sprawl',
    title: 'Everyone is admin',
    type: 'config',
    difficulty: 'hard',
    skill: 'cloud',
    config: {
      brief: 'IAM snapshot from a 40-person company. Two accounts are already phished. Trace the blast radius.',
      config: [
        'alice — Admin',
        'billing-bot — Admin (access key in public repo)',
        'intern-rahul — Admin (MFA: no)',
        'deploy-runner — Read/Write to all buckets',
        'bob — Read only',
      ],
      questions: [
        { q: 'The attacker\'s fastest path in?', options: ['The billing-bot key — public and admin', 'Guessing bob\'s password', 'Physical access'], answer: 0, why: 'A leaked admin key is a working master key — no password guessing needed.' },
        { q: 'Which account multiplies the damage after phishing?', options: ['intern-rahul — Admin without MFA', 'bob — read only', 'None'], answer: 0, why: 'A phished password alone is enough when MFA is off — and this one is Admin.' },
        { q: 'The first policy change to make?', options: ['Everyone to least privilege + MFA + rotate the leaked key', 'More admins for speed', 'Nothing — it works'], answer: 0, why: 'Strip admin, force MFA, rotate the leaked key — in that order, today.' },
      ],
    },
  },
  {
    id: 'lab-ssh-container',
    title: 'Break into the practice box (container)',
    type: 'container',
    difficulty: 'hard',
    skill: 'web',
    config: {
      brief: 'A live SSH box, just for you. Find the flag inside. 30 minutes, then the box self-destructs.',
      image: 'quadly/sshlab:latest',
      cmd: '',
    },
  },
  {
    id: 'lab-interview-offer',
    title: 'The interview offer',
    type: 'email',
    difficulty: 'medium',
    skill: 'phishing',
    stepTag: 'phishing-social',
    config: {
      brief: 'Final-year student. Dream company. One attachment. Always read the headers.',
      email: {
        from: 'hr@careers-bigtech-board.com',
        fromName: 'BigTech Careers',
        subject: 'Interview shortlist — confirm by tonight',
        body: 'Congratulations! You are shortlisted. Complete the pre-interview form (attach ID + marksheet) by tonight: portal link inside attachment "Shortlist_2026.html".',
        headers: { 'Reply-To': 'shortlist.help@proton.me', 'X-Mailer': 'phpmailer 5.1' },
      },
      questions: [
        { q: 'What does the attachment most likely carry?', options: ['A real form', 'A phishing page that harvests data (or worse)', 'The interview questions'], answer: 1, why: 'HTML "forms" that ask for ID documents are credential/data harvesters.' },
        { q: 'The deadline pressure exists to…', options: ['Be efficient', 'Stop you from verifying', 'Sound professional'], answer: 1, why: 'Real recruiters give days, not hours. Deadlines outrun doubt.' },
        { q: 'Verify the offer how?', options: ['On the company\'s real careers page', 'By replying to the mail', 'By opening the attachment'], answer: 0, why: 'Type the company\'s address yourself — never the one in the mail.' },
      ],
    },
  },
];

/* ---------------- TryHackMe track (rooms THEY host; we order + track) ---------------- */

export const THM_TRACK = [
  { key: 'thm-intro', n: 1, title: 'Intro to Cyber Security', url: 'https://tryhackme.com/room/introtocyber', topic: 'fundamentals', difficulty: 'easy', stepTag: null },
  { key: 'thm-openvpn', n: 2, title: 'OpenVPN', url: 'https://tryhackme.com/room/openvpn', topic: 'access', difficulty: 'easy', stepTag: null },
  { key: 'thm-networking', n: 3, title: 'What is Networking?', url: 'https://tryhackme.com/room/whatisnetworking', topic: 'networking', difficulty: 'easy', stepTag: 'how-internet' },
  { key: 'thm-tcpip', n: 4, title: 'TCP/IP Basics', url: 'https://tryhackme.com/room/tcpipbasics', topic: 'networking', difficulty: 'easy', stepTag: 'tcp-udp' },
  { key: 'thm-linux1', n: 5, title: 'Linux Fundamentals Part 1', url: 'https://tryhackme.com/room/linuxfundamentalspart1', topic: 'linux', difficulty: 'easy', stepTag: 'linux-basics' },
  { key: 'thm-linux2', n: 6, title: 'Linux Fundamentals Part 2', url: 'https://tryhackme.com/room/linuxfundamentalspart2', topic: 'linux', difficulty: 'easy', stepTag: 'linux-basics' },
  { key: 'thm-linux3', n: 7, title: 'Linux Fundamentals Part 3', url: 'https://tryhackme.com/room/linuxfundamentalspart3', topic: 'linux', difficulty: 'medium', stepTag: 'linux-permissions' },
  { key: 'thm-win1', n: 8, title: 'Windows Fundamentals 1', url: 'https://tryhackme.com/room/windowsfundamentals1x3', topic: 'windows', difficulty: 'easy', stepTag: 'windows-basics' },
  { key: 'thm-wireshark', n: 9, title: 'Wireshark: The Basics', url: 'https://tryhackme.com/room/wiresharkthebasics', topic: 'networking', difficulty: 'medium', stepTag: 'wireshark-lab' },
  { key: 'thm-nmap', n: 10, title: 'Nmap', url: 'https://tryhackme.com/room/nmap0101', topic: 'scanning', difficulty: 'medium', stepTag: 'nmap-scanning' },
  { key: 'thm-burp', n: 11, title: 'Burp Suite: The Basics', url: 'https://tryhackme.com/room/burpsuite', topic: 'web', difficulty: 'medium', stepTag: 'burp-basics' },
  { key: 'thm-metasploit', n: 12, title: 'Metasploit: Introduction', url: 'https://tryhackme.com/room/metasploitintro', topic: 'exploitation', difficulty: 'medium', stepTag: 'exploitation-basics' },
  { key: 'thm-cdframes', n: 13, title: 'Cyber Defense Frameworks', url: 'https://tryhackme.com/room/cyberdefenseframeworks', topic: 'defense', difficulty: 'medium', stepTag: 'siem-basics' },
  { key: 'thm-hydra', n: 14, title: 'Hydra', url: 'https://tryhackme.com/room/hydra', topic: 'attacks', difficulty: 'medium', stepTag: null },
];

/* ---------------- SOC Shift: the alert pool ---------------- */

export const ALERT_POOL = [
  { id: 'al-brute', difficulty: 1, title: 'SSH failures from one IP', evidence: { logs: ['03:41:22 Failed password root 45.33.12.8', '03:41:25 Failed password root 45.33.12.8', '03:41:29 Failed password admin 45.33.12.8', '03:42:01 Accepted password arjun 45.33.12.8'] }, action: {"kind": "type", "prompt": "Type the attacker IP you found in the log:", "accept": ["45.33.12.8"]}, verdict: 'tp', severity: 'high', explanation: 'Brute force that succeeded — a real break-in, not noise. Contain and rotate.' },
  { id: 'al-backup', difficulty: 1, title: '1.2 GB upload at 02:00', evidence: { logs: ['02:00:01 proxy: ALLOW 10.0.0.71 -> backup.internal:443 bytes=1.2GB', 'Runs every night. Same size. Same target.'] }, verdict: 'fp', severity: 'low', explanation: 'Matches the documented nightly backup job — same time, size, and destination for months.' },
  { id: 'al-scan', difficulty: 1, title: 'Sequential ports knocked', evidence: { logs: ['10:00:01 DROP 10.0.0.55 -> :21', '10:00:01 DROP -> :22', '10:00:02 DROP -> :23', '10:00:02 DROP -> :80'] }, action: {"kind": "type", "prompt": "One door answered. Type its port number:", "accept": ["443"]}, verdict: 'tp', severity: 'medium', explanation: 'A scan is recon — someone is mapping doors. Not an emergency, but investigate the source.' },
  { id: 'al-patchscan', difficulty: 1, title: 'Vulnerability scanner on the subnet', evidence: { logs: ['scanner-01 (10.0.0.9) scanned 40 hosts — signed by vuln-scan@company', 'Runs every Tuesday per change ticket CHG-2211'] }, verdict: 'fp', severity: 'low', explanation: 'The company\'s own Tuesday scanner, signed and ticketed. Close with the ticket number.' },
  { id: 'al-beacon', difficulty: 2, title: 'Same beacon every 60 seconds', evidence: { logs: ['13:00:00 OUT 10.0.0.42 -> 198.51.100.7:443 (412 bytes)', '13:01:00 OUT 10.0.0.42 -> 198.51.100.7:443 (409 bytes)', '13:02:00 OUT 10.0.0.42 -> 198.51.100.7:443 (411 bytes)', '…47 times in 47 minutes, never varies'] }, action: {"kind": "type", "prompt": "Type the destination IP every beacon calls:", "accept": ["198.51.100.7"]}, verdict: 'tp', severity: 'high', explanation: 'Machine-regular, tiny, constant-size callbacks to one host — command-and-control beacons don\'t get more textbook.' },
  { id: 'al-impossible', difficulty: 2, title: 'Login from two countries in one hour', evidence: { logs: ['09:02 LOGIN arjun — Mumbai (correct MFA)', '09:58 LOGIN arjun — Lagos (correct password, no MFA — new device)'] }, action: {"kind": "type", "prompt": "Type the city of the fake login:", "accept": ["lagos"]}, verdict: 'tp', severity: 'critical', explanation: 'Impossible travel: nobody flies Mumbai→Lagos in 56 minutes. The second login is the attacker.' },
  { id: 'al-devdebug', difficulty: 2, title: 'Developer pulling prod data', evidence: { logs: ['14:10 SELECT * FROM users (500 rows) — user: dev.priya', 'Ticket DEV-889: "reproducing the signup bug"'] }, verdict: 'fp', severity: 'low', explanation: 'Ticketed debugging from a known developer — though 500 user rows deserves a privacy note in the ticket.' },
  { id: 'al-phishhit', difficulty: 2, title: 'User reported mail — 12 clicks inside', evidence: { email: { from: 'hr@careers-bigtech-board.com', subject: 'Shortlist — confirm by tonight', clicks: '12 users opened the attachment in 40 minutes' } }, verdict: 'tp', severity: 'critical', explanation: 'Twelve opens on a credential harvester — pull the attachment, force resets, and sweep the inboxes.' },
  { id: 'al-marketing', difficulty: 2, title: 'Mass mail from the marketeer', evidence: { email: { from: 'news@company.com (marketing platform)', recipients: '8,000 subscribers', auth: 'SPF pass, DKIM pass' } }, verdict: 'fp', severity: 'low', explanation: 'The marketing platform doing its job — authenticated, expected volume. Rate-limit note, nothing more.' },
  { id: 'al-exfil', difficulty: 3, title: 'Backup-sized upload, new destination', evidence: { logs: ['02:15 OUT 10.0.0.71 -> 198.51.100.77:443 bytes=1.9GB — labelled "backup window"', 'Previous backups: 2.1MB to backup.internal'] }, action: {"kind": "type", "prompt": "Type the destination IP of the suspicious upload:", "accept": ["198.51.100.77"]}, verdict: 'tp', severity: 'critical', explanation: 'A trusted time slot, a thousand-fold volume jump, and a brand-new destination — exfil wearing a backup badge.' },
  { id: 'al-newadmin', difficulty: 3, title: 'New admin created at 03:12', evidence: { logs: ['03:12 CREATE USER temp.admin01 — role: Admin — by: deploy-runner', 'No change ticket matches. deploy-runner\'s key leaked last sprint.'] }, action: {"kind": "type", "prompt": "Which account created the backdoor admin? Type the username:", "accept": ["deploy-runner"]}, verdict: 'tp', severity: 'critical', explanation: 'Persistence through a leaked automation key — a backdoor admin with no ticket. Disable and rotate everything it touched.' },
  { id: 'al-pentest', difficulty: 3, title: 'Exploit attempts from a consultancy', evidence: { logs: ['SQLi patterns from 203.0.113.50 — signed pentest payload', 'Pentest window: this week, vendor: SecTest (email on file)'] }, verdict: 'fp', severity: 'low', explanation: 'The contracted pentest, inside its window, from the vendor\'s known range. Note it, don\'t block it.' },
  { id: 'al-dnsfan', difficulty: 3, title: 'One machine, 3,000 DNS names', evidence: { logs: ['10.0.0.42 queried 3,000 unique domains in 10 minutes — mostly random strings'] }, verdict: 'tp', severity: 'high', explanation: 'Random-string domain fan-out is DNS tunnelling or malware lookup — isolate the host and capture what it\'s sending.' },
  { id: 'al-usbdrop', difficulty: 3, title: 'USB mass storage on a prod server', evidence: { logs: ['usb-storage: device attached on prod-db-01 — user: nobody (console session)', 'Prod servers are headless; nobody should be at the console'] }, verdict: 'tp', severity: 'high', explanation: 'Physical access to a headless prod box is a policy break on its own — whatever was copied, find out now.' },
  { id: 'al-afterhours', difficulty: 2, title: 'File server access at 02:30 Sunday', evidence: { logs: ['02:30 READ finance/2026-projections.xlsx — user: m.kapoor (VPN, correct MFA)', 'm.kapoor owns the file; her shift pattern is days'] }, verdict: 'tp', severity: 'medium', explanation: 'Right person, right MFA, wrong hour and wrong file class — a quiet verify call decides whether this is her or her session.' },
  { id: 'al-certwarn', difficulty: 3, title: 'Certificate expires in 4 hours', evidence: { logs: ['cert-monitor: api.company.com TLS cert expires in 4h — auto-renew FAILED twice'] }, verdict: 'tp', severity: 'medium', explanation: 'Not an attack — an outage in four hours. Severity medium because the business stops when the cert does. Renew now.' },
  { id: 'al-hashmismatch', difficulty: 3, title: 'Downloaded update hash mismatch', evidence: { logs: ['software-update: vendor-installer.exe expected sha256 abc123… got def456…', 'Downloaded from the vendor\'s official CDN 12 minutes ago'] }, verdict: 'tp', severity: 'high', explanation: 'Either a compromised update or a CDN poisoning — both mean a malicious installer. Quarantine the download, don\'t run it.' },
  { id: 'al-vpnfp', difficulty: 1, title: 'VPN session warnings overnight', evidence: { logs: ['01:00-03:00 VPN reconnect warnings for field-ops team — 14 sessions', 'Field ops work night shifts; VPN client auto-updated at 00:58'] }, verdict: 'fp', severity: 'low', explanation: 'The client update dropped and re-raised 14 sessions — the timing matches the update, and night shift is expected for this team.' },
];

/* ---------------- Incident of the Week (own words, public events) ---------------- */

export const INCIDENTS = [
  {
    id: 'inc-update-monday',
    week: '2026-W49',
    title: 'The update that broke Monday',
    story: 'A security vendor ships a routine update to millions of Windows machines before the working week starts. Minutes later, machines crash on boot — hospitals, banks, airlines. No attacker, no malware: a trusted update itself is the outage. Your job as the analyst on shift: read the artefacts, say what happened, and say what you would have done.',
    timeline: [
      'Friday 21:10 — vendor publishes a content update through its auto-channel',
      'Monday 04:09 — the channel pushes the new configuration to millions of endpoints',
      'Monday 04:10 — first machines blue-screen on boot, in a loop',
      'Monday 04:30 — social media fills with photos of blue screens at hospitals and airports',
      'Monday 05:15 — vendor identifies the faulty content file and pulls it',
      'Monday 09:30 — manual recovery instructions published (boot to safe mode, delete one file)',
    ],
    artifacts: [
      { kind: 'log', title: 'Endpoint crash log (one line per boot attempt)', body: '00:00:00  DRIVER: csagent.sys — PAGE_FAULT_IN_NONPAGED_AREA\n00:00:02  REBOOT (automatic)\n00:00:04  DRIVER: csagent.sys — PAGE_FAULT_IN_NONPAGED_AREA' },
      { kind: 'note', title: 'Change record', body: 'Content update pushed via auto-channel, no staged rollout, no canary group.' },
      { kind: 'note', title: 'Vendor statement (excerpt)', body: 'A defect in a single content file triggered the fault. Remediation: boot with recovery, remove the file.' },
    ],
    questions: [
      { q: 'What actually failed?', options: ['A cyber attack', 'A vendor content update', 'A power cut'], answer: 1, why: 'The vendor\'s own channel pushed defective content — a supply-chain outage, not an attack.' },
      { q: 'Why did it spread so far so fast?', options: ['Auto-update trust: millions install vendor content without a canary', 'It spread like a worm', 'Open ports'], answer: 0, why: 'Absolute trust in the update channel meant no staging, no canary — every machine took it at once.' },
      { q: 'First move for a company IT team at 06:00?', options: ['Wait for the vendor', 'Follow the published recovery steps and prioritise critical machines', 'Reinstall Windows everywhere'], answer: 1, why: 'Vendor-supplied recovery, triaged by business criticality — ICUs and payment desks before anything else.' },
    ],
    reveal: 'What really happened: the vendor\'s channel shipped a content file its driver couldn\'t parse; the driver faulted at boot, looping millions of Windows machines. No attacker was involved — which is the lesson: availability breaks without adversaries, and update pipelines need staged rollouts and a canary group like any other change.',
    sources: ['Vendor advisory (public)', 'Public incident reporting, July 2024'],
  },
  {
    id: 'inc-config-deploy',
    week: '2026-W50',
    title: 'The typo that dimmed the internet',
    story: 'A content-delivery company runs a routine configuration deployment to ease congestion. One regex entry contains a typo. Ninety minutes later, a large slice of the web — news, streaming, gaming, government portals — returns errors, because the company sits in front of them. Again: no attacker. Read the artefacts and give your read.',
    timeline: [
      '10:30 — engineer begins a config deployment intended to relieve congestion',
      '10:32 — a service-routing rule with a typo is validated and pushed to the global network',
      '10:34 — error rates spike across thousands of customer sites',
      '10:47 — the company rolls back the configuration globally',
      '11:02 — traffic recovers to normal; the postmortem is promised',
    ],
    artifacts: [
      { kind: 'log', title: 'Edge error sample', body: '10:34:01 EDGE status=503 rule=R2129 service=customer-site\n10:34:01 EDGE status=503 rule=R2129 service=customer-site2\n10:34:02 EDGE status=503 rule=R2129 service=news-cdn' },
      { kind: 'note', title: 'Deploy validation record', body: 'Config validated for syntax. Semantic check of rule R2129 (over-broad regex) not performed — no dry-run against live traffic patterns.' },
    ],
    questions: [
      { q: 'The root cause?', options: ['A DDoS attack', 'One over-broad rule in a routine config deploy', 'A power failure'], answer: 1, why: 'A single mistyped regex matched far more traffic than intended — and the network obeyed it instantly.' },
      { q: 'Why did one typo take down so much?', options: ['The company sits in front of a huge slice of the web', 'Malware spread', 'DNS was stolen'], answer: 0, why: 'Concentration: when you front thousands of sites, your config is everyone\'s config.' },
      { q: 'The guardrail that was missing?', options: ['A canary/staged rollout with semantic checks before global push', 'More engineers', 'A bigger firewall'], answer: 0, why: 'Push to one region, watch error rates, then widen — the same rule as the Monday update lesson.' },
    ],
    reveal: 'What really happened: a config change meant to ease congestion contained a regex that matched too broadly; global validation failed open, and thousands of sites behind the CDN returned errors for under two hours. The internet\'s plumbing has single points of amplification — staged rollouts and semantic validation are security controls, not luxuries.',
    sources: ['Company post-incident report (public)', 'Public incident reporting, June 2021'],
  },
];

/* ---------------- Command Trainer drills ---------------- */

export const DRILLS = [
  { id: 'dr-pwd', task: 'Print the current directory', skill: 'linux', accepted: ['^pwd$'], hint: 'Three letters — print working directory.' },
  { id: 'dr-ls', task: 'List the files here', skill: 'linux', accepted: ['^ls$'], hint: 'Two letters. Just list.' },
  { id: 'dr-ls-hidden', task: 'List hidden files too', skill: 'linux', accepted: ['^ls\\s+-a$', '^ls\\s+-al$', '^ls\\s+-la$', '^ls\\s+-lah$'] },
  { id: 'dr-whoami', task: 'Which user am I?', skill: 'linux', accepted: ['^whoami$'], hint: 'The question is the command.' },
  { id: 'dr-cat', task: 'Read the file notes.txt', skill: 'linux', accepted: ['^cat\\s+notes\\.txt$', '^cat\\s+"notes\\.txt"$'], hint: 'cat = concatenate — it prints files.' },
  { id: 'dr-cd-varlog', task: 'Go to /var/log', skill: 'linux', accepted: ['^cd\\s+/var/log$'], hint: 'cd = change directory. Full path, leading slash.' },
  { id: 'dr-mkdir', task: 'Make a directory called lab', skill: 'linux', accepted: ['^mkdir\\s+lab$'], hint: 'make directory + the name.' },
  { id: 'dr-touch', task: 'Create an empty file a.txt', skill: 'linux', accepted: ['^touch\\s+a\\.txt$'], hint: 'touch creates empty files.' },
  { id: 'dr-rm', task: 'Delete the file a.txt', skill: 'linux', accepted: ['^rm\\s+a\\.txt$'], hint: 'rm = remove. No bin needed here.' },
  { id: 'dr-sudo-cat', task: 'Read /etc/shadow as admin', skill: 'linux', accepted: ['^sudo\\s+cat\\s+/etc/shadow$'], hint: 'Admin runs the reader: sudo + cat + the path.' },
  { id: 'dr-cd-up', task: 'Go up one directory', skill: 'linux', accepted: ['^cd\\s+\\.\\.$'], hint: 'Two dots mean the parent.' },
  { id: 'dr-ls-log', task: 'List what is inside /var/log', skill: 'linux', accepted: ['^ls\\s+/var/log$', '^ls\\s+-la\\s+/var/log$', '^ls\\s+-al\\s+/var/log$'], hint: 'ls + the absolute path.' },
  { id: 'dr-clear', task: 'Clear the screen', skill: 'linux', accepted: ['^clear$'], hint: 'Five letters. Wipe it.' },
  { id: 'dr-cd-home', task: 'Jump straight to your home directory', skill: 'linux', accepted: ['^cd\\s+~$', '^cd$', '^cd\\s+/home/arjun$'], hint: 'Tilde means home. Or cd with nothing.' },
  { id: 'dr-history', task: 'Show the commands you ran before', skill: 'linux', accepted: ['^history$'], hint: 'The terminal remembers everything — ask for it.' },
];

/* ---------------- stores ---------------- */

export const labRunsStore = () => readStore('benches-lab-runs.json', {});
export const saveLabRuns = (doc) => writeStore('benches-lab-runs.json', doc);
export const shiftsStore = () => readStore('benches-shifts.json', {});
export const saveShifts = (doc) => writeStore('benches-shifts.json', doc);
export const incidentRunsStore = () => readStore('benches-incident-runs.json', {});
export const saveIncidentRuns = (doc) => writeStore('benches-incident-runs.json', doc);
export const drillAttemptsStore = () => readStore('benches-drill-attempts.json', {});
export const saveDrillAttempts = (doc) => writeStore('benches-drill-attempts.json', doc);

export const labsCatalog = () => LABS;
export const findLab = (id) => LABS.find((l) => l.id === id);
export const findAlert = (id) => ALERT_POOL.find((a) => a.id === id);
export const findIncident = (id) => INCIDENTS.find((i) => i.id === id) || readStore('benches-incidents.json', []).find((i) => i.id === id) || null;
export function upsertIncident(incident) {
  const list = readStore('benches-incidents.json', []);
  const idx = list.findIndex((i) => i.id === incident.id);
  if (idx >= 0) list[idx] = incident; else list.push(incident);
  writeStore('benches-incidents.json', list);
}
export const findDrill = (id) => DRILLS.find((d) => d.id === id);
export const allDrills = () => DRILLS;

// Files that carry user data — registered for DPDP scrub/move by auth.js.
export const USER_DATA_FILES = ['benches-lab-runs.json', 'benches-shifts.json', 'benches-incident-runs.json', 'benches-drill-attempts.json', 'benches-thm.json'];
