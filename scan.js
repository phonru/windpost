(function(root){
  'use strict';
  // This machine does not own timers. It only advances the highlight on a
  // clock tick, never a flight. A transition gets one complete dwell period.
  class Scan{
    constructor(delay=1800,guard=230){
      this.setSpeed(delay,guard);
      this.active=false;this.paused=false;this.held=null;
      this.items=[];this.index=0;this.due=Infinity;this.blocked=-Infinity;
    }
    setSpeed(delay,guard){
      if(!Number.isFinite(delay)||delay<500||!Number.isFinite(guard)||guard<0||guard>=delay)
        throw Error('轮选或防连按时间不合适');
      this.delay=delay;this.guard=guard;
    }
    get item(){return this.items[this.index]??null;}
    reset(items,time){
      if(!Array.isArray(items)||items.length>5||new Set(items).size!==items.length)
        throw Error('轮选项重复或太多');
      this.items=items.slice();this.index=0;this.rearm(time);
    }
    rearm(time){
      this.due=this.active&&!this.paused&&this.held===null&&this.items.length>1?Math.max(time,this.blocked)+this.delay:Infinity;
    }
    enable(time){
      this.active=true;this.paused=false;this.index=0;this.rearm(time);
    }
    disable(){
      this.active=false;this.paused=false;this.index=0;this.due=Infinity;
    }
    pause(){
      this.paused=true;this.due=Infinity;
    }
    blur(){
      if(this.active)this.pause();
      this.held=null;
    }
    resume(time){
      this.paused=false;this.rearm(time);
    }
    tick(time){
      if(!this.active||this.paused||this.held!==null||time<this.due||this.items.length<2)return false;
      this.index=(this.index+1)%this.items.length;this.rearm(time);return true;
    }
    down(key,time,repeat=false){
      if(!key||repeat||this.held!==null||time<this.blocked)return null;
      this.held=key;this.due=Infinity;
      if(this.paused){this.resume(time);return {kind:'resume'};}
      if(!this.active){this.enable(time);return {kind:'enable'};}
      return this.item===null?null:{kind:'select',item:this.item};
    }
    up(key,time){
      if(this.held!==key)return false;
      this.held=null;this.blocked=time+this.guard;this.rearm(time);return true;
    }
  }
  if(typeof module==='object'&&module.exports)module.exports=Scan;else root.WindScan=Scan;
})(globalThis);
