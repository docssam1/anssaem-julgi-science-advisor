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
 if(id.startsWith('u3-')){
 // The physical glass / water materials, seeded motion and graduated beaker below
 // adapt makeKit and water in docssam1/anssaem-science-advisor/lab3d.js.
 const q=id.slice(3), tau=pi*2, navy=0x153c5c,teal=0x067a7b,sky=0x1583cb,amber=0xffa430,
   snow=0xeefaff,marine=0x076ba4,lake=0x209acb,iceBlue=0xb5eaff,stone=0x667b8c;
 const N=(n,f)=>Array.from({length:n},(_,i)=>f(i)),min=Math.min,max=Math.max,
   clamp=v=>max(0,min(1,v)),mix=(a,b,t)=>a+(b-a)*t;
 function seed(n){const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
 const mod=(x,n)=>((x%n)+n)%n;
 const lens=(color,opacity,roughness=.1)=>new T.MeshPhysicalMaterial({color,roughness,metalness:.1,clearcoat:1,clearcoatRoughness:.09,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
 const clear=lens(0x90dcec,.16,.07),liquid=lens(0x22ade3,.69),frost=lens(0xa5e3ff,.84,.22),edge=plain(0x5cb3c9,.46,.17),silk=plain(snow,.2,.18),
  glow=c=>new T.MeshStandardMaterial({color:c,roughness:.33,emissive:c,emissiveIntensity:.36});
 const ball=(p,x,y,z,a,b,c,m)=>{const o=mesh(p,new T.SphereGeometry(1,22,15),m,x,y,z);o.scale.set(a,b,c);return o};
 const hoop=(p,x,y,z,r,t=.035,m=edge)=>{const o=ring(p,x,y,z,r,t,m);o.rotation.x=h;return o};
 const cyl=(p,x,y,z,r,l,c,n=48)=>cylinder(p,x,y,z,r,r,l,c,n);
 const tag=(p,text,x,y,z=0,color='#164562',size=.58)=>label(text,x,y,z,p,size,color);
 const ice=(p,x,y,z,s=1)=>{const a=group(x,y,z,p);
  box(a,0,0,0,s,s,s,frost,.12*s);box(a,0,0,0,s*.86,s*.86,s*.86,0xabdef3,.1*s);
  for(let k=0;k<3;k++)ball(a,(seed(k)-.5)*.62*s,(seed(k+7)-.5)*.62*s,.46*s,(.025+.021*k)*s,.04*s,.025*s,silk);
  return a};
 const drop=(p,x,y,z,s=.1)=>{const a=group(x,y,z,p);ball(a,0,0,0,s,s*1.19,s,plain(0x1795cf,.3,.1));ball(a,-.33*s,.4*s,.86*s,.21*s,.32*s,.13*s,snow);return a};
 function beaker(p,x,y,z,r=1,H=2.5,marks=true){
  const g=group(x,y,z,p);
  cyl(g,0,H/2,0,r,H,clear);hoop(g,0,H,0,r);hoop(g,0,.065,0,r,.044);
  cyl(g,0,.048,0,r,.08,lens(0x78bfd7,.42));
  if(marks)for(let i=1;i<=7;i++)line(g,[r*(i%2?.37:.21),H*i/8,r*.955],[r*.58,H*i/8,r*.85],navy,.018);
  line(g,[-.84*r,.21,.554*r],[-.84*r,H-.2,.554*r],white,.027);
  shadow(0,0,r*3.1,r*3.1,.012,g);return g
 }
 function fill(p,r,H,m=liquid,x=0,y=.1,z=0){
  const g=group(x,y,z,p);
  cyl(g,0,.5,0,r,1,m);cyl(g,0,.995,0,r,.012,m===liquid?lens(0x35c7ef,.62):m);
  g.set=v=>{g.visible=v>.002;g.scale.y=max(.002,v)};g.set(H);return g
 }
 function arrow(p,a,b,c=teal,r=.055){
  const start=new T.Vector3(...a),dir=new T.Vector3(...b).sub(start),d=dir.length();
  const g=group(...a,p);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
  cyl(g,0,(d-.22)/2,0,r,d-.22,c,16);cylinder(g,0,d-.13,0,0,r*2.9,.29,c,22);return g
 }
 function molecule(p,x,y,z,r=.18){
  const m=group(x,y,z,p);
  ball(m,0,0,0,r,r,r,0xe44334);
  for(const k of [-1,1])ball(m,k*r*.92,r*.69,0,r*.55,r*.55,r*.55,0x299ceb);
  return m
 }
 function hover(p,rows,x,y,z=0){
  const t=rows.map(s=>tag(p,s,x,y,z));return i=>t.forEach((a,k)=>a.visible=k===i)
 }
 function surface(p,x,y,z,w,d,color,th=.16){
  box(p,x,y,z,w,th,d,color,.065);shadow(x,z,w*1.22,d*1.32,.008,p)
 }
 function meltDish(g,shave){
  const r=1.34;
  const bowl=beaker(g,0,.25,0,r,1.21,false);
  cyl(g,0,.14,0,r*.7,.21,navy);
  const w=fill(bowl,r-.04,0);
  const cubes=N(shave?33:7,i=>{
   const a=i*2.4,u=i/(shave?33:7),dist=Math.sqrt(u)*.91;
   const o=shave?ball(bowl,dist*cos(a),0,dist*sin(a),.39,.31,.38,0xe8f6fa):ice(bowl,dist*cos(a),0,dist*sin(a),.759);
   o.rotation.set(.23*sin(a),i*.83,.2*cos(a));return [o,o.scale.clone(),u]
  });
  const beans=shave?N(17,i=>{const a=i*2.4,rr=.74*Math.sqrt(i/17);const b=ball(bowl,rr*cos(a),0,rr*sin(a),.147,.11,.115,plain(i%2?0x762123:0x95332b,.07,.25));b.rotation.y=a;return b}):[];
  tag(g,shave?'팥빙수':'얼음 조각',0,3.57);
  const more=tag(g,'녹은 물',2.86,.98);const less=tag(g,'얼음',-2.63,1.83);
  line(g,[1.12,.62,.72],[2.1,.9,0],teal,.027);
  return u=>{const f=ease(u,.03,.94);
   const level=.065+f*(shave?.61:.46);w.set(level);more.visible=f>.09;
   cubes.forEach(([o,s,k],i)=>{
    const factor=Math.cbrt(1-.8*f);
    o.scale.copy(s).multiplyScalar(factor);
    o.position.y=mix(shave?.64+.92*(1-k):.52+(i<3?.77:0),level+.14+.17*(1-k),f)
   });
   beans.forEach((o,i)=>o.position.y=mix(1.89-i*.018,level+.47-.013*i,f));
   less.position.y=1.96-.53*f
  }
 }
 function icicles(g,melting=false){
  const a=group(0,3.68,0,g);
  box(a,0,0,0,5.52,.33,1.74,0x955b3b,.09);box(a,0,.232,0,5.61,.22,1.82,snow,.1);
  const pieces=N(7,i=>{
   const x=(i-3)*.71,l=1.28+seed(i+92)*1.45;
   const ic=group(x,-.12,.63,a);
   cylinder(ic,0,-l*.5,0,.304,.017,l,frost,10);
   cylinder(ic,0,-l*.5,0,.222,.007,l*.98,iceBlue,8);
   ball(ic,0,-.1,0,.33,.27,.26,silk);
   const bead=drop(a,x,0,.63,.094);return [ic,bead,l]
  });
  shadow(0,.48,6,2,.01,g);
  return u=>pieces.forEach(([ic,b,l],i)=>{
   const v=melting?1-.32*ease(u):.61+.39*ease(u);
   ic.scale.y=v;const t=mod(u*1.92+seed(i+3),1);
   b.visible=melting||q==='P03';
   b.position.y=-.25-l*v-(3.22-l*v)*t*t;
   b.scale.setScalar(.64+t*.62)
  })
 }
 // Each panel has a deterministic animation so a drag, camera reset, or seek reproduces it exactly.
 function panels(order,builders){
  const parts=builders.map(setup=>{const g=group();return [g,setup(g)]});
  animate=(t,p)=>{
   const chosen=Number.isInteger(p)&&p>=0,k=min(2,Math.floor(t)),i=chosen?p:order[k];
   let u=chosen?t/3:(t-order.indexOf(i))/(order.lastIndexOf(i)-order.indexOf(i)+1);
   parts.forEach(([g,play],j)=>{g.visible=j===i;if(g.visible)play(clamp(u))})
  }
 }
 angle=0;camera(.265,1.83);
 if(q==='C01'){
  panels([0,1,2],[
   g=>{
    surface(g,0,.15,0,4.7,2.85,navy,.26);box(g,0,.305,0,4.49,.083,2.67,0x488eae);
    const cube=ice(g,0,1.4,0,2.08);tag(g,'고체 · 얼음',0,3.97);
    return u=>{cube.position.x=-.96+1.92*ease(u);cube.position.y=1.4+.64*sin(pi*u);cube.rotation.y=.13+u*.46}
   },
   g=>{
    const mug=group(-1.9,2.29,0,g),cup=beaker(mug,0,-.9,0,.83,1.82,false),rec=beaker(g,1.5,0,0,1.16,1.764);
    const dst=fill(rec,1.105,.014);
    // Clip the water to a level plane as the source cup tilts. Each ring of
    // vertices follows the free surface without shifting the glass geometry.
    const sheets=N(28,i=>{
     const x=((i+.5)/14-1)*.787,w=2*Math.sqrt(.787*.787-x*x);
     return {o:box(cup,x,.6,0,.0563,1,w,plain(0x2daddb,.17,.18),0),x,w}
    });
    const run=line(g,[0,1,0],[0,.5,0],liquid,.113);
    tag(g,'액체 · 물',1.95,3.75);
    return u=>{
     mug.rotation.z=-1.211*ease(u,0,.36)-.226*ease(u,.36,1);
     mug.position.x=-1.65+.784*ease(u,0,.35);mug.position.y=2.29+.41*ease(u,0,.35);
     const tan=Math.tan(-mug.rotation.z);
     let sum=0,total=0;
     sheets.forEach(({o,x,w})=>{
      const depth=max(0,min(1.11+x*tan,1.714-(.786-x)*tan));
      sum+=depth*w;total+=1.11*w;
      o.visible=depth>.003;o.scale.y=depth;o.position.y=.09+depth*.5
     });
     const f=1-sum/total;
     dst.set(.568*f);
     const r=mug.rotation.z,xx=mug.position.x+.767*cos(r)-.914*sin(r),yy=mug.position.y+.767*sin(r)+.914*cos(r);
     run.ends([xx,yy,0],[.791,.108+.568*f,0]);run.visible=f>.007}
   },
   g=>{
    const cup=beaker(g,0,0,0,1.18,1.68),w=fill(cup,1.13,1.12);
    tag(g,'수증기 입자 모형',0,4.05);
    const steam=N(7,i=>molecule(g,0,0,0,.146));
    return u=>{w.set(1.12-.42*u);steam.forEach((o,i)=>{const v=mod(u*.75+seed(i+18),1);o.position.set((seed(i+4)-.5)*(2+5*v),1.18+v*2.55,seed(i+33)*1.2-.6);o.rotation.z=i+u})}
   }
  ])
 }else if(q==='C02'){
  panels([0,1,2],[
   g=>{const f=icicles(g);tag(g,'고드름',0,.55,1.19);return f},
   g=>{
    const statue=group();g.add(statue);
    cyl(statue,0,.14,0,1.67,.27,navy);cyl(statue,0,.31,0,1.54,.13,edge);
    // A carved ice swan with a bent neck, separate raised wings and a small beak.
    ball(statue,0,1.08,0,1.39,.75,.88,frost);ball(statue,0,1.08,0,1.25,.64,.72,iceBlue);
    wire(statue,[[-.79,1.19,0],[-1.14,1.78,0],[-.7,2.64,0],[-1,3.21,0],[-1.56,3.22,0]],.23,iceBlue);
    ball(statue,-1.47,3.16,0,.4,.273,.262,frost);
    cylinder(statue,-2,3.09,0,.161,0,.53,edge,12).rotation.z=-h;
    for(const k of [-1,1]){
     ball(statue,-1.56,3.24,k*.229,.06,.061,.055,ink);
     for(let i=0;i<5;i++){const b=ball(statue,.43+i*.239,1.6+i*.033,k*(.604-.066*i),.302,.85+.055*i,.171,iceBlue);b.rotation.z=-.47-i*.089}
    }
    tag(g,'얼음 조각',2.25,3.42);
    return u=>statue.rotation.y=-.53+1.04*ease(u)
   },
   g=>{
    box(g,0,2.1,-.31,5.94,3.94,.19,navy,.08);
    const pt=(i,r)=>[r*2.77*cos(i*pi/5),2.1+r*1.79*sin(i*pi/5),-.151];
    for(let i=0;i<10;i++){line(g,pt(i,0),pt(i,1),snow,.014);for(let j=1;j<=4;j++)line(g,pt(i,j/4),pt(i+1,j/4),snow,.012)}
    const ds=N(17,i=>drop(g,...pt(i%10,(i%4+1)/4),.117+seed(i)*.095));tag(g,'물방울',3.11,.87,.18);
    return u=>ds.forEach((d,i)=>d.scale.setScalar(.3+.7*ease(u,seed(i)*.5,.96)))
   }
  ])
 }else if(q==='C03'){
  camera(.119,1.795);
  const grid=box(root,0,2.12,-.84,7.83,4.04,.22,navy,.1);
  const pts=N(12,i=>molecule(root,0,0,0,.202));
  const title=hover(root,['얼음','물','수증기'],0,-.005,1.094);
  animate=(t,p)=>{
   const one=Number.isInteger(p),i=one?p:min(2,Math.floor(t)),u=one?t/3:t-i;
   title(i);
   pts.forEach((o,j)=>{
    const a=j%4,b=Math.floor(j/4);
    if(i===0){const az=j*pi/3;o.position.set((j<6?-1.37:1.37)+.956*cos(az)+.026*sin(35*u+j),2.076+.956*sin(az)+.025*cos(37*u+j),.1);o.rotation.z=az}
    if(i===1){o.position.set((a-1.5)*.789+.15*sin(j*2.85+7*u),1.28+b*.739+.171*cos(j+8*u),.35*sin(j*2+u));o.rotation.z=j*1.74+u*2.36}
    if(i===2){
     const v=u*(.2+seed(j)*.15);
     o.position.set((a-1.5)*1.83+.52*sin(j+v*18),.94+b*1.13+.41*sin(seed(j+42)*tau+v*22),mod(seed(j+80)+v,1)-.35);o.rotation.z=3*j+u*5
    }
   })
  }
 }else if(q==='C04'){
  camera(.365,1.45);
  const plate=group(0,.94,0),a=group(0,0,0,plate);
  box(plate,0,0,0,6,.28,2.8,navy,.13);box(plate,0,.158,0,5.84,.08,2.64,0x7ac8d1,.035);
  const cube=ice(a,0,.942,0,1.5),pool=ball(a,0,.34,0,1.5,.19,.91,liquid);
  const title=hover(root,['물','얼음'],0,3.55);
  animate=(t,p)=>{
   const chosen=Number.isInteger(p),freeze=chosen?p===0:t<1.45,u=chosen?t/3:freeze?t/1.45:(t-1.45)/1.55;
   const s=ease(u,.08,.61),f=freeze?s:1-s;
   title(+(f>.49));plate.rotation.z=-.19*ease(u,.63,.91);
   cube.scale.setScalar(Math.cbrt(max(.0001,f)));cube.visible=f>.001;cube.position.y=.198+cube.scale.y*.75;
   pool.visible=f<.999;pool.scale.set(1.64,.38,1.29).multiplyScalar(Math.cbrt(max(.001,1-f)));pool.position.x=1.12*ease(u,.64,.98)
  }
 }else if(q==='C05'){
  camera(.437,1.52);
  panels([0,1,1],[g=>meltDish(g,false),g=>meltDish(g,true)])
 }else if(q==='C06'){
  camera(.56,1.27);
  panels([0,1,2],[
   g=>{
    surface(g,0,.13,0,5.36,3.44,navy,.23);box(g,0,.26,0,5.11,.066,3.2,white);
    const wet=ball(g,0,.39,0,2.08,.075,1.23,lens(0x82e1fc,.65));
    for(let i=0;i<6;i++){const leaf=ball(g,cos(i*pi/3)*.6,.329,sin(i*pi/3)*.6,.56,.041,.325,i%2?0xfc7854:0xff9c50);leaf.rotation.y=-i*pi/3}
    ball(g,0,.369,0,.36,.044,.36,0xe1ae00);
    const brush=group(2.85,.471,0,g);brush.rotation.x=1.412;brush.rotation.y=-.155;
    cyl(brush,0,0,0,.092,2.68,0x964d32);cyl(brush,0,-1,0,.134,.545,metal());cylinder(brush,0,-1.51,0,.14,.03,.5,0xea4f26);
    tag(g,'수채화',0,2.61);
    return u=>{wet.scale.set(2.09*(1-ease(u)),.076,1.23*(1-ease(u)));wet.visible=u<.94;brush.position.x=2.77+.25*u}
   },
   g=>{
    surface(g,0,.13,0,6.74,3.16,0xa17850,.26);
    for(let k of [-1,1])box(g,0,.41,k*1.52,6.66,.33,.13,0x825333);
    for(let i=-1;i<=1;i++)box(g,3.26*i,.41,0,.14,.33,2.98,0x825333);
    const brine=box(g,0,.393,0,6.39,.273,2.91,liquid),salt=N(68,i=>{const cube=box(g,(i%2?1:-1)*(.28+2.58*seed(i)),.353,(seed(i+66)-.5)*2.4,.34,.29,.36,snow,.04);cube.rotation.set(.44,seed(i+45),seed(i+184));return cube});
    ball(g,-2.55,2.64,0,.54,.54,.54,glow(amber));tag(g,'염전',0,2.572);
    return u=>{const f=ease(u);brine.visible=f<.991;brine.scale.y=1-f;brine.position.y=.26+.133*(1-f);
     salt.forEach((o,i)=>o.scale.setScalar(ease(u,.19+seed(i)*.54,1)))}
   },
   g=>{tag(g,'녹은 물',2.86,.58,1);return icicles(g,true)}
  ])
 }else if(q==='C07'||q==='P01'){
  const cloth=(g,frozen)=>{
   const rail=group(-.87,0,0,g);if(frozen)tag(g,'언 빨래',-.87,.383,.463);
   for(const x of [-2.22,2.22]){cyl(rail,x,1.89,0,.088,3.76,navy);box(rail,x,.14,0,.38,.2,2.23,navy)}
   line(rail,[-2.37,3.72,0],[2.37,3.72,0],metal(),.083);
   for(const x of [-1.25,1.25])box(rail,x,3.61,.147,.18,.574,.22,amber);
   const towel=box(rail,0,2.26,0,3.54,2.83,.135,plain(0x1687a0,.09,.65),.073);
   for(const y of [1,1.17,3.37])box(rail,0,y,.077,3.48,.067,.017,0xa6f1e6,0);
   const wet=N(27,i=>{const x=seed(i+4)*3.13-1.57,y=1.31+seed(i+47)*1.92;
    const o=frozen?ice(rail,x,y,.16,.24):drop(rail,x,y,.129,.065+seed(i)*.068);o.rotation.z=seed(i);return o});
   const vapor=N(7,i=>molecule(g,0,0,0,.115));
   const a=tag(g,frozen?'얼음':'물',2.53,2.33),b=tag(g,'수증기 모형',2.62,3.68);
   return u=>{
    const f=ease(u,.03,.99);towel.material.color.setHex(frozen?0x82c2cd:0x147e94).lerp(new T.Color(0xf5c9ad),f);
    wet.forEach((d,i)=>{const s=1-ease(u,.02+seed(i)*.5,frozen&&i%3===0?1.644:.95);d.visible=s>.01;d.scale.setScalar(s)});
    vapor.forEach((m,i)=>{const v=(i+1)/7;m.visible=f>.18*seed(i)+.031;m.position.set(1.24+f*(.5+seed(i+1)*2.18),.72+v*2.34+.36*sin(6*u+i),.284);m.rotation.z=i+u});
    a.visible=f<.1;b.visible=!a.visible
   }
  };
  if(q==='P01'){
   const play=cloth(root,false);
   animate=(t,p)=>play(p===0?0:ease(t/3,p===1?.04:.29,.93))
  }else panels([0,1,2],[
   g=>{
    box(g,0,2.132,0,5.41,3.71,.28,navy,.13);box(g,0,2.132,.123,5.08,3.40,.144,plain(0x8bb7c4,.53,.162));
    for(let i=0;i<2;i++)line(g,[-2.24+.39*i,2.67,.203],[-1.34+.39*i,3.58,.203],white,.033);
    const drops=N(42,i=>drop(g,(seed(i+1)-.5)*4.57,.812+seed(i+53)*2.69,.26,.066+.064*seed(i+9)));
    tag(g,'거울에 맺힌 물방울',0,.318,.74);
    return u=>drops.forEach((o,j)=>{const v=ease(u,seed(j)*.62,1);o.scale.setScalar(v);o.position.y=.812+seed(j+53)*2.69-.17*v})
   },
   g=>{
    const cup=beaker(g,0,0,0,1.361,3.1,false);
    fill(cup,1.299,1.918,lens(0xf69e4b,.77));
    for(let i=0;i<3;i++)ice(cup,.63*cos(i*tau/3),1.95,.63*sin(i*tau/3),.73).rotation.set(.21,.5*i,.12);
    line(cup,[.62,.8,.29],[1.12,3.86,.41],teal,.082);
    const drops=N(27,i=>{const r=2.5*seed(i)-1.26;return drop(g,1.407*sin(r),.536+1.522*seed(i+34),1.407*cos(r),.098)});
    tag(g,'컵 바깥쪽',2.89,1.45);line(g,[1.311,1.37,.728],[1.913,1.422,0],teal,.026);
    return u=>drops.forEach((o,j)=>o.scale.setScalar(ease(u,seed(j)*.61,.98)))
   },
   g=>cloth(g,true)
  ])
 }else if(q==='C08'){
  camera(.41,1.26);angle=.21;
  const tray=group(0,0,0);surface(tray,0,.093,0,6.55,3.24,navy,.174);
  const cells=N(8,i=>{
   const x=(i%4-1.5)*1.58,z=i<4?-.78:.78;
   const block=box(tray,x,.805,z,1.458,1.25,1.43,lens(0x189fd5,.86),.105);
   const top=ball(tray,x,1.394,z,.702,.176,.69,frost);
   return [block,top]
  });
  for(let i=0;i<5;i++)box(tray,(i-2)*1.58,.78,0,.113,1.35,3.19,0x157d87);
  for(let i=0;i<3;i++){box(tray,0,.783,(i-1)*1.56,6.38,1.34,.111,i===2?clear:0x178d96);box(tray,0,1.392,(i-1)*1.56,6.39,.15,.122,teal)}
  const label=hover(root,['물 높이 = 틀 높이','틀 위로 올라온 얼음'],0,3.08);
  animate=(t,p)=>{
   const f=p===0?0:ease(t/3,p===1?.08:.29,.904);
   label(+(f>.319));
   cells.forEach(([b,m],j)=>{
    b.material.color.setHex(0x179fda).lerp(new T.Color(iceBlue),f);
    b.scale.y=1+f*.052;b.position.y=.805+.032*f;
    m.visible=f>.03;m.scale.y=.17*f;m.position.y=1.429+.067*f
   })
  }
 }else if(q==='C09'||q==='C10'||q==='C11'){
  camera(.166,1.92);
  function balance(g,weight){
   surface(g,0,.34,0,4.65,2.54,navy,.573);
   box(g,0,.657,0,4.246,.134,2.421,metal());
   box(g,-.184,.349,1.276,2.63,.422,.032,0x092c41,.012);
   print(weight,-.166,.36,1.302,g,.578,'#bcfbe4');
   for(const x of [-1.792,1.61,1.948])cyl(g,x,.32,1.276,.116,.08,x<0?teal:amber).rotation.x=h
  }
  function bottle(g,pet){
   const h=pet?2.31:2.79,a=group(0,pet?.743:.1,0,g),r=pet?.817:1.13;
   const shell=group(0,0,0,a);
   const inner=fill(shell,r-.061,h-.145,lens(0x139eda,.86),0,.086);
   cyl(shell,0,h/2,0,r,h,clear);
   cylinder(shell,0,h+.228,0,.327,r,.468,clear);
   cylinder(shell,0,h+.175,0,.296,r-.06,.46,inner.children[0].material);
   cyl(shell,0,h+.53,0,.316,.275,clear);cyl(shell,0,h+.721,0,.36,.27,pet?marine:amber);
   for(const y of [.14,h-.064])hoop(shell,0,y,0,r,.047);
   if(pet)for(const y of [.41,.65,1.66,1.92])hoop(shell,0,y,0,r,.028);
   else{
    tag(g,'유리병 모형',2.706,3.045);
    for(const k of [-1,1])arrow(g,[k*1.211,1.644,.16],[k*2.73,1.644,.16],0xe16731)
   }
   const crack=group(0,0,r+.054,a);
   wire(crack,[[-.261,h-.04,0],[.152,h*.745,0],[-.26,h*.62,0],[.102,h*.408,0],[-.241,h*.328,0],[.126,.207,0]],.041,navy);
   wire(crack,[[.12,h*.75,0],[.5,h*.792,-.09],[.71,h*.703,-.255]],.038,navy);
   const ghost=pet?[-1,1].map(k=>line(g,[k*r,.803,r+.2],[k*r,3.02,r+.2],navy,.018)):null;
   const badge=pet?hover(g,['물','얼음'],2.23,2.258):null;
   return u=>{
    const f=ease(u,.068,.814);
    inner.children.forEach(o=>o.material.color.setHex(0x149bda).lerp(new T.Color(iceBlue),f));
    crack.visible=!pet&&f>.682;
    if(pet){
     shell.scale.x=shell.scale.z=1+f*.046;
     ghost.forEach(o=>o.visible=f>.25);badge(+(f>.49))
    }
   }
  }
  if(q==='C09'){
   balance(root,'310 g');const run=bottle(root,true);
   animate=(t,p)=>{run(p===0?0:ease(t/3,p===1?.01:.337,.939));root.rotation.y=0}
  }else if(q==='C10'){
   panels([0,0,1],[g=>bottle(g,false),g=>{
    const rock=N(2,i=>{
     const o=group(0,.059,0,g);
     const vs=[[-.01,.07],[2.31,.07],[2.44,1.13],[1.74,2.847],[1.21,3.39],[.007,3.16],[.271,2.081],[-.053,1.73],[.268,.81]];
     const s=new T.Shape(vs.map(([x,y])=>new T.Vector2(x,y)));
     const mesh0=mesh(o,new T.ExtrudeGeometry(s,{steps:1,depth:1.7,bevelEnabled:true,bevelThickness:.065,bevelSize:.064,bevelSegments:1}),plain(i?0x827968:0x6e777a,.05,.796),0,0,-.86);
     for(let j=0;j<8;j++)line(o,[.58+seed(j)*.49,.378+.327*j,.944],[1.19+.28*seed(j+1),.499+.327*j,.944],0x575b5d,.021);
     o.scale.x=i?1:-1;return o
    });
    const wedge=box(g,0,1.51,0,.52,2.96,1.42,plain(0x199edb,.24,.26),.08);
    const arrows=[-1,1].map(k=>arrow(g,[k*.65,1.82,1.061],[k*1.96,1.82,1.061],amber));
    tag(g,'바위 틈',0,3.97);
    return u=>{const f=ease(u,.1,.884);rock.forEach((s,k)=>s.position.x=(k?1:-1)*(.19+.35*f));wedge.scale.x=1+f;wedge.material.color.setHex(0x199edb).lerp(new T.Color(iceBlue),f);arrows.forEach(a=>a.visible=f>.35)}
   }])
  }else{
   const scale=group(),floating=group();
   balance(scale,'25.5 g');
   const tube=beaker(scale,0,.75,0,.657,3.194,false);cyl(tube,0,3.179,0,.708,.284,navy);
   const column=fill(tube,.62,2.291,lens(0x91daf9,.936));
   const mark=3.141;line(scale,[-1.29,mark,.74],[1.37,mark,.74],navy,.025);
   tag(scale,'처음 얼음 높이',-2.501,mark,.74);
   const temp=hover(scale,['얼음','물'],1.814,2.056);
   const pair=N(2,k=>{
    const x=k?1.937:-1.937,cup=beaker(floating,x,0,0,1.397,3.267,false);
    fill(cup,1.34,2.144);
    const cube=ice(cup,.02,1.4,0,1.75);
    return cube
   });
   line(floating,[-3.811,2.244,1.433],[3.811,2.244,1.433],navy,.024);
   tag(floating,'물에 뜬 얼음',-1.941,3.918);
   const same=tag(floating,'물 높이 같음',1.941,3.918);
   animate=(t,p)=>{
    const f=p===0?0:ease(t/3,p===1?.036:.263,.912);
    scale.visible=p!==2;floating.visible=!scale.visible;
    column.set(2.291*(1-.082*f));column.children.forEach(o=>o.material.color.setHex(0xb2e8ff).lerp(new T.Color(0x0e9cda),f));temp(+(f>.66));
    pair.forEach((cube,k)=>{const size=k?Math.cbrt(max(0,1-f)):1;cube.visible=size>.001;cube.scale.setScalar(size);cube.position.y=2.244-size*1.75*(.917-.5)});
    same.visible=f>.91
   }
  }
 }else if(q==='C12'){
  camera(.176,1.93);
  const tube=group(-.62,.137,0);
  const profile=[[.531,0],[.63,.11],[.6,1.192],[.893,1.47],[.91,1.716],[.847,1.916],[.548,2.301],[.516,3.286],[.622,3.713]];
  const spin=(p,curve,m)=>mesh(p,new T.LatheGeometry(curve.map(([x,y])=>new T.Vector2(x,y)),48),m,0,0,0);
  spin(tube,profile,clear);for(const k of [-1,1])wire(tube,profile.map(([r,y])=>[k*r,y,.17]),.016,edge);hoop(tube,0,0,0,.558,.044,teal);
  box(tube,0,3.764,0,1.349,.156,1.192,0xeba6b3,.069);
  const core=spin(tube,profile.slice(0,-2).map(([x,y])=>[x-.051,y]),plain(0x80e467,.14,.33));
  const fillTop=fill(tube,.469,1.256,plain(0xa3eb7c,.126,.28),0,2.287);
  N(4,i=>hoop(tube,0,.273+.197*i,0,.643,.019,white));
  line(tube,[-.864,3.544,.707],[1.037,3.544,.707],navy,.026);
  const bubble=tag(tube,'빈 곳',2.136,3.388,.722);
  const lead=line(tube,[.411,3.286,.56],[1.486,3.359,.72],navy,.029);
  const identify=hover(tube,['녹기 전','녹은 뒤'],-2.082,1.66);
  animate=(t,p)=>{
   const f=p===0?0:ease(t/3,p===1?.083:.254,.929);
   core.material.color.setHex(0xbceb96).lerp(new T.Color(0x36bb64),f);
   fillTop.children.forEach(o=>o.material.color.copy(core.material.color));
   fillTop.set(1.257-.459*f);bubble.visible=lead.visible=f>.72;identify(+(f>.56));
   tube.rotation.y=.095*sin(t*1.7)
  }
 }else if(q==='P02'){
  camera(.321,1.805);
  const bath=beaker(root,-.62,.03,0,1.797,2.585,false);
  fill(bath,1.701,1.398,lens(0x259fd6,.36));
  const crystal=N(31,i=>{const a=i*2.38,r=i<11?1.228:1.358,o=ice(bath,r*cos(a),.388+Math.floor(i/11)*.679,r*sin(a),.638);
   o.rotation.set(seed(i)*.54,seed(i)*1.79,seed(i)*.41);return o});
  const tube=beaker(bath,0,.316,.132,.425,3.62,false);
  cyl(tube,0,3.638,0,.489,.257,navy);
  const sample=fill(tube,.391,1.989,lens(0x0f82d5,.98));
  const salt=N(38,i=>{const a=i*2.38,r=.796+seed(i+42)*.678;
   const o=box(bath,r*cos(a),3.41+seed(i)*.753,r*sin(a),.133,.115,.123,snow,.018);o.rotation.y=i;return o
  });
  const term=hover(root,['약 0 ℃','0 ℃ 아래'],2.46,2.583);
  const phase=hover(root,['시험관 속 물','시험관 속 얼음'],2.5,1.423);
  const title=hover(root,['얼음과 물','얼음과 소금'],-2.86,3.113);
  const thermometer=group(1.48,0,0);
  cyl(thermometer,0,1.641,0,.107,2.72,clear);
  const gauge=cyl(thermometer,0,1.598,0,.066,2.559,0xd93f3d);
  ball(thermometer,0,.38,0,.166,.208,.166,0xc52d38);
  animate=(t,p)=>{
   const u=t/3,v=p===0?0:ease(u,p===1?.05:.232,.874),f=ease(v,.41,1);
   term(+(v>.37));phase(+(f>.63));title(+(v>.025));
   salt.forEach((s,j)=>{s.visible=v>.003&&v<.89;s.position.y=mix(3.732+seed(j),1.201,ease(v,0,.61+seed(j)*.23));s.scale.setScalar(1-ease(v,.57,.9))});
   crystal.forEach((s,j)=>{s.rotation.y=seed(j)*1.79+.25*sin(6*u+j);s.scale.setScalar(1-v*.22)});
   sample.set(1.989+.179*f);sample.children.forEach(o=>o.material.color.setHex(0x0f82d5).lerp(new T.Color(iceBlue),f));
   gauge.scale.y=1-.555*v;gauge.position.y=.319+1.279*gauge.scale.y
  }
 }else if(q==='P03'){
  camera(.365,1.723);
  function basin(g,spike){
   const bowl=beaker(g,0,.035,0,1.96,1.24,false);
   const water=fill(bowl,1.91,.975);
   const frozen=N(12,j=>{const m=disk(bowl,0,1.106,0,1.916-j*.149,frost,1.767-j*.149);m.scale.y=.61;return m});
   const tip=group(0,1.129,0,bowl);tip.rotation.z=-.052;
   cylinder(tip,0,.942,0,.094,.275,1.884,frost,13);
   cylinder(tip,0,.901,0,.059,.176,1.818,iceBlue,10);
   const bead=ball(bowl,0,1.178,0,.121,.154,.121,liquid);
   const push=[-1,1].map(k=>arrow(g,[k*1.248,.63,1.741],[k*.314,.63,1.983],navy,.043));
   const inside=arrow(g,[0,.196,1.982],[0,1.091,1.989],teal,.043);
   const cap=tag(g,spike?'역고드름':'아직 얼지 않은 물',spike?2.355:0,3.021);
   const pointer=spike?arrow(g,[1.143,1.483,.044],[1.143,2.774,.044]):arrow(g,[0,2.624,.047],[0,1.357,.047]);
   return u=>{
    const f=spike?.72+.28*ease(u,.025,.412):.763*ease(u,.03,.867);
    frozen.forEach((o,i)=>{const v=ease(f,i/12,(i+1)/12);o.visible=v>.003;o.scale.y=v*.59});
    const v=spike?ease(u,.2,.991):0;tip.visible=v>.01;tip.scale.y=v;bead.visible=spike;bead.position.y=1.17+v*1.898;bead.position.x=.1*v;bead.scale.y=.16-.066*v;push.forEach(o=>o.visible=spike&&u>.096);inside.visible=spike&&u>.112;
    cap.visible=pointer.visible=!spike||v>.48
   }
  }
  panels([0,1,2],[g=>{tag(g,'아래로 자람',0,.37,.64);return icicles(g)},g=>basin(g,false),g=>basin(g,true)])
 }else if(q==='P04'){
  camera(.36,1.661);
  panels([1,0,0],[
   g=>{
    const cup=beaker(g,-1.923,0,0,1.169,2.624);fill(cup,1.118,1.669);
    const ferrum=group(1.844,.23,0,g);
    surface(g,1.844,.105,0,3.133,2.613,navy,.203);
    cylinder(ferrum,0,.831,0,.947,1.334,1.662,plain(0x637886,.83,.27),4);
    for(let k of [-1,1])line(ferrum,[k*.283,1.68,-.256],[k*.283,1.68,.256],navy,.047);
    tag(g,'물 · 액체',-1.942,3.286);tag(g,'철 · 고체',1.856,3.286);
    return u=>ferrum.rotation.y=.431+u*.599
   },
   g=>{
    const pot=group(-1.85,2.506,0,g);
    cylinder(pot,0,0,0,1.04,.719,1.627,plain(0x454957,.624,.456));hoop(pot,0,.856,0,1.016,.095,metal());
    for(const k of [-1,1])hoop(pot,0,k*.594,0,k>0?.984:.777,.066,metal());
    const molten=glow(0xf96516);cyl(pot,0,.837,0,.931,.084,molten);
    const base=cylinder(g,.885,.342,0,1.561,1.382,.594,navy);
    hoop(g,.885,.649,0,1.536,.081,metal());
    const lava=ball(g,.885,.65,0,1.421,.139,1.421,molten);
    const stream=line(g,[0,2,0],[.694,.692,0],molten,.147);
    tag(g,'녹은 철',2.362,3.209,0,'#854113');
    return u=>{
     const f=ease(u,0,.51);pot.rotation.z=-.12-.863*f;
     const a=pot.rotation.z;stream.ends([-1.85+.996*cos(a)-.838*sin(a),2.506+.996*sin(a)+.838*cos(a),0],[.344,.742,0]);
     stream.visible=f>.34;lava.visible=f>.34;lava.scale.x=lava.scale.z=.08+1.288*ease(u,.21,.948)
    }
   }
  ])
 }else if(q==='F01'){
  camera(.52,1.324);angle=.248;
  surface(root,0,.14,0,6.456,3.533,navy,.265);
  const fluid=plain(0x1677d1,.18,.1);
  const links=N(5,i=>{
   const z=(i-2)*.649;
   line(root,[-3.126,.559,z],[3.126,.559,z],fluid,.216);
   for(const x of [-3.094,3.094])cyl(root,x,.559,z,.243,.138,metal()).rotation.z=h;
   if(i<4){
    const k=i%2?1:-1;
    wire(root,[[3.092*k,.559,z],[3.467*k,.559,z+.123],[3.467*k,.559,z+.525],[3.092*k,.559,z+.649]],.209,fluid)
   }
   return ball(root,0,.784,z,.213,.03,.09,snow)
  });
  const slab=box(root,0,.986,0,6.21,.374,3.33,lens(0x7d92a2,.49,.61));
  const layers=N(4,i=>box(root,0,1.257+.193*i,0,6.08,.183,3.18,lens(0x2eabe7,.87),.049));
  const cap=hover(root,['냉각 파이프','물 → 얼음'],0,3.063);
  const hint=tag(root,'부동액',-2.539,.689,2.347);
  animate=(t,p)=>{
   const f=p===0?0:ease(t/3,p===1?.03:.224,.958);cap(+(f>.002));
   slab.material.opacity=.236+.69*ease(f,0,.28);links.forEach((o,i)=>o.position.x=(i%2?1:-1)*(mod(5*t,5.791)-2.891));
   layers.forEach((o,i)=>{const s=clamp(f*4-i);o.visible=s>.02;o.scale.y=min(1,2*s);o.material.color.setHex(0x1b8bd4).lerp(new T.Color(iceBlue),s)});
   hint.visible=f<.018
  }
 }else if(q==='F02'){
  camera(.563,1.161);angle=.121;
  surface(root,0,.245,0,7.658,3.985,0x62a2bd,.398);
  const slices=N(21,i=>{
   const x=(i-10)*.357;
   const ice=box(root,x,.494,0,.364,.178,3.769,plain(0xb2e1f0,.12,.162),.006);
   const chips=N(3,j=>{const a=box(root,x,.674+seed(i+j)*.119,seed(42+i*3+j)*3.189-1.618,.211,.176,.178,snow,.024);a.rotation.set(seed(i)*1.22,j*.354,.6);return a});
   const cuts=N(2,j=>{const m=box(root,x,.585,.56*sin(i/4+j)+j*.61-.657,.395,.019,.07,marine,.008);m.rotation.y=-.357*cos(i/4+j);return m});
   return {ice,chips,cuts,x}
  });
  const car=group(-2,.526,0);
  box(car,0,.47,0,2.321,.744,1.398,navy,.134);box(car,-.384,1.124,0,1.641,.945,1.524,white,.126);
  box(car,-.384,1.076,0,1.652,.236,1.531,0xed7045,.046);
  box(car,.705,.887,0,.886,.476,1.29,teal);
  box(car,.529,1.394,0,.445,.603,.761,navy,.062);
  box(car,.72,1.93,0,1.042,.1,1.461,teal);
  for(let k of [-1,1]){
   line(car,[1.104,.931,k*.62],[1.104,1.91,k*.62],navy,.042);
   for(const x of [-.79,.844]){
    cyl(car,x,.327,k*.703,.323,.222,ink).rotation.x=h;
    cyl(car,x,.327,k*.832,.166,.051,metal()).rotation.x=h
   }
  }
  box(car,-1.25,.194,0,.349,.187,3.28,metal());
  const spray=N(12,i=>drop(car,-1.39,.118,(i-5.5)*.27,.067));
  const explain=hover(root,['얼음 조각 제거','물 뿌려 다시 얼리기'],0,3.291);
  animate=(t,p)=>{
   const u=t/3,wet=p===1||(p==null&&u>.528),v=p!=null?u:mod(u,.528)/.528;
   explain(+wet);car.position.x=-2.71+5.699*ease(v,.021,.946);car.position.z=-.377;
   spray.forEach((d,i)=>{d.visible=wet;d.position.y=.117+.077*cos(16*v+i)});
   slices.forEach(({ice,chips,cuts,x})=>{
    const done=ease(car.position.x-x,-1.2,.15);
    chips.forEach(b=>b.visible=!wet&&done<.4);cuts.forEach(b=>b.visible=!wet||done<.35);
    ice.position.y=.492+.057*(wet?done:0);ice.material.color.setHex(0xb2e1f0).lerp(new T.Color(0xd3f7ff),wet?done:0)
   })
  }
 }else if(q==='F03'){
  camera(.261,1.76);
  // Cutaway of a snow-block dome and enlarged contact between two blocks.
  const house=group(-1.736,.021,0);
  cyl(house,0,.092,0,2.105,.172,0x64a9d1);
  for(let j=0;j<6;j++){
   const a=j*.245,r=1.723*cos(a),n=max(4,Math.round(14*cos(a)));
   for(let i=0;i<n;i++){
    const theta=(i+.5*(j%2))*tau/n;
    if(j<3&&cos(theta)>.81)continue;
    const brick=box(house,r*sin(theta),.401+.447*j,r*cos(theta),tau*r/n-.048,.423,.491,plain((i+j)%2?0xdcf0f9:0xf6fcff,.06,.439),.049);
    brick.rotation.y=theta
   }
  }
  cyl(house,0,2.927,0,.582,.162,snow);
  for(const k of [-1,1])for(let j=0;j<3;j++)box(house,k*.845,.397+j*.446,1.769,.456,.421,1.124,snow,.034);
  box(house,0,1.63,1.751,2.088,.301,1.141,snow,.056);
  const warm=box(house,0,.803,1.412,1.19,1.228,.174,glow(0xf59c24));
  const draft=arrow(house,[0,.459,3.134],[0,.92,1.538],sky,.069);
  const sample=group(2.281,.676,0);
  box(sample,0,1.014,0,2.8,2.552,.362,navy,.146);
  for(const k of [-1,1])box(sample,k*.615,1.025,.342,1.016,1.991,.486,snow,.086);
  const seam=box(sample,0,1.033,.423,.255,2.013,.462,plain(0x1b92da,.127,.153),.052);
  const drips=N(6,i=>drop(sample,.244*(i%2?1:-1),0,.664,.087));
  const note=hover(sample,['틈으로 흐르는 물','틈에서 언 얼음'],0,2.875);
  animate=(t,p)=>{
   const v=t/3,freeze=p===1||(p==null&&v>.653),f=freeze?ease(v,p===1?.083:.654,.894):0;
   note(+freeze);draft.visible=freeze;warm.visible=!freeze;
   drips.forEach((d,j)=>{d.position.y=2.017-1.814*mod(1.43*v+j/6,1);d.position.x=.27*sin(d.position.y*1.19)*(j%2?1:-1);d.visible=!freeze});
   const w=freeze?1:ease(v,0,p===0?.883:.489);
   seam.scale.y=max(.001,w);seam.position.y=.033+w;seam.material.color.setHex(0x1b92da).lerp(new T.Color(iceBlue),f)
  }
 }else throw Error(id);
} else

if(id.startsWith('u4-')){
 // The physical glass / water materials, seeded motion and graduated beaker below
 // adapt makeKit and water in docssam1/anssaem-science-advisor/lab3d.js.
 const q=id.slice(3), tau=pi*2, navy=0x153c5c,teal=0x067a7b,sky=0x1583cb,amber=0xffa430,
   snow=0xeefaff,marine=0x076ba4,lake=0x209acb,iceBlue=0xb5eaff,stone=0x667b8c;
 const N=(n,f)=>Array.from({length:n},(_,i)=>f(i)),min=Math.min,max=Math.max,
   clamp=v=>max(0,min(1,v)),mix=(a,b,t)=>a+(b-a)*t;
 function seed(n){const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
 const mod=(x,n)=>((x%n)+n)%n;
 const lens=(color,opacity,roughness=.1)=>new T.MeshPhysicalMaterial({color,roughness,metalness:.1,clearcoat:1,clearcoatRoughness:.09,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
 const clear=lens(0x90dcec,.16,.07),liquid=lens(0x22ade3,.69),frost=lens(0xa5e3ff,.84,.22),edge=plain(0x5cb3c9,.46,.17),silk=plain(snow,.2,.18),
  glow=c=>new T.MeshStandardMaterial({color:c,roughness:.33,emissive:c,emissiveIntensity:.36});
 const ball=(p,x,y,z,a,b,c,m)=>{const o=mesh(p,new T.SphereGeometry(1,22,15),m,x,y,z);o.scale.set(a,b,c);return o};
 const hoop=(p,x,y,z,r,t=.035,m=edge)=>{const o=ring(p,x,y,z,r,t,m);o.rotation.x=h;return o};
 const cyl=(p,x,y,z,r,l,c,n=48)=>cylinder(p,x,y,z,r,r,l,c,n);
 const tag=(p,text,x,y,z=0,color='#164562',size=.58)=>label(text,x,y,z,p,size,color);
 const ice=(p,x,y,z,s=1)=>{const a=group(x,y,z,p);
  box(a,0,0,0,s,s,s,frost,.12*s);box(a,0,0,0,s*.86,s*.86,s*.86,0xabdef3,.1*s);
  for(let k=0;k<3;k++)ball(a,(seed(k)-.5)*.62*s,(seed(k+7)-.5)*.62*s,.46*s,(.025+.021*k)*s,.04*s,.025*s,silk);
  return a};
 const drop=(p,x,y,z,s=.1)=>{const a=group(x,y,z,p);ball(a,0,0,0,s,s*1.19,s,plain(0x1795cf,.3,.1));ball(a,-.33*s,.4*s,.86*s,.21*s,.32*s,.13*s,snow);return a};
 function beaker(p,x,y,z,r=1,H=2.5,marks=true){
  const g=group(x,y,z,p);
  cyl(g,0,H/2,0,r,H,clear);hoop(g,0,H,0,r);hoop(g,0,.065,0,r,.044);
  cyl(g,0,.048,0,r,.08,lens(0x78bfd7,.42));
  if(marks)for(let i=1;i<=7;i++)line(g,[r*(i%2?.37:.21),H*i/8,r*.955],[r*.58,H*i/8,r*.85],navy,.018);
  line(g,[-.84*r,.21,.554*r],[-.84*r,H-.2,.554*r],white,.027);
  shadow(0,0,r*3.1,r*3.1,.012,g);return g
 }
 function fill(p,r,H,m=liquid,x=0,y=.1,z=0){
  const g=group(x,y,z,p);
  cyl(g,0,.5,0,r,1,m);cyl(g,0,.995,0,r,.012,m===liquid?lens(0x35c7ef,.62):m);
  g.set=v=>{g.visible=v>.002;g.scale.y=max(.002,v)};g.set(H);return g
 }
 function arrow(p,a,b,c=teal,r=.055){
  const start=new T.Vector3(...a),dir=new T.Vector3(...b).sub(start),d=dir.length();
  const g=group(...a,p);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
  cyl(g,0,(d-.22)/2,0,r,d-.22,c,16);cylinder(g,0,d-.13,0,0,r*2.9,.29,c,22);return g
 }
 function molecule(p,x,y,z,r=.18){
  const m=group(x,y,z,p);
  ball(m,0,0,0,r,r,r,0xe44334);
  for(const k of [-1,1])ball(m,k*r*.92,r*.69,0,r*.55,r*.55,r*.55,0x299ceb);
  return m
 }
 function hover(p,rows,x,y,z=0){
  const t=rows.map(s=>tag(p,s,x,y,z));return i=>t.forEach((a,k)=>a.visible=k===i)
 }
 function surface(p,x,y,z,w,d,color,th=.16){
  box(p,x,y,z,w,th,d,color,.065);shadow(x,z,w*1.22,d*1.32,.008,p)
 }
 // Each panel has a deterministic animation so a drag, camera reset, or seek reproduces it exactly.
 function panels(order,builders){
  const parts=builders.map(setup=>{const g=group();return [g,setup(g)]});
  animate=(t,p)=>{
   const chosen=Number.isInteger(p)&&p>=0,k=min(2,Math.floor(t)),i=chosen?p:order[k];
   let u=chosen?t/3:(t-order.indexOf(i))/(order.lastIndexOf(i)-order.indexOf(i)+1);
   parts.forEach(([g,play],j)=>{g.visible=j===i;if(g.visible)play(clamp(u))})
  }
 }
 angle=0;camera(.265,1.83);

 // Adapted to the shared orthographic stage from lete-on/science-lab/scenes/mini-humidifier.js
 // blob 807da9226d1c50e7c0bef3025ff63bc8d537ebc9. The beaker has a second wall and a raised spout.
 const stainless=plain(0xcbd6dd,.85,.17),orange=0xee6b20,navyTag='#164562',seaTag='#006c6c';
 const leftMark=(g,y,r)=>line(g,[-r*1.46,y,.07],[-.26*r,y,.98*r],navy,.029);
 function labGlass(g,r,H,marks=true){
  const a=group(0,0,0,g),pts=[[0,.01],[r-.08,.01],[r-.015,.025],[r,.08],[r,H],[r-.04,H],[r-.04,.1],[r-.09,.05],[0,.05]];
  mesh(a,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),64),lens(0xb4eaf9,.17),0,0,0);
  const rim=N(96,i=>{const u=tau*i/96,d=Math.atan2(sin(u+1.25),cos(u+1.25)),bump=.17*Math.exp(-((d/.23)**2));return new T.Vector3(sin(u)*(r+bump),H+bump*.31,cos(u)*(r+bump))});
  mesh(a,new T.TubeGeometry(new T.CatmullRomCurve3(rim,true),170,.032,9,true),edge,0,0,0);
  hoop(a,0,.055,0,r,.048);shadow(0,0,r*3.35,r*3.35,.007,a);
  line(a,[-.79*r,.2,.625*r],[-.79*r,H-.2,.625*r],white,.029);
  if(marks)N(8,i=>line(a,[(i%2?.22:.39)*r,H*(i+1)/10,r*.99],[.6*r,H*(i+1)/10,r*.824],navy,.018));return a
 }
 const sun=(g,x,y,z,r=.42)=>{const c=group(x,y,z,g);ball(c,0,0,0,r,r,r,glow(amber)); N(10,i=>{const v=tau*i/10;line(c,[r*1.3*cos(v),r*1.3*sin(v),0],[r*1.72*cos(v),r*1.72*sin(v),0],amber,.044)});return c};
 function up(g,r,n=3){
  const arr=N(n,i=>arrow(g,[(i-(n-1)/2)*r,0,0],[(i-(n-1)/2)*r,.78,0],orange,.044));
  return (u,y,show=true)=>arr.forEach((a,i)=>{a.position.y=y+.15+.12*sin(u*9+2*i);a.visible=show})
 }
 function hotPlate(g){
  box(g,0,.24,0,3.76,.41,3.32,silk,.125);cyl(g,0,.48,0,1.59,.13,navy);
  N(4,i=>hoop(g,0,.55,0,.42+.29*i,.041,glow(orange)));
  const knob=cyl(g,.98,.25,1.68,.18,.15,navy);knob.rotation.x=h;ball(g,-.96,.25,1.66,.095,.095,.045,glow(orange));return group(0,.563,0,g)
 }
 function fizz(g,r,n=39){
  const bubbles=N(n,i=>{const a=2.4*i,k=Math.sqrt(seed(i+49))*(r-.158);
   const bubble=group(k*cos(a),0,k*sin(a),g);
   ball(bubble,0,0,0,1,1,1,lens(0xcdffff,.82));
   ball(bubble,-.29,.42,.83,.27,.31,.15,white);
   return bubble
  });
  return(u,y,b=1)=>bubbles.forEach((a,i)=>{let f=mod(2.92*u+seed(i*2+7),1);
   a.visible=b>.05&&(b>.5||i%3===1);
   a.scale.setScalar((.048+.111*f)*b);a.position.y=b>.5?.16+(y-.12)*f:.18+.14*seed(i)
  })
 }

 function pot(g,kind){
  const a=group(0,.16,0,g),radius=1.56;
  shadow(0,0,5,4,.014,g);
  cyl(a,0,.08,0,radius,.19,stainless);hoop(a,0,1.58,0,radius,.087,stainless);
  const wall=mesh(a,new T.CylinderGeometry(radius,radius,1.39,64,1,true,h,pi),stainless,0,.86,0);
  wall.material.side=T.DoubleSide;
  for(let side of [-1,1]){
   wire(a,[[side*1.48,1.23,.33],[side*2.21,1.21,.38],[side*2.21,1.21,-.38],[side*1.48,1.23,-.33]],.074,metal());
   box(a,side*2.18,1.21,0,.33,.28,.96,navy,.112)
  }
  fill(a,1.52,1.126,lens(0x2ab7dd,kind===2?.405:.183),0,.17);
  const steam=fizz(a,1.49,kind===2?34:21);
  if(kind===0)for(let i=0;i<3;i++){
   const egg=ball(a,(i-1)*.85,.735,i===1?.436:0,.417,.602,.417,plain(0xd7601c,.01,.55));egg.rotation.z=.53*(i-1)
  }
  if(kind===1){
   const milk=group(-.06,.809,.197,a); milk.rotation.z=1.49;
   cyl(milk,0,-.217,0,.466,1.54,plain(0xc0f1ff,.301,.126));hoop(milk,0,-.99,0,.441,.064,white);
   cylinder(milk,0,.732,0,.331,.466,.383,clear);hoop(milk,0,.936,0,.352,.086,orange);hoop(milk,0,.798,0,.381,.089,orange);
   for(let i=0;i<5;i++)line(milk,[-.1,-.78+.24*i,.46],[.15,-.78+.24*i,.46],navy,.027)
  }
  const cover=group(0,1.6,0,a); cover.visible=kind===2;
  cyl(cover,0,0,0,radius,.14,stainless);hoop(cover,0,0,0,radius,.086,stainless);
  cyl(cover,0,.16,0,.188,.23,navy);cyl(cover,0,.295,0,.337,.145,navy);
  const beads=kind===2?N(32,i=>drop(cover,1.305*Math.sqrt(i/32)*cos(i*2.4),-.13,1.305*Math.sqrt(i/32)*sin(i*2.4),.058+.067*seed(i))):[];
  tag(g,['달걀 삶기','젖병 소독','뚜껑 안쪽의 물방울'][kind],0,kind===2?4.169:4.035);
  if(kind<2)tag(g,'단면 모형',0,.08,1.46,seaTag,.48);
  return u=>{
   steam(u,1.32);
   if(kind===2){const w=ease(u,.14,.85);cover.position.set(.37*w,1.6+.983*w,-.164*w);cover.rotation.x=-.858*w;beads.forEach((o,i)=>o.scale.setScalar(.18+.82*ease(u,0,.72*seed(i+16)+.15)))}
  }
 }
 function umbrella(g){
  const pole=group(0,0,0,g);shadow(0,0,6.1,3.2,.015,g);
  cyl(pole,0,1.974,0,.055,3.18,stainless);ball(pole,0,3.557,0,.128,.157,.128,navy);
  wire(pole,[[0,.758,0],[0,.315,0],[.17,.174,0],[.48,.215,0],[.59,.461,0]],.104,navy);
  for(let i=0;i<10;i++){
   const u=i*tau/10;
   const m=plain(i%2?0x9940a0:0xd15090,.26,.355,{side:T.DoubleSide});
   const o=mesh(pole,new T.SphereGeometry(2.53,9,14,u,tau/10,0,1.435),m,0,1.955,0);
   o.scale.y=.605;
   wire(pole,N(10,j=>{const t=1.435*j/9;return [-2.536*sin(t)*cos(u),1.955+1.535*cos(t),2.536*sin(u)*sin(t)]}),.02,navy)
  }
  const d=N(32,i=>{const y=.385+seed(i)*.973,v=tau*seed(i+147);return drop(pole,-2.552*sin(y)*cos(v),1.98+1.556*cos(y),2.552*sin(v)*sin(y),.084+seed(i+3)*.061)});

  tag(g,q==='C04'?'증발 · 우산':'우산 말리기',0,4.205);
  return u=>{const t=ease(u);pole.rotation.y=.28+t*.458;pole.rotation.z=q==='C09'?-.263:0;d.forEach((o,i)=>o.scale.setScalar(1-ease(u,seed(i)*.41,.63+.37*seed(i+7))))}
 }
 function chilled(g,scale){
  const a=group(0,scale?.799:0,0,g);const H=scale?2.12:2.76;
  const cup=beaker(a,0,.115,0,1.185,H,false);
  cyl(a,0,.051,0,1.578,.096,clear);hoop(a,0,.136,0,1.565,.042,edge);
  const water=fill(cup,1.13,H*.634,scale?lens(0x6ab62b,.65):liquid);
  N(6,i=>{const o=ice(cup,.713*cos(i*pi/3),H*.628,.713*sin(i*pi/3),.527);o.rotation.set(.052,i*.48,.071)});
  if(scale)box(cup,0,H+.09,0,2.72,.117,2.672,lens(0x669cbe,.57),.038);
  const dew=N(56,i=>{const theta=i*2.399;const d=drop(cup,1.202*sin(theta),(.108+.82*seed(i+7))*H,1.202*cos(theta),.048+.044*seed(i+40));d.children[0].material=lens(0xdaf5fc,.832);return [d,d.position.y]});
  const marks=scale?hover(root,['225.3 g','226.6 g'],0,.323,1.863):null;
  const title=hover(g,scale?['처음','10분 뒤']:['얼음물','컵 바깥 물방울'],0,3.954);
  if(scale){
   surface(root,0,.337,0,4.28,3.57,ink,.634);surface(root,0,.715,0,4.022,3.44,stainless);
   for(const i of [-1,1])ball(root,i*1.57,.36,1.795,.124,.124,.065,i===1?amber:0x57cebd)
  }
  return (t,p)=>{
   const u=scale?p===0?0:p===1?t/3:ease(t,.81,2.7):t;
   dew.forEach(([d,y],i)=>{let e=ease(u,.29*seed(i),.5+.4*seed(i+21));d.visible=e>.015;d.scale.setScalar(e);d.position.y=y*(1-(i%8===2?.39:0)*e)});
   if(marks)marks(u>.73?1:u>.01?-1:0);title(scale?(u>.73?1:u>.01?-1:0):+(u>.54))
  }
 }
 if(q==='C01'){
  const glass=labGlass(root,1.363,2.89),water=fill(glass,1.301,1.75),rays=sun(root,-2.67,3.44,0),flow=up(glass,.616);
  const level=line(root,[-1.77,1.85,.93],[-.56,1.85,1.33],navy,.034);
  tag(root,'처음 표시',-2.65,1.85,.97);
  const top=hover(root,['물 높이 측정','하루 뒤','바람이 부는 곳'],.65,3.99);
  const wind=N(3,i=>arrow(root,[2.84,1.87+i*.45,.15],[1.68,1.87+i*.45,.15],teal,.039));
  animate=(t,p)=>{
   const i=p??(t<1?0:1),u=p==null?clamp((t-1)/2):t/3,v=i===0?0:ease(u),y=1.75-v*(i===1?.41:.75);
   water.set(y);top(i);rays.rotation.z=t*.4;level.scale.x=level.scale.z=.84+.16*ease(t,0,.63);
   wind.forEach((a,j)=>{a.visible=i===2;a.position.x=3+.2*cos(t*5+j)});
   flow(u,y+.165,i!==0)
  }
 }else if(q==='C02'){
  const hot=hotPlate(root),glass=labGlass(hot,1.29,2.54),water=fill(glass,1.22,1.72),bub=fizz(glass,1.2);
  line(glass,[-1.55,1.82,.91],[-.48,1.82,1.24],navy,.035);
  const mist=N(11,i=>ball(glass,0,0,0,.22,.3,.19,lens(0xf8ffff,.31)));
  const note=hover(root,['작은 기포','기포가 올라옴','물 높이 감소'],0,4.18);
  const wisps=tag(root,'김 · 물방울',2.78,3.19,0),point=line(root,[1.91,3.08,0],[.92,3.18,0],teal,.026);
  animate=(t,p)=>{
   const k=p??min(2,Math.floor(t)),u=p==null?t-k:t/3;
   const y=k===0?1.72:k===1?1.72-.25*u:1.47-ease(u)*.41;
   water.set(y);note(k);bub(u,y,k===0?.24+.26*u:k===1?1:1-ease(u,0,.37));
   wisps.visible=point.visible=k===1;
   mist.forEach((m,i)=>{let a=mod(i*.217+u*1.81,1);m.visible=k===1;m.position.set(.75*sin(i*2.19+a*.8),y+.438+a*.904,.32*cos(i));m.material.opacity=.23+.2*sin(pi*a)})
  }

 }else if(q==='C03'){
  camera(.268,1.814);
  panels([0,1,2],[g=>pot(g,0),g=>pot(g,1),g=>{
   line(g,[-3.365,3.51,0],[3.365,3.51,0],0x975436,.082);
   const crop=N(5,i=>{
    const a=group((i-2)*1.24,1.54+.414*(i%2),0,g); line(a,[0,.47,0],[0,2.05-(i%2)*.414,0],0x764824,.032);
    const fruit=group(0,.398,0,a);ball(fruit,0,-.562,0,.568,.561,.571,plain(0xff8524,.035,.549));
    N(4,k=>{const leaf=ball(fruit,.155*cos(k*h),-.038,.155*sin(k*h),.22,.054,.132,0x688018);leaf.rotation.y=-k*h});
    return fruit
   });
   tag(g,'감 말리기',0,.345,.4);
   return u=>crop.forEach((o,i)=>{const w=ease(u);o.scale.set(.998-.38*w,1-.142*w,1-.383*w);o.children[0].material.color.setHex(0xf58522).lerp(new T.Color(0x9b4a1b),w);o.rotation.y=w*.35*seed(i)})
  }])
 }else if(q==='C04'){
  panels([0,1,1],[umbrella,g=>{
   const tube=group(0,.21,0,g);
   for(const x of [-.89,.89])line(tube,[x,.08,0],[x,3.211,0],edge,.044);
   box(tube,0,1.61,0,1.78,3.22,.918,lens(0xe3fbff,.28),.133);
   for(let y of [0,3.22])box(tube,0,y,0,1.843,.103,.923,orange);
   const bar=box(tube,0,1.588,0,1.68,3.025,.794,plain(0xffb034,.05,.26),.12);
   line(g,[.84,3.307,.425],[2.284,3.307,.425],teal,.027);
   tag(g,'윗부분',2.891,3.307,.425);
   const note=hover(g,['얼린 간식','녹은 뒤'],0,4.117);
   return u=>{const t=ease(u);bar.scale.y=1-.09*t;bar.position.y=1.588-.136*t;bar.material.color.setHex(0xffb034).lerp(new T.Color(0xfa7b24),t);note(+(u>.49))}
  }])
 }else if(q==='C05'){
  // Surface arrows vs rising bubbles follow the two panels of GFIELD art.boil
  // (science-lab/data/book/s41-u02.book.js, lines 105–116).
  const sample=(g,boil)=>{
   const vessel=labGlass(g,1.664,2.571,false);fill(vessel,1.6,1.68,lens(0x3dc1e2,.475));
   N(20,i=>{const x=(i%5-2)*.497+seed(i+6)*.273-.13,y=.313+Math.floor(i/5)*.385+seed(i)*.215;ball(vessel,x,y,.535,.105,.105,.105,marine)});
   const gas=N(boil?10:5,i=>ball(g,.56*(i%5-2),0,.6,.105,.113,.113,marine));
   const bubbles=fizz(vessel,1.42,32);const rise=up(g,.963,3);
   tag(g,boil?'끓음 · 입자 모형':'증발 · 입자 모형',0,4.002);
   return u=>{bubbles(u*.817,1.725,boil?1:0);rise(u,1.835);
    gas.forEach((o,i)=>{const a=mod(u*.85+.133*i,1);o.position.y=1.805+1.78*a;o.position.x=.56*(i%5-2)+a*.369*sin(i+2*u)})
   }
  };
  panels([0,1,1],[g=>sample(g,false),g=>sample(g,true)])
 }else if(q==='C06'){
  camera(.235,1.83);animate=chilled(root,true);
 }else if(q==='C07'){
  // Reuse the stand geometry, cooling surface, drop spiral and two ice conditions
  // from mini-humidifier.js. Arrows show invisible vapour, never visible steam.
  camera(.135,1.89);
  const g=group(-.517,0,0),dish=labGlass(g,1.028,2.16);fill(dish,.98,.96);
  const X=2.32,Y=2.983;
  box(g,X+.12,.122,0,1.493,.233,1.52,navy,.111);
  cyl(g,X,1.661,0,.067,3.162,stainless);cyl(g,X,.263,0,.121,.164,stainless);
  box(g,X,Y,0,.32,.33,.368,stainless);line(g,[1.211,Y,0],[X+.416,Y,0],stainless,.068);
  box(g,1.346,Y,0,.183,.197,.243,stainless);ball(g,X+.442,Y,0,.077,.167,.167,ink);
  cyl(g,0,Y,0,1.36,.092,stainless);hoop(g,0,Y,0,1.36,.052,metal());
  const frostTop=group(0,Y+.25,0,g);
  [[-.35,.1,.3],[.05,-.3,.9],[.3,.25,-.4],[-.1,.42,.2],[-.45,-.25,1.3]].forEach(([x,z,t])=>{ice(frostTop,x*1.57,0,z*1.57,.388).rotation.y=t});
  const droplets=N(30,i=>{const a=i*2.399,r=.17+Math.sqrt(i/30)*1.051;return drop(g,cos(a)*r,Y-(i%3?.085:.127),sin(a)*r,i%3?.058:.108)});
  const flow=up(g,.531),note=hover(g,['수증기의 이동','차가운 금속판'],0,4.099);
  animate=(t,p)=>{
   const u=p===0?0:p===1?t/3:ease(t,.945,2.8);
   note(+(u>.09));flow(t/3,1.184);frostTop.visible=u>.04;frostTop.position.y=Y+.248+.39*(1-ease(u,.025,.3));
   droplets.forEach((d,i)=>{const n=ease(u,.14+.245*seed(i),.61+.34*seed(i+3));d.visible=n>.02;d.scale.setScalar(n)})
  }
 }else if(q==='C08'){
  camera(.224,1.865);
  panels([0,0,1],[g=>pot(g,2),g=>chilled(g,false)])

 }else if(q==='C09'){
  panels([0,1,2],[umbrella,g=>{
   const leaves=group(.263,.3,0,g);leaves.scale.y=.858;leaves.rotation.z=.194;
   const wet=[];
   for(let k=-1;k<=1;k++){
    const a=group(k*1.4,0,0,leaves);
    const leaf=ball(a,.1,1.66,0,.693,1.857,.205,plain(k?0x529747:0x77b42f,.12,.323));
    line(a,[.1,-.13,.154],[.1,3.451,.148],0xbfd261,.034);
    N(6,i=>{
     const x=(seed(i+4*k)-.5)*.823,y=.592+.425*i;
     const d=drop(a,.1+x,y,.195,.077+.111*seed(i+k*17));wet.push(d)
    })
   }
   tag(g,'풀잎에 맺힌 이슬',0,4.132);
   return u=>wet.forEach((d,i)=>{const s=ease(u,.317*seed(i),.613+.37*seed(i));d.visible=s>.001;d.scale.setScalar(s)})
  },g=>{
   const frame=group(0,1.56,0,g);frame.rotation.x=-.11;
   const beads=[];
   for(const x of [-1.3,1.3]){
    const lensGroup=group(x,0,0,frame);
    const rim=ring(lensGroup,0,0,0,1.1,.078,plain(0x263850,.68,.19));rim.scale.y=.895;
    const glass=ball(lensGroup,0,0,0,1.105,.978,.138,lens(0x28a0cb,.49));
    wire(frame,[[1.816*x,.145,0],[1.855*x,.104,-.37],[1.783*x,-.08,-1.885],[1.67*x,-.34,-2.183]],.074,ink);
    N(50,i=>{const r=.97*Math.sqrt(i/49);beads.push(ball(lensGroup,r*cos(2.4*i),r*.887*sin(2.4*i),.143,.063,.064,.047,lens(0xffffff,.397)))})
   }
   wire(frame,[[-.23,.19,0],[0,.28,0],[.23,.19,0]],.065,ink);
   shadow(0,0,6.22,3.433,.01,g);tag(g,'안경에 맺힌 물방울',0,3.494);
   return u=>beads.forEach((b,i)=>{const s=ease(u,.208*seed(i),.589+.381*seed(i));b.scale.set(.126*s,.115*s,.044*s)})
  }])
 }else if(q==='C10'){
  function turbine(g,wind){
   const wheel=group(-.664,wind?2.667:1.598,0,g);
   const hub=cyl(wheel,0,0,.091,.314,.558,navy);hub.rotation.x=h;
   ball(wheel,0,0,.331,.227,.227,.204,amber);
   const post=cylinder(g,-.664,wind?1.35:.825,-.354,.103,.227,wind?2.7:1.65,stainless);
   cyl(g,-.664,.119,-.355,.653,.213,ink);
   const flow=[];
   if(wind){
    N(3,i=>{const a=group(0,0,0,wheel);a.rotation.z=tau*i/3;
     const blade=ball(a,.075,.847,0,.182,.837,.107,plain(0xd2e0e7,.361,.17));blade.rotation.z=.114;
     box(a,-.006,1.404,0,.229,.104,.166,orange)
    });
    N(3,i=>flow.push(arrow(g,[-3.538,1.777+i*.524,0],[-2.581,1.777+i*.524,0],teal,.048)))
   }else{
    for(const k of [-1,1])ring(wheel,0,0,k*.264,1.224,.081,metal());
    N(12,i=>{const paddle=group(0,0,0,wheel);paddle.rotation.z=tau*i/12;
     box(paddle,0,1.203,0,.102,.473,.628,orange);line(paddle,[0,.21,0],[0,1.263,0],stainless,.061)
    });
    box(g,-3.059,1.655,-.177,1.366,3.295,1.493,plain(0x829ca7,.301,.593));
    box(g,-3.058,3.384,-.166,1.369,.142,1.396,liquid);box(g,-1.052,.087,0,4.333,.154,2.311,liquid);
    wire(g,[[-2.405,3.373,-.197],[-2.104,3.036,0],[-2.034,1.904,0],[-2.216,.147,.156]],.179,liquid);
    N(16,i=>flow.push(drop(g,0,0,0,.086)))
   }
   const bulb=ball(g,2.526,1.73,0,.487,.599,.483,glow(amber));
   cyl(g,2.526,1.08,0,.303,.343,metal());cyl(g,2.526,.642,0,.157,.642,navy);cyl(g,2.526,.194,0,.634,.309,navy);
   wire(g,[[-.717,.23,-.555],[.723,.154,-.309],[2.16,.205,.024]],.043,ink);
   tag(g,wind?'풍력 발전':'수력 발전',2.497,3.438);
   return u=>{wheel.rotation.z=3*pi*u;bulb.material.emissiveIntensity=.15+ease(u,0,.37)*2.41;
    flow.forEach((o,i)=>{if(wind)o.position.x=-3.661+.263*sin(i+u*11);else{let t=mod(seed(i)+u*3.284,1);o.position.set(-2.189+.184*sin(pi*t),3.319-3.103*t*t,.232*seed(i+53))}})
   }
  }
  panels([0,0,1],[g=>turbine(g,false),g=>turbine(g,true)])

 }else if(q==='P01'){
  // A collection trough follows the inner wall of the spherical cover, separate from the source basin.
  const bowl=group(0,.085,0);
  cylinder(bowl,0,.645,0,2.087,1.306,1.111,ink);cyl(bowl,0,1.213,0,1.867,.052,0x99612e);
  const dome=mesh(bowl,new T.SphereGeometry(2.021,64,32,0,tau,0,h),lens(0x83d9eb,.264),0,1.332,0);
  hoop(bowl,0,1.332,0,2.023,.073,stainless);hoop(bowl,0,1.332,0,1.674,.146,navy);
  const collected=hoop(bowl,0,1.384,0,1.878,.128,plain(0x16b5df,.355,.138));
  shadow(0,0,6,4);
  const sunRay=sun(root,-3,3.321,0),flow=up(bowl,.603);
  const droplets=N(23,i=>drop(bowl,0,0,0,.066+.052*seed(i+14)));
  const title=hover(root,['증발','응결','홈에 모인 물'],0,4.077),safe=tag(root,'식수 확인 필요',0,.576,1.647,seaTag,.503);
  animate=(t,p)=>{
   const k=p??min(2,Math.floor(t)),u=p==null?t-k:t/3;
   title(k);sunRay.rotation.z=u*.78;flow(u,1.28,k===0);
   collected.visible=k===2;collected.position.y=1.426+.122*ease(u);safe.visible=k===2&&u>.58;
   droplets.forEach((d,i)=>{
    const theta=k===2?mix(.41+seed(i)*.682,1.494,ease(u,.02+seed(i)*.394,1)):.321+.872*seed(i);
    const r=1.933*sin(theta);d.position.set(r*cos(i*2.4),1.332+1.933*cos(theta),r*sin(i*2.4));
    d.visible=k>0;d.scale.setScalar(k===1?.12+.88*ease(u):1)
   })
  }
 }else if(q==='P02'){
  const mirror=group(0,1.844,0);box(mirror,0,0,0,4.94,3.281,.319,stainless,.143);box(mirror,0,0,.18,4.625,3.014,.081,0x5091ae,.039);
  const reflection=group(.09,-.209,.229,mirror);
  ball(reflection,0,-.921,0,1.046,.371,.027,navy);ball(reflection,0,.223,0,.779,.964,.037,0x293951);
  ball(reflection,0,.091,0,.693,.794,.045,0xffc097);
  for(let x of [-.292,.292])ball(reflection,x,.146,.06,.069,.091,.019,ink);
  wire(reflection,[[-.213,-.168,.062],[0,-.255,.062],[.213,-.168,.062]],.028,0x984127);
  ball(reflection,-.112,.749,.074,.648,.363,.059,ink);
  const wet=N(146,i=>drop(mirror,2.123*(2*seed(i)-1),1.364*(2*seed(i+508)-1),.426,.034+.047*seed(i+37)));
  const fog=box(mirror,0,0,.395,4.544,2.927,.077,lens(0xf5ffff,.537),.02);
  const title=hover(root,['작은 물방울','얇은 물막'],0,4.066);
  animate=(t,p)=>{
   const k=p??+(t>1.547),u=p==null?(k?clamp((t-1.547)/1.453):clamp(t/1.475)):t/3;
   title(k);fog.material.opacity=(k?.113:.809)*ease(u);
   wet.forEach((d,i)=>{let n=ease(u,0,.56+seed(i)*.302);d.visible=n>.01&&!k;d.scale.setScalar(n)})
  }

 }else if(q==='P03'){
  camera(.322,1.75);
  const cloud=group(0,3.571,0);for(let i=-2;i<=2;i++)ball(cloud,i*.649,.161*cos(1.11*i),0,.811,.474,.604,plain(0x8cb1c5,.028,.694));
  surface(root,0,.193,0,6.425,3.168,0x603718,.338);
  const ground=N(28,i=>box(root,(i%7-3)*.909,.417,(Math.floor(i/7)-1.5)*.787,.906,.166,.784,plain(0x886038,.053,.785),.026));
  const plants=N(3,i=>{const g=group((i-1)*1.784,.49,-.315);cylinder(g,0,.796,0,.063,.132,1.591,0x754628);
   for(let k of [-1,1])line(g,[0,.874,0],[.343*k,1.335,0],0x754628,.051);
   N(3,k=>ball(g,(k-1)*.297,1.388+sin(k*1.571)*.416,0,.496,.503,.443,plain(0x479042,.01,.726)));
   return g
  });
  const rain=N(30,i=>drop(root,(seed(i+23)-.5)*5.381,0,.14+seed(i+103),.074));
  const rays=sun(root,-2.86,3.185,0),rise=up(root,1.587);
  const title=hover(root,['비로 물 보충','적은 비와 높은 기온'],0,.241,1.731);
  animate=(t,p)=>{
   const dry=p===1||p==null,v=t/3,f=dry?ease(v,.02,.859):.563*(1-ease(v));
   rays.visible=dry;cloud.visible=!dry;title(+dry);
   plants.forEach(a=>{a.children.slice(3).forEach(b=>{b.scale.setScalar(.516*(1-.976*f));b.material.color.setHex(0x349338).lerp(new T.Color(0xb28b31),f)})});
   ground.forEach(b=>{b.scale.set(1-.06*f,1,1-.073*f);b.material.color.setHex(0x765333).lerp(new T.Color(0xe6b168),f)});
   rain.forEach((d,i)=>{d.visible=!dry;d.position.y=.51+2.834*(1-mod(v*2.635+seed(i),1))});rise(v,2.184,dry)
  }
 }else if(q==='P04'){
  const car=group(0,.074,0);angle=-.155;
  const paint=plain(0xc93337,.386,.133);
  shadow(0,0,7.72,3.16,.007,car);
  box(car,0,.802,0,5.72,1.021,2.339,paint,.351);
  box(car,.304,1.656,0,3.527,1.376,2.043,paint,.395);
  for(let k of [-1,1]){
   for(let x of [-1.751,1.751]){
    cyl(car,x,.549,k*1.061,.531,.36,0x1c3146).rotation.x=h;
    cyl(car,x,.549,k*1.261,.314,.067,stainless).rotation.x=h;
    cyl(car,x,.549,k*1.303,.129,.055,navy).rotation.x=h
   }
   for(let x of [-.445,1.036])box(car,x,1.741,k*1.042,1.335,.78,.074,0x97c9d7,.071);
   box(car,-1.424,1.762,.02,.152,.816,1.793,0x97c9d7,.038);
   box(car,-2.784,.926,k*.744,.196,.307,.411,white)
  }
  const arrows=up(car,.733,5),wet=N(18,i=>drop(car,(seed(i)-.5)*2.499+.297,2.366,.721*sin(i*7),.078));
  const title=hover(root,['차가운 물','뜨거운 물'],0,4.054);
  animate=(t,p)=>{
   const warm=p===1||(p==null&&t>=.95&&t<2),v=p==null?t%1:t/3;title(+warm);
   wet.forEach((o,i)=>o.scale.setScalar(1-ease(v)*(warm?.856:.259)));
   arrows(v,2.374,warm)
  }
 }else if(q==='F01'){
  const dish=group(-1.966,.391,.081);shadow(-1.966,0,4.356,3.46);
  cyl(dish,0,0,0,1.524,.363,stainless);hoop(dish,0,.246,0,1.476,.089,stainless);
  N(136,i=>{const r=Math.sqrt(i/136)*1.383;const s=mesh(dish,new T.DodecahedronGeometry(.104+.15*seed(i)),plain([0x525866,0x778190,0x424853,0x9da3a9][i%4],.177,.689),r*cos(i*2.39),.246+.479*(1-r*.597),r*sin(i*2.39));s.rotation.y=i;s.scale.y=.747});
  const bead=ball(dish,.315,1.019,.347,.217,.217,.217,plain(0x128dab,.488,.104));
  tag(dish,'달 토양 표본',0,2.905,0);
  const zoom=group(1.867,1.737,0);
  ball(zoom,0,0,0,1.409,1.409,1.409,lens(0xbbced8,.424));ring(zoom,0,0,0,1.416,.033,stainless);
  N(11,i=>{const phi=2.399*i,r=1.096*Math.sqrt(i/11);drop(zoom,r*cos(phi),r*sin(phi),.715,.099)});
  const title=hover(root,['유리 알갱이','유리 알갱이 확대'],1.867,3.568);
  const pointer=line(root,[-1.657,1.402,.346],[.41,2.052,.1],teal,.033);
  animate=(t,p)=>{
   const u=p==null?ease(t,1,2.527):p===1?ease(t/3):0;
   title(+(u>.19));zoom.scale.setScalar(.45+.55*u);zoom.rotation.y=.077*sin(t*2);
   zoom.children.slice(2).forEach(a=>a.visible=u>.23);
   bead.scale.setScalar(.19+.024*sin(t*4));pointer.ends([-1.657,1.402,.346],[1.867-zoom.scale.x*1.432,1.694,0])
  }
 }else if(q==='F02'){
  const source=labGlass(group(-2,.21,0),.917,2.23,true);fill(source,.85,1.404);
  tag(root,'달에서 얻은 물',-1.994,3.737);
  const path=arrow(root,[-.547,1.612,0],[.746,1.612,0],teal,.078);
  const cases=N(3,i=>group(2.156,0,0));
  const drink=beaker(cases[0],0,.322,0,.881,1.892,false),w=fill(drink,.815,1.234);
  const tank=group(0,.199,0,cases[1]);cyl(tank,0,1.239,0,.671,1.977,silk);
  for(const y of [.271,2.256])ball(tank,0,y,0,.67,.234,.67,silk);
  cyl(tank,0,2.561,0,.125,.216,metal());cyl(tank,0,2.674,0,.254,.123,teal);
  for(let y of [.624,1.798])cyl(tank,0,y,0,.689,.112,teal);
  print('산소',0,1.232,.715,tank,.597,'#094965');
  const rocket=group(0,.45,0,cases[2]);cyl(rocket,0,1.21,0,.526,1.731,silk);cylinder(rocket,0,2.427,0,.015,.534,.74,red);
  for(let k of [-1,1])cylinder(rocket,k*.561,.604,0,.104,.31,.804,navy);
  cyl(rocket,0,.429,0,.57,.218,red);ring(rocket,0,1.511,.475,.208,.055,navy);ball(rocket,0,1.511,.502,.207,.207,.077,teal);
  cylinder(rocket,0,.185,0,.216,.373,.352,metal());
  const title=hover(root,['처리한 식수','호흡용 산소','연료용 수소'],2.193,3.738);
  animate=(t,p)=>{
   const i=p??min(2,Math.floor(t)),u=p==null?t-i:t/3;title(i);cases.forEach((g,j)=>g.visible=j===i);
   path.position.x=-.577+.17*sin(u*pi);w.set(1.354*ease(u));tank.rotation.y=.171*sin(u*pi);rocket.position.y=.32+u*.345
  }

 }else if(q==='F03'){
  const ground=group(0,.16,0);
  cyl(ground,0,0,0,2.783,.252,plain(0x7c8492,.134,.734));ground.scale.z=.739;
  N(35,i=>{const r=Math.sqrt(i/35)*2.541;const o=mesh(ground,new T.DodecahedronGeometry(.061+.111*seed(i)),i%2?0x6c7386:0x9da6ad,r*sin(i*2.41),.141,r*cos(i*2.41));o.rotation.x=i*.31});
  const solar=(g,x,y,z)=>{
   const a=group(x,y,z,g);a.rotation.x=-.457;
   box(a,0,0,0,1.39,.774,.086,0x144684);
   for(let j=-2;j<=2;j++)box(a,j*.327,0,.048,.021,.747,.023,stainless,0);
   box(a,0,0,.048,1.347,.026,.023,stainless,0);return a
  };
  const satellite=group(0,2.162,0);
  box(satellite,0,0,0,1.091,.842,.695,plain(0xcb9835,.7,.191));
  for(let i of [-1,1])solar(satellite,i*1.216,0,0);
  cylinder(satellite,0,-.526,0,.192,.22,.244,navy);
  const rover=group(0,.394,0);
  box(rover,0,.828,0,2.81,.61,1.731,silk,.09);
  for(let z of [-1,1])for(let i=-1;i<2;i++){
   cyl(rover,i*1.06,.321,z*.83,.39,.379,ink).rotation.x=h;
   cyl(rover,i*1.06,.321,z*1.033,.214,.049,stainless).rotation.x=h
  }
  cyl(rover,-.759,1.662,0,.057,1.048,stainless);box(rover,-.759,2.114,0,.678,.387,.391,navy);
  for(let x of [-.914,-.601])ball(rover,x,2.124,.207,.094,.097,.056,amber);
  solar(rover,.455,1.514,.141);
  const base=group(-.52,.297,0);mesh(base,new T.SphereGeometry(1.381,56,24,0,tau,0,h),silk,0,.366,0);cyl(base,0,.189,0,1.405,.389,navy);
  box(base,0,.468,1.286,.742,.943,.439,stainless);box(base,0,.467,1.52,.514,.841,.111,ink);
  for(let k of [-1,1])ball(base,k*.743,.918,.991,.172,.179,.09,marine);
  cyl(base,2.374,.714,.073,.046,1.385,stainless);solar(base,2.374,1.494,.054);
  const title=hover(root,['탐사선 촬영','탐사차 조사','달 기지 구상'],0,3.681);
  animate=(t,p)=>{
   const k=p??min(2,Math.floor(t)),u=p==null?t-k:t/3;title(k);[satellite,rover,base].forEach((a,j)=>a.visible=k===j);
   satellite.position.x=2.133*u-.925;satellite.rotation.z=.194*sin(u*6);
   rover.position.x=-.954+1.839*ease(u);base.rotation.y=.226*sin(3*u)
  }
 }else throw Error(id);
} else

if(id.startsWith('u5-')){
 const q=id.slice(3),min=Math.min,max=Math.max,abs=Math.abs,exp=Math.exp,round=Math.round,sqrt=Math.sqrt,
   N=(n,f)=>Array.from({length:n},(_,j)=>f(j)),cl=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t,
   frac=x=>x-Math.floor(x),rnd=x=>frac(sin(123.41*x+963.44)*17331.412),
   V=(x,y,z)=>new T.Vector3(x,y,z),tau=2*pi,ink5=0x194662,orange=0xf69c2b,cream=0xffedc3,snow=0xf4ffff,
   blue5=0x167aa4,emerald=0x007e65,dark='#183e55',jade='#006859',rust='#974522',indigo='#19568e';
 const palette=new Map, col=c=>{if(!palette.has(c))palette.set(c,new T.Color(c));return palette.get(c)};
 const cyl=(p,x,y,z,r,len,c,n=28)=>cylinder(p,x,y,z,r,r,len,c,n);
 const globe=(p,x,y,z,a,b,d,m)=>{const o=mesh(p,new T.SphereGeometry(1,18,12),m,x,y,z);o.scale.set(a,b,d);return o};
 const hoop=(p,x,y,z,r,d,m)=>{const o=ring(p,x,y,z,r,d,m);o.rotation.x=h;return o};
 const top=(p,x,y,z,w,l,m)=>{const o=mesh(p,new T.PlaneGeometry(w,l),m,x,y,z);o.rotation.x=-h;return o};
 const matWater=(c=0x259ac2,a=1)=>new T.MeshPhysicalMaterial({color:c,roughness:.19,metalness:.08,clearcoat:.74,clearcoatRoughness:.14,side:T.DoubleSide,...(a<1?{transparent:true,depthWrite:false,opacity:a}:{})});
 const dry=plain(0xc08a51,0,.86),steel5=plain(0x95b8c4,.45,.28),chalk=plain(0xe8f0ed,.02,.48),beam5=plain(0x38566a,.23,.34);
 // Reusable instanced sand, gravel, foam and tree layers. One draw per material, stable on seek.
 function batch(p,type,count,mat=plain(white,.02,.79)){
  const o=add(p,new T.InstancedMesh(type,mat,count)),d=new T.Object3D();
  o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  o.begin=()=>o.count=0;
  o.put=(x,y,z,a,b,c,color,rot=0,roll=0)=>{
    if(o.count>=count)return;
    d.position.set(x,y,z);d.scale.set(a,b,c);d.rotation.set(0,rot,roll,'YXZ');d.updateMatrix();
    o.setMatrixAt(o.count,d.matrix);o.setColorAt(o.count,col(color));o.count++
  };
  o.end=()=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true};
  return o
 }
 const grains=(p,n,detail=0,m)=>batch(p,new T.IcosahedronGeometry(1,detail),n,m);
 const plainDots=(p,n)=>grains(p,n,0,new T.MeshBasicMaterial({color:0xffffff}));
 function arrow(p,a,b,c=0xffaa22,r=.05){
  const A=V(...a),D=V(...b).sub(A),l=D.length(),g=group(...a,p),s=min(.32,l*.37);
  g.quaternion.setFromUnitVectors(V(0,1,0),D.normalize());
  cyl(g,0,(l-s)/2,0,r,l-s,c,12);cylinder(g,0,l-s/2,0,.002,r*2.88,s,c,18);return g
 }
 let pitch=.66,cy=.98;angle=0;
 function lens(a,y){pitch=a;cy=y;camera(a,y)}
 const hud=group();
 function card(rows,x=0,y=2.42,c=dark,size=.51){
  const a=rows.map((s,i)=>label(s,x,cy+y*cos(pitch),-y*sin(pitch),hud,size,Array.isArray(c)?c[i]:c));
  return i=>a.forEach((v,j)=>v.visible=j===i)
 }
 function pin(p,s,x,y,z,c=dark,off=.58,sz=.5){
  const g=group(x,y,z,p);
  line(g,[0,0,0],[0,off,0],cream,.024);globe(g,0,0,0,.076,.076,.076,orange);label(s,0,off+.177,0,g,sz,c);return g
 }
 const mapFrame=(t,p,order=[0,1,2])=>{
  const use=Number.isInteger(p)&&p>=0, i=use?p:order[min(2,Math.floor(t))],a=order.indexOf(i), b=order.lastIndexOf(i);
  return [i,cl(use?t/3:(t-a)/(b+1-a)),use]
 };
 const noise5=(x,z)=>.32*sin(2.3*x+z*1.4)+.24*sin(3.5*z-1.9*x)+.24*sin(6.1*x+z*5.2)+.13*sin(8.1*z-5.7*x)+.07*sin(22.7*x+14.3*z);
 // Fine mineral speckling is generated once for each active stage, not on each tick.
 const earthMap=texture(512,256,c=>{
  c.fillStyle='#efeee6';c.fillRect(0,0,512,256);
  for(let j=0;j<22000;j++){
   let r=.4+1.63*rnd(j+78);c.fillStyle=['#38261766','#55582d56','#34242f29','#ffffffce','#a8814f53'][j%5];
   c.fillRect(rnd(j)*512,rnd(j-453)*256,r,r)
  }
 });
 const terrainMat=()=>plain(0xffffff,0,.91,{vertexColors:true,map:earthMap,side:T.DoubleSide});
 function plane(p,w,d,n,m,material,nc=3){
  const g=new T.PlaneGeometry(w,d,n,m);g.rotateX(-h);
  const v=(n+1)*(m+1); if(nc)g.setAttribute('color',new T.BufferAttribute(new Float32Array(v*nc),nc));
  const obj=mesh(p,g,material,0,0,0);obj.frustumCulled=false;
  const pos=g.attributes.position,colors=g.attributes.color;
  return {obj,pos,colors,g,n,m,v,done(normal=true){pos.needsUpdate=true;if(colors)colors.needsUpdate=true;if(normal)g.computeVertexNormals()}}
 }
 function ridge(p,w,d,y,soil=0xb47747){
  box(p,0,y*.5,0,w,y,d,plain(soil,0,.88,{map:earthMap}),.05);
  box(p,0,y*.34,0,w+.009,.049,d+.007,0xdfac72,.009);
  box(p,0,y*.66,0,w+.007,.023,d+.006,0x825030,.006)
 }
 if(['C01','C02','C03','C05'].includes(q)){
 // The following deterministic sediment solver is adapted from docssam1/lete-on,
 // science-lab/v2/hill-sim.js blob cf8c177b0c29beb5cb88a042158b876e2cdfd6dd.
// 흙 언덕 물길 시뮬레이션 (화면과 무관한 순수 계산 — node로도 돌릴 수 있다)
// 높이 격자 위에서 물방울 하나하나가 비탈을 따라 굴러 내려가며, 빠르고 가파른 곳에서는 흙을 깎아 싣고(침식·운반)
// 느려지는 곳에서는 실은 흙을 내려놓는다(퇴적). 흙의 양은 보존된다(깎인 만큼 어딘가에 쌓인다).
// 색 모래는 흙 위층의 비율(sand)로 따라다닌다.
const GRID = { x0: -1.7, x1: 3.0, z0: -1.45, z1: 1.45, nx: 96, nz: 60 };
const SLOPES = { '완만': 0.95, '가파름': 1.7 };          // 언덕 높이
const WATERS = { '적게': 260, '많이': 520 };              // 한 번에 붓는 물방울 수
const P = { inertia: 0.12, capacity: 5, minCap: 0.004, erode: 0.35, deposit: 0.25, evap: 0.012, gravity: 5, maxSteps: 140, floor: 0.035 };

const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(hash(xi, zi), hash(xi + 1, zi), u), l(hash(xi, zi + 1), hash(xi + 1, zi + 1), u), v);
}

function createSim(slope = '완만', seed = 1) {
  const { nx, nz, x0, x1, z0, z1 } = GRID, N = (nx + 1) * (nz + 1), dx = (x1 - x0) / nx;
  const h = new Float32Array(N), sand = new Float32Array(N), wet = new Float32Array(N), flow = new Float32Array(N), mud = new Float32Array(N);
  const HH = SLOPES[slope], SIG = 0.72;
  const X = (i) => x0 + i * dx, Z = (j) => z0 + j * dx;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = X(i), z = Z(j), m = HH * Math.exp(-(x * x + z * z) / (2 * SIG * SIG)) + 0.14 * Math.max(0, (0.6 - x) / 2.3);   // 뒤쪽이 살짝 높아 물이 앞(쟁반 빈 곳)으로 흐른다
    const k = j * (nx + 1) + i;
    h[k] = Math.max(P.floor, m + ((noise(x * 3.1 + seed, z * 3.1) - 0.5) * 0.06 + (noise(x * 9, z * 9 + seed) - 0.5) * 0.02) * (m > 0.05 ? 1 : 0.15));
    sand[k] = m > HH * 0.8 ? Math.min(1, (m - HH * 0.8) / (HH * 0.08)) : 0;
  }
  const sim = { h, sand, wet, flow, mud, nx, nz, dx, HH, drops: [], eroded: 0, deposited: 0, poured: 0, src: { x: 0.22, z: 0 } };
  const idx = (i, j) => j * (nx + 1) + i;
  // 격자 좌표(셀 단위)에서 높이와 기울기(쌍선형)
  function sample(gx, gz) {
    const i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    const a = h[idx(i, j)], b = h[idx(i + 1, j)], c = h[idx(i, j + 1)], d = h[idx(i + 1, j + 1)];
    return { hgt: a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v,
      gx: ((b - a) * (1 - v) + (d - c) * v) / dx, gz: ((c - a) * (1 - u) + (d - b) * u) / dx, i, j, u, v };
  }
  // 네 꼭짓점에 가중치로 더하기/빼기
  function put(s, amt, sandFrac) {
    const w = [(1 - s.u) * (1 - s.v), s.u * (1 - s.v), (1 - s.u) * s.v, s.u * s.v], ks = [idx(s.i, s.j), idx(s.i + 1, s.j), idx(s.i, s.j + 1), idx(s.i + 1, s.j + 1)];
    let taken = 0, sandTaken = 0;
    for (let q = 0; q < 4; q++) {
      const k = ks[q];
      if (amt < 0) { const a = Math.min(-amt * w[q], Math.max(0, h[k] - P.floor)); h[k] -= a; taken += a; sandTaken += a * sand[k]; }
      else { const a = amt * w[q], th = 0.04; sand[k] = (sand[k] * th + sandFrac * a) / (th + a); h[k] += a; mud[k] = Math.min(1, mud[k] + a * 30); }
    }
    return { taken, sandTaken };
  }
  sim.spawn = () => {
    const q = sim.poured, jx = ((q * 0.6180339) % 1) - 0.5, jz = ((q * 0.7548777) % 1) - 0.5;   // 흩어짐은 정해진 수열 — 같은 조건이면 같은 결과
    const gx = (sim.src.x - x0) / dx + jx * 1.6, gz = (sim.src.z - z0) / dx + jz * 1.6;
    sim.drops.push({ gx, gz, vx: 0, vz: 0, speed: 0.6, water: 1, sed: 0, sandSed: 0, steps: 0 });
    sim.poured++;
  };
  function settle(d) { if (d.sed > 0) { const s = sample(Math.min(nx - 1.001, Math.max(0, d.gx)), Math.min(nz - 1.001, Math.max(0, d.gz))); put(s, d.sed, d.sed ? d.sandSed / d.sed : 0); sim.deposited += d.sed; d.sed = 0; } }
  // 모든 물방울을 한 걸음씩
  sim.step = () => {
    const alive = [];
    for (const d of sim.drops) {
      const s = sample(d.gx, d.gz);
      d.vx = d.vx * P.inertia - s.gx * (1 - P.inertia); d.vz = d.vz * P.inertia - s.gz * (1 - P.inertia);
      const len = Math.hypot(d.vx, d.vz); if (len > 1e-6) { d.vx /= len; d.vz /= len; }
      const k0 = idx(Math.round(d.gx), Math.round(d.gz)); wet[k0] = 1; flow[k0] = Math.min(1, flow[k0] + 0.8);
      const ngx = d.gx + d.vx * 0.5, ngz = d.gz + d.vz * 0.5; d.steps++;
      if (len < 1e-6 || ngx < 0 || ngz < 0 || ngx >= nx - 1 || ngz >= nz - 1 || d.steps > P.maxSteps || d.water < 0.02) { settle(d); continue; }
      const dh = sample(ngx, ngz).hgt - s.hgt;
      const cap = Math.max(-dh * d.speed * d.water * P.capacity, P.minCap);
      if (d.sed > cap || dh > 0) {
        const amt = dh > 0 ? Math.min(dh, d.sed) : (d.sed - cap) * P.deposit;
        const f = d.sed ? d.sandSed / d.sed : 0; put(s, amt, f); d.sed -= amt; d.sandSed -= amt * f; sim.deposited += amt;
      } else {
        const want = Math.min((cap - d.sed) * P.erode, -dh);
        const { taken, sandTaken } = put(s, -want, 0); d.sed += taken; d.sandSed += sandTaken; sim.eroded += taken;
      }
      d.speed = Math.sqrt(Math.max(0.0001, d.speed * d.speed - dh / dx * P.gravity * 0.1));
      d.water *= 1 - P.evap; d.gx = ngx; d.gz = ngz; alive.push(d);
    }
    sim.drops = alive;
  };
  sim.decay = (dt) => { for (let k = 0; k < N; k++) { flow[k] *= Math.max(0, 1 - dt * 3); wet[k] = Math.max(0, wet[k] - dt * 0.01); } };
  sim.world = (d) => ({ x: x0 + d.gx * dx, z: z0 + d.gz * dx, y: sample(Math.min(nx - 1.001, Math.max(0, d.gx)), Math.min(nz - 1.001, Math.max(0, d.gz))).hgt });
  sim.heightAt = (x, z) => sample(Math.min(nx - 1.001, Math.max(0, (x - x0) / dx)), Math.min(nz - 1.001, Math.max(0, (z - z0) / dx))).hgt;
  return sim;
}

 // Height field, vertex moisture, film and instanced droplets adapted from
 // science-lab/v2/lab-hill3d.js blob bf45e000d0e692007f6bf577d53b070f01fb8aca.
 lens(.36,1.23);angle=-.23;
 const rig=group(-1.034,.116,0);rig.scale.set(1.58,1.79,1.39);
 const {x0,x1,z0,z1,nx,nz}=GRID,dx=(x1-x0)/nx;
 const form=group((x0+x1)/2,0,(z0*2+nz*dx)/2,rig);
 box(form,0,-.035,0,4.87,.139,3.10,steel5,.045);
 for(const k of [-1,1]){
  box(form,0,.065,1.501*k,4.878,.195,.081,chalk,.029);
  box(form,2.395*k,.065,0,.084,.196,3.071,chalk,.028)
 }
 const soil=plane(form,x1-x0,nz*dx,nx,nz,terrainMat()),
 film=plane(form,x1-x0,nz*dx,nx,nz,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.08,clearcoat:1,metalness:.05,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),4);
 film.obj.renderOrder=2;
 const pebbles=grains(rig,500),dots=plainDots(rig,935),drops=grains(rig,600,0,plain(0xffffff,.06,.14)),splash=plainDots(rig,54);
 const cup=group(.22,1.63,0,rig);
 cylinder(cup,0,.293,0,.345,.238,.586,plain(0xf9ffff,.12,.24));
 hoop(cup,0,.584,0,.345,.026,chalk);hoop(cup,0,.018,0,.242,.018,steel5);
 cylinder(cup,0,.233,0,.305,.285,.096,plain(0x1388ae,.18,.19));
 const pool=cyl(cup,0,.552,0,.312,.035,matWater(0x239dcc));
 const stream=cyl(rig,.22,.6,0,.051,1,matWater(0x279fd3,.75));
 const tab=card(({C01:['초록색 모래','물이 흐르는 방향','물이 멎은 뒤'],C02:['적은 양의 물','많은 양의 물'],C03:['구멍이 작을 때','구멍이 클 때','경사가 급할 때'],C05:['언덕 위쪽','언덕 아래쪽']})[q],2.21,2.16,jade,.54);
 const under=card(['종이컵 바닥'],2.84,-.08,indigo,.45);
 const inset=group(3.24,1.88,-.25);under(q==='C03'?0:-1);inset.visible=q==='C03';
 const disk5=cyl(inset,0,0,0,.483,.049,chalk);disk5.rotation.x=h-.56;
 const hole=cyl(inset,0,.031,.034,.17,.058,ink5);hole.rotation.x=h-.56;
 const pos=[pin(root,'위쪽',-.90,1.45,.28,rust,.65),pin(root,'아래쪽',1.66,.235,.32,jade,.87)];
 let sim,step,dry0,cache='',nDrops,issued,period=121;
 const c=new T.Color();
 animate=(t,p)=>{
  let [k,u]=mapFrame(t,p,q==='C02'||q==='C05'?[0,0,1]:undefined);
  let steep=q==='C03'&&k===2,small=(q==='C02'||q==='C03')&&k===0;
  let target=round(274*u);
  if(q==='C01')target=k===0?0:k===1?round(125*u):125+round(u*145);
  const key=steep?'s':small?'x':'f';
  if(!sim||key!==cache||target<step){
   cache=key;step=0;sim=createSim(steep?'가파름':'완만',1);issued=0;dry0=sim.h.slice();
   // Stay below one new drop per step so mobile-friendly grid cells can settle.
   nDrops=small?round(WATERS['적게']/13):period-1
  }
  while(step<target){
   if(step<period)while(issued<nDrops*(step+1)/period){sim.spawn();issued++}
   sim.step();sim.decay(.008);step++
  }
  const wetFlow=step>0&&step<=period,water=q==='C01'?k===1:wetFlow;
  tab(k);hole.scale.setScalar(small?.34:1);cup.position.y=(steep?1.69:.98)+.43;rig.scale.y=steep?1.395:1.79;cup.visible=step<period+6;
  pool.visible=step<period;pool.position.y=.559-.12*step/period;
  stream.visible=water;
  const iy=sim.heightAt(.22,0),len=cup.position.y-iy;
  stream.position.y=iy+len*.5;stream.scale.set(small?.63:1.3,len,small?.63:1.3);
  for(let j=0;j<soil.v;j++){
   const H=sim.h[j],f=sim.flow[j],sd=sim.sand[j],diff=H-dry0[j];
   const color=col(0xd2a367),wet=sim.wet[j];
   c.copy(color).lerp(col(0xa46537),rnd(j)*.44).lerp(col(0x744329),cl(wet*.78-diff*1.82)).lerp(col(0xad7231),cl(diff*8)).lerp(col(0x58ac28),cl(sd*.91));
   soil.pos.setY(j,H);c.multiplyScalar(.76+.30*cl(H)+.11*cos(j*.91));soil.colors.setXYZ(j,c.r,c.g,c.b);
   const a=ease(f,.02,.48)*.73*(1-ease(step,190,254)),z=sin(j*.93-step*.23);
   film.pos.setY(j,H+.009+f*.018);c.copy(col(0x178ac5)).lerp(col(0xc2edee),.46*max(0,z)**3);
   film.colors.setXYZW(j,c.r,c.g,c.b,a)
  }
  soil.done();film.done();pebbles.begin();dots.begin();drops.begin();splash.begin();
  N(480,i=>{const x=x0+.09+rnd(i+.33)*4.52,z=(rnd(i+.45)-.5)*2.71,r=.012+.031*rnd(i+.52);
   pebbles.put(x,sim.heightAt(x,z),z,r,r*.69,r*.9,[0x865235,0xe3bd76,0xab7950,0xc38956][i%4],i)
  });
  N(690,i=>{const x=i<297?(rnd(i+.21)-.5)*1.05:.32+rnd(i+.75)*2.52,z=(rnd(i+.37)-.5)*(i<297?1.05:1.78);
   const idx=round((x-x0)/dx)+(nx+1)*round((z-z0)/dx);
   const sd=sim.sand[idx],dh=sim.h[idx]-dry0[idx];
   if((i<297?sd>.17&&dh>-.060:dh>.005&&sd>.025)){
    const r=.014+.019*rnd(i+.98);dots.put(x,sim.heightAt(x,z)+.018,z,r,r*.89,r,[0x2e841b,0x9bd72a,0x75b116][i%3],i)
   }
  });
  // Representative grains travel with the computed sediment. Marks denote grains, not measured counts.
  for(let j=0;j<178;j++){
   const x=.96+1.245*rnd(j+.124),z=.544*(rnd(j+.470)-.5)+.155*sin(3*x);
   const i=round((x-x0)/dx)+(nx+1)*round((z-z0)/dx);
   if(sim.h[i]-dry0[i]<.005)continue;
   dots.put(x,sim.heightAt(x,z)+.021,z,.023,.021,.022,[0x3a9321,0x87c025,0x9dd629][j%3],j)
  }
  for(const [i,d] of sim.drops.entries()){
   const m=sim.world(d),r=.031+.015*rnd(i);drops.put(m.x,m.y+.029,m.z,r*1.48,r,r,i%6===0?0x74be24:i%3===0?0xddfafd:0x20a8e0,Math.atan2(-d.vz,d.vx))
  }
  if(water)N(36,i=>{const a=i*2.41,v=frac(i*.34+step*.038),r=.013+v*.01;splash.put(.22+v*cos(a)*.18,iy+.04+.16*4*v*(1-v),v*sin(a)*.16,r,r,r,0xc5f6ff)});
  [pebbles,dots,drops,splash].forEach(o=>o.end());
  pos.forEach((o,i)=>{o.visible=(q==='C05'&&i===k||q==='C01'&&k===2)&&step>period+7;o.position.y=.116+rig.scale.y*sim.heightAt(i?1.7:.09,.2)+.05})
 };
 }else if(['C04','C06','C07','C09','C10','C11','C12','P03','F01','F02','F03'].includes(q)){
 const cut=false, island=q==='F01'||q==='F02', surge=q==='C06',restore=q==='F03';
 lens(island?.863:q==='C04'?.473:.709,island?.66:q==='C04'?.92:1.027);
 angle=q==='C04'?-.13:q==='C12'?.085:q==='P03'?-.131:q==='C09'?.097:-.081;
 const keys={
 C04:['cut','carry','settle'],C06:['ordinary','flood','after'],C07:['rough','sinuous','reach'],C08:['rough','reach'],C09:['sinuous','pebbles','coast'],C10:['falls','oxbow','delta'],C11:['transport','deposit'],C12:['high','drift','bar'],P03:['head','course','branch'],F01:['sand','spit','bank'],F02:['outcrop','little','bamseom'],F03:['slab','marsh','haven']}[q];
 const titles={
 C04:['깎여 나오는 흙','물에 실린 흙','바닥에 쌓인 흙'],C06:['평소의 강','불어난 강물','물이 빠진 자리'],C07:['상류','중류','하류'],C08:['좁은 강폭','넓은 강폭'],C09:['곡류','둥근 자갈','바다와 만나는 하구'],C10:['계곡과 폭포','곡류와 우각호','삼각주'],C11:['하류로 운반','모래톱이 생긴 곳'],C12:['상류의 침식','운반','하류의 퇴적'],P03:['상류의 바윗돌','흐르는 물과 모래','강과 바다가 만나는 곳'],F01:['모래를 실은 강물','수면 가까이 쌓인 모래','하중도'],F02:['남은 바위','퇴적물이 쌓인 곳','다시 커진 밤섬'],F03:['곧게 정비한 하천','다시 굽이치는 물길','물가의 풀과 나무']}[q];
 const title=card(titles,0,2.538,indigo,.535),sel=q==='C11'?[0,0,1]:q==='C10'?[1,2,0]:undefined;

 const drysand=0xdeaa62,grass=0x6d9b3f,wetSand=0x9a6432,rockColor=[0x797269,0x756357,0xb79570,0x71665b,0x91897c,0xc3a387],forest=[0x17623d,0x558634,0x678d31,0x2e7747,0x7ca62e],foam=0xd8ffff;
 function city(p){
  N(33,i=>{
   const x=-3.59+i*.224,y=.19+.79*rnd(i+.38),z=-1.937+.09*(i%2);
   box(p,x,.582+y/2,z,.18,y,.2,[0xa8afa4,0xc3c6c1,0xa6b5ba,0xd8b48f][i%4],.012);
   for(let j=0;j<y-.1;j+=.131)box(p,x,.67+j,z+.105,.14,.037,.008,0x597f9b,0)
  })
 }
 function bridge(p,x,y,tilt=0){
  const g=group(x,y,0,p);g.rotation.y=tilt;
  for(const k of [-1.89,-1.25,-.64,0,.64,1.25,1.89]){box(g,0,-.36,k,.14,.73,.13,0x718184,.022);box(g,0,-.096,k,.264,.12,.178,0xb2c0b6,.018)}
  box(g,0,0,0,.363,.095,4.1,0x576a71,.024);
  for(let k of [-1,1])box(g,.172*k,.065,0,.026,.079,4.092,0xdab47e,.008);
  for(let j=0;j<14;j++)box(g,0,.059,j*.29-1.9,.02,.009,.143,cream,0)
 }
 function stream(p,key,k){
  const narrow=['rough','high','falls','head'].includes(key),
    lapse=key==='falls',curved=['sinuous','course','oxbow','marsh','haven'].includes(key),
    pebbles=key==='pebbles',coast=['coast','delta','branch'].includes(key),delta=coast&&key!=='coast',
    deep=key==='flood',ordinary=key==='ordinary',plainbed=key==='slab',old=key==='oxbow',city5=q==='F02',
    swept=['bar','deposit','after','reach','branch','delta'].includes(key),scour=q==='C04',
    transporting=['drift','transport','carry','course','sand'].includes(key);
  const W=7.83,D=4.241,n=118,m=70;
  const mud=grains(p,600),trees=grains(p,330,1),leaves=batch(p,new T.ConeGeometry(1,1,8),340),trunks=batch(p,new T.CylinderGeometry(.76,1,1,6),185);
  const bank5=plane(p,W,D,n,m,terrainMat()),water=plane(p,W,D,n,m,plain(0xffffff,.21,.17,{vertexColors:true,side:T.DoubleSide}));
  const side=plane(p,4,1,2*n+2*m,3,plain(0xffffff,.02,.85,{vertexColors:true,side:T.DoubleSide})),
    wside=plane(p,4,1,2*n+2*m,1,plain(0xffffff,.1,.23,{vertexColors:true,side:T.DoubleSide}));
  const crown=plainDots(p,420),cargo=grains(p,310,0),birds=group(0,0,0,p);
  const aX=1.93;
  const point=x=>plainbed?0:coast?.21*sin(x*1.55)-.15:old?.855+.448*sin(1.374*x):curved?(restore?.49:.71)*sin(x*1.58)+.20*sin(2.31*x):narrow?.284*sin(x*1.33)-.117*cos(2.67*x):island?.064*sin(x):scour?.119*sin(x*1.35):surge?.334*sin(x*1.2):pebbles?-.32+.31*sin(x*.95):.23*sin(1.57*x+.95);
  const width=x=>cut?(narrow?.544:1.43):coast?.374+.085*sin(x*1.46)+1.35*ease(x,1.23,3.3):plainbed?.585:island?1.8+.063*sin(x):deep?1.489:surge?.627+.084*sin(2*x):curved?.396+.052*cos(x):narrow?.392+.102*(.52+cos(x*1.97))+(lapse?.21*ease(x,-.7,.68):0):scour?.86+.221*ease(x,-1,1):pebbles?.943:1.079+.094*sin(x*2.8)+.294*ease(x,-2,2.7);
  const level=x=>cut?(narrow?1.78:.818):lapse?.412+1.12*(1-ease(x,-1.46,-.91))-.052*x:narrow?1.129-.178*x:scour?.44+1.026*(1-ease(x,-3.91,1.31)):coast?.458-.027*min(x,2.1):island?.4:surge?(deep?.713:.418)-.015*x:curved?.49-.039*x:.457-.016*x;
  const drop=x=>.12+.26*ease(x,-3.85,3.2);
  let growth=0,stamp=-1;
  function value(x,z,i){
   const mid=point(x),r=width(x),elevation=level(x),dz=z-mid,dist=abs(dz),s=dist/r,
     jitter=noise5(x*1.64,z*1.19),noise=noise5(x,z),bump=cl(.5+.7*noise);
   let diff=dist-r,spread=0,side5=0;
   if(old){
    const d1=(x+.236)/1.19,d2=(z+1.207)/.584,loop=abs(sqrt(d1*d1+d2*d2)-1)*.68-.19;
    if(d2<.44||abs(d1)>.695)diff=min(diff,loop)
   }
   if(coast){
    const arms=delta?.14+1.415*ease(x,-1.65,2.806):0;
    diff=(dist-.41)*(1-ease(x,1,2.76))-.951*ease(x,1.02,2.63);
    if(delta){
     const stalk=x<-.91?.412:.174+.254*(1-ease(x,-.91,.89));
     diff=min(dist-stalk,abs(dz-arms)-.184,abs(dz+arms)-.154,2.28-x-.291*cos(z*3.6)-.165*jitter);
     spread=ease(x,-1.25,1.774)
    }
   }
   const erosion=plainbed||cut?0:.073*jitter+.044*noise;diff+=erosion;
   const b=ease(diff,-.14,.28),high=ease(diff,.095,1.38);
   let underside=cl(.5-diff*2.64),land=.026+.155*b+.346*high,
    Y=elevation+land-.294*underside+.044*jitter+.061*noise;
   if(narrow){
    const peak=.54+.44*sin(x*1.2+2*z)**2;
    Y=elevation-.26*underside+.301*b+.763*high*peak+.119*noise+.06*jitter;
    if(z>0)Y-=.56*high;
    if(z<-.579&&x<0)Y-=(q==='P03'?.448:.25)*ease(-z,.579,2.06)*ease(-x,0,3.413)*high;
   }
   if(cut)Y=elevation+(narrow?.73:.41)*(1-exp(-max(0,diff+.085)*1.65))-(narrow?1.39:.495)*max(0,1-(dist/r)**(narrow?.51:2));
   if(island){
    const ellipse=((x+.13)/2.209)**2+((z+.104*sin(x*1.657)+.08*x)/.729)**2;
    const size=city5?[.174,.379,1.03][k]:[.004,.324,.887][k];
    const patch=size*(.33+.67*growth)-ellipse+.085*noise+.048*jitter;
    Y=elevation+max((dist-r)*.87+.064*noise,patch*.437+.026*jitter,-.272);
    Y=min(Y,elevation+.372+.08*noise)
   }else if(!narrow&&!cut&&!scour){
    if(swept&&!coast) {
     const amt=key==='after'?.44:1, shape=1.013-((x-(key==='bar'?-.898:1.12))/(key==='bar'?1.396:1.84))**2-((z-mid+.186*x-.17)/(key==='bar'?.591:.451))**2+.192*noise;
     Y=max(Y,elevation-.31+.498*cl(shape)*amt*(.26+.74*growth));
     if(key==='after')Y+=.21*ease(diff,-.33,.19)+.08*jitter
    }
    if(delta)Y-=spread*(.35*(1-growth)+.047);
    if(coast)Y-=.31*ease(x,1.83,2.66);
    if(surge)Y=.418-.015*x+.125+.126*b+.26*high-.277*underside+.038*jitter-.027*noise+(deep?.215*high:0);
    if(plainbed)Y=elevation+(dist>.63?.27:-.193);
    if(pebbles)Y=elevation+.106+.223*b+.075*noise-.282*underside+.018*jitter
   }
   Y=max(.047,Y);
   if(i<0)return Y;
   const c=bankColor;c.copy(col(drysand)).lerp(col(0xae7036),bump*.29).lerp(col(0x7a4526),cl((elevation+.067-Y)*3.68));
   const altitude=Y-elevation;
   let density=ease(altitude,.086,.26);
   if(island)density= k<2?0:ease(altitude,.059,.152);
   if(coast)density*=1-spread;
   if(cut||pebbles||scour)density=0;
   if(narrow)c.lerp(col(0x696863),.62+.18*noise);
   if(plainbed)c.copy(col(0xaaa898));
   else c.lerp(col(bump>.60?0x7c9638:0x63933e),density*.87).lerp(col(0x52723a),density*bump*.49);
   if(surge&&k===2)c.lerp(col(0xc49252),cl(1.749-diff*1.61));
   c.multiplyScalar(.86+.17*jitter+.175*noise+.154*rnd(i));
   if(cut)c.copy(col(0xb9804e)).multiplyScalar(.92+.097*jitter);
   bank5.pos.setY(i,Y);bank5.colors.setXYZ(i,c.r,c.g,c.b);
   const zeta=cl(.65+(elevation-Y)*.93-abs(noise)*.17);
   c.copy(col(0x63d6d0)).lerp(col(0x08779b),zeta).lerp(col(0x2a616c),.267*bump);
   if(coast)c.lerp(col(0x217eae),ease(x,1,3.8));
   if(deep)c.copy(col(0x9e6133)).lerp(col(0xd59b52),bump*.68);
   if(narrow)c.lerp(col(0xeff7ff),.29*cl(jitter+.21)*ease(diff,-.213,0));
   water.pos.setY(i,elevation+.021*jitter+.013*noise);water.colors.setXYZ(i,c.r,c.g,c.b);
   return Y
  }
  const bankColor=new T.Color();
  const boundary=N(2*n+2*m+1,i=>i<n?i:i<n+m?(i-n)*(n+1)+n:i<2*n+m?(m+1)*(n+1)-1-(i-n-m):(2*n+2*m-i)*(n+1));
  function refresh(t){
   const update=coast&&delta||island||swept;
   const j=update?round(lerp(0,30,ease(t,.009,.88))):30;
   if(j===stamp)return;
   stamp=j;growth=j/30;
   const top=bank5.pos;
   for(let i=0;i<bank5.v;i++)value(top.getX(i),top.getZ(i),i);
   bank5.done();water.done();
   for(let i=0;i<boundary.length;i++){
    const a=boundary[i],x=top.getX(a),z=top.getZ(a),y=top.getY(a),yw=water.pos.getY(a);
    for(let j=0;j<4;j++){
     const l=j*boundary.length+i;colorSide(side,l,x,z,y*(1-j/3),[0xb87747,0xd29865,0x99582e,0x7e4226][j],.89+.11*noise5(x,z));
     if(j<2)colorSide(wside,l,x,z,j?min(y,yw):yw,deep?0x99532e:j?0x0d6283:0x259bbb,1)
    }
   }
   side.done();wside.done();
   [mud,trees,trunks,leaves].forEach(o=>o.begin());
   const limit=island?240:cut?90:396;
   for(let i=0;i<limit;i++){
    const x=(rnd(i+.282)-.5)*7.57,z=(rnd(i+.772)-.5)*4.05,y=value(x,z,-1),dz=y-level(x);
    if(dz<-.061||plainbed)continue;
    if((narrow||pebbles||city5&&k===0||scour||dz<.182||cut&&narrow)&&(abs(z-point(x))<width(x)+.432||island||cut)){
     const r=(narrow?.064+(.218*rnd(i+.925)**2):pebbles?.056+.103*rnd(i+.11):scour?.06+.159*ease(x,2,-3):city5&&k===0?.111:.019+.027*rnd(i+.016));
     mud.put(x,y,z,r*1.36,r*(narrow?.987:.626),r*.91,rockColor[i%6],i,.32*sin(i));continue
    }
    if(cut||pebbles||scour||restore&&k!==2||surge&&dz<.255)continue;
    if(island&&(k<2||abs(z)>1.03))continue;
    if(dz>.116&&!(narrow&&y>1.968&&z<-.8)&&rnd(i+.421)>.43&&!(key==='after'&&dz<.66)&&!(swept&&abs(z-point(x))<width(x))&&(!coast||x<.47)){
     const r=.093+rnd(i+.881)*.127;
     trunks.put(x,y+.67*r,z,.204*r,1.551*r,.204*r,0x5c4129);
     if(narrow){for(let j=0;j<2;j++)leaves.put(x,y+(1.226+.761*j)*r,z,(1.12-.23*j)*r,2.269*r,r,forest[i%5])}
     else {trees.put(x,y+1.411*r,z,r,1.13*r,.975*r,forest[i%5],i);trees.put(x+r*.48,y+1.522*r,z,r*.739,.83*r,.71*r,forest[(i+2)%5],-i)}
    }
   }
   if(curved&&q==='C07')N(95,i=>{
    const x=rnd(i+.584)*7.18-3.61,z=point(x)+(i%2?-1:1)*(width(x)+.036+.158*rnd(i+.937)),y=value(x,z,-1),r=.049+.063*rnd(i+.618);
    mud.put(x,y+.017,z,r,r*.54,r*.794,rockColor[i%6],i)
   });
   if(narrow&&(q==='C12'||q==='P03'))N(11,i=>{
    const x=-2.317+1.312*rnd(i+.191),z=point(x)-.343+.204*rnd(i+.781),y=value(x,z,-1),r=.12+.145*rnd(i+.19);
    mud.put(x,y+.065,z,r,r,r*1.127,rockColor[i%6],i)
   });
   if(key==='after')N(125,i=>{
    const x=-3.581+rnd(i+.531)*7.163,z=point(x)+(.754+.219*rnd(i+.564))*(i%2?1:-1);
    mud.put(x,value(x,z,-1)+.023,z,.054,.034,.04,i%2?0xab7443:0xc99552,i)
   });
   if(scour&&k===2)N(86,i=>{
    const x=1.574+1.659*rnd(i+.861),z=point(x)-.04+.413*sin(2*x)+.549*rnd(i+.93),y=level(x)+.02,r=.053+.046*rnd(i+.503);
    mud.put(x,y,z,r*1.3,r*.86,r,i%2?0xb67528:0xfcaf39,i)
   });
   if(island&&k===2)N(130,i=>{
    const x=(rnd(i+.182)-.5)*4.21,z=(rnd(i+.672)-.5)*1.22,y=value(x,z,-1),d=y-level(x);
    if(d<.1)return;
    const r=.09+.114*rnd(i+.488);trees.put(x,y+.786*r,z,r,1.424*r,r,forest[i%5],i)
   });
   [mud,trees,trunks,leaves].forEach(o=>o.end())
  }
  function colorSide(mesh,k,x,z,y,hue,v){const c=col(hue);mesh.pos.setXYZ(k,x,y,z);mesh.colors.setXYZ(k,c.r*v,c.g*v,c.b*v)}
  if(city5){city(p);bridge(p,-1.086,1.133,-.238)}
  if(surge||key==='reach'){
   for(let j=0;j<4;j++){
    const x=-2.836+j*1.74,z=-1.86,y=value(x,z,-1)+.05;
    box(p,x,y+.148,z,.474,.468,.371,j%2?0xf0d395:0xe2c29d,.026);
    cylinder(p,x,y+.491,z,.002,.48,.31,j%2?0xaa593c:0x506576,4).rotation.y=pi/4;
    box(p,x,y+.169,z+.201,.115,.157,.021,0x355764,.008)
   }
  }
  if(restore){
   if(k===0)for(let v of [-1,1]){
    box(p,0,.599,.68*v,W,.455,.195,0xb5b4ac,.021);
    for(let j=0;j<17;j++)box(p,(j-8)*.451,.836,.68*v,.418,.031,.178,0xe9e7df,.005)
   }
   else if(k===2){
    const footpath=N(29,j=>{let x=j*.26-3.65;return [x,value(x,1.76,-1)+.018,1.76]});
    wire(p,footpath,.064,0xe3bd88)
   }
  }
  if(pebbles){
   N(21,i=>{
    const x=-3.27+i*.312,z=1.501+.32*sin(i*2.15),y=value(x,z,-1),r=.147+.176*rnd(i+.959);
    const o=globe(p,x,y+.253*r,z,1.366*r,.7*r,.939*r,plain(rockColor[i%6],.08,.42,{map:earthMap}));o.rotation.y=i
   })
  }
  if(key==='haven'){
   const reed=batch(p,new T.ConeGeometry(1,1,4),290);reed.begin();
   N(46,i=>{const x=7.21*rnd(i+.32)-3.52,z=point(x)+(width(x)+.046)*(i%2?1:-1);
    for(let j=0;j<6;j++)reed.put(x+.035*j,value(x,z,-1)+.132,z+.044*cos(j),.037,.242+.163*rnd(i+.37*j),.04,j%2?0x386c22:0x85ac36,i+j,.51*cos(j))
   });reed.end()
  }
  if(old)pin(p,'우각호',-.29,.554,-1.83,jade,.41,.45);
  if(scour)pin(p,['깎임','이동','쌓임'][k],[-2.37,-.162,2.114][k],level([-2.37,-.162,2.114][k])+.05,.18,rust,.608);
  const fallMist=lapse?plainDots(p,108):null;
  function flow(t){
   refresh(t);crown.begin();cargo.begin();
   const nFlow=narrow?202:curved?116:180, s=deep?1.187:narrow?.835:curved?.496:.361;
   for(let j=0;j<nFlow;j++){
    let x=W*(frac(rnd(j+.265)+s*t*(.456+rnd(j+.378)*.67))-.5), d=width(x),z=point(x)+d*(rnd(j+.382)-.5)*1.781;
    if(coast&&x>-.91&&delta)z=point(x)+(j%3-1)*(.142+1.41*ease(x,-1.65,2.806))+.17*(rnd(j+.39)-.5);
    let y=level(x);if(value(x,z,-1)>y+.017)continue;
    const r=.027+.074*rnd(j+.239),a=Math.atan2(point(x-.04)-point(x+.04),.08);
    crown.put(x,y+.027+.021*noise5(x*1.64,z*1.19)+.014*noise5(x,z),z,r,.011,.014,j%4===0?foam:deep?0xfde1b1:0x8dd9e7,a,(level(x+.046)-level(x-.046))/.092)
   }
   if(fallMist){
    fallMist.begin();N(108,j=>{const v=frac(j*.313+3*t),x=-1.426+v*.94,z=point(x)+.68*(rnd(j+.486)-.5),r=.016+.044*rnd(j+.761);fallMist.put(x,level(x)+.039+.106*sin(pi*v),z,r,r*1.88,r,j%3?0xbef3ff:0xf7ffff)});fallMist.end()
   }
   if(transporting||scour||swept||surge||island||q==='C12'||q==='P03'){
    const count=transporting||deep||scour?74:48;
    for(let j=0;j<count;j++){
     const span=scour?2.735:7.54,start=scour?-3.829+2.348*k:-3.78,
       v=scour&&k===2?min(1,t*.747+rnd(j+.536)*.712):frac(t*(deep?1.46:scour?.702:.676)+rnd(j+.536)),x=span*v+start,d=width(x);
     const z=point(x)+d*(rnd(j+.163)-.5)*(island?1.69:1.39);if(scour&&k===2&&v>=1)continue;
     const y=value(x,z,-1),a=level(x);
     if(y>a+.075)continue;
     const sz=(scour?.051:transporting?.047:.025)*(.74+.69*rnd(j+.533));
     cargo.put(x,max(y+.021,a+.036)+.024*sin(v*tau*6),z,sz*1.218,sz,sz,[0x8a491b,0xffca57,0xd48639][j%3],j+7*t)
    }
   }
   crown.end();cargo.end()
  }
  return flow
 }
 const items=new Map();
 animate=(t,p)=>{
  const [k,u]=mapFrame(t,p,sel),key=keys[k];
  if(!items.has(key)){const parent=group();items.set(key,[parent,stream(parent,key,k)])}
  title(k);
  items.forEach(([o,f],item)=>{o.visible=item===key;if(o.visible)f(u)})
 };
 }else if(q==='P01'||q==='P04'){
  const boats=q==='P04',W=7.91,D=4.41,nx=143,nz=88;
  lens(1.216,.78);angle=0;
  const fields=plane(root,W,D,nx,nz,terrainMat()),river=plane(root,W,D,nx,nz,plain(0xffffff,.13,.187,{vertexColors:true})),
    specks=plainDots(root,144),grain=grains(root,267),shrubs=grains(root,157,1);
  ridge(root,W,D,.278);
  const title=card(boats?['안쪽 물길','바깥쪽 물길','같은 힘으로 거슬러 오르기']:['처음 물길','좁아지는 목','남겨진 우각호'],0,2.43,indigo,.51);
  let phase=0,neck=0,dx=0,rx=0,start=0,step=-1;
  const waterfall=.374;
  const turn=z=>-1.275*sin(z*1.65);
  const current=(x,z)=>{
   if(boats)return abs(x-turn(z))-.755-.374*cos(z*1.65)**2;
   const bank=1.271+.074*sin(2*x);
   const gate=abs(x)<dx&&z>.51;
   const ox=abs(Math.hypot((z+.256)/1.412,x/rx)-1)*1.526-.268;
   let a=gate?max(ox,dx-abs(x)):ox;
   if(z>.352&&abs(x)<2.09)a=max(a,z-(1.291-.638*phase));
   const endz=-.256+1.412*sqrt(1-(dx/rx)**2),
     endx=dx+.061,
     dist=Math.hypot(abs(x)-endx,z-endz)-.258;
   const cut=abs(z-bank)-.287;
   const shoulder=max(abs(z-lerp(endz,bank,ease(abs(x),endx,endx+.91)))-.261,endx-abs(x));
   return min(a,dist+phase*.49,shoulder+phase*cl(1.7-abs(x))*.709,max(cut,endx*(1-1.48*phase)-abs(x)))
  };
  function drawShape(t){
   const g=boats?0:round(58*t);if(g===step)return;step=g;
   phase=ease(t,.686,.979);neck=ease(t,.035,.717);rx=1.748+.397*neck;
   dx=.983-.663*neck+.509*phase;
   start=Math.asin(dx/rx);
   const c=new T.Color();
   for(let j=0;j<fields.v;j++){
    const x=fields.pos.getX(j),z=fields.pos.getZ(j),wave=noise5(x,z),d=current(x,z)+.031*wave;
    const y=.366+.329*ease(d,-.028,.297)+.022*wave+.081*noise5(x*.61,z*.65)*ease(d,.184,.581)-.062*cl(-d*8);
    fields.pos.setY(j,y);
    c.copy(col(0xe6b66b)).lerp(col(boats?0x91ae55:0x70a049),ease(d,.133,.415)*.93)
     .lerp(col(0x597536),ease(d,.31,1.01)*(.35+wave*.36)).multiplyScalar(.941+.087*rnd(j)+.101*wave);
    fields.colors.setXYZ(j,c.r,c.g,c.b);
    c.copy(col(0x64cdd9)).lerp(col(0x006caa),cl(-d*(boats?1.18:2.71))*.894);
    if(boats)c.lerp(col(0x005980),cl((x-turn(z))*turn(z)*.66+.26));
    river.pos.setY(j,waterfall+.018*wave);river.colors.setXYZ(j,c.r,c.g,c.b)
   }
   fields.done();river.done();shrubs.begin();grain.begin();
   for(let i=0;i<434;i++){
    const x=(rnd(i+.47)-.5)*7.63,z=(rnd(i+.697)-.5)*4.09,d=current(x,z),r=.071+.113*rnd(i+.226);
    if(d>.47&&i%2===0&&(!boats||abs(x)>2.59))shrubs.put(x,.754+.038*noise5(x,z),z,r,r*1.71,r, [0x275e3b,0x6b922d,0x387d3a][i%3],i);
    if(d>.008&&d<.277)grain.put(x,.394+.32*ease(d,-.028,.297),z,.042,.043,.047,i%2?0xc09056:0x986239,i)
   }
   shrubs.end();grain.end()
  }
  const craft=(c)=>{
   const g=group();
   const hull=new T.Shape(); hull.moveTo(-.152,.279);hull.lineTo(.152,.279);hull.lineTo(.163,-.121);hull.quadraticCurveTo(.102,-.289,0,-.432);hull.quadraticCurveTo(-.122,-.27,-.163,-.121);hull.closePath();
   const geo=new T.ExtrudeGeometry(hull,{depth:.116,bevelThickness:.018,bevelSize:.018,bevelSegments:2});geo.rotateX(h);
   mesh(g,geo,c,0,.162,0);box(g,0,.17,.022,.255,.069,.338,0xfffbdf,.023);box(g,0,.238,-.012,.171,.082,.162,ink5,.022);
   box(g,0,.284,-.006,.18,.021,.162,c,.004);
   const blades=N(2,j=>{let s=(j*2-1),o=group(.137*s,.18,.067,g);
    line(o,[0,0,0],[s*.166,-.162,.022],0x744424,.019);box(o,s*.178,-.147,.02,.067,.037,.169,cream,.012);return o});
   g.go=(u,inside)=>{
    const z=1.885-u*(inside?3.781:2.482),offset=inside?-.346:.326,f=z=>turn(z)+offset*turn(z)/1.275;
    g.position.set(f(z),waterfall+.051+.014*sin(u*28),z);
    g.rotation.y=Math.atan2(f(z+.036)-f(z-.036),.072);
    blades.forEach((b,j)=>b.rotation.y=(j?1:-1)*sin(26*u)*.637)
   };
   return g
  };
  let inBoat,outBoat,spots=[];const trace=plainDots(root,74);
  if(boats){
   inBoat=craft(0xf15226);outBoat=craft(0x753fbd);
   for(const [s,x,z,c] of [['A',.41,-.99,jade],['B',2.167,-.99,rust],['C',-2.17,.99,rust],['D',-.41,.99,jade]]){
    spots.push(label(s,x,.623,z,root,.521,c))
   }
   label('강물 ↓',-3.17,.764,-1.54,root,.478,indigo);
   label('배 ↑',3.07,.764,1.593,root,.467,dark)
  }
  animate=(t,p)=>{
   const [k,u]=mapFrame(t,p),progress=(k+u)/3;title(k);drawShape(progress);
   specks.begin();
   if(boats){
    inBoat.visible=k!==1;outBoat.visible=k!==0;
    inBoat.go(u,true);outBoat.go(u,false);
    trace.begin();for(let j=0;j<33;j++){
     const z=1.884-j*.113;
     for(let a=0;a<2;a++){
      if((a===0&&k===1)||(a===1&&k===0)||j*.113>(a?2.482:3.781)*u)continue;
      const x=turn(z)*(1+(a?.326:-.346)/1.275);
      trace.put(x,.447,z,.037,.022,.036,a?0x8744cb:0xf36a16)
     }
    } trace.end();
    N(109,i=>{
     const offset=(rnd(i+.251)-.5)*1.341,rate=.77+.215*rnd(i+.148),
      z=(frac(rnd(i+.917)+rate*u)-.5)*D,x=turn(z)+offset,
      theta=Math.atan2(.142,turn(z+.071)-turn(z-.071));
     specks.put(x,.41,z,.071,.01,.017,0xd0fcff,-theta)
    })
   }else{
    N(130,i=>{
     let f=frac(rnd(i+.019)+u*.642),a=h+start+f*(tau-2*start),
       x=rx*cos(a),z=-.256+1.412*sin(a),yaw=Math.atan2(-1.412*cos(a),-rx*sin(a));
     if(i<49||phase>.485){
      x=(f-.5)*7.76;z=1.271+.074*sin(2*x);yaw=0
     }
     if(current(x,z)>.015)return;
     specks.put(x,.421,z+.195*(rnd(i+.381)-.5),.071,.014,.014,0xe1fcff,yaw)
    })
   }
   specks.end()
  };
 }else if(q==='P02'){
  lens(.326,1.504);angle=-.123;
  const wall=group(.56,0,-.623),sand=plain(0xb38354,0,.861,{map:earthMap}),crack=plain(0x70412a,0,.92);
  const rock=box(wall,0,1.634,0,5.064,3.13,1.68,sand,.211);
  for(let j=0;j<3;j++){
   let x=j===0?-2.694:j===1?2.757:3.033;
   const block=box(wall,x,1.27,0,.589,2.537,1.337,plain(0x90643f,0,.843,{map:earthMap}),.132);block.rotation.z=.101*sin(j+1)
  }
  for(let j=0;j<7;j++){
   let x=-2.17+j*.727;wire(wall,N(6,i=>[x+.099*sin(i*4+j),3.079-.153*i,.857]),.0155,crack)
  }
  function engrave(points,r=.024,c=crack){
   for(let i=1;i<points.length;i++)line(wall,[...points[i-1],.857],[...points[i],.857],c,r)
  }
  const animal=plain(0x573418,.024,.692);
  engrave([[-1.939,1.765],[-1.701,1.975],[-1.073,2.059],[-.658,1.96],[-.161,1.691],[.06,1.931],[.224,1.855],[.123,1.574],[.258,1.295],[.081,1.262],[-.148,1.471],[-.825,1.299],[-1.409,1.341],[-1.792,1.424],[-1.939,1.615],[-1.939,1.765]],.043,animal);
  engrave([[-1.347,1.574],[-.819,1.136],[-.646,1.229],[-.973,1.694]],.036,animal);
  engrave([[-1.908,1.61],[-1.484,1.631]],.032,animal);
  globe(wall,-1.577,1.807,.876,.079,.079,.031,animal);
  engrave([[.594,1.937],[1.507,1.97],[1.676,2.294],[1.974,2.225],[1.691,2.099],[1.491,1.689],[.549,1.678],[.594,1.937],[.438,2.082]],.039,animal);
  for(const x of [.64,.825,1.343,1.478])engrave([[x,1.681],[x-.075,1.272],[x+.009,1.15]],.03,animal);
  for(let i=0;i<2;i++){const x=1.694+i*.064;engrave([[x,2.249],[x-.176+.324*i,2.539],[x-.174+.362*i,2.755]],.029,animal)}
  for(let k=0;k<2;k++)engrave([[-2.135,1.059-.326*k],[-1.097,.87-.284*k],[-.556,1.008-.311*k],[-.095,.756-.214*k],[1.095,.921-.19*k],[2.056,.742-.236*k]],.027);
  const dam=group(-3.16,0,-.223);
  box(dam,0,1.603,.03,.651,3.201,3.345,0x7d908e,.079);box(dam,0,3.237,.039,.857,.148,3.49,beam5,.042);
  for(let i=0;i<10;i++)box(dam,0,3.402,-1.496+i*.333,.037,.31,.031,ink5,0);
  line(dam,[0,3.535,-1.61],[0,3.535,1.68],steel5,.031);
  const mass=box(root,.473,.12,1.199,6.889,1,1.98,plain(0x1182a2,.08,.19,{transparent:true,opacity:.515,depthWrite:false}),.026);
  const lake5=plane(root,6.883,1.921,91,21,matWater(0x278ea8,.83),0);lake5.obj.position.set(.473,0,1.172);lake5.obj.renderOrder=3;
  const level=card(['물 위에 드러난 암각화','물이 차오른 암각화'],.33,2.275,dark,.51);
  const sparks=plainDots(root,86);
  animate=(t,p)=>{
   const [k,u]=mapFrame(t,p,[0,1,1]);level(k);
   const y=k===1?.477+2.134*ease(u,.026,.811):.351+.129*u;
   mass.scale.y=y;mass.position.y=y/2;
   let pos=lake5.pos;for(let i=0;i<lake5.v;i++)pos.setY(i,y+.032*sin(pos.getX(i)*4.273+u*14)+.022*sin(11*pos.getZ(i)+u*7.7));
   lake5.done();sparks.begin();
   for(let i=0;i<86;i++){
    let x=-2.82+6.514*frac(rnd(i+.112)+u*.928),z=.282+rnd(i+.876)*1.775;
    sparks.put(x,y+.05+.03*sin(x*4.273+u*14),z,.115,.011,.016,i%4===0?0x94d6e2:0xcaf7fa)
   }
   sparks.end()
  };
 }else if(q==='C08'){
  lens(.38,1.405);angle=0;
  const tag=card(['강바닥의 경사 · 급함','강바닥의 경사 · 완만함'],0,2.447,indigo,.506);
  function section(g,up){
   const w=up?.948:2.684,rock=plain(0xb27942,.024,.885),water=matWater(0x1f98c6),arrow5=new T.MeshBasicMaterial({color:0xf79515});
   function cross(fn,lo,hi,z,d,mat,axis=0){
    const s=new T.Shape();
    s.moveTo(lo,axis);for(let i=0;i<=70;i++){const x=lerp(lo,hi,i/70);s.lineTo(x,fn(x))}
    s.lineTo(hi,axis);s.closePath();
    return mesh(g,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),mat,0,0,z)
   }
   const bed=x=>1.287+(up?.212:.036)*(3.68-x);
   cross(x=>bed(x)+.246,-3.715,3.715,-1.837,1.333,rock);
   cross(x=>bed(x)+.339,-3.715,3.715,-1.632,.939,water,.664);
   cross(x=>bed(x)+.212,-3.715,3.715,-.592,.104,rock);
   arrow(g,[-2.581,bed(-2.581)+.757,-.649],[2.728,bed(2.728)+.757,-.649],arrow5,.045);
   const y=1.073,F=x=>y-(up?.924:.518)*(1-(abs(x)/w)**(up?.556:2)),edge=x=>y+.322*ease(abs(x),w,3.643);
   cross(x=>abs(x)<w?F(x):edge(x),-3.77,3.77,.186,1.838,rock);
   const wet=new T.Shape();wet.moveTo(-w,y);
   for(let i=0;i<=82;i++){const x=lerp(-w,w,i/82);wet.lineTo(x,F(x)+.009)}
   wet.lineTo(w,y);wet.closePath();
   mesh(g,new T.ExtrudeGeometry(wet,{depth:1.823,bevelEnabled:false}),water,0,0,.216);
   for(let k of [-1,1]){
    arrow(g,[0,y+.174,2.095],[k*w,y+.174,2.095],arrow5,.044);
    line(g,[k*w,y-.038,2.079],[k*w,y+.39,2.079],ink5,.023)
   }
   label(up?'좁은 강폭':'넓은 강폭',0,y+.699,2.148,g,.5,jade);
   const dots=plainDots(g,74);
   return u=>{
    dots.begin();for(let i=0;i<69;i++){
     const x=(frac(rnd(i+.465)+u*(up?1.091:.386))-.5)*7.302,z=-1.572+.822*rnd(i+.621);
     dots.put(x,bed(x)+.352,z,.095,.014,.019,0xd3fdff,0,up?-.21:-.036)
    } dots.end()
   }
  }
  const panels=N(2,i=>{const g=group();return [g,section(g,!i)]});
  animate=(t,p)=>{const [k,u]=mapFrame(t,p,[0,1,1]);tag(k);panels.forEach(([g,f],i)=>{g.visible=k===i;if(k===i)f(u)})}
 }else throw Error(id);
 const run=animate;
 animate=(t,p)=>{hud.quaternion.setFromEuler(new T.Euler(tilt,angle,0,'YXZ')).invert();run(min(3,max(t,0)),p)}
} else

if(id.startsWith('u6-')){
 const q=id.slice(3),min=Math.min,max=Math.max,abs=Math.abs,exp=Math.exp,round=Math.round,sqrt=Math.sqrt,
   N=(n,f)=>Array.from({length:n},(_,j)=>f(j)),cl=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t,
   frac=x=>x-Math.floor(x),rnd=x=>frac(sin(123.41*x+963.44)*17331.412),
   V=(x,y,z)=>new T.Vector3(x,y,z),tau=2*pi,ink5=0x194662,orange=0xf69c2b,cream=0xffedc3,snow=0xf4ffff,
   blue5=0x167aa4,emerald=0x007e65,dark='#183e55',jade='#006859',rust='#974522',indigo='#19568e';
 const palette=new Map, col=c=>{if(!palette.has(c))palette.set(c,new T.Color(c));return palette.get(c)};
 const cyl=(p,x,y,z,r,len,c,n=28)=>cylinder(p,x,y,z,r,r,len,c,n);
 const globe=(p,x,y,z,a,b,d,m)=>{const o=mesh(p,new T.SphereGeometry(1,18,12),m,x,y,z);o.scale.set(a,b,d);return o};
 const hoop=(p,x,y,z,r,d,m)=>{const o=ring(p,x,y,z,r,d,m);o.rotation.x=h;return o};
 const top=(p,x,y,z,w,l,m)=>{const o=mesh(p,new T.PlaneGeometry(w,l),m,x,y,z);o.rotation.x=-h;return o};
 const matWater=(c=0x259ac2,a=1)=>new T.MeshPhysicalMaterial({color:c,roughness:.19,metalness:.08,clearcoat:.74,clearcoatRoughness:.14,side:T.DoubleSide,...(a<1?{transparent:true,depthWrite:false,opacity:a}:{})});
 const dry=plain(0xc08a51,0,.86),steel5=plain(0x95b8c4,.45,.28),chalk=plain(0xe8f0ed,.02,.48),beam5=plain(0x38566a,.23,.34);
 // Reusable instanced crystals, ash, ejecta and tree layers. One draw per material, stable on seek.
 function batch(p,type,count,mat=plain(white,.02,.79)){
  const o=add(p,new T.InstancedMesh(type,mat,count)),d=new T.Object3D();
  o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  o.begin=()=>o.count=0;
  o.put=(x,y,z,a,b,c,color,rot=0,roll=0)=>{
    if(o.count>=count)return;
    d.position.set(x,y,z);d.scale.set(a,b,c);d.rotation.set(0,rot,roll,'YXZ');d.updateMatrix();
    o.setMatrixAt(o.count,d.matrix);o.setColorAt(o.count,col(color));o.count++
  };
  o.end=()=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true};
  return o
 }
 const grains=(p,n,detail=0,m)=>batch(p,new T.IcosahedronGeometry(1,detail),n,m);
 const plainDots=(p,n)=>grains(p,n,0,new T.MeshBasicMaterial({color:0xffffff}));
 function arrow(p,a,b,c=0xffaa22,r=.05){
  const A=V(...a),D=V(...b).sub(A),l=D.length(),g=group(...a,p),s=min(.32,l*.37);
  g.quaternion.setFromUnitVectors(V(0,1,0),D.normalize());
  cyl(g,0,(l-s)/2,0,r,l-s,c,12);cylinder(g,0,l-s/2,0,.002,r*2.88,s,c,18);return g
 }
 let pitch=.66,cy=.98;angle=0;
 function lens(a,y){pitch=a;cy=y;camera(a,y)}
 const hud=group();
 function card(rows,x=0,y=2.42,c=dark,size=.51){
  const a=rows.map((s,i)=>label(s,x,cy+y*cos(pitch),-y*sin(pitch),hud,size,Array.isArray(c)?c[i]:c));
  return i=>a.forEach((v,j)=>v.visible=j===i)
 }
 function pin(p,s,x,y,z,c=dark,off=.58,sz=.5){
  const g=group(x,y,z,p);
  line(g,[0,0,0],[0,off,0],cream,.024);globe(g,0,0,0,.076,.076,.076,orange);label(s,0,off+.177,0,g,sz,c);return g
 }
 const mapFrame=(t,p,order=[0,1,2])=>{
  const use=Number.isInteger(p)&&p>=0, i=use?p:order[min(2,Math.floor(t))],a=order.indexOf(i), b=order.lastIndexOf(i);
  return [i,cl(use?t/3:(t-a)/(b+1-a)),use]
 };
 const noise5=(x,z)=>.32*sin(2.3*x+z*1.4)+.24*sin(3.5*z-1.9*x)+.24*sin(6.1*x+z*5.2)+.13*sin(8.1*z-5.7*x)+.07*sin(22.7*x+14.3*z);
 // Fine mineral speckling is generated once for each active stage, not on each tick.
 const earthMap=texture(512,256,c=>{
  c.fillStyle='#efeee6';c.fillRect(0,0,512,256);
  for(let j=0;j<22000;j++){
   let r=.4+1.63*rnd(j+78);c.fillStyle=['#38261766','#55582d56','#34242f29','#ffffffce','#a8814f53'][j%5];
   c.fillRect(rnd(j)*512,rnd(j-453)*256,r,r)
  }
 });
 const terrainMat=()=>plain(0xffffff,0,.91,{vertexColors:true,map:earthMap,side:T.DoubleSide});
 function plane(p,w,d,n,m,material,nc=3){
  const g=new T.PlaneGeometry(w,d,n,m);g.rotateX(-h);
  const v=(n+1)*(m+1); if(nc)g.setAttribute('color',new T.BufferAttribute(new Float32Array(v*nc),nc));
  const obj=mesh(p,g,material,0,0,0);obj.frustumCulled=false;
  const pos=g.attributes.position,colors=g.attributes.color;
  return {obj,pos,colors,g,n,m,v,done(normal=true){pos.needsUpdate=true;if(colors)colors.needsUpdate=true;if(normal)g.computeVertexNormals()}}
 }
 function ridge(p,w,d,y,soil=0xb47747){
  box(p,0,y*.5,0,w,y,d,plain(soil,0,.88,{map:earthMap}),.05);
  box(p,0,y*.34,0,w+.009,.049,d+.007,0xdfac72,.009);
  box(p,0,y*.66,0,w+.007,.023,d+.006,0x825030,.006)
 }

 const flint=plain(0x605954,.06,.79,{map:earthMap}),sandstone=plain(0xc39e7e,.04,.82,{map:earthMap}),wood=plain(0xc88039,.08,.46,{map:earthMap});
 const glow=(c=0xff5014,e=0xe62903,v=1.22)=>plain(c,.04,.24,{emissive:e,emissiveIntensity:v,side:T.DoubleSide});
 const basalt=plain(0x343540,.09,.76,{map:earthMap}),lava=glow(),lavaCore=glow(0xffbd23,0xff7504,.9);
 const labels={
 C01:['분출하는 화산','물 없는 분화구','분화구 호수'],C02:['화산의 분출','분화구에 생긴 호수','두 판의 충돌'],
 C03:['화산 가스 · 기체','용암 · 액체','화산재와 암석 조각 · 고체'],
 C04:['가열하기 전 · 단면','가열하는 동안','식은 뒤'],C05:['안에서 녹은 물질','흘러나온 물질','식어서 굳은 물질'],
 C06:['현무암 · 화성암','화강암 · 화성암'],C07:['지표 가까이','땅속 깊은 곳'],C08:['화강암의 색깔','화강암의 알갱이','현무암과 비교'],
 C09:['공기에 퍼지는 화산재','마을 위에 쌓인 재','오랜 시간이 지난 뒤'],
 C10:['갈라진 도로','훼손된 석탑','기울어진 집'],C11:['흔들릴 때 · 책상 아래','멈춘 뒤 · 계단으로','운동장에서 안내 듣기'],
 P01:['점성이 큰 용암','점성이 작은 용암','같은 시간 동안 비교'],P02:['빠른 냉각 · 현무암','느린 냉각 · 화강암'],P03:['흔들릴 때 · 머리와 몸 보호','멈춘 뒤 · 계단으로 대피'],
 P04:['일본 동쪽 해역','일본 서쪽 해역','해안에서 높은 곳으로'],F01:['그렝이 공법','동틀돌'],F02:['아래가 넓은 몸통','아래쪽을 채운 돌과 흙','우물 정(井)자 모양'],F03:['생수와 비상식량','손전등과 라디오','담요와 구급용품']
 }[q];
 function activations(where,s,a,b){const o=card(s,a,b,indigo,.48);return k=>o(where===k?0:-1)}
 let draw;
 function show(p,list,k){list.forEach((o,i)=>o.visible=k===i)}
 function island(p,w=7.35,d=3.6,height=.38,grass=0x86b55c){
   ridge(p,w,d,height);box(p,0,height+.03,0,w+.002,.094,d+.001,plain(grass,0,.9,{map:earthMap}),.038);
 }
 function tree(p,x,y,z,size=1){
  const g=group(x,y,z,p);g.scale.setScalar(size);cylinder(g,0,.25,0,.043,.071,.5,wood,9);
  for(let j=0;j<3;j++){const n=mesh(g,new T.IcosahedronGeometry(.23,1),[0x426f35,0x629442,0x94b94f][j],.1*cos(j*3),.43+.129*j,.07*sin(3*j));n.scale.y=1.24}return g
 }
 function waves(s){return exp(-4.6*s)*sin(35*s)}
 function cone(p,options={}){
  const {R=3.15,H=2.56,vent=.42,green=false,dome=false,ice=false,depth=.76}=options;
  const g=group(0,0,0,p),A=112,B=45,verts=[],uv=[],colors=[],ix=[];
  const side=t=>dome?H*sqrt(max(0,1-t*t)):H*(1-t)**(ice?.89:1.26);
  for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){
    let a=tau*i/A,t=(j-6)/(B-6),r=t<0?vent*(1+t):vent+t*(R-vent),y=t<0?H+min(.64,H*.48)*t:side(t);
    const amt=.5*sin(a*11+t*.52)+.2*sin(a*19-t*4)+.27*sin(a*41+t*7)+.6*sin(a*5+t*2)+.22*noise5(a,t*6.3);
    const crests=min(1,r*5)*(1-.81*max(0,t)); y+=crests*(amt*.071+.08*sin(4*a)+.025*noise5(r*4,a*2));r*=1+amt*.08;
    const c=col(green?0x82ae43:0x5a5553).clone().lerp(col(green?0x385531:0xab7963),cl(.46+amt*.33-.26*noise5(a,t)));
    if(ice&&y>H*(.51+.14*sin(5*a+.6)+.12*sin(22*a)))c.lerp(col(0xeefbff),.9);
    if(t<0)c.lerp(col(0x342f32),cl(-t*1.4));
    if(!green&&t>.6)c.lerp(col(0x69894b),cl((t-.6)*2.03));
    verts.push(r*cos(a),max(-.026,y),r*sin(a));colors.push(c.r,c.g,c.b);uv.push(i/A,j/B);
    let m=i+j*(A+1);if(i<A&&j<B)ix.push(m,m+1,m+A+1,m+1,m+A+2,m+A+1)
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ix);geom.computeVertexNormals();
  mesh(g,geom,terrainMat(),0,0,0);
  g.scale.z=depth;return {g,side,R,H,vent}
 }
 function eruption(v,kind=0){
  const {g,H,R,vent,side}=v;
  const hot=globe(g,0,H-.056,0,vent*1.08,.14,vent*1.06,lavaCore);
  const magma=globe(g,0,H+.024,0,.68*vent,.165,.68*vent,lava);
  const streams=N(5,j=>{
   const pts=N(80,i=>{const t=i/79,a=.49+j*.53+.045*sin(t*11+j)+.071*sin(t*4.1+j),r=lerp(vent*.63,R*.88,t);
    return V(r*cos(a),side(cl((r-vent)/(R-vent)))+.073+.055*sin(10*r),r*sin(a))});
   const path=new T.CatmullRomCurve3(pts),f=(r,c)=>mesh(g,new T.TubeGeometry(path,80,r,8,false),c,0,0,0),a=f(.063+.051*rnd(j),lava),b=f(.029,lavaCore);b.position.y=.073;return [a,b]
  });
  const rocks=grains(g,49,0),mist=grains(g,113,1,plain(white,.008,.87)),ash=plainDots(g,370);
  return (u,signal=1)=>{
   const t=ease(u,.02,.44);hot.visible=signal!==1&&signal!==3;magma.visible=hot.visible;magma.scale.y=.17*t*(1+.17*sin(u*24));
   streams.forEach((a,j)=>a.forEach(o=>{o.visible=signal===0||signal===2;o.geometry.setDrawRange(0,round(80*cl(ease(u,.025+j*.02,.87)*(.53+.43*rnd(j+3))))*8*6)}));
   rocks.begin();mist.begin();ash.begin();
   if(signal!==2){
    N(signal===1?43:86,i=>{const f=frac(u*.72+rnd(i+7)),a=rnd(i)*tau,r= (.08+.52*f)*rnd(i+63),b=(.084+.27*f)*(.53+rnd(i+4)*.58),dx=f**2*(kind===1?1.44:1.04);
     if(f<=u*1.9)mist.put(dx+r*cos(a),H+.12+f*(kind===1?1.95:1.49),r*sin(a),b*1.18,b,b,[0x9ea4ab,0xc5ccd0,0xb4c1c7,0x75828f][i%4],f)
    });
   }
   if(signal===3||signal===0){
    N(41,i=>{const a=rnd(3*i+7)*tau,f=frac(u*1.29+rnd(i+65)),r=f*(.84+rnd(i+91)*2.14),b=(.028+.089*rnd(i+23))*(signal===3?1.18:.78);
     if(f<=u*1.9)rocks.put(cos(a)*r,H+.008+f*(5.5+1.72*rnd(i+116)-7.25*f),sin(a)*r,b*1.4,b,b,i%4?0x583d36:0xff8129,5*f,i+f)
    });
    N(signal===3?342:83,i=>{const f=frac(u*.42+rnd(i+24)),b=.011+rnd(i)*.014;
     if(f<=u*1.6)ash.put((rnd(i-42)-.23)*3.2*f,H+.14+2.11*f*(.67+.4*rnd(i+244))-1.1*f*f,(rnd(i+236)-.5)*f*2.5,b,b,b,0x5a4d45,i)
    })
   }
   rocks.end();mist.end();ash.end()
  }
 }
 function summit(p,H,r){
  const lake=cyl(p,0,H-.177,0,r*.78,.103,matWater(0x278cb0));
  const rings=N(3,i=>hoop(p,.08,H-.119,0,r*(.19+.12*i),.01,0x8bdff5));
  return u=>{lake.visible=u>.01;lake.position.y=H-.58+.41*ease(u);lake.scale.x=lake.scale.z=.24+.76*ease(u);rings.forEach((a,i)=>{a.visible=u>.77;a.scale.setScalar(.8+.11*sin(15*u+i))})}
 }

 function villageHouse(p,x,y,z,s=1,dark=false){
  // Scaled and detailed roof, wall, and window from the house in docssam1/lete-on
  // science-lab/scenes/quake-layers.js, blob 2b544ebcfed110786e7418659cc60e9fbefd9267.
  const g=group(x,y,z,p);g.scale.setScalar(s);
  box(g,0,.25,0,.62,.5,.56,dark?0xf3efe6:0xf6e7cf,.03);
  const roof=cylinder(g,0,.666,0,.004,.53,.343,dark?0x325576:0xb44828,4);roof.rotation.y=pi/4;
  box(g,-.13,.273,.286,.181,.154,.024,0x47769a,.011);box(g,.126,.158,.289,.14,.31,.023,wood,.012);
  N(2,i=>box(g,.31,.292,.13-i*.256,.017,.172,.128,0x39648c,.011));
  box(g,-.13,.272,.301,.017,.16,.01,chalk,.001);box(g,-.13,.272,.301,.18,.017,.01,chalk,.001);
  return g
 }
 const sway=(u,f=1)=>.078*sin(u*47*f)*sin(pi*u)**2;
 if(['C01','C02','C03','P01'].includes(q)){
  let gas=q==='C03',classic=q==='C01',mount=q==='C02',sticky=q==='P01';
  lens(sticky?.38:gas?.29:.57,sticky?1.2:gas?1.87:1.42);angle=-.092;
  const rig=group(0,.22,0);island(root,7.44,3.96,.148,0x87ad5c);
  if(sticky){
   const set=N(2,i=>{let obj=group(0,0,0,rig),v=cone(obj,{H:i?1.29:3.05,R:i?3.22:1.93,vent:i?.29:.246,dome:!i,depth:i?.54:.92});
    const flow=eruption(v);return {v,flow,obj}
   });
   const plates=group(0,.04,0),fluid=N(2,i=>{
     const g=group(0,2.141-1.015*i,0,plates);g.rotation.z=-.244;
     if(i===1)for(let d of [-1,1]){const height=.85-d*.512;box(plates,d*2.089,.194+height*.5,.038,.124,height,.733,beam5);box(plates,d*2.089,height+.741,-.414,.085,1.062,.436,steel5)}
     box(g,0,0,0,5.942,.099,.968,0xc7d7da,.044);
     for(let s of [-1,1])box(g,0,.092,s*.471,5.957,.166,.072,chalk,.031);
     N(9,j=>box(g,-2.16+j*.54,.152,.51,.028,.093,.021,0x437189,.003));
     const f=globe(g,-2.18,.162,0,.403,.191,.309,matWater(i?0x008fd8:0xeb870a));
     label(i?'물':'꿀',-3.44,2.728-i*1.119,0,plates,.47,i?indigo:rust);return f
   });
   const note=card(['급한 경사 · 산방산','완만한 경사 · 한라산'],0,-2.21,jade,.51);
   draw=(k,u)=>{note(k);plates.visible=k===2;rig.visible=k!==2;fluid.forEach((n,i)=>{let a=ease(u,.01,.937);n.position.x=-2.2+a*(i?4.419:1.13);n.scale.x=.403*(1+(i?.46:.18)*a);n.scale.y=.191*.403/n.scale.x});set.forEach(({flow,v,obj},i)=>{obj.visible=i===k;if(i!==k)return;let a=ease(u,.02,.9);obj.scale.set(.32+a*.68,.2+.8*sqrt(a),.32+a*.68);flow(u,2)})}
  }else{
   const peak=cone(rig,{H:gas?1.82:2.12,R:3.23,vent:gas?.43:.299,depth:.61}),erupt=eruption(peak,gas?1:0);
   if(gas){
    const hazard=card(['기체의 퍼짐을 나타낸 모형','지표에서 흐르는 용암','고운 가루와 큰 조각'],0,-2.17,jade,.46);
    draw=(k,u)=>{hazard(k);erupt(u,k+1)}
   }else{
    const dormant=cone(rig,{H:2.21,R:3.08,vent:1.24,green:classic,ice:mount,depth:.68}),water=summit(dormant.g,2.21,1.24);
    let ridges=[];
    if(mount)ridges=N(7,i=>{let g=group((i-3)*.927,0,((i*3)%7-3)*.229,rig),v=cone(g,{H:[1.5,1.69,2.41,3.1,2.14,2.34,1.47][i],R:1.02,ice:true,vent:0,depth:.93});return g});
    const tag=card(['마욘산처럼','백두산 천지처럼','에베레스트산처럼'],0,-2.2,indigo,.51);
    const arrows=mount?[-1,1].map(i=>arrow(rig,[3.44*i,.37,1.49],[1.99*i,.37,1.49],0xffae18,.074)):[];
    draw=(k,u)=>{tag(mount?k:-1);peak.g.visible=k===0;dormant.g.visible=k!==0&&(!mount||k===1);
     if(k===0)erupt(u*.91,0);dormant.g.rotation.y=.34*ease(u);water(mount||k===2?u:0);
     ridges.forEach(g=>{g.visible=k===2;g.scale.y=.47+.53*ease(u)});arrows.forEach((a,i)=>{a.visible=k===2;a.position.x=(i?1:-1)*(3.85-.82*ease(u))})}
   }
  }
 }else if(['C04','C05'].includes(q)){
 // Adapted wrinkled foil, progressive mallow ribbons and cooling from docssam1/science-lab-site
 // science-lab/v2/lab-volcano3d.js, blob a94fb2de00ab9900f53a5fc2d572290c04500565.
 lens(.305,1.56);angle=-.14;const pair=q==='C05',THREE=T,A=group(pair?-2.06:0,.41,0);
 A.scale.setScalar(pair?2.41:3.07);
 const foilTray=plain(0xa3a5ac,.93,.34);
 const burner=group(0,-.41,0,A);burner.scale.setScalar(1/(pair?2.41:3.07));burner.position.y=-.41/(pair?2.41:3.07);
 const w=pair?3.7:5.3; box(burner,0,.155,0,w,.296,3.13,0x425368,.126);box(burner,0,.25,0,w-.12,.217,3.03,0x182433,.08);
 const power=globe(burner,w*.38,.21,1.51,.097,.056,.024,lava),knob=cyl(burner,0,.2,1.59,.186,.2,steel5);knob.rotation.x=h;
 const ringY=.012;
 cyl(A,0,.01,0,.74,.045,foilTray);hoop(A,0,.066,0,.72,.021,metal());
 const crumple = (geo, amp, h0, h1) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 1e-4) continue;
    const a = Math.atan2(z, x), h = (y - h0) / (h1 - h0), f = 1 + amp * (0.55 * Math.sin(a * 9 + h * 5) + 0.35 * Math.sin(a * 23 - h * 11 + 1) + 0.25 * Math.sin(a * 41 + h * 19 + 2));
    p.setXYZ(i, x * f, y + amp * 0.2 * Math.sin(a * 17 + h * 7), z * f); } geo.computeVertexNormals(); return geo; };
  const foilMat = new THREE.MeshStandardMaterial({ color: 0xe3e6e9, roughness: 0.24, metalness: 1, side: THREE.DoubleSide });
 const foil=group(0,.028,0,A),shell=mesh(foil,crumple(new T.CylinderGeometry(.1,.55,.75,96,16,true),.06,-.375,.375),foilMat,0,.375,0);
 const cut=mesh(foil,crumple(new T.CylinderGeometry(.10,.55,.75,76,16,true,.93,tau-1.86),.055,-.375,.375),foilMat,0,.375,0);
 const contents=group(0,0,0,foil);
 N(9,i=>{const o=cyl(contents,.21*cos(2.4*i)*(1-i/12),.11+.053*i,.21*sin(2.4*i)*(1-i/12),.102,.174,plain(i%3?0xffcfbe:0xb22226,.0,.6),18);o.rotation.z=i*.78});
 const puddle=globe(foil,0,.159,0,.413,.166,.405,plain(0xdc2932,.07,.18)),crater=cyl(foil,0,.722,0,.115,.024,flint);
 const FOIL_Y = ringY + 0.02, CONE = (y) => 0.55 - 0.45 * (y / 0.75);    // 포일 원뿔 반지름(높이 y에서)
  const flowM = new THREE.MeshPhysicalMaterial({ color: 0xf42426, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, emissive: 0xff4909, emissiveIntensity: 0.3, sheen: 0.4, sheenColor: new THREE.Color(0xffe2cf) });
  const ROWS = 48, COLS = 10;
  const makeFlow = (a0, wob, len) => {
    const pos = new Float32Array(ROWS * (COLS + 1) * 3), idx = [], P = [], N = [];
    const at = (s) => { const onCone = s < 0.78, y = onCone ? 0.73 - (s / 0.78) * 0.71 : 0.015, a = a0 + wob * Math.sin(s * 7.5) + wob * 0.4 * Math.sin(s * 17 + a0);
      const r = onCone ? CONE(y) + 0.012 : CONE(0) + 0.03 + (s - 0.78) / 0.22 * len; return [Math.cos(a) * r, FOIL_Y + y + .016, Math.sin(a) * r, a, onCone]; };
    for (let i = 0; i < ROWS; i++) { const s = i / (ROWS - 1), [x, y, z, a, onCone] = at(s); P.push(new THREE.Vector3(x, y, z));
      N.push(onCone ? new THREE.Vector3(Math.cos(a), 0.6, Math.sin(a)).normalize() : new THREE.Vector3(0, 1, 0)); }
    const T3 = new THREE.Vector3(), B3 = new THREE.Vector3(), N3 = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < ROWS; i++) {
      const s = i / (ROWS - 1); T3.subVectors(P[Math.min(ROWS - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
      B3.crossVectors(T3, N[i]).normalize(); N3.crossVectors(B3, T3).normalize();
      const w = (0.045 + 0.03 * s + (s > 0.78 ? (s - 0.78) * 0.35 : 0)) * (1 + 0.18 * Math.sin(s * 23 + a0 * 5)), h = 0.028 + 0.012 * Math.sin(s * 11 + a0);
      for (let j = 0; j <= COLS; j++) { const th = (j / COLS) * Math.PI; v.copy(P[i]).addScaledVector(B3, Math.cos(th) * w).addScaledVector(N3, Math.sin(th) * h - 0.004); pos.set([v.x, v.y, v.z], (i * (COLS + 1) + j) * 3); }
    }
    for (let i = 0; i < ROWS - 1; i++) for (let j = 0; j < COLS; j++) { const q = i * (COLS + 1) + j; idx.push(q, q + COLS + 1, q + 1, q + 1, q + COLS + 1, q + COLS + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); geo.setDrawRange(0, 0);
    const m = new THREE.Mesh(geo, flowM); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    const head = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), flowM); head.castShadow = true; head.visible = false;
    m.userData.set = (f) => { const rows = Math.round(Math.max(0, Math.min(1, f)) * (ROWS - 1)); geo.setDrawRange(0, rows * COLS * 6); head.visible = rows > 0;
      if (rows > 0) { const i = rows, s = i / (ROWS - 1), w = 0.05 + 0.03 * s; head.position.copy(P[i]).addScaledVector(N[i], 0.006); head.scale.set(w * 1.05, 0.03, w * 1.05); head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), N[i]); } };
    A.add(m, head); return m;
  };
  const flows = [makeFlow(0.15, 0.09, 0.092), makeFlow(1.5, 0.07, 0.079), makeFlow(-1.35, 0.06, 0.1)];
 flowM.side=T.DoubleSide;
 const foam=globe(foil,0,.739,0,.124,.071,.13,flowM),puffs=grains(foil,36,1,plain(white,0,.83,{transparent:true,opacity:.46,depthWrite:false})),flecks=grains(foil,17);
 const top1=card(['녹은 마시멜로','흐르는 마시멜로','굳은 마시멜로'],-2.11,-2.16,rust,.452),top2=card(['마그마','용암','암석'],2.06,-2.16,indigo,.47);
 let natural;
 if(pair){
  const right=group(2.03,.032,.03);ridge(right,3.46,2.68,.721);const v=cone(group(0,.72,-.15,right),{R:1.705,H:1.69,vent:.284}),e=eruption(v);
  const reservoir=globe(right,0,.36,1.366,.68,.239,.111,lava);
  wire(right,[[0,.37,1.38],[0,.63,1.36],[0,.79,1.26],[0,1.11,1.04],[0,1.71,.697],[0,2.4,.061]],.071,lavaCore);
  natural=(k,u)=>{reservoir.scale.x=.58+.15*sin(u*4);e(k===0?0:k===2?1:u,2);
   lava.color.setHex(k===2?0x443d39:0xfd4413);lava.emissiveIntensity=k===2?0:1.1;lavaCore.emissiveIntensity=k===2?0:.93;lavaCore.color.setHex(k===2?0x343539:0xffab24);
   reservoir.visible=k===0;right.children.at(-1).visible=k===0}
 }
 draw=(k,u)=>{
   let flow=k===0?0:k===1?ease(u,.12,.98):1,cold=k===2?ease(u):0,active=k===1;
   power.visible=active||pair&&k===0;shell.visible=k!==0;cut.visible=k===0;
   contents.visible=k===0&&!pair;contents.rotation.y=u*.72;puddle.visible=k!==0||pair;puddle.scale.y=.13+.04*sin(u*3.4);
   flows.forEach((o,i)=>o.userData.set((flow-i*.116)*(1+i*.22)));
   flowM.color.copy(col(0xf62e2b)).lerp(col(0x9a3020),cold);flowM.emissiveIntensity=.21*(1-cold);flowM.roughness=.14+.68*cold;flowM.clearcoat=1-.83*cold;
   foam.visible=k!==0;foam.scale.y=.047+flow*.054+.024*sin(u*16)*(1-cold);
   puffs.begin();flecks.begin();
   if(active)N(32,i=>{let f=frac(rnd(i)+u*.8),a=i*2.4,r=.033*f+.023;
    puffs.put(.128*f*cos(a)+f*.12,.774+f*.396,.12*f*sin(a),r,r*1.23,r,0x7d8287,i);
    if(i%2===1)flecks.put(f*.55*cos(a),.822+f*(1.04-1.39*f),f*.55*sin(a),.022,.024,.022,0xff2320,i)});
   puffs.end();flecks.end();top1(pair?k:-1);top2(pair?k:-1);if(natural)natural(k,u)
 }
 }else if(['C06','C07','C08','P02'].includes(q)){
 lens(.32,1.23);angle=-.112;
 // Procedural samples. The grain sizes are qualitative, with distinct mineral mixes.
 function specimen(granite){
  const g=group(),geo=new T.SphereGeometry(1,132,75),a=geo.attributes.position,n=new T.Vector3(),vals=[];
  const holes=granite?[]:N(176,i=>{let y=rnd(i*5)*2-1,r=sqrt(1-y*y);return [r*cos(i*2.399),y,r*sin(i*2.399),.039+.097*rnd(i+.24)**1.75]});
  const mineral=texture(640,384,c=>{
   c.fillStyle=granite?'#dedddd':'#57565a';c.fillRect(0,0,640,384);
   const m=granite?20:4;
   for(let i=0;i<(granite?1500:24000);i++){
    let x=640*rnd(i+3.7),y=384*rnd(i-.07),r=m*(.14+.75*rnd(.29*i)),l=r*(.41+1.06*rnd(i)),angle=i*.89;
    c.fillStyle=granite?['#191b23','#777e87','#f8f8f5','#e5c0aa','#c8c8c7','#f3e3ce','#e8ebed','#33343a','#a0a2a2','#f6ede6'][i%10]:['#2f2f34','#616061','#55575b','#383636','#757373','#3f4143'][i%6];
    c.beginPath();
    for(let j=0;j<8;j++){const t=j*.785,b=(.68+.46*rnd(i+37*j)),v=l*b*cos(t),w=r*b*sin(t);c.lineTo(x+v*cos(angle)+w*sin(angle),y+w*cos(angle)-v*sin(angle))}c.closePath();c.fill()
   }
   N(14964,i=>{c.fillStyle=i%2?'#ffedd85e':'#100a183d';c.fillRect(rnd(i)*640,rnd(i-.985)*384,1.31,1.13)})
  });
  for(let i=0;i<a.count;i++){
   n.fromBufferAttribute(a,i);const {x,y,z}=n,l=1/(abs(x)**4+abs(y)**4+abs(z)**4)**.25;
   let pit=0;
   for(const [u,v,w,r] of holes){const dd=(x-u)**2+(y-v)**2+(z-w)**2; if(dd<r*r)pit=max(pit,(1-dd/(r*r))**.52*r)}
   let d=.962*l+.079*noise5(x+z,3*y-z)+.029*noise5(x*5+y,z*5)+.019*noise5(x*21+y,z*17)-1.59*pit;
   let br=cl(1.03-8.94*pit);
   a.setXYZ(i,d*x*1.19,d*y*.91,d*z);vals.push(br,br,br)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(vals,3));geo.computeVertexNormals();
  const stone=mesh(g,geo,plain(white,.055,granite?.47:.81,{map:mineral,vertexColors:true}),0,1.014,0);stone.rotation.z=granite?.067:-.076;
  shadow(0,0,3.65,3.01,.034,g);return g
 }
 const ba=specimen(false),gr=specimen(true);
 const pair=[ba,gr],compare=q==='C08',origin=q==='C07',cool=q==='P02';
 const names=[card(['현무암'],-2.06,-1.81,indigo,.52),card(['화강암'],2.06,-1.81,rust,.52)];
 names.forEach(f=>f(-1));
 if(!origin&&!cool){
   const guide=card(['작은 알갱이와 구멍','서로 다른 색의 알갱이'],0,-2.05,indigo,.49);
   draw=(k,u)=>{
    const active=compare?1:k,both=compare&&k===2;
    guide(both?-1:active);names.forEach(f=>f(both?0:-1));
    pair.forEach((g,i)=>{
     g.visible=both||i===active;g.position.x=both?(i?2.05:-2.05):0;g.scale.setScalar(both?1.27:compare&&k===1?1.72+.77*ease(u):1.48+.13*ease(u));
     g.position.y=compare&&k===1?-.87*ease(u):0;g.rotation.y=(compare&&k===1?.24:-.66)+(both?.41:1.39)*ease(u)
    })
   }
 }else if(origin){
   const slab=group(-1.46,0,0);
   ridge(slab,4.62,2.53,1.57,0x8c6957);box(slab,0,1.58,0,4.63,.09,2.56,0x659653);
   const v=cone(group(0,1.61,-.216,slab),{R:2.25,H:1.52,vent:.254,depth:.53}),e=eruption(v);
   const gel=globe(slab,0,.628,1.264,1.068,.356,.146,lavaCore);
   const channel=wire(slab,[[0,.63,1.3],[.068,1.1,1.309],[0,1.642,1.29],[0,2,.917],[0,2.6,.495],[0,3.075,-.104]],.098,lava);
   const point=[arrow(root,[.43,1.65,1.27],[1.317,1.65,1.27]),arrow(root,[-.21,.626,1.36],[1.32,.626,1.36])];
   const note=card(['현무암','화강암'],2.53,-1.51,indigo,.49);
   draw=(k,u)=>{
    note(k);e(k?0:u,2);let f=k?ease(u,.1,.89):0;
    gel.scale.x=1.068-.08*f;gel.material.color.copy(col(0xffbd23)).lerp(col(0xddcabb),f);
    gel.material.emissiveIntensity=.93*(1-f);channel.visible=k===0;
    pair.forEach((o,i)=>{o.visible=i===k;point[i].visible=i===k;o.position.x=2.57;o.rotation.y=u*.87;o.scale.setScalar(.79+.27*ease(u))})
   }
 }else{
  // Adapted instanced crystal growth and stable seeds from lab-volcano3d.js
  // blob a94fb2de00ab9900f53a5fc2d572290c04500565.
  const sample=group(-2.03,1.44,0);sample.rotation.x=-.256;
  const edge=ring(sample,0,0,0,1.52,.097,steel5),mount=cyl(sample,0,0,-.08,1.565,.12,beam5);mount.rotation.x=h;
  const textures=N(2,i=>{let o=cyl(sample,0,0,.031,1.46,.096,plain(i?0xdecbbb:0x403837,.041,.7));o.rotation.x=h;return o});
  const crystals=batch(sample,new T.OctahedronGeometry(1,0),420,plain(white,.12,.46)),hash=rnd;
  const seeds=N(420,i=>({t:hash(i*5+3),r:.68+hash(i*5+4)*.61,a:2.39996*i}));
  const note=card(['자랄 시간이 짧음','자랄 시간이 긺'],-2.17,-1.88,rust,.448),note2=card(['작은 알갱이','큰 알갱이'],2.24,-1.88,indigo,.46);
  draw=(k,u)=>{note(k);note2(k);show(null,textures,k);crystals.begin();
   let num=k?48:420,level=ease(u,.036,k?.99:.26);
   textures[k].material.color.copy(col(0xff550a)).lerp(col(k?0xdecbbb:0x403837),level);
   N(num,i=>{let {t,a,r}=seeds[i],d=sqrt((i+.44)/num)*(k?1.23:1.39),size=(k?.267:.081)*r*ease(level,t*.39,1);
   crystals.put(d*cos(a),d*sin(a),.078,size,size*(.69+rnd(i)*.44),size*.47,k?[0xc29680,0xd7d2ca,0x37383f,0xffefcd,0xf7f4ed][i%5]:[0x403c40,0x37383f,0x646469][i%3],t,a)});
   crystals.end();pair.forEach((o,i)=>{o.visible=i===k;o.position.x=2.12;o.rotation.y=u*.85;o.scale.setScalar(1.34)})}
 }
 }else if(q==='C09'){
  lens(.358,1.371);angle=-.11;
  island(root,7.582,3.812,.36);const v=cone(group(-2.09,.407,-.43),{R:1.608,H:1.992,vent:.177,depth:.83}),emit=eruption(v);
  const hamlet=group(0,.416,0);
  [[-.31,-.65],[.92,-.747],[2.42,-.747],[2.706,.61]].forEach(([x,z],i)=>villageHouse(hamlet,x,0,z,1.61,i%2));
  const field=group(-.916,.459,.864);box(field,0,0,0,3.928,.128,1.59,wood,.064);
  const crop=grains(field,431,1);
  N(6,i=>box(field,0,.079,-.62+.245*i,3.74,.137,.169,plain(0x824529,0,.78,{map:earthMap})));
  N(5,i=>tree(root,3.47,.43,1.16-i*.62,.7+.441*rnd(i)));
  const ash=plainDots(root,942),cloud=grains(root,141,1),cover=box(root,0,.42,0,7.545,.041,3.762,plain(0x67676b,0,.94,{map:earthMap}));
  const roofs=hamlet.children.map(o=>o.children[1]);
  draw=(k,u)=>{
   const gray=k===0?0:k===1?ease(u):1-ease(u),phase=k===2?ease(u):0;
   cover.visible=gray>.008;cover.scale.y=.071+10.991*gray;
   roofs.forEach((m,i)=>m.material.color.copy(col(i%2?0x325576:0xb44828)).lerp(col(0x6c7071),gray));
   emit(k===2?0:.33+u*.616,3);cloud.begin();ash.begin();crop.begin();
   if(k!==2){
    N(121,i=>{const a=frac(.08*u+rnd(i+73)),t=(k===1?1:ease(u,0,.74))*a,b=.17+rnd(i)*.27;
      cloud.put(-2.092+t*5.08,2.94+.156*sin(t*3.06)+.366*rnd(i+.43),-.62+1.65*(rnd(i+33)-.5),b*1.41,b*.935,b,[0x5e5860,0x898889,0x574d50][i%3],t+i)
    });
    N(891,i=>{const f=frac(rnd(i+38)+u*.83),r=.009+rnd(i+17)*.031;
     if(k||rnd(i+7)<u)ash.put(-2.52+5.49*rnd(i-.36)+.64*f,3.34-(k?2.75:.85)*f,3.01*(rnd(i)-.5),r,r,r,i%2?0x584949:0x6e6d6b,i)})
   }
   N(84,i=>{let x=i%14*.254-1.617,z=Math.floor(i/14)*.242-.617,a=.151*(1-gray*.74)+.263*phase,base=.145-.094*gray;
    crop.put(x,base+a*.49,z,.024,a*.481,.019,0x547333,i);
    for(let j=0;j<3;j++){const r=(i+j)*2.39996;crop.put(x+.051*cos(r),base+a*.68+j*.041,z+.041*sin(r),.062+phase*.031,a*.419,.032,[0x69871c,0x4b9b2b,0xb2d656][j],r,.9+j*.59)}
   });
   ash.end();cloud.end();crop.end()
  }
 }else if(q==='C10'){
  lens(.349,1.35);angle=-.151;
  const world=group(),layers=[],COLORS=[0xd9b98a,0xb98a5a,0x9c6b48,0xc9a274],L=7.48,D=3.55;
  // Two half layers deformed with the sine/cosine displacement of buildQuakeLayers.
  const halves=[-1,1].map(side=>{
   const g=group(0,0,0,world);N(4,i=>{
    const geo=new T.BoxGeometry(L/2,.165,D,30,1,22);geo.translate(side*L/4,0,0);
    const m=mesh(g,geo,plain(COLORS[i],0,.91,{map:earthMap}),0,.09+i*.165,0);
    const pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++){const x=pos.getX(j),z=pos.getZ(j);pos.setX(j,x+(.156*sin(z*7.3)+.137*cos(3*z))*(1-abs(x)/(L*.5))**5)}
    m.userData.base=Float32Array.from(pos.array);layers.push(m)
   });
   box(g,side*1.971,.663,0,3.576,.082,D,0x719541);
   return g
  });
  const road=group(0,.7,0,world),path=[-1,1].map(side=>{
    const o=group(side*1.87,0,0,road);
    box(o,0,.025,0,3.74,.061,1.75,0x4b5661,.01);
    N(5,i=>box(o,-1.419+i*.728,.063,0,.423,.015,.084,0xffde75,.002));
    [-1,1].forEach(d=>box(o,0,.067,.79*d,3.74,.015,.038,chalk,.002));return o
  });
  const tower=group(-1.21,.716,0,world),stone=plain(0xa4a29c,.09,.72,{map:earthMap});
  box(tower,0,.235,0,2.21,.48,1.964,stone,.064);
  const tops=N(3,i=>{const g=group(0,.456+i*.569,0,tower),a=1-.129*i;
   box(g,0,.15,0,.96*a,.34,.906*a,stone);
   box(g,0,.339,0,1.54*a,.12,1.52*a,stone);
   const roof=cylinder(g,0,.468,0,.494*a,1.21*a,.191,stone,4);roof.rotation.y=pi/4;
   if(i===2){globe(g,0,.688,0,.161,.176,.161,steel5);cylinder(g,0,.955,0,.042,.117,.354,stone)}return g
  });
  const homes=group(0,.704,0,world),house=[villageHouse(homes,-1.313,0,.19,2.73),villageHouse(homes,1.54,0,-.05,2.27,true)];
  let loose=mesh(world,new T.DodecahedronGeometry(.308,0),stone,0,0,0);
  for(let side of [-1,1]){tree(world,side*3.041,.693,-1.1,1.51);tree(world,side*3.462,.693,1.229,.953)}
  draw=(k,u)=>{
   road.visible=k===0;tower.visible=k===1;homes.visible=k===2;loose.visible=k===1;
   const s=ease(u,.38,.69),blink=sway(u);
   world.position.set(blink,0,.038*cos(u*31)*sin(pi*u)**2);
   const drop=k===0?.218*s:0;
   halves.forEach((g,i)=>{g.position.x=(i?1:-1)*.183*drop*4;g.position.y=i?-drop:0;
    path[i].position.set((i?1:-1)*(1.87+drop*.82),i?-drop:0,0)});
   for(const m of layers){let a=m.geometry.attributes.position,b=m.userData.base;for(let i=0;i<a.count;i++)a.setY(i,b[i*3+1]+blink*.61*cos(pi*b[i*3]/L));a.needsUpdate=true;m.geometry.computeVertexNormals()}
   house[1].rotation.z=blink*1.6-.262*s;house[0].rotation.z=blink*.8;
   tops.forEach((o,i)=>{o.position.x=.126*i*s;o.rotation.z=(blink-.032*s)*i});
   const f=ease(u,.31,.963);loose.position.set(-.64+2.462*f,3.32-2.314*f*f,.658);loose.rotation.z=-f*6.1
  }
 }else if(q==='C11'||q==='P03'){
 lens(.288,1.48);angle=-.148;const school=q==='C11';
 const scenes=N(school?3:2,()=>group()),[room,stair,yard]=scenes,coat=0xf6ab28,navy=0x284f79,skin=0xffc28b;
 const person=(p,x,y,z,shirt,pose)=>{
  const g=group(x,y,z,p),dip=pose==='down',walk=pose==='walk',base=dip?.472:.966;
  const body=cylinder(g,0,base+.304,0,.251,.322,.67,shirt,26);body.scale.z=.73;
  const head=group(0,base+.94,.046,g);globe(head,0,0,0,.349,.376,.32,skin);
  globe(head,0,.178,-.074,.376,.281,.363,0x452c29);
  [-1,1].forEach(s=>{
   globe(head,s*.305,-.016,0,.078,.096,.082,skin);
   globe(head,s*.138,.001,.3,.028,.046,.025,0x231f22);
   globe(head,s*.283,.119,.132,.064,.139,.091,0x452c29)
  });
  wire(head,[[-.064,-.118,.305],[0,-.106,.32],[.064,-.117,.305]],.011,0x974831);
  const legs=[-1,1].map(s=>{
   let hip=[s*.146,base+.026,0],knee=[s*.178,dip?.195:.468,dip?.431:.034],toe=[s*.188,.125,dip?-.036:.081];
   const upper=line(g,hip,knee,navy,.118),lower=line(g,knee,toe,navy,.109),shoe=globe(g,...toe,.138,.112,.212,0x243748);
   const shoulder=[s*.21,base+.537,0],elbow=dip?[s*.469,base+.353,.29]:walk?[s*.447,base+.99,.158]:[s*.376,base+.28,0],
   hand=dip?(s===1?[.889,.836,.562]:[-.203,base+1.296,.058]):walk?[s*.232,base+1.348,.046]:[s*.4,base+.063,.086];
   if(dip&&s===-1)elbow.splice(0,3,-.508,base+.971,.041);
   line(g,shoulder,elbow,shirt,.102);line(g,elbow,hand,skin,.079);globe(g,...hand,.114,.127,.11,skin);
   globe(g,...elbow,.087,.098,.086,shirt);
   return t=>{let f=sin(t)*s,m=.3*f,up=.15*max(f,0),kn=[s*.152,.474+up*.53,.114+m*.54],ft=[s*.15,.114+up,m];
    upper.ends(hip,kn);lower.ends(kn,ft);shoe.position.set(ft[0],ft[1],m+.061)}
  });
  if(walk)box(g,0,base+1.427,0,.912,.132,.803,0x166d73,.057);
  return {g,walk:t=>legs.forEach(f=>f(t))}
 };
 box(room,0,.074,0,7.83,.138,3.81,0xc89367,.042);
 box(room,0,1.752,-1.781,7.63,3.231,.169,0xece4d2);
 if(school){
  box(room,-.78,2.242,-1.673,4.387,1.638,.093,wood);
  box(room,-.78,2.242,-1.608,4.247,1.491,.064,0x205649);
  box(room,-.958,1.536,-1.526,4.465,.075,.265,0x9a6651)
 }else{
  box(room,-1.526,2.21,-1.651,2.687,1.769,.162,0x94d5f4);
  for(let k of [-1,0,1])box(room,-1.526+k*1.315,2.21,-1.528,.067,1.846,.099,chalk)
 }
 const shelf=group(2.91,.138,-.682,room);
 box(shelf,0,1.31,-.365,1.357,2.611,.122,wood);
 [-1,1].forEach(i=>box(shelf,i*.694,1.31,0,.113,2.611,.811,wood));
 N(4,i=>box(shelf,0,.063+i*.851,0,1.433,.104,.826,wood));
 N(20,i=>box(shelf,-.536+(i%7)*.174,.41+.851*Math.floor(i/7),.053,.142,.36+rnd(i)*.274,.48,[0x438482,0xbd5438,0xf2ca74,0xfbf7d5,0x54718f][i%5],.004));
 const desk=group(-.827,.143,.48,room);
 const kid=person(desk,0,.017,0,coat,'down');
 box(desk,0,2.025,0,2.68,.18,1.79,wood,.076);
 for(let i of [-1,1])for(let j of [-1,1]){let x=i===1?.89:-1.113;box(desk,x,.979,j*.561,.136,1.96,.141,beam5);box(desk,x,.063,j*.561,.179,.126,.188,ink5)}
 shadow(0,0,3.5,2.4,.022,desk);
 const fallen=box(room,2.896,2.91,-.66,.436,.174,.486,0xbe6549);
 const message=card(['책장과 거리 두기','떨어지는 물건 주의'],2.61,-1.81,rust,.426);
 // Branch for walking down after shaking has stopped.
 const step=.249,stride=.659,count=9;
 box(stair,0,1.78,-1.463,7.408,3.54,.174,0xe7e7dd);
 N(count,i=>{const H=(count-i)*step,x=(i-4)*stride;
  box(stair,x,H*.5,0,stride,H,2.47,0xb5c3ca,.021);
  box(stair,x,H-.023,0,stride,.056,2.486,0x758f9a,.009);
  if(i%2===0)box(stair,x,H+.446,-1.129,.063,.932,.059,beam5)
 });
 line(stair,[-2.872,3.25,-1.128],[2.79,1.102,-1.128],beam5,.061);
 const walkers=N(school?2:1,i=>{let o=person(stair,0,0,0,i?0x317cb7:coat,'walk');o.g.rotation.y=1.087;o.g.scale.setScalar(.792);return o});
 arrow(stair,[1.54,2.817,-1.249],[2.768,2.16,-1.18],0x126967,.07);
 if(yard){
  box(yard,0,.06,0,7.731,.114,3.92,0xcdaa72);hoop(yard,0,.127,0,1.489,.024,chalk);
  for(let i of [-1,1])box(yard,3.06*i,.125,0,.053,.013,3.61,chalk,.004);
  const school6=group(-1,0,-1.71,yard);
  box(school6,0,1.54,0,5.069,3.037,.68,0xe8d2ad);box(school6,0,3.129,0,5.224,.212,.82,0x546d8f);
  N(10,i=>box(school6,(i%5-2)*.944,2.586-.91*Math.floor(i/5),.373,.614,.516,.09,0x497496));
  const teacher=person(yard,-1.783,.13,.681,0x40659c,'stand');teacher.g.rotation.y=1.074;
  N(4,i=>{let o=person(yard,.131+(i%2)*1.134,.132,.33+1.022*Math.floor(i/2),[coat,0x168684,0xc96847,0x7e79a9][i],'stand');o.g.rotation.y=-1.113;o.g.scale.setScalar(.733)});
  tree(yard,2.79,.141,-1.212,1.978)
 }
 draw=(k,u)=>{
  show(null,scenes,k);message(k===0?(school?0:1):-1);
  let f=sway(u),s=ease(u,.28,.702);room.position.x=f;shelf.rotation.z=-(.123*s+f*.51);
  fallen.position.set(2.928-.603*s,2.91-2.523*s*s,-.624+1.688*s);fallen.rotation.z=s*4.2;
  walkers.forEach(({g,walk},i)=>{let t=(school?2:1)+ease(u)*5-i*2;
   g.position.set((t-4)*stride,(count-t)*step+.057+.046*abs(sin(pi*t)),.158);walk(t*pi)});
  if(yard)yard.rotation.y=(.5-u)*.171
 }
 }else if(q==='P04'){
  lens(1.127,.312);angle=.0;
  const chart=group(),coast=group();coast.rotation.x=-.732;coast.position.set(0,-.07,1.01);coast.scale.setScalar(.91);
  const xy=(x,y)=>[(x-135)*.247,.455,(38-y)*.259];
  const sea=matWater(0x389ebf);
  box(chart,0,.09,0,7.75,.178,4.526,sea);
  const coastlines=[
  [[119.6,46.5],[139,46.5],[136,43.1],[133.2,42.4],[130.7,42.1],[129.6,40.9],[127.44,39.8],[127.614,39.01],[129.34,37.15],[129.57,35.59],[129.06,35.03],[128.04,34.821],[126.77,34.298],[126.142,35.151],[126.498,36.546],[126.008,36.64],[126.64,37.69],[125.146,37.838],[124.677,38.92],[124.963,39.56],[124.134,39.903],[121.564,38.66],[121.484,40.68],[119.6,40.065]],
  [[130.81,34.18],[131.85,34.61],[133.07,35.48],[134.47,35.57],[135.557,35.73],[136.126,36.31],[137.28,37.4],[137.28,36.84],[138.81,37.438],[139.94,39.786],[140.001,41.16],[141.34,41.405],[142.01,39.48],[141.56,38.845],[141.079,37.99],[140.786,36.665],[140.969,35.746],[139.852,35.077],[139.78,35.61],[138.82,34.616],[137.871,34.639],[136.692,34.944],[135.72,33.421],[135.172,34.236],[134.33,34.751],[133.531,34.332],[132.112,33.899]],
  [[139.89,41.57],[139.73,42.293],[140.43,42.971],[141.631,43.385],[141.763,45.613],[143.998,44.155],[145.066,43.638],[145.767,43.228],[144.065,42.864],[143.189,41.997],[141.52,42.568],[140.78,41.575]],
  [[130.69,33.998],[131.90,33.618],[131.046,32.337],[131.113,31.443],[130.245,31.011],[130.161,32.019],[129.579,32.763],[129.90,33.42]],
  [[132.34,33.609],[133.62,34.216],[134.65,34.188],[134.078,33.245],[133.49,33.61],[132.815,32.857]],
  [[126.093,33.175],[126.832,33.218],[126.913,33.536],[126.478,33.564]]];
  coastlines.forEach((v,i)=>{
    const shape6=new T.Shape(v.map(([x,y])=>new T.Vector2((x-135)*.247,(y-38)*.259)));
    const geo=new T.ExtrudeGeometry(shape6,{depth:.149,bevelSize:.027,bevelThickness:.04,bevelSegments:3});geo.rotateX(-h);
    mesh(chart,geo,plain(!i||i===5?0x96bf63:0xe0c075,0,.85,{map:earthMap}),0,.184,0)
  });
  label('한반도',...xy(124.4,38.02),chart,.407,jade);label('일본',...xy(138,33.45),chart,.44,rust);label('동해',...xy(133.48,41.476),chart,.397,indigo);
  const wave=group(0,.207,0,chart);cyl(wave,0,.062,0,.126,.105,0xf85c31);cyl(wave,0,.127,0,.056,.038,chalk);
  const arcs=N(4,i=>{let o=mesh(wave,new T.TorusGeometry(1,.019,7,61,1.47),new T.MeshBasicMaterial({color:i%2?0xffecb3:0xffffff}),0,.013,0);o.rotation.set(-h,0,pi-.735);return o});
  const note=card(['사이에 있는 일본 열도','동해안에 닿을 수 있음','지진해일 특보 시 즉시 대피'],0,-2.277,indigo,.464);
  box(coast,0,.137,0,7.61,.27,3.39,matWater(0x1e85a7));box(coast,1.738,.3,0,4.14,.278,3.349,sandstone);
  const stair=group(-.043,.435,0,coast);
  N(9,i=>{let height=.205*(i+1);box(stair,.305*i+.1,height*.5,0,.313,height,1.294,0x9f9c84,.013)});
  box(coast,3.112,1.35,0,1.311,1.901,3.334,plain(0x71a647,0,.8,{map:earthMap}));
  tree(coast,3.339,2.31,-.86,.891);
  const wall=group(-3,.345,0,coast);for(let i of [0,1,2]){globe(wall,-.37*i,.161-.079*i,0,.32,.39-.089*i,1.793,matWater(0x33a1c4));wire(wall,N(11,n=>[-.37*i,.548-.169*i+.01*sin(n),-1.518+n*.293]),.049,chalk)}
  const aa=arrow(coast,[.164,1.124,.097],[2.58,2.901,.097],0xf57a1d,.104);
  label('바다',-2.84,.701,.914,coast,.42,indigo);label('높은 곳',3.224,1.529,.073,coast,.465,jade);
  draw=(k,u)=>{
    note(k);chart.visible=k<2;coast.visible=k===2;
    const a=xy(k===1?137.388:145.632,k===1?39.33:37.1);wave.position.set(a[0],.198,a[2]);
    arcs.forEach((n,i)=>{const r=(k===1?2.279:1.036)*(u-.132*i);n.visible=r>.131;n.scale.setScalar(r+.013)});
    wall.position.x=-3.041+1.899*ease(u);aa.scale.y=.26+.74*ease(u)
  }
 }else if(q==='F01'){
 lens(.256,1.392);angle=-.238;
 const wall=group(0,.065,0),pie=group(0,.044,0),topper=group(0,0,0,wall);
 const rockSurface=i=>plain([0xa38872,0xad9e88,0x9a8a80,0xb09c84,0x898682][i%5],.071,.833,{map:earthMap});
 // A shared ridge profile leaves matching contours on the two stones.
 function rock(p,x1,x2,above=false,j=0){
  const outline=[],N=24;
  const y=x=>1.247+.144*sin(x*2.23)+.077*sin(x*5.67)+.034*cos(x*13)+.071*sin(x*4.6);
  for(let i=0;i<=N;i++){let x=lerp(x1,x2,i/N);outline.push(new T.Vector2(x,y(x)+(above?.059:.01)))}
  outline.push(new T.Vector2(x2,above?2.379:.09),new T.Vector2(x1,above?2.379:.09));
  const body=new T.ExtrudeGeometry(new T.Shape(outline),{depth:1.45,bevelEnabled:true,bevelSize:.015,bevelThickness:.025,bevelSegments:2});
  mesh(p,body,rockSurface(j),0,0,-.715);
  if(!above)wire(p,outline.slice(0,N+1).map(({x,y})=>[x,y+.027,.753]),.022,0xffab16)
 }
 N(4,i=>rock(wall,(i-2)*1.635,(i-1)*1.635-.046,false,i));
 N(3,i=>rock(topper,(i-1.5)*2.18,(i-.5)*2.18-.049,true,i+1));
 N(4,i=>box(topper,(i-1.5)*1.63,2.664,0,1.602,.478,1.478,rockSurface(i*3)));
 const fixed=N(3,i=>{
   let g=group((i-1)*2.284,1.379,0,pie);box(g,0,0,0,.616,.594,2.236,plain(0xd39245,0,.68,{map:earthMap}),.058);
   box(g,0,0,1.096,.578,.553,.068,0xbd7840);return g
 });
 for(let j=0;j<2;j++)N(6,i=>box(pie,(i-2.5)*1.16,.341+.494*j,0,1.142,.479,1.607,rockSurface(i+j)));
 for(let j=0;j<2;j++)N(5,i=>box(pie,(i-2)*1.383,1.946+.494*j,0,1.359,.486,1.604,rockSurface(j+i+1)));
 for(let j of [-1,1]){
  box(pie,j*1.132,1.379,0,1.601,.596,1.562,rockSurface(4));
  box(pie,j*3.042,1.379,0,.821,.596,1.563,rockSurface(3))
 }
 const guide=card(['아랫돌에 맞춘 윗돌','주변 돌을 붙잡아 주는 돌'],0,-1.91,indigo,.5);
 draw=(k,u)=>{guide(k);wall.visible=!k;pie.visible=!!k;topper.position.y=1.091*(1-ease(u,.11,.87));fixed.forEach((g,i)=>g.position.z=1.782*(1-ease(u,.1*i,.74+.081*i)));pie.rotation.y=-.165*ease(u)}
 }else if(q==='F02'){
 lens(.256,1.63);angle=-.203;
 const tower=group(0,.021,0),inner=group(0,0,0,tower),core=group(0,0,0,tower),front=group(0,0,0,tower);
 const stone=n=>plain([0xc8b297,0xbba383,0xb6aa99,0x938374,0xa39482,0xb49e88,0xba9d7c][n%7],.033,.8,{map:earthMap});
 const r=i=>.644+.584*(1-i/27)**2.17;
 const faceBatch=N(7,n=>batch(inner,new T.BoxGeometry(1,1,1),127,stone(n)));
 const cutBatch=N(7,n=>batch(front,new T.BoxGeometry(1,1,1),55,stone(n)));
 box(tower,0,.121,0,2.878,.242,2.786,stone(3),.044);
 for(let j=0;j<27;j++){
  const R=r(j),b=round(R*15.24);
  N(b,i=>{let a=(i+(j%2)*.5)*tau/b,x=sin(a)*R,z=cos(a)*R;
   if(j>=12&&j<=14&&abs(x)<.263&&z>0)return;
   let m=z>.041&&abs(a-pi)>1.861?cutBatch:faceBatch;m[(i+3*j)%7].put(x,.303+j*.118,z,R*tau/b*.979,.112,.286,0xffffff,a)})
 }
 [...faceBatch,...cutBatch].forEach(g=>g.end());
 const fill=cylinder(core,0,.941,0,.731,1.107,1.401,plain(0x966643,0,.82,{map:earthMap}));
 const rocks=grains(core,230,0);
 N(210,i=>{let a=2.3999*i,d=.98-(i%12)*.028;
  rocks.put(d*sin(a),.309+.111*(i%12),d*cos(a),.105,.084,.132,[0x96765e,0xb99c76,0xa7947c][i%3],a)});rocks.end();
 const crown=group(0,3.43,0,tower);
 for(let j=0;j<2;j++)for(let i of [-1,1])box(crown,j?0:i*.492,.071+j*.145,j?i*.492:0,j?1.804:.345,.142,j?.349:1.804,stone(j+2));
 const zoom=group(1.693,1.519,.441);zoom.rotation.x=.722;
 const beams=N(4,i=>{const j=i<2;return box(zoom,j?(i?1:-1)*.712:0,0,j?0:(i===2?-1:1)*.712,j?.477:3.181,.363,j?3.181:.477,i<2?sandstone:wood,.037)});
 const a=group();arrow(a,[-1.461,.38,1.334],[1.513,.38,1.334],0xefa018,.045);arrow(a,[.94,3.276,.65],[-.943,3.276,.65],0xf6b235,.042);
 const b=group();line(b,[.542,.861,.944],[1.781,1.475,.682],cream,.024);globe(b,.542,.861,.944,.076,.076,.076,orange);label('돌과 흙',2.131,1.491,.652,b,.47,rust);
 const note=card(['안정적인 모양','아래쪽 단면','긴 돌을 엇갈려 쌓기'],0,-2.245,indigo,.48);
 draw=(k,u)=>{note(k);tower.rotation.y=(u-.47)*.562;front.visible=k!==1;core.visible=k===1;a.visible=!k;b.visible=k===1;
 tower.position.x=k===2?-2.014:0;zoom.visible=k===2;
 beams.forEach((o,i)=>o.position.y=(i<2?-.172:.205)+(1.074*(1-ease(u,(i%2)*.146+(i>=2?.237:0),.61+i*.124))))
 }
 }else if(q==='F03'){
 lens(.292,1.38);angle=-.117;
 const pack=group(-2.216,0,.18),fabric=plain(0x165864,.049,.8,{map:earthMap}),coral=plain(0xeb6445,.012,.66,{map:earthMap});
 box(pack,0,1.423,0,2.113,2.76,1.343,fabric,.241);
 box(pack,0,2.26,.24,2.226,.824,1.129,coral,.22);
 wire(pack,[[-.423,2.792,0],[-.331,3.169,0],[.331,3.169,0],[.423,2.792,0]],.084,beam5);
 for(let i of [-1,1]){
  wire(pack,[[i*.61,2.568,-.558],[i*.843,1.82,-1.015],[i*.853,.51,-.841],[i*.614,.341,-.548]],.125,fabric);
  box(pack,i*.728,1.991,.809,.172,.943,.102,0x253843);box(pack,i*.728,1.706,.878,.26,.219,.074,steel5);
  box(pack,i*1.08,.706,0,.433,1.091,1.135,coral,.116)
 }
 box(pack,0,.89,.622,1.763,1.276,.631,plain(0x23847e,0,.541),.183);box(pack,0,1.289,.943,1.516,.043,.031,beam5);
 const badge=(p,x,y,z,w,c)=>{box(p,x,y,z,w,w*.297,.034,c);box(p,x,y,z,w*.297,w,.035,c)};
 badge(pack,0,.793,.955,.631,chalk);shadow(-2.13,.245,3.225,3.215);
 const sets=N(3,()=>group(1.711,0,.204));
 const [food,power,warm]=sets;
 for(let i of [0,1]){
  const g=group(-1.441+i*.649,0,-.094+i*.276,food);
  cyl(g,0,.911,0,.303,1.774,matWater(0x59c2e6));cylinder(g,0,1.927,0,.142,.305,.283,matWater(0xa9dcec));
  cyl(g,0,2.151,0,.155,.202,0x183c87);cyl(g,0,1.05,0,.314,.584,chalk);
  N(3,j=>hoop(g,0,.264+j*.156,0,.298,.026,0x4fa4c3));
  print('물',0,1.031,.317,g,.337,'#186eb1')
 }
 for(let x of [0,1]){
  const g=group(x*1.01+.221,0,.427,food);
  for(let j=0;j<2-x;j++){
   const y=.451+j*.92;cyl(g,0,y,0,.434,.879,steel5);cyl(g,0,y,0,.447,.617,x?0xd07517:0xd84327);
   hoop(g,0,y+.442,0,.423,.029,metal());hoop(g,0,y+.464,0,.142,.029,metal());print(x?'콩':'참치',0,y,.455,g,.294)
  }
 }
 const torch=group(-1.287,0,.337,power);
 cyl(torch,0,.893,0,.246,1.761,beam5);cylinder(torch,0,1.944,0,.488,.249,.442,0xf6a527);cyl(torch,0,2.281,0,.495,.255,beam5);cyl(torch,0,2.427,0,.423,.074,glow(0xffdf78,0xffbf33));
 N(6,i=>hoop(torch,0,.212+i*.163,0,.244,.026,flint));
 const radio=group(.607,0,-.214,power);box(radio,0,.82,0,2.216,1.602,.784,0x285267,.112);
 box(radio,0,1.269,.389,1.841,.322,.046,cream);
 N(13,i=>box(radio,-.812+i*.137,1.316,.419,.018,i%2?.052:.12,.013,ink5,.002));
 N(7,i=>box(radio,-.344,.264+.092*i,.403,1.032,.038,.063,0x0d282d,.014));
 N(2,i=>{let m=cyl(radio,.364+i*.396,.638,.445,.183,.208,steel5);m.rotation.x=h});
 line(radio,[-.862,1.624,0],[.714,2.973,0],steel5,.047);
 N(2,i=>{let x=.274+.47*i;cyl(power,x,.389,.886,.162,.76,0xf1a62f);cyl(power,x,.647,.886,.169,.253,ink5);cyl(power,x,.801,.886,.087,.089,metal())});
 const aid=group(.994,0,.467,warm);
 box(aid,0,.736,0,1.866,1.442,.83,0xcf413b,.146);badge(aid,0,.715,.422,.809,chalk);
 wire(aid,[[-.44,1.449,0],[-.29,1.701,0],[.29,1.701,0],[.44,1.449,0]],.061,beam5);
 const blanket=group(-.849,0,-.323,warm);
 box(blanket,0,1.173,0,1.413,2.324,1.118,plain(0xd4aa7b,0,.89,{map:earthMap}),.222);
 for(let i of [0,1,2])box(blanket,0,1.511+i*.156,0,1.427,.068,1.144,0x994934,.031);
 for(let side of [-1,1])box(blanket,side*.231,1.171,0,.115,2.374,1.157,fabric,.05);
 const desc=card(['바로 먹을 수 있는 식량','여분의 건전지도 준비','보온과 응급처치'],1.446,-2.005,indigo,.437);
 draw=(k,u)=>{show(null,sets,k);desc(k);let a=ease(u,.016,.818);sets[k].position.set(.172+1.549*a,.287*sin(pi*a),.204);sets[k].scale.setScalar(.137+.863*a);sets[k].rotation.y=.46*(1-a);pack.rotation.y=.158*(1-a)}
 }else throw Error(id);
 const title6=card(labels,q==='C03'?-1.54:['C01','C02','C04','C09'].includes(q)?-2.16:0,2.418,jade,.536);
 animate=(t,p)=>{hud.quaternion.setFromEuler(new T.Euler(tilt,angle,0,'YXZ')).invert();const [k,u]=mapFrame(min(3,max(t,0)),p,labels.length===2?[0,0,1]:undefined);title6(k);draw(k,u)}
} else

if(id.startsWith('u7-')){
 root.children.forEach(c=>c.visible=false);
 const q=id.slice(3),min=Math.min,max=Math.max,abs=Math.abs,exp=Math.exp,round=Math.round,sqrt=Math.sqrt,
   N=(n,f)=>Array.from({length:n},(_,j)=>f(j)),cl=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t,
   frac=x=>x-Math.floor(x),rnd=x=>frac(sin(123.41*x+963.44)*17331.412),
   V=(x,y,z)=>new T.Vector3(x,y,z),tau=2*pi,ink5=0x194662,orange=0xf69c2b,cream=0xffedc3,snow=0xf4ffff,
   blue5=0x167aa4,emerald=0x007e65,dark='#183e55',jade='#006859',rust='#974522',indigo='#19568e';
 const palette=new Map, col=c=>{if(!palette.has(c))palette.set(c,new T.Color(c));return palette.get(c)};
 const cyl=(p,x,y,z,r,len,c,n=28)=>cylinder(p,x,y,z,r,r,len,c,n);
 const globe=(p,x,y,z,a,b,d,m)=>{const o=mesh(p,new T.SphereGeometry(1,18,12),m,x,y,z);o.scale.set(a,b,d);return o};
 const hoop=(p,x,y,z,r,d,m)=>{const o=ring(p,x,y,z,r,d,m);o.rotation.x=h;return o};
 const top=(p,x,y,z,w,l,m)=>{const o=mesh(p,new T.PlaneGeometry(w,l),m,x,y,z);o.rotation.x=-h;return o};
 const matWater=(c=0x259ac2,a=1)=>new T.MeshPhysicalMaterial({color:c,roughness:.19,metalness:.08,clearcoat:.74,clearcoatRoughness:.14,side:T.DoubleSide,...(a<1?{transparent:true,depthWrite:false,opacity:a}:{})});
 const dry=plain(0xc08a51,0,.86),steel5=plain(0x95b8c4,.45,.28),chalk=plain(0xe8f0ed,.02,.48),beam5=plain(0x38566a,.23,.34);
 // One draw per material for all the small details, stable for every view.
 function batch(p,type,count,mat=plain(white,.02,.79)){
  const o=add(p,new T.InstancedMesh(type,mat,count)),d=new T.Object3D();
  o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  o.begin=()=>o.count=0;
  o.put=(x,y,z,a,b,c,color,rot=0,roll=0)=>{
    if(o.count>=count)return;
    d.position.set(x,y,z);d.scale.set(a,b,c);d.rotation.set(0,rot,roll,'YXZ');d.updateMatrix();
    o.setMatrixAt(o.count,d.matrix);o.setColorAt(o.count,col(color));o.count++
  };
  o.end=()=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true};
  return o
 }
 const grains=(p,n,detail=0,m)=>batch(p,new T.IcosahedronGeometry(1,detail),n,m);
 const plainDots=(p,n)=>grains(p,n,0,new T.MeshBasicMaterial({color:0xffffff}));
 function arrow(p,a,b,c=0xffaa22,r=.05){
  const A=V(...a),D=V(...b).sub(A),l=D.length(),g=group(...a,p),s=min(.32,l*.37);
  g.quaternion.setFromUnitVectors(V(0,1,0),D.normalize());
  cyl(g,0,(l-s)/2,0,r,l-s,c,12);cylinder(g,0,l-s/2,0,.002,r*2.88,s,c,18);return g
 }
 let pitch=.66,cy=.98;angle=0;
 function lens(a,y){pitch=a;cy=y;camera(a,y)}
 const hud=group();
 function card(rows,x=0,y=2.42,c=dark,size=.51){
  const a=rows.map((s,i)=>label(s,x,cy+y*cos(pitch),-y*sin(pitch),hud,size,Array.isArray(c)?c[i]:c));
  return i=>a.forEach((v,j)=>v.visible=j===i)
 }
 function pin(p,s,x,y,z,c=dark,off=.58,sz=.5){
  const g=group(x,y,z,p);
  line(g,[0,0,0],[0,off,0],cream,.024);globe(g,0,0,0,.076,.076,.076,orange);label(s,0,off+.177,0,g,sz,c);return g
 }
 lens(.14,2.17);
 const ink7=plain(0x122f44,.31,.24), aqua=0x169789, deep7=0x094465, lensBlue=matWater(0x178fb0),
 wood=plain(0x8c4d29,0,.75),kelp=0x467b36, gold7=0xf7a937, milk=0xfcf3db;
 const center=(p=root,x=0,y=2.15,z=0)=>group(x,y,z,p);
 const isolate=(arr,k)=>arr.forEach((a,i)=>a.visible=k===i);
 const glow=(c,a=.4)=>plain(c,.06,.24,{transparent:true,opacity:a,depthWrite:false,side:T.DoubleSide});
 function plinth(p,x=0,y=.055,z=0,w=3.74,d=2.32){
  const g=group(x,y,z,p);
  box(g,0,0,0,w,.21,d,chalk,.09);box(g,0,-.111,0,w-.13,.157,d-.12,steel5,.064);
  shadow(0,0,w*1.25,d*1.28,-.204,g);shadow(0,0,w*.89,d*.86,.109,g);return g
 }
 // Field aperture and curved fibers, adapted from docssam1/lete-on science-lab/scenes/specimens-mold.js
 // lines 98-116, blob 96aa6213d370c30cbf678dc5c33069ac447c0d22. Each model is a fixed illustration.
 function disc(p,x=0,y=2.14,z=0,r=1.94,shade=0xf2efd7){
  const g=group(x,y,z,p);g.rotation.x=-pitch;
  mesh(g,new T.CircleGeometry(r,72),plain(shade,0,.94,{side:T.DoubleSide}),0,0,-.033);
  ring(g,0,0,0,r+.033,.083,ink7);ring(g,0,0,.07,r+.042,.026,steel5);return g
 }
 const tube=(p,pts,r,c,n=24)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),n,r,7),c,0,0,0);
 const lobe=(p,x,y,z,r,mat)=>globe(p,x,y,z,r,r,r,mat);
 function branch(p,x,y,z,a=1,c=0x927536,count=14,d=1){
   for(let i=0;i<count;i++){
    let u=(2*i/(count-1)-1),j=7.26*i,k=.6+.4*rnd(j+3),pts=N(7,n=>{
      const t=n/6,v=a*u*t*k;
      return [x+v+.044*sin(18*t+j),y-d*t*(.64+rnd(j+2)*.39)*(1-.45*abs(u)),z+.22*cos(3*t+j)]
    });tube(p,pts,.022,c,13);if(i%2)tube(p,[pts[3],pts[4].map((u,m)=>u+(m===0?.104:0)),pts[5].map((u,m)=>u+(m===0?.284:0))],.012,c,8);
   }
 }
 function point(p,x,y,z,s,x1,y1,c=indigo){
  const g=group(0,0,0,p);
  line(g,[x,y,z],[x1,y1,.85],c===rust?0xdd652e:0x2373a8,.026);
  lobe(g,x,y,z,.102,gold7);label(s,x1,y1,.85,g,.49,c);return g
 }
 // Enlarged cap, stalk and ring based on docssam1/anssaem-science-advisor lab3d.js
 // micro, lines 429-444, blob 04f39b080c7befc1e23b2c1081eae0a44bad672d.
 function mushroom(p,x=0,y=2,z=0,s=1){
  const g=group(x,y,z,p);g.scale.setScalar(s);
  const coat=texture(448,192,c=>{
   let a=c.createLinearGradient(0,0,0,192);a.addColorStop(0,'#64311e');a.addColorStop(.65,'#a5572d');a.addColorStop(1,'#c48c56');c.fillStyle=a;c.fillRect(0,0,448,192);
   for(let i=0;i<2600;i++){c.fillStyle=i%2?'#ffd09168':'#6f341d66';c.fillRect(448*rnd(i),192*rnd(i+8),.6+1.2*rnd(i+3),1+2.3*rnd(i+7))}
  });
  const cap=mesh(g,new T.SphereGeometry(1.478,58,23,0,tau,0,h+.04),plain(white,0,.51,{map:coat,side:T.DoubleSide}),0,.53,0);cap.scale.y=.69;
  const body=mesh(g,new T.LatheGeometry([[.008,-1.61],[.316,-1.59],[.351,-1.4],[.26,-.92],[.243,.24],[.301,.482],[.51,.546]].map(v=>new T.Vector2(...v)),36),plain(0xf1d7ae,0,.59,{side:T.DoubleSide}),0,0,0);
  globe(g,0,.495,0,1.456,.102,1.456,plain(0xc9885f,0,.64));
  const ribs=batch(g,new T.SphereGeometry(1,10,8),88);
  N(88,i=>{let a=i*tau/88,r=i%2?.915:.829;
    ribs.put(r*sin(a),.411+.032*(i%2),r*cos(a),.024,i%2?.074:.13,i%2?.492:.595,i%2?0xf1bf89:0xffdeb2,a)
  });ribs.end();
  hoop(g,0,.49,0,1.441,.043,0xb4774a);
  const flecks=grains(g,94,0);
  N(94,i=>{let a=tau*rnd(i+11),b=1.37*sqrt(rnd(i+57)),r=1.48*sin(b),w=.018+.04*rnd(i+77);
    flecks.put(r*cos(a),.533+1.024*cos(b),r*sin(a),w,.021,w,0xe3ae6e,a)
  });flecks.end();return g
 }
 function mold(p,x=0,y=2,z=0,s=1){
  const g=group(x,y,z,p);g.scale.setScalar(s);
  const fiber=plain(0xa5855b,0,.65),cap=plain(0x372d43,.02,.51);
  N(14,i=>{
    const y=-.93+.414*rnd(i+41),w=sqrt(3.3-y*y);
    tube(g,N(7,j=>[-w+.326*w*j,y+.14*sin(j*1.1+i),.15+.084*sin(j+1.71*i)]),.021,i%2?0xc6a365:0xa17250,22)
  });
  const dots=grains(g,430,0);
  N(5,i=>{
   const x=(i-2)*.586,y=[.73,1.26,.568,1.13,.44][i],z=.27+.118*sin(2*i),r=.205+.082*rnd(i+9);
   tube(g,[[x*.856,-.63,z],[x-.166+.17*sin(i),-.121,z-.05],[x,y-.04,z]],.041,fiber);
   lobe(g,x,y,z,r,cap);
   N(81,j=>{const a=j*2.4,b=Math.acos(1-2*(j+.5)/81),R=.984*r;
    dots.put(x+R*sin(b)*cos(a),y+R*cos(b),z+R*sin(b)*sin(a),.038,.038,.038,j%3?0x382a33:0x775553)
   });if(i%2)branch(g,x*.856,-.73,z,.55,0x986b4a,8,.69)
  });dots.end();return g
 }

 function barrel(p,x,y,z,b,r,len,skin=ink7){
  const g=group(x,y,z,p);g.rotation.x=b;
  cyl(g,0,0,0,r,len,skin,36);hoop(g,0,.44*len,0,r,.026,steel5);
  hoop(g,0,-.423*len,0,r,.018,steel5);cyl(g,0,.509*len,0,r*.776,.037,lensBlue);return g
 }
 function scope(p,x){
  const g=group(x,.09,0,p);g.rotation.y=-.325;
  plinth(g,0,.084,0,3.5,2.682);
  const stage=cyl(g,0,.3,.26,1.101,.174,0xd8ece6,52);
  hoop(g,0,.391,.26,1.029,.061,0x415565);
  const cap=mushroom(g,0,.676,.286,.27);cap.rotation.z=.4;
  box(g,0,1.657,-.873,.585,2.966,.539,chalk,.146);
  box(g,0,2.796,-.274,.767,.639,1.62,chalk,.139);
  const head=group(0,2.544,.314,g);
  barrel(head,0,-.503,0,pi,.423,.517);
  barrel(head,0,-.083,0,pi,.587,.528,0x3c5263);
  const top7=box(head,0,.389,0,1.503,.576,.895,chalk,.183);
  [-1,1].forEach(a=>{
   const t=barrel(head,.427*a,.898,.213,.441,.324,.791,chalk);
   barrel(t,0,.547,0,0,.267,.674);
   hoop(t,0,.86,0,.265,.061,0x112335);
   const n=barrel(g,.477*a,2.523,-.75,0,.288,.342);n.rotation.z=a*h;
   const o=barrel(g,.969*a,.168,.65,0,.123,.119,0x32445b);o.rotation.z=a*h
  });
  return g
 }
 function digital(p,x){
  const g=group(x,.163,0,p);
  plinth(g,0,.062,0,3.23,2.65);
  cyl(g,0,.233,0,.918,.224,steel5);
  line(g,[-.491,.34,-.3],[.549,1.89,-.39],ink7,.155);
  lobe(g,.549,1.89,-.39,.251,steel5);
  const arm=barrel(g,.325,2.409,-.068,.323,.486,2.92);arm.rotation.z=-.361;
  barrel(arm,0,-.736,0,0,.501,.739,steel5);
  barrel(arm,0,-1.669,0,pi,.456,.505,glow(0x80d7f0,.36));
  hoop(arm,0,-1.925,0,.422,.034,0xa1cbd2);
  barrel(arm,0,-1.511,0,pi,.267,.195,lensBlue);
  N(15,i=>{const a=-.91+i*.13;line(arm,[.494*sin(a),-1.02,.494*cos(a)],[.494*sin(a),-.504,.494*cos(a)],ink7,.013)});
  tube(g,[[.84,3.686,.32],[1.25,3.931,-.2],[1.705,3.585,-.4],[1.778,1.15,-.25],[2.548,1.219,-.14]],.049,ink7);
  const base7=group(-.57,.407,.445,g);base7.rotation.x=-h;const a=algae(base7,3,1.152,.065);a.rotation.z=.35;return g
 }
 function algae(p,n=1,w=3.65,r=.39){
  const g=group(0,0,0,p);
  let dots=grains(g,n*104,1),membrane=glow(0xa9da6b,.252),wall=plain(0x52a339,0,.34);
  for(let k=0;k<n;k++){
    let fr=group(0,(k-(n-1)*.5)*r*2.92,.12,g);
    let m=round(w/(3.32*r))||1;
    const strand=cyl(fr,0,0,0,r,w,membrane);strand.rotation.z=h;
    N(m+1,j=>{let ring7=ring(fr,-w*.5+w*j/m,0,0,r,.065*r+.004,wall);ring7.rotation.y=h});
    const swirl=u=>[-w*.5+u*w,.781*r*cos(u*tau*m*1.4+k),.781*r*sin(u*tau*m*1.4+k)];
    tube(fr,N(m*30+1,i=>swirl(i/(m*30))),r*.153,0x6cb921,m*32);
    const n7=min(98,m*13);N(n7,j=>{const [x,y,z]=swirl((j+.5)/n7),d=.218*r+.008;
     dots.put(x,y+fr.position.y,z+.117,d,d,d,j%3?0x2e791d:0xc9d834)
    });
    [-1,1].forEach(a=>line(fr,[-w*.5,a*.95*r,.136*r],[w*.5,a*.95*r,.136*r],0x63a337,.034*r+.004));
    line(fr,[-w*.5,r*.53,r*.84],[w*.5,r*.53,r*.84],glow(0xecffc7,.63),.045*r)
  }
  dots.end();return g
 }
 function matting(p,x,y,z,w=3.8,n=24){
  const g=group(x,y,z,p);
  N(n,i=>{
   let a=i*2.4,b=.17+1.06*rnd(i+1),u=.45*rnd(i+167),pts=N(31,j=>{
    const t=j/30,A=a+3.57*t+1.162*sin(t*6+i*.5);
    return [w*.37*b*cos(A)+.283*sin(13*t+i),1.009*b*sin(A)+.39*sin(9*t+i)+.199*cos(i+3*t),u+.22*cos(2*A+i)]
   });tube(g,pts,.021+.016*rnd(47+i),[0x607e1e,0x6d9419,0x328b34,0x4ea732][i%4],52)
  });return g
 }

 // Adapt the Advisor micro group and its radial hairs. Use elliptical bodies, visible contents and moving silhouettes.
 function creature(p,kind,x=0,y=2.14,z=.668,size=1){
   const g=group(x,y,z,p),ciliate=kind==='shoe',ameba=kind==='amoeba',euglena=kind==='eye';
   g.scale.setScalar(size);const skin=glow(euglena?0x98c548:ameba?0xa99bd1:0x65c9d0,euglena?.341:.271);
   const outer=new T.SphereGeometry(1,80,26),src=outer.attributes.position.array.slice(),pos=outer.attributes.position;
   const dims=(x,y,z,u)=>{
     if(ameba){const a=Math.atan2(y,x),r=1.24+.234*sin(5*a+u*4)+.202*cos(7*a-u*6)+.103*sin(9*a+u*7);return [x*r+.144*sin(5*u),y*r,.51*z]}
     if(euglena)return [1.896*x,.605*y*(1+.563*x)+.244*x*x,.49*z*(1+.495*x)];
     return [x*1.959,y*(.817+.121*x)-.156*x*x+.147*exp(-((x-.267)**2)*19)*Math.max(0,-y),z*.643]
   };
   const shell=mesh(g,outer,skin,0,0,0);
   function shape(u){for(let i=0;i<pos.count;i++)pos.setXYZ(i,...dims(...src.subarray(i*3,i*3+3),u));pos.needsUpdate=true;outer.computeVertexNormals()}
   shape(0);
   const starlight=grains(g,175,1),veins=[0x946d88,0xdfb26e,0x359080,0x397091];
   N(175,i=>{
     const x=rnd(6+i)*1.82-.91,y=(rnd(i+13)*1.72-.86)*sqrt(1-x*x),z=sin(32*i)*.43, r=.014+.03*rnd(i+48);
     const pt=dims(x*(ameba?.57:.932),y*(ameba?.57:.932),z,.4);
     starlight.put(...pt,r,r,r,euglena?0x5da331:veins[i%4])
   });starlight.end();
   globe(g,-.203,-.031,0,.323,.212,.247,plain(euglena?0x798d43:0x5a6987,.069,.293)).rotation.z=-.446;
   if(euglena){
    N(31,i=>{let x=(i*.721%1)*1.625-.73,side=i%2?1:-1;
      const y=(.417+.344*rnd(i+14))*side*sqrt(1-x*x),pt=dims(x,y,.31*cos(2*i),0);
      globe(g,...pt,.154,.079,.075,i%2?0x56a426:0x89c131).rotation.z=.94*sin(6*i+3.1)
    });
    lobe(g,1.174,.336,.441,.129,0xd04918)
   }else{
    N(5,i=>{let a=i*2.41,k=ameba?.577:1;
      const [x,y,z]=dims(.679*cos(a)*k,.563*sin(a)*k,.3,0);
      lobe(g,x,y,z,.127+.041*sin(i),glow(0xe6fff5,.691));ring(g,x,y,z,.117+.041*sin(i),.012,0x5697ab)
    })
   }
   let flag=null,hairs=null;
   if(ciliate)hairs=batch(g,new T.CylinderGeometry(.005,.012,1,5),120);
   if(euglena)flag=tube(g,[[1.876,.227,0],[2.11,.293,0],[2.721,.121,0],[3.04,.685,0]],.023,0x748d24);
   const tick=u=>{
     if(ameba)shape(u);
     if(hairs){
       hairs.begin();N(120,i=>{
         const a=i*tau/120,r=.158+.039*sin(33*a+9*u),phi=Math.atan2(1.8*sin(a),cos(a))+.306*cos(39*u+i*.431);
         const [x,y,z]=dims(cos(a),sin(a),0,u);
         hairs.put(x+.48*r*cos(phi),y+.48*r*sin(phi),z,1,r,1,0x1b6475,0,phi-h)
       });hairs.end()
     }
     if(flag){const b=flag.geometry.parameters.path.points;
       b[1].y=.25+.28*sin(19*u);b[2].y=.218-.35*sin(19*u);b[3].y=.243+.347*cos(19*u);
       const src=new T.TubeGeometry(new T.CatmullRomCurve3(b),24,.023,7);
       for(let k of ['position','normal']){flag.geometry.attributes[k].copyArray(src.attributes[k].array);flag.geometry.attributes[k].needsUpdate=true}
       src.dispose()
     }
   };
   return {g,tick}
 }
 function pond(p,x=0,w=8.8){
  const g=group(x,2.125,-.517,p);g.rotation.x=-pitch;
  const bg=texture(480,288,c=>{const tint=c.createRadialGradient(246,147,18,227,134,298);tint.addColorStop(0,'#fbfdf2');tint.addColorStop(1,'#8bd6e4');c.fillStyle=tint;c.fillRect(0,0,480,288);for(let j=0;j<82;j++){let a=rnd(j+9)*481,b=rnd(j+44)*287,r=1+8*rnd(j);c.beginPath();c.arc(a,b,r,0,tau);c.lineWidth=1.1;c.strokeStyle='#ffffff99';c.stroke();c.fillStyle='#fbffff41';c.fill()}});
  box(g,0,0,-.171,w,4.066,.206,steel5,.091);
  mesh(g,new T.PlaneGeometry(w-.185,3.851),new T.MeshBasicMaterial({map:bg,side:T.DoubleSide}),0,0,-.029);return g
 }

 function botanical(p,x=-2.13,y=0){
  const g=group(x,y,0,p);
  tube(g,[[0,.87,0],[.059,1.611,0],[-.08,2.533,0],[.123,3.501,0]],.072,0x62932f);
  N(7,i=>{
    let u=(i%2?1:-1),v=.791+.226*sin(i*4),a=1.244+.276*i;
    const tendril=group(.045*sin(i),a,0,g);tendril.rotation.z=-u*1.088;
    line(tendril,[0,0,0],[0,v*1.4,0],0x56841d,.031);
    const leaf=globe(tendril,0,v*.97,0,.305,.69*v,.084,[0x367b38,0x80a931,0x489842][i%3]);
    line(tendril,[0,v*.435,.085],[0,v*1.56,.089],0xb9d060,.014);
    if(i===3||i===4){
     const t=group(.91*u,a+.227,.271,g);
     tube(g,[[u*.612,a+.349,.02],[u*.81,a+.412,.134],[u*.91,a+.346,.24]],.031,0x406e22);
     lobe(t,0,-.135,0,.294,0xe34222);
     N(5,j=>globe(t,.14*cos(j*tau/5),.117,.146*sin(j*tau/5),.128,.041,.091,0x517d31))
    }
  });
  const bud=group(.122,3.505,.097,g);
  N(7,i=>{let a=tau*i/7;const petal=globe(bud,.284*cos(a),.284*sin(a),0,.229,.149,.083,0xffeca6);petal.rotation.z=a});
  lobe(bud,0,0,.037,.169,gold7);
  branch(g,0,1.047,0,.986,0xa3733d,16,.967);
  return g
 }
 function fronds(p,x=0,wide=false,s=1){
   const g=group(x,.318,.156,p);g.scale.setScalar(s);
   const r=globe(g,0,.011,0,.878,.281,.521,plain(0x957354,.01,.81));
   N(7,j=>tube(g,[[0,.311,0],[.12*cos(tau*j/7),.284,.134*sin(tau*j/7)],[.41*cos(tau*j/7),.232,.31*sin(tau*j/7)]],.042,0x738234));
   N(wide?5:3,i=>{
    const v=group(0,.222,.011+i*.065,g);v.rotation.z=wide?(.351*(i-2)):.451*(i-1);
    v.scale.y=wide?(i===2?1:.739):i===1?1:.761;
    let pts=[],ind=[],cols=[];
    for(let j=0;j<=62;j++)for(let n=0;n<=14;n++){
      const t=j/62,b=(n-7)/7,k=t*3.49,a=abs(b),edge=cos(t*13*pi+b*1.34);
      const w=(wide?.365+.147*sin(t*8):.501+.216*edge)*Math.pow(Math.max(0,sin(t*pi)),.54);
      pts.push(w*b+.103*sin(6*t+i),k+.041*edge*a,.131*sin(t*14+i+.621*b)+a*a*.157*sin(t*24+2*i+b));
      const c=col(wide?0x429e2b:0x667a26).clone();c.multiplyScalar(.66+.44*t+.231*(1-a)+.118*edge);cols.push(c.r,c.g,c.b);
      const l=j*15+n;if(j&&n)ind.push(l-16,l-15,l,l-16,l,l-1)
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(ind);geo.computeVertexNormals();
    mesh(v,geo,plain(0xffffff,.02,.347,{vertexColors:true,side:T.DoubleSide}),0,0,0);
    if(!wide)tube(v,N(23,j=>[.103*sin(6*j/23+i),j*3.49/23,.054+.131*sin(14*j/23+i)]),.036,0x9d982f)
   });return g
 }
 function dog(p,x=2.1){
  const g=group(x,.181,.21,p),fur=plain(0xd88d3a,0,.71),tan=plain(0x9c5426,0,.66),pale=0xffebb7;
  globe(g,.012,1.22,0,1.127,.556,.522,fur);globe(g,-.604,1.182,.087,.477,.451,.506,pale);
  const neck=group(-.776,1.771,-.016,g);
  globe(neck,0,-.029,0,.434,.694,.502,fur);hoop(neck,0,.077,0,.487,.081,aqua);
  const head=group(-.866,2.261,0,g);head.rotation.y=-.392;
  globe(head,0,0,0,.691,.677,.62,fur);
  [-1,1].forEach(s=>{
    globe(head,s*.594,-.057,-.091,.234,.589,.346,tan).rotation.z=.212*s;
    lobe(head,.227*s,.064,.554,.092,ink7);lobe(head,.229*s-.022,.094,.634,.029,white)
  });
  globe(head,0,-.223,.531,.396,.246,.305,pale);
  globe(head,0,-.104,.803,.138,.093,.127,ink7);globe(head,0,-.419,.564,.078,.115,.117,0xec8761);
  const legs=N(4,i=>{const v=group((i<2?-.68:.705),1.123,.278*(i%2?1:-1),g);
    cylinder(v,0,-.491,0,.194,.122,1.015,fur);globe(v,-.063,-1.019,0,.223,.136,.174,pale);return v});
  const tail=group(.897,1.359,0,g);
  tube(tail,[[0,0,0],[.461,.243,0],[.78,.844,.012],[.561,.964,0]],.105,fur);
  return u=>{legs.forEach((v,j)=>v.rotation.z=.267*cos(tau*2.05*u+(j%3?0:pi)));tail.rotation.y=.66*sin(17*u);head.rotation.z=.114*cos(11*u)}
 }
 function fish(p,x,y,z,s=1){
  const g=group(x,y,z,p);g.scale.setScalar(s);
  globe(g,0,0,0,1.082,.514,.424,matWater(0xe59b26));
  const fin=globe(g,0,.39,0,.384,.261,.088,0xe57129);
  const tail=group(.875,0,0,g);
  [-1,1].forEach(a=>globe(tail,.224,a*.143,0,.422,.186,.107,0xd55827).rotation.z=a*.636);
  lobe(g,-.648,.137,.306,.129,white);lobe(g,-.693,.14,.41,.074,ink7);
  globe(g,.226,-.078,.366,.339,.144,.119,0xf36227).rotation.z=-.382;return g
 }

 function cabinet(p,ice){
  const g=group(0,.024,0,p);
  box(g,0,2.088,-.672,4.292,4.018,.167,ice?0xcce4ea:0xd9b389,.078);
  for(let x of [-2.026,2.026])box(g,x,2.088,0,.241,4.018,1.574,ice?steel5:wood,.099);
  for(let y of [.214,4.014])box(g,0,y,0,4.285,.226,1.579,ice?steel5:wood,.104);
  box(g,0,1.717,0,4,.116,1.55,ice?0x83b5cf:0x96683c,.051);
  let doors=[];
  for(let i of [-1,1]){
   const door=group(i*2.094,2.113,.779,g);
   box(door,-i,0,0,2.024,3.874,.229,ice?chalk:0xc98e55,.106);box(door,-i*1.804,0,.172,.099,.918,.144,ice?ink7:0x754730,.037);
   doors.push(door)
  }
  if(ice){
   [1.058,2.64].forEach((y,i)=>{
     const a=group(i?-.676:.567,y,0,g),w=i?1.838:2.186;
     box(a,0,-.059,0,w,1.007,1.054,glow(0xe4faff,.307),.14);
     N(17,j=>{const x=(rnd(j+2)-.5)*(w-.557),z=(rnd(j+11)-.5)*.679;
       lobe(a,x,-.306+.424*rnd(j+8),z,.202,[0xdd4834,0x599936,0xf79719][j%3])});
     box(a,0,.437,0,w+.083,.167,1.109,aqua,.077);
     for(let t of [-1,1])box(a,t*w*.379,.352,.565,.239,.229,.087,0x144d61,.029)
   });
   const milk7=group(1.115,2.422,0,g);box(milk7,0,0,0,.789,1.237,.734,chalk);box(milk7,0,.136,0,.813,.35,.768,0x62b9d3);
   cylinder(milk7,0,.727,0,.18,.395,.229,chalk);cyl(milk7,0,.876,0,.195,.121,blue5);
   label('밀폐 용기',-3.164,2.845,.76,g,.466,jade);line(g,[-2.799,2.845,.845],[-.675,3.083,.662],aqua,.036)
  }else{
   line(g,[-1.863,3.576,.21],[1.89,3.576,.21],steel5,.045);
   [-1,1].forEach((u,i)=>{
    const t=group(u*.871,2.541,.123,g),c=i?0x48a8ad:0xf1a632;
    ring(t,0,.921,.027,.136,.027,steel5);
    for(let s of [-1,1]){
      line(t,[0,.81,0],[s*.644,.526,0],ink7,.027);
      box(t,s*.549,.344,0,.353,.535,.337,c,.051).rotation.z=s*.632
    }
    box(t,0,-.012,0,.918,1.413,.263,c,.127);
    ring(t,0,.627,.049,.175,.048,chalk);
    for(let y of [.018,-.222,-.462])box(t,0,y,.121,.908,.055,.044,chalk,.018)
   });
   N(4,j=>box(g,-.769,.487+.26*j,.036,1.811,.246,1.012,[0x5986a1,0xefb665,0xffefd3,0xd57162][j],.115));
   const dehumid=group(1.097,.81,0,g);
   cylinder(dehumid,0,0,0,.496,.418,.91,chalk);
   cyl(dehumid,0,.475,0,.527,.145,0x3c889f);
   for(let j=-2;j<3;j++)box(dehumid,j*.124,.551,0,.04,.015,.61,ink7,.005);
   label('습기 제거제',3.292,1.139,.91,g,.451,indigo);line(g,[1.103,1.087,.577],[2.872,1.234,1.201],0x217399,.03)
  }
  return {g,show:u=>doors.forEach((d,i)=>d.rotation.y=(i?1:-1)*2.117*ease(u,0,.741))}
 }

 const names={"C01":["재물대","접안렌즈","대물렌즈"],"C02":["낮은 배율","높은 배율","렌즈의 위치"],"C03":["버섯 옆면","갓 안쪽","곰팡이 확대"],"C04":["실 모양 찾기","무리로 묶기"],"C05":["자라는 자리","몸의 구조","양분 얻기"],"C06":["화면과 렌즈","넓은 시야","좁은 시야"],"C07":["전체 모습","마디 찾기","초록색 띠"],"C08":["빛과 양분","생김새 비교"],"C09":["몸의 모양","짧은 털","움직임"],"C10":["해캄","짚신벌레","아메바"],"C11":["연못","바다","파래 확대"],"P01":["몸을 이룬 실","양분의 출처"],"P02":["옷 보관","음식 보관"],"P03":["붙어 있는 부분","꽃과 열매","빛과 양분"],"P04":["움직임","몸의 구조","사는 곳"],"F01":["초록색 몸","움직이는 모습"],"F02":["동물의 먹이","식품 원료","생물 연료"],"F03":["다양한 원료","다시 얻는 자원","배출량 비교"]}[q];
 let draw=()=>{};
 const order=({C01:[0,1,0],C03:[1,2,0],C05:[0,0,1],C11:[0,0,1],P03:[2,0,1],P04:[2,0,1],F01:[0,1,0]})[q]||(names.length===2?[0,0,1]:[0,1,2]);
 const bottom=(list,c=indigo)=>card(list,0,-2.365,c,.509);
 if(q==='C01'||q==='C02'){
  const g=scope(root,-2.118),spot=disc(root,2.019,2.171,0,1.937),obj=mushroom(spot,0,-.04,.13,.949);
  // Keep the circular viewing field facing the viewer while the instrument turns.
  hud.add(g,spot);const a=q==='C01';
  const tags=[point(g,-.8,.37,1.046,'재물대',-.993,1.289),point(g,-.44,4.21,.944,'접안렌즈',-1.364,3.62),point(g,.311,1.819,.542,'대물렌즈',1.154,1.34,rust)];
  const note=bottom(a?['물체가 놓인 곳','눈에 가까운 렌즈','물체에 가까운 렌즈']:['넓은 범위 · 전체 모습','좁은 범위 · 주름 확대','눈 쪽과 물체 쪽']);
  if(!a)spot.children[0].position.z=-2.16;
  const rim=new T.MeshBasicMaterial({color:0xeaf7f7,side:T.DoubleSide,depthWrite:true});
  if(!a){mesh(spot,new T.RingGeometry(1.925,3.437,90),rim,0,0,3.5);ring(spot,0,0,3.6,1.98,.081,ink7)}
  draw=(k,u,book)=>{
    note(k);const v=ease(u,.07,.96);
    tags.forEach((t,i)=>t.visible=a?(book===0?false:book===1?i>0:k===i):k===2&&i>0);
    g.rotation.y=-.53+v*.282+1.176*Math.tanh(angle);g.rotation.x=.452*tilt;
    const high=!a&&k===1;
    obj.rotation.x=a?.05*cos(u*4):(-.687-(high?.14:0)*v);
    obj.rotation.y=.174+.64*v+.64*angle;
    obj.scale.setScalar(.94+(high?.938*v:0));obj.position.y=-.066-(high?1.18*v:0);obj.position.x=high?-.06*v:0;g.position.x=high?-2.724:-2.118; if(!a)spot.children[4].visible=high
  }
 }else if(q==='C03'){
  const cap=mushroom(root,0,2.141,.028,1.21),field=disc(root),model=mold(field,0,.011,.147,.957);
  const tags=[point(root,.85,3.176,1.11,'갓',2.428,3.514),point(root,.226,1.054,.303,'자루',2.502,1.505),point(root,.872,2.267,1.652,'주름',2.72,2.891,rust),point(root,.003,2.724,.632,'공 모양',3.285,3.455),point(root,-.544,1.343,.584,'균사',-3.245,.98,rust)];
  const pairNote=bottom(['다른 생물에서 양분을 얻음']);
  draw=(k,u,book)=>{const v=ease(u),pair=book===2;field.visible=k===2||pair;cap.visible=k!==2;pairNote(pair?0:-1);
    field.position.x=pair?2.26:0;cap.position.x=pair?-2.267:0;cap.scale.setScalar(pair?1.129:1.21);
    tags.forEach((t,i)=>t.visible=!pair&&[0,0,1,2,2][i]===k&&v>.382);cap.rotation.x=k===1?-.28-1.011*v:.218-.174*v;cap.rotation.y=.24*v;model.rotation.y=.429*(1-v)}
 }else if(q==='C04'||q==='P01'){
  const ml=disc(root,-2.31),mr=disc(root,2.31);
  const cap=mushroom(ml,0,.391,.172,.861),branch7=group(0,-.912,.268,ml);branch(branch7,0,0,.2,1.27,0x945b39,18,.812);
  const model=mold(mr,0,.022,.17,1),a=q==='C04';
  const tags=bottom(a?['균사 · 몸을 이루는 구조','균류 · 버섯과 곰팡이']:['균사로 이루어진 몸','스스로 양분을 만들지 못함']);
  const pointers=[-1,1].map(s=>arrow(root,[2.446*s,.204,1.408],[2.39*s,1.168,.722],orange,.062));
  const group7=ring(root,0,2.15,.28,1,.016,emerald);group7.scale.set(4.688,2.086,1);group7.rotation.x=-pitch;
  draw=(k,u)=>{const v=ease(u);model.rotation.y=-.267+.333*v;cap.rotation.x=.11-v*.345;group7.visible=k===1&&a;tags(k);pointers.forEach(n=>{n.visible=!k;n.position.y=.221-.258*(1-v)})}
 }else if(q==='C06'){
  const unit=digital(root,-2.441),tablet=group(1.965,2.141,0);tablet.rotation.x=-pitch;
  box(tablet,0,0,-.137,5.13,3.496,.213,ink7,.087);box(tablet,0,0,0,4.738,3.129,.099,0xf4edcf,.028);
  const figs=[algae(tablet,4,4.343,.155),algae(tablet,3,4.149,.268),algae(tablet,1,4.244,.65)];
  const tip=point(root,-2.789,1.08,-.589,'대물렌즈',-3.453,1.929);
  hud.add(tablet,unit,tip);
  const note=bottom(['디지털 현미경과 화면','낮은 배율 · 여러 가닥','높은 배율 · 한 가닥의 일부']);
  draw=(k,u)=>{const v=ease(u);tip.visible=!k;isolate(figs,k);note(k);unit.rotation.y=-.343+.343*v+.384*Math.tanh(angle);unit.rotation.x=.216*tilt;
    figs.forEach((o,j)=>{o.position.z=.816;o.rotation.x=.734*Math.tanh(angle);o.rotation.z=-.08+.139*v;o.scale.setScalar(.88+.116*v)})}
 }else if(q==='C07'){
  const all=matting(root,0,2.15,0,6.84,44),small=algae(center(),1,7.46,.416),large=algae(center(),1,7.122,.953);
  const ptr=[point(root,.746,2.512,.255,'마디 사이의 경계',1.212,3.839),point(root,-.674,2.713,.687,'초록색 띠',-2.116,3.798)];
  const note=bottom(['머리카락처럼 긴 여러 가닥','여러 마디가 이어진 한 가닥','마디 안쪽 확대']);
  draw=(k,u)=>{const v=ease(u);isolate([all,small,large],k);isolate(ptr,k-1);note(k);
    all.rotation.y=.581*(1-v);small.rotation.z=.243*(1-v);large.rotation.x=-1+1.167*v}
 }
 else if(q==='C09'||q==='C10'||q==='F01'){
  const shoe=q==='C09',eye=q==='F01';
  pond(root);const proto=creature(root,eye?'eye':'shoe'),g=proto.g;
  const note=bottom(shoe?['길쭉하고 투명한 몸','몸을 덮은 짧은 털','물속을 빠르게 헤엄침']:eye?['초록색 알갱이 · 빛으로 양분 만들기','긴 털로 헤엄치는 원생생물']:['여러 가닥이 얽힌 모습','짧은 털로 이동','몸의 모양이 달라짐']);
  const tag=eye?point(root,-.219,2.642,1.046,'초록색 알갱이',-2.36,3.758):point(root,1.822,3.642,.792,'짧은 털',3.632,3.853);
  const extra=!shoe&&!eye,amoeba=extra?creature(root,'amoeba',0,2.151,.481,1.073):null,heap=extra?matting(root,0,2.14,.35,5.84):null;
  const echo=(shoe||eye)?N(5,j=>lobe(root,0,0,0,.045+.008*j,glow(0x6babc6,.624))):[];
  draw=(k,u)=>{note(k);const v=ease(u);if(extra){
    isolate([heap,g,amoeba.g],k);amoeba.tick(u);heap.rotation.y=.467*v;amoeba.g.position.x=-.213+.443*v
  }
   const go=shoe?k===2:eye?k===1:k===1;
   g.scale.setScalar(go?.837:shoe?k?1.739:1.37:1.267);
   g.position.x=go?-2.21+3.858*u:eye?-.641:0;g.position.y=2.153+(go?.416*sin(5.48*u):0);
   g.rotation.z=go?.334*cos(5.48*u):shoe?k?.107:.253-.448*v:eye?.267-.289*v:0;
   g.rotation.x=go?.243*sin(tau*u):-.16+.31*v;
   proto.tick(u);echo.forEach((o,i)=>{o.position.set(g.position.x-1.902-.257*i,g.position.y+.064*cos(i+u*13),0);o.visible=go&&o.position.x>-3.924});
   tag.visible=v>.681&&(shoe?k===1:eye?k===0:false)
  }
 }else if(q==='P04'){
  pond(root,-2.27,4.138);const a=creature(root,'shoe',-2.319,2.244,.38,.721),run=dog(root);
  plinth(root,2.019,.013,0,3.889,2.466);
  label('짚신벌레 · 확대',-2.277,.572,0,root,.492,indigo);label('개',2.221,3.697,0,root,.52,rust);
  const note=bottom(['스스로 움직임','하나의 세포와 여러 기관','물속과 땅 위']);
  const words=[point(root,1.164,2.459,.985,'눈',.542,3.346),point(root,.828,2.248,1.16,'코',.35,1.699,rust)];
  draw=(k,u)=>{note(k);const v=ease(u);a.g.position.x=-2.471+.386*v;a.g.rotation.z=.464*sin(tau*u);a.tick(u);run(k===0?u:.56);words.forEach(w=>w.visible=k===1&&v>.467)}
 }
 else if(['C05','C08','P03'].includes(q)){
  const fungus=q==='C05',thread=q==='C08',bot=botanical(root,2.135);
  plinth(root,2.135,-.016,0);const sun=group(-.074,3.605,.268);
  lobe(sun,0,0,0,.279,0xffaa1a);N(9,i=>{const a=i*tau/9;line(sun,[.39*cos(a),.39*sin(a),0],[.591*cos(a),.591*sin(a),0],gold7,.042)});
  let item;const traces=[-1,1].map(i=>arrow(root,[i*.361,3.216,.213],[i*1.544,2.255,.37],gold7,.064));
  if(fungus){
    plinth(root,-2.128,-.016,0);
    const log=group(-2.165,.513,0);log.rotation.z=h;log.rotation.x=.137;
    cyl(log,0,0,0,.453,3.089,wood);
    N(16,j=>{let a=j*tau/16;line(log,[.441*cos(a),-1.522,.441*sin(a)],[.441*cos(a),1.526,.441*sin(a)],j%2?0x67412b:0xc0874a,.041)});
    item=mushroom(root,-2.154,2.33,0,.887);traces[0].position.set(-2.517,.637,.895);traces[0].rotation.z=0;
  }else{
   pond(root,-2.211,4.272);
   item=thread?matting(root,-2.191,2.076,.14,4.188,26):fronds(root,-2.142,false,.91);
  }
  label(fungus?'버섯':thread?'해캄':'미역',-2.129,.647,1.126,root,.451,indigo);label('꽃이 피는 식물',2.135,.647,1.11,root,.45,rust);
  const note=bottom(fungus?['한곳에 붙어 있음','갓과 자루 · 뿌리와 줄기와 잎','나무토막에서 얻음 · 빛을 이용함']:thread?['빛을 이용해 양분을 만듦','뿌리와 줄기, 잎의 구별']:['몸을 붙이는 부분 · 뿌리','미역은 꽃과 열매가 없음','둘 다 빛을 이용함']);
  const tag=thread?null:point(root,-2.193,.895,.429,fun7(),-.49,1.422);
  const bodyParts=fungus?[point(root,-1.024,3.011,.632,'갓',-.014,3.441),point(root,-1.943,1.775,.429,'자루',-.455,1.945,rust),point(root,2.171,1.676,.134,'줄기',3.822,1.352),point(root,2.947,3.363,.049,'잎',3.862,3.838)]:[];
  function fun7(){return fungus?'나무토막':'붙어 있는 부분'}
  draw=(k,u)=>{const v=ease(u);note(k);bodyParts.forEach(t=>t.visible=k===1&&v>.522);const sunny=k===(thread?0:2);bot.rotation.y=-.513+.714*v;item.rotation.y=.45-.645*v;
   sun.visible=sunny;sun.rotation.z=u*.731;traces.forEach((a,i)=>{a.visible=sunny&&(!fungus||i===1);a.scale.setScalar(.51+.49*v)});if(tag)tag.visible=k===(fungus?2:0)&&v>.472}
 }else if(q==='C11'){
  const pool=group(),sea=group(),lone=group();pond(root);
  const shore=matting(pool,-2.73,2.238,.376,3.125),shoe=creature(pool,'shoe',0,2.496,.442,.559);
  const moon=group(2.75,2.298,.288,pool);
  N(63,i=>{let u=i/62;const r=.028+.261*sin(u*pi)**.782;lobe(moon,-1+2*u,.69*(u*2-1)**2,0,r,0x68a338)});
  const kelp7=fronds(sea,-1.862,false,.93),laver=fronds(sea,1.911,true,.928),big=fronds(lone,0,true,.967);
  ['해캄','짚신벌레','반달말'].forEach((s,i)=>label(s,(i-1)*2.741,.748,0,pool,.469,indigo));
  label('미역',-1.88,.703,.864,sea,.478,indigo);label('파래',1.89,.703,.864,sea,.478,jade);
  const note=bottom(['민물에 사는 원생생물 · 확대 모형','바다에 사는 해조류','파래의 얇은 몸']);
  draw=(k,u)=>{isolate([pool,sea,lone],k);note(k);shoe.tick(u);shoe.g.rotation.z=.649*sin(4.06*u);moon.rotation.z=.224*u;shore.rotation.y=.42*u;
    [kelp7,laver,big].forEach((a,i)=>a.rotation.y=(i===2?1.17:.416)*(.81-u))}
 }
 else if(q==='P02'){
  const a=cabinet(root,false),b=cabinet(root,true);
  const note=bottom(['옷은 잘 말려 보관하기','밀폐한 뒤 냉장 보관하기']);
  draw=(k,u)=>{a.g.visible=!k;b.g.visible=!!k;a.show(u);b.show(u);note(k)}
 }else if(q==='F02'||q==='F03'){
  const life=q==='F02',note=bottom(life?['물고기 사료','음료와 과자의 재료','교통수단의 연료']:['생물 연료의 다양한 원료','생물 자원은 다시 얻을 수 있음','전 과정에서 배출을 줄일 수도 있음']);
  const groups=N(3,()=>group());
  function bottle(p,x,z,scale,drink=false){
   const g=group(x,.183,z,p);g.scale.setScalar(scale);
   cylinder(g,0,1.148,0,.668,.61,2.297,drink?0x78a42d:0xe6a52a);
   cylinder(g,0,2.499,0,.276,.667,.426,drink?0x82b136:0xefa929);
   cyl(g,0,2.855,0,.273,.291,drink?0x648831:0xf9b839);
   cyl(g,0,3.091,0,.335,.301,drink?0x405724:0x277575);
   cyl(g,0,1.19,0,.666,1.104,milk);
   globe(g,0,1.235,.667,.186,.351,.057,0x3b8228).rotation.z=-.553;
   line(g,[-.142,1.013,.737],[.112,1.43,.742],milk,.021);
   return g
  }
  function tank(p,x,s=1){
   const g=group(x,.188,0,p);g.scale.setScalar(s);
   box(g,0,1.343,0,2.25,2.627,1.163,aqua,.199);
   box(g,.087,3.035,0,1.137,.161,.729,ink5,.073);
   [-1,1].forEach(t=>box(g,.087+.504*t,2.815,0,.186,.569,.732,ink5,.065));
   cyl(g,-.795,2.775,0,.261,.235,0xe48d23);
   globe(g,0,1.277,.602,.646,.646,.046,milk);
   globe(g,0,1.33,.718,.193,.47,.066,0x639632).rotation.z=-.609;
   return g
  }
  function car(p,x){
   const g=group(x,.172,0,p);
   box(g,0,.829,0,3.73,.808,1.811,0xe89419,.231);
   box(g,.136,1.313,0,2.393,1.173,1.616,0xe89419,.314);
   [-1,1].forEach(s=>{
    for(let m of [-1,1]){
     box(g,.159+s*.543,1.501,.799*m,.915,.488,.069,0x43738a,.026);
     const w=barrel(g,s*1.112,.494,m*.866,h,.473,.331,ink7);
     hoop(w,0,.174*m,0,.206,.094,chalk)
    }
    box(g,s*1.783,.975,.611,.172,.241,.381,s<0?milk:red,.066)
   });return g
  }
  if(life){
   const scope=disc(root,-2.478,2.167,0,1.648),eye=creature(scope,'eye',-.294,-.054,.233,.578);
   const hint=arrow(root,[-.633,2.072,.036],[.544,2.072,.036],orange,.067);
   eye.g.rotation.z=.491;label('유글레나',-2.468,.455,.3,root,.478,jade);
   plinth(root,2.427,.054,0,3.887,2.365);
   const bowl=fish(groups[0],2.264,2.276,.321,1.061);bowl.rotation.z=.253;
   const pellets=grains(groups[0],69,1);
   N(69,i=>pellets.put(2.429+1.14*cos(i*2.39)*sqrt(rnd(i+86)),.336+.231*rnd(i+9),.717*sin(i*2.39),.143,.114,.117,i%2?0x82481f:0x996629));pellets.end();
   label('사료',2.44,.84,.838,groups[0],.438,rust);
   const juice=bottle(groups[1],1.78,.069,1.106,true);
   N(3,i=>{const x=3.206+.072*sin(i*5),y=.314+i*.236;
    cyl(groups[1],x,y,.343,.589,.185,0xd89f54,36);
    N(7,j=>globe(groups[1],x+.379*cos(j*tau/7),y+.094,.343+.371*sin(j*tau/7),.071,.023,.041,0x7a491c))
   });
   const bio=tank(groups[2],2.449,1.038);label('생물 연료',2.431,1.109,1.239,groups[2],.498,jade);
   draw=(k,u)=>{isolate(groups,k);note(k);eye.tick(u);eye.g.rotation.z=.592-.279*ease(u);bowl.position.y=2.395+.194*sin(tau*u);
    hint.scale.setScalar(.35+.65*ease(u));bio.rotation.y=.71-.933*ease(u);juice.rotation.y=.49-.55*ease(u)}
  }else{
   const l=groups[0],m=groups[1],r=groups[2];
   plinth(l,0,.049,0,7.544,2.513);const veg=bottle(l,-2.736,0,.992),used=bottle(l,0,0,.897),eye=creature(l,'eye',2.532,2.074,.343,.832);
   eye.g.rotation.z=.758;used.children[0].material.color.setHex(0xb66716);used.children[1].material.color.setHex(0xbf791d);
   ['식물의 기름','쓰고 남은 식용유','유글레나'].forEach((s,i)=>label(s,(i-1)*2.715,.609,1.187,l,.47,indigo));
   const plant=botanical(m,1.807);plinth(m,1.903,.034,0);plinth(m,-2.145,.035,0);
   N(12,i=>{const col=plain(0x293448,.076,.69);
    const c=mesh(m,new T.DodecahedronGeometry(.533,0),col,-2.033+1.074*cos(i*2.4)*(1-i*.073),.693+i*.133,.777*sin(i*2.4)*(1-i*.07));c.rotation.set(i,.6*i,.9*i)});
   label('석탄',-2.132,2.847,.081,m,.509,rust);label('식물',3.789,2.982,.358,m,.487,jade);
   plinth(r,0,.036,0,8.568,2.991);
   const car7=car(r,1.369),can=tank(r,-2.403,.97);can.rotation.y=-.374;
   const bubbles=N(5,i=>globe(r,3.246,1.089,0,.255,.171,.214,glow(0x657481,.59)));
   label('탈 때 이산화 탄소가 나옴',1.264,3.827,.186,r,.502,indigo);
   const bar=arrow(r,[-1.22,1.534,0],[-.468,1.534,0],gold7,.048);
   draw=(k,u)=>{isolate(groups,k);note(k);eye.tick(u);veg.rotation.y=.303-.523*ease(u);used.rotation.y=.5-.675*ease(u);plant.rotation.y=.75*(1-u);
    car7.position.x=1.778-.624*u;bar.scale.setScalar(.222+.778*ease(u));
    bubbles.forEach((b,i)=>{let v=frac(u*.87+i/5);b.position.set(car7.position.x+1.94+.937*v,1.087+1.816*v,.062);b.scale.setScalar(.124+.181*v);b.material.opacity=.8-.658*v})}
  }
 }else throw Error(id);
 const header=card(names,0,2.435,jade,.536);
 const boardHeader=card(({C01:['버섯이 놓일 자리','눈 쪽과 물체 쪽','재물대'],C03:['갓의 안쪽','곰팡이 확대','버섯과 곰팡이'],C05:['버섯과 식물','자라는 자리','몸의 구조'],F01:['연두벌레','움직이는 모습','유글레나']})[q]||[],0,2.435,jade,.536);
 animate=(t,p)=>{
  hud.quaternion.setFromEuler(new T.Euler(tilt,angle,0,'YXZ')).invert();
  const direct=Number.isInteger(p)&&p>=0,i=min(2,Math.floor(max(0,t))),k=direct?p:order[i],u=cl(direct?t/3:t-i);
  const headerAlt=!direct&&['C01','C03','C05','F01'].includes(q);
  header(headerAlt?-1:k);boardHeader(headerAlt?i:-1);
  draw(k,u,direct?-1:i)
 }
} else

if(id.startsWith('u8-')){
 root.children.forEach(c=>c.visible=false);
 const q=id.slice(3),min=Math.min,max=Math.max,abs=Math.abs,exp=Math.exp,round=Math.round,sqrt=Math.sqrt,
   N=(n,f)=>Array.from({length:n},(_,j)=>f(j)),cl=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t,
   frac=x=>x-Math.floor(x),rnd=x=>frac(sin(123.41*x+963.44)*17331.412),
   V=(x,y,z)=>new T.Vector3(x,y,z),tau=2*pi,ink5=0x194662,orange=0xf69c2b,cream=0xffedc3,snow=0xf4ffff,
   blue5=0x167aa4,emerald=0x007e65,dark='#183e55',jade='#006859',rust='#974522',indigo='#19568e';
 const palette=new Map, col=c=>{if(!palette.has(c))palette.set(c,new T.Color(c));return palette.get(c)};
 const cyl=(p,x,y,z,r,len,c,n=28)=>cylinder(p,x,y,z,r,r,len,c,n);
 const globe=(p,x,y,z,a,b,d,m)=>{const o=mesh(p,new T.SphereGeometry(1,18,12),m,x,y,z);o.scale.set(a,b,d);return o};
 const hoop=(p,x,y,z,r,d,m)=>{const o=ring(p,x,y,z,r,d,m);o.rotation.x=h;return o};
 const top=(p,x,y,z,w,l,m)=>{const o=mesh(p,new T.PlaneGeometry(w,l),m,x,y,z);o.rotation.x=-h;return o};
 const matWater=(c=0x259ac2,a=1)=>new T.MeshPhysicalMaterial({color:c,roughness:.19,metalness:.08,clearcoat:.74,clearcoatRoughness:.14,side:T.DoubleSide,...(a<1?{transparent:true,depthWrite:false,opacity:a}:{})});
 const dry=plain(0xc08a51,0,.86),steel5=plain(0x95b8c4,.45,.28),chalk=plain(0xe8f0ed,.02,.48),beam5=plain(0x38566a,.23,.34);
 // One draw per material for all the small details, stable for every view.
 function batch(p,type,count,mat=plain(white,.02,.79)){
  const o=add(p,new T.InstancedMesh(type,mat,count)),d=new T.Object3D();
  o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  o.begin=()=>o.count=0;
  o.put=(x,y,z,a,b,c,color,rot=0,roll=0)=>{
    if(o.count>=count)return;
    d.position.set(x,y,z);d.scale.set(a,b,c);d.rotation.set(0,rot,roll,'YXZ');d.updateMatrix();
    o.setMatrixAt(o.count,d.matrix);o.setColorAt(o.count,col(color));o.count++
  };
  o.end=()=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true};
  return o
 }
 const grains=(p,n,detail=0,m)=>batch(p,new T.IcosahedronGeometry(1,detail),n,m);
 const plainDots=(p,n)=>grains(p,n,0,new T.MeshBasicMaterial({color:0xffffff}));
 function arrow(p,a,b,c=0xffaa22,r=.05){
  const A=V(...a),D=V(...b).sub(A),l=D.length(),g=group(...a,p),s=min(.32,l*.37);
  g.quaternion.setFromUnitVectors(V(0,1,0),D.normalize());
  cyl(g,0,(l-s)/2,0,r,l-s,c,12);cylinder(g,0,l-s/2,0,.002,r*2.88,s,c,18);return g
 }
 let pitch=.66,cy=.98;angle=0;
 function lens(a,y){pitch=a;cy=y;camera(a,y)}
 const hud=group();
 function card(rows,x=0,y=2.42,c=dark,size=.51){
  const a=rows.map((s,i)=>label(s,x,cy+y*cos(pitch),-y*sin(pitch),hud,size,Array.isArray(c)?c[i]:c));
  return i=>a.forEach((v,j)=>v.visible=j===i)
 }
 function pin(p,s,x,y,z,c=dark,off=.58,sz=.5){
  const g=group(x,y,z,p);
  line(g,[0,0,0],[0,off,0],cream,.024);globe(g,0,0,0,.076,.076,.076,orange);label(s,0,off+.177,0,g,sz,c);return g
 }
 lens(.14,2.17);
 const ink7=plain(0x122f44,.31,.24), aqua=0x169789, deep7=0x094465, lensBlue=matWater(0x178fb0),
 wood=plain(0x8c4d29,0,.75),kelp=0x467b36, gold7=0xf7a937, milk=0xfcf3db;
 const center=(p=root,x=0,y=2.15,z=0)=>group(x,y,z,p);
 const isolate=(arr,k)=>arr.forEach((a,i)=>a.visible=k===i);
 const glow=(c,a=.4)=>plain(c,.06,.24,{transparent:true,opacity:a,depthWrite:false,side:T.DoubleSide});
 function plinth(p,x=0,y=.055,z=0,w=3.74,d=2.32){
  const g=group(x,y,z,p);
  box(g,0,0,0,w,.21,d,chalk,.09);box(g,0,-.111,0,w-.13,.157,d-.12,steel5,.064);
  shadow(0,0,w*1.25,d*1.28,-.204,g);shadow(0,0,w*.89,d*.86,.109,g);return g
 }
 // Field aperture and curved fibers, adapted from docssam1/lete-on science-lab/scenes/specimens-mold.js
 // lines 98-116, blob 96aa6213d370c30cbf678dc5c33069ac447c0d22. Each model is a fixed illustration.
 function disc(p,x=0,y=2.14,z=0,r=1.94,shade=0xf2efd7){
  const g=group(x,y,z,p);g.rotation.x=-pitch;
  mesh(g,new T.CircleGeometry(r,72),plain(shade,0,.94,{side:T.DoubleSide}),0,0,-.033);
  ring(g,0,0,0,r+.033,.083,ink7);ring(g,0,0,.07,r+.042,.026,steel5);return g
 }
 const tube=(p,pts,r,c,n=24)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),n,r,7),c,0,0,0);
 const lobe=(p,x,y,z,r,mat)=>globe(p,x,y,z,r,r,r,mat);
 function branch(p,x,y,z,a=1,c=0x927536,count=14,d=1){
   for(let i=0;i<count;i++){
    let u=(2*i/(count-1)-1),j=7.26*i,k=.6+.4*rnd(j+3),pts=N(7,n=>{
      const t=n/6,v=a*u*t*k;
      return [x+v+.044*sin(18*t+j),y-d*t*(.64+rnd(j+2)*.39)*(1-.45*abs(u)),z+.22*cos(3*t+j)]
    });tube(p,pts,.022,c,13);if(i%2)tube(p,[pts[3],pts[4].map((u,m)=>u+(m===0?.104:0)),pts[5].map((u,m)=>u+(m===0?.284:0))],.012,c,8);
   }
 }
 function point(p,x,y,z,s,x1,y1,c=indigo){
  const g=group(0,0,0,p);
  line(g,[x,y,z],[x1,y1,.85],c===rust?0xdd652e:0x2373a8,.026);
  lobe(g,x,y,z,.102,gold7);label(s,x1,y1,.85,g,.49,c);return g
 }
 // Enlarged cap, stalk and ring based on docssam1/anssaem-science-advisor lab3d.js
 // micro, lines 429-444, blob 04f39b080c7befc1e23b2c1081eae0a44bad672d.
 function mushroom(p,x=0,y=2,z=0,s=1){
  const g=group(x,y,z,p);g.scale.setScalar(s);
  const coat=texture(448,192,c=>{
   let a=c.createLinearGradient(0,0,0,192);a.addColorStop(0,'#64311e');a.addColorStop(.65,'#a5572d');a.addColorStop(1,'#c48c56');c.fillStyle=a;c.fillRect(0,0,448,192);
   for(let i=0;i<2600;i++){c.fillStyle=i%2?'#ffd09168':'#6f341d66';c.fillRect(448*rnd(i),192*rnd(i+8),.6+1.2*rnd(i+3),1+2.3*rnd(i+7))}
  });
  const cap=mesh(g,new T.SphereGeometry(1.478,58,23,0,tau,0,h+.04),plain(white,0,.51,{map:coat,side:T.DoubleSide}),0,.53,0);cap.scale.y=.69;
  const body=mesh(g,new T.LatheGeometry([[.008,-1.61],[.316,-1.59],[.351,-1.4],[.26,-.92],[.243,.24],[.301,.482],[.51,.546]].map(v=>new T.Vector2(...v)),36),plain(0xf1d7ae,0,.59,{side:T.DoubleSide}),0,0,0);
  globe(g,0,.495,0,1.456,.102,1.456,plain(0xc9885f,0,.64));
  const ribs=batch(g,new T.SphereGeometry(1,10,8),88);
  N(88,i=>{let a=i*tau/88,r=i%2?.915:.829;
    ribs.put(r*sin(a),.411+.032*(i%2),r*cos(a),.024,i%2?.074:.13,i%2?.492:.595,i%2?0xf1bf89:0xffdeb2,a)
  });ribs.end();
  hoop(g,0,.49,0,1.441,.043,0xb4774a);
  const flecks=grains(g,94,0);
  N(94,i=>{let a=tau*rnd(i+11),b=1.37*sqrt(rnd(i+57)),r=1.48*sin(b),w=.018+.04*rnd(i+77);
    flecks.put(r*cos(a),.533+1.024*cos(b),r*sin(a),w,.021,w,0xe3ae6e,a)
  });flecks.end();return g
 }
 function mold(p,x=0,y=2,z=0,s=1){
  const g=group(x,y,z,p);g.scale.setScalar(s);
  const fiber=plain(0xa5855b,0,.65),cap=plain(0x372d43,.02,.51);
  N(14,i=>{
    const y=-.93+.414*rnd(i+41),w=sqrt(3.3-y*y);
    tube(g,N(7,j=>[-w+.326*w*j,y+.14*sin(j*1.1+i),.15+.084*sin(j+1.71*i)]),.021,i%2?0xc6a365:0xa17250,22)
  });
  const dots=grains(g,430,0);
  N(5,i=>{
   const x=(i-2)*.586,y=[.73,1.26,.568,1.13,.44][i],z=.27+.118*sin(2*i),r=.205+.082*rnd(i+9);
   tube(g,[[x*.856,-.63,z],[x-.166+.17*sin(i),-.121,z-.05],[x,y-.04,z]],.041,fiber);
   lobe(g,x,y,z,r,cap);
   N(81,j=>{const a=j*2.4,b=Math.acos(1-2*(j+.5)/81),R=.984*r;
    dots.put(x+R*sin(b)*cos(a),y+R*cos(b),z+R*sin(b)*sin(a),.038,.038,.038,j%3?0x382a33:0x775553)
   });if(i%2)branch(g,x*.856,-.73,z,.55,0x986b4a,8,.69)
  });dots.end();return g
 }

 // Adapt the Advisor micro group and its radial hairs. Use elliptical bodies, visible contents and moving silhouettes.
 function creature(p,kind,x=0,y=2.14,z=.668,size=1){
   const g=group(x,y,z,p),ciliate=kind==='shoe',ameba=kind==='amoeba',euglena=kind==='eye';
   g.scale.setScalar(size);const skin=glow(euglena?0x98c548:ameba?0xa99bd1:0x65c9d0,euglena?.341:.271);
   const outer=new T.SphereGeometry(1,80,26),src=outer.attributes.position.array.slice(),pos=outer.attributes.position;
   const dims=(x,y,z,u)=>{
     if(ameba){const a=Math.atan2(y,x),r=1.24+.234*sin(5*a+u*4)+.202*cos(7*a-u*6)+.103*sin(9*a+u*7);return [x*r+.144*sin(5*u),y*r,.51*z]}
     if(euglena)return [1.896*x,.605*y*(1+.563*x)+.244*x*x,.49*z*(1+.495*x)];
     return [x*1.959,y*(.817+.121*x)-.156*x*x+.147*exp(-((x-.267)**2)*19)*Math.max(0,-y),z*.643]
   };
   const shell=mesh(g,outer,skin,0,0,0);
   function shape(u){for(let i=0;i<pos.count;i++)pos.setXYZ(i,...dims(...src.subarray(i*3,i*3+3),u));pos.needsUpdate=true;outer.computeVertexNormals()}
   shape(0);
   const starlight=grains(g,175,1),veins=[0x946d88,0xdfb26e,0x359080,0x397091];
   N(175,i=>{
     const x=rnd(6+i)*1.82-.91,y=(rnd(i+13)*1.72-.86)*sqrt(1-x*x),z=sin(32*i)*.43, r=.014+.03*rnd(i+48);
     const pt=dims(x*(ameba?.57:.932),y*(ameba?.57:.932),z,.4);
     starlight.put(...pt,r,r,r,euglena?0x5da331:veins[i%4])
   });starlight.end();
   globe(g,-.203,-.031,0,.323,.212,.247,plain(euglena?0x798d43:0x5a6987,.069,.293)).rotation.z=-.446;
   if(euglena){
    N(31,i=>{let x=(i*.721%1)*1.625-.73,side=i%2?1:-1;
      const y=(.417+.344*rnd(i+14))*side*sqrt(1-x*x),pt=dims(x,y,.31*cos(2*i),0);
      globe(g,...pt,.154,.079,.075,i%2?0x56a426:0x89c131).rotation.z=.94*sin(6*i+3.1)
    });
    lobe(g,1.174,.336,.441,.129,0xd04918)
   }else{
    N(5,i=>{let a=i*2.41,k=ameba?.577:1;
      const [x,y,z]=dims(.679*cos(a)*k,.563*sin(a)*k,.3,0);
      lobe(g,x,y,z,.127+.041*sin(i),glow(0xe6fff5,.691));ring(g,x,y,z,.117+.041*sin(i),.012,0x5697ab)
    })
   }
   let flag=null,hairs=null;
   if(ciliate)hairs=batch(g,new T.CylinderGeometry(.005,.012,1,5),120);
   if(euglena)flag=tube(g,[[1.876,.227,0],[2.11,.293,0],[2.721,.121,0],[3.04,.685,0]],.023,0x748d24);
   const tick=u=>{
     if(ameba)shape(u);
     if(hairs){
       hairs.begin();N(120,i=>{
         const a=i*tau/120,r=.158+.039*sin(33*a+9*u),phi=Math.atan2(1.8*sin(a),cos(a))+.306*cos(39*u+i*.431);
         const [x,y,z]=dims(cos(a),sin(a),0,u);
         hairs.put(x+.48*r*cos(phi),y+.48*r*sin(phi),z,1,r,1,0x1b6475,0,phi-h)
       });hairs.end()
     }
     if(flag){const b=flag.geometry.parameters.path.points;
       b[1].y=.25+.28*sin(19*u);b[2].y=.218-.35*sin(19*u);b[3].y=.243+.347*cos(19*u);
       const src=new T.TubeGeometry(new T.CatmullRomCurve3(b),24,.023,7);
       for(let k of ['position','normal']){flag.geometry.attributes[k].copyArray(src.attributes[k].array);flag.geometry.attributes[k].needsUpdate=true}
       src.dispose()
     }
   };
   return {g,tick}
 }

 function botanical(p,x=-2.13,y=0){
  const g=group(x,y,0,p);
  tube(g,[[0,.87,0],[.059,1.611,0],[-.08,2.533,0],[.123,3.501,0]],.072,0x62932f);
  N(7,i=>{
    let u=(i%2?1:-1),v=.791+.226*sin(i*4),a=1.244+.276*i;
    const tendril=group(.045*sin(i),a,0,g);tendril.rotation.z=-u*1.088;
    line(tendril,[0,0,0],[0,v*1.4,0],0x56841d,.031);
    const leaf=globe(tendril,0,v*.97,0,.305,.69*v,.084,[0x367b38,0x80a931,0x489842][i%3]);
    line(tendril,[0,v*.435,.085],[0,v*1.56,.089],0xb9d060,.014);
    if(i===3||i===4){
     const t=group(.91*u,a+.227,.271,g);
     tube(g,[[u*.612,a+.349,.02],[u*.81,a+.412,.134],[u*.91,a+.346,.24]],.031,0x406e22);
     lobe(t,0,-.135,0,.294,0xe34222);
     N(5,j=>globe(t,.14*cos(j*tau/5),.117,.146*sin(j*tau/5),.128,.041,.091,0x517d31))
    }
  });
  const bud=group(.122,3.505,.097,g);
  N(7,i=>{let a=tau*i/7;const petal=globe(bud,.284*cos(a),.284*sin(a),0,.229,.149,.083,0xffeca6);petal.rotation.z=a});
  lobe(bud,0,0,.037,.169,gold7);
  branch(g,0,1.047,0,.986,0xa3733d,16,.967);
  return g
 }
 function fronds(p,x=0,wide=false,s=1){
   const g=group(x,.318,.156,p);g.scale.setScalar(s);
   const r=globe(g,0,.011,0,.878,.281,.521,plain(0x957354,.01,.81));
   N(7,j=>tube(g,[[0,.311,0],[.12*cos(tau*j/7),.284,.134*sin(tau*j/7)],[.41*cos(tau*j/7),.232,.31*sin(tau*j/7)]],.042,0x738234));
   N(wide?5:3,i=>{
    const v=group(0,.222,.011+i*.065,g);v.rotation.z=wide?(.351*(i-2)):.451*(i-1);
    v.scale.y=wide?(i===2?1:.739):i===1?1:.761;
    let pts=[],ind=[],cols=[];
    for(let j=0;j<=62;j++)for(let n=0;n<=14;n++){
      const t=j/62,b=(n-7)/7,k=t*3.49,a=abs(b),edge=cos(t*13*pi+b*1.34);
      const w=(wide?.365+.147*sin(t*8):.501+.216*edge)*Math.pow(Math.max(0,sin(t*pi)),.54);
      pts.push(w*b+.103*sin(6*t+i),k+.041*edge*a,.131*sin(t*14+i+.621*b)+a*a*.157*sin(t*24+2*i+b));
      const c=col(wide?0x429e2b:0x667a26).clone();c.multiplyScalar(.66+.44*t+.231*(1-a)+.118*edge);cols.push(c.r,c.g,c.b);
      const l=j*15+n;if(j&&n)ind.push(l-16,l-15,l,l-16,l,l-1)
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(ind);geo.computeVertexNormals();
    mesh(v,geo,plain(0xffffff,.02,.347,{vertexColors:true,side:T.DoubleSide}),0,0,0);
    if(!wide)tube(v,N(23,j=>[.103*sin(6*j/23+i),j*3.49/23,.054+.131*sin(14*j/23+i)]),.036,0x9d982f)
   });return g
 }
 function dog(p,x=2.1){
  const g=group(x,.181,.21,p),fur=plain(0xd88d3a,0,.71),tan=plain(0x9c5426,0,.66),pale=0xffebb7;
  globe(g,.012,1.22,0,1.127,.556,.522,fur);globe(g,-.604,1.182,.087,.477,.451,.506,pale);
  const neck=group(-.776,1.771,-.016,g);
  globe(neck,0,-.029,0,.434,.694,.502,fur);hoop(neck,0,.077,0,.487,.081,aqua);
  const head=group(-.866,2.261,0,g);head.rotation.y=-.392;
  globe(head,0,0,0,.691,.677,.62,fur);
  [-1,1].forEach(s=>{
    globe(head,s*.594,-.057,-.091,.234,.589,.346,tan).rotation.z=.212*s;
    lobe(head,.227*s,.064,.554,.092,ink7);lobe(head,.229*s-.022,.094,.634,.029,white)
  });
  globe(head,0,-.223,.531,.396,.246,.305,pale);
  globe(head,0,-.104,.803,.138,.093,.127,ink7);globe(head,0,-.419,.564,.078,.115,.117,0xec8761);
  const legs=N(4,i=>{const v=group((i<2?-.68:.705),1.123,.278*(i%2?1:-1),g);
    cylinder(v,0,-.491,0,.194,.122,1.015,fur);globe(v,-.063,-1.019,0,.223,.136,.174,pale);return v});
  const tail=group(.897,1.359,0,g);
  tube(tail,[[0,0,0],[.461,.243,0],[.78,.844,.012],[.561,.964,0]],.105,fur);
  return u=>{legs.forEach((v,j)=>v.rotation.z=.267*cos(tau*2.05*u+(j%3?0:pi)));tail.rotation.y=.66*sin(17*u);head.rotation.z=.114*cos(11*u)}
 }
 function fish(p,x,y,z,s=1){
  const g=group(x,y,z,p);g.scale.setScalar(s);
  globe(g,0,0,0,1.082,.514,.424,matWater(0xe59b26));
  const fin=globe(g,0,.39,0,.384,.261,.088,0xe57129);
  const tail=group(.875,0,0,g);
  [-1,1].forEach(a=>globe(tail,.224,a*.143,0,.422,.186,.107,0xd55827).rotation.z=a*.636);
  lobe(g,-.648,.137,.306,.129,white);lobe(g,-.693,.14,.41,.074,ink7);
  globe(g,.226,-.078,.366,.339,.144,.119,0xf36227).rotation.z=-.382;return g
 }

 function cabinet(p,ice){
  const g=group(0,.024,0,p);
  box(g,0,2.088,-.672,4.292,4.018,.167,ice?0xcce4ea:0xd9b389,.078);
  for(let x of [-2.026,2.026])box(g,x,2.088,0,.241,4.018,1.574,ice?steel5:wood,.099);
  for(let y of [.214,4.014])box(g,0,y,0,4.285,.226,1.579,ice?steel5:wood,.104);
  box(g,0,1.717,0,4,.116,1.55,ice?0x83b5cf:0x96683c,.051);
  let doors=[];
  for(let i of [-1,1]){
   const door=group(i*2.094,2.113,.779,g);
   box(door,-i,0,0,2.024,3.874,.229,ice?chalk:0xc98e55,.106);box(door,-i*1.804,0,.172,.099,.918,.144,ice?ink7:0x754730,.037);
   doors.push(door)
  }
  if(ice){
   [1.058,2.64].forEach((y,i)=>{
     const a=group(i?-.676:.567,y,0,g),w=i?1.838:2.186;
     box(a,0,-.059,0,w,1.007,1.054,glow(0xe4faff,.307),.14);
     N(17,j=>{const x=(rnd(j+2)-.5)*(w-.557),z=(rnd(j+11)-.5)*.679;
       lobe(a,x,-.306+.424*rnd(j+8),z,.202,[0xdd4834,0x599936,0xf79719][j%3])});
     box(a,0,.437,0,w+.083,.167,1.109,aqua,.077);
     for(let t of [-1,1])box(a,t*w*.379,.352,.565,.239,.229,.087,0x144d61,.029)
   });
   const milk7=group(1.115,2.422,0,g);box(milk7,0,0,0,.789,1.237,.734,chalk);box(milk7,0,.136,0,.813,.35,.768,0x62b9d3);
   cylinder(milk7,0,.727,0,.18,.395,.229,chalk);cyl(milk7,0,.876,0,.195,.121,blue5);
   print('우유',0,.14,.39,milk7,.373,'#164863')
  }
  return {g,show:u=>doors.forEach((d,i)=>d.rotation.y=(i?1:-1)*2.117*ease(u,0,.741))}
 }

 // Static examples, not a growth or culture model. The seeded dispersion and fixed
 // count come from docssam1/anssaem-science-advisor, lab3d.js 445–451.
 function specimen(p,kind='rod'){
  const sphere=kind==='round',coil=kind==='coil',mixed=kind==='mix',single=['rod','round','coil'].includes(kind);
  const scope=disc(p,0,.08,0,1.774,coil?0xf4ddd2:sphere?0xf4e6ff:0xfff1ce);
  const a=group(0,0,.395,scope);
  const seed=i=>rnd(i+9.1),dots=grains(a,2200,0),tone=sphere?0x783fa2:coil?0x8eba25:0xd8841c;
  // Convex, rounded ends. The added surface stipple is representative only.
  function rod8(p,x,y,z,c,s,r){
   const v=group(x,y,z,p);v.scale.setScalar(s);v.rotation.z=r;
   const coat=plain(c,.054,.285);
   cylinder(v,0,0,0,.421,.421,1.451,coat,36).rotation.z=h;
   for(const j of [-1,1])lobe(v,j*.725,0,0,.421,coat);
   const k=grains(v,97,0);
   N(97,i=>{const u=i*2.41,b=1.44*(seed(i+2)-.5),rad=.423;
    k.put(b,rad*sin(u),rad*cos(u),.025,.022,.022,i%4?0xffb043:0xb7681f)
   });k.end();return v
  }
  let hairs=[];
  if(kind==='chain'){
   for(let j=0;j<3;j++)for(let i=0;i<6;i++){
    let t=(i-2.5)*.484,b=(j-1)*.846;
    lobe(a,t,b+.286*sin(2*t)+.086*cos(2*i),.217*cos(i*1.62),.263,matWater(0x349593))
   }
  }else if(kind==='rod'){
   rod8(a,0,0,.084,tone,1.22,.411);
   rod8(a,-.738,.988,0,0xc9782b,.518,-.39);
   rod8(a,.89,-.862,0,0xe6a33b,.595,.666)
  }else if(sphere){
   [[0,0],[-.7,-.244],[-.54,.522],[.194,.731],[.771,.151],[.442,-.591],[-.286,-.654],[-1.173,.291],[.736,.972],[-.443,1.216],[-1.137,-.838],[.199,-1.237],[1.156,-.459]].forEach(([x,y],i)=>{
    let z=.302*cos(i*2.283),r=.378+seed(i)*.038;z=i?.5*z:.472;
    lobe(a,x,y,z,r,plain(i%3?tone:0x9950aa,.04,.282));
    N(52,j=>{const t=j*2.4,b=Math.acos(1-2*(j+.5)/52);
     dots.put(x+r*cos(t)*sin(b),y+r*cos(b),z+r*sin(t)*sin(b),.016,.016,.016,0xd896e1)
    })
   })
  }else if(coil){
   const v=group(-.366,.177,.023,a);v.rotation.z=-.522;
   const pt=t=>[2.114*t-1.043,.213*sin(2.54*pi*t),.211*cos(2.54*pi*t)];
   const skin=matWater(0x8dbb31);tube(v,N(40,i=>pt(i/39)),.318,skin,65);
   for(const t of [0,1])lobe(v,...pt(t),.318,skin);
   v.scale.setScalar(.912);hairs=N(5,i=>{
     const pts=N(26,j=>{const [x,y,z]=pt(1),t=j/25;return [x+.193+.799*t,y+.14*sin(9*t+i)+.98*t*(i-2)*.277,z+.237*t*sin(5*t+i*2)]});
     return tube(v,pts,.025,0x6a9d30,27)
   })
  }else{
   for(let i=0;i<22;i++){
    const b=seed(i)*tau,r=1.45*sqrt((i+.24)/22),x=r*cos(b),y=r*sin(b),z=.293*seed(i+40);
    const g=group(x,y,z,a);g.rotation.z=seed(i+70)*tau;
    if(mixed&&i%3===0)lobe(g,0,0,0,.152,0x8d4496);
    else if(mixed&&i%3===1)tube(g,N(9,i=>[.412*(i/8-.5),.079*sin(i*.804),.063*cos(i*.804)]),.063,0x74a029);
    else {const c=kind==='lacto'?0xb63664:0x229a9a;
      globe(g,0,0,0,.262,.113,.113,c)}
   }
  }
  dots.end();
  return u=>{a.rotation.z=.115*sin(u*5.44);a.rotation.y=.189*sin(u*6.02);a.scale.setScalar(.733+.27*ease(u));
     hairs.forEach((o,j)=>{o.rotation.x=.242*sin(14*u+j)})}
 }
 const peach=0xe79565,shell=0xffefce,teal8=0x087d85;
 function speck(p,x,y,z,r,c,seed=2){
  const d=grains(p,184,0);
  N(184,i=>{const a=i*2.4,b=sqrt(rnd(i+seed))*r,w=.018+r*.026*rnd(i+5);
   d.put(x+b*cos(a),y+b*sin(a),z+.042*rnd(i+11),w*1.2,w,w,c[i%c.length])
  });d.end()
 }
 function sporePatch(p,x,y,z,r){
  const g=group(x,y,z,p);
  globe(g,0,0,0,r,.926*r,.079,0x8b996f);
  speck(g,0,0,.061,r*1.102,[0x375855,0x7e944a,0x3e654e,0x64744c,0xd8d4a2])
 }
 function blueMold(p){
  const g=disc(p,0,.085,0,1.735,0xfce5ba);
  if(q==='P03'||q==='C09'){
   const green=q==='P03',stem=green?0x467d6c:0x90742d;
   N(4,i=>{
    let x=(i-1.5)*.635,y=.543+.286*sin(i*2);
    tube(g,[[x*.921,-1.11,.083],[x+.11,-.28,.272],[x,y,.212]],.044,stem,24);
    if(green){
     for(let j=-2;j<=2;j++){
      tube(g,[[x,y-.43,.212],[x+.102*j,y-.1,.215],[x+.111*j,y+.102,.236]],.032,stem,9);
      N(5,k=>lobe(g,x+.111*j+.026*cos(k),y+.17+.099*k-.119*abs(j),.229,.061,0x426f63))
     }
    }else{
     lobe(g,x,y,.198,.241,0xc69f4c);
     N(16,j=>N(2,k=>{let a=j*tau/16,r=.267+k*.106;lobe(g,x+r*cos(a),y+r*sin(a),.228,.074,0xb4943c)}))
    }
   });N(7,j=>tube(g,N(9,i=>[(i-4)*.317,-.91+.127*sin(j+i*.88)+.054*j,.221]),.019,stem,14))
  }else mold(g,0,-.062,.159,.923);
  return u=>g.rotation.y=.38*sin(5.7*u)
 }

 function lathe(p,pts,c){
  return mesh(p,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),54),c,0,0,0)
 }
 function vessel(p,c=0x72a3ad){
  const bowl=lathe(p,[[.001,-1],[.787,-1],[.83,-.912],[1.295,-.642],[1.537,-.29],[1.594,.114],[1.614,.222],[1.582,.244],[1.494,.204],[1.441,-.1],[1.071,-.513],[0,-.713]],plain(c,.03,.231,{side:T.DoubleSide}));
  hoop(p,0,.164,0,1.58,.059,0xf9e3a7);
  return bowl
 }
 function food(p,kind){
  const g=group(0,-.043,0,p);
  if(kind==='cheese'||kind==='bluecheese'){
   const blue=kind==='bluecheese';g.rotation.x=.341;
   const shape=new T.Shape();shape.moveTo(-1.476,.613);shape.lineTo(.786,-1.014);shape.quadraticCurveTo(1.688,-.38,1.14,.772);shape.closePath();
   const geo=new T.ExtrudeGeometry(shape,{depth:1.25,bevelThickness:.074,bevelSize:.04,bevelSegments:5});geo.rotateX(-h);
   mesh(g,geo,plain(blue?0xead69f:0xf6ad2c,0,.573),0,-.782,0);
   const dots=grains(g,blue?175:51,1);
   N(blue?175:51,i=>{
     const x=-1.229+2.284*rnd(i),y=-.712+1.11*rnd(i+9),z=-.683-.063*(x+1.47);
     if(i%2)dots.put(x,y,z,.041,.039,.056,blue?0x59725e:0xc4691e);
     else dots.put(x,.541,-.574+(x+1.328)*.63*rnd(i+2),.069,.042,.062,blue?0x617f68:0xfdcd47)
   });dots.end();
   if(blue){
    N(7,i=>{const x=1.092-i*.331;
     tube(g,N(7,j=>[x+.049*sin(j+i),.546,-.589+(x+1.347)*(.278+.362*rnd(i+1))*j/6]),.036,0x527063)})
   }
  }else if(kind==='kimchi'||kind==='paste'||kind==='soup'){
   g.rotation.x=.462;vessel(g,kind==='paste'?0x643924:kind==='kimchi'?0xe5e7de:0x4f8f99);
   const paste=kind==='paste',soup=kind==='soup';
   cyl(g,0,-.033,0,1.487,.391,matWater(paste?0x915027:soup?0x80532e:0xb32416));
   if(paste){
    globe(g,.02,.123,0,1.414,.391,1.344,plain(0x995323,0,.832));
    const grains8=grains(g,646,0);N(646,i=>{
     let r=sqrt(rnd(i)),a=2.341*i,y=.128+.389*sqrt(1-r*r);
     grains8.put(1.363*r*cos(a),y,1.318*r*sin(a),.033+.059*rnd(i+42),.052,.055,[0x8d441b,0x6b3719,0xb07139,0xcd8443][i%4],a)
    });grains8.end()
   }else{
    N(27,i=>{
     let r=1.184*sqrt(i/27),a=i*2.418,leaf=group(r*cos(a),.267+.285*(1-r),r*sin(a),g);leaf.rotation.y=rnd(i+1)*2;leaf.rotation.z=.251*sin(i*1.4);
     if(soup){const veg=globe(leaf,0,-.17,0,.334,.099,.24,i%5?0x375629:0xa78d6b);veg.rotation.z=.692*sin(i)}
     else {
      box(leaf,0,0,0,.669,.109,.351,[0xec6329,0xcd3218,0xf99338,0xdd3512][i%4],.046);
      for(const dx of [-.083,.072])pipe(leaf,dx,i);
      if(i%4===0)box(leaf,.117,.102,0,.523,.051,.095,0x5b8725,.016)
     }
    })
    function pipe(p,z,i){tube(p,[[-.304,.057,z],[-.035,.074,z+.015],[.269,.059,z+.017]],i%3?.022:.036,0xffb056,7)}
   }
  }else if(kind==='yogurt'){
   g.rotation.x=.207;
   cylinder(g,0,-.211,0,1.219,.856,1.998,0xe3ebdc);
   cylinder(g,0,-.347,0,1.162,.951,.963,0x208eb4);
   hoop(g,0,.787,0,1.2,.09,0x3295a6);cyl(g,0,.786,0,1.183,.053,milk);
   tube(g,N(63,i=>{const t=i/62,a=t*tau*3,r=.929*(1-t);return [r*cos(a),.787+.412*t,r*sin(a)]}),.155,snow,82);
   print('요구르트',0,-.313,1.115,g,.522,'#fff')
  }else if(kind==='roll'){
   g.rotation.x=.317;
   N(3,i=>{
    const t=group(i===0?-.704:i===1?.704:0,i===2?.499:-.512,i===2?.023:.137,g);t.rotation.x=h-.277;
    cyl(t,0,0,0,.736,.755,0x1d3026);cyl(t,0,.386,0,.661,.026,milk);
    const dots=grains(t,101,1);
    N(101,j=>{const a=j*2.411,r=.343+.271*rnd(j);dots.put(r*cos(a),.416,r*sin(a),.071,.044,.04,0xfff0cd,a)});dots.end();
    N(4,j=>box(t,.154*cos(j*h),.446,.154*sin(j*h),.215,.094,.221,[0xe84327,0xe69a36,0x2f7536,0xffdc21][j],.039).rotation.y=.882)
   })
  }else if(kind==='apple'){
   for(const x of [-1,1])globe(g,.413*x,-.017,0,.973,1.131,1.079,plain(0xa74221,.04,.55));
   tube(g,[[.01,.791,0],[.036,1.164,0],[.238,1.442,0]],.076,0x5c3920);
   globe(g,.49,1.205,0,.469,.206,.068,0x678128).rotation.z=.388;
   sporePatch(g,-.422,.098,1.044,.486);sporePatch(g,.202,-.462,.96,.241)
  }else{
   const spoiled=kind==='badbread',crust=0x97441b;
   if(spoiled){
    box(g,0,-.02,0,2.44,2.357,.623,crust,.241);box(g,0,-.02,.194,2.226,2.153,.338,0xf3c97c,.143);
    globe(g,0,.951,.017,1.356,.456,.344,crust);globe(g,0,.91,.201,1.242,.389,.18,0xf6ce85);
    for(const [x,y,w] of [[-.543,-.166,.422],[.114,.471,.236],[.508,-.519,.391],[-.361,.712,.144]])sporePatch(g,x,y,.382,w)
   }else{
    g.rotation.x=.371;
    globe(g,0,0,0,1.67,1.042,.991,plain(0xda8129,.01,.631));
    for(let i=-1;i<2;i++)tube(g,N(19,j=>{let x=.703*i+.174*j/18,a=.614+1.59*j/18,w=sqrt(1-(x/1.67)**2);return [x,1.035*w*sin(a),.99*w*cos(a)]}),.096,0xffcc75)
   }
  }
  shadow(0,.214,3.974,3.146,-1.284,p)
 }

 function nature(p,kind){
  const g=group(0,0,0,p);
  if(kind==='kelp'||kind==='oxygen'||kind==='redalgae'){
   const rock=fronds(g,0,kind==='redalgae',.895);g.position.y=-1.953;
   if(kind==='redalgae')rock.traverse(c=>{if(c.material?.vertexColors){c.material.vertexColors=false;c.material.color.set(0x942d43)}});
   const bubbles=N(kind==='oxygen'?13:0,i=>lobe(g,1.34*cos(3.145*i+.531),0,.24,.07+.071*rnd(i),matWater(0x36adcb,.722)));
   return u=>{rock.rotation.z=.057*cos(u*7);bubbles.forEach((o,j)=>o.position.y=.771+2.802*frac(j*.27+u*.85))}
  }
  if(kind==='plankton'){
   const d=disc(g,0,.139,0,1.743,0xe7f5e8),f=group(0,0,.34,d);
   for(let i=0;i<5;i++){
    const t=group(i?1.01*cos(i*h):0,i?1.093*sin(i*h):0,0,f);
    t.rotation.z=i*.715;globe(t,0,0,0,.611,.284,.237,0xa78830);
    N(11,j=>line(t,[(j-5)*.094,.171,.213],[(j-5)*.094,-.171,.211],0xeac463,.016));
    globe(t,0,0,.176,.171,.134,.116,0x68742c)
   }
   return u=>f.rotation.z=.719*u
  }
  if(kind==='fish'){
   const a=fish(g,0,.146,.19,1.099);
   return u=>{a.position.x=.11-.608*u;a.position.y=.073+.147*sin(6*u);a.rotation.y=.193*sin(9*u)}
  }
  if(kind==='protist'||kind==='green'){
   const d=disc(g,0,.112,0,1.793,0xd5f0e6);
   const a=creature(d,kind==='protist'?'shoe':'eye',-.057,0,.488,kind==='green'?.599:.731);
   return u=>{a.tick(u);a.g.position.x=(kind==='green'?-.274:.173)-.197*u;a.g.rotation.z=.342+.121*sin(u*6)}
  }
  if(kind==='tuft'){
   const caps=N(5,i=>{
    const x=(i-2)*.544,s=[.522,.617,.883,.643,.563][i];
    const a=mushroom(g,x,-1.194+1.488*s,.36*cos(i*3.08),s);
    a.rotation.z=-.215*(i-2);a.scale.x*=.664;
    a.children[0].material.map=null;a.children[0].material.color.set(0x8b8071);
    a.children[0].scale.y=.351;
    a.children[0].scale.x=1.247;a.children[2].scale.x*=1.182;
    a.children.at(-1).visible=false;
    a.children[1].material.color.set(0xf5e9dd);a.children[2].material.color.set(0xe3d3ae);return a
   });return u=>caps.forEach((a,j)=>a.rotation.x=-.377*ease(u))
  }
  if(kind==='leaf'){
   const main=group(0,0,.093,g);main.rotation.z=-.48;
   globe(main,0,.04,0,.989,1.673,.089,0x62942a);
   tube(main,[[0,-1.804,.035],[0,.06,.138],[0,1.62,.071]],.032,0xa0b944);
   for(const s of [-1,1])for(let j=0;j<5;j++){
    const y=-1.286+.493*j;
    line(main,[0,y,.112],[.803*sqrt(1-((y+.471)/1.82)**2)*s,y+.472,.103],0xb7cd5d,.017)
   }
   N(11,i=>{
    const x=.648*(rnd(6+i)*1.96-1),y=2.144*(rnd(i+14)-.5),r=.092+.092*rnd(i);
    globe(main,x,y,.093,r,r*.887,.022,0xe1b53c);globe(main,x,y,.114,r*.789,r*.672,.024,0x733318)
   });return
  }
  if(kind==='flower'){g.position.y=-1.818;g.scale.setScalar(.879);botanical(g,0);return}
  if(kind==='dog'){g.position.y=-1.655;g.scale.setScalar(1.031);return dog(g,0)}
  if(['red','greenlake','clear'].includes(kind)){
   const lake=group(0,-.276,0,g);lake.rotation.x=.388;
   box(lake,0,-.279,0,3.541,.915,3.247,matWater(0x258ab0),.117);
   const map=texture(512,448,c=>{
    c.fillStyle='#318db4';c.fillRect(0,0,512,448);
    for(let i=0;i<3900;i++){
     const x=528*rnd(i+41),y=458*rnd(i),v=i%2;
     c.fillStyle=kind==='clear'||(sin(x*.019+y*.011)+cos(y*.04)*.541+rnd(i+73)*.47<-.451)?v?'#2faddf88':'#236a9388':kind==='red'?v?'#af322be6':'#832423c9':v?'#8eba18ed':'#48701cde';
     c.beginPath();c.ellipse(x,y,14+19*rnd(i+7),4+4*rnd(i+8),.154,0,tau);c.fill();
     if(i%13===0){c.fillStyle='#ffffff77';c.fillRect(x,y,rnd(i+3)*28,1.7)}
    }
   });const water=top(lake,0,.203,0,3.457,3.097,plain(white,.05,.211,{map}));
   const stone=grains(lake,36,1);N(36,i=>{const x=3.076*(rnd(i+5)-.5),z=-1.238-.145*rnd(i+7);stone.put(x,.234,z,.184,.106+.426*rnd(i),.228,i%2?0x506945:0x807257)});stone.end();
   return u=>lake.rotation.x=.232+.521*ease(u)
  }
  const fallen=kind==='piled',forest=kind==='forest'||fallen;
  const base=box(g,0,-.711,0,3.313,1.021,2.43,plain(0x7e482d,0,.88),.072);
  const soil=grains(g,366,0);N(366,i=>{const x=(rnd(i)-.5)*3.121,z=(rnd(i+2)-.5)*2.151,y=i%3?-.223: -.357-.672*rnd(i+9);
    soil.put(x,y,i%3?z:1.194,.094,.071,.082,[0x734830,0x974e22,0x9c6b47][i%3],3*i)});soil.end();
  const sprout=group(-.545,-.191,-.49,g);
  if(!fallen){
   tube(sprout,[[0,-.198,0],[.081,.942,0],[-.029,1.527,0]],.057,0x4f7423);
   for(const s of [-1,1])globe(sprout,.433*s,1.36+s*.182,0,.623,.256,.091,s===1?0x629323:0x3c8333).rotation.z=.568*s;
  }
  if(forest){
   const leaves=group(0,0,0,g);
   N(fallen?42:7,j=>{
    const x=(rnd(j+7)-.5)*2.436,z=(rnd(j+88)-.5)*1.697;
    const a=group(x,-.129+(fallen?j*.029:0),z,leaves);a.rotation.y=j*2.46;a.rotation.x=.217+.177*sin(j);a.rotation.z=.262*sin(j*1.1);
    globe(a,0,0,0,.613,.059,.316,[0xbd681c,0xc0a225,0xa55c29][j%3]);
    line(a,[-.688,.062,0],[.492,.063,0],0xecc26d,.016)
   });
   if(!fallen)mushroom(g,.957,.396,.17,.411);
   const leaf=leaves.children.at(-1);
   return u=>{leaf.position.y=lerp(1.39,fallen?1.068:.005,ease(u));leaf.rotation.x=.4+.814*sin(u*8);g.rotation.x=.274+.14*u}
  }
  g.rotation.x=.298
 }

 function body(p,kind){
  const g=group(0,0,0,p),skin=plain(0xe7a179,.02,.529);
  if(kind==='tooth'){
   g.rotation.x=.338;
   globe(g,0,.438,0,1.197,.827,1.018,milk);
   for(const x of [-1,1])for(const z of [-1,1])globe(g,x*.549,.827,z*.464,.68,.527,.63,0xffefd6);
   for(const x of [-1,1]){
    cylinder(g,x*.556,-.546,0,.632,.181,1.704,milk).rotation.z=.202*x;
    globe(g,x*.723,-1.373,0,.19,.195,.188,milk)
   }
   globe(g,.426,.993,.954,.374,.361,.165,0x764822);
   globe(g,.398,1.014,.984,.291,.256,.216,0x472d20)
  }else if(kind==='gut'){
   tube(g,[[-.989,-.774,0],[-1.177,-.094,0],[-1.163,1.14,0],[.029,1.164,0],[1.174,1.139,0],[1.228,.191,0],[1.091,-.889,0],[.169,-1.033,0],[.113,-1.48,0]],.249,0xc76d54,54);
   tube(g,[[-.784,.51,0],[.679,.497,0],[.626,.031,0],[-.669,-.04,0],[-.483,-.464,0],[.692,-.513,0]],.213,0xed9d84,64);
   N(16,i=>{const t=i/15,x=t<.35?-1.136:t<.7?(t-.35)*6.825-1.13:1.199,y=t<.35?-.73+5.43*t:t<.7?1.171:1.139-5.662*(t-.7);
    globe(g,x,y,.082,.271,.267,.231,0xd27862)})
  }else if(kind==='foot'){
   g.rotation.z=-.317;
   globe(g,0,-.121,0,.769,1.361,.452,skin);globe(g,-.133,-.879,0,.649,.762,.437,skin);
   for(let j=0;j<5;j++)globe(g,-.686+j*.389,1.137-j*.107,0,.268-j*.021,.467-.049*j,.232,skin);
   ring(g,.565,.773,.606,.421,.054,red)
  }else{
   g.rotation.z=-.183;
   globe(g,.012,-.584,0,.932,.982,.487,skin);box(g,0,-1.266,0,1.224,.58,.771,skin,.24);
   for(let j=0;j<4;j++){
    const x=-.69+.47*j,y=[.771,.83,.707,.487][j],r=.223-j*.0082;
    cyl(g,x,y-.48,0,r,1.219+.524*y,skin);lobe(g,x,1.132*y+.226,0,r,skin)
   }
   globe(g,-.943,-.399,.011,.293,.772,.344,skin).rotation.z=.73;
   if(kind==='wash'){
    const bubbles=N(24,i=>lobe(g,1.17*(rnd(i)*2-1),0,.544,.075+.131*rnd(i+6),matWater(i%2?0xd1f2ff:0xb6e9f1,.681)));
    return u=>bubbles.forEach((a,j)=>a.position.y=-.77+2.148*frac(.38*j+.581*u))
   }
  }
 }

 function item(p,kind){
  const g=group(0,.034,0,p);
  if(kind==='wall'){
   const wall=group(0,.083,0,g);
   box(wall,.147,0,0,2.779,2.99,.216,plain(0xb2d0ce,0,.913),.045);
   box(wall,-1.173,0,.764,.192,2.99,1.582,plain(0xd8ddcc,0,.913),.041);
   box(wall,.165,-1.352,.096,2.75,.305,.283,0x805036,.031);
   box(wall,-1.098,-1.352,.779,.268,.301,1.58,0x815638,.036);
   N(11,j=>{const x=-.84+1.27*rnd(j*3),y=-.839+1.931*rnd(j+11),r=.142+.203*rnd(j);
    const f=group(x,y,.089+.036*rnd(j+8),wall);sporePatch(f,0,0,.019,r);
    f.scale.z=.21;f.scale.y=.629+rnd(j+7)});
   wall.rotation.y=-.407;return
  }
  if(kind==='fridge'){
   const cabinet8=cabinet(g,true);g.scale.setScalar(.793);g.position.y=-1.604;
   return u=>cabinet8.show(u)
  }
  if(kind==='phone'){
   const f=group(0,0,0,g);f.rotation.x=h-.309;f.rotation.y=.2;
   box(f,0,0,0,2.053,.236,3.666,steel5,.108);box(f,0,.101,0,1.986,.117,3.588,ink7,.051);
   box(f,0,.154,.024,1.843,.06,3.336,0x2087a3,.022);
   box(f,0,.198,-1.531,.531,.042,.114,ink7,.015);
   N(15,j=>box(f,.57*(j%3-1),.201,-1.011+.537*Math.floor(j/3),.391,.086,.384,[0xe0efdb,0x55c376,0xffae52,0xe96661,0x75bcfa][j%5],.034))
  }else if(kind==='keys'){
   g.rotation.x=.907;g.position.y=-.536;const nob=group(0,1.171,-.326,p);box(nob,0,0,-.407,2.623,1.286,.197,0xa8643c,.091);cyl(nob,-.571,0,-.206,.433,.211,steel5).rotation.x=h;cyl(nob,-.571,0,.009,.176,.583,steel5).rotation.x=h;box(nob,.15,0,.299,1.683,.282,.289,steel5,.122);box(g,0,0,0,3.58,.337,2.16,steel5,.12);
   N(20,i=>box(g,.54*(i%6-2.5),.262,.501*(Math.floor(i/6)-1.5),.47,.152,.423,i%4?chalk:blue5,.065));
   box(g,.541,.262,.749,2.014,.163,.441,chalk,.073)
  }else if(kind==='milk'||kind==='fuel'||kind==='med'){
   const med=kind==='med',c=kind==='fuel'?0xdaa320:med?0x61a1b8:0xd8e9e7;
   const z=med?.958:.803;
   g.scale.y=med?.82:1;
   cyl(g,0,-.297,0,z,2.337,plain(c,.116,.189));
   cylinder(g,0,1.002,0,z*.481,z,.261,c);cyl(g,0,1.195,0,z*.495,.221,c);
   cyl(g,0,1.464,0,z*.601,.338,med?steel5:kind==='fuel'?aqua:blue5);
   cyl(g,0,-.227,0,z+.014,1.148,kind==='milk'?0x226895:0xf2efdf);
   print(med?'인슐린':kind==='milk'?'우유':'연료',0,-.216,z+.047,g,.548,kind==='milk'?'#fff':'#213b48')
  }else if(kind==='cup'||kind==='straw'){
   g.rotation.x=.217;const straw=kind==='straw';
   lathe(g,[[0,-1.382],[.813,-1.382],[1.006,.987],[.961,.994],[.724,-1.211],[0,-1.207]],straw?0x157c8d:glow(0x92c8d3,.51));
   hoop(g,0,.988,0,.993,.055,straw?milk:0x6a9eb0);hoop(g,0,-1.344,0,.784,.071,straw?milk:0x7eb6bb);
   cylinder(g,0,-.289,0,.899,.781,1.871,matWater(straw?0xe58b21:0x47b4d5,.731));
   if(straw){
    const t=group(.308,1.04,0,g);t.rotation.z=-.418;cyl(t,0,0,0,.104,1.697,0xe75357);
    hoop(t,0,.85,0,.083,.027,0xffb1aa);cyl(t,0,.857,0,.073,.022,0x73302d)
   }
  }else if(kind==='bag'){
   const c=plain(0x9f5428,.03,.514);
   box(g,0,-.454,0,3.042,1.917,1.103,c,.253);
   box(g,0,.13,.459,2.951,.89,.253,0xac6531,.111);
   for(const z of [-.287,.287])tube(g,[[-.795,.379,z],[-.541,1.331,z],[.561,1.331,z],[.81,.379,z]],.124,c);
   for(const x of [-.807,.807]){lobe(g,x,.344,.588,.103,steel5);box(g,x,-.614,.544,.154,1.364,.083,c,.037)}
   N(24,i=>box(g,-1.276+i*.111,-.209,.594,.061,.028,.017,0xe0bb81,.005));
   box(g,0,-.23,.649,.428,.42,.131,0xe8a93e,.057);lobe(g,0,-.241,.731,.084,0x934120)
  }else if(kind==='plastic'){
   g.rotation.x=.218;
   box(g,0,-.316,0,3.087,1.522,2.281,0x16999a,.285);
   box(g,0,.498,0,3.246,.267,2.41,0x51bbaa,.122);
   box(g,0,.651,0,2.894,.091,2.089,0x97d8bc,.041);
   box(g,0,.308,1.178,.802,.504,.142,chalk,.066)
  }else if(kind==='soap'){
   const soap=box(g,0,.097,0,3.059,1.631,1.344,plain(0x42b4c8,.011,.331),.524);g.rotation.x=.362;
   print('비누',0,.042,.689,g,.76,'#fff')
  }else if(kind==='alert'){
   ring(g,0,0,0,1.44,.171,0xd55035);
   box(g,0,.287,.028,.321,1.139,.373,0xc14c2e,.139);
   lobe(g,0,-.664,0,.201,0xc14c2e)
  }else if(kind==='snow'){
   for(let j=0;j<6;j++){const f=group(0,0,0,g);f.rotation.z=j*pi/3;
    line(f,[0,0,0],[0,1.561,0],0x2186bd,.086);
    for(let s of [-1,1])line(f,[0,.81,0],[s*.486,1.206,0],0x2186bd,.069)
   }
  }else if(kind==='yeast'){
   const d=disc(g,0,0,0,1.76,0xfcf1ce);
   [[-.514,-.995],[.316,.973],[-.591,.478],[.59,-.377],[.971,.425],[-1.169,-.271],[.499,-1.293]].forEach(([x,y],i)=>{
    const b=group(x,y,.249,d);b.rotation.z=i*3.8;b.scale.setScalar(i>3?.614:1);
    globe(b,0,0,0,.472,.605,.366,matWater(0xcf9151));globe(b,.043,.115,.313,.18,.226,.104,0xf7c86c)
   })
  }else if(kind==='mycelium'){
   const a=mushroom(g,0,.638,0,.698);
   branch(g,0,-.437,0,1.686,0x875d3b,27,1.256);
   return u=>a.rotation.x=-.434*ease(u)
  }else throw Error(kind);
  if(!['alert','snow','yeast'].includes(kind))shadow(0,.114,3.914,2.969,-1.58,g)
 }

 // Each row pairs two visual examples. Left and right are independent models,
 // drawn at different scales. Colours and distributions in enlargements are illustrative.
 const scenes={
 C01:[
  ['rod','대장균','mix','다양한 생김새','양 끝이 둥근 막대 모양'],
  ['round','포도상구균','rod','대장균','작은 공이 모인 모습과 막대 모양 비교'],
  ['coil','위나선균','round','포도상구균','나선 모양과 공 모양 비교']],
 C02:[
  ['soil','흙','clear','물','자연에서 찾을 수 있는 곳'],
  ['hand','손의 피부','gut','몸속의 장','몸의 겉과 속'],
  ['phone','스마트폰','keys','문손잡이와 키보드','손이 자주 닿는 표면']],
 C03:[
  ['mycelium','버섯과 균사','forest','숲의 낙엽','다른 생물이 이용할 수 있게 분해'],
  ['mold','곰팡이의 한 예','foot','발의 피부','일부 곰팡이와 관련된 무좀']],
 C04:[
  ['tuft','느타리버섯','shiitake','표고버섯','음식의 재료로 이용'],
  ['mold','곰팡이','badbread','상한 빵','음식을 상하게 함'],
  ['mold','곰팡이','leaf','병든 잎','식물에 병을 일으키기도 함']],
 C05:[
  ['plankton','작은 원생생물','fish','바다 생물','다른 생물의 먹이'],
  ['clear','평소의 바다','red','적조가 나타난 바다','일부 원생생물이 크게 늘어난 바다']],
 C06:[
  ['oxygen','미역','redalgae','김','빛을 받아 양분과 산소를 만듦'],
  ['soup','미역국','roll','김밥','식탁에서 만나는 해조류']],
 C07:[
  ['kimchi','김치','yogurt','요구르트','젖산균을 이용한 발효 식품'],
  ['chain','공 모양 세균의 예','tooth','충치가 생긴 이','일부 세균의 해로운 영향'],
  ['mix','여러 세균의 예','gut','사람의 장','건강에 도움을 주는 세균도 있음']],
 C08:[
  ['yeast','효모','bread','부푼 빵','균류인 효모의 쓰임'],
  ['lacto','젖산균의 한 예','yogurt','요구르트','세균의 이로운 영향'],
  ['clear','평소의 호수','greenlake','녹조가 나타난 호수','일부 세균의 해로운 영향']],
 C09:[
  ['mold','곰팡이의 한 예','paste','된장','곰팡이나 세균이 관여하는 발효'],
  ['lacto','젖산균의 한 예','cheese','치즈','젖산균이 관여하는 발효'],
  ['paste','된장','cheese','치즈','교재에서 소개한 발효 식품']],
 C10:[
  ['mycelium','버섯과 균사','forest','분해가 일어나는 숲','양분을 다시 이용할 수 있음'],
  ['forest','분해자가 있는 숲','piled','분해자가 사라진 숲','잘 분해되지 않고 쌓이는 낙엽']],
 C11:[
  ['dog','동물','flower','식물','생명 현상을 연구'],
  ['protist','짚신벌레','mix','세균','작은 생물도 연구 대상'],
  ['mycelium','버섯의 균사','bag','가방','생물의 기능을 생활에 이용']],
 C12:[
  ['clear','평소의 호수','greenlake','녹조가 나타난 호수','자연에서 일어나는 현상'],
  ['green','원생생물의 예','fuel','생물 연료','기름 성분을 연료로 이용'],
  ['mycelium','버섯의 균사','bag','가방','생활용품의 재료로 이용']],
 P01:[
  ['fridge','냉장고','milk','냉장 보관하는 우유','세균의 수가 더디게 늘어남'],
  ['milk','밖에 오래 둔 우유','alert','변질 우려','세균의 작용으로 상하기 쉬움']],
 P02:[
  ['mix','세균의 여러 모습','alert','식중독 주의','식중독을 일으키는 세균도 있음'],
  ['soap','비누','wash','손 씻기','음식을 먹기 전 손을 깨끗이'],
  ['badbread','상한 빵','apple','썩은 과일','상한 음식은 먹지 않기']],
 P03:[
  ['mold','곰팡이의 한 예','bluecheese','곰팡이를 이용한 치즈','유용한 성분을 만드는 발효'],
  ['apple','썩은 과일','alert','섭취 금지','먹을 수 없게 된 부패'],
  ['bluecheese','발효의 예','apple','부패의 예','미생물의 작용으로 생긴 결과 비교'],
  ['bluecheese','치즈','wall','벽의 곰팡이','서로 다른 영향']],
 P04:[
  ['mold','곰팡이','badbread','상한 음식','피해를 주는 경우'],
  ['kimchi','김치','yogurt','요구르트','발효 식품을 만드는 데 도움'],
  ['mold','곰팡이','forest','숲의 낙엽','자연에서 양분을 다시 쓰게 하는 역할']],
 F01:[
  ['phone','스마트폰','mix','세균 확대 모형','손이 자주 닿는 표면'],
  ['hand','손','mix','세균 확대 모형','맨눈으로 보이지 않을 만큼 작음'],
  ['cup','물잔','mix','세균 확대 모형','생활용품의 표면에도 살 수 있음']],
 F02:[
  ['soil','흙','clear','물','다양한 환경에 적응한 특징 연구'],
  ['rod','세균의 한 예','med','의약품의 예','세균의 특징을 의학에 이용']],
 F03:[
  ['mycelium','버섯의 균사','bag','가방','균류를 이용한 생활용품'],
  ['kelp','해조류','straw','빨대','해조류 성분을 빨대의 재료로 이용'],
  ['mix','세균의 여러 모습','plastic','플라스틱 용기','일부 세균 속 물질을 원료로 이용']]
 }[q];
 const names={"C01":["대장균","포도상구균","위나선균"],"C02":["흙과 물","사람의 몸","생활용품"],"C03":["숲속 낙엽","피부 질환"],"C04":["식용 버섯","상한 음식","병든 잎"],"C05":["다른 생물의 먹이","적조 현상"],"C06":["바닷속 미역","식탁 위의 김"],"C07":["발효 식품","충치","장 속 세균"],"C08":["효모와 빵","세균과 요구르트","호수의 녹조"],"C09":["된장","치즈","한 쌍 고르기"],"C10":["분해자가 있는 숲","분해자가 사라진 숲"],"C11":["동물과 식물","작은 생물","생활 속 이용"],"C12":["호수의 녹조","생물 연료","생물 소재 제품"],"P01":["냉장고 안","냉장고 밖"],"P02":["식중독균","깨끗한 손","상한 음식"],"P03":["발효된 치즈","부패한 과일","두 결과 비교"],"P04":["상한 빵","김치와 요구르트","숲속의 분해자"],"F01":["스마트폰","손","물잔"],"F02":["다양한 환경","의약품"],"F03":["균류와 가방","원생생물과 빨대","세균과 플라스틱"]}[q];
 const order=({C02:[0,1,2],C03:[0,1,0],C04:[1,2,0],C05:[0,1,0],C06:[0,0,1],C07:[0,2,1],C08:[2,0,1],C12:[2,1,0],P01:[1,0,1],P02:[2,0,1],P03:[3,0,2],F02:[1,0,1]})[q]||(names.length===2?[0,0,1]:[0,1,2]);
 const flags=[0,1].map(i=>card(scenes.map(x=>x[2*i+1]),(i?1:-1)*2.301,-1.657,dark,.46));
 const explain=card(scenes.map(x=>x[4]),0,-2.383,indigo,.508),header=card(names.map(s=>s+' · 모형'),0,2.414,jade,.506);
 function build(p,kind){
  if(['rod','round','coil','mix','lacto','chain'].includes(kind))return specimen(p,kind);
  if(kind==='shiitake'){const a=mushroom(p,0,-.078,0,1);a.scale.y=.873;return u=>a.rotation.x=-.111-.352*sin(4.32*u)}
  if(kind==='mold')return blueMold(p);
  if(['kimchi','bread','badbread','apple','paste','cheese','bluecheese','soup','roll','yogurt'].includes(kind))return food(p,kind);
  if(['forest','piled','soil','clear','red','greenlake','protist','green','leaf','tuft','fish','kelp','redalgae','oxygen','flower','dog','plankton'].includes(kind))return nature(p,kind);
  if(['gut','tooth','wash','hand','foot'].includes(kind))return body(p,kind);
  return item(p,kind)
 }
 const figs=[0,1].map(i=>{
  const map=new Map();
  scenes.forEach(row=>{
   const kind=row[i*2];if(map.has(kind))return;
   const f=group((i?1:-1)*2.272,2.514,0,hud),g=group(0,0,0,f),tick=build(g,kind);
   map.set(kind,{f,g,tick})
  });return map
 });

 animate=(t,p)=>{
  hud.quaternion.setFromEuler(new T.Euler(tilt,angle,0,'YXZ')).invert();
  const direct=Number.isInteger(p)&&p>=0&&p<scenes.length,i=min(2,Math.floor(max(0,t))),k=direct?p:order[i],u=cl(direct?t/3:t-i);
  const v=ease(u,.04,.969),start=!direct&&i===0;
  header(start?-1:k);explain(!direct&&i<2?-1:k);
  flags.forEach(show=>show(start?-1:k));
  figs.forEach((map,j)=>{
   map.forEach(({f,tick},kind)=>{
    f.visible=kind===scenes[k][2*j];if(!f.visible)return;
    const s=j?1:-1;
    const spin=['mold','rod','round','coil','mix','lacto','yeast','green','protist','plankton','chain','fridge'].includes(kind)?.721*Math.tanh(1.238*angle):angle;
    f.rotation.set(.694*tilt-.082*sin(3.9*u),spin+s*(.501*(1-v)-.173),0,'YXZ');
    f.scale.setScalar(.737+.176*ease(u,.052+.167*j,.843+.097*j));
    if(tick)tick(u)
   })
  })
 }
} else

if(id.startsWith('u2-')){
 const q=id.slice(3), navy=0x15324c, jade=0x057b75, mint=0x9be3d7, gold=0xf1af36;
 const paint=(c)=>plain(c,.23,.2),selected=i=>Number.isInteger(i)&&i>=0;
 const array=(n,fn)=>Array.from({length:n},(_,j)=>fn(j));
 const step=t=>Math.min(2,Math.max(0,Math.floor(t)));
 const plinth=(x,z,w,d,p=root)=>{
  box(p,x,.08,z,w,.16,d,paint(navy),.075);
  box(p,x,.169,z,w-.2,.045,d-.18,0xbae0e5,.02);
  shadow(x,z,w+1,d+1,.009,p);
 };
 // Each arrow is anchored to the object on which the force acts.
 function arrow(p,x,y,z,dir=1,color=jade,len=1.17){
  const a=group(x,y,z,p);
  const m=paint(color);
  cylinder(a,0,-.135,0,.066,.066,len-.24,m,24);
  cylinder(a,0,(len-.32)/2,0,.001,.19,.33,m,32);
  a.rotation.z=-dir*h;return a
 }
 // The left and right halves are separate so rotating a bar never reverses the printed letters.
 function bar(x,y,z,len,p=root){
  const a=group(x,y,z,p), b=[rod(0,0,0,len,a),rod(0,0,0,len,a,true)];
  a.nLeft=on=>{b[0].visible=!!on;b[1].visible=!on};
  a.nLeft(true);return a
 }
 function washer(p,r=.95,hole=.32,th=.42){
  const w=group(0,0,0,p),top=disk(w,0,.14,0,r,red,hole),bot=disk(w,0,-.14,0,r,blue,hole);
  w.scale.y=th/.56;
  w.nUp=on=>{top.material.color.setHex(on?red:blue);bot.material.color.setHex(on?blue:red)};
  return w
 }
 function dial(x,z,r=1.5,p=root){
  const a=group(x,0,z,p);a.scale.setScalar(r);
  shadow(0,0,2.48,2.48,.009,a);
  cylinder(a,0,.145,0,1,.974,.29,paint(navy));
  cylinder(a,0,.298,0,.931,.934,.035,white);
  ring(a,0,.31,0,.95,.035,plain(gold,.76,.19)).rotation.x=h;
  for(let j=0;j<32;j++){
   const rot=group(0,0,0,a);rot.rotation.y=-j*pi/16;
   box(rot,0,.323,-.827,.015,.009,j%4?.085:.165,j?ink:red,0)
  }
  const n=group(0,.422,0,a);
  // The white end has a dark rim so it remains visible against the dial.
  const blade=(length,width,color,level)=>{
   const f=new T.Shape();f.moveTo(-width,0);f.lineTo(0,-length);f.lineTo(width,0);f.closePath();
   const o=mesh(n,new T.ExtrudeGeometry(f,{depth:.022,bevelEnabled:false}),new T.MeshBasicMaterial({color}),0,level,0);
   o.rotation.x=-h
  };
  blade(.787,.175,navy,0);blade(.656,.125,white,.025);
  blade(-.787,.175,0xca1827,0);blade(-.686,.124,0xff4d3d,.025);
  cylinder(n,0,.025,0,.09,.112,.156,plain(gold,.62));
  cylinder(n,0,.104,0,.047,.047,.017,navy,16);
  a.point=radians=>{n.rotation.y=radians};return a
 }
 function capsule(p,cut=false){
  const a=group(0,0,0,p);
  cylinder(a,0,0,0,.82,.82,3.73,cut?glass(.18):glass(.11)).rotation.z=h;
  for(const k of [-1,1]){
   mesh(a,new T.SphereGeometry(.817,40,28),glass(.25),k*1.88,0,0);
   const optic=group(k*1.85,0,0,a);optic.rotation.z=-k*h;
   for(const [y,r,d,c] of [[0,.8,.105,navy],[.065,.73,.045,jade],[.17,.48,.20,navy],[.31,.403,.155,metal()],[.41,.349,.083,0x102045]]){
    cylinder(optic,0,y,0,r,r,d,c)
   }
   const lens=mesh(optic,new T.SphereGeometry(.29,32,18),paint(0x22578a),0,.452,0);lens.scale.y=.46;
   for(let n=0;n<8;n++)cylinder(optic,.59*cos(n*pi/4),.13,.59*sin(n*pi/4),.087,.087,.111,new T.MeshBasicMaterial({color:0xffe991}),16);
   ring(a,k*1.81,0,0,.822,.028,plain(gold,.68)).rotation.y=h
  }
  const m=bar(0,0,0,2.28,a);
  for(const k of [-1,1]){
   cylinder(a,k*1.435,0,0,.684,.684,.435,metal()).rotation.z=h;
   ring(a,k*1.42,0,0,.688,.032,paint(jade)).rotation.y=h
  }
  a.core=m;return a
 }
 // Adapted from docssam1/anssaem-science-advisor, lab3d.js, magnet.
 // These are illustration coordinates, not millimetres or force measurements.
 // A numbered choice keeps the original lesson and print frames unchanged.
 // A bench object follows the free motion until the learner sets the gap.
 function barGap(p,d,near,travel){
  if(!selected(p?.pick))return {distance:d,scale:1};
  const v=p.distance??(2+18*Math.min(1,Math.max(0,(d-near)/travel)));
  const f=(v-2)/18;
  p.sync?.(v);
  return {distance:near+travel*f,scale:.4+(1-f)*.85}
 }
 angle=0;
 if(q==='C01'){
  camera(1.09,.5);
  const rows=array(3,i=>{
   const g=group(0,0,(i-1)*1.54);plinth(.28,0,7.14,1.13,g);
   const left=rod(-1.59,.487,0,2.42,g,i===0),right=rod(2.05,.487,0,2.42,g,i===1);
   label('㉠㉡㉢'[i],-3.75,.48,0,g,.7);
   const arrows=[-1,1].map(k=>arrow(g,.28+k*.54,1.17,0,k*(i===2?-1:1),i===2?jade:gold,.84));
   return {g,left,right,arrows}
  });
  animate=(t,p)=>rows.forEach(({g,left,right,arrows},i)=>{
   const pick=p?.pick??p,one=selected(pick),u=one?t/3:i===0?t/1.33:t-i;
   g.visible=!one||pick===i;g.position.z=one?0:(i-1)*1.54;
   g.scale.setScalar(one?1.12:1);
   const s=ease(u,.05,.43),end=ease(u,.45,.83);
   const settled=1.81-.427*s-(i===2?.173:-.61)*end;
   const gap=barGap(pick===i?p:null,settled,1.21,.783);
   left.position.x=.28-gap.distance;
   right.position.x=.28+gap.distance;
   for(const [k,x] of arrows.entries()){
    x.visible=u>.36&&(one||step(t)===i);
    x.position.y=one?.54:.576;
    x.position.z=one?1.169:.745;
    x.position.x=.28+(k?1:-1)*(p?.pick===i?gap.distance-.12:i===2?1.09:1.264+.41*end);
    x.scale.y=gap.scale
   }
  })
 }else if(q==='C02'){
  camera(.57,.93);
  plinth(0,0,7.9,1.91);
  for(const k of [-1,1])line(root,[-3.72,.24,k*.71],[3.72,.24,k*.71],metal(),.056);
  const pair=[-1,1].map(k=>{
   const cart=group(0,.28,0);box(cart,0,.13,0,2.53,.22,1.33,paint(mint),.1);
   for(const dx of [-.85,.85])for(const z of [-.6,.6])cylinder(cart,dx,.07,z,.16,.16,.145,navy).rotation.x=h;
   const m=bar(0,.532,0,2.62,cart),a=arrow(cart,0,1.51,0);
   return {cart,m,a,k}
  });
  animate=(t,p)=>{
   const pick=p?.pick??p,single=selected(pick),i=single?pick:[1,2,0][step(t)],u=single?t/3:t-step(t);
   const repel=i!==0;
   const spin=ease(u,.03,.29);
   const d=2.071-.623*ease(u,.29,.55)+(repel?.98:-.138)*ease(u,.57,.86);
   const gap=barGap(p,d,1.31,1.118);
   for(const {cart,m,a,k} of pair){
    const reverse=i===2?k>0:k<0||i===0;
    cart.position.x=k*gap.distance;m.nLeft(!reverse);
    m.rotation.y=k>0&&i===1?pi*(1-spin):0;
    m.position.y=.532+(k>0&&i===1?.4*sin(pi*spin):0);
    a.rotation.z=-h*k*(repel?1:-1);a.visible=u>.42;a.scale.y=gap.scale
   }
  }
 }else if(q==='C03'){
  camera(.30,1.72);angle=.08;
  plinth(0,0,3.94,2.86);
  const w=washer(root,1.05,.37,.62);w.nUp(false);
  const m=group();m.rotation.z=h;
  const down=bar(0,0,0,2.22,m);
  const top=label('윗면 S극',-2.33,0,0,root,.59,'#125391'),bottom=label('아랫면 N극',2.41,0,0,root,.59,'#b32738');
  const callouts=[-1,1].map(k=>line(root,[0,0,0],[1,0,0],ink,.02));
  const force=arrow(root,-1.68,2.35,0);force.rotation.z=0;shadow(0,0,2.8,2.55,.199);
  animate=(t,p)=>{
   const repel=p===1,u=t/3,approach=ease(u,.02,.39),lift=ease(u,.45,.78);
   down.nLeft(!repel);
   const y=.5+(repel?0:1.061*lift);
   w.position.y=y;m.position.y=y+1.42+1.14*(1-approach)+(repel?.45+.75*lift:0);
   top.position.y=y+.59;bottom.position.y=y-.1;
   callouts[0].ends([-.88,y+.2,0],[-1.63,y+.56,0]);callouts[1].ends([.88,y-.2,0],[1.51,y-.1,0]);
   top.visible=callouts[0].visible=(!preview||selected(p))&&u>.41;
   bottom.visible=callouts[1].visible=(!preview||selected(p))&&u>.64;
   force.visible=repel&&u>.43;force.position.set(.9,m.position.y-.32,0);
   w.traverse(o=>{if(o.isMesh)o.material.color.setHex((preview&&!selected(p))||u<.39?0x8463be:o.position.y>0?blue:red)})
  }
 }else if(q==='C04'){
  camera(.239,1.96);angle=-.09;
  cylinder(root,0,.14,0,1.42,1.61,.28,paint(navy));
  cylinder(root,0,2.23,0,.177,.208,4.18,plain(0xd59456,.1));
  const discs=array(6,i=>{
   const a=washer(root,.954,.248,.376);
   return a
  });
  const tall=label('같은 극끼리',2.36,2.47,0,root,.57,'#087469'),short=label('다른 극끼리',2.35,1.4,0,root,.57);
  const part=label('한 곳만 같은 극',2.58,1.831,0,root,.551,'#087469');
  // Each lower pair supports more weight. These spacings illustrate the order, not measured values.
  const levels=[.25,.285,.332,.386,.469];
  shadow(0,0,4,3.5);
  animate=(t,p)=>{
   if(p?.stack){
     tall.visible=part.visible=short.visible=false;
     let start=.468,end=.468;
     discs.forEach((a,k)=>{
      if(k){
       start+=.376+(p.from[k]-p.from[k-1]>1.01?levels[k-1]:0);
       end+=.376+(p.to[k]-p.to[k-1]>1.01?levels[k-1]:0);
      }
      a.nUp(p.stack[k]);a.position.y=start+(end-start)*p.u
     });return
    }
    const one=selected(p),i=one?p:t<1?1:t<2?2:0,u=one?t/3:t-step(t);
   let y=.468;
   discs.forEach((a,k)=>{
    const up=i===0?k%2===0:i===1||k<3;
    a.nUp(up);
    const gap=i===0?levels[k-1]:i===2&&k===3?.435:0;
    if(k)y+=.376+gap;
    const before=.468+k*(i===1?.694:.376);
    a.position.y=before+(y-before)*ease(u,.09,.693);
    a.position.x=0;
    if(!i&&k)a.position.y+=.035*(1-ease(u,.59,.89))*sin((u-.64)*14)*ease(u,.48,.62)
   });
   tall.visible=i===0&&u>.26;part.visible=i===2&&u>.26;short.visible=i===1&&u>.26
  }
 }else if(q==='C05'||q==='C06'){
  camera(1.08,.65);
  const moving=q==='C06',x=moving?0:-1.88;
  const d=dial(x,0,moving?1.37:1.71),m=bar(0,.59,0,moving?2.13:3.15);
  const north=label('↑ 북쪽',x,.53,-2.15,root,.51);
  const sh=shadow(0,0,3.62,1.68);
  animate=(t,p)=>{
   const single=selected(p),v=single?t/3:moving?t-step(t):t/3;
   const i=single?p:moving?[2,3,0][step(t)]:0;
   const left=moving&&i===1,remove=moving&&i===2,south=moving?i===3:i===1;
   const near=remove?1-ease(v,.05,.63):ease(v,.05,.49);
   m.nLeft(!left&&!south);m.position.x=x+(left?-1:1)*((moving?2.69:3.68)+(moving?3.82:1.529)*(1-near));
   sh.position.x=m.position.x;sh.visible=near>.34;
   let a=remove?1-ease(v,.26,.79):ease(v,.19,.71);
   d.point((left||south?-h:h)*(a+.066*sin(v*17)*sin(pi*a)));
   north.visible=moving
  }
 }else if(q==='C07'){
  camera(1.318,.56);
  const bar1=bar(0,.37,0,3.84);shadow(0,0,4.5,1.4);
  const dials=[[-3.09,0],[-1.91,-1.45],[-1.91,1.45],[1.91,-1.45],[1.91,1.45],[3.09,0]].map(([x,z])=>{
   const mag=(x,z)=>1/Math.pow(x*x+z*z,1.5);
   const l=mag(x+1.281,z),r=mag(x-1.281,z),dx=(x+1.281)*l-(x-1.281)*r,dz=z*(l-r);
   return {d:dial(x,z,.754),rot:Math.atan2(-dx,-dz)}
  });
  animate=(t,p)=>{
   const flip=p===1;
   bar1.nLeft(!flip);
   dials.forEach(({d,rot},i)=>{
    const s=ease(t,.08+i*.222,.92+i*.26);
    d.point(flip?rot+pi*s:rot*s)
   })
  }
 }else if(q==='C08'){
  camera(.34,1.54);angle=-.55;
  const plate=box(root,0,1.73,-.58,5.61,3.44,.47,metal(),.178);
  const handle=group(-2.18,1.65,-.08);box(handle,0,0,0,.24,2.09,.23,paint(navy),.097);
  for(const k of [-1,1])box(handle,0,.73*k,-.14,.24,.24,.36,paint(navy));
  const memo=group(.36,0,-.296);
  box(memo,0,0,0,2.06,2.01,.042,0xffdf84,.015);
  for(let n=0;n<3;n++)box(memo,-.108*n,.18-.332*n,.025,1.38-.216*n,.036,.009,0xb88649,0);
  const button=group(.36,0,0);
  cylinder(button,0,0,0,.445,.483,.4,paint(red)).rotation.x=h;
  ring(button,0,0,.214,.292,.022,white);
  cylinder(button,0,0,-.249,.383,.383,.098,metal()).rotation.x=h;
  const name=label('나무판',1.55,2.89,-.26),iron=label('철판',1.55,2.89,-.26);
  const paper=label('종이 한 장',2.371,1.134,-.056,root,.524,'#087469');
  shadow(0,0,6.63,2.57);
  animate=(t,p)=>{
   const v=t/3,i=selected(p)?p:1;
   const page=i!==0,wood=i===2,down=wood?ease(v,.59,.87):0;
   plate.material.color.setHex(wood?0xcb9256:steel);plate.material.metalness=wood?.03:.68;
   handle.visible=iron.visible=!wood;name.visible=wood;paper.visible=page&&!wood&&t>2;
   memo.visible=page;memo.position.y=1.65+.48*(1-ease(v,.02,.312))-.55*down;
   button.position.y=2.17-1.68*down;
   button.position.z=-.045+(page?.066:0)+1.77*(1-ease(v,.09,.55))+down*.46;
   button.rotation.x=-.855*down;memo.rotation.x=-.403*down;
   memo.position.z=-.29+.42*down
  }
 }else if(q==='C09'){
  camera(.79,.88);angle=-.23;
  const phone=group(-1.97,.4,0);
  box(phone,0,0,0,3.65,.65,3.36,paint(navy),.263);
  box(phone,0,.321,0,3.31,.067,3.01,0x205366,.025);
  box(phone,1.938,0,0,.273,.48,1.2,metal(),.095);
  for(let k=-1;k<=1;k++)box(phone,2.083,0,k*.266,.034,.27,.12,gold,.012);
  const cable=group(0,.407,0);
  box(cable,0,0,0,1.87,.72,1.29,paint(0xdbe8ed),.269);
  box(cable,.99,0,0,.72,.43,.709,paint(navy),.11);
  const plug=box(cable,-.963,0,0,.25,.543,1.15,paint(red),.095);
  const mark=['N','S'].map(c=>print(c,-.49,.372,0,cable,.72,'#123a53',true));
  wire(cable,[[1.12,0,0],[1.67,0,0],[2.11,0,.118],[2.61,0,.588],[3.19,0,.779]],.153,paint(navy));
  for(const x of [1.02,1.13,1.24])ring(cable,x,0,0,.249,.032,mint).rotation.y=h;
  const battery=group(0,.385,0,phone);
  box(battery,0,0,0,1.67,.026,.864,white,0);
  box(battery,0,.021,0,1.51,.014,.721,navy,0);
  box(battery,.906,0,0,.15,.043,.34,white,0);
  const fill=array(4,i=>box(battery,-.51+i*.335,.036,0,.272,.02,.546,0x3ff0b0,.009));
  const glow=box(cable,.32,.357,0,.31,.062,.21,paint(green),.02);
  label('철 단자',-.18,1.679,-.88);shadow(-1.85,0,5,4.5);
  const sh=shadow(0,0,2.76,1.68);
  animate=(t,p)=>{
   const south=p===1,join=ease(t,.24,1.56);
   plug.material.color.setHex(south?blue:red);
   mark.forEach((o,j)=>o.visible=j===Number(south));
   cable.position.x=1.218+1.48*(1-join);sh.position.x=cable.position.x;
   fill.forEach((o,j)=>o.visible=!j||t>1.58+j*.289);
   glow.material.emissive.setHex(join===1?0x04f399:0)
  }
 }else if(q==='C10'){
  camera(.474,1.29);angle=.028;
  const jar=group();
  cylinder(jar,0,.973,0,1.452,1.29,1.94,glass(.31));
  cylinder(jar,0,.109,0,1.41,1.43,.206,paint(jade));
  disk(jar,0,2.063,0,1.478,0x244d62,.893);
  label('자석',-2.244,2.229,0,jar,.532,'#087469');
  line(jar,[-1.219,2.142,0],[-1.941,2.23,0],ink,.018);
  ring(jar,0,2.22,0,.981,.077,metal()).rotation.x=h;
  const clips=array(9,i=>{
   const c=clip(0,0,0,.92,jar);
   c.children[0].material.color.setHex([0x82a6be,0xc2d1df,0xcaaf70][i%3]);return c
  });
  shadow(0,0,4.4,3,.01,jar);label('철 클립',2.37,2.54,0,jar,.598);
  const ears=group();
  const pods=[-1,1].map(k=>{
   const a=group(0,1.55,0,ears);
   for(const [dx,r,l,c] of [[0,.613,1.09,navy],[-.59,.603,.146,k<0?red:blue],[.603,.356,.291,ink],[.89,.494,.433,navy],[1.14,.31,.14,ink]])
    cylinder(a,dx*k,0,0,r,r,l,paint(c)).rotation.z=h;
   ring(a,.433*k,0,0,.61,.037,metal()).rotation.y=h;
   print(k<0?'N':'S',0,0,.616,a,.687);
   wire(a,[[0,-.492,0],[0,-.92,0],[.134*k,-1.32,0],[.482*k,-1.42,.34],[1.72*k,-1.43,.46]],.099,paint(navy));
   shadow(0,0,3.26,1.68,-1.536,a);return {a,k}
  });
  animate=(t,p)=>{
   const single=selected(p),compare=!single&&t>=2,ear=single?p===1:t<1;
   ears.visible=ear||compare;jar.visible=!ear;
   const u=single?t/3:compare?1:t-step(t);
   const spread=compare?ease(t,2,2.49):0;
   ears.scale.setScalar(compare?.678*spread:1);jar.scale.setScalar(1-.274*spread);
   ears.position.x=2.186*spread;jar.position.x=-1.886*spread;
   clips.forEach((o,j)=>{
    const lift=j<5?ease(u,.081*j,.4+.082*j):0;
    const r=j<5?.53+.306*lift:.74,v=j*2.4;
    o.position.set(r*cos(v),.319+.104*(j%4)+(2.39-.104*(j%4))*lift,r*sin(v));
    o.rotation.set(h*(1-lift),v,.336*lift)
   });
   pods.forEach(({a,k})=>a.position.x=k*(.663+1.518*(1-ease(u,.092,.69))))
  }
 }else if(q==='P01'){
  camera(.498,1.1);
  const slide=group(),count=group();
  plinth(0,0,7.95,1.77,slide);
  const heavy=rod(0,.612,0,3.62,slide);heavy.scale.set(1,1.43,1.21);
  const light=rod(0,.436,0,1.996,slide);light.scale.set(1,.822,.88);
  const words=[label('무거운 쪽',0,1.68,0,slide),label('가벼운 쪽',0,1.68,0,slide)];
  const marks=[arrow(slide,-1.569,.372,1.54,1),arrow(slide,1.569,.372,1.54,-1)];
  const trials=[-1,1].map(k=>{
   const test=group(k*1.914,0,0,count);
   const mag=rod(0,0,0,k<0?3.398:2.517,test);
   const pieces=array(6,i=>{
    const dz=Math.floor(i/2)-1;
    const x=(i%2?1:-1)*((k<0?1.232:.782)+dz*.337),z=dz*.42;
    const o=clip(x,.068,z,.762,test);return {o,x,z}
   });
   const n=label(k<0?'2개':'6개',0,3.253,0,test,.541);
   shadow(0,0,3.84,2.42,.013,test);return {mag,pieces,n,k}
  });
  animate=(t,p)=>{
   const single=selected(p),isCount=single?p===1:t>=2;
   slide.visible=!isCount;count.visible=isCount;
   const u=single?t/3:isCount?t-2:t/2;
   const pull=ease(u,.13,.716);
   heavy.position.x=-1.96+.31*pull;light.position.x=2.66-1.502*pull;
   words[0].position.x=heavy.position.x;words[1].position.x=light.position.x;
   marks.forEach(o=>o.visible=u>.135);
   for(const {mag,pieces,n,k} of trials){
    const rise=ease(u,.409,.781),fall=ease(u,.053,.389);
    mag.position.y=2.266-1.862*(fall-rise);n.visible=u>.69;
    pieces.forEach(({o,x,z},j)=>{
     const a=k<0&&Math.abs(z)>.2?0:rise;
     o.position.set(x,.068+1.535*a,z*(1-.915*a));
     o.rotation.set(h*(1-a)-.18*z*a,0,0)
    })
   }
  }
 }else if(q==='P02'){
  camera(.866,.921);
  const water=group(),air=group(),compass=group();
  cylinder(water,0,.344,0,1.751,1.63,.686,paint(0x25add8));
  ring(water,0,.682,0,1.712,.064,white).rotation.x=h;
  const cork=group(0,.725,0,water);
  cylinder(cork,0,.084,0,1.482,1.441,.182,paint(0xf3cb83));
  rod(0,.491,0,2.64,cork);
  const pend=rod(0,1.054,0,2.786,air);
  box(air,0,1.371,0,.227,.146,.918,paint(gold),.04);
  line(air,[0,1.415,0],[0,3.32,0],navy,.024);
  line(air,[-1.533,3.32,0],[1.533,3.32,0],gold,.071);
  for(const k of [-1,1])line(air,[1.533*k,0,0],[1.533*k,3.32,0],metal(),.048);
  shadow(0,0,3.763,1.917,.013,air);
  const d=dial(0,0,1.677,compass);
  const tag=label('↑ 북쪽',0,.487,-2.395,root,.58);
  const groups=[water,air,compass];
  animate=(t,p)=>{
   const one=selected(p),v=one?t/3:t-step(t);
   groups.forEach((o,i)=>o.visible=(one?p:step(t))===i);
   const k=ease(v,.049,.855),delta=(1-k)*cos(7.8*v);
   cork.rotation.y=-h+h*delta;pend.rotation.y=-h-h*delta;d.point(1.69*delta);
   tag.position.x=air.visible?2.43:water.visible?-1.94:0
  }
 }else if(q==='P03'){
  camera(.502,1.36);angle=-.195;
  const bag=group(),pane=group();
  box(bag,0,1.172,0,4.21,2.32,1.11,paint(0xd28940),.265);
  wire(bag,[[-.938,2.317,0],[-.675,2.96,0],[0,3.146,0],[.675,2.96,0],[.938,2.317,0]],.137,paint(0x88503a));
  for(const k of [-1,1])box(bag,1.31*k,1.169,.541,.387,2.068,.189,paint(0x804936),.082);
  const flap=group(0,2.321,.55,bag);
  box(flap,0,-.601,0,1.07,1.375,.137,paint(0x805037),.067);
  for(const [o,y,z,c] of [[bag,1.282,.636,steel],[flap,-1.039,-.126,red],[flap,-1.039,.115,gold]])
   cylinder(o,0,y,z,.287,.287,.147,plain(c,.57)).rotation.x=h;
  shadow(0,0,5,3,.015,bag);
  box(pane,0,1.717,0,4.751,3.37,.135,glass(.29),.052);
  for(const k of [-1,1]){
   box(pane,2.475*k,1.716,0,.154,3.525,.209,paint(navy));
   box(pane,0,1.715+1.707*k,0,4.946,.152,.218,paint(navy))
  }
  const wipes=[-1,1].map(k=>{
   const a=group(0,0,0,pane);
   box(a,0,0,0,1.39,.89,.194,0xeeeae3,.068);
   box(a,0,0,.23*k,1.34,.862,.27,paint(k>0?red:blue),.116);
   box(a,0,0,.51*k,1.12,.308,.346,paint(navy),.095);
   return {a,k}
  });
  shadow(0,0,6,2,.015,pane);
  animate=(t,p)=>{
   const single=selected(p),clean=single?p===1:t>=2;
   bag.visible=!clean;pane.visible=clean;
   const u=single?t/3:clean?t-2:t/2;
   flap.rotation.x=-1.24+1.24*ease(u,.21,.677);flap.position.z=.906;
   pane.rotation.y=-.629;
   wipes.forEach(({a,k})=>{
    const v=u-(k<0?.017:0);
    a.position.set(-1.23+2.46*ease(v,.24,.683),1.131+1.083*ease(v,.27,.57)-.932*ease(v,.693,.904),k*(.168+1.034*(1-ease(v,0,.236))))
   })
  }
 }else if(q==='P04'){
  camera(1.089,.61);
  const c=clip(-1.354,.244,-.859,2.65);c.rotation.set(h,0,h);
  const block=bar(0,.332,-.839,2.566);
  const second=clip(-3.79,.237,-.858,1.091);second.rotation.set(h,0,h);
  const model=group(-.789,.127,1.17);
  box(model,0,0,0,4.769,.207,1.951,paint(0xc6e7ed),.092);
  const atoms=array(10,j=>{
   const o=group((j%5-2)*.895,.208,j<5?-.429:.429,model);
   for(const k of [-1,1])box(o,.168*k,0,0,.336,.193,.252,paint(k<0?red:blue),.033);
   return o
  });
  label('클립 속 모형',2.855,.35,1.286,root,.478);
  for(const k of [-1,1])line(root,[-1.284+k*.837,.091,-.479],[-.785+k*2.167,.091,.33],ink,.016);
  animate=(t,p)=>{
   const u=selected(p)?t/3:(t-1)/1.933;
   const south=p===2,before=p===0;
   const pull=before?0:ease(u,.014,.434);
   block.nLeft(!south);
   block.position.x=1.232+1.36*(1-pull);
   second.position.x=-3.916+(before?0:.724*ease(u,.572,.829));
   atoms.forEach((a,i)=>{
    const align=before?0:ease(u,.066+.033*(4-i%5),.433+.034*(4-i%5));
    a.rotation.y=([.887,2.87,-1.034,1.69,-.64,-2.255,-.272,2.108,-1.45,2.501][i])*(1-align)+(south?pi:0)*align
   });
   if(before)block.position.x+=.212*(1-ease(u,.06,.879));
  }
 }else if(q==='F01'){
  camera(.345,1.631);
  const c=capsule(root,true);c.position.y=1.505;
  shadow(0,.1,6.774,2.545);
  const optics=label('카메라와 조명',0,3.064,0,root,.604);
  const source=label('자석',0,3.127,0,root,.604);
  const leader=line(root,[0,0,0],[0,1,0],ink,.02);
  const ray=mesh(root,new T.CylinderGeometry(.59,1.004,1.77,36,1,true),plain(0xffedab,.03,.24,{transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide}),0,0,0);
  animate=(t,p)=>{
   const magnetic=selected(p)?p===1:t>2;
   const v=selected(p)?t/3:magnetic?t-2:t/2;
   c.rotation.y=magnetic?.87*(1-ease(v,.03,.66)):.26+.666*ease(v,.017,.636);
   c.position.x=magnetic?-.53*(1-ease(v,.03,.66)):-.53*ease(v,.027,.636);
   c.scale.setScalar(1+.164*ease(v,.06,.579));
   optics.visible=!magnetic;source.visible=magnetic;
   const a=c.position.x-(magnetic?0:2.13*c.scale.x*cos(c.rotation.y));
   const z=magnetic?0:2.13*c.scale.x*sin(c.rotation.y);
   optics.position.x=a;source.position.x=a;
   leader.ends([a,2.92,0],[a,magnetic?1.82:1.987,z]);
   ray.visible=!magnetic&&v>.19;
   ray.position.set(c.position.x-3.24*c.scale.x*cos(c.rotation.y),1.51,3.24*c.scale.x*sin(c.rotation.y));
   ray.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(cos(c.rotation.y),0,-sin(c.rotation.y)))
  }
 }else if(q==='F02'){
  camera(.37,1.35);
  const organ=group(-1.566,1.296,0);
  const body=mesh(organ,new T.SphereGeometry(1,56,30),plain(0xf29282,.032,.18,{transparent:true,opacity:.195,side:T.DoubleSide,depthWrite:false}),0,0,0);
  body.scale.set(2.56,1.258,1.304);
  for(let j=-2;j<3;j++){
   const r=1.237*Math.sqrt(1-(j*.335)**2);
   ring(organ,j*.857,0,0,r,.016,plain(0xff9283,.04,.25,{transparent:true,opacity:.64})).rotation.y=h
  }
  shadow(-1.56,0,5.899,3.781);
  const c=capsule(root);c.scale.setScalar(.531);c.position.y=1.274;
  const wand=group(0,1.266,0);
  const m=bar(0,0,0,2.162,wand);
  box(wand,1.358,0,0,.829,1.104,1.237,paint(navy),.205);
  box(wand,1.484,.864,0,.372,.912,.771,metal(),.087);
  const arr=arrow(root,0,0,0);
  label('몸속',-1.73,3.236,0);label('몸 밖',2.803,3.236,0);
  animate=(t,p)=>{
   const push=selected(p)?p===1:t>=1.76;
   const u=selected(p)?t/3:push?(t-1.76)/1.24:t/1.76;
   const a=ease(u,.035,.425),b=ease(u,.307,.843);
   wand.position.x=2.235+.702*(1-a);
   m.nLeft(!push);
   c.position.x=push?-.756-1.746*b:-2.502+1.746*b;
   arr.position.set(c.position.x,2.198,.422);arr.rotation.z=push?h:-h;arr.visible=u>.246
  }
 }else if(q==='F03'){
  camera(.368,1.732);angle=.014;
  cylinder(root,0,.221,0,1.857,2.082,.442,paint(navy));
  ring(root,0,.324,0,1.92,.053,plain(gold,.52)).rotation.x=h;
  shadow(0,0,5.181,4.88);
  cylinder(root,0,2.103,0,.096,.12,3.79,metal());
  const bottom=washer(root,1.284,.157,.433);bottom.position.y=.66;bottom.nUp(true);
  const top=group();const topRing=washer(top,1.284,.157,.433);
  cylinder(top,0,.545,0,1.551,1.131,.646,paint(jade));
  ring(top,0,.87,0,1.497,.075,paint(gold)).rotation.x=h;
  cylinder(top,0,1.133,0,.272,.391,.631,paint(navy));
  for(let n=0;n<8;n++){
   const a=group(0,.893,0,top);a.rotation.y=n*pi/4;
   box(a,.892,0,0,.833,.037,.177,n%2?mint:gold,.016)
  }
  label('N',-1.641,.793,0,root,.51,'#bc283c');
  const nt=label('N',-1.644,0,0,root,.51,'#bc283c');
  const st=label('S',-1.644,0,0,root,.51,'#155795');
  const force=arrow(root,1.799,1.469,0,1,jade,.802);
  const turn=label('손으로 돌리기',2.408,3.184,0,root,.528);
  animate=(t,p)=>{
   const repel=p!==1,u=t/3,drop=ease(u,.041,.54),spin=ease(u,.583,1);
   topRing.nUp(!repel);
   top.position.y=2.298-(repel?.435:1.205)*drop;
   top.rotation.y=repel?spin*5.128*pi:0;
   nt.visible=repel;st.visible=!repel;
   nt.position.y=st.position.y=top.position.y-.09;st.position.x=-2.23;
   force.rotation.z=repel?0:pi;force.visible=u>.16&&(repel||u<.46);
   turn.visible=repel&&u>.61
  }
 }else throw Error(id);
} else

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
