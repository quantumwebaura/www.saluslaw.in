import fs from 'node:fs';
import {createCanvas,loadImage} from '@napi-rs/canvas';
const dir='public/brand/logo/Salus Law Logo SVG';
const files=fs.readdirSync(dir);
const canvas=createCanvas(1000,900),ctx=canvas.getContext('2d');
for(let i=0;i<files.length;i++){
 const svg=fs.readFileSync(`${dir}/${files[i]}`,'utf8');
 console.log(files[i],svg.match(/viewBox="[^"]+/)?.[0],[...new Set(svg.match(/#[0-9a-f]{6}/gi))]);
 const x=(i%3)*333,y=Math.floor(i/3)*300;ctx.fillStyle=files[i].includes('Ivory')?'#34211B':'#DCD8CF';ctx.fillRect(x,y,333,300);
 const im=await loadImage(Buffer.from(svg));const scale=Math.min(230/im.width,220/im.height);ctx.drawImage(im,x+(333-im.width*scale)/2,y+20,im.width*scale,im.height*scale);ctx.fillStyle=files[i].includes('Ivory')?'#DCD8CF':'#34211B';ctx.font='14px sans-serif';ctx.fillText(files[i],x+15,y+280);
}
fs.writeFileSync('reference/logo-suite-audit.png',canvas.toBuffer('image/png'));
