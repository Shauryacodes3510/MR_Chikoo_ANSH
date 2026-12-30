// node shoot.mjs <outDir> <port> <cdpPort> <mode dark|light> <list like u1:1,2 or u2:1,2,3> [screens]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [,, out, port, cdp, mode, spec, scr] = process.argv; fs.mkdirSync(out, { recursive: true });
const LOCK = path.join(os.tmpdir(), 'w2-shoot.lock'); for (;;) { try { fs.mkdirSync(LOCK); break; } catch { try { if (Date.now() - fs.statSync(LOCK).mtimeMs > 150000) { fs.rmdirSync(LOCK); continue; } } catch {} await new Promise(r => setTimeout(r, 700)); } }
process.on('exit', () => { try { fs.rmdirSync(LOCK); } catch {} });
const exe = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'shoot-'));
const p = spawn(exe, ['--headless=new', ...(process.env.CHROME ? ['--no-sandbox'] : []), `--remote-debugging-port=${cdp}`, `--user-data-dir=${prof}`, '--window-size=375,812', '--mute-audio', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms));
let ws; for (let i = 0; i < 60 && !ws; i++) { try { const t = await (await fetch(`http://127.0.0.1:${cdp}/json`)).json(); ws = new WebSocket(t.find(x => x.type === 'page').webSocketDebuggerUrl); } catch { await wait(200); } }
await new Promise(r => ws.onopen = r); let id = 0; const cb = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if(process.env.DBG&&m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')console.log('ERR',JSON.stringify(m.params.args.map(a=>a.value||a.description)).slice(0,500)); if(process.env.DBG&&m.method==='Runtime.exceptionThrown')console.log('THROW',m.params.exceptionDetails.exception?.description?.slice(0,500)); cb.get(m.id)?.(m); };
const send = (method, params = {}) => new Promise(r => { const n = ++id; cb.set(n, m => r(m.result ?? m)); ws.send(JSON.stringify({ id: n, method, params })); });
const ev = async s => { const r = await send('Runtime.evaluate', { expression: `(async()=>{${s}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) console.log('EX', r.exceptionDetails.exception?.description?.slice(0, 400)); return r.result?.value; };
const stopAt = Date.now() + (+process.env.SECS || 80) * 1000;
try {
  await send('Page.enable'); if(process.env.DBG)await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: mode }] });
  const boot = async () => {
  await send('Page.navigate', { url: `http://localhost:${port}/test` });
  await ev(`for(let i=0;i<200&&!document.querySelector('[data-brain-lesson]');i++)await new Promise(r=>setTimeout(r,300))`);
  await ev(`
    const src=await (await fetch('/src/main.tsx')).text(); const dom=src.match(/"(\\/node_modules\\/[^"]*react-dom_client[^"]*)"/)[1]; const rx=src.match(/"(\\/node_modules\\/[^"]*\\/react\\.js[^"]*)"/)?.[1];
    const LS=await import('/src/components/LessonSession.tsx'); const TP=(await import('/src/lib/translation/TranslationContext.tsx')).TranslationProvider; const prev=await (await fetch('/src/features/world2/W2LessonPreview.tsx')).text(); const reactUrl=rx||prev.match(/"(\\/node_modules\\/[^"]*\\/react\\.js[^"]*)"/)[1];
    const R=(await import(reactUrl)).default, D=(await import(dom)); const createRoot=D.createRoot||D.default.createRoot;
    const B=(await import('/src/features/world2/brain/lessons.ts')).BRAIN_LESSONS;
    const host=document.createElement('div'); host.style.cssText='position:fixed;inset:0;z-index:300'; host.className='bg-white dark:bg-slate-950'; document.body.append(host); let root;
    window.__lesson=async(u,l)=>u==='u2'?B.find(x=>x.n===l):(await import('/src/features/world2/lessons/u1l'+l+'.json')).default;
    window.__show=async(u,l,i)=>{const L=await __lesson(u,l); root?.unmount(); root=createRoot(host); const h={}; for(let k=0;k<i;k++)h[k]={selectedOption:true,isChecked:true,isCorrect:true,feedback:'correct'};
      for(const k of Object.keys(localStorage))if(k.startsWith('w2_brain'))localStorage.removeItem(k); if(u==='u2'){const st=await import('/src/features/world2/brain/engine/store.ts'); st.reloadBrain?.(); if(window.__noStory!==false)st.patchScreen('w2.u2.l'+String(l).padStart(2,'0')+'.s01#beat',{draft:9}); if(l===11&&i>1){const b=await import('/src/features/world2/brain/engine/boss.ts'); st.seedLesson(11); st.patchBrain({boss:b.change(b.startBoss(st.getBrain()),{track:'interview'})});}}
      root.render(R.createElement(TP,null,R.createElement(LS.default,{key:u+l+i+Math.random(),lesson:{...L},performance:{accuracy:.8,averageTimePerChallenge:10,streak:0,completedLessonIds:[]},onClose(){},onComplete(){},resumeFrom:{index:i,highest:i,history:h,xp:0,correct:i},skipHeartCheck:true,energy:5})));
      for(let k=0;k<30;k++){await new Promise(r=>setTimeout(r,60)); const b=[...host.querySelectorAll('button')].find(b=>/start$/i.test(b.innerText.trim())); if(b){b.click();break}}
      for(let k=0;k<250&&((u==='u2'?!(host.querySelector('[data-screen]')?.children.length>=2&&host.querySelector('[data-screen]').innerText.length>14):k<25));k++)await new Promise(r=>setTimeout(r,100)); await new Promise(r=>setTimeout(r,850)); return host.innerText.length};`);
  await ev(`document.documentElement.classList.toggle('dark',${mode === 'dark'})`);
  };
  const [u, ls] = spec.split(':');
  for (const l of ls.split(',').map(Number)) {
    if (Date.now() > stopAt) break;
    await boot();
    const n = await ev(`return (await __lesson('${u}',${l})).challenges.length`);
    for (let i = 0; i < n; i++) { if (Date.now() > stopAt || fs.existsSync(`${out}/${u}_${String(l).padStart(2,'0')}_${String(i+1).padStart(2,'0')}.jpg`) || scr && !scr.split(',').map(Number).includes(i + 1)) continue;
      await ev(`await __show('${u}',${l},${i}); ${mode === 'light' ? `document.documentElement.classList.remove('dark')` : ''}`);
      const act = process.env.ACT; if (act) { await ev(`const tap=async t=>{const d=[...document.querySelectorAll('[role=dialog][aria-modal=true]')].pop(); const all=[...(d||document.body).querySelectorAll('button')].filter(b=>b.getBoundingClientRect().height>0&&!b.disabled); const b=all.find(b=>(b.innerText+' '+(b.ariaLabel||'')).replace(/\\s+/g,' ').toLowerCase().includes(t.toLowerCase())); if(b)b.click(); else console.warn('no button '+t); await new Promise(r=>setTimeout(r,450)); return !!b}; const miss=[]; for(const t of ${JSON.stringify(act)}.split('|')) if(!(await tap(t.trim()))) miss.push(t); await new Promise(r=>setTimeout(r,700)); return miss.join(', ')`).then(m => m && console.log(l, i + 1, 'NO BUTTON:', m)); }
      let s; for (let t = 0; t < 3 && !s?.data; t++) { s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); if (!s?.data) { console.log('retry', l, i + 1, JSON.stringify(s).slice(0, 150)); await wait(600); } } if (!s?.data) continue;
      fs.writeFileSync(`${out}/${u}_${String(l).padStart(2, '0')}_${String(i + 1).padStart(2, '0')}.jpg`, Buffer.from(s.data, 'base64')); } }
} finally { await Promise.race([send('Browser.close'), wait(1500)]); ws.close(); p.kill(); await wait(400); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
