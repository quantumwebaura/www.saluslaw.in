import fs from 'node:fs';
import {createCanvas, DOMMatrix, ImageData, Path2D} from '@napi-rs/canvas';
Object.assign(globalThis,{DOMMatrix,ImageData,Path2D});
const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs');
const doc=await pdfjs.getDocument({data:new Uint8Array(fs.readFileSync('Brand Guidelines - SalusLaw.pdf')),useSystemFonts:true}).promise;
let text='';
for(let n=1;n<=doc.numPages;n++){
 const page=await doc.getPage(n); const content=await page.getTextContent(); text+=`\n--- PAGE ${n} ---\n`+content.items.map(x=>x.str).join(' ');
 const viewport=page.getViewport({scale:1}); const canvas=createCanvas(viewport.width,viewport.height);
 await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
 fs.writeFileSync(`reference/brand-${n}.png`,canvas.toBuffer('image/png'));
}
fs.writeFileSync('reference/brand-text.txt',text); console.log(text);
