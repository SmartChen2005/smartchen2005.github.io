// Serve dist/ locally, then run with Playwright on NODE_PATH.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const origin = process.env.STUDY_ORIGIN || 'http://127.0.0.1:4174';
const end=1436;

for (const file of ['index.html','gallery/index.html','projects/index.html','projects/figures-of-speech/index.html']) {
  assert(!fs.readFileSync('dist/' + file, 'utf8').includes('scroll-study'), file);
}
assert(!fs.readdirSync('dist/scroll-study').some(name => /\.(mp4|webm|gif|mov)$/i.test(name)));

(async()=>{
  // Keep the Canvas 2D rasterizer stable across repeated readbacks. WebGL stays enabled.
  const browser = await chromium.launch({channel:'chrome',headless:true,
    args:['--no-proxy-server','--disable-accelerated-2d-canvas']});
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
      // Record text placement before rasterization. Chrome can round glyph edges
      // differently after evicting text from its cache during a long scroll.
      await page.addInitScript(()=>{
        const ctx=CanvasRenderingContext2D.prototype;
        const {clearRect,fillText}=ctx;
        ctx.clearRect=function(...args){
          if(this.canvas.id==='draft') window.textLayout=[];
          return clearRect.apply(this,args);
        };
        ctx.fillText=function(...args){
          if(this.canvas.id==='draft') window.textLayout.push([args,this.font,this.letterSpacing,
            this.textAlign,this.fillStyle,this.globalAlpha,this.getTransform().toString()]);
          return fillText.apply(this,args);
        };
      });
      const response=await page.goto(origin+'/scroll-study/');
      assert.equal(response.status(),200);
      await page.waitForSelector('main[data-ready="true"]',{timeout:10000});
      assert.equal(await page.locator('video,iframe').count(),0);
      assert.match(await page.locator('meta[name="robots"]').getAttribute('content'),/noindex/);
      const at=async f=>page.waitForFunction(f=>Number(document.querySelector('main').dataset.frame)===f,f,{timeout:6000});
      const pitch=mobile?12:24;
      assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight),end*pitch);
      const jump=async f=>{
        await page.evaluate(y=>scrollTo(0,y),f*pitch);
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
      const second=[601,616,617,639,641,666,683,704,735,758,774,799,821,824,841,854,
        865,870,886,894,924,956,964,976,1010,1014,1043,1082,1122,1165,1173,1188,
        1200,1212,1267,1310,1350,1410,1432,1433,end];
      const reverse=[1410,1267,1188,1082,976,924,854,821,799,704,666,617,616,600];
      for (const f of [46,95,139,180,205,227,248,272,289,300,325,345,351,365,386,418,
        439,468,480,486,504,518,529,541,561,580,600,...second,...reverse,580,518,504,418,351,300,289,180,46,0]) {
        await jump(f);
        const visible=await page.locator('#space').isVisible();
        assert.equal(visible,[[21,192],[218,351],[683,774],[837,894],[894,964]]
          .some(([a,b])=>f>=a && f<b),'3D scene at '+f);
        if(f===616) assert.equal(await page.locator('.headline').count(),7);
        if(f>=617) assert.equal(await page.locator('.headline').count(),0);
        if(f===end){
          assert.equal(await page.locator('.label:visible').count(),4);
          assert.equal(await page.locator('main').evaluate(node=>getComputedStyle(node).backgroundColor),'rgb(24, 228, 68)');
          await page.keyboard.press('ArrowLeft');
          await at(end-1);
          await page.keyboard.press('ArrowRight');
          await at(end);
        }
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
        if([300,351,418,504,518,580,...reverse].includes(f)) {
          const state=await page.evaluate(()=>[
            document.querySelector('#draft').toDataURL(),window.textLayout,
            document.querySelector('#type').innerHTML,
            [...document.querySelectorAll('.label:not([hidden])')].map(node=>node.outerHTML)
          ]);
          if(checkpoints.has(f)) {
            const previous=checkpoints.get(f);
            assert.deepEqual(state.slice(1),previous.slice(1),'Reverse layout at '+f);
            if(previous[0]!==state[0]){
              assert(f>=617,'Reverse mismatch at '+f);
              const error=await page.evaluate(async url=>{
                const canvas=document.querySelector('#draft');
                const {width,height}=canvas;
                const ref=new Image();
                ref.src=url;
                await ref.decode();
                const ctx=new OffscreenCanvas(width,height).getContext('2d');
                ctx.drawImage(ref,0,0);
                const a=ctx.getImageData(0,0,width,height).data;
                const b=canvas.getContext('2d').getImageData(0,0,width,height).data;
                let sum=0;
                for(let i=0;i<a.length;i++) sum+=Math.abs(a[i]-b[i]);
                return sum/a.length;
              },previous[0]);
              assert(error<.05,'Reverse raster error at '+f+' was '+error+' levels out of 255');
            }
            if([704,854,924].includes(f)) {
              const before=await page.screenshot();
              await jump(f+3);
              await jump(f);
              assert(before.equals(await page.screenshot()),'3D redraw mismatch at '+f);
            }
          }
          else checkpoints.set(f,state);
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
