import { useEffect, useRef, useState } from 'react';

/* A terminal you can actually type into. A small virtual Linux box lives
   inside the lesson: pwd, ls, cd, cat, mkdir, touch, rm, whoami, sudo, man,
   clear all work against it. The point is FEELING the filesystem — reading
   about `cat` is nothing next to running it and seeing the file answer. */

const FS = () => ({
  type: 'dir',
  children: {
    home: { type: 'dir', children: { arjun: { type: 'dir', children: { 'notes.txt': { type: 'file', body: 'college id — carry it tomorrow\nWi-Fi password: freshers2026\nmeet placement cell at 5pm' }, projects: { type: 'dir', children: {} } } } } },
    etc: { type: 'dir', children: { passwd: { type: 'file', body: 'root:x:0:0:root:/root:/bin/bash\narjun:x:1000:1000::/home/arjun:/bin/bash' } } },
    var: { type: 'dir', children: { log: { type: 'dir', children: { 'auth.log': { type: 'file', body: 'Jan 12 09:02:14 lab sshd[881]: Accepted password for arjun from 192.168.1.7\nJan 12 09:14:03 lab sudo: arjun : TTY=pts/0 ; COMMAND=/bin/cat /etc/passwd\nJan 12 03:41:22 lab sshd[903]: Failed password for root from 45.33.12.8 port 51022\nJan 12 03:41:25 lab sshd[905]: Failed password for root from 45.33.12.8 port 51044\nJan 12 03:41:29 lab sshd[907]: Failed password for root from 45.33.12.8 port 51060' } } } } },
  },
});

const resolve = (fs, path) => {
  let node = fs;
  for (const part of path) {
    if (node.type !== 'dir' || !node.children[part]) return null;
    node = node.children[part];
  }
  return node;
};

const TASKS = ['whoami', 'ls /var/log', 'cat /var/log/auth.log', 'cd /home/arjun && ls'];

export default function TerminalSim({ tasks = TASKS }) {
  const [fs] = useState(FS);
  const [cwd, setCwd] = useState(['home', 'arjun']);
  const [lines, setLines] = useState([
    { k: 'sys', t: 'Quadly lab box — Ubuntu 24.04. Type help to see what works here.' },
  ]);
  const [input, setInput] = useState('');
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [lines]);

  const out = (t, k = 'out') => setLines((ls) => [...ls, { k, t }]);

  const run = (raw) => {
    const line = raw.trim();
    out(`arjun@lab:~$ ${line}`, 'in');
    if (!line) return;
    const [cmd, ...rest] = line.split(/\s+/);
    const args = rest.filter((a) => !a.startsWith('-'));
    const arg = args.join(' ');
    const target = (p, base = cwd) => {
      if (!p) return [...base];
      if (p.startsWith('/')) return p.split('/').filter(Boolean);
      const next = [...base];
      for (const part of p.split('/')) {
        if (part === '.') continue;
        if (part === '..') next.pop();
        else if (part) next.push(part);
      }
      return next;
    };
    switch (cmd) {
      case 'help':
        out('Commands that work here: pwd · ls · cd · cat · mkdir · touch · rm · whoami · sudo · man · clear');
        break;
      case 'clear':
        setLines([]);
        return;
      case 'pwd':
        out('/' + cwd.join('/'));
        break;
      case 'whoami':
        out('arjun');
        break;
      case 'ls': {
        const node = resolve(fs, target(arg));
        if (!node) out(`ls: cannot access '${arg}': No such file or directory`, 'err');
        else if (node.type === 'file') out(arg.split('/').pop());
        else out(Object.keys(node.children).join('  ') || '(empty)');
        break;
      }
      case 'cd': {
        if (!arg) { setCwd(['home', 'arjun']); break; }
        const p = target(arg);
        const node = resolve(fs, p);
        if (!node || node.type !== 'dir') out(`cd: no such directory: ${arg}`, 'err');
        else setCwd(p);
        break;
      }
      case 'cat': {
        const node = resolve(fs, target(arg));
        if (!node) out(`cat: ${arg}: No such file or directory`, 'err');
        else if (node.type === 'dir') out(`cat: ${arg}: Is a directory`, 'err');
        else node.body.split('\n').forEach((l) => out(l));
        break;
      }
      case 'mkdir': case 'touch': {
        if (!arg) { out(`${cmd}: missing operand`, 'err'); break; }
        const p = target(arg);
        const name = p.pop();
        const parent = resolve(fs, p);
        if (!parent || parent.type !== 'dir') { out(`${cmd}: no such directory`, 'err'); break; }
        parent.children[name] = cmd === 'mkdir' ? { type: 'dir', children: {} } : { type: 'file', body: '' };
        break;
      }
      case 'rm': {
        if (!arg) { out('rm: missing operand', 'err'); break; }
        const p = target(arg);
        const name = p.pop();
        const parent = resolve(fs, p);
        if (!parent || parent.type !== 'dir' || !parent.children[name]) out(`rm: cannot remove '${arg}': No such file or directory`, 'err');
        else if (parent.children[name].type === 'dir') out(`rm: cannot remove '${arg}': It is a directory (this lab is gentle)`, 'err');
        else delete parent.children[name];
        break;
      }
      case 'sudo':
        out('We trust you have received the usual lecture from the System Administrator.');
        if (args.length) run(args.join(' '));
        else out('usage: sudo <command>');
        break;
      case 'man':
        out(`${args[0] || 'man'}: what the manual would say — try it, then read the Prove test.`);
        break;
      default:
        out(`${cmd}: command not found — type help`, 'err');
    }
  };

  return (
    <div className="term" aria-label="Interactive terminal — type commands">
      <div className="term__bar">
        <span className="term__dot" /><span className="term__dot" /><span className="term__dot" />
        <span className="term__title">arjun@lab — this terminal is real, type in it</span>
      </div>
      <div className="term__body" ref={boxRef} onClick={() => inputRef.current?.focus()}>
        {lines.map((l, i) => (
          <div key={i} className={`term__line term__line--${l.k}`}>{l.t}</div>
        ))}
        <div className="term__prompt">
          <span className="term__ps1">arjun@lab:~$</span>
          <input
            ref={inputRef}
            className="term__input"
            value={input}
            spellCheck={false}
            autoComplete="off"
            aria-label="Terminal command input"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { run(input); setInput(''); } }}
          />
        </div>
      </div>
      <div className="term__tasks">
        <span className="term__tasks__label">Try:</span>
        {tasks.map((t) => (
          <button key={t} type="button" className="term__task" onClick={() => { run(t); inputRef.current?.focus(); }}>
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}
