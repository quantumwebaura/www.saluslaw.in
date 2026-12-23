ArrayBuffer.prototype.transferToFixedLength ??= function(n){return this.slice(0,n ?? this.byteLength)}; ArrayBuffer.prototype.transfer ??= ArrayBuffer.prototype.transferToFixedLength;
Promise.withResolvers ??= function(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
import fs from 'node:fs';
import {createCanvas, DOMMatrix, ImageData, Path2D} from '@napi-rs/canvas';
Object.assign(globalThis,{DOMMatrix,ImageData,Path2D});
const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs');
const doc=await pdfjs.getDocument({data:new Uint8Array(fs.readFileSync('C:/Users/pc/Downloads/Brand Guidelines - SalusLaw.pdf')),fontExtraProperties:true,disableFontFace:true}).promise;
fs.mkdirSync('tmp/pdfs',{recursive:true});
for(const n of [5,6,7,9]){
 const page=await doc.getPage(n);const content=await page.getTextContent();console.log('PAGE',n,content.items.map(x=>x.str).join(' '));
 const viewport=page.getViewport({scale:.7});const canvas=createCanvas(viewport.width,viewport.height);
 await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;fs.writeFileSync(`reference/pdf-review-${n}.png`,canvas.toBuffer('image/png'));
 const ops=await page.getOperatorList();const fonts=[...new Set(ops.argsArray.filter((a,i)=>ops.fnArray[i]===pdfjs.OPS.setFont).map(a=>a[0]))];
 for(const id of fonts){const f=page.commonObjs.get(id);console.log('FONT',id,f.name, f.data?.length,Object.keys(f).join(','));if(f.data)fs.writeFileSync(`tmp/pdfs/${f.name.replaceAll('/','_')}.otf`,f.data);}
}


import fontkit from 'next/dist/compiled/@next/font/dist/fontkit/index.js';
console.log('fontkit',Object.keys(fontkit));
const font=fontkit.default(fs.readFileSync('tmp/pdfs/RDLLUV+BrillanteVar-Regular.otf'));
console.log('CHARSET',font.characterSet);
for(const c of 'SALUSLAW')console.log('GLYPH',c,font.glyphForCodePoint(c.codePointAt(0)).id);

for(const code of font.characterSet){const g=font.glyphForCodePoint(code);console.log('MAP',code,g.id,g.name,g.bbox);}
console.log('NONEMPTY');for(let i=1;i<font.numGlyphs;i++){const g=font.getGlyph(i);if(g.path.commands.length)console.log(i,g.path.commands.length);}
