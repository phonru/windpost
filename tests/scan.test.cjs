'use strict';
const test=require('node:test'),a=require('node:assert/strict'),Scan=require('../scan.js');
const options=['up','down','back','menu'];
function active(){
  const scan=new Scan();scan.reset(options,0);scan.enable(0);return scan;
}
test('one hundred missed cycles only change the highlight, no drift at exact boundary',()=>{
  const scan=active();
  for(let i=1;i<=400;i++){
    a.ok(!scan.tick(1800*i-1));a.ok(scan.tick(i*1800));a.equal(scan.item,options[i%4]);
  }
  a.deepEqual(scan.items,options);a.equal(scan.item,'up');
  a.ok(scan.tick(1800*500));a.equal(scan.item,'down');a.equal(scan.due,1800*501);
});
test('enabling is not the first action and one held key cannot operate the next menu',()=>{
  const scan=new Scan();scan.reset(options,0);a.equal(scan.due,Infinity);
  a.deepEqual(scan.down('Space',0),{kind:'enable'});a.equal(scan.due,Infinity);
  a.ok(!scan.tick(4000));a.equal(scan.down('Space',4010,true),null);
  a.ok(scan.up('Space',4900));a.equal(scan.due,6930);
  a.equal(scan.down('Space',5020),null);a.ok(!scan.up('Space',5040));
  a.deepEqual(scan.down('Space',5200),{kind:'select',item:'up'});
  scan.reset(['cancel','ok'],5200);
  for(let time=5201;time<20000;time+=100){
    a.ok(!scan.tick(time));a.equal(scan.down('Space',time,true),null);a.equal(scan.down('Enter',time),null);
  }
  a.equal(scan.item,'cancel');a.equal(scan.up('Enter',20010),false);
  a.ok(scan.up('Space',20500));a.equal(scan.due,22530);a.ok(scan.tick(22530));a.equal(scan.item,'ok');
});
test('press selects what is displayed before a late tick, not a computed future item',()=>{
  const s=active();a.equal(s.down('Enter',1801).item,'up');a.ok(!s.tick(1803));
  s.up('Enter',1901);a.equal(s.due,3931);
});
test('blur during a press stops scanning, old releases and repeats cannot resume or activate',()=>{
  const s=active();s.tick(1800);a.equal(s.down('Enter',2000).item,'down');
  s.blur();a.ok(!s.up('Enter',6000));a.equal(s.down('Enter',7000,true),null);
  a.ok(s.paused);a.ok(!s.tick(90000));a.deepEqual(s.down('Enter',90001),{kind:'resume'});
  s.up('Enter',90020);a.equal(s.item,'down');a.ok(s.tick(92050));a.equal(s.item,'back');
});
test('even the fastest speed with maximum repeat guard leaves a full first selection interval',()=>{
  const s=new Scan(900,750);s.reset(options,0);s.down('Space',0);s.up('Space',1);
  a.equal(s.down('Space',750),null);a.ok(!s.tick(1650));a.ok(s.tick(1651));a.equal(s.item,'down');
});
test('speed changes, backtracking, pause and exit rearm only one full dwell',()=>{
  const s=active();
  for(let i=0;i<20;i++){
    const t=i*7000;
    s.pause();a.ok(!s.tick(t+1050));s.resume(t+1060);s.reset(['a','b'],t+1400);
    a.equal(s.due,t+3200);a.ok(s.tick(t+3200));a.equal(s.item,'b');
    s.reset(options,t+3300);a.equal(s.item,'up');a.equal(s.due,t+5100);
  }
  s.setSpeed(900,450);s.reset(['one'],152000);a.equal(s.due,Infinity);
  s.reset(options,152500);a.equal(s.due,153400);s.disable();a.ok(!s.tick(170000));
  a.throws(()=>s.reset(['a','a'],1));a.throws(()=>s.reset(['a','b','c','d','e','f'],0));
  a.throws(()=>s.setSpeed(1000,1000));
});
