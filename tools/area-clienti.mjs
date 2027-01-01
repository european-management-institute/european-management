// Prepara l'area clienti: cifra una cartella in chiaro e scrive site/area-clienti
// Uso: EMI_UTENTE=... EMI_PASSWORD=... node tools/area-clienti.mjs <cartella in chiaro> [site/area-clienti]
// La cartella in chiaro, il login e la password NON vanno mai caricati nel repository: è pubblico.
// Per più clienti: EMI_ACCESSI='[["utente","password"],...]' al posto delle due variabili.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import {webcrypto as C} from 'node:crypto';
const [SRC,OUT]=[process.argv[2],process.argv[3]||'site/area-clienti'],ACCESSI=process.env.EMI_ACCESSI?JSON.parse(process.env.EMI_ACCESSI):[[process.env.EMI_UTENTE,process.env.EMI_PASSWORD]];
if(!SRC||!fs.existsSync(path.join(SRC,'index.html'))||ACCESSI.some(a=>!a[0]||!a[1])){console.error('Servono la cartella in chiaro, EMI_UTENTE e EMI_PASSWORD.');process.exit(1)}
const QUI=path.dirname(new URL(import.meta.url).pathname),te=new TextEncoder(),GIRI=1_500_000,caso=n=>C.getRandomValues(new Uint8Array(n)),b64=b=>Buffer.from(b).toString('base64');
const aes=(k,uso=['encrypt'])=>C.subtle.importKey('raw',k,'AES-GCM',false,uso);
const cifra=async(k,d,nome)=>{const iv=caso(12);return Buffer.concat([iv,Buffer.from(await C.subtle.encrypt({name:'AES-GCM',iv,additionalData:te.encode(nome)},k,d))])};
const DEK=caso(32),K=await aes(DEK),TIPI={webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml'};
// pagina, stile e codice in un solo pacco
const h=fs.readFileSync(path.join(SRC,'index.html'),'utf8'),corpo=/<body[^>]*>([\s\S]*)<\/body>/.exec(h)[1],js=[...corpo.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>fs.readFileSync(path.join(SRC,m[1]),'utf8'));
const css=[...h.matchAll(/<link rel="stylesheet" href="([^":]+)">/g)].map(m=>fs.readFileSync(path.join(SRC,m[1]),'utf8')).join('\n');
if(!js.length||!css)throw Error('pagina senza codice o senza stile');
const titolo=/<title>([^<]+)/.exec(h)[1],html=corpo.replace(/<script src="[^"]+"><\/script>\s*/g,'').replace(/<noscript>[\s\S]*?<\/noscript>/g,'');
const prima=(process.env.EMI_PRIMA||'').split(',').filter(Boolean),app=zlib.gzipSync(JSON.stringify({titolo,css,html,js,prima}),{level:9});
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(path.join(OUT,'c'),{recursive:true});fs.mkdirSync(path.join(OUT,'f'),{recursive:true});
const file={};let tot=0;const metti=async(nome,d,tipo)=>{const f=Buffer.from(caso(8)).toString('hex')+'.bin',x=await cifra(K,d,nome);fs.writeFileSync(path.join(OUT,'c',f),x);file[nome]=[f,tipo];tot+=x.length};
await metti('app',app,'application/gzip');
for(const e of fs.readdirSync(SRC,{recursive:true,withFileTypes:true})){if(!e.isFile())continue;const p=path.join(e.parentPath,e.name),n=path.relative(SRC,p).split(path.sep).join('/'),t=TIPI[path.extname(n).slice(1)];if(t)await metti(n,fs.readFileSync(p),t)}
for(const n of prima)if(!file[n])throw Error('manca '+n);
// serratura: una chiave a caso cifra i file, login e password aprono la chiave
const accessi=[];for(const [u,p] of ACCESSI){const sale=caso(16),base=await C.subtle.importKey('raw',te.encode(u.trim().toLowerCase()+'\u0000'+p.trim()),'PBKDF2',false,['deriveKey']),k=await C.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sale,iterations:GIRI},base,{name:'AES-GCM',length:256},false,['encrypt']);accessi.push({sale:b64(sale),chiave:b64(await cifra(k,DEK,'chiave'))})}
const D={giri:GIRI,accessi,indice:b64(await cifra(K,te.encode(JSON.stringify({file})),'indice'))};
// caratteri: stessi del sito, tenuti qui per non dipendere dai nomi generati
const CAR=[['Montserrat','normal',400,'montserrat-400'],['Montserrat','normal',500,'montserrat-500'],['Montserrat','normal',600,'montserrat-600'],['Cormorant Garamond','italic',500,'cormorant-500i'],['Cormorant Garamond','italic',600,'cormorant-600i']],cart=path.join(QUI,'caratteri-area');
for(const c of CAR)fs.copyFileSync(path.join(cart,c[3]+'.woff2'),path.join(OUT,'f',c[3]+'.woff2'));
const marchio=/<path fill="#fff"[^>]*d="([^"]+)"/.exec(fs.readFileSync(path.join(QUI,'../site/favicon.svg'),'utf8'))[1];
const pagina=fs.readFileSync(path.join(QUI,'area-clienti.html'),'utf8').replace('/*CARATTERI*/',CAR.map(([a,s,w,f])=>`@font-face{font-family:"${a}";font-style:${s};font-weight:${w};font-display:swap;src:url(f/${f}.woff2) format("woff2")}`).join('\n')).replace('<!--MARCHIO-->',`<svg viewBox="127 127 284 284" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${marchio}"/></svg>`).replace('/*SERRATURA*/null',()=>JSON.stringify(D));
fs.writeFileSync(path.join(OUT,'index.html'),pagina);console.log(`Area clienti pronta: ${Object.keys(file).length} file cifrati, ${(tot/1e6).toFixed(2)} MB, ${accessi.length} accesso/i.`);
