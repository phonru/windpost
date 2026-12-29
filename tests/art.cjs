'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {browserTest}=require('../tools/browser.cjs');
const root=path.resolve(__dirname,'..'),tmp=path.join(root,'.studio','windpost-qa');
fs.mkdirSync(tmp,{recursive:true});
const boot=path.join(tmp,'art.html');
fs.writeFileSync(boot,'<!doctype html><meta charset="utf-8"><title>Scene QA</title><style>body{margin:0;background:#fffef5;font-family:system-ui,sans-serif}svg{display:block;width:100%}</style><main></main>');
browserTest(boot,async(page,context)=>{
  for(const part of ['routes','core','art'])await page.addScriptTag({path:path.join(__dirname,'../'+part+'.js')});
  await context.setOffline(true);
  const tests=[[0,0],[4,2],[8,3],[13,2],[17,7],[17,8]];
  for(const width of [820,296]){
    await page.setViewportSize({width,height:650});
    for(const [index,at] of tests){
      const values=await page.evaluate(({index,at,width})=>{
        const W=WindPost;
        let s=W.choose(W.fresh(),index);
        for(const d of W.goals(index,true)[0].slice(0,at))s=W.change(s,d);
        const data=W.state(s);
        const host=document.querySelector('main');
        host.innerHTML=WindArt.scene(data,width<600);
        const extent=host.querySelector('svg').viewBox.baseVal;
        const clipped=[...host.querySelectorAll('text')].filter(t=>{
          const v=t.getBBox();return v.x<0||v.y<0||v.x+v.width>extent.width||v.y+v.height>extent.height;
        });
        return [clipped.map(t=>t.textContent),document.documentElement.scrollWidth<=innerWidth,host.innerHTML.includes('NaN')];
      },{index,at,width});
      a.deepEqual(values,[[],true,false]);
      await page.locator('main').screenshot({path:path.join(tmp,'scene-'+width+'-'+index+'-'+at+'.png')});
    }
  }
  console.log('PASS illustrated skies, 3 chapters, 12 desktop and compact states');
}).catch(e=>{console.error(e);process.exitCode=1;});
