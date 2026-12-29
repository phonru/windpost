(function(root){
  'use strict';
  // Each pair is north sky, south sky. Marks are turn, sky (0/1), height.
  const routes=[
    {"title":"灯塔的回信","seal":"初航","letter":"灯塔亮起第一盏灯。海鸟把信纸叠成船，放进了清晨的潮水里。","start":"22","flags":"++","target":"22","marks":[[1,0,1]]},
    {"title":"倒影之间","seal":"潮纹","letter":"小船经过拱桥。桥下的倒影翻了身，让出一条明亮的水路。","start":"32","flags":"++-","target":"23","marks":[[1,0,2]]},
    {"title":"白浪高墙","seal":"浪尖","letter":"浪花撞上堤岸，落下时像一场白色的雨。信封的边角只湿了一点。","start":"23","flags":"-+-","target":"14","marks":[[2,0,1]]},
    {"title":"蓝礁转角","seal":"礁石","letter":"寄居蟹把退潮后的浅水洼当作镜子，理好了它的两根触角。","start":"33","flags":"+-++","target":"34","marks":[[3,1,4]]},
    {"title":"贝壳合唱","seal":"扇贝","letter":"有人把耳朵贴在空贝壳上。壳里传来的是另一头港湾的钟声。","start":"23","flags":"-+-+","target":"44","marks":[[3,1,3]]},
    {"title":"海岸末班船","seal":"船票","letter":"船长给两只纸鸥留了最靠窗的位置。下一程，去山里送信。","start":"33","flags":"+--+-","target":"34","marks":[[3,1,3]]},
    {"title":"山口借风","seal":"松针","letter":"山口挂满松针。每片针叶都替路过的云梳去一小滴水。","start":"22","flags":"-++-+","target":"32","marks":[[4,0,4]]},
    {"title":"杉林小站","seal":"树轮","letter":"护林人收到了春天的第一张明信片。背面印着一圈新鲜的年轮。","start":"32","flags":"+++-++","target":"42","marks":[[1,1,3],[3,0,4]]},
    {"title":"穿过薄雾","seal":"雾珠","letter":"雾散开时，屋瓦上的水珠滚进了同一只茶杯。","start":"22","flags":"-+++-+","target":"13","marks":[[2,0,2],[4,1,4]]},
    {"title":"溪谷石桥","seal":"溪流","letter":"溪水从桥洞里带来几片红叶，一片一片顺着石阶排开。","start":"23","flags":"+-++--","target":"33","marks":[[3,1,4],[5,0,4]]},
    {"title":"云顶邮筒","seal":"山雀","letter":"山雀挑了最高的木桩歇脚。它正在等一张画着海的邮票。","start":"22","flags":"-++--++","target":"24","marks":[[2,1,2],[5,0,1]]},
    {"title":"雪线以南","seal":"雪松","letter":"雪线边的风停了。远处的城镇已经点亮窗灯，像一盘刚烤好的饼干。","start":"32","flags":"+-+--++","target":"33","marks":[[2,0,3],[5,1,3]]},
    {"title":"暮色第一星","seal":"星砂","letter":"一粒微光落在信封的折痕中，陪着纸鸥飞过紫色的屋脊。","start":"33","flags":"-++-+--","target":"12","marks":[[2,0,1],[5,1,1]]},
    {"title":"沿月牙转弯","seal":"弯月","letter":"弯月在云间轻轻划了一桨。夜色向两边漾开。","start":"23","flags":"--++-++","target":"31","marks":[[3,1,1],[5,0,4]]},
    {"title":"流星的地址","seal":"流星","letter":"这封信没有门牌。收件人说，循着最亮的尾迹就能找到它。","start":"33","flags":"+++---++","target":"22","marks":[[4,0,2],[7,1,3]]},
    {"title":"天河摆渡","seal":"银河","letter":"星光聚成一条浅河。摆渡人收走一声晚安，当作船钱。","start":"32","flags":"-+---+-+","target":"43","marks":[[2,1,1],[6,0,4]]},
    {"title":"长夜尽头","seal":"极光","letter":"北方的天空抖开一条绿丝带。纸鸥把它系在最后一只信封上。","start":"33","flags":"+-+++-+-","target":"24","marks":[[3,0,4],[6,1,3]]},
    {"title":"寄回黎明","seal":"朝霞","letter":"最后一封信寄给清晨的灯塔。它打开门，迎来两只带着星光的老朋友。","start":"23","flags":"---+++--","target":"32","marks":[[4,0,3],[7,1,3]]}
  ];
  const chapters=['海港来风','翻越杉岭','星河夜航'];
  const api={routes,chapters};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.WindRoutes=api;
})(globalThis);
