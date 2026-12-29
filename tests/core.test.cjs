'use strict';
const test=require('node:test'),a=require('node:assert/strict');
const W=require('../core.js'),O=require('./oracle.cjs');
test('all flight plans have a distinct full-post route and a second path home',()=>{
  a.deepEqual(O.verify(),{count:1844,landings:68,planned:14,mustStart:7});
});
test('every possible route and both stamp sets match an independent four-height table',()=>{
  for(const [i,r] of W.routes.entries()){
    const all=O.outcomes(r);
    for(const ref of all){
      const data=W.follow(r,ref.path);
      a.equal(data.landed,ref.arrived);a.equal(data.full,ref.full);
      a.deepEqual(data.trace,ref.trace);a.deepEqual(data.stamps.map(s=>s==='hit'),ref.stamps);
    }
    for(const full of [true,false]){
      const choices=all.filter(ref=>full?ref.full:ref.arrived).map(ref=>ref.path);
      a.deepEqual(W.goals(i,full),choices);
    }
  }
});
test('every prefix hint names exactly the possible next choices, or the shortest necessary undo',()=>{
  let total=0;
  for(const [i,r] of W.routes.entries()){
    const all=O.outcomes(r);
    for(const full of [false,true]){
      const winners=all.filter(row=>full?row.full:row.arrived).map(row=>row.path);
      const prefixes=new Set(['']);
      for(const row of all)for(let n=1;n<=r.flags.length;n++)prefixes.add(row.path.slice(0,n));
      for(const prefix of prefixes){
        total++;
        const agree=path=>{let n=0;while(n<prefix.length&&prefix[n]===path[n])n++;return n;};
        const length=Math.max(...winners.map(agree)),working=winners.filter(p=>agree(p)===length);
        const tip=W.hint(i,prefix,full);
        a.equal(tip.undo,prefix.length-length);a.equal(tip.count,working.length);
        a.deepEqual(tip.choices,[...new Set(working.map(s=>s[length]).filter(Boolean))]);
      }
    }
  }
  a.equal(total,(2*1844-18)*2);
});
test('previews and voluntary undo are reversible even at the boundary',()=>{
  for(const [index,r] of W.routes.entries()){
    const prefixes=new Set(['']);
    for(const x of O.outcomes(r))for(let n=1;n<r.flags.length;n++)prefixes.add(x.path.slice(0,n));
    for(const path of prefixes){
      const s=W.choose(W.fresh(),index);s.paths[index]=path;
      const snap=W.save(s),state=W.state(s);
      for(const direction of ['U','D']){
        const preview=W.preview(r,path,direction);
        const next=W.change(s,direction),after=W.state(next);
        a.equal(preview.pair,after.pair);a.equal(preview.landed,after.landed);
        a.equal(preview.stamps,after.hits-state.hits);a.equal(W.state(W.change(next,'undo')).path,path);
        if(after.ended)a.equal(W.change(next,direction),next);
      }
      a.equal(W.save(s),snap);
    }
  }
});
test('a completed stamp collection cannot be downgraded by replay, restart or switching routes',()=>{
  let s=W.fresh();
  for(let i=0;i<W.routes.length;i++){
    s=W.choose(s,i);
    for(const d of W.goals(i,true)[0])s=W.change(s,d);
    a.ok(W.state(s).full);
    const kept=W.state(s).record;s=W.change(s,'restart');
    for(const d of W.goals(i,false).find(path=>path!==W.goals(i,true)[0]))s=W.change(s,d);
    a.ok(!W.state(s).full);a.deepEqual(W.state(s).record,kept);
    s=W.change(s,'undo');s=W.load(W.save(s));
  }
  a.equal(W.status(s).full,18);a.equal(W.status(s).landed,18);
  for(let i=0;i<18;i++){
    const q=W.state(W.choose(s,i));a.equal(q.path.length,q.route.flags.length-1);a.ok(q.record.full);
  }
});
test('progress acceptance validates actual routes and results instead of trusting counters',()=>{
  const raw=W.fresh();a.deepEqual(W.load(W.save(raw)),raw);
  for(const patch of [{index:-1},{index:18},{index:.5},{paths:[]},{delay:0},{guard:500},{note:'extra'},{version:'bad'}])
    a.throws(()=>W.load(JSON.stringify({...raw,...patch})));
  for(const [k,v] of [['best','DUU'],['best','DD'],['paths','UD'],['paths',false],['paths','du'],['paths','U\n']]){
    const copy=W.fresh();copy[k][0]=v;
    a.throws(()=>W.load(JSON.stringify(copy)));
  }
  a.throws(()=>W.load('x'.repeat(16385)));a.throws(()=>W.choose(raw,999));a.throws(()=>W.change(raw,'?'));
  a.throws(()=>W.step(W.routes[0],'22',2,'U'));a.throws(()=>W.hint(0,'UUU',true));
});
