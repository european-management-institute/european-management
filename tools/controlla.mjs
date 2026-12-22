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
if(err.length){console.error('NON PUBBLICARE:\n - '+[...new Set(err)].join('\n - '));process.exit(1)}
console.log(`File a posto: ${n} pagine, ${Object.keys(REDIRECTS).length} vecchi indirizzi.`);
