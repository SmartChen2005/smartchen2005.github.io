// Serve dist/ locally, then run with Playwright on NODE_PATH.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const origin = process.env.STUDY_ORIGIN || 'http://127.0.0.1:4174';

for (const file of ['index.html','gallery/index.html','projects/index.html','projects/figures-of-speech/index.html']) {
  assert(!fs.readFileSync('dist/' + file, 'utf8').includes('scroll-study'), file);
}
assert(!fs.readdirSync('dist/scroll-study').some(name => /\.(mp4|webm|gif|mov)$/i.test(name)));

(async()=>{
  const browser = await chromium.launch({channel:'chrome',headless:true,args:['--no-proxy-server']});
  try {
    for (const mobile of [false,true]) {
      const page = await browser.newPage({
        viewport: mobile ? {width:390,height:844} : {width:1440,height:900},
        isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'
      });
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',msg=>{if(msg.type()==='error') errors.push(msg.text());});
      page.on('request',request=>{
        if(request.resourceType()==='media') errors.push(request.url());
      });
      const response=await page.goto(origin+'/scroll-study/');
      assert.equal(response.status(),200);
      await page.waitForSelector('main[data-ready="true"]',{timeout:10000});
      assert.equal(await page.locator('video,iframe').count(),0);
      assert.match(await page.locator('meta[name="robots"]').getAttribute('content'),/noindex/);
      const at=async f=>page.waitForFunction(f=>Number(document.querySelector('main').dataset.frame)===f,f,{timeout:6000});
      const jump=async f=>{
        await page.evaluate(f=>scrollTo(0,f*(document.documentElement.scrollHeight-innerHeight)/300),f);
        await at(f);
      };
      await at(0);
      if (mobile) {
        const client=await page.context().newCDPSession(page);
        await page.evaluate(()=>{
          window.touchDone=new Promise(resolve=>{
            addEventListener('scrollend',()=>resolve(scrollY),{once:true});
            setTimeout(()=>resolve(0),4500);
          });
        });
        for (const y of [660,600,530,440,380]) {
          await client.send('Input.dispatchTouchEvent',{type:y===660?'touchStart':'touchMove',touchPoints:[{x:170,y}]});
          await page.waitForTimeout(60);
        }
        await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        assert(await page.evaluate(()=>window.touchDone)>0);
      } else {
        await page.mouse.wheel(0,240);
        await at(10);
        await page.keyboard.press('ArrowLeft');
        await at(9);
      }
      for (const f of [46,95,139,180,205,227,248,272,289,300,289,180,46,0]) {
        await jump(f);
        const visible=await page.locator('#space').isVisible();
        assert.equal(visible,f>=21 && (f<192 || f>=218));
        if(f===300) assert((await page.locator('.rail').count())>6);
        if(f===289) assert.equal(await page.locator('.rail').count(),2);
        if(process.env.STUDY_QA) {
          await page.screenshot({path:process.env.STUDY_QA+'/'+(mobile?'mobile':'wide')+f+'.png'});
        }
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      assert.deepEqual(errors,[]);
      console.log('Passed',mobile?'touch and reduced motion':'wheel and arrow keys','with reversible scene transitions');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
