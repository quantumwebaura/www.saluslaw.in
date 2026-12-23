import {chromium,expect} from '@playwright/test';
import books from '../data/practice-books.json' with {type:'json'};
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errors=[];
try{for(const [width,height] of [[1440,900],[768,1024],[390,844],[360,800]]){
const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000/practice-areas');
const room=p.locator('#practice-library');await expect(room).toHaveClass(/revealed/);await expect(p.locator('main > .page-header')).toHaveCount(0);await expect(room.locator(':scope > .section-heading-row')).toHaveCount(0);await expect(p.getByText('SALUS LAW offers',{exact:false})).toHaveCount(0);await expect(p.locator('main > .margin-note')).toHaveCount(0);
await expect(p.locator('main > :first-child')).toHaveAttribute('id','practice-library');await expect(p.locator('main h1')).toHaveCount(1);await expect(p.getByRole('heading',{name:'Practice Areas',level:1})).toBeVisible();
await expect(p.getByText('Clarity, protection, and practical guidance.',{exact:true})).toBeVisible();await expect(room.getByRole('link',{name:/Explore Practice Areas/})).toHaveAttribute('href','/practice-areas');
const headerBox=await p.locator('.site-header').boundingBox(),box=await room.boundingBox();expect(Math.abs(box.y-headerBox.y-headerBox.height)).toBeLessThan(1);expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
await p.locator('.shelf-preparing').waitFor({state:'hidden',timeout:20000});await expect(room.locator('.spine-volume,.shelf-editions button')).toHaveCount(books.length,{timeout:20000});
await p.screenshot({path:`reference/practice-intro-removed-${width}.png`});
await room.locator('.spine-volume,.shelf-editions button').first().click();await expect(p.locator('dialog[open]')).toBeVisible({timeout:15000});await expect(p.locator('#reading-title')).toContainText(books[0].title);await p.keyboard.press('Escape');await expect(room).toHaveAttribute('data-book-phase','idle',{timeout:10000});await expect(p.locator('dialog[open]')).toHaveCount(0);
console.log(`PASS ${width}: removed JSX absent, dark section directly beneath header, heading / CTA intact, ${books.length} books, open / close works, no overflow`);await p.close();}
const p=await browser.newPage({reducedMotion:'reduce'});await p.goto('http://localhost:3000');await expect(p.locator('#practice-library > .section-heading-row')).toHaveCount(1);console.log('PASS shared homepage practice library unchanged');expect(errors).toEqual([]);console.log('PASS no browser errors');
}finally{await browser.close();}
