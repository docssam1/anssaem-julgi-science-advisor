// Two axial ring magnets on one nonmagnetic guide. Flip clear of the top.
function createRings(w=920,h=900){
 const T=THREE,cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true});
 if(!gl)return null;
 const r=new T.WebGLRenderer({canvas:cv,context:gl,alpha:true,antialias:true});
 r.setSize(w,h,false);r.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(25,w/h,.1,50);
 function map(W,H,draw){
  let c=document.createElement('canvas');c.width=W;c.height=H;draw(c.getContext('2d'));
  let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx
 }
 const env=map(1024,512,c=>{
  let b=c.createLinearGradient(0,0,0,512);['#e5f9ff','#358aff','#eaf7ff','#040820','#163578','#090b1e','#10b2c8'].forEach((x,i)=>b.addColorStop(i/6,x));c.fillStyle=b;c.fillRect(0,0,1024,512);
  for(let [x,y,z] of [[50,35,230],[100,6,260],[225,88,140],[460,16,240],[566,90,150],[770,80,190],[877,8,170],[932,9,240]]){c.fillStyle='#fff';c.fillRect(x,66,y,z)}
 });
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=1.3;
 const light=(x,y,z,col,p)=>{let s=new T.DirectionalLight(col,p);scene.add(s);s.position.set(x,y,z)};
 light(-4,6,6,0xfff6eb,2.35);light(4,2,1,0x95ccff,1.5);light(-1,2,-3,0x66eeff,3.15);scene.add(new T.HemisphereLight(0xffffff,0x99c6fc,1.22));
 const mat=(color,metalness=.55,roughness=.21)=>new T.MeshStandardMaterial({color,metalness,roughness});
 function mesh(p,g,m,y=0){let o=new T.Mesh(g,m);p.add(o);o.position.y=y;return o}
 const ivory=mat(0xd9ecfc,.5,.16),steel=mat(0x7894b5,.90,.14),teal=new T.MeshBasicMaterial({color:0x69ffff});
 const cyl=(radius,height,m,y)=>mesh(scene,new T.CylinderGeometry(radius,radius,height,128),m,y);
 cyl(1.64,.16,steel,.08);cyl(1.62,.038,teal,.179);cyl(1.58,.1,mat(0x103b8e),.24);cyl(1.51,.02,ivory,.3);
 cyl(.132,3.26,ivory,1.94);cyl(.135,.074,teal,3.55);mesh(scene,new T.SphereGeometry(.132,36,24),steel,3.586).scale.y=.44;
 for(let z of [1.4,1.46])mesh(scene,new T.TorusGeometry(z,.008,8,128),steel,.311).rotation.x=Math.PI/2;
 const discs=[];
 for(const [sign,color,letter] of [[1,0xf72b37,'N'],[-1,0x1256f6,'S']]){
  let pts=[[.25,0],[1.13,0],[1.15,.02],[1.15,.307],[1.142,.332],[1.122,.353],[1.09,.36],[.295,.36],[.259,.351],[.24,.327],[.24,.02],[.25,0]];
  if(sign<0)pts.reverse();
  const geo=new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y*sign)),120);
  const m=mat(color,.28,.18);
  const ink=map(256,128,c=>{c.textAlign='center';c.fillStyle='white';c.font='bold 106px Arial';c.fillText(letter,128,103)});
  const badge=new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false});
  discs.push({sign,geo,m,badge});
 }
 function magnet(flip){
  let group=new T.Group();scene.add(group);
  for(const {sign,geo,m,badge} of discs){
   mesh(group,geo,m);
   // In-plane text stays upright when the upper magnet turns over.
   const lab=mesh(group,new T.CylinderGeometry(1.153,1.153,.306,32,1,true,-.266,.532),badge,.17*sign);
   lab.rotation.y=.03;
   if(flip)lab.visible=true;
   const second=lab.clone();group.add(second);second.rotation.y=Math.PI-.03;
   second.geometry=lab.geometry.clone();
   let uv=second.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,1-uv.getX(i),1-uv.getY(i))
  }
  mesh(group,new T.CylinderGeometry(1.148,1.148,.022,128,1,true),ivory);
  return group;
 }
 const bottom=magnet(false),upper=magnet(true);bottom.position.y=.67;
 const ease=v=>(v=Math.min(1,Math.max(0,v)),v*v*(3-2*v));
 function draw(u,angle=.1,zoom=1){
  let A=ease(u/.31),B=ease((u-.31)/.27),C=ease((u-.58)/.42);
  upper.rotation.x=Math.PI*B;
  upper.position.y=1.39+3.65*A-2.47*C-(u>=1?.095*Math.sin((u-1)*19)*Math.exp(-6*(u-1)):0);
  const wide=A-C;
  const dist=(10+wide*5.25)/zoom;
  const y=1.84+wide*1.04;
  cam.position.set(dist*Math.sin(angle),y+dist*(.29-.08*C),dist*Math.cos(angle));cam.lookAt(0,y,0);
  r.render(scene,cam);return cv
 }
 return {draw,cv};
}
window.createRings=createRings;
