import {chromium,expect} from '@playwright/test';
import * as THREE from 'three';
import fs from 'node:fs';
fs.mkdirSync('reference/bookshelf-update',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
for(const width of [1888,1440,768,390]){
 const p=await browser.newPage({viewport:{width,height:1100}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:3100/practice-areas',{waitUntil:'networkidle'});
 await p.locator('#practice-library').scrollIntoViewIfNeeded();
 await p.locator('.bookshelf[data-artwork-ready=true]').waitFor();
 await p.waitForTimeout(1800);
 await p.locator('#practice-library').screenshot({path:'reference/bookshelf-update/idle-'+width+'.png'});
 const geometry=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,books:document.querySelector('.bookshelf').dataset.bookCount,canvas:document.querySelector('canvas').getBoundingClientRect().toJSON()}));
 expect(geometry.overflow).toBe(false);expect(geometry.books).toBe('11');
 console.log(width,JSON.stringify(geometry),errors);
 if(width===1440){
 const layout=JSON.parse(await p.locator('.bookshelf').getAttribute('data-book-layout'));
 for(let i=0;i<layout.length;i++){
  const c=JSON.parse(await p.locator('canvas').getAttribute('data-camera'));
  const cam=new THREE.PerspectiveCamera();cam.position.fromArray(c.position);cam.quaternion.fromArray(c.quaternion);cam.projectionMatrix.fromArray(c.projection);cam.updateMatrixWorld();
  const book=layout[i];const v=new THREE.Vector3(book.x,book.restY,book.depth/2+.02).project(cam);
  const box=await p.locator('canvas').boundingBox();
  const x=box.x+(v.x+1)*box.width/2,y=box.y+(1-v.y)*box.height/2;
  await p.mouse.move(x,y);await p.waitForTimeout(150);
  await p.mouse.click(x,y);
  await expect(p.locator('dialog[open]')).toBeVisible({timeout:8000});
  console.log('Opened book',i+1,await p.locator('#reading-title').textContent());
  await p.getByRole('button',{name:/Back to Practice Areas/}).click();
  await expect(p.locator('#practice-library')).toHaveAttribute('data-book-phase','idle',{timeout:8000});
 }
 }
 expect(errors).toEqual([]);await p.close();
}
}finally{await browser.close();}