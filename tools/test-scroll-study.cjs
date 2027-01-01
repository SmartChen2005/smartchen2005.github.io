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
        await page.evaluate(f=>scrollTo(0,f*(document.documentElement.scrollHeight-innerHeight)/600),f);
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
      const checkpoints = new Map();
      for (const f of [46,95,139,180,205,227,248,272,289,300,325,345,351,365,386,418,
        439,468,480,486,504,518,529,541,561,580,600,580,518,504,418,351,300,289,180,46,0]) {
        await jump(f);
        const visible=await page.locator('#space').isVisible();
        assert.equal(visible,f>=21 && (f<192 || (f>=218 && f<351)));
        if(f===300) assert((await page.locator('.rail').count())>6);
        if(f===289) assert.equal(await page.locator('.rail').count(),2);
        if(f===345) assert.match(await page.locator('.rail').first().textContent(),/MOTION/);
        if(f>=483 && f<536) {
          assert(await page.locator('.tile svg path').count()>=35);
          if(f===504) assert(await page.locator('.tile[style*="brightness"]').count()>0);
        } else assert.equal(await page.locator('.tile').count(),0);
        if(f===561) {
          const n=await page.locator('.letter:visible').count();
          assert(n>0 && n<13);
        }
        if(f===580 || f===600) {
          const titles=await page.locator('.headline').allTextContents();
          assert.deepEqual(titles,f===580?['HUMAN','INSTINCT']:Array(7).fill('HUMAN INSTINCT'));
          const fits=await page.locator('.letter').evaluateAll(nodes=>nodes.every(node=>{
            const box=node.getBoundingClientRect();
            return box.left>=0 && box.right<=innerWidth && box.top>=0 && box.bottom<=innerHeight;
          }));
          assert(fits,'Headline clipped at '+f);
        }
        // The same scroll position must reproduce both the paths and the layout
        // after leaving a scene and returning from the opposite direction.
        if([300,351,418,504,518,580].includes(f)) {
          const state=await page.evaluate(()=>[
            document.querySelector('#draft').toDataURL(),
            document.querySelector('#type').innerHTML,
            [...document.querySelectorAll('.label:not([hidden])')].map(node=>node.outerHTML)
          ]);
          if(checkpoints.has(f)) assert(JSON.stringify(state)===checkpoints.get(f),'Reverse mismatch at '+f);
          else checkpoints.set(f,JSON.stringify(state));
        }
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
