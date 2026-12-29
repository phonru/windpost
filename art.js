(function(root){
  'use strict';
  const themes=[
    {sky:['#B9E2EA','#FFF1CC','#FFBC88'],mist:'#FFF8E2',sun:'#FFF3AF',far:'#79B7BA',near:'#438B97',dark:'#224F62',bright:'#C1E6DA'},
    {sky:['#ABCEDB','#E5EAC2','#FFD899'],mist:'#FDFBE6',sun:'#FFFAD0',far:'#7AADA4',near:'#477966',dark:'#295452',bright:'#A1CE94'},
    {sky:['#354575','#697999','#E9A2A0'],mist:'#EEE6FE',sun:'#FFF5D0',far:'#876DA1',near:'#544478',dark:'#32335A',bright:'#BAA5D9'}
  ];
  const ink='#173D50',bird=['#B84226','#164F8A'],off='#FFFBEF';
  const path=(d,fill,more='')=>'<path d="'+d+'" fill="'+fill+'" '+more+'/>';
  const circle=(x,y,r,fill,more='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+more+'/>';
  const rect=(x,y,w,h,fill,r=0,more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" '+more+'/>';
  const label=(x,y,t,color,size,weight=750)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="middle" dominant-baseline="central">'+t+'</text>';
  const group=(x,y,scale,body,more='')=>'<g transform="translate('+x+' '+y+') scale('+scale+')" '+more+'>'+body+'</g>';
  function gull(index){
    const c=index?['#1D4F96','#497BCB','#A3D8F0','#F2FBFF']:['#A63822','#EB6442','#FFAB7F','#FFF3DA'];
    const outline='M-35 -5 -16 -5 -32 -28 2 -12 14 1 21 -10 28 -10 39 -2 24 0 14 14 -12 16 -29 10 -22 5Z';
    return path(outline,'#1E38504A','transform="translate(1 4)" stroke="#1E38504A" stroke-width="5" stroke-linejoin="round"')+
      path(outline,c[1],'stroke="#FFFDF5" stroke-width="6" stroke-linejoin="round"')+
      path('M-35 -5 -9 4 -22 5Z',c[0])+path('M-32 -28 2 -12 14 1 -13 0Z',c[2])+
      path('M-32 -28 14 1 -12 -1Z',c[1])+path('M-29 10 14 1 -12 16Z',c[0])+
      path('M-12 16 14 1 24 0 14 14Z',c[2])+path('M-17 -1 -5 -21 14 1 -9 9Z',c[3])+
      path('M-5 -21 -9 9 -17 -1Z',c[2])+path('M14 1 21 -10 28 -10 24 0Z',c[1])+
      path('M28 -10 39 -2 24 0Z','#F1AC35')+circle(24,-6,1.75,ink);
  }
  function nest(index){
    const dark=bird[index];
    return circle(0,0,21,off,'stroke="'+dark+'" stroke-width="2.5"')+
      path('M-15 0Q-13 15 0 15Q13 15 15 0Z','#A8653C')+
      path('M-16 0Q-5 5 14 7M14 -2Q5 5 -11 9M-10 10Q0 11 8 12','none','stroke="#FFC87F" stroke-width="3.5" stroke-linecap="round"')+
      path('M-6 0V-15H9L5 -11 9 -7H-4V0Z',dark);
  }
  function seal(style){
    let edge='';
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;edge+=circle(13*Math.cos(t),13*Math.sin(t),4,'#B96723');
    }
    return group(0,0,1,edge+circle(0,0,15,'#FFCE63','stroke="#FFF6DA" stroke-width="2"')+
      (style==='hit'?path('M-8 -1 -2 6 9 -7','none','stroke="#584018" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"'):
      path('M0 -10 3 -3 10 -3 5 2 7 9 0 5 -7 9 -5 2 -10 -3 -3 -3Z','#92461A')),
      style==='miss'?'opacity=".55"':'');
  }
  function sky(w,theme,chapter){
    const c=theme;
    let s='<defs><linearGradient id="day" x1="0" x2="0" y1="0" y2="1">'+
      '<stop stop-color="'+c.sky[0]+'"/><stop offset=".65" stop-color="'+c.sky[1]+'"/><stop offset="1" stop-color="'+c.sky[2]+'"/></linearGradient></defs>'+
      rect(0,0,w,558,'url(#day)');
    const sx=w*.78;
    s+=circle(sx,296,70,c.sun,'opacity=".16"')+circle(sx,296,52,c.sun,'opacity=".22"')+
      circle(sx,296,37,c.sun);
    if(chapter===2){
      s+=circle(sx-12,281,34,'#7580A0');
      for(let i=0;i<65;i++){
        let x=(73*i+47)%w,y=(i*i*37+19)%387;
        s+=i%8===0?group(x,y,.8,path('M0 -6 1 -1 5 0 1 1 0 6 -1 1 -5 0 -1 -1Z',c.sun)):circle(x,y,.8+i%2*.6,c.sun);
      }
    }
    function cloud(x,y,scale){
      return group(x,y,scale,path('M-88 0Q-84 -12 -57 -11Q-53 -27 -33 -23Q-22 -55 5 -45Q22 -43 29 -27Q48 -35 58 -14Q83 -14 91 0Z',c.mist)+
        rect(-52,7,102,4,c.mist,2)+rect(59,7,15,4,c.mist,2),'opacity="'+(chapter===2?.17:.65)+'"');
    }
    s+=cloud(w*.17,142,.75)+cloud(w*.53,90,.43)+cloud(w*.97,222,1.12)+cloud(w*.49,297,.54)+cloud(w*.04,371,.85)+cloud(w*.54,428,.95);
    for(let j=0;j<4;j++){
      s+=group(w*.24+26*j,280+Math.sin(j*2)*10,.65+j%2*.25,path('M-10 -3Q-4 -5 0 2Q4 -5 10 -3','none','stroke="'+(chapter===2?off:c.dark)+'" stroke-width="2" stroke-linecap="round"'));
    }
    return s;
  }
  function landscape(w,c,chapter){
    let s='';
    if(chapter===0){
      s+=group(0,0,1,path('M0 456 Q84 414 151 453T369 463T597 456T870 445L950 450V505H0Z',c.far),'opacity=".65"');
      s+=rect(0,481,w,77,c.near);
      for(let i=0;i<54;i++){
        const x=(i*139+33)%w,y=490+(i*17)%65;
        s+=rect(x,y,12+(i*59)%44,2+i%2,i%3?c.bright:c.dark,1,'opacity=".48"');
      }
      s+=group(w*.17,501,.76,path('M-45 0H48L31 16H-30Z',c.dark)+
        path('M-3 -5V-62L-40 -5Z',off)+path('M2 -54V-5H31Z','#FFCF8B')+
        path('M2 -62V-74H20Z','#D85235')+rect(-3,-73,4,74,c.dark));
      s+=group(w*.80,522,.85,path('M-14 0 -9 -53H9L14 0Z',off)+
        path('M-12 -15H12L11 -29H-11Z M-9 -45H9V-53H-9Z','#D65437')+
        rect(-13,-55,26,5,c.dark)+rect(-8,-71,16,16,c.dark)+rect(-5,-68,10,11,'#FFD269')+
        path('M-12 -71 0 -84 12 -71Z','#C54F33')+rect(-3,-11,6,11,c.dark));
      s+=path('M'+w*.61+' 558Q'+w*.78+' 477 '+w*.9+' 524L'+w+' 501V558Z',c.dark);
    }else{
      const peak=(x,y,scale)=>group(x,y,scale,path('M-190 144 -98 78 -70 87 0 0 79 80 111 60 188 145Z',c.far)+
        path('M0 0 80 80 111 60 188 145 13 145Z',c.near)+
        path('M-39 48 0 0 43 44 15 33 4 44 -12 34Z',c.mist));
      for(let i=0;i<6;i++)s+=peak(w*(i-.08)/4,399+Math.round(39*Math.abs(Math.sin(i*2))),1.1);
      s+=rect(0,514,w,44,c.near);
      for(let i=0;i<w+30;i+=13){
        const h=18+Math.abs(Math.sin(i*31))*38;
        s+=group(i,548+(i%9),h/50,path('M0 -57 -12 -36 -6 -36 -18 -17 -10 -17 -24 0H24L9 -17H17L6 -36H11Z',c.dark));
      }
      s+=rect(0,547,w,11,c.dark);
      for(let i=0;i<3;i++){
        s+=group(w*.28+36*i,536,i===1?.89:.66,rect(-17,-20,34,24,c.mist)+
          path('M-22 -18 0 -39 22 -18Z','#BD5640')+rect(-10,-14,9,10,'#FFBD55')+rect(6,-12,7,16,c.near));
      }
    }
    return s;
  }
  function scene(data,compact=false){
    const {route:r,index,path:history,trace,stamps}=data;
    const n=r.flags.length,chapter=Math.floor(index/6),the=themes[chapter];
    const w=compact?500:914,x0=compact?77:107,end=w-(compact?48:89);
    const step=(end-x0)/n,at=k=>x0+step*k,level=(k,h)=>106+k*209+(h-1)*43;
    const now=history.length;
    let content=sky(w,the,chapter)+landscape(w,the,chapter);
    for(let k=0;k<2;k++){
      const top=level(k,1)-22;
      content+=rect(9,top-4,w-18,180,'#FFFEF7',19,'fill-opacity="'+(chapter===2?.70:.57)+'" stroke="#FFFDEF" stroke-width="1.3"');
      const x=compact?26:40;
      for(let h=1;h<=4;h++){
        const y=level(k,h);
        content+=path('M'+(x0-13)+' '+y+'H'+(end+19),'none','stroke="#476B75" opacity=".32" stroke-dasharray="4 6" stroke-width="1.4"');
        if(+data.pair[k]===h)content+=circle(x,y,14,bird[k]);
        content+=label(x,y,h,+data.pair[k]===h?'white':ink,19);
      }
      const name=k?'蓝鸥':'红鸥';
      content+=rect(12,top-32,66,26,bird[k],12)+label(45,top-19,name,'white',17);
      for(let i=0;i<=n;i++)for(let h=1;h<=4;h++){
        content+=circle(at(i),level(k,h),3,'#668894','opacity=".66"');
      }
    }
    for(let j=1;j<=n;j++){
      const x=at(j),active=j===now+1;
      const fg=active?'#FFFDF6':ink,bg=active?ink:'#F9FFF8';
      if(active){
        for(let k=0;k<2;k++){
          const y=level(k,1)-20;
          content+=rect(x-18,y,36,169,'#FFE399',13,'opacity=".54"');
        }
      }
      const width=Math.min(step-5,76);
      content+=rect(x-width/2,12,width,51,bg,12,'stroke="'+(active?'#FFCC67':off)+'" stroke-width="2"')+
        label(x,26,j,active?'#FFD374':ink,16)+label(x,48,step<62?(r.flags[j-1]==='+'?'同':'反'):(r.flags[j-1]==='+'?'同向':'反向'),fg,19);
    }
    for(let k=0;k<2;k++){
      const y=j=>level(k,+trace[j][k]),home=level(k,+r.target[k]);
      if(now){
        let d='M'+at(0)+' '+y(0);
        for(let j=1;j<=now;j++)d+='L'+at(j)+' '+y(j);
        content+=path(d,'none','stroke="white" stroke-width="7" stroke-linejoin="round"')+
          path(d,'none','stroke="'+bird[k]+'" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"');
        for(let j=0;j<now;j++)content+=circle(at(j),y(j),5.3,off,'stroke="'+bird[k]+'" stroke-width="2.7"');
      }
      if(!data.ended){
        const dest=new Set();
        for(const d of ['U','D']){
          const next=root.WindPost.step(r,data.pair,now,d);
          const ty=level(k,+next[k]);
          if(ty===home&&now+1===n||dest.has(ty))continue;
          dest.add(ty);
          content+=path('M'+at(now)+' '+y(now)+'L'+at(now+1)+' '+ty,'none',
            'stroke="'+bird[k]+'" stroke-width="2.3" stroke-dasharray="5 5" opacity=".64"');
          content+=circle(at(now+1),ty,7,off,'stroke="'+bird[k]+'" stroke-width="2.3"');
        }
      }
      content+=group(at(n),home,compact?.84:1,nest(k));
    }
    r.marks.forEach(([turn,which,height],i)=>{
      if(turn===now&&stamps[i]==='hit')return;
      content+=group(at(turn),level(which,height),compact?.90:1,seal(stamps[i]));
    });
    for(let k=0;k<2;k++){
      const y=level(k,+data.pair[k]),x=at(now);
      const atHome=data.ended&&data.pair[k]===r.target[k];
      const nearStamp=r.marks.some(([t,sky,h])=>t===now&&k===sky&&h===+data.pair[k]);
      if(atHome){
        content+=group(x,y-12,compact?.58:.76,gull(k));
        content+=path('M'+(x-15)+' '+(y+5)+'q15 26 30 0z','#AB6437','stroke="#FFF6D8" stroke-width="2"');
      }else content+=group(x,y+3,compact?.72:1.06,gull(k));
      if(nearStamp)content+=group(x-21,y+13,.65,seal('hit'));
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' 558" aria-hidden="true" focusable="false">'+content+'</svg>';
  }
  function stamp(index,full){
    const chapter=Math.floor(index/6),c=themes[chapter];
    let body=rect(3,3,130,104,off,7,'stroke="#BAA581" stroke-width="2" stroke-dasharray="4 3"')+
      rect(11,11,114,88,c.sky[0],3)+circle(93,36,16,c.sun)+circle(93,36,21,c.sun,'opacity=".20"');
    if(chapter===0){
      body+=rect(11,69,114,30,c.near);
      body+=path('M11 94Q26 63 60 83T125 72V99H11Z',c.dark);
      body+=path('M20 83 25 53H35L40 83Z',off)+path('M24 62H36L37 70H23Z','#CF5235')+
        rect(23,46,14,9,c.dark)+rect(26,48,8,5,c.sun)+path('M22 46 30 38 38 46Z','#BB4324');
    }else{
      body+=path('M11 76 37 45 50 63 83 32 125 72V99H11Z',c.near)+
        path('M59 54 83 32 106 54 86 47 80 54 74 48Z',off)+
        path('M11 71 32 67 91 82 125 63V99H11Z',c.dark);
      if(chapter===2)body+=circle(36,29,2.7,c.sun)+circle(22,38,1.5,c.sun)+circle(112,52,2,c.sun);
    }
    body+=group(56,36,.72,gull(index%2));
    if(full)body+=group(107,83,1.13,seal('hit'));
    return '<svg viewBox="0 0 136 110" aria-hidden="true" focusable="false">'+body+'</svg>';
  }
  root.WindArt={scene,gull,seal,stamp};
})(globalThis);
