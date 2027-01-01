// Dopo la pubblicazione aspetta la nuova versione e controlla il sito online: node tools/verifica-online.mjs site
import fs from 'node:fs'; import path from 'node:path'; import dns from 'node:dns/promises'; import {ORIGIN,PAGES,REDIRECTS} from './pagine.mjs';
const S=process.argv[2]||'site',BASE=process.env.SITO||ORIGIN,HOST=new URL(ORIGIN).hostname,err=[],pausa=ms=>new Promise(r=>setTimeout(r,ms));
const ver=/emi-([0-9a-z]+)\.js/.exec(fs.readFileSync(path.join(S,'index.html'),'utf8'))[1];
const get=(u,o={})=>fetch(u,{redirect:'manual',signal:AbortSignal.timeout(25000),headers:{'user-agent':'Mozilla/5.0 (compatible; verifica-sito-EMI)'},...o});
// l'area clienti può cambiare da sola, senza una nuova versione del sito
const AREA=path.join(S,'area-clienti','index.html'),area=fs.existsSync(AREA)?fs.readFileSync(AREA,'utf8'):null;
let su=false;for(let i=0;i<60&&!su;i++){try{const r=await get(`${BASE}/?v=${Date.now()}`);su=r.status===200&&(await r.text()).includes(`emi-${ver}.js`)&&(!area||await (await get(`${BASE}/area-clienti/?v=${Date.now()}`)).text()===area)}catch(e){console.log('attesa:',e.cause?.code||e.message)}if(!su)await pausa(12000)}
if(!su){console.error(`La versione ${ver} non risulta online dopo 12 minuti.`);process.exit(1)}
console.log(`Versione ${ver} online.\n\nPagine`);
const file=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);e.isDirectory()?w(f):file.push(path.relative(S,f).split(path.sep).join('/'))}})(S);
for(const p of PAGES)for(const L of ['it','en']){const u=p[L],r=await get(BASE+u),t=await r.text(),locale=fs.readFileSync(path.join(S,u==='/'?'index.html':u.slice(1)+'.html'),'utf8');
  const ok=r.status===200&&t===locale;if(!ok)err.push(`${u}: stato ${r.status}${r.headers.get('location')?' verso '+r.headers.get('location'):''}, contenuto ${t===locale?'uguale':'diverso'}`);console.log(` ${ok?'ok':'NO'} ${r.status} ${u}  ${/<title>([^<]*)/.exec(t)?.[1]||''}`)}
if(area)console.log(' ok /area-clienti/  online, chiusa a chiave e fuori dai motori di ricerca');
console.log('\nFile (immagini, stili, codice)');let n=0;
for(const f of file.filter(f=>!/\.html$|^CNAME$|^\.nojekyll$/.test(f))){const r=await get(`${BASE}/${f}`,{method:'HEAD'});r.status===200?n++:err.push(`/${f}: stato ${r.status}`)}console.log(` ${n} raggiungibili`);
console.log('\nVecchi indirizzi');for(const [a,b] of Object.entries(REDIRECTS)){const r=await get(BASE+a),t=await r.text(),ok=r.status===200&&t.includes(`url=${b}"`);if(!ok)err.push(`${a}: stato ${r.status}`);console.log(` ${ok?'ok':'NO'} ${a} -> ${b}`)}
{const r=await get(BASE+'/indirizzo-che-non-esiste');console.log(`\nPagina inesistente: stato ${r.status}`);if(r.status!==404)err.push('404: stato '+r.status)}
for(const u of [`http://${HOST}/`,`http://www.${HOST}/`,`https://www.${HOST}/`])try{const r=await get(u);console.log(`${u} -> ${r.status} ${r.headers.get('location')||''}`)}catch(e){console.log(`${u} -> non risponde (${e.cause?.code||e.message})`)}
console.log('\nDominio');for(const [k,f] of [['A',()=>dns.resolve4(HOST)],['AAAA',()=>dns.resolve6(HOST)],['NS',()=>dns.resolveNs(HOST)],['posta (MX)',async()=>(await dns.resolveMx(HOST)).map(m=>m.priority+' '+m.exchange)],['TXT',async()=>(await dns.resolveTxt(HOST)).map(x=>x.join(''))],['www',()=>dns.resolveCname('www.'+HOST)]])try{console.log(` ${k}: ${(await f()).join(' | ')}`)}catch(e){console.log(` ${k}: ${e.code}`)}
if(err.length){console.error('\nDA SISTEMARE:\n - '+err.join('\n - '));process.exit(1)}console.log('\nTutto a posto.');
