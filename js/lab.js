function createLab(host,preview=false) {
 const T=THREE, pi=Math.PI, h=pi/2, cos=Math.cos,sin=Math.sin;
 let renderer;
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
 if(!gl)return null;
 renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
 renderer.setSize(1080,630,false); renderer.outputColorSpace=T.SRGBColorSpace;
 host.replaceChildren(canvas);
 const scene=new T.Scene,cam=new T.OrthographicCamera(-4.95,4.95,2.8875,-2.8875,.1,55);
 function camera(angle=.53,ht=1.32){cam.position.set(0,ht+13*sin(angle),13*cos(angle));cam.lookAt(0,ht,0)}
 camera();
 const hemi=new T.HemisphereLight(0xf4fbff,0xd0b997,1.6);scene.add(hemi);
 function beam(x,y,z,l,c){let a=new T.DirectionalLight(c,l);a.position.set(x,y,z);scene.add(a)}
 beam(-4,7,4,2.1,0xfff7e9);beam(3,4,-3,1.5,0xbbdeff);
 function texture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m}
 const env=texture(512,256,c=>{let g=c.createLinearGradient(0,0,0,256);['#bcdded','#eefbff','#283448','#c0dcde','#647486'].forEach((x,i)=>g.addColorStop(i/4,x));c.fillStyle=g;c.fillRect(0,0,512,256);for(let x of [0,40,110,232,248,378,455]){c.fillStyle='white';c.fillRect(x,55,18,86)}})
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.73;
 const blot=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#12384575');g.addColorStop(.6,'#12384528');g.addColorStop(1,'#12384500');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const red=0xed3d39,blue=0x1465d4,steel=0x9aabba,ink=0x284562,yellow=0xffba28,white=0xf8ffff,green=0x079982;
 let sceneName,root,animate,angle=.10,tilt=0,origin,prev;
 const plain=(color,m=0,r=.25,params={})=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,...params});
 function add(parent,o,x=0,y=0,z=0){parent.add(o);o.position.set(x,y,z);return o}
 const group=(...args)=>{let [x=0,y=0,z=0,p=root]=args;return add(p,new T.Group,x,y,z)};
 function mesh(p,geo,mat,x,y,z){return add(p,new T.Mesh(geo,mat.isMaterial?mat:plain(mat)),x,y,z)}
 function box(p,x,y,z,w,d,b,c,r=.04){
 r=Math.min(w/2.2,d/2.2,b/2.2,r);
 if(!r)return mesh(p,new T.BoxGeometry(w,d,b),c,x,y,z);
 const a=w/2-r,f=b/2-r,q=new T.Shape;
 q.moveTo(-a+r,-f);q.lineTo(a-r,-f);q.quadraticCurveTo(a,-f,a,-f+r);q.lineTo(a,f-r);q.quadraticCurveTo(a,f,a-r,f);q.lineTo(-a+r,f);q.quadraticCurveTo(-a,f,-a,f-r);q.lineTo(-a,-f+r);q.quadraticCurveTo(-a,-f,-a+r,-f);
 let g=new T.ExtrudeGeometry(q,{depth:d-2*r,bevelEnabled:true,bevelSegments:4,bevelThickness:r,bevelSize:r,curveSegments:4});
 g.center();g.rotateX(-h);return mesh(p,g,c,x,y,z)
 }
 const cylinder=(p,x,y,z,t,b,l,c,n=64)=>mesh(p,new T.CylinderGeometry(t,b,l,n),c,x,y,z);
 const ring=(p,x,y,z,R,r,c)=>mesh(p,new T.TorusGeometry(R,r,16,64),c,x,y,z);
 function shadow(x,z,w,d,y=.012,p=root){const a=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:blot,transparent:true,depthWrite:false}),x,y,z);a.rotation.x=-h;return a}
 function writing(s,bg,fg){
 let w=Math.max(128,Math.ceil([...s].length*83+54));
 return [texture(w,128,c=>{if(bg){c.beginPath();c.roundRect(2,6,w-4,116,49);c.fillStyle=bg;c.fill()}c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.font='bold 76px Pretendard, Malgun Gothic, sans-serif';c.fillText(s,w/2,67,w-30)}),w/128];
 }
 function label(s,x,y,z,p=root,size=.55,bg='#143446',fg='#ffffff'){
 const [map,r]=writing(s,bg,fg),o=add(p,new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false})),x,y,z);o.scale.set(r*size,size,1);o.renderOrder=8;return o;
 }
 function print(s,x,y,z,p,size=.6,color='#fff',flat=false){
 let [map,r]=writing(s,null,color);let a=mesh(p,new T.PlaneGeometry(size*r,size),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false}),x,y,z);
 if(flat)a.rotation.x=-h;return a
 }
 function rod(x,y,z,l,p=root,reverse=false){
 let a=group(x,y,z,p);for(let k of [-1,1]){
 let n=reverse?k==1:k==-1;
 const masked=preview&&sceneName==='definition';
   box(a,k*l/4,0,0,l/2,.57,.85,plain(masked?0x52667a:n?red:blue,.21,.21),.052);
   if(masked)continue;
 print(n?'N':'S',k*(l/2-.41),0,.429,a,.64);print(n?'N':'S',k*(l/2-.41),.289,0,a,.7,'white',true)
 }
 box(a,0,0,0,.09,.578,.858,white,.02);return a
 }
 function wire(p,pts,r,c){const curve=new T.CatmullRomCurve3(pts.map(t=>new T.Vector3(...t)));return mesh(p,new T.TubeGeometry(curve,Math.max(20,pts.length*4),r,10,false),c,0,0,0)}
 function clip(x,y,z,size=1,p=root){
 const g=group(x,y,z,p);g.scale.setScalar(size);
 const pts=[[-.14,.17,0],[-.14,-.32,0],[0,-.46,0],[.14,-.32,0],[.14,.36,0],[0,.49,0],[-.18,.36,0],[-.18,-.24,0],[-.06,-.35,0],[.05,-.24,0],[.05,.22,0]];
 wire(g,pts,.032,plain(0x889bac,.88,.2));return g
 }
 function line(p,a,b,col=ink,r=.02){
 const obj=cylinder(p,0,0,0,r,r,1,col,12);
 obj.ends=(a,b)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b);obj.position.lerpVectors(u,v,.5);v.sub(u);obj.scale.y=Math.max(.0001,v.length());obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())};
 obj.ends(a,b);return obj
 }
 function disk(p,x,y,z,r,color,inner=0){
 if(!inner)return cylinder(p,x,y,z,r,r,.28,plain(color,.3));
 let shape=new T.Shape;shape.absarc(0,0,r,0,2*pi);let hole=new T.Path;hole.absarc(0,0,inner,0,2*pi);shape.holes.push(hole);
 let geo=new T.ExtrudeGeometry(shape,{depth:.24,bevelThickness:.02,bevelSize:.02,bevelSegments:3,curveSegments:48});geo.center().rotateX(h);return mesh(p,geo,plain(color,.3),x,y,z)
 }
 function spring(p,x,y,z){let pts=Array.from({length:115},(_,i)=>[i/80-.71,.25*sin(i*.4),.25*cos(i*.4)]);return wire(group(x,y,z,p),pts,.052,plain(steel,.87)).parent}
 function ease(x,a=0,b=1){let u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)}
 const metal=()=>plain(steel,.86,.22),glass=(a=.33)=>plain(0x62d2ec,.07,.15,{transparent:true,opacity:a,depthWrite:false,side:T.DoubleSide});
 function load(id){sceneName=id;params=undefined;drag=null;
 if(root){root.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose();if(o.material){let m=o.material;if(m.map&&m.map!==blot)m.map.dispose();m.dispose()}});scene.remove(root)}
 root=group(0,0,0,scene);angle=.12;tilt=0;camera();
 const base=box(root,0,-.18,0,8.25,.36,4.7,plain(0xf6fcff,.08,.35),.16);
 box(root,0,-.369,0,8.05,.16,4.54,plain(0xa0c8ce,.45),.06);
 shadow(0,0,11,7,-.47);
 animate=()=>{};
  // The apparatus, textures, camera and lighting are shared with the narrated lesson.
 if(id.startsWith('do:')){
 const key=id.slice(3), within=(n,list)=>list.split(' ').includes(n);
 
 const down=t=>ease(t,0,.46)-ease(t,.54,1);
 const selectObjects=(arr,i)=>arr.forEach((o,j)=>o.visible=(i===j));
 if(within(key,'C01 C02 C03 P01')){
  let options=[],heights=[],descriptions=[];
  const put=(s,d,make)=>{const g=group(0,d,0);make(g);heights.push(d);options.push(g);descriptions.push(label(s,0,.12,1.68,root,.65))};
  const loop=(g,m)=>ring(g,0,0,0,.88,.16,m).rotation.x=h;
  if(key==='C01'){
   put('철 고리',.16,g=>loop(g,metal()));put('구리 고리',.16,g=>loop(g,plain(0xd36b37,.66)));put('나무 고리',.16,g=>loop(g,plain(0xd9a366,.01,.65)))
  }else if(key==='C02'){
   for(const wireIn of [true,false])put(wireIn?'비닐 속 철사':'비닐만 남긴 끈',.1,g=>{
    box(g,0,0,0,4.6,.195,.55,plain(0xf2ac18,.04,.35,{transparent:true,opacity:.59,depthWrite:false}));if(wireIn)box(g,.14,0,0,4.96,.135,.18,metal())
   })
  }else if(key==='C03'){
   put('플라스틱 덮개',.26,g=>{box(g,0,0,0,3.63,.52,1.25,green,.2);box(g,0,.24,.05,1.89,.04,.68,0x43b89e)});
   put('철 받침',.15,g=>{box(g,0,0,0,3.45,.3,1.26,metal(),.087);box(g,0,.15,0,.39,.02,.89,ink)})
  }else{
   put('철 클립',.066,g=>clip(0,0,0,2,g).rotation.set(h,0,h));
   put('철 용수철',.302,g=>spring(g,0,0,0));
   put('나무 막대',.19,g=>box(g,0,0,0,2.46,.38,.42,0xb67f3d));
   put('고무줄',.083,g=>ring(g,0,0,0,.8,.082,yellow).rotation.x=h)
  }
  const m=rod(1.06,2.72,0,3.8);
  shadow(0,0,4.9,3.1);
  animate=(t,{i=0}={})=>{
   selectObjects(options,i);selectObjects(descriptions,i);
   const d=heights[i],lift=2.72-.285-2*d,stick=key==='C03'?i===1:key==='P01'?i<2:i===0;
   m.position.y=2.72-lift*down(t);options[i].position.y=d+(stick?lift*ease(t,.54,1):0)
  }
 }else if(within(key,'C04 C05')){
  camera(.32,1.55);angle=-.26;
  const m=group(-1.74,0,0);rod(0,2.26,0,3,m,true);
  cylinder(m,0,.99,0,.59,.86,1.97,0xfff1d3);ring(m,0,.055,0,.85,.052,white).rotation.x=h;
  const panels=[glass(.53),plain(0xffb933),metal()].map(mat=>box(root,.185,2.12,0,.1,2,2.18,mat));
  const tags=['유리판','색종이','철판'].map(s=>label(s,.185,3.58,0));
  const c=clip(0,0,0,1.1),cord=line(root,[0,2,0],[3.3,.09,0]);
  box(root,3.3,.05,0,.39,.09,.67,yellow);
  animate=(t,{i=0}={})=>{
   const f=key==='C05',p=ease(t,.06,.62),fall=i===2?ease(t,.58,1):0;
   selectObjects(panels,f?i:-1);selectObjects(tags,f?i:-1);
   panels[i].position.z=-3.28*(1-p);
   m.position.x=f?-1.74:-1.105-[0,.58,1.66][i]*p;
   const a=.69*(1-fall),x=3.3-2.905*cos(a),y=.09+.125*fall+2.905*sin(a);
   c.rotation.order='ZXY';c.rotation.z=h-a;c.rotation.y=h*fall;c.position.set(x,y,0);cord.ends([x+.45*cos(a),y-.45*sin(a),0],[3.3,.09,0])
  }
// A separate view of the demonstration seen in class. The card carries the iron clip.
 if(key==='C05'){
  const cup=animate,tableObjects=root.children.slice(3),rack=group(-.7,0,0);
  box(rack,-2.08,.12,0,1.34,.24,1.48,plain(0x1c6979,.51),.13);
  cylinder(rack,-2.08,2.16,0,.083,.083,4.06,metal());
  box(rack,-1,4.13,0,2.38,.118,.19,metal());
  box(rack,-2.08,4.14,0,.34,.34,.48,plain(0x124963));
  cylinder(rack,-2.08,4.14,.3,.08,.08,.15,yellow).rotation.x=h;
  const mount=group(0,3.65,0,rack);
  for(const sign of [-1,1]){
   box(mount,0,sign*.238,0,.87,.478,.8,plain(sign<0?red:blue,.3,.17),.042);
   print(sign<0?'N':'S',0,sign*.238,.411,mount,.52)
  }
  // Thin card with a printed highlight, a bent paper clip and a knotted thread.
  const card=group(0,1.7,0,rack);
  const path=new T.Shape;
  path.moveTo(0,-.64);path.bezierCurveTo(-.91,-.28,-.81,.72,0,.72);path.bezierCurveTo(.81,.72,.91,-.28,0,-.64);
  path.lineTo(.104,-.77);path.lineTo(-.104,-.77);path.lineTo(0,-.64);
  const g=new T.ExtrudeGeometry(path,{depth:.036,bevelSize:.015,bevelThickness:.012,bevelSegments:3,curveSegments:32});
  mesh(card,g,plain(0x10ba78,.04,.26),0,0,0);
  wire(card,[[-.42,.25,.057],[-.36,.417,.057],[-.22,.54,.057]],.038,0xd7fae1);
  clip(0,.792,.085,.62,card);
  box(rack,0,.049,0,.49,.09,.49,yellow);
  const thread=line(rack,[0,.09,0],[0,.94,0],ink,.016);
  const flag=label('철 클립',-1.04,2.38,.3,rack,.5);
  const picks=[group(),group(),group()];
  const ruler=picks[0];
  box(ruler,0,0,0,3.72,.095,.86,plain(0x72d7ec,.1,.15,{transparent:true,opacity:.75,depthWrite:false}));
  for(let x=0;x<35;x++)box(ruler,x*.1-1.7,.055,.4-(x%5?.08:.145),.018,.01,x%5?.16:.29,ink,0);
  box(picks[1],-.31,0,0,2.95,.052,1.43,plain(0xffbe3e,.03,.8));
  const shears=picks[2];
  for(let side of [-1,1]){
   const blade=group(0,0,0,shears);
   blade.rotation.y=side*.067;
   box(blade,-.99,side*.044,0,2.23,.08,.305,metal(),.041);
   box(blade,.34,side*.044,-side*.1,.67,.093,.21,metal());
   const grip=ring(blade,1.06,side*.04,-side*.35,.37,.093,plain(0xec6344,.17,.28));
   grip.rotation.x=h;grip.scale.x=1.32;
  }
  cylinder(shears,0,.105,0,.109,.109,.096,ink);
  const tags2=['플라스틱 자','도화지','철제 가윗날'].map(s=>label(s,2.52,3.78,0));
  shadow(0,0,2.3,1.4,.013,rack);
  animate=(t,p={})=>{
   const {i=0}=p,alt=i>=3;
   rack.visible=alt;tableObjects.forEach(o=>o.visible=!alt);selectObjects(picks,i-3);selectObjects(tags2,i-3);
   if(!alt){camera(.32,1.55);cup(t,p);return}
   camera(.26,2.02);
   const f=ease(t,.03,.58),fall=i===5?ease(t,.58,.96):0;
   picks[i-3].position.set(2.54*(1-f)+(i===5?.76:.19),2.967,0);
   const theta=fall*1.45;
   card.rotation.z=-theta;card.position.set(1.5*sin(theta),1.70-.99*fall,0);
   thread.ends([0,.09,0],[card.position.x-.72*sin(theta),card.position.y-.72*cos(theta),0]);
   flag.visible=fall<.2;
  }
 }
 }else if(within(key,'C06 C07')){
  const m=rod(0,2.66,0,6.12),pieces=[];
  for(let i=-2;i<=2;i++){const o=clip(0,.04,0,.82);pieces.push(o)}
  const tray=box(root,0,.067,0,1.18,.13,2.54,0xa2d9cf);
  shadow(0,0,7.7,3.1);
  animate=(t,{i=0}={})=>{
   m.position.y=2.66-2.16*down(t);
   const x=(i-1)*2.51,f=i===1?0:ease(t,.54,1);
   tray.position.x=x;
   pieces.forEach((o,j)=>{o.rotation.order='XYZ';o.rotation.x=h*(1-f);o.rotation.z=0;o.rotation.z=h*(1-f)+(j-2)*.23*f;
    o.position.set(x+(j-2)*.177*f,.172+1.765*f,(j-2)*(.475-.33*f))})
  }
 }else if(key==='C08'){
  angle=.11;camera(.27,1.57);
  cylinder(root,0,.14,0,1.42,1.46,.28,plain(0x165669,.16));
  const pin=group();cylinder(pin,0,2,0,.143,.145,3.55,plain(0xf4bd63));
  cylinder(pin,0,3.8,0,0,.143,.32,0xfce5b3);
  shadow(0,0,4,3);
  const rings=Array.from({length:4},(_,i)=>{
   const g=group(),n=label(String(i+1),-.11,0,1.15,root,.44,'#153649');
   for(let s of [-1,1]){
    let q=disk(g,0,s*.109,0,1.08,s>0?red:blue,.235);q.scale.y=.785
   }
   const l=label('N',1.62,0,0,root,.44,'#bf2b36'),r=label('S',1.62,0,0,root,.44,'#1556aa');
   return {g,l,r,n}
  });
  animate=(t,{i=-1,rings:ups=['N','N','N','N'],before=ups}={})=>{
   let a=towerModel(before),b=towerModel(ups),f=ease(t,.38,.65);
   const out=ease(t,.17,.38)-ease(t,.65,.86);
   pin.scale.y=1-.957*(ease(t,0,.16)-ease(t,.87,1));
   rings.forEach(({g,l,r,n},k)=>{
    g.rotation.x=pi*(Number(before[k]==='S')*(1-f)+Number(ups[k]==='S')*f);
    const u=ups[k]==='N';l.visible=u;r.visible=!u;
    g.position.x=k===i?2.70*out:0;
    if(k===i&&out>.01)l.visible=r.visible=false;
    let y=.505+.438*(a.y[k]*(1-f)+b.y[k]*f)+(i===k?1.02*(ease(t,.36,.43)-ease(t,.60,.67)):0);
    g.position.y=l.position.y=r.position.y=n.position.y=y;n.position.x=-1.61
   })
  }
 }else if(key==='C09'){
  angle=0;camera(1.09,.47);
  const dial=group(),pin=group(0,.58,0);
  cylinder(root,0,.16,0,2.22,2.17,.32,ink);cylinder(dial,0,.36,0,2.09,2.09,.1,white);
  ring(root,0,.42,0,2.13,.074,plain(0xe6b14f,.73)).rotation.x=h;
  for(let i=0;i<48;i++){
   let d=group(0,0,0,dial);d.rotation.y=-i*pi/24;
   box(d,0,.42,-1.94,.035,.019,i%3?.113:.23,i%12?ink:red,0);
   if(!(i%12))print(['북','동','남','서'][i/12],0,.45,-1.5,d,.64,i?'#254268':'#db382e',true).rotation.z=i*pi/24
  }
  for(let s of [-1,1])cylinder(pin,0,0,s*.64,0,.205,1.32,plain(s<0?red:blue,.27),4).rotation.x=s*h;
  cylinder(pin,0,.037,0,.15,.17,.21,plain(0xf4b93b,.6));shadow(0,0,6,5);
  animate=(t,{start=1,turn=1}={})=>{dial.rotation.y=-(start+(turn-start)*ease(t))*h}
 }else if(key==='C10'){
  camera(.75,.93);angle=0;
  const a=group(-1.91,.86,0),b=group(1.91,1.17,0);
  cylinder(root,-1.91,.23,0,1.74,1.59,.45,0x45bce3);ring(root,-1.91,.41,0,1.76,.085,white).rotation.x=h;
  cylinder(a,0,-.305,0,1.37,1.36,.165,0xf6db91);
  rod(0,0,0,2.55,a);rod(0,0,0,2.55,b);line(root,[1.91,1.44,0],[1.91,4,0],ink,.018);shadow(1.91,0,3.3,1.55);
  label('↑ 북쪽',0,2.62,-1.05,root,.62);
  label('물에 띄우기',-1.91,.38,2.16);label('실에 매달기',1.91,.38,2.16);
  animate=(t,{i=0}={})=>{let v=(i===1?1:-1)*h*(1-ease(t,0,1));a.rotation.y=-h+v*cos(t*7.3);b.rotation.y=-h+v*cos(t*8.6)}
 }else if(key==='P02'){
  camera(.85,.68);angle=0;
  const a=group(),b=group();
  for(let o of [a,b]){box(o,0,0,0,3.38,.51,.75,plain(green,.23));shadow(0,0,4,1,-.26,o)}
  const l=label('(가)',0,0,0),r=label('(나)',0,0,0);
  animate=(t,{i=0}={})=>{
   const p=ease(t,0,.54),v=ease(t,.57,.97);
   const ax=-2.36+.95*p-(i===0?.52:.36)*v,bx=.655-(i===0?.52:0)*v;
   a.position.set(ax,.32,0);b.position.set(bx,.32,0);b.rotation.y=h;
   l.position.set(i===0?ax:bx,.81,0);r.position.set(i===0?bx:ax,.81,0)
  }
 }else if(key==='P03'){
  camera(.78,.66);angle=-.11;
  rod(0,.35,-.71,4.4);const b=rod(0,.35,.71,4.4);
  const sheets=[-1,1].map(s=>box(root,3.6*s,.35,0,.42,.57,2.25,metal(),.064));
  const tray=group();
  for(let s of [-1,1]){box(tray,s*2.97,.25,0,.25,.55,3.3,0xd8a663);box(tray,0,.25,s*1.6,5.98,.55,.19,0xdbab6c)}
  animate=(t,{i=0}={})=>{
   const r=i?ease(t,0,.56):0;b.position.y=.35+1.12*sin(pi*r);b.rotation.y=pi*r;b.position.z=.71+(i?0:.65*ease(t));
   sheets.forEach((s,k)=>s.position.x=(k?1:-1)*(3.59-(i===2?1.18*ease(t,.56,.87):0)));tray.visible=i===2&&t>.86;tray.scale.y=.01+ease(t,.86,1)
  }
 }else if(key==='P04'){
  rod(-1.46,1.32,0,3.68);const c=clip(0,1.32,0,1.88);c.rotation.z=h;
  const a=label('손으로 당기기 →',1.82,2.6,0,root,.63),b=label('다시 붙는다',1.9,2.62,0,root,.62,'#00766c');
  shadow(-.82,0,6,2.25);animate=t=>{c.position.x=1.34+1.39*down(t);a.visible=t>0&&t<.6;b.visible=t>.95}
 }else if(within(key,'F01 F02')){
  camera(.32,1.35);
  box(root,0,.82,0,7.1,1.62,3.21,glass(.24),.1);
  box(root,0,.12,0,7,.2,3.14,0xc8e3dc,.07);
  for(let i=0;i<17;i++){let x=sin(i*8.41)*3.13,z=cos(i*1.17)*1.12;if(Math.abs(x)<.93)continue;
   let o=mesh(root,new T.SphereGeometry(.12+.06*cos(i),12,12),plain(i%2?0xefbc79:0x7892a0),x,.26,z);o.scale.set(1.36,.73,1)}
  const m=group();cylinder(m,0,.117,0,.53,.53,.25,plain(red,.23));cylinder(m,0,-.13,0,.53,.53,.25,plain(blue,.23));
  ring(m,0,.37,0,.13,.034,metal());const cord=line(root,[0,0,0],[0,6,0],ink,.033),a=group(),b=group();
  if(key==='F01'){for(let o of [a,b])ring(o,0,0,0,.46,.135,o===a?metal():plain(0xcc6f38,.65)).rotation.x=h}
  else{box(a,0,0,0,1.37,.29,.53,metal());cylinder(a,-.57,0,0,.29,.29,.3,metal(),6)}
  label('물속',-2.64,1.8,0);shadow(0,0,2,1,.24);
  animate=(t,{i=0}={})=>{
   const up=i===0?ease(t,.54,1):0;selectObjects([a,b],key==='F01'?i:0);
   m.position.x=key==='F02'&&i===1?2.14:0;m.position.y=3.07-2.305*down(t);
   for(let item of [a,b])item.position.set(0,.37+2.305*up,0);
   cord.ends([m.position.x,m.position.y+.47,0],[m.position.x,6.5,0])
  }
 }else if(key==='F03'){
  box(root,0,.33,0,7.44,.52,2.25,ink,.14);
  for(let j=-5;j<=5;j++)cylinder(root,j*.67,.34,0,.24,.24,2.33,metal()).rotation.x=h;
  const m=rod(-1.24,2.82,0,2.45),a=group(),b=group();
  for(let o of [a,b]){cylinder(o,0,0,0,.414,.414,.97,metal());for(let k of [-1,1])ring(o,0,.455*k,0,.407,.03,white).rotation.x=h;cylinder(o,0,0,0,.42,.42,.56,o===a?green:0xf79e33)}
  label('철 캔',-1.46,.18,1.78);label('알루미늄 캔',1.47,.18,1.78);
  animate=(t,{i=0}={})=>{
   m.position.x=i===0?-.72:.72;m.position.y=2.93-1.08*down(t);
   a.position.set(-1.46,1.08+(i===0?1.08*ease(t,.54,1):0),0);b.position.set(1.47,1.08,0)
  }
 }else throw Error(key)
 }else if(id==='sort'||id==='classify'){
 const both=id==='classify',x=both?-1.68:0;
 const m=rod(x,2.52,0,both?3.6:5.45);
 const ring1=both?clip(-2.8,.08,0,1.32):ring(root,-2.24,.14,0,.81,.12,metal());
 ring1.rotation.x=h;shadow(-2.3,0,2.8,2.2);shadow(2.12,0,2,2);
 let s;if(both){
 s=spring(root,-.78,.32,0);
 box(root,1.35,.18,0,.36,.36,2.15,0xbd8545,.08).rotation.y=-.43;
 ring(root,2.84,.065,0,.52,.053,0xe8a61d).rotation.x=h;
 label('철 클립',-2.8,.24,1.58);label('철 용수철',-.75,.24,1.58);label('나무',1.32,.24,1.58);label('고무줄',2.9,.24,1.58)
 }else{
 ring(root,2.16,.1,0,.42,.093,plain(0xca6a37,.7,.27)).rotation.x=h;
 label('철 고리',-2.24,.27,1.65);label('구리 고리',2.16,.27,1.65)
 }
 shadow(x,0,5.7,2.5);
 animate=t=>{let f=ease(t,.16,.94),rise=ease(t,1.08,1.76);
 m.position.y=2.56-(both?1.63:1.98)*(f-rise);
 ring1.position.y=(both?.07:.137)+rise*(both?1.54:1.99);if(s){s.position.y=.32+rise*1.63;ring1.rotation.x=h*(1-rise)}
 }
 }else if(id==='tie'){
 const m=rod(.32,2.65,0,3.68),tie=group(0,.15,0);
 const core=box(tie,0,0,0,5.96,.113,.12,metal()),cover=box(tie,0,0,0,6,.16,.54,yellow);
 const a=label('비닐',-2.3,.32,1.55),b=label('철사',1.82,.32,1.55);shadow(0,0,7,1.8);
 animate=t=>{let peel=ease(t,.12,.9),up=ease(t,1.68,2.44);cover.scale.x=1-.58*peel;cover.position.x=-1.74*peel;b.visible=peel>.52;m.position.y=2.65-2.13*(ease(t,1,1.55)-up);tie.position.y=.15+2.13*up}
 }else if(id==='staple'){
 let a=group(-.55,.03,0);box(a,0,.18,0,3.7,.35,1.25,plain(0x213854));box(a,.4,.43,0,2.94,.2,1,metal());
 box(a,-1.26,.84,0,.72,1.1,1.06,metal());box(a,.09,1.26,0,3.33,.31,.69,metal()).rotation.z=.14;
 box(a,0,1.62,0,3.89,.52,1.24,plain(green,.1,.22),.18).rotation.z=.14;
 shadow(-.6,0,5,2.3);
 const m=rod(2.59,2.15,0,2.22);label(preview?'손잡이':'㉠ 플라스틱',-1.87,2.6,0);label(preview?'받침':'㉡ 철',-.11,.34,1.5);
 animate=t=>{m.position.y=2.14-1.58*ease(t,.92,1.45);m.position.x=3.03-.45*ease(t,.15,.57)+.46*ease(t,.71,.98)-.455*ease(t,1.42,1.76);a.position.x=-.55+.12*ease(t,1.6,1.75)}
 }else if(id==='distance'||id==='screen'){
 const screen=id==='screen';angle=-.23;camera(.35);
 let p=group(-1.26,0,0);
 cylinder(p,0,.97,0,.57,.87,1.94,plain(0xfff4da));ring(p,0,.066,0,.87,.045,0xf9dfbc).rotation.x=h;
 rod(0,2.23,0,3.25,p,true);shadow(0,0,2.72,2.5,.015,p);
 const c=clip(0,2,0,1.12);box(root,3.27,.045,0,.32,.085,.65,yellow);
 const cord=line(root,[0,2,0],[3.29,.09,0]);let panels,names;
 if(screen){
 panels=[glass(.62),0xfab23e,metal()].map(mat=>{let o=group(.04,2.2,0);box(o,0,0,0,.091,1.94,2.23,mat);return o});
 names=['유리판','색종이','철판'].map(s=>label(s,.02,3.68,0));
 p.position.x=-1.95
 }
 animate=t=>{
 let fall=ease(t,screen?1.68:2.22,screen?1.92:2.66);
 if(screen){let at=t<.97?0:t<1.57?1:2;panels.forEach((o,i)=>{o.visible=names[i].visible=i===at;o.position.z=-2.65*(1-ease(t,[0,.97,1.57][i],[.36,1.16,1.73][i]))})}
 else p.position.x=-1.075-.69*ease(t,.96,1.51)-1.21*ease(t,2,2.38);
 const a=(screen?.58:.669)*(1-fall),x=3.29-2.89*cos(a),y=.09+.16*fall+2.89*sin(a);
 c.rotation.order='ZXY';c.rotation.z=h-a;c.rotation.y=h*fall;c.position.set(x,y,0);cord.ends([x+.46*cos(a),y-.46*sin(a),0],[3.29,.09,0])
 }

 }else if(id==='poles'||id==='definition'){
 let poles=id==='poles';const m=rod(0,2.46,0,5.65),clips=[];
 shadow(0,0,7,2.7);for(let i=-4;i<=4;i++){
 for(let k=-1;k<2;k++){
 const take=Math.abs(i)>2||(!k&&Math.abs(i)===2);
 const o=clip(i*.64,.049,k*.84,.75);o.rotation.order='YXZ';o.rotation.x=h;o.rotation.y=i*.39+k*1.35;
 clips.push({o,take,i,k})
 }}
 const tags=[-1,1].map(s=>label(poles?'극':s>0?'S극':'N극',s*2.5,3.34,0,root,.61,s>0?'#11428e':'#b02a34'));
 animate=t=>{const a=poles?ease(t,.09,.84):ease(t,-.5,.15),r=poles?ease(t,1,1.77):ease(t,.15,.84);
 m.position.y=2.46-2.065*(a-r);
 clips.forEach(({o,take,i,k})=>{if(!take)return;o.position.y=.049+r*(1.69-Math.abs(k)*.072);o.position.z=k*(.84-r*.52);o.rotation.x=h*(1-r)-k*.44*r;o.rotation.y=(i*.39+k*1.35)*(1-r);o.rotation.z=.42*r*sin(k+i)});
 tags.forEach((x,i)=>x.visible=!(preview&&!poles)&&t>(poles?1.74:.79)+i*(poles?.17:.52))
 }
 }else if(id==='shapes'){
 let a=group(0,1.17,0),b=group(0,1.6,0),c=group(0,1.28,0);
 for(let k of [-1,1]){
 let col=k===-1?red:blue;
 cylinder(a,1.16*k,0,0,.55,.55,2.32,plain(col,.34)).rotation.z=h;
 print(k<0?'N':'S',k*1.83,0,.556,a,.75);
 for(let j=-1;j<=1;j++)clip(2.64*k,j*.4,0,.6,a).rotation.z=h;
 box(b,k*1.34,.36,0,.78,2.21,.96,plain(col,.28),.12);
 let pts=Array.from({length:27},(_,i)=>[k*1.34*cos(i*pi/52),-.71-.89*sin(i*pi/52),0]);wire(b,pts,.39,plain(col,.32));
 print(k<0?'N':'S',k*1.34,1,.49,b,.73);
 let d=group(k*1.64,0,0,c);for(let q of [-1,1])disk(d,0,.14*q,0,1.04,q===1?red:blue,k>0?.48:0);
 print('N',0,.283,.67,d,.58,'#fff',true);print('S',0,-.283,-.67,d,.58,'#fff',true).rotation.x=h;
 }
 shadow(0,0,6,3);animate=t=>{a.visible=t<1;b.visible=t>=1&&t<2;c.visible=t>=2;a.rotation.y=.52*cos(pi*t);b.rotation.y=.58*cos(pi*t);c.rotation.x=.59+pi*ease(t,2.21,2.78)}
 }else if(id==='compass'){
 camera(.96,.55);angle=0;
 const dial=group(),needle=group(0,.62,0);
 cylinder(root,0,.2,0,2.24,2.18,.4,ink);cylinder(dial,0,.42,0,2.08,2.08,.08,white);
 ring(root,0,.44,0,2.13,.074,plain(0xe5b764,.72)).rotation.x=h;
 for(let i=0;i<48;i++){const a=group(0,0,0,dial);a.rotation.y=-i*pi/24;
 box(a,0,.467,-1.94,.027,.012,i%3?.115:.23,i%12?ink:red,0);
 if(!(i%12))print(['북','동','남','서'][i/12],0,.483,-1.47,a,.56,i?'#254268':'#db382e',true).rotation.z=i*pi/24}
 for(let k of [-1,1])cylinder(needle,0,0,k*.653,0,.207,1.34,plain(k<0?red:blue,.26),4).rotation.x=k*h;
 cylinder(needle,0,.04,0,.157,.17,.23,plain(0xf4b93b,.6));shadow(0,0,6,5);
 animate=t=>{dial.rotation.y=1.13*(1-ease(t,2.05,2.74));needle.rotation.y=1.85*cos(t*6.5)*(1-ease(t,.12,1.88))}
 }else if(id==='north'){
 camera(.75,.93);angle=0;
 let a=group(-1.91,.86,0),b=group(1.91,1.17,0);
 cylinder(root,-1.91,.23,0,1.74,1.59,.45,0x45bce3);ring(root,-1.91,.41,0,1.76,.085,white).rotation.x=h;
 cylinder(a,0,-.305,0,1.37,1.36,.165,0xf6db91);
 rod(0,0,0,2.55,a);rod(0,0,0,2.55,b);line(root,[1.91,1.44,0],[1.91,4,0],ink,.018);shadow(1.91,0,3.3,1.55);
 label('↑ 북쪽',0,2.62,-1.05,root,.62);
 label('물에 띄우기',-1.91,.38,2.16);label('실에 매달기',1.91,.38,2.16);
 animate=t=>{const v=1-ease(t,.96,2.14);a.rotation.y=-h+v*(1.57*cos(Math.max(t-.91,0)*6));b.rotation.y=-h-v*(1.93*cos(Math.max(t-.91,0)*7.1))}
 }else if(id==='test'){
 camera(.83,.6);angle=0;
 const one=group(-1.75,.27,0),two=group(1.75,.27,0);for(let o of [one,two]){box(o,0,0,0,3.43,.48,.63,plain(green,.17));shadow(0,0,4,1,-.254,o)}
 const left=label('(가)',0,0,0),right=label('(나)',0,0,0);
 const idea=label('(가)가 자석인 경우',0,2.76,-.49);
 animate=t=>{let v=ease(t,.07,.53),u=ease(t,1.11,1.44),w=ease(t,2.23,2.55);
 let k=v-u+w;
 two.rotation.y=k*h;one.rotation.y=u*h-w*h;
 let q=ease(t,.54,.89)-ease(t,.98,1.14)+ease(t,1.45,1.73)-ease(t,2,2.17)+ease(t,2.55,2.84);
 one.position.x=-1.75+(1-k)*.97*q-.45*ease(t,2.88,3);
 two.position.x=1.75-k*1.46*q-.45*ease(t,2.88,3)-.49*(1-k)*q;
 left.position.set(one.position.x,.72,.02);right.position.set(two.position.x,.72,.02);idea.visible=!preview&&t>=2
 }
 }else if(id==='store'){
 camera(.77,.61);angle=-.11;
 rod(0,.35,-.71,4.4);let b=rod(0,.35,.71,4.4);
 const sheets=[-1,1].map(s=>box(root,3.6*s,.35,0,.42,.57,2.25,metal(),.064));
 const tray=group(0,0,0);
 for(let s of [-1,1]){box(tray,s*2.97,.25,0,.25,.55,3.3,0xd8a663);box(tray,0,.25,s*1.6,5.98,.55,.19,0xdbab6c)}
 shadow(0,0,6.3,3.89);
 animate=t=>{const r=ease(t,.12,.89);b.position.y=.35+1.12*sin(pi*r);b.rotation.y=pi*r;
 sheets.forEach((s,i)=>s.position.x=(i?1:-1)*(3.59-1.18*ease(t,1.06,1.82)));tray.scale.y=.005+ease(t,2.07,2.74);tray.visible=t>=2}
 }else if(id==='repeat'){
 const r=rod(-1.46,1.32,0,3.68),c=clip(0,1.32,0,1.88);c.rotation.z=h;
 const a=label('손으로 당기기 →',1.82,2.6,0,root,.63);
 const b=label('다시 붙는다',1.9,2.62,0,root,.62,'#00766c');
 shadow(-.82,0,6,2.25);animate=t=>{let gap=ease(t,.25,.81)-ease(t,1.03,1.55)+ease(t,1.85,2.29)-ease(t,2.47,2.85);
 c.position.x=1.34+1.35*gap; a.visible=(t<1.02||t>1.85&&t<2.47);b.visible=!a.visible&&gap<.12}
 }else if(id==='fish'||id==='lift'){
 camera(.32,1.35);const fish=id==='fish';
 box(root,0,.82,0,7.1,1.62,3.21,glass(.24),.1);
 box(root,0,.12,0,7,.2,3.14,0xc8e3dc,.07);
 for(let i=0;i<16;i++){const x=sin(i*8.41)*3.13,z=cos(i*1.17)*1.12;if(Math.abs(x)<.93)continue;
 const pebble=mesh(root,new T.SphereGeometry(.12+.06*cos(i),12,12),plain(i%2?0xefbc79:0x7892a0),x,.26,z);pebble.scale.set(1.36,.73,1)}
 const m=group();cylinder(m,0,.117,0,.53,.53,.25,plain(red,.23));cylinder(m,0,-.13,0,.53,.53,.25,plain(blue,.23));
 ring(m,0,.37,0,.13,.034,metal());
 const cord=line(root,[0,0,0],[0,6,0],ink,.033);
 const item=group(0,.37,0);
 if(fish)ring(item,0,0,0,.46,.135,metal()).rotation.x=h;else {box(item,0,0,0,1.37,.29,.53,metal(),.04);cylinder(item,-.57,0,0,.29,.29,.3,metal(),6)}
 label('물속',-2.64,1.8,0);shadow(0,0,2,1,.24);
 animate=t=>{const down=ease(t,.13,fish?.9:1.28),up=ease(t,fish?1.35:2,fish?2.02:2.75);
 m.position.x=(fish?-2.09:0)*(1-down)+up*1.13;m.position.y=2.95-2.15*down+2.3*up;
 item.position.set(up*1.13,.37+.04*down+2.3*up,0);cord.ends([m.position.x,m.position.y+.47,0],[m.position.x,6.5,0])}
 }else if(id==='recycle'){
 const belt=box(root,0,.33,0,7.44,.52,2.25,ink,.14);
 for(let i=-5;i<=5;i++){let roll=cylinder(root,i*.67,.34,0,.24,.24,2.33,metal());roll.rotation.x=h}
 const m=rod(-1.24,2.82,0,2.76),a=group(),b=group();
 for(let o of [a,b]){cylinder(o,0,0,0,.414,.414,.97,metal());for(let k of [-1,1])ring(o,0,.455*k,0,.407,.03,white).rotation.x=h;
 cylinder(o,0,0,0,.42,.42,.56,o===a?green:0xf79e33)}
 label('철 캔',-1.26,.18,1.78);label('알루미늄 캔',1.47,.18,1.78);
 animate=t=>{const x=ease(t,.14,.84),up=ease(t,1.53,2.18);
 m.position.y=2.82-.96*ease(t,1.03,1.49)+.96*up;
 a.position.set(-2.69+1.43*x,1.08+.96*up,0);b.position.set(.04+1.43*x,1.08,0)}
 }else throw Error(id);
 origin=[angle,tilt];frame(0)
 }
 let params;
 function frame(t,p=params){prev=t;params=p;animate(t,p);root.rotation.set(tilt,["north","do:C09","do:C10"].includes(sceneName)?0:angle,0,'YXZ');renderer.render(scene,cam)}
 let drag;
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,tilt];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;angle=drag[2]+(e.clientX-drag[0])*.008;tilt=Math.min(.42,Math.max(-.22,drag[3]+(e.clientY-drag[1])*.005));frame(prev)};
 canvas.onlostpointercapture=()=>drag=null;
 return {load,frame,reset(){[angle,tilt]=origin;frame(prev)}}
}
