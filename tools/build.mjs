// Genera il sito pubblicabile: node tools/build.mjs <sorgente> <uscita> <versione>
import fs from 'node:fs'; import path from 'node:path'; import {createRequire} from 'node:module'; import {execSync} from 'node:child_process';
import {serve} from './server.mjs'; import {ORIGIN,PAGES,REDIRECTS,ORG,INDEXNOW} from './pagine.mjs'; import {icons,social} from './immagini.mjs';
const require=createRequire(import.meta.url),G=execSync('npm root -g').toString().trim(),{chromium}=require(G+'/playwright'),{minify}=require('terser'),esbuild=require('esbuild'),{PurgeCSS}=require('purgecss'),sharp=require(G+'/sharp');
const [src,out,ID]=[path.resolve(process.argv[2]||'sorgente'),path.resolve(process.argv[3]||'site'),process.argv[4]||new Date().toISOString().slice(0,10).replace(/-/g,'')];
const DAY=new Date().toISOString().slice(0,10),A=path.join(out,'assets'),W=(f,t)=>{fs.mkdirSync(path.dirname(path.join(out,f)),{recursive:true});fs.writeFileSync(path.join(out,f),t)},esc=t=>t.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
// l'area clienti è cifrata e si prepara a parte (tools/area-clienti.mjs): qui resta com'è
fs.mkdirSync(out,{recursive:true}); for(const e of fs.readdirSync(out)) if(e!=='area-clienti') fs.rmSync(path.join(out,e),{recursive:true,force:true}); fs.cpSync(path.join(src,'assets'),A,{recursive:true});

/* 0. immagini pesanti: misura giusta per schermo grande e telefono */
const img=async(a,b,w,q)=>sharp(path.join(src,'assets',a)).resize(w).webp({quality:q,alphaQuality:90,effort:6}).toFile(path.join(A,b));
await img('porthole-frame3.webp','porthole-frame-g.webp',1800,82);await img('porthole-frame3.webp','porthole-frame-t.webp',1100,80);
await img('sala-Xrhyc8Rw.webp','sala-Xrhyc8Rw.webp',900,70);await img('humint-wheel-C1rQ3dln.webp','humint-wheel-C1rQ3dln.webp',663,82);
/* 1. codice: nomi con la versione, vecchi dizionari tolti, tutto compresso */
const MAIN='index-_2Tq7M6D.js',names={[MAIN]:`emi-${ID}.js`,'Sea3D-1hIg3o0J.js':`mare-${ID}.js`,'coast-DySrq3hU.js':`costa-${ID}.js`,'porthole-ships.js':`oblo-${ID}.js`,'page-scenes.js':`scene-${ID}.js`,'ppi-anim.js':`grafici-${ID}.js`,'index-tfmr8bnE.css':`base-${ID}.css`,'porthole-extras.css':`stile-${ID}.css`};
for(const [a,b] of Object.entries(names)){let t=fs.readFileSync(path.join(A,a),'utf8');fs.rmSync(path.join(A,a));for(const [x,y] of Object.entries(names)) t=t.split(x).join(y);
  if(a===MAIN){const r=/resources:\{en:\{translation:\w+\},fr:\{translation:\w+\},es:\{translation:\w+\},it:\{translation:\w+\}\}/;if(!r.test(t))throw Error('dizionari non trovati');t=t.replace(r,'resources:{it:{translation:{}},en:{translation:{}}}')}
  if(b.endsWith('.js')){const m=await minify(t,{module:/^(emi|mare|costa)-/.test(b),compress:{passes:2,ecma:2020},mangle:true,format:{comments:false,ecma:2020}});t=m.code}
  else {if(a==='porthole-extras.css'){const m=/\.s-portal-fabric:after\{[^}]*porthole-frame3\.webp[^}]*\}/.exec(t);if(!m)throw Error('cornice');t=t.replace('porthole-frame3.webp','porthole-frame-g.webp')+'\n@media (max-width:900px){'+m[0].replace('porthole-frame3.webp','porthole-frame-t.webp')+'}'}
  t=(await esbuild.transform(t.replace(/,\s*url\([^)]*\.woff\)\s*format\("?woff"?\)/g,''),{loader:'css',minify:true})).code}
  fs.writeFileSync(path.join(A,b),t)}
// dal foglio di stile di base si tolgono le regole del vecchio sito mai richiamate
{const f=path.join(A,names['index-tfmr8bnE.css']),raw=Object.values(names).filter(n=>n.endsWith('.js')).map(n=>({raw:fs.readFileSync(path.join(A,n),'utf8'),extension:'js'}));
 const r=await new PurgeCSS().purge({content:raw,css:[{raw:fs.readFileSync(f,'utf8')}],defaultExtractor:c=>c.match(/[A-Za-z0-9_-]+/g)||[],safelist:{standard:[/^s$/,/^s-/,/^emi/,/^is-/,/^has-/,/^html$/,/^body$/,/^:root$/],greedy:[/^s-/,/^emi/,/^is-/]},keyframes:false,fontFace:false,variables:false});fs.writeFileSync(f,r[0].css)}
