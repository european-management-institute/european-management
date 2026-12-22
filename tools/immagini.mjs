// Icone del sito e immagini di anteprima per i social (1200x630), nello stile del sito
import fs from 'node:fs'; import path from 'node:path'; import {createRequire} from 'node:module'; import {execSync} from 'node:child_process';
const require=createRequire(import.meta.url),G=execSync('npm root -g').toString().trim(),{chromium}=require(G+'/playwright'),sharp=require(G+'/sharp');
export const MARK="M 269.457031 389.5625 C 202.902344 389.5625 148.757812 335.414062 148.757812 268.859375 C 148.757812 202.304688 202.902344 148.15625 269.457031 148.15625 C 293.433594 148.15625 315.78125 155.214844 334.585938 167.316406 L 233.042969 268.859375 L 334.585938 370.402344 C 315.78125 382.507812 293.433594 389.5625 269.457031 389.5625 M 389.683594 258.460938 L 272.863281 258.460938 L 351.1875 180.132812 C 372.734375 200 387.035156 227.585938 389.683594 258.460938 M 351.1875 357.585938 L 272.863281 279.261719 L 389.683594 279.261719 C 387.035156 310.132812 372.734375 337.722656 351.1875 357.585938 M 410.960938 268.859375 C 410.960938 228.070312 393.59375 191.28125 365.890625 165.433594 L 385.132812 146.1875 L 370.425781 131.480469 L 349.589844 152.316406 C 326.789062 136.589844 299.1875 127.355469 269.457031 127.355469 C 191.433594 127.355469 127.953125 190.832031 127.953125 268.859375 C 127.953125 346.886719 191.433594 410.367188 269.457031 410.367188 C 299.1875 410.367188 326.789062 401.128906 349.589844 385.40625 L 371.503906 407.316406 L 386.210938 392.609375 L 365.890625 372.289062 C 393.59375 346.441406 410.960938 309.648438 410.960938 268.859375";
const icon=(bg,fg,r,pad)=>{const k=286+pad*2,o=126-pad;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o} ${o} ${k} ${k}"><rect x="${o}" y="${o}" width="${k}" height="${k}" rx="${k*r}" fill="${bg}"/><path fill="${fg}" fill-rule="evenodd" d="${MARK}"/></svg>`};
export async function icons(out){
  const nav=icon('#0d1e36','#fff',.2,46),full=icon('#0d1e36','#fff',0,70),logo=icon('#ffffff','#0d1e36',0,40);
  fs.writeFileSync(path.join(out,'favicon.svg'),nav);
  const png=(svg,n)=>sharp(Buffer.from(svg),{density:300}).resize(n,n).png({compressionLevel:9}).toBuffer();
  fs.writeFileSync(path.join(out,'apple-touch-icon.png'),await png(full,180));
  fs.writeFileSync(path.join(out,'icon-192.png'),await png(full,192)); fs.writeFileSync(path.join(out,'icon-512.png'),await png(full,512));
  fs.writeFileSync(path.join(out,'favicon-96.png'),await png(nav,96)); fs.writeFileSync(path.join(out,'logo-emi.png'),await png(logo,512));
  // favicon.ico con dentro 16, 32 e 48 px
  const im=await Promise.all([16,32,48].map(n=>png(nav,n))),head=Buffer.alloc(6+16*im.length); head.writeUInt16LE(1,2); head.writeUInt16LE(im.length,4); let off=head.length;
  im.forEach((b,i)=>{const n=[16,32,48][i],p=6+16*i; head[p]=n; head[p+1]=n; head.writeUInt16LE(1,p+4); head.writeUInt16LE(32,p+6); head.writeUInt32LE(b.length,p+8); head.writeUInt32LE(off,p+12); off+=b.length});
  fs.writeFileSync(path.join(out,'favicon.ico'),Buffer.concat([head,...im]));
}
export async function social(out,assets,cards){
  fs.mkdirSync(path.join(out,'og'),{recursive:true}); const f=n=>'data:font/woff2;base64,'+fs.readFileSync(path.join(assets,n)).toString('base64');
  const css=`@font-face{font-family:M;font-weight:500;src:url(${f('montserrat-latin-500-normal-DRFEGfly.woff2')})}@font-face{font-family:M;font-weight:600;src:url(${f('montserrat-latin-600-normal-UVxSCcoG.woff2')})}@font-face{font-family:C;font-style:italic;src:url(${f('cormorant-garamond-latin-500-italic-Y14P-dkT.woff2')})}
  *{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(900px 700px at 84% 48%,#14294a 0,#081428 46%,#030812 100%);color:#fff;font-family:M;position:relative}
  .r{position:absolute;right:-165px;top:45px;width:540px;height:540px;filter:drop-shadow(0 0 22px rgba(243,194,178,.45))}.r path{fill:rgba(243,194,178,.09);stroke:#eab6a5;stroke-width:1.6}
  .b{position:absolute;left:72px;top:60px;display:flex;align-items:center;gap:20px;font-weight:600;font-size:21px;letter-spacing:.13em;text-transform:uppercase}.b svg{width:58px;height:58px}
  .t{position:absolute;left:72px;top:176px;width:735px;height:330px;display:flex;flex-direction:column;justify-content:center}.k{font-weight:600;font-size:19px;letter-spacing:.2em;text-transform:uppercase;color:#eab6a5;margin-bottom:20px}
  h1{font-weight:500;letter-spacing:.03em;text-transform:uppercase;line-height:1.14}h1 em{font-family:C;font-style:italic;color:#f0c1b1;letter-spacing:0;font-size:1.1em}
  .u{position:absolute;left:72px;bottom:56px;font-weight:500;font-size:21px;color:#c5cedb;display:flex;align-items:center;gap:18px}.u i{width:54px;height:2px;background:#b0543f}`;
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630}});
  for(const c of cards){const L=c.h.join('').length,z=L<42?56:L<55?50:L<72?46:L<95?41:37;
    await p.setContent(`<style>${css}</style><svg class="r" viewBox="120 120 298 298"><path fill-rule="evenodd" d="${MARK}"/></svg><div class="b"><svg viewBox="126 126 286 286"><path fill="#fff" fill-rule="evenodd" d="${MARK}"/></svg>European Management Institute</div><div class="t">${c.k?`<div class="k">${c.k}</div>`:''}<h1 style="font-size:${z}px">${c.h[0]}<em${c.k===""&&c.home?' style="display:block"':""}>${c.h[1]}</em>${c.h[2]}</h1></div><div class="u"><i></i>europeanmanagement.eu</div>`);
    await p.evaluate(()=>document.fonts.ready); const png=await p.screenshot(); await sharp(png).jpeg({quality:86,mozjpeg:true}).toFile(path.join(out,'og',c.file))}
  await b.close();
}
