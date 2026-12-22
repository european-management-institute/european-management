// Server locale che si comporta come GitHub Pages: /pagina -> pagina.html, cartelle con index.html, 404.html
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',ico:'image/x-icon',woff2:'font/woff2',xml:'application/xml',txt:'text/plain; charset=utf-8',webmanifest:'application/manifest+json',json:'application/json'};
export function serve(dir,port=4400){
  const file=p=>{try{return fs.statSync(p).isFile()}catch{return false}},folder=p=>{try{return fs.statSync(p).isDirectory()}catch{return false}};
  const s=http.createServer((q,r)=>{
    let u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(dir,path.normalize(u)),code=200;
    if(!f.startsWith(path.resolve(dir))){r.writeHead(403);return r.end()}
    if(u.endsWith('/')) f=path.join(f,'index.html');
    else if(!file(f)){ if(file(f+'.html')) f+='.html'; else if(folder(f)){r.writeHead(301,{location:u+'/'});return r.end()} }
    if(!file(f)){f=path.join(dir,'404.html');code=404;if(!file(f)){r.writeHead(404);return r.end('404')}}
    const e=path.extname(f).slice(1); let b=fs.readFileSync(f); const h={'content-type':T[e]||'application/octet-stream','cache-control':'max-age=600'};
    if(/html|js|css|svg|xml|txt|json|webmanifest/.test(e)&&/gzip/.test(q.headers['accept-encoding']||'')){b=zlib.gzipSync(b);h['content-encoding']='gzip'}
    h['content-length']=b.length; r.writeHead(code,h); r.end(q.method==='HEAD'?undefined:b)});
  return new Promise(ok=>s.listen(port,'127.0.0.1',()=>ok(s)));
}
if(process.argv[1]&&process.argv[1].endsWith('server.mjs')){await serve(path.resolve(process.argv[2]||'site'),+(process.argv[3]||4400));console.log('http://127.0.0.1:'+(process.argv[3]||4400))}
