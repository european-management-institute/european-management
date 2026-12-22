// Avvisa i motori di ricerca che aderiscono a IndexNow (Bing, Yandex, Seznam e altri) delle pagine pubblicate
import {ORIGIN,PAGES,INDEXNOW} from './pagine.mjs';
const urlList=PAGES.filter(p=>!p.legal).flatMap(p=>[p.it,p.en]).map(u=>ORIGIN+u);
try{const r=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'content-type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(ORIGIN).hostname,key:INDEXNOW,keyLocation:`${ORIGIN}/${INDEXNOW}.txt`,urlList}),signal:AbortSignal.timeout(30000)});console.log(`IndexNow: risposta ${r.status} per ${urlList.length} pagine`,(await r.text()).slice(0,200))}catch(e){console.log('IndexNow non raggiungibile:',e.message)}
