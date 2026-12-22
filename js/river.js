// 1536 × 1024 book coordinates. The overlay shares the same time base as the film.
window.bookStream=function(g,t){
 const TAU=Math.PI*2,fract=x=>x-Math.floor(x),rand=x=>fract(Math.sin(x*12.9898+78.233)*43758.5453),clamp=x=>Math.min(1,Math.max(0,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 function stroke(c,w){g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 function dot(x,y,r,c,h=r){g.beginPath();g.ellipse(x,y,r,h,0,0,TAU);g.fillStyle=c;g.fill()}
 function poly(points,r){
  const k=points.length;g.beginPath();g.moveTo((points[0][0]+points[k-1][0])*.5,(points[0][1]+points[k-1][1])*.5);
  for(let i=0;i<k;i++)g.arcTo(...points[i],...points[(i+1)%k],r);g.closePath()
 }
 g.save();
 // Crossing the lip, the droplets accelerate on a parabola before striking the pool.
 for(let i=0;i<200;i++){
  const x=rand(i+3),u=fract(t*(1.24+.5*rand(701+i))+rand(i+900)),h=rand(330+i);
  const pos=v=>[941+x*54-(76-x*33)*v+Math.sin(20*v+7*i)*3+9*(x-.5)*v,285+185*v*v+8*rand(i*8)];
  const a=pos(u),b=pos(Math.min(1,u+.026+h*.07));
  g.beginPath();g.moveTo(...a);g.lineTo(...b);
  stroke(i%4?'rgba(245,255,255,'+(.14+h*.57)+')':'rgba(8,148,211,.52)',1+h*3);
 }
 for(let i=0;i<110;i++){
  const p=rand(460+i),u=fract(t*(1.3+rand(i+34))+rand(1040+i));let x=918+(p-.5)*(116+110*u),y=475+27*rand(i+18)-4*u*(1-u)*(13+45*rand(i+300));
  dot(x,y,(1-u)*5+1,'rgba(244,255,255,'+(.8*(1-u))+')')
 }
 for(let i=0;i<60;i++){
  const v=fract(t*(.18+.19*rand(100+i))+rand(106+i)),x=754+rand(200+i)*(229-56*v)-5*v,y=630+v*81;
  let a=Math.sin(Math.PI*v)*.45;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+13,y-4,x+26,y);stroke('rgba(189,254,255,'+a+')',1+rand(i+88)*2)
 }
 for(let i=0;i<38;i++){
  const p=fract(rand(i+451)+t*(.43+.31*rand(i+601))),x=1148+(rand(820+i)-.5)*290*p,y=135-4*p*(1-p)*(39+77*rand(190+i))+p*52;
  dot(x,y,1.9+2.2*rand(i+72),'rgba(255,173,38,'+(1-p)+')')
 }
 const cycle=(t+.42)%5.8,impact=cycle-1.23,fall=clamp((cycle-.34)/.89);
 const centerX=876+(impact>0?-37*impact:44*(1-fall));
 const sub=impact>0?1-Math.exp(-3.9*impact)*Math.cos(9.6*impact):0;
 const base=679;
 const cy=base-74-300*(1-fall*fall)+sub*101+Math.sin(t*4)*3;
 const fade=clamp(cycle/.33)*clamp((5.7-cycle)/.75),th=.69+1.3*(1-fall)+.25*Math.sin(3*impact)*Math.exp(-Math.max(impact,0)),tilt=.3+.18*(1-fall)+.045*Math.sin(t*4);
 g.save();g.globalAlpha=fade;
 dot(centerX,base,86,'rgba(0,54,83,'+(.15+.28*fall)+')',15)
 function ice(){
  const v=[],s=61;
  for(let i=0;i<8;i++){
   let x=(i&1?s:-s),y=(i&2?s:-s),z=(i&4?s:-s);
   const X=x*Math.cos(th)-z*Math.sin(th),Z=z*Math.cos(th)+x*Math.sin(th);
   const Y=y*Math.cos(tilt)+Z*Math.sin(tilt),D=Z*Math.cos(tilt)-y*Math.sin(tilt);
   v.push([centerX+X*(1-D*.00045),cy+Y*(1-D*.00045),D])
  }
  const faces=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[1,5,7,3],[0,2,6,4]];
  faces.map((f,k)=>[f,k,f.reduce((a,j)=>a+v[j][2],0)]).filter(u=>u[2]<0).sort((a,b)=>b[2]-a[2]).forEach(([f,k])=>{
   const m=f.map(i=>v[i].slice(0,2)),[a,b,c,d]=m;
   g.save();poly(m,10);
   const q=g.createLinearGradient(...a,...c);
   q.addColorStop(0,'#f1ffff');q.addColorStop(.08,'#bdefff');q.addColorStop(.28,k===2?'#9fd7ff':'#68b8eb');q.addColorStop(.65,k===2?'#e1fdff':'#a7e8ff');q.addColorStop(.89,'#408bc1');q.addColorStop(1,'white');
   g.fillStyle=q;g.fill();stroke('#b6ecff',6);stroke('#f8ffff',2.6);g.clip();
   const uv=(u,v)=>[0,1].map(j=>mix(mix(a[j],b[j],u),mix(d[j],c[j],u),v));
   for(let i=0;i<52;i++){
    let u=rand(i+81*k),w=rand(211+i*13),p=uv(u,w);const r=1+rand(45+i*3)*3;
    dot(p[0],p[1],r,i%2?'#1770a565':'#edffffb8',r*.66);dot(p[0]-1,p[1]-1,r*.45,'#fff')
   }
   for(let i=0;i<9;i++){
    let u=rand(k*35+i),w=rand(k*27+i+2);
    g.beginPath();g.moveTo(...uv(u,w));g.lineTo(...uv(u-.2,w+.07));g.lineTo(...uv(u-.06,w+.2));g.fillStyle=i%3===0?'#065bb13b':'#ffffff46';g.fill()
   }
   let l=g.createLinearGradient(centerX-95,cy+20,centerX+95,cy-35);l.addColorStop(0,'#fff0');l.addColorStop(.45+.36*Math.sin(t*3),'#ffffff94');l.addColorStop(1,'#fff0');
   g.fillStyle=l;g.fillRect(centerX-110,cy-110,220,220);poly(m,13);stroke('#ffffffab',5);g.restore()
  })
 }
 if(impact>0){g.save();g.globalAlpha*=.32;g.beginPath();g.rect(500,base,600,37);g.clip();ice();g.restore()}
 g.save();g.beginPath();g.rect(510,40,670,base-39);g.clip();ice();g.restore();
 if(impact>0){
  for(let i=0;i<5;i++){
   let p=fract(impact*.57+i*.2);if(impact<1&&i>Math.floor(impact*6))continue;
   g.beginPath();g.ellipse(centerX,base,65+p*93,10+p*26,-.025,.07,Math.PI-.12);stroke('rgba(218,255,255,'+(.92*(1-p))+')',2.8)
  }
  if(impact<1.08)for(let i=0;i<86;i++){
   let dir=i%2?1:-1,p=impact/(.54+rand(500+i)*.54);if(p>=1)continue;
   const point=u=>[876+dir*(36+rand(i+450)*40+u*rand(i+52)*152),base+Math.cos(i*2)*24-(42+rand(37+i)*129)*4*u*(1-u)];
   const [x,y]=point(p);g.beginPath();g.moveTo(...point(Math.max(0,p-.074)));g.lineTo(x,y);stroke('#cff9ffb5',2.6);
   dot(x,y,2+rand(i)*4,'#80e2ff',4+rand(i)*4);dot(x-1,y-1,1.9,'#fff')
  }
 }
 g.restore();g.restore()
};