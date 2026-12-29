(function(root){
  'use strict';
  const W=root.WindPost||require('./core.js');
  const key='windpost.local.v1';
  class Vault{
    constructor(getStore){
      this.getStore=getStore;this.observed=null;this.issue='';this.started=false;
    }
    start(){
      if(this.started)throw Error('已载入进度');
      this.started=true;
      try{
        const content=this.getStore().getItem(key);
        if(content===null)return W.fresh();
        const game=W.load(content);this.observed=content;return game;
      }catch{
        this.issue='无法读取本机记录，未覆盖旧进度。本页仍可玩，请下载存档。';
        return W.fresh();
      }
    }
    compare(){
      if(!this.started||this.issue)return false;
      try{
        if(this.getStore().getItem(key)===this.observed)return true;
        this.issue='本机记录变了，此窗口已停止写入。需要保留这一版请下载存档。';
      }catch{
        this.issue='无法核对本机记录，本页不会覆盖，请下载存档。';
      }
      return false;
    }
    commit(game){
      if(!this.compare())return false;
      const text=W.save(game);
      if(text===this.observed)return true;
      try{
        this.getStore().setItem(key,text);this.observed=text;
        return this.compare();
      }catch{
        this.issue='浏览器未能保存进度，请在离开前下载存档。';
        return false;
      }
    }
    get message(){return this.issue||'进度保存在当前浏览器。';}
  }
  const api={Vault,key};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.WindProgress=api;
})(globalThis);