// file non piu usati
const all=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true}))e.isDirectory()?w(path.join(d,e.name)):all.push(path.join(d,e.name))})(A);
const code=all.filter(f=>/\.(js|css)$/.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n'),keep=new Set(Object.values(names)),gone=[];
for(const f of all){const n=path.basename(f),s=n.replace(/\.webp$/,'');if(!keep.has(n)&&!code.includes(n)&&!(/[\\/](inst|team)[\\/]/.test(f)&&code.includes(s))){fs.rmSync(f);gone.push(n)}}
console.log('tolti perche inutilizzati:',gone.join(', ')||'nessuno');

/* 2. icone */
await icons(out);

/* 3. testata di ogni pagina */
const hash={'/chi-siamo':'/chi-siamo','/consulenza-strategica':'/consulenza-strategica','/digital-public-policy':'/digital-for-public-policy','/institute':'/management-institute','/privacy':'/privacy','/cookie':'/cookie'};
const boot=home=>`window.__EMI_PATHS__=true;(function(d,l){var p=l.pathname,q=p.replace(/(\\/index)?\\.html$/,"").replace(/(.)\\/+$/,"$1")||"/",h=/^#(\\/[^?#]*)/.exec(l.hash);if(h){l.replace(${JSON.stringify(hash)}[h[1].replace(/(.)\\/+$/,"$1")]||"/");return}if(q!==p)history.replaceState(history.state,"",q+l.search+l.hash);${home?`try{var k=false;try{var n=new URL(d.referrer).hostname;k=n===l.hostname||/(^|\\.)(google|bing|duckduckgo|yahoo|ecosia|qwant|startpage|brave|yandex|baidu|perplexity|chatgpt|openai|claude)\\./i.test(n)}catch(e){}if(!k&&sessionStorage.getItem("emi-entered")!=="1"){var c=d.documentElement.classList;c.add("emi-wait");setTimeout(function(){c.remove("emi-wait")},7000)}}catch(e){}`:''}})(document,location)`;
const url=u=>ORIGIN+(u==='/'?'/':u),OG={home:'home',comunicazione:'consulenza',policy:'public-policy',formazione:'institute',chiSiamo:'chi-siamo',privacy:'home',cookie:'home'};
const doc=(p,L,m,body)=>`<!doctype html>
<html lang="${L}" class="emi-home emi-first">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.desc)}">
<meta name="robots" content="${p.legal?'noindex,follow':'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'}">
<link rel="canonical" href="${url(p[L])}">
<link rel="alternate" hreflang="it" href="${url(p.it)}">
<link rel="alternate" hreflang="en" href="${url(p.en)}">
<link rel="alternate" hreflang="x-default" href="${url(p.it)}">
<meta name="author" content="European Management Institute S.r.l.">
<meta name="theme-color" content="#030812">
<meta property="og:type" content="website">
<meta property="og:site_name" content="European Management Institute">
<meta property="og:locale" content="${L==='it'?'it_IT':'en_GB'}">
<meta property="og:locale:alternate" content="${L==='it'?'en_GB':'it_IT'}">
<meta property="og:title" content="${esc(m.title)}">
<meta property="og:description" content="${esc(m.desc)}">
<meta property="og:url" content="${url(p[L])}">
<meta property="og:image" content="${ORIGIN}/og/${OG[p.key]}-${L}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(m.h1||'European Management Institute')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-96.png" type="image/png" sizes="96x96">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/montserrat-latin-500-normal-DRFEGfly.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/montserrat-latin-400-normal-BLhwKU8k.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2" as="font" type="font/woff2" crossorigin>
<script>${boot(p.key==='home')}</script>
<link rel="stylesheet" href="/assets/${names['index-tfmr8bnE.css']}">
<link rel="stylesheet" href="/assets/${names['porthole-extras.css']}">
<script defer src="/assets/${names['porthole-ships.js']}"></script>
<script defer src="/assets/${names['page-scenes.js']}"></script>
<script defer src="/assets/${names['ppi-anim.js']}"></script>
<link rel="modulepreload" href="/assets/${names[MAIN]}" fetchpriority="low">
<script type="module">let v=0;const go=()=>{v||(v=1,import("/assets/${names[MAIN]}"))};requestAnimationFrame(()=>setTimeout(go,0));setTimeout(go,1500)</script>
${m.ld?`<script type="application/ld+json">${JSON.stringify(m.ld).replace(/</g,'\\u003c')}</script>\n`:''}</head>
<body>
<div id="root">${body}</div>
</body>
</html>
`;
const put=(u,html)=>{const b=u==='/'?'':u.slice(1);if(!b)return W('index.html',html);W(b+'.html',html);W(b+'/index.html',html)};
for(const p of PAGES)for(const L of ['it','en'])put(p[L],doc(p,L,{title:'EMI',desc:''},''));

/* 4. istantanea di ogni pagina: e quello che leggono i motori di ricerca */
const s=await serve(out,4401),b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),data={},cards=[];
for(const L of ['it','en'])for(const p of PAGES){
  const c=await b.newContext({viewport:{width:1280,height:900}}),t=await c.newPage(),errs=[];t.on('pageerror',e=>errs.push(e.message));
  await t.addInitScript(()=>{window.__EMI_SNAP__=true;try{sessionStorage.setItem('emi-entered','0')}catch{}});
  await t.goto('http://127.0.0.1:4401'+p[L],{waitUntil:'load'});await t.waitForSelector('#contenuto h1');await t.waitForTimeout(1500);
  const r=await t.evaluate(()=>{const q=s=>[...document.querySelectorAll(s)],x=e=>e.textContent.replace(/\s+/g,' ').trim(),h=document.querySelector('#contenuto h1'),em=h.querySelector('em'),pre=[],post=[];let k=0;for(const n of h.childNodes){if(n===em){k=1;continue}(k?post:pre).push(n.textContent)}
    const R=document.getElementById('root').cloneNode(true);R.querySelectorAll('.s-gate,.s-curtain,.s-progress,.s-cursor,script').forEach(n=>n.remove());R.querySelectorAll('.s-scrub').forEach(n=>n.style.setProperty('--p','1'));R.querySelectorAll('canvas').forEach(n=>{n.removeAttribute('width');n.removeAttribute('height')});
    return {title:document.title,desc:document.querySelector('meta[name=description]').content,lang:document.documentElement.lang,h1:x(h),h:[pre.join(''),em?em.textContent:'',post.join('')],
      serv:q('.emi-serv .s-block-title').map(e=>[x(e),x((e.parentElement.querySelector('.emi-ppi-p,p')||e))]),ppi:q('.emi-ppi:not(.emi-serv) .emi-ppi-row .s-block-title').map(e=>[x(e),x((e.parentElement.querySelector('.emi-ppi-p,p')||e))]),corsi:q('.s-finder-res li').map(e=>[x(e.querySelector('h3')),x(e.querySelector('span:last-child'))]),team:q('.emi-team li').map(e=>[x(e.querySelector('strong')),x(e.querySelector('.emi-team-kicker')),x(e.querySelector('.emi-team-desc')||e)]),
      html:R.innerHTML,links:q('a[href]').map(a=>a.getAttribute('href')),heads:q('#contenuto h1,#contenuto h2,#contenuto h3').map(e=>e.tagName+' '+x(e))}});
  if(errs.length)throw Error(p[L]+' '+errs.join(' | '));if(r.lang!==L)throw Error('lingua '+p[L]);
  r.html=r.html.split('http://127.0.0.1:4401').join('');data[p.key+L]=r;await c.close();
  if(!p.legal)cards.push({home:p.key==='home',file:`${OG[p.key]}-${L}.jpg`,k:p.name&&!r.h1.toLowerCase().includes(p.name[L].toLowerCase())?p.name[L]:'',h:r.h})}
