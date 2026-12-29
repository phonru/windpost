(function(){
  'use strict';
  const W=WindPost,A=WindArt,$=id=>document.getElementById(id);
  const put=(id,t)=>{$(id).textContent=t;};
  const on=(id,fn)=>$(id).addEventListener('click',fn);
  const el=(tag,t='',cls='')=>{const n=document.createElement(tag);n.textContent=t;n.className=cls;return n;};
  const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const wind=v=>v==='+'?'同向':'反向';
  const sky=k=>k?'蓝鸥':'红鸥',dir=k=>k==='U'?'上':'下';
  const pair=v=>'红鸥 '+v[0]+' 层，蓝鸥 '+v[1]+' 层';
  const markState={ahead:'待收',hit:'已收',miss:'错过'};
  const seconds=v=>String(v/1000)+' 秒';
  const vault=new WindProgress.Vault(()=>window.localStorage);
  let game=vault.start(),data=W.state(game),book=W.status(game),mode='play',group=0,page=0;
  let scan=new WindScan(game.delay,game.guard),timer=null,compact=false,importing=null,pending=0,testPress=0;
  const controls=$('controls'),actions=$('buttons');
  let choices=[],latest='',textPage=0;
  function update(next){
    game=next;data=W.state(game);book=W.status(game);
    vault.commit(game);put('memory',vault.message);scan.setSpeed(game.delay,game.guard);
  }
  function art(){
    compact=$('scene').clientWidth<610;
    $('scene').innerHTML=A.scene(data,compact);
    $('scene').setAttribute('aria-label','双鸥航线。当前 '+pair(data.pair)+'。目标 '+pair(data.route.target)+'。下方有文字说明。');
  }
  function renderBoard(){
    const {route:r,index,path,trace,pair:here,stamps}=data;
    put('chapter',W.chapters[Math.floor(index/6)]+' · '+String(index+1).padStart(2,'0'));
    put('title',r.title);put('landed','收到信笺 '+book.landed+' / 18');put('full','全戳纪念章 '+book.full+' / 18');
    put('length',path.length+' / '+r.flags.length+' 列');
    put('task',data.landed?'两只纸鸥已到巢':data.ended?'到达末列，还需调整':'送两只纸鸥到旗巢');
    const group=$('flights');group.replaceChildren();
    for(let i=0;i<2;i++){
      const item=el('div','','flight');
      item.append(el('b',sky(i)+' '+here[i]+' 层'),el('span','旗巢在 '+r.target[i]+' 层'));group.append(item);
    }
    const seals=$('stamps');seals.replaceChildren();
    for(const [i,[t,k,h]] of r.marks.entries()){
      const n=el('div','','seal');
      n.innerHTML='<svg viewBox="-19 -19 38 38" aria-hidden="true">'+A.seal(stamps[i])+'</svg>';
      n.append(el('span','第 '+t+' 列 '+sky(k)+' '+h+' 层 · '+markState[stamps[i]]));seals.append(n);
    }
    $('log').replaceChildren(...range(r.flags.length,j=>{
      const mark=r.marks.find(m=>m[0]===j+1);
      const note=mark?'，邮戳在'+sky(mark[1])+mark[2]+'层':'';
      const command=path[j]?'，已选向'+dir(path[j])+'，'+pair(trace[j+1]):j===path.length?'，即将进入':'，未飞';
      return el('li',wind(r.flags[j])+note+command);
    }));
    art();
  }
  const add=(id,title,detail='',style='')=>choices.push({id,title,detail,style});
  const head=(section,title)=>{put('sectionLabel',section);put('heading',title);};
  const say=t=>$('info').append(el('p',t));
  const back=()=>add('play','返回航线');
  function card(){
    const card=el('div','','postcard');
    card.innerHTML=A.stamp(data.index,data.record.full);
    card.append(el('p',data.route.letter));$('info').append(card);
  }
  function preview(direction){
    const v=W.preview(data.route,data.path,direction);
    const desc=range(2,i=>sky(i)+' '+v.pair[i]+' 层'+(v.edge[i]?'停边':'')).join(' · ');
    return desc+(v.stamps?' · 得戳':'');
  }
  function flight(){
    const {route:r,index,path,landed,ended,full,hits}=data;
    if(!ended){
      const t=path.length;
      head('第 '+(t+1)+' 列 · '+wind(r.flags[t]),r.flags[t]==='+'?'两只一起升降':'蓝鸥往相反方向飞');
      say(r.flags[t]==='+'?'红鸥和蓝鸥都跟着风走。':'红鸥顺风，蓝鸥反向。');
      if(!path.length&&index<3)say('1 层最高，4 层最低。到边就原层前进。星形邮戳可以选收。');
      const incoming=r.marks.find(m=>m[0]===t+1);
      if(incoming)say('这一列的邮戳在'+sky(incoming[1])+incoming[2]+'层。');
      add('U','向上吹',preview('U'),'fly up');
      add('D','向下吹',preview('D'),'fly down');
      if(path.length)add('undo','撤回上一步');
      add('menu','航行菜单','提示、暂停、重飞与选关');
      return;
    }
    if(landed){
      head('第 '+(index+1)+' 封信 · '+r.seal,full?'邮戳收齐，来信抵达':'两只都到巢了');
      card();
      say('本次收集 '+hits+' / '+r.marks.length+' 枚途中邮戳。'+(data.record.full?'已收藏全戳纪念章。':'还可以重飞收齐邮戳。'));
      if(index<17)add('next','下一条航线',W.routes[index+1].title,'primary');
      else add('album','打开航线册','收到了 '+book.landed+' 封信','primary');
      add('undo','撤回上一步','已收藏的信笺会保留');
      add('restart','重飞本关');
    }else{
      head('末列 · 还需调整','纸鸥落在哪里了？');
      for(let k=0;k<2;k++)say(sky(k)+'落在 '+data.pair[k]+' 层，'+
        (data.pair[k]===r.target[k]?'已经到巢。':'巢在 '+r.target[k]+' 层。'));
      add('undo','撤回上一步','','primary');
      add('advice','看看提示');
      add('restart','重飞本关');
    }
    add('menu','航行菜单');
  }
  function hint(full){
    const value=W.hint(data.index,data.path,full);
    head(full?'收齐所有邮戳并到巢':'两只都到巢',value.undo?'先往回飞':value.choices.length?'下一步可以这样选':'已完成这个目标');
    if(value.undo){
      say('当前走法已经无法达成这个目标。至少需要撤回 '+value.undo+' 步，回到第 '+(data.path.length-value.undo+1)+' 列前。');
      say('这里只给建议，不会自动撤回。');
    }else if(value.choices.length){
      say(value.choices.length===2?'往上和往下都还有机会，看看后面的风牌。':
        '第 '+(data.path.length+1)+' 列选「向'+dir(value.choices[0])+'吹」。'+preview(value.choices[0])+'。');
      say('从这里共有 '+value.count+' 种达成目标的走法。');
    }else say('这条航线的目标已经达成。');
    back();if(value.undo)add('undo','只撤回一步');add('advice','换个目标');
  }
  function menu(){
    const r=data.route;
    switch(mode){
      case 'play':flight();break;
      case 'menu':
        head('航行菜单',r.title);back();add('advice','按需提示');add('pause','暂停轮选与航行');add('more','航线和存档');add('control','玩法与轮选设置');break;
      case 'more':
        head('管理航程','航线和存档');add('menu','返回菜单');add('album','航线册','换关不会清除当前路线');
        add('restart','重飞本关');add('download','下载存档');if(data.record.landed)add('letter','重读来信');break;
      case 'control':
        head('操作设置','玩法与轮选');add('menu','返回菜单');add('rules','怎么玩');
        add('settings','轮选速度与防连按');add('test','试按区','不操作纸鸥');add('scan',scan.active?'改为手动操作':'开始单键轮选');break;
      case 'rules':
        head('航行指南','一阵风，两片天空');
        say('每次吹风向右前进一列。上方的红鸥跟随你选的方向，下方的蓝鸥遇「同」照做，遇「反」反着飞。');
        say('1 层最高，4 层最低。遇边留在原层，仍然前进一步。末列两只都落在各自旗巢，就能收到一封信。');
        say('途中经过星形邮戳就能收集。一次收齐再到巢，可得该关纪念章。可选收，无须抢时间。');
        back();add('overview','停下来看全图');add('how','单键操作说明');add('text','查看文字航线');break;
      case 'text':{
        const time=textPage+1,lines=$('log').children;
        head('文字航线 · '+time+' / '+lines.length,r.title);
        say('当前 '+pair(data.pair)+'。目标 '+pair(r.target)+'。');
        add('textNext','第 '+time+' 列 · 看下一列',lines[textPage].textContent,'primary');
        add('textPrior','看上一列');back();add('rules','返回玩法');break;
      }
      case 'how':
        head('单键轮选','短按一次，选择一项');
        say('首次按空格或回车启动。等橙框移到想要的选项，短按一次选中。错过可以等下一轮，游戏不会替你走。');
        say('按住不重复执行，松开后才重新计时。切换窗口会暂停轮选，回来先按一次恢复。需要使用 Tab 或系统扫描时可改为手动。');
        back();add('control','玩法与轮选设置');break;
      case 'settings':
        head('单键设置','选择适合的节奏');
        say('每次切换后都会留出完整一段时间。误触过滤从上次松键后开始。');
        add('control','返回设置');add('speed','变更轮选间隔',seconds(game.delay)+' 一项，下一档 '+seconds(nextValue(W.delays,game.delay)));
        add('guard','变更防连按',game.guard+' 毫秒，下一档 '+nextValue(W.guards,game.guard)+' 毫秒');
        add('test','试按区');back();break;
      case 'test':
        head('只试按，不记进度','确认按压节奏');
        say('成功接收 '+testPress+' 次试按。每次选中「试按」应只增加一次。');
        add('press','试按一次','当前计数 '+testPress,'primary');add('settings','轮选设置');back();break;
      case 'advice':
        head('按需求助','你想怎样到巢？');back();add('tip','只求到巢');add('perfect','想收齐邮戳');add('overview','停下来看全图');add('text','查看文字航线');break;
      case 'tip':case 'perfect':hint(mode==='perfect');break;
      case 'restart':
        head('重新出发','要重飞这一关吗？');say('当前走法会清空。已收集的信笺和纪念章会保留。');
        add('play','取消，保持原路线');add('confirmRestart','从头重飞');break;
      case 'album':
        head('所有航线均可直接进入','航线册');back();
        W.chapters.forEach((title,k)=>add('chapter'+k,title,'第 '+(6*k+1)+'–'+(6*k+6)+' 关 · '+book.list.slice(6*k,6*k+6).filter(q=>q.landed).length+' 封信'));break;
      case 'chapter':
        head('航线册 · '+(page+1)+' / 2',W.chapters[group]);
        for(let i=group*6+page*3;i<group*6+page*3+3;i++){
          const result=book.list[i];
          add('route'+i,(i+1)+'　'+W.routes[i].title,(result.full?'全戳纪念章':result.landed?'已收信':'尚未到巢')+
            (game.paths[i]?' · 已飞 '+game.paths[i].length+' 列':''));
        }
        add('flip',page?'前三关':'后三关');add('album','返回航线册');break;
      case 'letter':
        head('收藏的信笺',r.title);card();back();add('album','航线册');break;
      case 'pause':
        head('航线已保留','慢慢来，风会等你');
        say('轮选已暂停。按一次只会恢复，不会向前飞。');add('resume','继续航行','','primary');break;
      case 'loading':
        head('本机存档','正在核对文件');add('play','取消读取');break;
      case 'load':
        head('本机存档','替换当前进度？');
        say('文件记录了 '+W.status(importing).landed+' 封信，将打开第 '+(importing.index+1)+' 关。替换前可下载当前进度。');
        add('play','取消，保留当前进度');add('download','下载当前存档');add('accept','替换进度');break;
    }
  }
  function nextValue(values,current){return values[(values.indexOf(current)+1)%values.length];}

  let prior='play';
  function syncScan(){
    clearTimeout(timer);timer=null;
    const enabled=scan.active,stopped=scan.paused;
    $('scanLine').hidden=!enabled;
    controls.classList.toggle('scanning',enabled);
    $('scan').setAttribute('aria-pressed',String(enabled));put('scan',enabled?'改为手动':'单键轮选');
    const switchLabel=actions.querySelector('[data-action=scan] strong');
    if(switchLabel)switchLabel.textContent=enabled?'改为手动操作':'开始单键轮选';
    put('pause',stopped?'继续':'暂停');
    put('scanState',stopped?'已暂停':'单键轮选');
    put('scanDetail',stopped?'按一次恢复':seconds(game.delay)+' 一项 · 空格或回车选中');
    let focus;
    for(const b of actions.children){
      const active=enabled&&!stopped&&scan.item===b.dataset.action;
      b.classList.toggle('scanned',active);
      if(active){b.setAttribute('aria-current','true');focus=b;}else b.removeAttribute('aria-current');
    }
    if(focus){
      const r=focus.getBoundingClientRect();
      if(r.top<7||r.bottom>innerHeight-7)focus.scrollIntoView({block:'nearest'});
    }
    if(enabled&&!stopped&&Number.isFinite(scan.due)){
      timer=setTimeout(()=>{
        scan.tick(performance.now());syncScan();
      },Math.max(1,Math.ceil(scan.due-performance.now())));
    }
  }
  function render(focus=false){
    renderBoard();choices=[];$('info').replaceChildren();menu();
    const nodes=choices.map(c=>{
      const b=el('button','','choice '+c.style);b.dataset.action=c.id;b.type='button';
      if(c.id==='U'||c.id==='D'){
        const arrow=el('span',c.id==='U'?'↑':'↓','arrow');arrow.setAttribute('aria-hidden','true');b.append(arrow);
      }
      const line=el('span');line.append(el('strong',c.title));
      if(c.detail)line.append(el('small',c.detail));b.append(line);
      b.addEventListener('click',()=>act(c.id));return b;
    });
    actions.replaceChildren(...nodes);actions.dataset.mode=mode;
    put('message',latest);put('memory',vault.message);
    put('hint',scan.active?'等橙框移到目标再短按，错过可以等下一轮。按 Tab 改为手动。':
      '可点按钮或用 Tab 选中后按回车。单键操作时，先按一次空格启动轮选，再按一次选中。');
    scan.reset(choices.map(c=>c.id),performance.now());syncScan();
    if(focus){
      if(scan.active){$('heading').focus({preventScroll:true});}
      else if(nodes[0])nodes[0].focus({preventScroll:true});
      const rect=actions.getBoundingClientRect();
      if(rect.height<innerHeight-12&&(rect.bottom>innerHeight-5||rect.top<5)){
        if(controls.offsetHeight<innerHeight-15)controls.scrollIntoView({block:'nearest'});
        else actions.scrollIntoView({block:'nearest'});
      }else if(!scan.active&&nodes[0]&&rect.height>=innerHeight-12)nodes[0].scrollIntoView({block:'nearest'});
    }
  }
  function download(){
    const url=URL.createObjectURL(new Blob([W.save(game)],{type:'application/json;charset=utf-8'}));
    const a=el('a');a.download='windpost.json';a.href=url;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    latest='已请求下载存档，请到下载目录确认。';
  }
  function hold(){
    if(mode==='pause')return;
    if(mode==='loading'){pending++;mode='play';}
    prior=mode;mode='pause';scan.pause();latest='';render(true);
  }
  function resume(){
    if(mode!=='pause')return;
    if($('overview').open)$('overview').close();
    mode=prior;scan.resume(performance.now());latest='已恢复，没有前进。';render(true);
  }
  function showOverview(){
    $('largeMap').innerHTML=A.scene(data,window.innerWidth<540).replaceAll('day','largeDay');
    $('largeMap').setAttribute('role','img');
    $('largeMap').setAttribute('aria-label','当前 '+pair(data.pair)+'。目标 '+pair(data.route.target)+'。');
  }
  on('closeMap',resume);
  $('overview').addEventListener('cancel',e=>{e.preventDefault();resume();});
  function act(id){
    if(mode==='pause'){resume();return;}
    latest='';
    if(id==='pause'){hold();return;}
    if(id==='overview'){
      hold();prior='play';showOverview();$('overview').showModal();return;
    }
    if(mode==='loading'&&id!=='download')pending++;
    if(mode==='load'&&!['download','accept'].includes(id))importing=null;
    if(id==='U'||id==='D'||id==='undo'||id==='confirmRestart'){
      update(W.change(game,id==='confirmRestart'?'restart':id));mode='play';
      latest=(id==='undo'?'已撤回。':id==='confirmRestart'?'已回到起点。':'刚才向'+dir(id)+'吹。')+pair(data.pair)+'。';
    }else if(id==='next'||/^route\d+$/.test(id)){
      update(W.choose(game,id==='next'?game.index+1:Number(id.slice(5))));mode='play';
    }else if(/^chapter[0-2]$/.test(id)){
      group=Number(id.at(-1));page=0;mode='chapter';
    }else if(id==='flip')page=1-page;
    else if(id==='textNext'||id==='textPrior'){
      const n=data.route.flags.length;textPage=(textPage+n+(id==='textNext'?1:-1))%n;
    }
    else if(id==='speed'||id==='guard'){
      const next={...game};
      if(id==='speed')next.delay=nextValue(W.delays,game.delay);
      else next.guard=nextValue(W.guards,game.guard);
      update(next);latest='已设置为每项 '+seconds(game.delay)+'，防连按 '+game.guard+' 毫秒。';
    }
    else if(id==='press')testPress++;
    else if(id==='scan'){
      if(scan.active)scan.disable();else scan.enable(performance.now());
      mode='play';
      latest=scan.active?'轮选已开启。短按一次选中当前项。':'已改为手动。按 Esc 后再按一次空格可开启轮选。';
    }else if(id==='download')download();
    else if(id==='accept'){
      update(importing);importing=null;mode='play';latest='已打开文件中的进度。';
    }else{
      mode=id;
      if(mode==='test')testPress=0;
      if(mode==='text')textPage=Math.min(data.path.length,data.route.flags.length-1);
    }
    render(true);
    if(id==='scan'&&!scan.active)document.activeElement?.blur();
  }
  for(const [button,target] of [['routes','album'],['rules','rules'],['pause','pause'],['scan','scan'],['download','download']])on(button,()=>act(target));
  on('upload',()=>{
    if(mode==='pause'){resume();return;}
    if(scan.active)scan.disable();
    mode='play';render(false);$('file').click();
  });
  $('file').addEventListener('change',async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    const token=++pending;mode='loading';latest='';render(true);
    try{
      if(file.size>16384)throw Error('存档超过 16 KiB');
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      if(token!==pending||mode!=='loading')return;
      importing=W.load(text);mode='load';
    }catch{
      if(token!==pending||mode!=='loading')return;
      mode='play';latest='无法核对存档，进度未改变。请用本游戏保存的 JSON。';
    }
    render(true);
  });
  const activation=e=>e.key===' '||e.key==='Enter';
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    if(e.key==='Escape'){
      e.preventDefault();if(e.repeat)return;
      if(mode==='pause'){resume();return;}
      if(scan.active)scan.disable();
      act('play');document.activeElement?.blur();return;
    }
    if(e.key==='Tab'&&scan.active&&mode!=='pause'){
      scan.disable();syncScan();put('hint','已切换为手动。按 Esc 后再按一次空格可重新启动轮选。');
      return;
    }
    if(!activation(e))return;
    const native=e.target.closest('button,summary,input,a,select,textarea');
    if(!scan.active&&!scan.paused&&native){
      if(e.repeat||scan.held!==null||performance.now()<scan.blocked)e.preventDefault();
      return;
    }
    e.preventDefault();
    const event=scan.down(e.code||e.key,performance.now(),e.repeat);
    if(!event)return;
    if(event.kind==='resume')resume();
    else if(event.kind==='enable'){
      latest='单键轮选已开启。当前航线保持不变。';render(true);
    }else act(event.item);
    syncScan();
  });
  document.addEventListener('keyup',e=>{
    if(scan.up(e.code||e.key,performance.now())){e.preventDefault();syncScan();}
  });
  function away(){
    const active=scan.active;scan.blur();
    if(active&&mode!=='pause')hold();
    syncScan();
  }
  window.addEventListener('blur',away);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)away();});
  window.addEventListener('storage',e=>{
    if(e.key===null||e.key===WindProgress.key){vault.compare();put('memory',vault.message);}
  });
  window.addEventListener('resize',()=>{
    if(compact!==($('scene').clientWidth<610))art();
    if($('overview').open)showOverview();
  });
  render();
})();
