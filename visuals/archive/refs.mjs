// print every '@video/stem' image reference a shot list uses (one per line)
import fs from 'fs'; import vm from 'vm';
const vid = process.argv[2], ctx = { SHOT: {}, DRAW: {}, W: 1920, H: 1080, console, P: new Proxy({}, { get: () => '#000' }) };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(`${vid}/shots.js`, 'utf8') + '\n;globalThis.__S = SHOTS; globalThis.__L = typeof LOOPS === "undefined" ? [] : LOOPS;', ctx);
const out = new Set(); const walk = v => { if (typeof v === 'string') { if (/^@[a-z0-9_]+\//.test(v)) out.add(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
walk(ctx.__S); walk(ctx.__L); console.log([...out].sort().join('\n'));