await b.close();s.close();

/* 5. dati strutturati e pagine definitive */
for(const L of ['it','en'])for(const p of PAGES){const r=data[p.key+L],u=url(p[L]),home=data['home'+L],desc=r.desc.length>170?r.desc.slice(0,157).replace(/\s+\S*$/,'')+'…':r.desc;let ld=null;
  if(!p.legal){const site={'@type':'WebSite','@id':ORIGIN+'/#website',url:ORIGIN+'/',name:'European Management Institute',alternateName:['EMI','European Management'],inLanguage:['it','en'],publisher:{'@id':ORG['@id']}};
    const page={'@type':p.key==='chiSiamo'?'AboutPage':'WebPage','@id':u+'#webpage',url:u,name:r.title,description:desc,inLanguage:L,isPartOf:{'@id':site['@id']},about:{'@id':ORG['@id']},primaryImageOfPage:{'@type':'ImageObject',url:`${ORIGIN}/og/${OG[p.key]}-${L}.jpg`,width:1200,height:630},dateModified:DAY};
    const org={...ORG,description:home.desc};if(p.key==='chiSiamo')org.employee=r.team.map(([n,j,d])=>({'@type':'Person',name:n.replace(/^(Dott\.ssa|Dott\.|Dr)\s+/,''),jobTitle:j,description:d,worksFor:{'@id':ORG['@id']},...(/Bazzanella/.test(n)?{url:'https://lucabazzanella.it/',sameAs:['https://lucabazzanella.it/','https://www.linkedin.com/in/luca-bazzanella-b08037b7/','https://x.com/LucaBazzanella']}:{})}));
    const g=[org,site,page];if(p.key==='home')PAGES.filter(x=>!x.legal&&x.key!=='home').forEach((x,i)=>g.push({'@type':'SiteNavigationElement','@id':`${u}#nav-${i+1}`,position:i+1,name:x.name[L],url:url(x[L])}));if(p.key!=='home'){g.push({'@type':'BreadcrumbList','@id':u+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:url(PAGES[0][L])},{'@type':'ListItem',position:2,name:p.name[L],item:u}]});page.breadcrumb={'@id':u+'#breadcrumb'}}
    const S=p.key==='comunicazione'?r.serv:p.key==='policy'?r.ppi:p.key==='formazione'?r.corsi:[];S.forEach(([n,d],i)=>g.push({'@type':'Service','@id':`${u}#servizio-${i+1}`,name:n,description:d,serviceType:p.name[L],provider:{'@id':ORG['@id']},url:u}));
    ld={'@context':'https://schema.org','@graph':g}}
  put(p[L],doc(p,L,{title:r.title,desc,h1:r.h1,ld},r.html))}

