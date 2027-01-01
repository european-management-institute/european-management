// Controlla i file prima di pubblicare: node tools/controlla.mjs site
import fs from 'node:fs'; import path from 'node:path'; import {ORIGIN,PAGES,REDIRECTS} from './pagine.mjs';
const S=process.argv[2]||'site',err=[],leggi=f=>fs.readFileSync(path.join(S,f),'utf8'),c=f=>fs.existsSync(path.join(S,f));
if(!c('CNAME')||leggi('CNAME').trim()!==new URL(ORIGIN).hostname)err.push('CNAME assente o sbagliato');
for(const f of ['404.html','robots.txt','sitemap.xml','favicon.ico','site.webmanifest','.nojekyll'])if(!c(f))err.push('manca '+f);
const titoli=new Map();let n=0;
for(const p of PAGES)for(const L of ['it','en']){const u=p[L],f=u==='/'?'index.html':u.slice(1)+'.html';if(!c(f)){err.push('manca '+f);continue}
  const h=leggi(f),uno=(r,x)=>{const m=h.match(new RegExp(r,'g'))||[];if(m.length!==1)err.push(`${f}: ${x} trovato ${m.length} volte`)};n++;
  uno('<h1[ >]','titolo H1');uno('<title>[^<]{10,}</title>','title');uno('<meta name="description" content="[^"]{50,}"','description');
  uno(`<link rel="canonical" href="${ORIGIN}${u==='/'?'/':u}">`,'canonical');uno(`<html lang="${L}"`,'lingua');
  const t=L+/<title>([^<]*)/.exec(h)?.[1];if(titoli.has(t))err.push(`${f}: stesso titolo di ${titoli.get(t)}`);titoli.set(t,f);
  for(const m of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g)){const x=m[1];if(x==='/'||c(x.slice(1))||c(x.slice(1)+'.html'))continue;err.push(`${f}: collegamento a ${x} che non esiste`)}
  for(const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))try{JSON.parse(m[1])}catch{err.push(f+': dati strutturati non validi')}
  if(/localhost|127\.0\.0\.1/.test(h))err.push(f+': indirizzo locale rimasto nella pagina')}
for(const [a,b] of Object.entries(REDIRECTS)){const f=a.slice(1)+'.html';if(!c(f)||!leggi(f).includes(`url=${b}"`))err.push('reindirizzamento '+a+' assente')}
// area clienti: solo file cifrati, fuori dai motori di ricerca e senza collegamenti dal sito
if(c('area-clienti')){const tutti=fs.readdirSync(path.join(S,'area-clienti'),{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>path.relative(path.join(S,'area-clienti'),path.join(e.parentPath,e.name)).split(path.sep).join('/'));
  for(const f of tutti)if(!/^(index\.html|c\/[0-9a-f]{16}\.bin|f\/[\w-]+\.woff2)$/.test(f))err.push('area clienti: file in chiaro '+f);
  const h=leggi('area-clienti/index.html');if(!/<meta name="robots" content="noindex/.test(h))err.push('area clienti: manca noindex');if(!/"giri":\d{7}/.test(h))err.push('area clienti: serratura assente');
  for(const f of tutti.filter(f=>f.endsWith('.bin'))){const b=fs.readFileSync(path.join(S,'area-clienti',f));if(b.length>4096){const q=new Array(256).fill(0);for(const x of b)q[x]++;const H=-q.reduce((s,k)=>k?s+k/b.length*Math.log2(k/b.length):s,0);if(H<7.9)err.push('area clienti: non sembra cifrato '+f)}}
  for(const f of [...fs.readdirSync(S).filter(f=>f.endsWith('.html')),'sitemap.xml','robots.txt','llms.txt'])if(c(f)&&leggi(f).includes('area-clienti'))err.push(f+': nomina l\'area clienti')}
if(err.length){console.error('NON PUBBLICARE:\n - '+[...new Set(err)].join('\n - '));process.exit(1)}
console.log(`File a posto: ${n} pagine, ${Object.keys(REDIRECTS).length} vecchi indirizzi.`);
