// Exact-source background matting: no resampling, tracing, generated typography,
// or repositioning. Local foreground/background estimates recover edge alpha.
import fs from 'node:fs';
import {createCanvas,loadImage} from '@napi-rs/canvas';
const input='C:/Users/pc/Downloads/Elegant SALUS LAW Monogram Logo.png';
const output='public/brand/salus-horizontal-complete.png';
const img=await loadImage(input),canvas=createCanvas(img.width,img.height),ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
const raw=ctx.getImageData(0,0,canvas.width,canvas.height),source=raw.data.slice(),w=canvas.width,h=canvas.height;
const background=(i)=>source[i]>190&&source[i+1]>185&&source[i+2]>175&&source[i]-source[i+1]<12;
const foreground=(i)=>source[i]<110&&source[i+1]<90&&source[i+2]<80;
let left=w,top=h,right=0,bottom=0,solidPixels=0;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=(y*w+x)*4;
 if(background(i)){raw.data[i+3]=0;continue;}
 let alpha=1;
 if(foreground(i)){solidPixels++;}
 else {
  const bg=[0,0,0],fg=[0,0,0];let bw=0,fw=0;
  for(let dy=-8;dy<=8;dy++)for(let dx=-8;dx<=8;dx++){
   const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;
   const j=(ny*w+nx)*4,weight=1/(1+dx*dx+dy*dy);
   if(background(j)){for(let c=0;c<3;c++)bg[c]+=source[j+c]*weight;bw+=weight;}
   if(foreground(j)){for(let c=0;c<3;c++)fg[c]+=source[j+c]*weight;fw+=weight;}
  }
  if(!fw){raw.data[i+3]=0;continue;}
  for(let c=0;c<3;c++){bg[c]=bw?bg[c]/bw:[220,216,207][c];fg[c]/=fw;}
  let numerator=0,denominator=0;for(let c=0;c<3;c++){numerator+=(source[i+c]-bg[c])*(fg[c]-bg[c]);denominator+=(fg[c]-bg[c])**2;}
  alpha=Math.max(0,Math.min(1,numerator/denominator));
  if(alpha<.018){raw.data[i+3]=0;continue;}
  for(let c=0;c<3;c++)raw.data[i+c]=Math.round(Math.max(0,Math.min(255,(source[i+c]-(1-alpha)*bg[c])/alpha)));
 }
 raw.data[i+3]=Math.round(alpha*255);
 if(raw.data[i+3]>0){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);}
}
// Crop the empty exterior only; retain every logo pixel at its source location.
left=Math.max(0,left-3);top=Math.max(0,top-3);right=Math.min(w,right+3);bottom=Math.min(h,bottom+3);
ctx.putImageData(raw,0,0);const crop=createCanvas(right-left,bottom-top);crop.getContext('2d').putImageData(ctx.getImageData(left,top,right-left,bottom-top),0,0);
fs.writeFileSync(output,crop.toBuffer('image/png'));
let alteredSolid=0;for(let i=0;i<source.length;i+=4)if(foreground(i))for(let c=0;c<4;c++)if(raw.data[i+c]!==source[i+c]){alteredSolid++;break;}
const report={source:input,output,sourceSize:[w,h],crop:[left,top,right,bottom],outputSize:[right-left,bottom-top],preservedSolidPixels:solidPixels,alteredSolidPixels:alteredSolid};
fs.writeFileSync('reference/complete-logo-matting.json',JSON.stringify(report,null,2));console.log(report);
