// Apre il sito online in Chrome come farebbe un visitatore, su computer e telefono, e salva le schermate:
// npm install playwright-core (o playwright), poi node tools/prova-online.mjs <cartella schermate>
import {createRequire} from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import {ORIGIN,PAGES} from './pagine.mjs';
const require=createRequire(path.join(process.env.MODULI||process.cwd(),'x.js')),{chromium}=require(process.env.PLAYWRIGHT||'playwright-core');
const out=path.resolve(process.argv[2]||'schermate'),BASE=process.env.SITO||ORIGIN,err=[];fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({...(process.env.CANALE===''?{}:{channel:process.env.CANALE||'chrome'}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const SCHERMI={computer:{viewport:{width:1440,height:900}},telefono:{viewport:{width:390,height:664},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'}};
async function apri(schermo,u,{entrato=true,da,attesa=1800}={}){const c=await b.newContext(SCHERMI[schermo]),p=await c.newPage(),dove=`${schermo} ${u}`;
  p.on('pageerror',e=>err.push(`${dove}: errore nel codice: ${e.message}`));p.on('console',m=>m.type()==='error'&&!/WebGL|GPU|GL Driver/i.test(m.text())&&err.push(`${dove}: ${m.text()}`));
  p.on('response',r=>r.status()>=400&&err.push(`${dove}: ${r.status()} ${r.url()}`));p.on('request',r=>{const h=r.url();if(/^https?:/.test(h)&&new URL(h).host!==new URL(BASE).host)err.push(`${dove}: chiama un sito esterno, ${h}`)});
  await p.addInitScript(e=>{if(e)sessionStorage.setItem('emi-entered','1');new PerformanceObserver(l=>{window.__lcp=Math.round(l.getEntries().at(-1).startTime)}).observe({type:'largest-contentful-paint',buffered:true})},entrato);
  await p.goto(BASE+u,{waitUntil:'load',referer:da,timeout:60000});await p.waitForTimeout(attesa);return p}
const foto=(p,n)=>p.screenshot({path:path.join(out,n+'.jpg'),type:'jpeg',quality:80}),chiudi=p=>p.context().close(),controlla=(ok,t)=>{console.log(` ${ok?'ok':'NO'} ${t}`);ok||err.push(t)};

console.log('Prima visita');
for(const s of Object.keys(SCHERMI)){const p=await apri(s,'/',{entrato:false,attesa:3500});controlla(await p.locator('.s-gate').count()===1,`${s}: si apre la schermata iniziale`);await foto(p,`${s}-0-ingresso`);
  await p.locator('.s-gate-langs button').first().click();await p.waitForSelector('.s-gate',{state:'detached',timeout:20000}).catch(()=>{});await p.waitForTimeout(2500);controlla(await p.locator('.s-gate').count()===0,`${s}: si entra nel sito in italiano`);await foto(p,`${s}-1-home`);await chiudi(p)}
{const p=await apri('computer','/',{entrato:false,da:'https://www.google.it/',attesa:3000});controlla(await p.locator('.s-gate').count()===0,'da Google si arriva subito alla pagina');await chiudi(p)}

console.log('\nPagine');let k=2;
for(const pg of PAGES)for(const L of ['it','en'])for(const s of Object.keys(SCHERMI)){const p=await apri(s,pg[L]),r=await p.evaluate(()=>({h1:document.querySelectorAll('h1').length,t:document.querySelector('h1')?.innerText.replace(/\s+/g,' '),lang:document.documentElement.lang,largo:document.documentElement.scrollWidth-innerWidth,lcp:window.__lcp}));
  controlla(r.h1===1&&r.lang===L&&r.largo<=0,`${s} ${pg[L]} · ${r.t} · contenuto visibile in ${r.lcp} ms`);if(L==='it'&&!pg.legal&&pg.key!=='home')await foto(p,`${s}-${k}-${pg.key}`);if(s==='telefono'&&L==='it')k++;await chiudi(p)}

console.log('\nNavigazione e contatti');
{const p=await apri('computer','/');await p.locator('.s-desk-nav a').nth(1).click();await p.waitForTimeout(1800);controlla(new URL(p.url()).pathname==='/consulenza-strategica','dal menu si apre Consulenza strategica');
 await p.locator('.s-lang a[hreflang=en]').click();await p.waitForTimeout(1800);controlla(new URL(p.url()).pathname==='/en/strategic-consulting','EN porta alla stessa pagina in inglese');
 await p.locator('.s-brand').first().click();await p.waitForTimeout(2000);controlla(new URL(p.url()).pathname==='/en','il logo riporta alla home');await chiudi(p)}
{const p=await apri('computer','/chi-siamo');await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(900);await p.getByRole('button',{name:/^contattaci/i}).last().click();await p.waitForTimeout(1200);
 const f=p.locator('form:has(textarea)').last();await f.locator('textarea').fill('Prova automatica: nessun invio');await foto(p,'computer-9-contatti');await f.locator('button[type=submit]').click();await p.waitForTimeout(500);
 controlla(await f.locator('input[type=email][aria-required=true]').count()===1&&await f.locator('input[type=tel][aria-required=true]').count()===1&&(await f.locator('[role=alert]').innerText()).trim().length>0,'il modulo contatti non parte senza email e telefono');
 controlla(!/@europeanmanagement\.eu/.test(await f.innerText()),"l'indirizzo non si vede nel modulo");await chiudi(p)}
for(const [a,z] of [['/#/institute','/management-institute'],['/e-learning','/management-institute'],['/consulenza-direzionale','/consulenza-strategica']]){const p=await apri('computer',a,{attesa:2200});controlla(new URL(p.url()).pathname===z,`il vecchio indirizzo ${a} porta a ${z}`);await chiudi(p)}
await b.close();
if(err.length){console.error('\nDA SISTEMARE:\n - '+[...new Set(err)].join('\n - '));process.exit(1)}console.log('\nTutto a posto.');
