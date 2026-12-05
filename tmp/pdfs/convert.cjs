const fs = require('fs');
const http = require('http');
const path = require('path');
const base = 'C:/Users/arthu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const {chromium} = require(base + '/playwright');
const html = `<!doctype html><html><head><link rel="stylesheet" href="/lib/web/pdf_viewer.css"><style>
html,body{margin:0;padding:0;background:white} .sheet{position:relative;break-after:page;overflow:hidden;} .sheet:last-child{break-after:auto} .xfaLayer{position:absolute;inset:0} @page{size:A4;margin:0} input,textarea,select{background:white!important} *{print-color-adjust:exact!important}
</style></head><body><script type="module">
import * as pdfjs from '/lib/build/pdf.mjs';
pdfjs.GlobalWorkerOptions.workerSrc='/lib/build/pdf.worker.mjs';
try {
const doc=await pdfjs.getDocument({url:'/source.pdf',enableXfa:true,standardFontDataUrl:'/lib/standard_fonts/'}).promise;
window.info={pages:doc.numPages,xfa:doc.isPureXfa};
for(let i=1;i<=Math.min(3,doc.numPages);i++){
 const page=await doc.getPage(i); await page.getOperatorList(); const vp=page.getViewport({scale:96/72});
 const sheet=document.createElement('div'); sheet.className='sheet'; sheet.style.width=vp.width+'px';sheet.style.height=vp.height+'px';document.body.append(sheet);
 const div=document.createElement('div');sheet.append(div);
 const xfa=await page.getXfa();
 pdfjs.XfaLayer.render({div,xfaHtml:xfa,viewport:vp.clone({dontFlip:true}),annotationStorage:doc.annotationStorage,intent:'print',linkService:{addLinkAttributes(){}}});
}
await document.fonts.ready;
const heading=[...document.querySelectorAll('span,p,div')].find(e=>e.textContent.trim()==="DEMANDE D'OCTROI D'UN CONGE-FORMATION" && ![...e.children].some(c=>c.textContent.trim()===e.textContent.trim()));
if(heading){heading.style.position='relative';heading.style.top='20px';}
window.ready=true;
}catch(e){window.err=String(e);}
</script></body></html>`;
(async()=>{
const server=http.createServer((req,res)=>{let file;
 if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html);return;}
 if(req.url==='/source.pdf')file='C:/dev/master2/telechargements/conge-formation-salarie-demande-FR.pdf';
 else if(req.url==='/final.pdf')file='C:/dev/master2/telechargements/conge_formation_Arthur_Walter_a_completer.pdf';
 else if(req.url.startsWith('/lib/'))file=path.join(base,'pdfjs-dist',decodeURIComponent(req.url.slice(5)));
 else {res.statusCode=404;res.end();return;}
 try{res.setHeader('Content-Type',file.endsWith('.mjs')?'text/javascript':file.endsWith('.css')?'text/css':'application/octet-stream');res.end(fs.readFileSync(file));}catch(e){res.statusCode=404;res.end(String(e));}
});await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{browser=await chromium.launch({headless:true,channel:'msedge'});const page=await browser.newPage({viewport:{width:900,height:1200}});
page.on('console',m=>console.log(m.type(),m.text()));page.on('pageerror',e=>console.log(String(e)));
await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.ready||window.err,{timeout:60000});
console.log(await page.evaluate(()=>({info:window.info,err:window.err,text:document.body.innerText.slice(0,300)})));
if(await page.evaluate(()=>window.err))throw Error(await page.evaluate(()=>window.err));
await page.evaluate(()=>{
 const set=(id,v)=>{const el=document.querySelector('[fieldid="'+id+'"]');if(!el)throw Error(id);el.value=v;};
 set('field6186','WALTER');set('field6210','Arthur');set('field6339',"19 rue de l’École des Mines");set('field6363','Thionville');
 set('field6387','57100');set('field6668','06 70 21 92 17');set('field6693','arthur.walter5799@gmail.com');
 document.querySelector('[fieldid="field6290"]').checked=true;
 if(!document.querySelector('[fieldid="field6290"]').checked)throw Error('Case M non cochée');
 const country=document.querySelector('[fieldid="field6413"]');const option=[...country.options].find(o=>o.textContent==='France');country.value=option.value;
 set('field6743','Master 2 Informatique — Data Sciences (DSICS)');
 set('field6764','03/10/2026');set('field6794','25/09/2027');
 set('field6917','03/10/2026');set('field6947','25/09/2027');
 const hours=[...document.querySelectorAll('input')].find(e=>e.parentElement.textContent.includes('Durée effective'));if(!hours)throw Error('Champ durée introuvable');hours.value='330';
 set('field6863','');set('field6883','13');set('field7427','Inetum Luxembourg');
 for(const el of [...document.querySelectorAll('input[type="text"],textarea,select')]){
  const d=document.createElement('div');d.className=el.className;d.style.cssText=el.style.cssText;d.style.display='block';d.style.whiteSpace='pre-wrap';d.style.overflow='hidden';d.style.color='black';
  d.textContent=el.tagName==='SELECT'?el.selectedOptions[0]?.textContent||'':el.value;el.replaceWith(d);
 }
});
await page.pdf({path:'C:/dev/master2/telechargements/conge_formation_Arthur_Walter_a_completer.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
await page.screenshot({path:'C:/dev/master2/tmp/pdfs/preview.png',fullPage:true});
await page.evaluate(async()=>{
 const pdfjs=await import('/lib/build/pdf.mjs');const doc=await pdfjs.getDocument({url:'/final.pdf'}).promise;
 document.body.replaceChildren();
 for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i);const v=p.getViewport({scale:1.2});const c=document.createElement('canvas');c.width=v.width;c.height=v.height;c.style.display='block';document.body.append(c);await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;}
});
await page.screenshot({path:'C:/dev/master2/tmp/pdfs/final-render.png',fullPage:true});
}finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