/* 6. immagini per i social, mappa del sito, vecchi indirizzi, 404 */
await social(out,path.join(src,'assets'),cards);
W('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${PAGES.filter(p=>!p.legal).flatMap(p=>['it','en'].map(L=>`  <url>\n    <loc>${url(p[L])}</loc>\n    <lastmod>${DAY}</lastmod>\n    <priority>${p.prio}</priority>\n    <xhtml:link rel="alternate" hreflang="it" href="${url(p.it)}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${url(p.en)}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${url(p.it)}"/>\n  </url>`)).join('\n')}\n</urlset>\n`);
W('robots.txt',`User-agent: *\nAllow: /\n\n# Assistenti e motori di ricerca basati su intelligenza artificiale: benvenuti (riassunto in /llms.txt)\n${['GPTBot','OAI-SearchBot','ChatGPT-User','ClaudeBot','Claude-SearchBot','Claude-User','PerplexityBot','Perplexity-User','Google-Extended','Applebot-Extended','Bingbot','CCBot','Meta-ExternalAgent','MistralAI-User'].map(x=>'User-agent: '+x).join('\n')}\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);W('llms.txt',fs.readFileSync(new URL('./llms.txt',import.meta.url),'utf8'));
W('site.webmanifest',JSON.stringify({name:'European Management Institute',short_name:'EMI',start_url:'/',display:'browser',background_color:'#030812',theme_color:'#030812',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/icon-512.png',sizes:'512x512',type:'image/png'}]},null,1));
for(const [a,t] of Object.entries(REDIRECTS)){const h=`<!doctype html>\n<html lang="it"><head><meta charset="utf-8"><title>European Management Institute</title><link rel="canonical" href="${ORIGIN+t.replace(/#.*/,'')}"><meta http-equiv="refresh" content="0; url=${t}"><script>location.replace(${JSON.stringify(t)}+(${JSON.stringify(t)}.indexOf("#")<0?location.hash:""))</script></head><body><p>La pagina si trova ora qui: <a href="${t}">europeanmanagement.eu${t}</a></p></body></html>\n`;W(a.slice(1)+'.html',h);W(a.slice(1)+'/index.html',h)}
const nf=fs.readFileSync(new URL('./404.html',import.meta.url),'utf8');W('404.html',nf.replace('{BASE}',names['index-tfmr8bnE.css']));
W('CNAME','europeanmanagement.eu\n');W('.nojekyll','');W(INDEXNOW+'.txt',INDEXNOW);
fs.writeFileSync(path.join(path.dirname(out),'controllo-pagine.json'),JSON.stringify(Object.fromEntries(Object.entries(data).map(([k,v])=>[k,{title:v.title,desc:v.desc,h1:v.h1,heads:v.heads,links:[...new Set(v.links)],kb:Math.round(v.html.length/1024)}])),null,1));
let tot=0;(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);e.isDirectory()?w(f):tot+=fs.statSync(f).size}})(out);console.log('sito pronto:',(tot/1e6).toFixed(2),'MB');for(const n of Object.values(names))console.log(' ',n,Math.round(fs.statSync(path.join(A,n)).size/1024),'KB');
