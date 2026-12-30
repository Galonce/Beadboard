// The app's name is PegPop everywhere people see it, and designs, exports and
// drafts made while it was called Beadboard still open.
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args:['--no-sandbox']});
const ctx = await b.newContext({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:2 });
const page = await ctx.newPage();
const errs=[]; page.on('pageerror',e=>errs.push(e.message));
const fails=[]; const ok=(name,v)=>{ console.log((v?'ok     ':'FAILED ')+name); if(!v) fails.push(name); };
const URL_='file:///mnt/user-data/outputs/beadboard.html';
const old={id:'dOLD',name:'Old star',w:4,h:4,rle:'16:5'};
await page.goto(URL_); await page.waitForTimeout(500);
await page.evaluate(d=>{ localStorage.clear(); localStorage.setItem('beadboard:library', JSON.stringify([d])); }, old);
await page.reload(); await page.waitForTimeout(700);
ok('title', (await page.title()).startsWith('PegPop'));
ok('header', (await page.locator('h1').innerText())==='PegPop');
ok('home screen name', await page.getAttribute('meta[name="apple-mobile-web-app-title"]','content')==='PegPop');
ok('old name is not shown', !/beadboard/i.test(await page.evaluate(()=>document.body.innerText + [...document.querySelectorAll('[aria-label],[title],[placeholder]')].map(e=>[e.ariaLabel,e.title,e.placeholder].join(' ')).join(' '))));
ok('design saved under the old name is still there', await page.evaluate(()=>library.length===1 && library[0].name==='Old star'));
await page.evaluate(()=>document.querySelectorAll('details.sec').forEach(d=>d.open=true));
fs.writeFileSync('/tmp/oldlib.json', JSON.stringify({format:'beadboard-library',version:3,designs:[{...old,id:'dOLD2',name:'Old heart'}]}));
await page.setInputFiles('#libfile','/tmp/oldlib.json'); await page.waitForTimeout(400);
ok('old export file is accepted', await page.evaluate(()=>!!pendingImport && pendingImport.designs[0].name==='Old heart'));
fs.writeFileSync('/tmp/notalib.json','hello');
await page.setInputFiles('#libfile','/tmp/notalib.json'); await page.waitForTimeout(400);
ok('wrong file message', (await page.locator('#libmsg').textContent())==="That file isn't a PegPop library.");
await page.evaluate(()=>scrollTo(0,0)); await page.screenshot({path:'/tmp/w/phone.png'});
console.log('errors:', errs.length?errs:'none', fails.length?'FAILED '+fails.length:'');
await b.close();
