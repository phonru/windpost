'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {browserTest}=require('../tools/browser.cjs');
const {routes}=require('../routes.js'),{outcomes}=require('./oracle.cjs');
const root=path.resolve(__dirname,'..'),tmp=path.join(root,'.studio','windpost-qa');
fs.mkdirSync(tmp,{recursive:true});
const source=path.resolve(process.argv[2]||path.join(root,'releases','windpost-1.0.0.html'));
const copy=path.join(tmp,'switch.html');fs.copyFileSync(source,copy);
browserTest(copy,async(page,context,url)=>{
  await context.setOffline(true);
  // This isolated page uses simulated dwell intervals. No host clock changes.
  await page.clock.install({time:new Date('2030-01-01T10:00:00Z')});
  await page.clock.pauseAt(new Date('2030-01-01T10:00:01Z'));
  await page.reload();
  const key='Space',press=()=>page.keyboard.press(key);
  const tick=ms=>page.clock.fastForward(ms);
  const read=()=>page.evaluate(()=>{
    const $=id=>document.getElementById(id);
    const items=Array.from($('buttons').children);
    const current=items.find(b=>b.classList.contains('scanned'));
    const box=current?.getBoundingClientRect();
    return {mode:$('buttons').dataset.mode,choices:items.map(b=>b.dataset.action),active:current?.dataset.action,
      fit:!box||box.top>=-1&&box.bottom<=innerHeight+1,wait:$('scanLine').hidden,paused:$('scanState').textContent==='已暂停',
      progress:$('length').textContent,title:$('title').textContent,full:$('full').textContent,
      status:$('message').textContent,overflow:document.documentElement.scrollWidth-innerWidth};
  });
  let pace=1800,activations=0;
  async function choose(action){
    const intro=await read();
    a.ok(!intro.wait&&!intro.paused,'scanner ready for '+action+JSON.stringify(intro));
    a.ok(intro.choices.includes(action),'available '+action+JSON.stringify(intro));
    await tick(510);
    for(let i=0;i<intro.choices.length;i++){
      const before=await read();
      a.ok(before.overflow<2,'horizontal overflow '+JSON.stringify(before));
      if(before.active===action){
        a.ok(before.fit,'selected button visible '+JSON.stringify(before));
        await press();activations++;
        return;
      }
      await tick(pace);
    }
    a.fail('cannot reach '+action+' '+JSON.stringify(await read()));
  }
  async function skip(){
    await tick(510);
    const initial=await read();
    for(let n=0;n<3*initial.choices.length;n++)await tick(pace);
    a.deepEqual(await read(),initial,'three cycles must not change the game');
  }
  await press();await skip();
  a.equal((await read()).active,'U');
  await choose('U');await press();a.equal((await read()).progress,'1 / 2 列');
  await skip();await choose('undo');a.equal((await read()).progress,'0 / 2 列');
  await choose('menu');await skip();await choose('advice');await skip();await choose('perfect');
  await choose('play');await choose('menu');await choose('pause');
  await tick(90000);a.ok((await read()).paused);
  await press();a.equal((await read()).mode,'menu');a.equal((await read()).progress,'0 / 2 列');
  await choose('control');await choose('rules');await choose('text');await choose('textNext');await choose('textPrior');
  await choose('rules');await choose('how');
  await choose('control');await choose('settings');await choose('speed');pace=2500;
  await choose('guard');await choose('test');await choose('press');await tick(240);await press();
  a.ok((await page.locator('#info').innerText()).includes('1 次试按'));
  await choose('play');await choose('menu');await choose('more');await choose('album');await skip();
  await choose('chapter2');await choose('flip');await choose('route17');a.equal((await read()).title,routes[17].title);
  await page.setViewportSize({width:568,height:320});
  await choose('menu');await choose('advice');await choose('overview');await tick(90000);
  a.ok(await page.locator('#overview').isVisible());a.ok(await page.locator('#overview').evaluate(el=>el.scrollHeight<=el.clientHeight+1));
  await press();a.ok(await page.locator('#overview').isHidden());a.equal((await read()).progress,'0 / 8 列');
  await choose('menu');await choose('more');await choose('album');await choose('chapter2');await choose('flip');
  await choose('album');await choose('play');
  await choose('menu');await choose('control');await choose('rules');await choose('text');
  for(let i=1;i<=8;i++){
    a.ok((await page.locator('[data-action=textNext]').innerText()).includes('第 '+i+' 列'));
    await choose('textNext');
  }
  await choose('play');await page.setViewportSize({width:320,height:690});
  await choose('D');await choose('menu');await choose('more');await choose('restart');await skip();await choose('play');
  a.equal((await read()).progress,'1 / 8 列');
  await choose('menu');await choose('more');await choose('restart');await choose('confirmRestart');
  a.equal((await read()).progress,'0 / 8 列');
  await choose('menu');await choose('more');await choose('album');await choose('chapter0');await choose('route0');
  await choose('menu');await choose('control');await choose('scan');
  a.ok((await read()).wait);await tick(510);await press();a.equal((await read()).active,'U');
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  a.ok((await read()).paused);await tick(100000);await press();a.equal((await read()).progress,'0 / 2 列');
  for(const [i,r] of routes.entries()){
    const initial=await read();a.equal(initial.title,r.title);
    const goal=outcomes(r).find(x=>x.full);
    for(const cmd of goal.path)await choose(cmd);
    const completed=await read();
    a.equal(completed.full,'全戳纪念章 '+(i+1)+' / 18');
    if(i===0||i===17)await skip();
    if(i<routes.length-1)await choose('next');
  }
  await choose('album');await choose('play');
  await page.reload();
  const restored=await read();a.equal(restored.full,'全戳纪念章 18 / 18');a.equal(restored.title,routes[17].title);
  a.ok(restored.wait);
  console.log('PASS all 18 routes using only Space, '+activations+' verified single-key choices, missed cycles, speed, bounce, pause, undo and reload');
},{width:320,height:690}).catch(e=>{console.error(e);process.exitCode=1;});
