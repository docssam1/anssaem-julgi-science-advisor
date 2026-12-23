// 1–4강. Positions are in an 800 × 500 view. The caller owns the clock.
(() => {
  'use strict';
  window.JulgiMotionA = (canvas, w) => {
    const c = canvas.getContext('2d'), word = w.word;
    const navy = '#163955', blue = '#2366c8', teal = '#087e80', red = '#cf3f48',
      gold = '#ffbe42', orange = '#b6531a', white = '#fff', steel = '#819eb6',
      pale = '#def6ff', ice = '#bde8fd', green = '#449960', dark = '#112d4a';
    const pi = Math.PI, tau = 2*pi, {sin, cos} = Math;
    const clamp = x => Math.min(1, Math.max(0,x));
    const smooth = x => (x=clamp(x), x*x*(3-2*x));
    const seq = (n,fn) => { for(let i=0; i<n; i++) fn(i); };
    const one = (...keys) => keys.includes(word);
    let t, p;
    const beat = (a=0,b=1) => smooth((p-a)/(b-a));
    const loop = offset => (t/2.3 + offset) % 1;
    function at(x,y,fn,r=0,k=1) {
      c.save(); c.translate(x,y); c.rotate(r); c.scale(k,k); fn(); c.restore();
    }
    function fade(a,fn) {
      if (a<=0) return;
      c.save(); c.globalAlpha *= clamp(a); fn(); c.restore();
    }
    function grad(y,h,...cols) {
      const g=c.createLinearGradient(0,y,0,y+h);
      cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));
      return g;
    }
    const metal = (y,h)=>grad(y,h,'#eef9ff','#a3c0d3','#c4dae7','#7694ad');
    const water = (y,h)=>grad(y,h,'#75dcef','#31b8d7','#3595ca');
    function paint(fill,stroke,width) {
      if(fill){ c.fillStyle=fill; c.fill(); }
      if(stroke){ c.strokeStyle=stroke; c.lineWidth=width||4; c.stroke(); }
    }
    function box(x,y,b,h,f,s,r=14,l=4) {
      c.beginPath(); c.roundRect(x,y,b,h,r); paint(f,s,l);
    }
    function oval(x,y,rx,ry,f,s,l) {
      c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau); paint(f,s,l);
    }
    const dot=(x,y,r,f,s,l)=>oval(x,y,r,r,f,s,l);
    function path(coords,f,s,l,close=true) {
      c.beginPath(); c.moveTo(coords[0],coords[1]);
      for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
      if(close)c.closePath(); paint(f,s,l);
    }
    const line=(color,width,...coords)=>path(coords,null,color,width,false);
    function arrow(x,y,X,Y,col=teal,l=7) {
      const r=Math.atan2(Y-y,X-x);
      line(col,l,x,y,X-8*cos(r),Y-8*sin(r));
      at(X,Y,()=>path([0,0,-20,-10,-20,10],col,col,2),r);
    }
    function label(s,x,y,col=navy,size=34,paper=true) {
      c.font='800 '+size+'px "Pretendard","Malgun Gothic",sans-serif';
      c.textAlign='center'; c.textBaseline='middle';
      const b=c.measureText(s).width+31;
      if(paper)box(x-b/2,y-size/2-10,b,size+20,'rgba(255,255,255,.94)',null,16);
      c.fillStyle=col; c.fillText(s,x,y);
    }
    const text=(s,x,y,col,size)=>label(s,x,y,col,size,false);
    const shade=(x,y,b)=>oval(x,y,b,14,'#18477321');
    const floor=(y=389)=>{box(0,y,800,500-y,'#deedf4',null,0);line('#bbd5df',3,0,y,800,y);};
    function star(x,y,r,col=gold) {
      at(x,y,()=>path([0,-r,r*.22,-r*.22,r,0,r*.22,r*.22,0,r,-r*.22,r*.22,-r,0,-r*.22,-r*.22],col));
    }
    function magnet(x,y,b=300,h=80,nLeft=true,letters=true) {
      at(x,y,()=>{
        const N=grad(-h/2,h,'#fa7976','#e64c52','#bd3344'), S=grad(-h/2,h,'#5a99ed','#3269cc','#254c9e');
        box(-b/2,-h/2,b/2,h,nLeft?N:S,null,[12,0,0,12]);
        box(0,-h/2,b/2,h,nLeft?S:N,null,[0,12,12,0]);
        box(-b/2,-h/2,b,h,null,navy,12);
        line('#ffffff70',4,-b/2+13,8-h/2,b/2-13,8-h/2);
        if(letters){
          text(nLeft?'N':'S',-b*.32,2,white,Math.max(30,h*.54));
          text(nLeft?'S':'N', b*.32,2,white,Math.max(30,h*.54));
        }
      });
    }
    function clip(x,y,r=0,k=1,col=steel) {
      at(x,y,()=>{
        c.beginPath(); c.moveTo(-13,30); c.lineTo(-13,-26);
        c.bezierCurveTo(-13,-47,17,-47,17,-26);
        c.lineTo(17,27); c.bezierCurveTo(17,52,-23,52,-23,27); c.lineTo(-23,-20);
        paint(null,navy,9); paint(null,col,5);
      },r,k);
    }
    function bottle(x,y,k=1) {
      at(x,y,()=>{
        path([-11,-108,11,-108,11,-80,29,-58,29,-5,24,0,-24,0,-29,-5,-29,-58,-11,-80],'#52c2a4',navy);
        box(-15,-112,30,12,'#b5f5c5',navy,4);
        box(-24,-51,48,32,'#fff1ba');line('#d0fff3',5,-18,-59,-6,-75,-6,-91);
      },0,k);
    }
    function can(x,y,aluminium=false) {
      const a=aluminium?'#e77b24':'#158469';
      box(x-41,y-54,82,106,grad(y-54,106,a,aluminium?'#ffc14a':'#5bdbaa',a),navy,13);
      oval(x,y-49,39,10,'#deedf4',navy);
      oval(x,y-48,11,4,steel,navy,2);
      line(white,4,x-30,y+43,x+30,y+43); star(x,y,24,'#fff5d1');
    }
    // Lift only the object attracted by the magnet. At contact its upper edge meets the lower pole face.
    function lift() {
      const down=beat(.02,.39),up=beat(.51,.94), grab=beat(.33,.43);
      const cans=one('재활용','금속'), wire=one('철사'), rings=one('철','구리');
      const horse=one('말굽자석'), h=cans?112:rings?96:wire?42:87;
      const y=horse?220+76*down-88*up:138+(386-h-170)*down-133*up, top=386-h-(386-h-y)*grab;
      floor(); shade(237,389,93); shade(563,389,93);
      if(horse){
        c.beginPath(); c.moveTo(240,y-7); c.lineTo(240,y-68); c.ellipse(400,y-68,160,76,0,pi,tau);
        c.lineTo(560,y-7); paint(null,navy,90); paint(null,metal(y-218,204),80);
        for(const x of [240,560]){
          box(x-44,y-90,88,90,x===240?red:blue,navy,6);
          text(x===240?'N':'S',x,y-45,white,46);
          clip(x,389-h+43-(389-h-y)*grab,0,1,'#ffe18c');
        }
        label('두 끝에 붙은 철 클립',400,445);
        return;
      }
      magnet(400,y-46,493,92);
      if(cans){
        can(240,top+58); can(560,386-52,true);
        label('철 캔',240,443,teal);label('알루미늄 캔',560,443,orange);
        if(one('재활용') && up>.72) label('재료별로 분리',280,316);
      } else if(rings){
        for(const x of [240,560]){
          const Y=x===240?top+48:338;
          dot(x,Y,37,null,navy,24); dot(x,Y,37,null,x===240?metal(Y-37,74):'#d97841',16);
          star(x-24,Y-27,14,white);
          label(x===240?'철 고리':'구리 고리',x,443,(x===240)===one('철')?blue:navy);
        }
      } else if(wire){
        const verts=[187,top+9,269,top+9,360,top+31,462,top+14,613,top+25];
        line('#cc8a0c',23,...verts);line('#ffe075',18,...verts);
        line(navy,7,337,top+25,360,top+31,462,top+14,510,top+18);
        line(steel,3,337,top+25,360,top+31,462,top+14,510,top+18);
        line(navy,3,410,top+30,452,top+90);label('끈 속 철사',501,top+99);
      } else {
        for(const x of [240,560]) seq(3,i=>clip(x+(i-1)*51,top+44,0,1,[gold,'#96d9ea','#f69d86'][i]));
        if(one('자석의 극')) {
          for(const x of [240,560]){dot(x,y-46,37,null,'#ffda77',6);if(top<206)arrow(x,354,x,top+104,teal);}
          label('양쪽 끝에서 힘이 가장 셈',400,445);
        } else label('철 클립',400,445);
      }
    }
    function scissors(){
      const x=614-462*beat(.32,.68);
      const y=139-42*beat(.1,.28)+62*beat(.69,.87);
      at(395,265,()=>{
        for(const s of [-1,1])at(0,0,()=>{
          path([-284,6,-227,-18,7,-18,159,-13,159,15,-236,18],metal(-19,38),navy);
          oval(199,0,88,49,null,navy,37);oval(199,0,88,49,null,'#ef5d53',28);
          line(white,3,-221,10,-24,10);
        },s*.334);
        dot(0,0,20,steel,navy);line(navy,5,-8,7,8,-7);
      });
      magnet(x,y-36,182,72);
      label('철로 만든 날',193,427,teal);label('플라스틱 손잡이',591,427,red);
    }
    function stringClip() {
      const compare=one('비교 실험'),far=one('거리');
      floor(404);
      for(const x of compare?[201,599]:[400]){
        const f=far?1-beat(.24,.63):beat(.09,.48);
        const y=compare?92+58*f:75+75*f;
        magnet(x,y-27,compare?210:312,60);
        if(compare)box(x-138,182,276,13,x<400?gold:'#be9780',navy,5);
        const angle=(1-(far?1-beat(.51,.8):beat(.23,.61)))*1.44;
        const X=x+114*sin(angle),Y=393-114*cos(angle);
        line(navy,4,x,393,X,Y);dot(x,395,10,orange);
        clip(X+40*sin(angle),Y-40*cos(angle),angle,1,'#9ed9eb');
        if(compare) label(x<400?'종이판':'나무판',x,451);
        else{
          const end=Y-82*cos(angle);
          line(teal,5,295,y+5,318,y+5,307,y+5,307,end,295,end,318,end);
          label(far?'거리':'틈',224,(y+end)/2,teal);
          label(far?(f<.28?'멀어지면 힘이 약해짐':'가까우면 힘이 강함'):'닿지 않아도 작용하는 힘',400,451);
        }
      }
      if(compare)label('같은 두께와 거리',400,44,navy,31);
    }
    function compass(){
      const needle=one('나침반 바늘'), pole=one('N극','S극'), n=one('N극');
      const x=needle?233:400, y=247, swing=beat(.04,.72);
      const turn=needle?-1.48*beat(.21,.77):one('방위')?0:1.24*Math.exp(-4*p)*cos(8*p)*(1-beat(.5,.94));
      if(!pole){
        shade(x,y+188,166);dot(x,y,201,metal(45,395),navy,6);dot(x,y,181,'#fffefa',navy,4);
        const align=(one('방위')?pi/2:needle?0:.63)*(1-swing);
        seq(60,i=>at(x,y,()=>line(i%5?steel:navy,i%5?2:4,0,-172,0,i%5?-165:-159),i*tau/60+align));
        ['북','동','남','서'].forEach((s,i)=>{
          const r=align+i*pi/2;
          text(s,x+134*sin(r),y-134*cos(r),i?navy:red);
        });
        at(x,y,()=>{
          for(const s of [-1,1])path([0,s*110,24,0,-24,0],s<0?red:blue,navy,3);
          dot(0,0,15,gold,navy);
        },turn);
        if(needle){
          magnet(665-106*swing,y,221,81);
          label('N극을 가까이',610,114,red);
          if(swing>.76)arrow(300,329,190,329,red);
        }
      } else {
        dot(x,y,180,'#c8eff9','#80c7e7',4);
        for(const s of [-1,1])text(s<0?'북쪽':'남쪽',x,y+s*211,s<0?red:blue);
        at(x,y,()=>{
          oval(0,0,68,155,'#ffecbc','#c98939',5);dot(0,n?-86:86,49,'#ffc84198');
          at(0,0,()=>magnet(0,0,273,80,true,false),pi/2);
          for(const s of [-1,1]){
            const Y=s*88, X=0;
            if((s===-1)===n)dot(X,Y,31,null,gold,6);at(X,Y,()=>text(s<0?'N':'S',0,0,white,42),-turn);
          }
        },turn);
      }
    }
    function storage(){
      box(81,75,638,350,grad(75,350,'#c7955b','#f3d7a5'),'#90633c',27);
      box(105,98,590,304,'#fff1c9','#ae7c4e',16);
      for(const s of [-1,1]){
        magnet(400,250+s*73,424,89,s===1);
        box(400+s*(285-48*beat(.12,.77))-25,130,50,240,metal(130,240),navy,7);
      }
      label('양 끝을 잇는 철 조각',400,43);
    }
    function river() {
      const net=one('정화'), waste=one('수질 오염');
      const down=beat(0,.35),up=beat(.41,.89),y=181+169*down-200*up;
      box(0,233,800,267,water(233,350),null,0);
      if(waste){
        box(-16,92,204,74,metal(92,74),navy,7);
        oval(186,129,18,37,'#513e2d',navy);
        line('#8d6546',33,188,126,218,139,241,181,251,256);
        seq(50,i=>{
          const d=loop(i*.173);
          fade(1-d*.75,()=>oval(250+d*(150+458*p),251+114*d+43*sin(i*4.1)*d,
            19+d*53,20+d*42,'#80563266'));
        });
        label('해로운 물질',496,126,orange);arrow(410,192,638,192);
        return;
      }
      if(net){
        const x=151+291*beat(0,.44),Y=245-133*up;
        line(navy,21,x+83,Y+4,x+294,Y-74);
        line('#f7c772',12,x+83,Y+4,x+294,Y-74);
        path([x-101,Y,x-41,Y+77,x+42,Y+77,x+101,Y],'#c0dcebb5',navy);
        seq(7,i=>line(navy,2,x+(i-3)*26,Y,x+(i-3)*12,Y+76));
        oval(x,Y,102,25,'#b3dfec',navy,7);
        seq(3,i=>at(Math.max(384+52*i,x-52+52*i),Y-10,()=>{
          oval(0,0,33,16,'#b9c554','#527045',3);line('#527045',3,-41,0,19,0);
        },i*.78-.61));
        if(up>.55)seq(4,i=>drop(x-49+31*i,Y+89+68*loop(i*.31),6));
        label('잎은 남고 물은 빠짐',400,422);
      } else {
        line(navy,8,400,0,400,y);
        box(310,y-59,180,55,metal(y-59,55),navy);
        oval(400,y-58,90,18,'#f4f9fb',navy);
        oval(400,y-8,90,15,'#dd5055',navy);
        const Y=370-200*up-10*beat(.31,.39);
        at(400,Y+54,()=>{
          dot(0,0,41,null,navy,25);dot(0,0,41,null,'#b16c49',17);
          seq(9,i=>at(0,0,()=>box(-10,-61,20,21,'#a26041',navy,3,3),i*tau/9));
        });
        label(one('자원')?'다시 쓸 수 있는 철':'고철',177,320);
      }
      seq(15,i=>line('#e0ffff88',5,i*59-25,237+4*sin(t*2+i),i*59,237+4*cos(t*2+i)));
    }
    function celadon(){
      shade(381,436,141);
      at(380,254,()=>{
        c.beginPath();c.moveTo(-83,-187);c.lineTo(83,-187);
        c.bezierCurveTo(8,-103,252,-98,84,174);
        c.lineTo(-84,174);c.bezierCurveTo(-252,-98,-8,-103,-83,-187);
        paint(grad(-183,355,'#8ed5c1','#70bdac','#458f88'),navy,5);
        oval(0,-187,84,15,'#43807a',navy);box(-91,163,182,20,'#79bfad',navy,7);
        for(const Y of [-95,116])line('#e3edd5',6,-92,Y,92,Y);
        c.save();c.clip(new Path2D('M-121 -85 H121 V106 H-121 Z'));
        seq(3,i=>at(235*i-96-235*p,2,()=>{
          path([-26,-8,-79,-55,-28,-33,2,-20,49,-57,27,-9,0,6,-49,0],'#faf5dc',navy,2);
          line(navy,4,-37,-2,-71,11);line('#fcf9e5',8,9,-3,47,4,67,-16);dot(68,-16,6,red);
          seq(3,j=>oval(j*18-25,55-11*sin(j*1.6),20,9,null,'#d2e8d8',3));
        }));c.restore();
      });
      label('옛 청자의 학 무늬',400,466);
    }
    function collect(){
      floor(399);
      const x=605-79*beat(0,.28);
      box(x-140,110,196,243,'#399d91',navy);
      box(x+56,179,105,174,'#e9ab37',navy);
      box(x+67,192,80,71,'#c2e7fa',navy);
      for(const X of [x-92,x+110]){dot(X,363,40,navy);dot(X,363,21,steel);}
      for(let i=0;i<3;i++){
        const q=beat(.19+.17*i,.61+.17*i);
        fade(1-smooth((q-.78)/.2),()=>bottle(119+74*i+(x-218)*q,380-103*q-190*sin(q*pi)));
      }
      box(41,269,298,125,'#e8bd69',navy);
      label('유리병',190,328);label('수거차',x-43,235,teal);
    }
    function pairs(){
      const same=one('같은 극'), d=126+(same?26+86*beat(.13,.7):102*(1-beat(.13,.7)));
      for(const s of [-1,1]){
        const X=400+s*d;
        shade(X,328,118);magnet(X,254,252,100,s===1||!same);
        arrow(X+(same?-38:66)*s,138,X+(same?82:-49)*s,138,same?orange:teal,10);
      }
      label(same?'서로 밀어 냄':'서로 끌어당김',400,401,same?orange:teal,40);
    }
    function ringStack(){
      shade(377,449,186);
      box(212,416,330,38,metal(416,38),navy);
      box(360,33,34,383,metal(33,375),navy);
      seq(6,i=>{
        const y=396-42*i-(21*i+0.8*i*i)*(beat(.03,.48)+.17*sin(13*p)*sin(p*pi));
        box(254,y-16,246,34,i%2?blue:red,navy,10);
        oval(377,y-15,122,14,i%2?'#fc736b':'#6cabe8',navy);
        oval(377,y-15,32,8,navy);
        box(361,y-26,32,17,metal(33,380),null,1);
        if(i===2||i===3)text('S',555,y+(i===2?-5:1),blue,30);
      });
      label('같은 극',647,123);label('사이의 틈',647,179);
    }
    function night(){
      box(0,0,800,500,grad(0,500,dark,'#205073'),null,0);
      seq(64,i=>dot((17+i*53)%795,(31+i*137)%490,1+i%3,'#b4e0ff'));
    }
    function earth(){
      const north=one('북극');
      night();
      at(400,250,()=>{
        dot(0,0,177,grad(-168,336,'#6ed5fa','#297ed0','#18569f'),'#a2edff',5);
        c.save();c.clip();
        seq(11,i=>at(475*((i*.35+t*.08)%1)-235,111*sin(i*1.7),()=>{
          path([-48,-18,-21,-53,4,-32,46,-37,34,-13,16,0,-12,56,-28,40,-33,9],'#7ac696');
        },i));
        for(const s of [-1,1])oval(0,176*s,100,27,'#e1faff');
        seq(5,i=>line('#e1faff55',2,-180,(i-2)*57,180,(i-2)*57));
        c.restore();c.setLineDash([11,9]);line(white,5,0,-242,0,242);c.setLineDash([]);
        dot(0,0,7,white);dot(0,north?-177:177,13,gold,navy);dot(0,north?177:-177,8,white,navy);
      },.41);
      label('북극',603,71,north?orange:navy);label('남극',197,425,north?navy:orange);
      label('자전축',194,123);line(white,3,258,123,446,123);
    }
    function magneticUse() {
      if(one('자기화')){
        const y=88+61*beat(0,.32)-77*beat(.55,.9);
        magnet(375,y-26,310,58);
        const Y=176-(176-y-3)*beat(.24,.38);
        clip(277,Y+69,0,1.59,'#86acc4');
        clip(277,397-(397-Y-172)*beat(.36,.52),0,.84,gold);
        label('큰 철 클립',551,188);label('작은 클립도 붙음',554,345,teal);
      } else if(one('철판')){
        box(140,60,395,382,metal(60,380),navy,22);
        for(const x of [163,510])for(const y of [87,414])dot(x,y,8,navy);
        box(221,123,230,251,'#ffe68b','#cd943e',7);
        seq(3,i=>line('#c59d4b',6,252,249+38*i,408,249+38*i));
        const x=647-311*beat(0,.63);dot(x,163,55,grad(110,110,'#ff7c66',red),navy);
        star(x-16,141,14,white);
        label('철판',624,339);label('종이',624,261);line(navy,3,453,260,570,260);
      } else {
        const d=beat(.02,.9),Y=132+235*d;
        box(376,20,48,460,'#b0e8fc','#4d84a4',6);
        for(const s of [-1,1]){
          seq(22,i=>{if(154+11*i>Y+48)dot(400+s*(30+3*sin(i)),154+11*i,6+i%6,'#927455');});
          box(400+24*s-(s<0?23:0),Y-57,23,114,'#f9cb54',navy,5);
          box(400+(s<0?-126:47),Y-70,79,140,s<0?red:blue,navy);
          arrow(400+s*191,174,400+s*191,313);
        }
        box(216,Y-27,59,54,metal(Y-27,54),navy,8);
        label('창문 안쪽',186,71);label('창문 바깥쪽',613,71);label('유리',400,451);
      }
    }
    function capsule(x,y,k=1,r=0,open=0){
      at(x,y,()=>{
        box(-205,-89,410,178,grad(-89,178,'#e8fafd',white,'#b5d4e1'),navy,90);
        box(-180,-50,110,100,metal(-50,100),navy);
        magnet(4,0,146,64);
        box(93,-61,32,122,teal,navy);
        dot(137,0,31,blue,navy);dot(139,0,15,navy);dot(132,-8,6,white);
        for(const b of [-48,48]) dot(142,b,11,gold,navy,3);
        box(-205-open,-89,206,178,'#10778cd4',navy,[90,0,0,90]);
        box(0+open,-89,205,178,'#72cbe52e',navy,[0,90,90,0]);
      },r,k);
    }
    function imaging(){
      const q=beat(.07,.84);
      if(one('발광 다이오드')){
        night();const on=beat(.28,.4);
        line(steel,15,359,404,359,287);line(steel,15,441,369,441,287);
        fade(on,()=>{dot(400,199,154,'#ffe78826');seq(11,i=>at(400,199,()=>{
          line(gold,9,0,-118,0,-133-34*loop(i*.36));
        },(i-5)*.395));});
        box(322,128,156,153,on>.5?'#fff091':'#aac4da',navy,[80,80,10,10]);
        box(303,259,194,34,metal(259,34),navy);
        line(white,12,344,211,350,185,371,164);
        label(on>.5?'전류가 흐르면 빛이 남':'전류가 흐르기 전',400,440);
      } else if(one('내시경')){
        box(45,112,317,232,navy);box(64,132,279,192,'#ac554f');
        seq(5,i=>oval(204+14*sin(t),222,124-20*i,88-14*i,null,'#ee9384',8));
        box(165,344,72,49,metal(344,49),navy);box(114,389,174,15,steel,navy);
        c.beginPath();c.moveTo(482,52);c.bezierCurveTo(473,201,513,89,611,106);
        c.bezierCurveTo(820,141,715,451,538,350);c.lineTo(452,395);c.lineTo(420,346);
        c.bezierCurveTo(617,267,400,225,432,52);paint('#ffa78d','#ab534e',6);
        capsule(553+56*sin(q*pi),161+126*q,.33,.38+q);
        label('찍은 영상',201,449);label('위 속의 캡슐',580,449);
      } else if(one('카메라')){
        box(90,153,256,190,teal,navy,24);
        box(115,132+15*beat(.23,.34),60,22,red,navy);
        dot(219,248,79,steel,navy);dot(219,248,64,dark,navy);dot(199,223,17,'#b8e7ff');
        box(446,103,269,281,white,navy);
        fade(beat(.3,.57),()=>{box(464,122,233,209,ice);
          dot(635,170,32,gold);path([464,295,563,202,626,271,670,221,697,256,697,330,464,330],green);});
        arrow(369,239,422,239);
        label('렌즈',218,420); label('사진',580,420);
      } else {
        const shell=one('캡슐');
        const x=shell?401:234+275*q;
        if(!shell){magnet(x,84,215,66,false);arrow(244,423,551,423); }
        capsule(x,266,1,0,shell?109*(1-q):0);
        if(shell){label('장치를 감싸는 껍질',400,83);label('작은 카메라',553,404);}
        else {label('몸 밖의 자석',x,153);label('카메라',x+147,384);}
      }
    }
    function drop(x,y,r) {
      at(x,y,()=>{
        c.beginPath();c.moveTo(0,-1.85);
        c.bezierCurveTo(-.16,-1,-1,-.54,-1,.04);c.arc(0,.04,1,pi,0,true);
        c.bezierCurveTo(1,-.54,.16,-1,0,-1.85);paint('#5bcdf8','#1468a7',.14);dot(-.35,-.1,.22,white);
      },0,r);
    }
    function snow(x,y,r,col=white) {
      seq(6,i=>at(x,y,()=>{line(col,4,0,0,0,-r);line(col,3,-r*.24,-r*.82,0,-r*.52,r*.24,-r*.82);},i*pi/3));
    }
    function cup(x,y,b,h,amount=0,col,marks=true) {
      const X=x-b/2,Y=y-h;
      box(X,Y,b,h,'#e3f9ffb3',null,[0,0,21,21]);
      if(amount>0) {
        box(X,y-amount,b,amount,col||water(y-amount,amount),null,[0,0,16,16]);
        line('#2580b0',4,X,y-amount,x+b/2,y-amount);
      }
      line(navy,6,X,Y,X,y-14,X+13,y,x+b/2-13,y,x+b/2,y-14,x+b/2,Y);
      if(marks)seq(7,i=>line(navy,3,x+b/2-4,y-30-i*(h-60)/6,x+b/2-(i%2?22:38),y-30-i*(h-60)/6));
      line('#ffffffaf',7,X+19,Y+28,X+19,y-33);
    }
    function cube(x,y,k=1){
      at(x,y,()=>{
        box(-54,-53,108,106,grad(-53,106,'#e8faff','#87d7f6'),blue,13);
        path([-51,-49,-26,-71,70,-71,54,-49],'#d5f8ff',blue);
        path([54,-49,70,-71,70,30,51,50],'#79c1ee',blue);
        line(white,6,-42,0,-42,-38,-14,-38);snow(6,5,32);
      },0,k);
    }
    function transfer(){
      const solid=one('고체'), q=beat(.03,.89);
      if(solid){
        floor(398);cup(212,393,269,177,0,null,false);cup(595,393,193,226,0,null,false);
        cube(207+378*beat(.28,.67),337-246*(beat(.02,.31)-beat(.65,.96)));
        label('그릇을 바꿔도 같은 모양',400,452);
      } else {
        floor(402);
        cup(193,381,202,266,210*(1-q));cup(586,381,300,215,141.4*q);
        line(navy,27,194,373,194,126,444,126,488,161,488,200);
        line('#b4dded',19,194,373,194,126,444,126,488,161,488,200);
        if(q>0&&q<1){
          line('#389fe5',12,194,373,194,126,444,126,488,161,488,382-141.4*q);
          seq(6,i=>dot(220+220*loop(i/6),126,5,white));
        }
        arrow(281,78,432,78);label('그릇에 따라 달라지는 모양',400,450);
      }
    }
    function gas(){
      const spread=one('기체','공기');
      box(108,91,584,312,'#dcf3fa',navy,20);
      if(spread)line(steel,10,348,95,348,393-291*beat(0,.17));
      seq(37,i=>{
        const f=spread?beat(.12,.88):1;
        const x=132+(191+335*f)*(.5+.49*sin((i*i*1.135+i*7.32)+t*(.57+i%3*.19)));
        const y=117+255*(.5+.49*cos((i*i*1.791+i*2.694)+t*(.8+i%4*.11)));
        dot(x,y,10,i%4===0?gold:'#27aabc',navy,2);dot(x-3,y-4,3,white);
      });
      label(one('공기')?'공기 입자 모형':'기체 입자 모형',400,47);
      label(spread?'공간 전체로 퍼짐':'멀리 떨어져 움직이는 입자',400,452,teal);
    }
    function iceChange(){
      const freeze=one('얼기','무게','어는점'),scale=one('무게');
      const f=beat(.21,.87),a=freeze?f:1-f;
      if(one('현상','녹기')){
        path([165,46,618,46,562,108,461,114,394,276-f*94,340,128,218,112],grad(46,210,'#c2efff','#65c6f4'),blue);
        line(white,7,325,87,363,110,391,195-64*f);
        const m=loop(.13);
        drop(394,292-f*94+(95+f*94)*m*m,13);
        oval(399,402,43+181*f,11+19*f,'#7adaef',blue);
        label('고드름',172,198);label('녹아서 떨어지는 물',400,459);
        return;
      }
      const y=scale?344:391, level=189+17*a, x=324;
      if(scale){
        box(99,351,449,103,metal(351,103),navy);box(88,339,472,19,steel,navy,7);
        box(173,366,300,72,dark,navy);text('250 g',324,402,'#8cf2bc',45);
      }
      cup(x,y,287,295,level,null,true);
      if(a>0){
        box(183,y-level,282,level*a,grad(y-level,level,'#d8faff','#8cd2ef'),null,4);
        fade(a,()=>{snow(324,y-level+82*a,46*a);snow(236,y-level+135*a,24*a);});
      }
      if(one('부피','무게')){
        c.setLineDash([11,9]);line(orange,4,129,y-(freeze?189:206),498,y-(freeze?189:206));c.setLineDash([]);
        label('처음 높이',626,y-(freeze?189:206),orange);
      }
      if(one('어는점')){
        box(599,100,32,211,'#fafafa',navy,19);
        box(608,119+93*beat(0,.21),14,188-93*beat(0,.21),blue,null,6);
        dot(615,318,27,blue,navy);
        label(Math.round(8*(1-beat(0,.21)))+' ℃',634,57,blue);
        label('보통 기압의 순수한 물',400,450);
      } else {
        label(freeze?'물 → 얼음':'얼음 → 물',320,scale?27:56,teal);
        label(scale?'같은 무게':one('부피')?'부피가 줄어듦':freeze?'차가워짐':'열을 받음',633,282,freeze?blue:orange);
      }
    }
    function leafDew(){
      const frost=one('서리');
      at(399,261,()=>{
        c.beginPath();c.moveTo(-293,0);c.bezierCurveTo(-140,-182,53,-160,295,0);
        c.bezierCurveTo(97,159,-154,164,-293,0);paint(grad(-117,234,'#8ecb71','#278662'),'#146d56',5);
        line('#c3e88c',7,-365,3,263,0);
        for(const s of [-1,1])seq(5,i=>line('#bce785',4,-207+i*87,0,-149+i*89,s*(91-11*Math.abs(i-2))));
        seq(17,i=>{
          const x=-238+i*29,y=(i%2?1:-1)*(frost?110*(1-x*x/82000):28+25*sin(i*1.74));
          const r=(11+i%5*4)*(.15+.85*beat(.015*i,.54+.024*i));
          if(frost)snow(x,y,r*1.37);
          else {dot(x,y,r,'#76dafaac','#e0fcff',3);dot(x-r*.35,y-r*.36,r*.23,white);}
        });
      },-.34);
      label(frost?'수증기 → 얼음 결정':'수증기 → 물방울',400,52,blue);
      label('차가운 잎',400,450,teal);
    }
    function meter(){
      const q=beat(0,.93);
      box(-8,197,817,103,metal(197,103),navy);
      box(-8,223,817,51,water(223,51),navy);
      seq(15,i=>line(white,5,-8+820*loop(i/15),248,14+820*loop(i/15),248));
      dot(400,245,183,metal(66,360),navy);dot(400,245,152,white,navy);
      box(285,195,230,72,navy);text(String(100+Math.floor(26*q)).padStart(4,'0')+' L',400,229,white,42);
      seq(4,i=>at(400,324,()=>box(-11,-43,22,48,teal),t*4+i*pi/2));
      dot(400,324,10,gold);label('지나간 물의 양',400,146);
      arrow(39,158,165,158);arrow(635,158,761,158);
    }
    function surface(){
      const Y=296-81*beat(0,.83);
      cup(344,403,386,309,403-Y);
      if(p<.83)line('#60ccea',26,219,28,219,Y);
      line('#ef9933',8,154,Y,534,Y);
      label('공기',390,132);label('물',390,357);
      arrow(623,Y,550,Y,orange);
      label(one('표면')?'표면':'수면',685,Y,orange);
      if(one('표면')){
        dot(379,Y-22,19,'#87dd90',teal);star(373,Y-29,8,white);
      }
    }
    function wheels(x,y,r,k=1){
      at(x,y,()=>{
        dot(0,0,33,navy);dot(0,0,21,steel);
        seq(5,i=>at(0,0,()=>line('#d6eef7',5,0,0,0,-15),i*tau/5));
        dot(0,0,7,navy);
      },r,k);
    }
    function rink(){
      const truck=one('정빙차'),q=beat(0,.91),x=203+450*q;
      const fluid=one('냉각','부동액');
      floor(311);
      box(0,283,800,60,'#a1d6eb',null,0);
      if(truck){
        for(let i=0;i<26;i++){
          const X=15+30*i;
          if(X>x-140)path([X,282,X+10,295,X+29,282],'#deeff9','#56acc8');
        }
        box(0,279,x-127,12,'#cbf3ff');
        at(x,249,()=>{
          box(-151,10,60,24,steel,navy,6);
          box(-124,-104,160,110,'#2a89ae',navy,14);
          box(34,-47,88,53,gold,navy,9);
          box(-15,-149,41,96,navy,navy,6);
          line(navy,7,41,-47,71,-81,59,-92,87,-72);
          line(white,9,-95,-67,-27,-67);
          for(const s of [-1,1])wheels(s*83,2,16*q);
        });
        label('고르게 다듬은 빙판',236,404);return;
      }
      box(0,212,800,71,water(212,71),null,0);
      const f=fluid?.85:q;
      if(f>0)box(0,283-71*f,800,71*f,'#d4f5ff',null,0);
      line(navy,4,0,211,800,211);
      if(!fluid)seq(7,i=>fade(f,()=>snow(75+111*i,254,19,'#5aaace')));
      box(22,324,755,74,metal(324,72),navy,21);
      box(36,338,727,46,'#139da3',navy,16);
      seq(8,i=>{const X=62+670*loop(i/8);arrow(X-18,361,X+18,361,white,4);});
      label(one('부동액')?'낮은 온도에서도 흐르는 부동액':'관 속을 흐르는 차가운 액체',400,448,teal);
      if(fluid){
        label('바닥이 차가워짐',400,54);
        seq(4,i=>arrow(179+i*149,111,179+i*149,173,blue));
      }else{
        label('물',203,105);arrow(286,105,482,105);label('빙판',595,105);
      }
    }
    function bubble(x,y,r){
      dot(x,y,r,'#c2f2ff99',white,3);dot(x-r*.34,y-r*.38,r*.2,white);
    }
    function beaker(){
      const steam=one('수증기','김'),evap=one('증발'),sanitize=one('소독'),small=one('기포');
      const dew=one('응결','물방울'),x=steam?274:320,Y=204+(evap?86*p:0);
      cup(x,404,343,255,404-Y);
      if(dew){
        cube(256,200,.56);cube(348,214,.69);
        seq(14,i=>{
          const q=beat(.013*i,.62+.021*i);
          const X=i<7?151+(i%2)*29:483-(i%2)*36;
          if(q>0)drop(X,176+i%7*27+27*q,3+q*(6+i%4));
        });
        label('차가운 컵',313,65);
        arrow(581,257,514,257);label('물방울',665,257,blue);
        label('공기 중의 수증기가 식음',400,452);
        return;
      }
      if(evap){
        c.setLineDash([10,8]);line(orange,5,137,204,518,204);c.setLineDash([]);
        label('처음 수면',624,204,orange);
        label('수증기',303,41);label('표면에서 증발',400,449,teal);
        seq(4,i=>{
          const z=loop(i*.25);
          fade(.39+.59*sin(z*pi),()=>arrow(201+79*i,Y-18,194+79*i,Y-79-54*z,teal,6));
        });
        return;
      }
      if(sanitize){
        for(let i=0;i<2;i++){
          at(254+i*101,342,()=>{
            oval(0,0,26,45,metal(-45,90),navy);
            box(-9,-105,18,67,steel,navy,7);
          },(i-.5)*.48);
        }
        seq(8,i=>fade(1-beat(.05+i*.07,.49+i*.07),()=>at(224+i%4*61,262+54*(i%2),()=>{
          box(-11,-5,22,10,'#f9b27c','#8d4f43',6,3);
        },i)));
        label('미생물이 줄어듦',410,87,teal);
      }
      box(x-198,410,396,43,metal(410,43),navy);
      line(red,8,x-143,431,x+143,431);
      seq(22,i=>{
        const a=loop(i*i*.0764+i*.31),r=(small?2.4:5)+(small?4:14)*a;
        bubble(x-132+(i*153%259)+9*sin(9*a+i),390-181*a,r);
      });
      if(steam){
        box(0,0,800,149,grad(0,149,'#6496b6','#8dc7de','#eafaFF'),null,0);
        seq(60,i=>{
          const m=loop(i*.1333);
          fade((1-m)*.6,()=>dot(255+sin(i*31.33+t*.48)*(67+76*m),131-101*m,5+21*m,white));
        });
        label('김 · 작은 물방울',589,60);line(navy,3,441,67,352,77);
        label('보이지 않는 수증기',604,145,teal);line(teal,3,421,148,350,169);
        label('기포',618,316);line(navy,3,553,315,398,315);
      } else if(!sanitize){
        label(small?'물속에 생긴 작은 기체 방울':'물속에서 올라오는 큰 기포',400,68);
        label(small?'공기':one('끓는점')?'약 100 ℃':'수증기',635,281,blue);
        arrow(560,281,471,281,navy);
        if(one('끓는점'))label('보통 기압의 순수한 물',571,148);
      }else label('뜨거운 물',645,302,orange);
    }
    function sunshine(x,y,r){
      dot(x,y,r,grad(y-r,r*2,'#ffdd70','#ffa839'));
      seq(12,i=>at(x,y,()=>line(gold,7,0,-r-12,0,-r-28),i*tau/12));
    }
    function solar(){
      sunshine(103,98,52);
      dot(412,253,204,'#d4f4fc88',navy,5);
      c.save();c.clip();
      box(210,342,415,127,water(342,120),null,0);
      seq(22,i=>dot(284+i*12,377+38*sin(i*.32),4,gold));
      for(const s of [-1,1]){
        const X=412+s*174;
        box(X-32,265,64,46,'#c0eaf5',navy,8);
        for(let i=0;i<3;i++){
          const r=loop(i/3)*1.59;
          drop(412+s*186*sin(r),253-181*cos(r),8);
        }
        arrow(412+68*s,318,412+67*s,210-32*loop(0));
      }
      c.restore();label('증발',412,248,teal);label('소금물',401,383);
      label('응결',666,122,blue);label('모인 물',706,305,blue);
      line(navy,3,647,302,603,296);
    }
    function plant(x,y,k){
      at(x,y,()=>{
        line('#318650',9,0,0,0,-99);
        for(const s of [-1,1])at(0,s===1?-76:-37,()=>{
          oval(s*35,0,37,19,'#79bc66','#397d43');line('#397d43',3,0,0,s*53,0);
        },-s*.51);
      },0,k);
    }
    function landscape(){
      const fog=one('안개'),germ=one('잠재'),dry=one('황무지');
      const q=dry?.77+.23*p:beat(.05,.94);
      box(0,0,800,500,grad(0,500,'#a7dfff','#fff4ce'),null,0);
      sunshine(684,79,33);
      path([0,213,140,131,275,211,423,128,654,238,800,187,800,324,0,311],fog?'#769ca6':'#ceab72');
      box(0,275,800,225,fog?water(275,225):'#c58e51',null,0);
      if(germ){
        oval(397,298,47,23,'#765037',navy);
        line('#f4deb1',10,402,318,409,355,389,348+84*q);
        if(q>.01)plant(395,288,1.88*q);
        label('씨앗 속에 숨은 가능성',400,443);
      }else if(fog){
        for(const x of [172,456,622])plant(x,272,1.24);
        seq(69,i=>oval((i*71+137*p)%918-59,184+i*47%166,99,41,'rgba(255,255,255,'+(.04+.33*q)+')'));
        label('공중에 떠 있는 작은 물방울',400,66);label('흐려지는 풍경',400,432);
      }else{
        seq(11,i=>at(35+i*72,311+i%3*62,()=>{
          const n=66*q;
          line('#91512d',6,0,0,.44*n,-n*.4,n,0);line('#91512d',5,.44*n,-n*.4,.49*n,-n);
          if(i%5===0||q<.98)plant(0,0,i%5===0?.41:(1-q)*(1+i%3*.17));
        }));
        if(dry)seq(22,i=>line('#e2b76d',5,721*loop(i*.17),283+i%8*19,45+721*loop(i*.17),287+i%8*19));
        label(dry?'나무와 풀이 드문 땅':'오랜 시간에 걸쳐 메마르는 땅',400,62);
      }
    }
    function space(){
      night();
      const q=beat(.01,.8);
      if(one('태양풍')){
        sunshine(160,250,94);
        seq(65,i=>{
          const a=loop(i*.174);
          line('#f4d77c77',2,260+a*475,250+(129+253*a)*sin(i*1.58),271+a*475,250+(129+253*a)*sin(i*1.58));
          dot(274+a*475,250+(129+253*a)*sin(i*1.58),i%3+3,'#ffe4a2');
        });
        label('태양',156,408);label('전기를 띤 입자',526,74);
      }else{
        const rover=one('탐사');
        box(0,342,800,158,rover?'#889cb0':'#d0a271',null,0);
        seq(8,i=>oval(40+106*i,362+i%3*41,35,10,'#2339553d'));
        if(rover){
          const x=178+343*q;
          box(x-113,234,226,71,metal(234,71),navy);
          for(const s of [-1,0,1])wheels(x+s*86,319,q*11);
          line(steel,12,x+32,233,x+32,151);box(x-7,117,92,49,gold,navy,9);
          dot(x+66,140,17,blue,navy);
          path([x+84,144,x+194,321,x+125,314],'#ffe1834d');
          label('달 탐사차',400,64);label('달 표면 조사',400,437);
        }else{
          const x=150+377*q,y=97+213*q;
          fade(1-beat(.45,.78),()=>{line('#ffc050',25,x-86,y-53,x,y);line('#fff7bc',10,x-125,y-81,x,y);});
          at(x,y,()=>{path([-29,-7,-11,-38,26,-27,41,7,21,32,-17,29],'#956e58','#462e29');dot(11,5,11,'#6d4d3d');},p<.8?q*6.28:0);
          label(q<.98?'대기에서 빛나는 유성':'땅에 떨어진 운석',400,426);
        }
      }
    }
    function tea(){
      const q=beat(.04,.78);
      cup(398,390,375,305,222);
      fade(q,()=>box(212,168,371,219,grad(168,220,'#ebbc52','#aa5521'),null,[0,0,17,17]));
      const y=252-137*beat(.65,.95);
      line(navy,4,425,32,401,y);
      box(335,y-49,125,127,'#ffedb9c9','#9b783a',16);
      seq(18,i=>at(352+i*73%94,y+11+i*47%52,()=>oval(0,0,10,5,'#635226'),i));
      label('찻잎',608,76);label('찻잎의 성분이 물로 이동',400,449);
    }
    function power(){
      const wind=one('풍력 발전소'),resource=one('수자원');
      box(0,0,800,500,grad(0,500,'#b0e4fc','#fffbe1'),null,0);
      floor(391);
      if(wind){
        path([323,393,339,159,360,159,376,393],white,navy);
        seq(3,i=>at(349,184,()=>path([-10,0,-16,-59,-1,-157,8,-138,17,-60,9,0],white,navy),t*1.34+i*tau/3));
        dot(349,184,24,teal,navy);
        seq(6,i=>arrow(35+58*loop(i*.27),93+i*44,126+58*loop(i*.27),93+i*44,blue));
      }else{
        box(0,142,271,249,water(142,249),null,0);
        box(0,388,800,112,water(388,112),null,0);
        path([227,103,291,103,353,391,223,391],metal(103,288),navy);
        line(navy,49,182,204,302,204,382,290);line('#65cdf3',39,182,204,302,204,382,290);
        seq(9,i=>{
          const d=loop(i/9);
          dot(182+193*d,204+76*Math.max(0,d-.6)*2.5,6,white);
        });
        dot(447,312,84,'#abdded',navy);
        seq(8,i=>at(447,312,()=>box(-12,-70,27,65,gold,navy,8),i*pi/4-t*2));
        dot(447,312,22,steel,navy);label('댐에 모은 물',181,56);
      }
      if(!wind)label('수차',439,173);
      line(navy,6,wind?368:534,wind?364:310,656,wind?364:310,656,239);
      dot(656,191,58,'#fff1a8',navy);
      seq(8,i=>at(656,191,()=>line(gold,7,0,-73,0,-89-13*loop(0)),tau*i/8));
      box(629,232,55,37,steel,navy,7);
      label(resource?'물의 힘으로 전기 생산':wind?'바람의 힘으로 전기 생산':'물의 힘으로 전기 생산',400,449);
    }
    function soap(){
      const q=beat(.05,.92);
      cup(226,401,264,231,124);line(navy,12,396,84,585,84);
      dot(392,84,22,teal,navy);
      dot(296,199,64,null,teal,10);
      line(teal,10,340,145,391,85);
      seq(6,i=>{
        const a=(q*.98+i*.168)%1;
        const X=305+345*a,Y=188+88*sin(i)*a,r=21+34*a;
        bubble(X,Y,r);dot(X,Y,r,null,'#409fc5',3);
      });
      label('비눗물',229,451);label('비눗방울',611,406);
    }
    const scenes=[
      [lift,'자석','금속','철','구리','말굽자석','철사','자석의 극','재활용'],
      [scissors,'재료'],[stringClip,'자석의 힘','거리','비교 실험'],
      [compass,'N극','S극','나침반','방위','나침반 바늘'],[storage,'막대자석'],
      [river,'고철','정화','수질 오염','자원'],[celadon,'골동품'],[collect,'수거'],
      [pairs,'같은 극','다른 극'],[ringStack,'고리 자석'],[earth,'북극','남극'],
      [magneticUse,'자기화','철판','자석 창문 닦이'],
      [imaging,'카메라','캡슐','내시경','캡슐 내시경','발광 다이오드'],
      [transfer,'고체','액체'],[gas,'기체','입자 모형','공기'],
      [iceChange,'얼음','상태 변화','얼기','녹기','어는점','무게','부피','현상'],
      [leafDew,'서리','이슬'],[meter,'수도 계량기'],[surface,'표면','수면'],
      [rink,'빙판','제빙','냉각','부동액','정빙차'],
      [beaker,'수증기','증발','끓음','기포','끓는점','소독','김','응결','물방울'],
      [solar,'솔라볼'],[landscape,'잠재','안개','황무지','사막화'],
      [space,'탐사','운석','태양풍'],[tea,'추출'],[soap,'비눗물'],
      [power,'수자원','수력 발전소','풍력 발전소']
    ];
    const scene = scenes.find(row=>row.includes(word));
    if(!scene) return null;
    return seconds=>{
      t=seconds%6;
      p=clamp(t/5.5);
      c.save(); c.lineCap='round'; c.lineJoin='round';
      box(0,0,800,500,grad(0,500,'#eef9ff','#fbfdf8'),null,0);
      scene[0]();
      c.restore();
    };
  };
})();
