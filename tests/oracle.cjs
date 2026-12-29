'use strict';
// Independent height transitions make the four boundary cases explicit.
const {routes}=require('../routes.js'),a=require('node:assert/strict');
const moves={U:'01123',D:'02344'};
function outcomes(route){
  const list=[],n=route.flags.length;
  for(let v=0;v<2**n;v++){
    const path=v.toString(2).padStart(n,'0').replaceAll('0','U').replaceAll('1','D');
    const trace=[route.start];
    let greedy=true;
    const dist=pair=>Math.abs(pair[0]-route.target[0])+Math.abs(pair[1]-route.target[1]);
    for(let t=0;t<n;t++){
      const [x,y]=trace.at(-1),same=route.flags[t]==='+';
      const up=moves.U[x]+(same?moves.U[y]:moves.D[y]),down=moves.D[x]+(same?moves.D[y]:moves.U[y]);
      const next=path[t]==='U'?up:down;
      if(dist(next)>Math.min(dist(up),dist(down)))greedy=false;
      trace.push(next);
    }
    const arrived=trace.at(-1)===route.target;
    const stamps=route.marks.map(([step,sky,level])=>Number(trace[step][sky])===level);
    list.push({path,trace,greedy,arrived,stamps,full:arrived&&stamps.every(Boolean)});
  }
  return list;
}
function verify(){
  let count=0,landings=0,planned=0,mustStart=0;
  const winners=new Set();
  a.equal(routes.length,18);
  for(const [i,r] of routes.entries()){
    a.match(r.start,/^[1-4]{2}$/);a.match(r.target,/^[1-4]{2}$/);a.match(r.flags,/^[+-]{2,8}$/);
    a.equal(r.marks.length,i<7?1:2);
    for(const [t,k,h] of r.marks){
      a.ok(Number.isInteger(t)&&t>=1&&t<r.flags.length);
      a.ok([0,1].includes(k));a.ok([1,2,3,4].includes(h));
    }
    const all=outcomes(r),arrived=all.filter(x=>x.arrived),best=all.filter(x=>x.full);
    count+=all.length;landings+=arrived.length;
    a.ok(arrived.length>=2);a.equal(best.length,1);winners.add(best[0].path);
    for(let j=0;j<r.marks.length;j++){
      a.ok(arrived.filter(x=>x.stamps.every((yes,k)=>k===j||yes)).length>=2);
    }
    const periodic=(s,length)=>s.slice(length)===s.slice(0,-length);
    if(i>=3)a.ok(arrived.every(x=>!periodic(x.path,1)&&!periodic(x.path,2)));
    if(r.flags.length>=7){
      a.ok(arrived.every(x=>!periodic(x.path,3)));
      const half=Math.floor(r.flags.length/2);
      a.ok(new Set(arrived.map(x=>x.path.slice(0,half))).size<2**half);
    }
    if(arrived.every(x=>!x.greedy))planned++;
    if(i>=5)a.ok(arrived.every(x=>!x.greedy));
    if(new Set(arrived.map(x=>x.path[0])).size===1)mustStart++;
  }
  a.equal(winners.size,routes.length);
  return {count,landings,planned,mustStart};
}
module.exports={outcomes,verify};
if(require.main===module)console.log(verify());
