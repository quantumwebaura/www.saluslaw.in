import { chromium, expect } from '@playwright/test';
import * as THREE from 'three';
import fs from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
for(const width of (process.argv.includes("--tablet") ? [768] : process.argv.includes("--surfaces") ? [1440,768] : [1440,390,768])){
const page=await browser.newPage({viewport:{width,height:1000},hasTouch:width<1000});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{window.__phases=[];new MutationObserver(records=>{for(const r of records)if(r.target.id==='practice-library')window.__phases.push(r.target.getAttribute('data-book-phase'));}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-book-phase']});});
await page.goto('http://localhost:3000/practice-areas',{waitUntil:'domcontentloaded',timeout:60000});await page.locator('#practice-library').scrollIntoViewIfNeeded();await page.locator('.bookshelf canvas').waitFor();await expect(page.locator('.bookshelf')).toHaveAttribute('data-artwork-ready','true',{timeout:120000}); await page.waitForTimeout(1500);

const host=page.locator('.bookshelf'), row=JSON.parse(await host.getAttribute('data-book-layout')), stack=JSON.parse(await host.getAttribute('data-stack-layout')),bounds=JSON.parse(await host.getAttribute('data-scene-bounds')), ids=(await host.getAttribute('data-book-ids')).split(',');
const all=[...row,...stack.map(b=>({...b,restY:b.y,bookHeight:b.height,tilt:Math.PI/2}))];
const camera=new THREE.PerspectiveCamera(35,1,.1,60);
async function point(b,top=false){const rect=await page.locator('.bookshelf canvas').boundingBox(); camera.aspect=rect.width/rect.height;camera.position.set(bounds.center+.7,3.4,Math.max(9,(bounds.right-bounds.left)*1.15/(2*Math.tan(35*Math.PI/360)*camera.aspect)+Math.max(...row.map(b=>b.depth))/2));camera.lookAt(bounds.center,1.55,0);camera.updateProjectionMatrix();const actual=JSON.parse(await page.locator(".bookshelf canvas").getAttribute("data-camera"));camera.position.fromArray(actual.position);camera.quaternion.fromArray(actual.quaternion);camera.projectionMatrix.fromArray(actual.projection);camera.updateMatrixWorld();const v=new THREE.Vector3(top&&b.yaw!==undefined ? b.width/2-.001 : 0,top&&b.yaw===undefined ? b.bookHeight/2 : 0,top?b.depth/2-.028:b.depth/2+.002).applyEuler(new THREE.Euler(0,b.yaw??0,b.tilt));v.add(new THREE.Vector3(b.x,b.restY,0)).project(camera);return {x:rect.x+(v.x+1)*rect.width/2,y:rect.y+(1-v.y)*rect.height/2};}
await page.locator('#practice-library').screenshot({path:`reference/interactions-idle-${width}.png`});
for(let i=process.argv.includes("--stack") ? row.length : 0;i<all.length;i++){
const top=process.argv.includes("--surfaces") && (i<row.length || i===all.length-1);
const pt=await point(all[i],top);if(width<1000){await page.touchscreen.tap(pt.x,pt.y);if(process.argv.includes("--surfaces"))await page.touchscreen.tap(pt.x,pt.y);}else await page.mouse.click(pt.x,pt.y,{clickCount:process.argv.includes("--surfaces")?2:1});
await expect(page.locator('dialog[open]')).toBeVisible({timeout:15000}).catch(async e=>{console.log('FAILED HIT',i,pt,await page.evaluate(()=>window.__phases));throw e;});
expect(await page.evaluate(()=>window.__phases)).toContain('preview');
if(i===all.length-1 && !process.argv.includes("--surfaces"))await page.locator('#practice-library').screenshot({path:`reference/interactions-details-${width}.png`});
await expect(page.locator('dialog[open]')).toBeVisible({timeout:8000});
if(process.argv.includes('--surfaces') && i===all.length-1){const style=await page.addStyleTag({content:'.reading-dialog{visibility:hidden!important}.reading-dialog::backdrop{background:transparent!important;backdrop-filter:none!important}'});await page.locator('#practice-library').screenshot({path:`reference/interactions-cover-${width}.png`});await style.evaluate(el=>el.remove());}
const expected=i<row.length?JSON.parse(fs.readFileSync('data/practice-books.json','utf8')).filter(b=>b.slug)[i].title:i-row.length===2?'Legal Advice & Consultancy':'Civil & Criminal Litigation';
await expect(page.locator('#reading-title')).toHaveText(expected);
await page.getByRole('button',{name:/Back to Practice Areas/}).click();await expect(page.locator('#practice-library')).toHaveAttribute('data-book-phase','idle',{timeout:8000});await page.waitForTimeout(120);
console.log('PASS',width,i,ids[i]??'stack',top?'top / repeated':'spine',expected);
}
expect(errors).toEqual([]);await page.close();
}
}finally{await browser.close();}
