import {chromium,expect} from '@playwright/test';
import fs from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
const coefficients=JSON.parse(fs.readFileSync('reference/snake-background-analysis.json','utf8')).coefficients;
try {
  for(const width of [390,768,1440]) {
    const context=await browser.newContext({viewport:{width,height:width<768?844:1000}});
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://localhost:3102');
    await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.2);
    const review=await page.evaluate(async coefficients=>{
      const video=document.querySelector('video'),canvas=document.querySelector('.salus-intro-backdrop'),stage=document.querySelector('.salus-intro-stage');
      const gl=canvas.getContext('webgl');if(!gl)throw Error('No compositor');
      const pixel=(x,y)=>{const rgb=new Uint8Array(4);gl.readPixels(Math.round(x),canvas.height-1-Math.round(y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgb);return Array.from(rgb).slice(0,3);};
      video.pause();
      const previous=stage.getAttribute('style');stage.style.cssText='position:fixed;left:0;top:0;translate:none;width:1024px;height:592px';
      window.dispatchEvent(new Event('resize'));video.dispatchEvent(new Event('timeupdate'));
      const raw=document.createElement('canvas');raw.width=canvas.width;raw.height=canvas.height;
      const ctx=raw.getContext('2d');ctx.drawImage(video,128,64,1024,592,0,0,1024,592);
      const differences=[];
      for(const x of [40,140,240,340])for(const y of [100,250,400,550]) {
        const original=ctx.getImageData(x,y,1,1).data,out=pixel(x,y);
        for(let c=0;c<3;c++)differences.push(Math.abs(original[c]-out[c]));
      }
      if(previous===null)stage.removeAttribute('style');else stage.setAttribute('style',previous);
      window.dispatchEvent(new Event('resize'));
      raw.width=1280;raw.height=720;
      const isBackground=(x,y,r)=>{
        const px=128+(x+.5-r.x)/r.width*1024,py=64+(y+.5-r.y)/r.height*592;
        for(const ox of [-2,0,2])for(const oy of [-2,0,2]) {
          const sx=Math.max(0,Math.min(1279,Math.round(px)+ox)),sy=Math.max(0,Math.min(719,Math.round(py)+oy));
          const rgb=ctx.getImageData(sx,sy,1,1).data,nx=(sx-640)/640,ny=(sy-360)/360;
          const terms=[1,nx,ny,nx*nx,nx*ny,ny*ny,nx**3,nx*nx*ny,nx*ny*ny,ny**3,nx**4,nx**3*ny,nx*nx*ny*ny,nx*ny**3,ny**4];
          for(let ch=0;ch<3;ch++)if(Math.abs(rgb[ch]-coefficients.reduce((sum,c,i)=>sum+c[ch]*terms[i],0))>=8)return false;
        }
        return true;
      };
      const review={sourceError:{max:Math.max(...differences),mean:differences.reduce((s,v)=>s+v,0)/differences.length},samples:[],captures:[]};
      let last=-1,capture=0;
      await video.play();
      await new Promise((resolve,reject)=>{
        const started=performance.now();
        const sample=()=>{
          const t=video.currentTime;
          if(t-last>=.4) {
            last=t;ctx.drawImage(video,0,0);const r=stage.getBoundingClientRect(),diff=[];
            for(const k of [.1,.25,.5,.75,.9]) {
              const edges=[[r.x+r.width*k,r.y-2,r.x+r.width*k,r.y+2],[r.x+r.width*k,r.bottom-2,r.x+r.width*k,r.bottom+2],[r.x-2,r.y+r.height*k,r.x+2,r.y+r.height*k],[r.right-2,r.y+r.height*k,r.right+2,r.y+r.height*k]];
              for(const [x,y,xx,yy]of edges) {
                const ix=x>=r.x&&x<=r.right?x:xx,iy=y>=r.y&&y<=r.bottom?y:yy;
                if(!isBackground(ix,iy,r))continue;
                const a=pixel(x,y),b=pixel(xx,yy);for(let c=0;c<3;c++)diff.push(Math.abs(a[c]-b[c]));
              }
            }
            review.samples.push({time:t,meanSeamDelta:diff.reduce((s,v)=>s+v,0)/diff.length,maxSeamDelta:Math.max(...diff)});
            if(t>=[0,2,4,5.8][capture]){review.captures.push({time:t,data:canvas.toDataURL()});capture++;}
          }
          if(video.ended||t>=video.duration-.001){resolve();return;}
          if(performance.now()-started>12000){reject(Error('Video did not finish'));return;}
          requestAnimationFrame(sample);
        };requestAnimationFrame(sample);
      });
      return review;
    },coefficients);
    for(const [i,capture]of review.captures.entries())fs.writeFileSync(`reference/background-fixed-${width}-${i}.png`,Buffer.from(capture.data.split(',')[1],'base64'));
    fs.writeFileSync(`reference/background-review-${width}.json`,JSON.stringify({sourceError:review.sourceError,samples:review.samples},null,2));
    expect(review.sourceError.max).toBeLessThanOrEqual(1);
    expect(review.samples.length).toBeGreaterThan(10);
    expect(Math.max(...review.samples.map(s=>s.meanSeamDelta))).toBeLessThan(2);
    await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','complete',{timeout:4000});
    await expect(page.locator('[data-salus-brand]')).toBeVisible();
    expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
    console.log(`PASS ${width}px: ${review.samples.length} full-clip samples; maximum mean edge delta ${Math.max(...review.samples.map(s=>s.meanSeamDelta)).toFixed(2)}/255; artwork RGB error ${review.sourceError.max}; navbar handoff completes`);
    await context.close();
  }
  expect(errors).toEqual([]);console.log('PASS no browser errors');
} finally {await browser.close();}
