const fs=require('fs'),http=require('http'),path=require('path');
const base='C:/Users/arthu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const {chromium}=require(base+'/playwright');
const files={justificatifs:'C:/dev/master2/telechargements/Justificatifs_CIF_Arthur_Walter_attestation_et_planning.pdf'};
(async()=>{
const server=http.createServer((q,r)=>{try{if(q.url==='/'){r.setHeader('Content-Type','text/html');r.end('<html><body style="margin:0;background:white"></body></html>');return;}
const f=q.url.startsWith('/lib/')?path.join(base,'pdfjs-dist',q.url.slice(5)):files[q.url.slice(1)];
r.setHeader('Content-Type',f.endsWith('.mjs')?'text/javascript':'application/pdf');r.end(fs.readFileSync(f));}catch(e){r.statusCode=404;r.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
try{b=await chromium.launch({headless:true,channel:'msedge'});const p=await b.newPage({viewport:{width:800,height:1100}});
for(const key of Object.keys(files)){await p.goto('http://127.0.0.1:'+server.address().port);const info=await p.evaluate(async key=>{const pdf=await import('/lib/build/pdf.mjs');pdf.GlobalWorkerOptions.workerSrc='/lib/build/pdf.worker.mjs';const d=await pdf.getDocument('/'+key).promise;
for(let i=1;i<=d.numPages;i++){const pg=await d.getPage(i),v=pg.getViewport({scale:1.15}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;c.style.display='block';document.body.append(c);await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;}return d.numPages;},key);
for(let i=0;i<info;i++)await p.locator('canvas').nth(i).screenshot({path:'C:/dev/master2/tmp/pdfs/'+key+'-'+(i+1)+'.png'});console.log(key,info,'pages vérifiées');}
}finally{if(b)await b.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
