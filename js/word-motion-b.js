// 줄기과학 4-1 • 5~8강. Timelines are functions of the shared clock, in seconds.
(() => {
  'use strict';
  const {PI,cos,sin,min,max,abs}=Math, tau=2*PI;
  const navy='#173958', ink='#264968', teal='#00796e', blue='#1662b3', sea='#4cb8df',
    sky='#e2f7ff', grass='#cae9be', mint='#77cb93', jade='#228363', white='#fff',
    earth='#b27854', sand='#ffda93', rock='#60758a', gold='#ffb134', red='#db5037', orange='#ff7639';
  const clamp=x=>min(1,max(0,x)), frac=x=>x-Math.floor(x), rnd=i=>frac(sin(i*127.1+7.3)*43758),
    smooth=x=>(x=clamp(x),x*x*(3-2*x)), seq=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
  window.JulgiMotionB=(canvas,w)=>{
    const c=canvas.getContext('2d'), name=w.word, is=(...names)=>names.includes(name);
    let t,p;
    const step=(start,end)=>smooth((p-start)/(end-start));
    function grad(y,b,a,z){const g=c.createLinearGradient(0,y,0,b);g.addColorStop(0,a);g.addColorStop(1,z);return g}
    function paint(s,f,l,b=3){if(f){c.fillStyle=f;c.fill(s)}if(l&&b>0){c.strokeStyle=l;c.lineWidth=b;c.stroke(s)}return s}
    const path=(d,...args)=>paint(new Path2D(d),...args);
    function box(x,y,a,b,r,f,l,h){let s=new Path2D();s.roundRect(x,y,a,b,r);return paint(s,f,l,h)}
    function oval(x,y,a,b,f,l,h,q=0){let s=new Path2D();s.ellipse(x,y,max(.01,a),max(.01,b),q,0,tau);return paint(s,f,l,h)}
    const dot=(x,y,r,f,l,h)=>oval(x,y,r,r,f,l,h);
    function line(x,y,a,b,f=ink,h=5){let s=new Path2D();s.moveTo(x,y);s.lineTo(a,b);paint(s,null,f,h)}
    function at(x,y,s,draw,q=0){if(s<=0)return;c.save();c.translate(x,y);c.rotate(q);c.scale(s,s);draw();c.restore()}
    function fade(u,draw){c.save();c.globalAlpha*=clamp(u);draw();c.restore()}
    function inside(shape,draw){c.save();c.clip(shape);draw();c.restore()}
    function arrow(x,y,a,b,f=blue,h=7){
      let d=Math.hypot(a-x,b-y); if(d<15)return;
      at(x,y,1,()=>{line(0,0,d-11,0,f,h);path('M'+d+' 0l-22 -13v26z',f)},Math.atan2(b-y,a-x))
    }
    function label(s,x,y,f=navy,size=35){
      c.font='bold '+size+'px "Pretendard","Malgun Gothic",sans-serif';c.textAlign='center';c.textBaseline='middle';
      let width=c.measureText(s).width+36;
      box(x-width/2,y-size/2-11,width,size+22,14,'#fffffff2','#d5e4ea',2);
      c.fillStyle=f;c.fillText(s,x,y+1)
    }
    const note=(s,f=navy)=>label(s,400,448,f,36);
    function points(n,xy){return Array.from({length:n},(_,i)=>xy(i/(n-1),i))}
    function trail(pts,f,h){let s=new Path2D();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));paint(s,null,f,h)}
    function ground(y=310){
      box(0,y,800,500-y,0,grad(y,500,'#eec18b','#bc835b'));
      seq(56,i=>oval(800*rnd(i),y+10+(480-y)*rnd(i+133),4+rnd(i+721)*9,4,i%2?'#ab684644':'#fff0bc88'))
    }
    function tree(x,y,s=1){
      at(x,y,s,()=>{oval(0,0,35,9,'#3c70552a');line(0,-48,0,0,'#956141',11);
        oval(0,-56,32,43,jade);oval(-7,-66,25,30,'#40a86f');oval(-12,-75,13,14,'#79cd72')})
    }
    function house(x,y,s=1){
      at(x,y,s,()=>{box(-50,-64,100,64,4,'#fff4cc',ink);box(-13,-39,26,39,2,ink);
        for(let d of [-32,32])box(d-8,-41,16,19,2,'#6aceea',ink);
        path('M-63 -61L0 -109L63 -61Z',orange,ink,4);line(-37,-74,0,-101,sand,4)})
    }
    function stone(x,y,s=1,f=rock){at(x,y,s,()=>{path('M-32 0L-25 -26L-6 -37L21 -31L36 -9L30 0Z',f,ink,2);
      path('M-25 -26L-6 -37L21 -31L3 -17Z','#ffffff51');path('M3 -17L21 -31L36 -9L30 0L2 0Z','#051f3133')})}
    function sun(x,y,r=39){
      seq(12,i=>{let a=i*PI/6;line(x+cos(a)*(r+12),y+sin(a)*(r+12),x+cos(a)*(r+26),y+sin(a)*(r+26),gold,7)});
      dot(x,y,r,'#ffcf52','#ffa727',4)
    }
    function leaf(x,y,s,q,f=jade){at(x,y,s,()=>{path('M0 0Q-7 -58 80 -35Q66 14 0 0Z',f);line(2,-2,60,-28,'#ffffff72',3)},q)}
    function plant(x,y,s){
      at(x,y,s,()=>{line(0,0,0,-136,jade,10);seq(4,i=>leaf(0,-37-i*26,1-i*.1,i%2?-.1:PI+.9,i%2?'#3ca859':jade))})
    }

    // 5강 • A channel seen in profile or in plan. Tracers follow its actual centreline.
    function stream(xy,width,speed=.17,bits=false,bank=sand){
      let pts=points(120,xy);
      trail(pts,bank,width+25);trail(pts,'#308fb8',width+5);trail(pts,sea,width);
      seq(25,i=>{
        let u=frac(t*speed+i*.618),[x,y]=xy(u),[a,b]=xy(u+.018);
        let q=Math.atan2(b-y,a-x),off=(rnd(i)-.5)*width*.69;
        at(x-sin(q)*off,y+cos(q)*off,1,()=>{
          if(bits&&i%3===0)dot(0,0,6,sand,earth,2);else line(-7,0,11,0,'#dcfcff',4)
        },q)
      })
    }
    function slope(){
      if(is('경사')){
        [0,1].forEach(i=>{
          let x=55+389*i,dy=i?95:241,u=clamp(p*(i?1.12:1.92)),y=133;
          path('M'+x+' '+y+'l305 '+dy+'V397h-305Z',sand,earth,4);
          line(x,y,x+305*u,y+dy*u,sea,16);dot(x+305*u,y+dy*u,14,blue);
          label(i?'완만한 비탈':'가파른 비탈',x+152,66)
        });note('같은 시간 동안 흐른 거리');return
      }
      if(is('지형')){
        path('M0 160L130 40L346 265L574 72L800 225V500H0Z','#8ebcaa');
        path('M0 90L339 293L704 99L800 156V500H0Z','#599d79');
        path('M0 215L368 308L800 204V500H0Z',grass);
        stream(u=>[350+145*u+90*u*sin(8*u),300+250*u],47);tree(93,320,.94);tree(183,357,.76);tree(658,292,.75);
        label('산',128,98);label('골짜기',354,251);label('평지',639,360);return
      }
      let cut=is('침식'),deposit=is('퇴적','퇴적물'),run=is('물길','관찰'),d=step(.06,.87);
      const surface=x=>112+184*smooth(x/545);
      let bed=x=>surface(x)+91-(cut?59*(1-d)*Math.exp(-(((x-220)/83)**2)):0);
      const ppt=x=>deposit?66*d*Math.exp(-(((x-620)/130)**2)):0;
      ground(0);
      path('M0 0H800V296L'+points(91,u=>[800*(1-u),surface(800*(1-u))]).join(' ')+'Z',sky);
      const profile=points(91,u=>[800*u,bed(800*u)]);
      trail(profile,earth,9);
      let end=run?min(810,154+920*p):810;
      path('M0 112L'+points(110,u=>[end*u,surface(end*u)]).join(' ')+'L'+points(110,u=>[end*(1-u),bed(end*(1-u))]).join(' ')+'Z',grad(110,380,'#66cfdf','#479fdb'));
      seq(28,i=>{let x=frac(t*.19+rnd(i))*815;if(x>end-15)return;
        let y=surface(x)+14+23*rnd(i+55);line(x,y,x+19,y+surface(x+19)-surface(x),'#ddffffbd',4)});
      if(run){trail(points(60,u=>[u*end,bed(u*end)-8]),jade,12);if(is('관찰'))seq(60,i=>{let x=rnd(i)*end;dot(x,bed(x)-11-28*rnd(i+22),5,i%2?'#23b645':gold,teal,1)});label(is('관찰')?'색 모래가 이동한 곳 살피기':'물이 지나간 길',401,95);arrow(399,133,357,288);return}
      if(deposit){
        trail(points(61,u=>[410+420*u,391-ppt(410+420*u)/2]),sand,5+43*d);
        seq(140,i=>{let x=458+rnd(i)*333,y=383-rnd(i+231)*ppt(x);oval(x,y,6,5,i%2?sand:earth)});
      }
      seq(26,i=>{
        let u=frac(t*.19+i*.618),x=cut?165+725*u:850*u;
        let h=deposit?1-smooth((x-370)/(146+rnd(i)*227)):cut?smooth((x-165)/126):1;
        let y=bed(x)-8-ppt(x)-h*(10+50*rnd(i+240));
        fade(deposit?min(1,h*4):1,()=>dot(x,y,6+3*rnd(i),i%2?sand:gold,'#86532c',2))
      });
      if(cut){arrow(270,96,215,177+d*46);label('흙이 깎이는 곳',302,54)}
      if(deposit){arrow(608,187,617,362-d*64);label(is('퇴적')?'물살이 느려져 쌓임':'쌓인 모래와 자갈',564,144)}
      if(is('운반')){arrow(271,127,515,231);label('물과 함께 이동',385,70)}
    }
    function river(){
      box(0,0,800,500,0,grass);
      seq(50,i=>oval(800*rnd(i),500*rnd(i+80),12,5,'#a8d49c'));
      const d=step(.1,.76);
      if(is('우각호')){
        let lake='M306 342C370 230 132 250 224 126C287 42 540 41 586 135C632 264 438 229 491 342';
        path(lake,null,sand,86);path(lake,null,sea,63);
        if(p>.25)line(277,335,277+248*step(.25,.53),335,sea,69);
        if(p>.5)[313,485].forEach(x=>{oval(x,282,73*step(.50,.77),30*step(.50,.77),sand)});
        [0,1].forEach(i=>stream(u=>[i?492+349*u:-35+341*u,339+39*sin(PI*u)],61,.23,false,'transparent'));
        fade(step(.56,.8),()=>label('떨어져 남은 호수',403,157));
        note(p<.5?'굽은 곳에 새 물길이 생김':'옛 물길 양끝이 막힘');return
      }
      if(is('삼각주','강어귀')){
        const delta=is('삼각주'),tip=390+(delta?248*d:0);
        box(385,0,430,500,0,grad(0,500,'#93dbed','#3997ce'));
        seq(22,i=>{let x=410+400*frac(i*.374+t*.025);line(x,rnd(i)*477,x+20,rnd(i)*477,'#ffffff90',5)});
        if(delta)path('M350 235L'+tip+' '+(226-161*d)+'Q'+(tip+45*d)+' 250 '+tip+' '+(258+152*d)+'L350 277Z',sand);
        stream(u=>[-50+469*u,250+42*sin(u*tau)],67,.17,true,'transparent');
        if(delta){
          [-1,0,1].forEach(j=>stream(u=>[394+u*(tip-372),240+u*(156*j*d+9)],23,.22,true,'transparent'));
          label('모래가 쌓인 땅',251,96);arrow(317,133,417+114*d,212-36*d)
        }else{
          seq(24,i=>{let u=frac(i*.618+t*.16);fade(1-u,()=>dot(393+325*u,251+(rnd(i)-.5)*(65+230*u),7,sand))});
          label('강물',151,161);label('바다',645,110);label('강어귀',397,382);arrow(397,341,397,269)
        }return
      }
      const restore=is('복원'),upper=is('상류'),lower=is('하류','하중도','강폭');
      const amp=restore?92*d:upper?32:lower?18:is('곡류')?126:77;
      let width=upper?60:lower?192:is('하천')?112:81;
      let xy=u=>[-84+968*u,243+amp*sin(u*8.9)];
      stream(xy,width,upper?.26:lower?.08:.13,is('하천','중류'));
      if(is('강폭')){
        let h=96*step(0,.53);arrow(432,225,432,225-h,navy);arrow(432,225,432,225+h,navy);
        label('물가에서 맞은편 물가까지',324,60);house(678,132,.81);return
      }
      if(upper){seq(22,i=>{let u=(i+.5)/22,[x,y]=xy(u);stone(x,y+(i%2?70:-21),.82+rnd(i)*.74)})}
      if(is('중류','곡류'))seq(30,i=>{let u=rnd(i),[x,y]=xy(u);stone(x,y+(i%2?1:-1)*(60+14*rnd(i+43)),.26,sand)});
      if(is('하중도','하류')){
        oval(420,224,141,52,sand);oval(428,216,124,39,is('하중도')?mint:'#ffecb3');
        if(is('하중도'))[345,381,463,497,426].forEach((x,i)=>tree(x,228+i%2*7,.62+i%3*.12))
      }
      [83,167,663,718].forEach((x,i)=>tree(x,i<2?128:437,restore?d*.82:.75));
      if(is('하류'))house(625,126,.77);
      const texts={'상류':'좁은 물길과 큰 바위','중류':'굽이치는 물길과 자갈','하류':'넓은 물길과 모래톱','복원':'굽은 물길과 풀숲 되살리기','곡류':'이쪽저쪽 굽어 흐르는 강','하천':'물길을 따라 이동하는 모래','하중도':'강물에 둘러싸인 섬'};
      note(texts[name])
    }

    function volcano(){
      let d=step(.05,.8),gas=is('화산 가스'),ash=is('화산재');
      if(is('분화구')){
        path('M0 401L184 168Q390 17 632 160L800 414V500H0Z','#768897');
        path('M0 401L184 168L284 206L134 469Z','#95a5a9');
        oval(401,179,238,107,'#d9b28b',rock,10);
        inside(oval(401,176,211,84,'#866a59'),()=>{oval(405,267,211,88+58*d,sea);oval(405,246,159,50+38*d,'#77d7e7')});
        label('움푹 파인 곳',398,53);arrow(398,89,398,167);note('물이 고이면 호수가 되기도 함');return
      }
      if(is('모형')){
        oval(400,359,355,79,'#a1b6c9',rock,6);oval(400,349,325,52,'#dce7ef',white,5);
        path('M155 348L302 162Q396 124 487 160L640 350Z','#ba7861',earth,6);
        seq(3,i=>box(305+i*58,115+10*i+21*d,69,66-18*d,16,'#ff907f',red));
        trail(points(60,u=>[479+143*u*d,169+175*u*d]),'#f24a3c',47);
        label('붉은 마시멜로',398,61);note('비탈을 따라 흐르는 용암의 모형');return
      }
      ground(353);
      path('M-20 361L208 282L340 179L433 179L604 291L820 361Z',grad(165,362,'#8e7c78','#524c54'));
      path('M-20 361L208 282L340 179L295 277L234 311Z','#b19a86');
      path('M425 179L490 268L527 282L627 356L820 361L604 291Z','#695f63');
      oval(386,179,51,13,'#463d42',rock);
      if(is('마그마')){
        oval(386,401,182,67,red);oval(386,401,168,51,'#ffbe38');
        path('M386 410Q420 319 387 184',null,red,56);path('M386 410Q420 319 387 184',null,'#ffb23e',33);
        seq(9,i=>{let u=frac(t*.31+i/9);dot(386+sin(u*PI)*14,414-232*u,7,'#fff2a8')});
        label('땅속의 마그마',181,265);arrow(252,300,304,385);label('지표',682,279);return
      }
      if(ash||gas||is('화산 분출물')){
        seq(30,i=>{let u=frac(t*.168+i/30);fade((1-u)*.61,()=>dot(386+253*u*u+sin(i*13)*34*u,164-118*sin(u*2.18)+sin(12*i)*17,12+59*u,gas?'#bdcfda':'#7c8794'))});
        if(!gas)seq(135,i=>{let u=frac(i*.618+t*.134);dot(386+u*u*384+u*51*sin(i),167-137*sin(PI*u)+u*152*rnd(i),2+rnd(i)*3,ink)});
        if(ash||gas){label(gas?'기체가 퍼지는 길':'작은 고체 알갱이',182,76);note(gas?'수증기는 눈에 보이지 않음':'바람을 타고 이동하는 화산재');return}
      }
      let lava=points(60,u=>{let a=u*(.17+.83*d);return [422+366*a,176+184*a+12*sin(a*PI)]});
      trail(lava,'#983126',44);trail(lava,'#ff5b28',33);trail(lava,'#ffc449',11);
      seq(7,i=>{let u=frac(t*.31+i/7),[x,y]=lava[Math.floor(u*59)];dot(x,y,6,'#fff89b')});
      if(!is('용암')){
        seq(20,i=>{let u=frac(i*.618+t*.49);stone(386+(rnd(i)-.5)*533*u,182-133*4*u*(1-u)+162*u*u,.17+.23*rnd(i+3),i%3?red:rock)});
        if(is('화산 분출물')){label('가스와 화산재',161,77);label('암석 조각',133,186);label('용암',638,392)}
        else note('분출한 물질이 쌓여 생긴 지형')
      }else{label('지표로 나온 용암',547,80);arrow(522,120,503,212);note('비탈을 따라 흐름')}
    }
    function igneous(){
      let both=is('화성암');
      function sample(x,basalt,s){
        let d=step(.04,basalt?.44:.87);
        at(x,315,s,()=>{
          oval(0,4,175,29,'#abcad2');
          inside(path('M-166 -23L-141 -133L-61 -201L65 -182L153 -102L171 -31L102 11L-104 9Z',grad(-180,0,'#ffb333','#ff552b'),ink,5),()=>{
            fade(d,()=>box(-200,-235,400,300,0,basalt?'#485466':'#ded4c9'));
            seq(140,i=>{
              let a=rnd(i)*336-168,b=-rnd(i+311)*219+18;
              if(basalt)fade(d,()=>oval(a,b,i%8?3:10,i%8?2:8,'#233647','#8392a2',1));
              else at(a,b,(.15+.85*d)*(.51+.76*rnd(i+62)),()=>path('M-11 -5L-1 -13L11 -3L9 10L-6 8Z',[ink,'#bb8b79',white,'#938e88'][i%4]),i)
            })
          })
        });label(basalt?'용암 → 현무암':'마그마 → 화강암',x,61);
        if(both)label(basalt?'빠르게 식음':'천천히 식음',x,406,teal)
      }
      if(both){sample(209,true,.98);sample(592,false,.98)}else{sample(400,is('현무암'),1.13);note(is('현무암')?'작은 알갱이와 기체가 있던 구멍':'천천히 자라는 큰 알갱이')}
    }
    function spring(){
      ground(160);
      let xy=u=>[140+514*u,155+235*sin(u*PI)];
      oval(405,502,231,90,red);oval(405,510,216,76,'#ffb533');
      trail(points(84,xy),earth,58);trail(points(84,xy),sea,40);
      trail(points(44,u=>xy(.5+.5*u)),'#fd9461',40);
      seq(19,i=>{let u=frac(i/19+t*.17);dot(...xy(u),8,white)});
      oval(654,155,132,28,'#7adce5',teal,4);
      seq(12,i=>{let u=frac(t*.8+i*.618);dot(654+(i%2?1:-1)*u*(45+38*rnd(i)),151-55*sin(u*PI),7,sea)});
      label('지하수',130,80);label('온천',654,50);label('땅속의 열',402,449)
    }
    function viscosity(){
      [0,1].forEach(i=>{
        let y=108+161*i,f=i?gold:sea,d=min(1,p*(i?.53:1.52));
        line(133,y,705,y+95,rock,15);line(133,y-16,133+572*d,y+95*d-16,f,22);
        dot(133+572*d,y+95*d-19,20,f);label(i?'꿀':'물',76,y-8)
      });note('같은 시간에 꿀이 더 짧게 흐름')
    }

    function earthquake(){
      let d=step(.14,.39),wave=sin(t*19)*step(.10,.18)*(1-step(.45,.89));
      if(is('지진해일')){
        let crest=158+560*step(.08,.85);
        path('M0 156L'+points(150,u=>{let x=u*800;return[x,159-86*Math.exp(-(((x-crest)/106)**2))*(.25+.75*d)]}).join(' ')+'V500H0Z',sea);
        path('M0 377H205V'+(377-d*44)+'L494 325L687 161L800 124V500H0Z',sand,earth,6);
        house(748,132,.75);arrow(270,372,270,260,red);label('해저의 움직임',238,430);label('해안으로 이동하는 물결',375,46);return
      }
      if(is('대피 장소')){
        box(0,200,800,300,0,grass);house(114,207,1.38);tree(736,220,1.25);
        oval(455,309,302,119,sand,earth,4);oval(455,309,259,89,null,white,5);
        seq(9,i=>{let a=step(i*.026,.35+i*.038),x=65+28*i+a*(313+i%3*67-28*i),y=259+i%3*36+a*(Math.floor(i/3)*57-36*i%3);
          line(x-6,y-17,x-9,y,ink,7);line(x+6,y-17,x+9,y,ink,7);
          box(x-13,y-43,26,30,8,[blue,red,jade][i%3]);dot(x,y-54,13,'#ffcd95',earth,2)});
        label('학교',110,45);label('약속한 운동장에 모임',473,99);return
      }
      if(is('석축','내진 설계')){
        ground(391);
        if(is('석축')){
          seq(4,j=>seq(4,i=>{
            let u=step((j*4+i)*.052-.26,(j*4+i)*.052-.17);
            if(!u)return;
            at(110+i*145,391-j*78-(1-u)*60,1,()=>{
              path('M0 0L55 -10L88 1L145 0V-78L88 -77L55 -88L0 -78Z',['#ad9e89','#c9ba9e','#b4a991'][(j+i)%3],ink,4)
            })
          }));note('돌을 층층이 맞물려 쌓기')
        }else{
          at(400+wave*10,390,1,()=>{
            box(-237,-17,474,25,4,ink);
            seq(2,j=>{let y=-17-j*141;
              box(-154,y-141,308,141,3,'#cee1e4',ink,12);
              line(-147,y-7,147,y-134,teal,15);line(147,y-7,-147,y-134,teal,15);dot(0,y-70,13,gold,navy)})});
          label('가새로 보강한 건물',405,46);note('흔들림을 견디도록 설계')
        }return
      }
      ground(229);
      let q=is('지진');
      path('M0 226H286L461 500H0Z','#b07b5c');line(286,226,461,500,ink,6);
      if(q)box(289,225-36*d,515,41,0,earth);
      house(186+wave*13,228,1.02);house(644+wave*3.5,228-(q?36*d:0),1.02);
      seq(4,i=>{let u=frac(2*p+i/4);fade((1-u)*step(.06,.14),()=>dot(363,348,372*u,null,red,8))});
      dot(363,348,17,gold,red,5);
      if(is('진도')){label('크게 흔들림',191,53);label('작게 흔들림',624,53);note('장소마다 다른 진도')}
      else if(is('지진 규모')){label('한 번의 지진에 규모는 하나',400,55);note('지진이 시작된 곳')}
      else {label('암석이 움직이며 땅이 흔들림',396,56);arrow(241,299,274,371);arrow(436,356,401,281)}
    }
    function carving(){
      path('M0 500L54 119L282 53L607 35L736 138L800 500Z','#988274',earth,6);
      path('M210 81L241 155L208 241L233 325M637 98L608 238L679 391',null,'#635450',8);
      path('M269 224Q321 121 487 193L516 145L543 192L587 178L544 236L494 216Q411 315 271 248ZM364 243L411 297L418 248',null,sand,8);
      dot(320,219,9,sand);let y=353-216*(.5-.5*cos(tau*p));
      box(0,y,800,485,0,'#2281bfca');line(0,y,800,y,sky,8);
      seq(16,i=>{let x=frac(i*.618+t*.14)*800,h=y+29+78*rnd(i);line(x,h,x+31,h,'#baeafa',5)});
      label('바위에 새긴 그림',412,67);note(y<235?'물에 잠긴 모습':'물 밖으로 드러난 모습')
    }
    // 7~8강 • Stylized forms, drawn at different magnifications.
    function mushroom(x,y,s){
      at(x,y,s,()=>{
        path('M-15 -145Q-11 -67 -35 -8Q-11 13 33 -5L15 -145Z','#fff5d5',earth,4);
        path('M-116 -121C-106 -269 104 -266 116 -121Z',grad(-211,-118,'#ffb457','#a74a26'),earth,5);
        oval(0,-121,116,27,'#f6d494',earth,4);
        seq(24,i=>{let a=i/24*tau;line(17*cos(a),-121+5*sin(a),109*cos(a),-121+24*sin(a),earth,3)});
        oval(0,-115,19,9,'#fff1c6');
        seq(6,i=>oval(-67+25*i,-168+14*sin(i*3),9,5,sand))
      })
    }
    function root(x,y,s,d=1){
      at(x,y,s,()=>seq(12,i=>{
        let v=i%2?1:-1,a=v*(31+rnd(i)*116),b=45+rnd(i+66)*67;
        trail(points(22,u=>[a*d*u+6*sin(u*11),u*b*d]),'#fff1b9',4);
        trail(points(12,u=>[(a*(.58+.1*u)+25*v*u)*d,b*(.58+.36*u)*d]),white,2)
      }))
    }
    function mold(x,y,s){
      at(x,y,s,()=>seq(9,i=>{
        let a=(i-4)*18,b=-93-64*rnd(i);
        line(a*.44,0,a,b,teal,6);dot(a,b,18,jade,navy,2);dot(a-3,b-6,6,mint)
      }))
    }
    function soil(){
      let d=step(.06,.84),dec=is('분해자','분해');
      ground(254);box(0,249,800,33,7,'#915e3e');
      if(dec){
        leaf(74,247,1.64,0,'#a05a2d');leaf(173,243,.85,.36,orange);
        if(is('분해자')){
          mushroom(260,249,.44);root(249,250,.78);bacterium(142,337,.6,.28);label('균류와 세균',214,66)
        }else{
          seq(6,i=>dot(124+52*i+48*d+i*45*d,337+sin(i)*15+(i%2?1:-1)*32*d,26,i%2?blue:teal,white,4));
          label('낙엽을 이루는 물질',249,74);note('더 단순한 물질로 바뀜');return
        }
        arrow(339,212,480,212)
      }
      let xs=dec?[595]:[133,313,500,685];
      xs.forEach(x=>{plant(x,251,.36+.84*d);root(x,255,.82);
        seq(8,i=>{let u=frac(i/8+t*.23);dot(x+(rnd(i)-.5)*166*(1-u),378-116*u,7,'#ffe75d',earth,2)})});
      note(dec?'흙으로 돌아간 물질을 식물이 이용':'양분이 풍부한 흙에서 자라는 작물')
    }
    function fungi(){
      let d=step(.05,.78),sp=is('포자','번식'),both=is('균류'),m=is('번식');
      ground(294);
      let x=sp||both?211:400;
      if(!m)mushroom(x,294,1.1);else mold(x,294,1.15);
      if(both){mold(578,294,.6+.55*d);root(578,295,1,d);label('곰팡이',589,58);label('버섯',92,69)}
      root(x,295,1.03,.18+.82*d);
      if(sp){
        seq(21,i=>{let u=clamp(p*2.12-i*.027);dot(281+u*(217+169*rnd(i)),151-67*sin(PI*u)+139*u+18*sin(i)*(1-u),6,gold,earth,2)});
        root(584,293,.99,step(.57,.88));if(m)mold(584,292,.87*step(.66,.94));
        label('포자',501,64);note(m?'퍼진 포자에서 새 곰팡이로':'포자에서 균사가 자람')
      }else if(is('버섯')){
        seq(32,i=>{let u=frac(t*.32+i/32);fade(1-u,()=>dot(400+(i%2?1:-1)*(48+74*rnd(i)),179+105*u,6,gold,earth,2))});
        label('갓 안쪽 주름',154,139);arrow(196,178,288,164);note('주름에서 만들어지는 포자')
      }else note(both?'두 균류에 공통으로 보이는 균사':'여러 방향으로 뻗는 실 모양의 균사')
    }

    function alga(x,y,s,count=false){
      at(x,y,s,()=>{
        seq(5,i=>{
          let a=i*120-300,on=count&&i===Math.floor(p*5);
          box(a,-34,120,68,3,on?'#ffec99':'#c5f4bc',teal,4);
          trail(points(52,u=>[a+120*u,23*sin(u*4*PI)]),jade,11);
          seq(4,j=>dot(a+15+j*30,j%2?-23:23,5,'#b1e878'));
          if(count&&i<=Math.floor(p*5))label(String(i+1),a+60,-98,on?red:navy)
        })
      })
    }
    function scope(){
      const digital=is('디지털 현미경'),multi=is('실체 현미경'),z=.75+1.22*step(.12,.8);
      box(55,355,278,43,17,ink);box(80,130,28,230,10,rock);
      box(85,112,164,37,17,ink);box(162,108,109,71,17,sea,ink,5);
      [0,1].forEach(i=>box(179+51*i,66,29,54,6,navy));
      box(188,175,59,33,7,ink);
      path('M188 209L132 351H302L247 209Z','#ffdd6555');
      if(digital)alga(214,334,.27);else mushroom(217,352,.45);
      arrow(319,233,393,233);
      const screen=digital?box(402,86,356,285,21,sky,navy,12):dot(576,230,172,'#f6fffe',navy,11);
      inside(screen,()=>{if(digital){seq(3,i=>alga(577+43*sin(t+i),141+91*i,1))}
        else mushroom(576+sin(t)*15,multi?340+12*sin(t):230+z*121,multi?.95+.13*sin(2*t):z)});
      note(digital?'여러 사람이 함께 보는 화면':multi?'두 눈으로 살피는 버섯의 겉모습':is('배율')?'배율이 높을수록 좁아지는 관찰 범위':'작은 버섯의 주름을 확대')
    }
    function slipper(x,y,s,q=0,shoe=false){
      at(x,y,s,()=>{
        let shell=oval(0,0,135,62,shoe?sand:'#9ee5de',shoe?earth:teal,5);
        if(shoe){
          inside(shell,()=>seq(42,i=>{let a=-163+9*i;line(a,-74,a+42,74,earth,4);line(a+42,-74,a,74,'#b77930',3)}));
          oval(0,0,116,42,null,earth,9);line(48,-55,48,55,earth,12);return
        }
        seq(60,i=>{let a=i*tau/60;line(135*cos(a),62*sin(a),153*cos(a)+11*sin(11*t+i),78*sin(a)+7*cos(11*t+i),teal,3)});
        oval(1,5,34,16,'#207da4',blue,3,-.27);dot(37,-16,7,blue);
        seq(16,i=>dot(96*cos(i*3.86),39*sin(i*3.86),4+i%4,i%2?white:jade))
      },q)
    }
    function euglena(x,y,s){
      at(x,y,s,()=>{
        path('M-143 0Q55 -109 108 -24Q138 38 57 47Q-7 60 -143 0Z','#b3ee78',jade,4);
        seq(12,i=>oval(-77+15*i,19*sin(i*2),17,7,jade,null,0,.6));
        dot(79,-15,10,red);
        trail(points(72,u=>[109+158*u,36*sin(13*u-t*8)*u]),teal,5)
      })
    }
    function pond(){
      let dx=166*sin(t*.72),dy=32*cos(t*1.42);
      if(is('마디','해캄')){
        if(is('마디')){alga(400,249,1.1,true);note('세로줄로 나뉜 칸은 모두 다섯 마디')}
        else {seq(4,i=>at(400,119+81*i,1,()=>alga(0,0,.89),sin(t*.7+i)*.23));note('초록색 띠가 보이는 실 모양의 몸')}
      }else if(is('원생생물')){
        alga(400,135,1.02);slipper(195+dx*.32,310+dy,.92);
        at(597,298+dy,1,()=>path('M-99 -58Q-8 33 98 -58Q10 139 -99 -58Z',mint,jade,4));
        label('해캄',400,55);label('짚신벌레',204,441);label('반달말',592,441)
      }else if(is('짚신')){
        slipper(201,230,1.13,0,true);slipper(590+dx*.23,230+dy,1.01);label('짚신',207,382);label('짚신벌레',589,382)
      }else if(is('유글레나','편모')){
        euglena(324+dx*.47,232+dy,1.34);
        if(is('편모')){label('긴 편모',631,72);arrow(644,116,579+dx*.47,211+dy);note('편모를 움직이며 헤엄침')}
        else{sun(98,84);note('빛으로 양분을 만들고 헤엄치는 생물')}
      }else if(is('아메바')){
        let d=step(.03,.81);
        let shape=points(101,u=>{let a=u*tau,r=114+19*sin(a*5+t*2)+18*sin(a*3-t);
          return[210+249*d+(r+93*d*cos(a*2))*cos(a),242+(r+30*d)*sin(a)]});
        path('M'+shape.join(' ')+'Z','#9ae5d9b8',teal,6);dot(213+d*226,242,29,blue);
        dot(570,221,15,orange,earth,3);label('먹이',646,120);note('몸의 일부를 내밀어 먹이를 감쌈')
      }else{
        let hair=is('섬모');slipper(400+dx*(hair?.38:.97),246+dy,hair?1.74:1.12,.1*sin(t));
        if(hair){label('짧은 섬모',429,54);arrow(432,89,407+dx*.38,122+dy)}
        note(hair?'짧은 털이 물을 밀어냄':'짚신 모양의 몸으로 헤엄침')
      }
    }
    function coast(){
      const bloom=is('적조');
      box(0,0,800,500,0,grad(0,500,'#b5f7f9','#3179b0'));
      seq(40,i=>{let u=frac(t*.098+rnd(i));dot(800*rnd(i+83),500-u*500,4+5*rnd(i),null,'#ffffff77',2)});
      if(bloom){
        let d=step(.03,.86);
        path('M-10 97Q240 20 430 141T820 253',null,'#c4574099',26+d*164);
        seq(216,i=>{let x=frac(t*.04+i*.618)*800;if(i<=17+d*197)dot(x,77+171*smooth(x/790)+(rnd(i)-.5)*(20+146*d),5,red)});
        note('작은 생물이 많아져 달라진 바닷물 색');return
      }
      let both=is('해조류');sun(94,81);ground(403);
      (both?[236,588]:[394]).forEach((x,j)=>{
        stone(x,428,2.67);
        for(let a of [-1,0,1]){
          let xy=u=>[x+u*(77*a+33*sin(t+a+u*4)),399-(a?231:311)*u];
          trail(points(63,xy),j?jade:'#846335',j?37:55);
          if(!j)seq(9,i=>{let u=i/11+.12,[x,y]=xy(u);for(let k of [-1,1])line(x,y,x+k*(38+16*sin(i)),y-32,'#967232',24)});
          trail(points(64,xy),j?mint:'#e6af59',7)
        }
        label(j?'파래':'미역',x,448)
      })
    }
    function photo(){
      let plantSide=is('광합성'),d=step(.1,.78);sun(388,85);
      ground(343);plant(587,345,1.23+.33*d);
      if(plantSide){box(91,281,229,61,29,earth);mushroom(197,281,.84);label('나무에서 양분 흡수',197,409);
        seq(6,i=>dot(194+9*sin(i),304-frac(t*.27+i/6)*95,5,gold))}
      else {slipper(193+21*sin(t),247+28*sin(3*t),.84);label('생물의 움직임',200,409)}
      seq(5,i=>{let u=frac(t*.4+i/5);dot(434+114*u,118+73*u,6,gold)});
      label(plantSide?'빛을 이용해 양분 생성':'식물의 광합성',585,409)
    }

    function goods(){
      let d=step(.05,.85);
      if(is('친환경')){
        path('M299 267V154C301 -15 499 -15 501 154V249',null,teal,19);
        let y=168-94*abs(sin(PI*p*2));
        seq(3,i=>{if(p<.5)leaf(344+i*56,y+80,1.2,-1.3);else{dot(335+i*65,y+55,41,red,earth);leaf(335+i*65,y+16,.52,-.3)}});
        path('M252 195H548L524 393H276Z',mint,teal,8);leaf(366,320,1.12,-.2);note(p<.5?'채소를 담은 장바구니':'같은 장바구니에 과일 담기');return
      }
      if(is('인증서')){
        box(220,40,360,350,7,white,ink,6);label('기준 확인',405,99);
        seq(3,i=>{let y=173+64*i;box(256,y-19,36,36,6,sky,teal,3);line(326,y,492,y,rock,7);
          fade(step(.15*i,.15*i+.19),()=>path('M258 '+y+'l13 12l24 -36',null,jade,8))});
        fade(step(.58,.74),()=>{dot(508,321,44,'#ffebe8',red,6);path('M486 321l16 15l29 -34',null,red,9)});note('기준에 맞음을 증명하는 문서');return
      }
      if(is('생물 연료')){
        euglena(138,225,.63);arrow(310,217,392,217);
        at(437,226,.7,()=>path('M0 -73C102 79 -102 79 0 -73Z',gold,earth,5));
        at(555+99*d,249,.89,()=>{box(-107,-56,214,76,22,teal);box(-61,-105,110,56,17,blue);box(-52,-96,92,40,13,sky);[64,-64].forEach(x=>dot(x,16,27,navy,rock,9))});
        note('유글레나에서 얻은 기름을 연료로 가공');return
      }
      tree(122,308,1.86);arrow(221,232,284,232);
      seq(26,i=>line(321+77*d,159+rnd(i)*134,417+126*d,154+rnd(i+35)*132,sand,8));
      box(548,101,176,234,5,white,rock);label('나무',127,378);label('섬유',406,378);label('종이',633,378)
    }
    function bacterium(x,y,s,q=0){
      at(x,y,s,()=>{box(-69,-32,138,64,32,'#69d2bd',teal,5);trail(points(31,u=>[-42+81*u,12*sin(u*15)]),teal,4);dot(39,-12,5,white)},q)
    }
    function micro(){
      let d=step(.1,.78);
      if(is('면역력','항생제')){
        if(is('면역력')){
          let x=171+d*294;
          dot(x,228,116,'#96cff3',blue,6);dot(x-40,213,41,blue);
          fade(1-step(.62,.92),()=>bacterium(518,232,.96,.47));
          note('면역 세포가 병원체를 찾아 없앰')
        }else{
          bacterium(174,225,1.52,.23);arrow(315,229,497,229);
          fade(1-.78*d,()=>[155,281].forEach(y=>bacterium(606,y,1.2,-.32)));
          at(397,229,d,()=>{dot(0,0,53,'#ffffffcc',red,13);line(-37,-37,37,37,red,13)});
          note('세균이 늘어나는 것을 막는 항생제')
        }return
      }
      if(is('생존')){
        ground(247);[0,1].forEach(i=>{label(i?'흙속':'물속',133,132+i*219);seq(4,j=>bacterium(293+117*j+22*sin(t+j),140+207*i+22*cos(t+j),.72,sin(t*.55+i+j)))});
        note('종류에 따라 다른 생활 환경');return
      }
      if(is('세균','미생물')){
        if(is('미생물')){inside(dot(395,220,177,sky,blue,12),()=>{slipper(341+111*sin(t*.73),162,.75);bacterium(412,281,.83,sin(t));oval(320,265+16*sin(t),33,39,sand,earth,4)});note('현미경으로 살피는 작은 생물');return}
        bacterium(162,210+21*sin(t),1.32,.28);dot(371,219+22*cos(t),56,mint,jade,6);
        trail(points(80,u=>[501+208*u,218+39*sin(16*u+t)]),teal,21);
        label('막대 모양',157,369);label('공 모양',371,369);label('나선 모양',611,369);return
      }
      bacterium(182,214+15*sin(t),1.65,.26);slipper(586+21*cos(t),215,1.09);
      label('세균 하나',181,332);label('짚신벌레 한 마리',583,332);note('각각 세포 하나로 이루어진 몸')
    }
    function food(){
      let d=.12+.88*step(.05,.81);
      if(is('효모')){
        oval(146,201,69,91,sand,earth,6);dot(206,149,27+13*d,sand,earth,6);
        arrow(266,213,377,213);
        oval(553,297-d*62,151,68+72*d,sand,earth,5);
        seq(18,i=>dot(553+126*cos(i*4.6)*rnd(i),296-d*62+(45+44*d)*sin(i*4.6),4+8*d,white,earth,2));
        path('M353 292H751Q742 405 555 405Q376 405 353 292Z',sea,blue,5);label('효모',143,361);label('기포로 부푼 반죽',542,76);return
      }
      if(is('곰팡이','부패')){
        path('M214 178C109 61 321 17 395 57C508 12 687 91 589 187V364H214Z',sand,earth,13);
        seq(12,i=>{let x=261+rnd(i)*277,y=114+rnd(i+5)*183;
          root(x,y,d*.45);dot(x,y,d*(11+rnd(i+76)*30),i%2?'#469270':'#a4c794',white,4)});
        note(is('부패')?'미생물의 작용으로 상하는 빵':'빵에 퍼지는 곰팡이와 균사');return
      }
      let milk=is('젖산균');
      box(72,117,251,248,33,milk?white:'#f67848',ink,6);
      box(63,88,268,45,11,teal);label(milk?'요구르트':'김치',196,237);
      bacterium(537,118,.92,sin(t)*.23);
      seq(5,i=>{let x=439+54*i,y=211+93*d;
        at(x,y,1,()=>{box(-19,-19,38,38,7,gold);fade(d,()=>dot(0,0,25,teal))})});
      label(d<.52?'당':'젖산',538,387);note(milk?'젖산균이 만든 젖산의 새콤한 맛':'김치가 익으며 생기는 신맛')
    }
    function cactus(){
      ground(359);sun(122,99);
      path('M416 360V115M416 236H315V164M416 281H517V187',null,jade,78);
      path('M416 360V115M416 236H315V164M416 281H517V187',null,mint,43);
      seq(8,i=>{let y=111+31*i;line(382,y,369,y-14,sand,5);line(447,y,463,y-11,sand,5);
        let u=frac(i/8+t*.17);dot(415,348-217*u,11,sea,white,3)});
      label('가시',633,97);arrow(572,98,475,127);note('건조한 사막에서 줄기에 물을 저장')
    }
    function molecule(){
      let d=step(.05,.82);
      if(is('유전자')){
        const xy=(u,j)=>[65+670*u,229+65*sin(u*16+t*.64+j*PI)];
        seq(35,i=>{let u=i/34;line(...xy(u,0),...xy(u,1),i>11&&i<22?orange:sea,9)});
        [0,1].forEach(j=>trail(points(122,u=>xy(u,j)),j?blue:teal,12));
        box(284,135,209,193,13,'#ff9f1928',orange,6);label('유전자',395,73);note('특징에 관한 정보가 담긴 DNA의 일부분');return
      }
      if(is('PCR')){
        box(103,111,209,260,7,teal,ink,5);box(129,91,209,260,7,white,ink,4);label('한 쪽',234,205);arrow(362,214,433,214);
        seq(4,i=>{let u=step(.16*i,.23+.16*i);fade(u,()=>{let x=152+u*(302+36*i);box(x,96+i*29,151,181,6,white,blue,4);seq(4,j=>line(x+26,129+i*29+j*31,x+128,129+i*29+j*31,sea,6))})});
        note('책의 한 쪽을 여러 장 복사하는 것과 비슷');return
      }
      if(is('인슐린')){
        box(0,89,800,110,9,'#ffc4b4',red,5);box(93,287,610,116,56,mint,jade,6);
        label('혈액',119,143);label('근육 세포',218,345);
        seq(7,i=>{let a=step(i*.06+.16,i*.06+.48);dot(345+49*i,143+190*a+10*sin(i+t),16,gold,earth,3)});
        label('포도당',510,44);note('인슐린의 도움으로 세포 안으로 이동');return
      }
      path('M314 161L373 215L426 215L483 161C566 308 224 308 314 161Z',jade,teal,5);
      seq(8,i=>dot(231+48*i+(i<4?-1:1)*124*step(.56,.87),99+81*sin(d*PI),24,gold,earth,4));
      label('침 속 효소',400,330);note('긴 녹말 사슬이 짧게 나뉨')
    }
    return time=>{
      t=time;p=frac(t/6);
      c.save();c.lineCap='round';c.lineJoin='round';box(0,0,800,500,0,grad(0,500,sky,'#f7fdfa'));
      if(w.lesson===5){
        if(is('암각화'))carving();
        else if(is('물길','경사','침식','운반','퇴적','퇴적물','지형','관찰'))slope();else river()
      }else if(is('화산','분화구','마그마','화산 분출물','용암','화산재','화산 가스','모형'))volcano();
      else if(is('화성암','현무암','화강암'))igneous();
      else if(is('온천'))spring();
      else if(is('점성'))viscosity();
      else if(is('비옥','분해자','분해'))soil();
      else if(w.lesson===6)earthquake();
      else if(is('현미경','실체 현미경','디지털 현미경','배율'))scope();
      else if(is('균류','균사','포자','버섯','번식'))fungi();
      else if(is('광합성','생명과학'))photo();
      else if(is('해조류','미역','적조'))coast();
      else if(is('원료','인증서','생물 연료','친환경'))goods();
      else if(is('세균','미생물','세포','생존','면역력','항생제'))micro();
      else if(is('효모','곰팡이','부패','발효','젖산균'))food();
      else if(is('적응'))cactus();
      else if(w.lesson===8)molecule();
      else pond();
      c.restore()
    }
  }
})();
