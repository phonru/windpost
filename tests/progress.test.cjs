'use strict';
const a=require('node:assert/strict'),test=require('node:test');
const W=require('../core.js'),{Vault,key}=require('../progress.js');
function storage(){
  const m=new Map();
  return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),m};
}
test('a stale session stops writing once another window has advanced or removed a save',()=>{
  const s=storage(),first=new Vault(()=>s),second=new Vault(()=>s);
  const a1=first.start(),b1=second.start();
  const a2=W.change(a1,'U');a.ok(first.commit(a2));
  a.ok(!second.commit(W.change(b1,'D')));a.match(second.message,/停止写入/);
  const r=new Vault(()=>s);a.deepEqual(r.start(),a2);
  s.m.clear();a.ok(!r.compare());a.ok(!r.commit(a1));a.equal(s.m.size,0);
});
test('malformed saves and inaccessible storage are preserved and the game can run in memory',()=>{
  const s=storage();s.setItem(key,'{"old":true}');
  const v=new Vault(()=>s);a.deepEqual(v.start(),W.fresh());a.ok(!v.commit(W.fresh()));
  a.equal(s.getItem(key),'{"old":true}');a.match(v.issue,/无法读取/);
  const v2=new Vault(()=>{throw Error('unavailable');});
  a.equal(W.state(W.change(v2.start(),'D')).path,'D');a.ok(!v2.commit(W.fresh()));
  const v3=new Vault(()=>({getItem:()=>null,setItem:()=>{throw Error('full');}}));
  const initial=v3.start();a.ok(!v3.commit(initial));a.match(v3.message,/下载存档/);
});
test('save only this game, and only once for an unchanged position',()=>{
  const s=storage();s.setItem('unrelated','protected');
  let writes=0;
  const vault=new Vault(()=>({...s,setItem:(k,v)=>{writes++;s.setItem(k,v);}}));
  const game=vault.start();a.ok(vault.commit(game));a.ok(vault.commit(game));
  a.equal(writes,1);a.equal(s.getItem('unrelated'),'protected');a.throws(()=>vault.start());
});
