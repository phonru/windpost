(function(root){
  'use strict';
  const {routes,chapters}=root.WindRoutes||require('./routes.js');
  function check(ok,why){if(!ok)throw Error(why);}
  const valid=i=>Number.isInteger(i)&&i>=0&&i<routes.length;
  const isPath=(path,n)=>typeof path==='string'&&path.length<=n&&/^[UD]*$/.test(path);
  function step(route,pair,index,direction){
    check((direction==='U'||direction==='D')&&Number.isInteger(index)&&index>=0&&index<route.flags.length,'无效航段或风向');
    const amount=direction==='U'?-1:1;
    const fly=(h,a)=>Math.max(1,Math.min(4,Number(h)+a));
    return String(fly(pair[0],amount))+String(fly(pair[1],route.flags[index]==='+'?amount:-amount));
  }
  function follow(route,path){
    check(isPath(path,route.flags.length),'路线无效或长于航程');
    const trace=[route.start];
    for(let j=0;j<path.length;j++)trace.push(step(route,trace[j],j,path[j]));
    const stamps=route.marks.map(([t,k,y])=>t>path.length?'ahead':Number(trace[t][k])===y?'hit':'miss');
    const hits=stamps.filter(v=>v==='hit').length;
    const pair=trace.at(-1),ended=path.length===route.flags.length;
    const landed=ended&&pair===route.target;
    return {trace,pair,stamps,hits,ended,landed,full:landed&&hits===stamps.length};
  }
  const solutions=new Map();
  function goals(index,full){
    check(valid(index),'未知航线');
    if(!solutions.has(index)){
      const route=routes[index],normal=[],complete=[];
      function visit(path){
        if(path.length<route.flags.length){visit(path+'U');visit(path+'D');return;}
        const end=follow(route,path);
        if(end.landed)normal.push(path);
        if(end.full)complete.push(path);
      }
      visit('');
      solutions.set(index,{normal,complete});
    }
    const entries=solutions.get(index);
    return (full?entries.complete:entries.normal).slice();
  }
  function hint(index,path,full=false){
    check(valid(index)&&isPath(path,routes[index].flags.length),'未知的求助位置');
    const options=goals(index,full);
    check(options.length,'没有符合要求的航线');
    for(let used=path.length;used>=0;used--){
      const keep=path.slice(0,used);
      const found=options.filter(s=>s.startsWith(keep));
      if(found.length){
        const directions=['U','D'].filter(d=>found.some(s=>s[used]===d));
        return {undo:path.length-used,choices:directions,count:found.length};
      }
    }
    throw Error('无法计算建议');
  }
  function preview(route,path,direction){
    const before=follow(route,path);
    check(!before.ended,'已到最后一列');
    const next=follow(route,path+direction);
    const stamps=next.hits-before.hits;
    return {pair:next.pair,stamps,landed:next.landed,ended:next.ended,edge:[0,1].map(i=>before.pair[i]===next.pair[i])};
  }
  function fresh(){
    return {version:'windpost/1',index:0,paths:routes.map(()=>''),best:routes.map(()=>''),delay:1800,guard:230};
  }
  const delays=[900,1300,1800,2500,3500,5000],guards=[0,230,450,750];
  const fields=['version','index','paths','best','delay','guard'];
  function validate(s){
    check(s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===fields.length&&fields.every(k=>Object.hasOwn(s,k))&&
      s.version==='windpost/1'&&valid(s.index),'存档版本或航线编号不符');
    check(delays.includes(s.delay)&&guards.includes(s.guard),'存档轮选设置错误');
    for(const k of ['paths','best'])check(Array.isArray(s[k])&&s[k].length===routes.length,'航线数量不符');
    routes.forEach((route,i)=>{
      const path=s.paths[i],best=s.best[i];
      check(isPath(path,route.flags.length)&&isPath(best,route.flags.length),'第 '+(i+1)+' 关存在未知操作');
      const result=follow(route,path),record=follow(route,best);
      check(!best||record.landed,'第 '+(i+1)+' 关的到巢记录无效');
      check(!result.landed||record.landed&&result.hits<=record.hits,'第 '+(i+1)+' 关的成绩与路线不符');
    });
    return {version:s.version,index:s.index,paths:s.paths.slice(),best:s.best.slice(),delay:s.delay,guard:s.guard};
  }
  function load(text){
    check(typeof text==='string'&&text.length>0&&text.length<=16384,'存档为空或过大');
    let s;
    try{s=JSON.parse(text);}catch{throw Error('无法读取 JSON 存档');}
    return validate(s);
  }
  const save=s=>JSON.stringify(validate(s));
  function state(s){
    const index=s.index,route=routes[index],path=s.paths[index];
    const record=follow(route,s.best[index]);
    return {index,route,path,record,...follow(route,path)};
  }
  function status(s){
    const list=routes.map((r,i)=>follow(r,s.best[i]));
    return {list,landed:list.filter(r=>r.landed).length,full:list.filter(r=>r.full).length};
  }
  function choose(s,index){check(valid(index),'未知航线');return {...s,index};}
  function change(s,action){
    const {index,route,path,record,ended}=state(s);
    let value;
    if(action==='undo')value=path.slice(0,-1);
    else if(action==='restart')value='';
    else{
      check(action==='U'||action==='D','未知操作');
      if(ended)return s;
      value=path+action;
    }
    if(path===value)return s;
    const result=follow(route,value),next={...s,paths:s.paths.slice(),best:s.best.slice()};
    next.paths[index]=value;
    if(result.landed&&(!record.landed||result.hits>record.hits))next.best[index]=value;
    return next;
  }
  const api={routes,chapters,delays,guards,step,follow,goals,hint,preview,fresh,validate,load,save,state,status,choose,change};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.WindPost=api;
})(globalThis);
