/* The 3D parts of the park: the four castles on the map, and the ride along a track the student has drawn.
   Needs three.min.js (a trimmed build of three.js r170, MIT licence). One canvas and one WebGL context serve both,
   so weak phones only pay once. Nothing is redrawn unless something moves. */
window.World=(()=>{
'use strict';
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const C={stone:'#ead2a4',stone2:'#dcbf8b',gold:'#e6a81e',blue:'#2465c4',sky:'#3f8fe6',red:'#dc1f38',door:'#1f5fc0',glass:'#2d7fc4',green:'#2f8f45',leaf:'#4fae4f',white:'#fff8ea',ink:'#2b1640',grass:'#63bd68',soil:'#3f8f4a',grey:'#76798a',orange:'#ff7a1a',yellow:'#ffc91f',wood:'#c98a3c',board:'#17703c',skin:'#f2b98c'};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- a kit that melts many small parts into one mesh ---------- */
function kit(){const P=[],N=[],K=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
  const add=(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{m.compose(V(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),V(sx,sy,sz));return put(g,color,m)};
  const put=(g,color,mat)=>{let a=g.index?g.toNonIndexed():g.clone();a.applyMatrix4(mat);const c=new T.Color(color),n=a.attributes.position.count;P.push(a.attributes.position.array);N.push(a.attributes.normal.array);const k=new Float32Array(n*3);for(let i=0;i<n;i++){k[i*3]=c.r;k[i*3+1]=c.g;k[i*3+2]=c.b}K.push(k);return api};
  const box=(c,w,h,d,x,y,z,rx,ry,rz)=>add(new T.BoxGeometry(w,h,d),c,x,y+h/2,z,rx,ry,rz);
  const cyl=(c,r1,r2,h,x,y,z,n=14)=>add(new T.CylinderGeometry(r1,r2,h,n),c,x,y+h/2,z);
  const ball=(c,r,x,y,z,sy=1)=>add(new T.SphereGeometry(r,10,8),c,x,y,z,0,0,0,1,sy,1);
  const join=A=>{const o=new Float32Array(A.reduce((s,a)=>s+a.length,0));let i=0;for(const a of A){o.set(a,i);i+=a.length}return o};
  const mesh=()=>{const g=new T.BufferGeometry(),col=join(K),grey=new Float32Array(col.length);
    for(let i=0;i<col.length;i+=3){const v=col[i]*.3+col[i+1]*.59+col[i+2]*.11;for(let j=0;j<3;j++)grey[i+j]=Math.min(1,(v+(col[i+j]-v)*.18)*.9+.1)}
    g.setAttribute('position',new T.Float32BufferAttribute(join(P),3));g.setAttribute('normal',new T.Float32BufferAttribute(join(N),3));g.userData={full:new T.Float32BufferAttribute(col,3),grey:new T.Float32BufferAttribute(grey,3)};g.setAttribute('color',g.userData.full);
    return new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))};
  const api={add,put,box,cyl,ball,mesh};return api}

/* ---------- castle parts ---------- */
const flag=(k,x,y,z,h=1)=>{k.cyl(C.gold,.035,.05,h,x,y,z,6);k.ball(C.gold,.09,x,y+h,z);k.box(C.red,.62,.34,.03,x+.34,y+h-.42,z,0,.25,-.12)};
const windowAt=(k,x,y,z,a,r,s=1,frame=C.gold,glass=C.glass)=>{const px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;k.box(frame,.42*s,.68*s,.1,px,y,pz,0,a);k.add(new T.CylinderGeometry(.21*s,.21*s,.1,10),frame,px,y+.68*s,pz,Math.PI/2,0,-a);
  const gx=x+Math.sin(a)*(r+.05),gz=z+Math.cos(a)*(r+.05);k.box(glass,.24*s,.56*s,.08,gx,y+.08*s,gz,0,a);k.add(new T.CylinderGeometry(.12*s,.12*s,.08,10),glass,gx,y+.64*s,gz,Math.PI/2,0,-a)};
const teeth=(k,c,x,y,z,r,n=8,s=.26)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;k.box(c,s,s,s*.8,x+Math.sin(a)*r,y,z+Math.cos(a)*r,0,a)}};
function tower(k,x,z,r,h,o={}){const y=o.y||0,body=o.body||C.stone,roof=o.roof||C.blue,rh=o.rh||r*2.3;
  k.cyl(body,r*.94,r,h,x,y,z);k.cyl(o.trim||C.gold,r*1.18,r*1.02,r*.34,x,y+h-r*.34,z);if(o.teeth)teeth(k,o.trim2||body,x,y+h,z,r*1.02,8,r*.34);
  if(o.band)k.cyl(C.gold,r*1.04,r*1.04,r*.16,x,y+h*o.band,z);
  k.cyl(roof,.03,r*1.12,rh,x,y+h,z,16);k.cyl(C.gold,r*1.15,r*1.15,.07,x,y+h,z,16);k.ball(C.gold,r*.17,x,y+h+rh,z);if(o.flag!==false)flag(k,x,y+h+rh,z,o.fh||.9);
  (o.win||[[0,.45]]).forEach(([a,t])=>windowAt(k,x,y+h*t,z,a,r*.95,o.ws||r*1.1))}
const door=(k,z,w=1.5,h=1.7,c=C.stone2,y=0)=>{const arch=(col,R,d,zz)=>{k.box(col,R*2,h,d,0,y,zz);k.add(new T.CylinderGeometry(R,R,d,20,1,false,Math.PI/2,Math.PI),col,0,y+h,zz,Math.PI/2,0,0)};
  arch(c,w*.72,.5,z);arch(C.door,w*.5,.56,z+.02);k.box(C.ink,.04,h+w*.42,.02,0,y,z+.31);k.ball(C.gold,.08,-.17,y+h*.6,z+.33);k.ball(C.gold,.08,.17,y+h*.6,z+.33)};
const tree=(k,x,z,s=1)=>{k.cyl('#7a4a22',.08*s,.1*s,.3*s,x,0,z,6);k.cyl(C.green,.03,.42*s,1.3*s,x,.2*s,z,9);k.cyl(C.leaf,.03,.32*s,.9*s,x,.75*s,z,9)};
const bush=(k,x,z,s=1)=>{k.ball(C.green,.36*s,x,.2*s,z,.8);k.ball('#ff8f8f',.07*s,x+.15*s,.42*s,z+.18*s);k.ball('#fff2b0',.07*s,x-.14*s,.4*s,z+.2*s)};
const wall=(k,c,x1,z1,x2,z2,h,t=.4,top=C.stone2)=>{const d=Math.hypot(x2-x1,z2-z1),a=-Math.atan2(z2-z1,x2-x1);k.box(c,d,h,t,(x1+x2)/2,0,(z1+z2)/2,0,a);const n=Math.max(2,Math.round(d/.6));for(let i=0;i<n;i++){const u=(i+.5)/n;k.box(top,.3,.26,t*1.1,x1+(x2-x1)*u,h,z1+(z2-z1)*u,0,a)}};
const slab=(k,pts,hole,c,d,x,y,z,rx=0,ry=0,rz=0,s=1)=>{const h=new T.Shape(pts.map(p=>new T.Vector2(...p)));if(hole)h.holes.push(new T.Path(hole.map(p=>new T.Vector2(...p))));k.add(new T.ExtrudeGeometry(h,{depth:d,bevelEnabled:false}),c,x,y,z,rx,ry,rz,s)};
const gear=(k,R,x,y,z,ry=0)=>{k.add(new T.TorusGeometry(R,R*.13,6,20),C.gold,x,y,z,0,ry);k.add(new T.CylinderGeometry(R*.24,R*.24,.16,12),C.gold,x,y,z,Math.PI/2,0,-ry);for(let i=0;i<3;i++)k.add(new T.BoxGeometry(R*2,R*.13,.08),C.gold,x,y,z,0,ry,i*Math.PI/3);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;k.add(new T.BoxGeometry(R*.24,R*.24,.14),C.gold,x+Math.cos(a)*R*1.14*Math.cos(ry),y+Math.sin(a)*R*1.14,z-Math.cos(a)*R*1.14*Math.sin(ry),0,ry,a)}};
function rails(k,pts,closed,g=.17,step=.36){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed),L=c.getLength(),n=Math.round(L/.3),A=[],B=[],up=V(0,1,0);
  for(let i=0;i<(closed?n:n+1);i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n),s=t.clone().cross(up);if(s.length()<.1)s.set(0,0,1);s.normalize().multiplyScalar(g);A.push(p.clone().add(s));B.push(p.clone().sub(s))}
  for(const a of[A,B])k.add(new T.TubeGeometry(new T.CatmullRomCurve3(a,closed),a.length*2,.055,5,closed),C.red);
  for(let d=0;d<L;d+=step){const p=c.getPointAt(d/L),t=c.getTangentAt(d/L);k.add(new T.BoxGeometry(g*2,.05,.08),'#8f1424',p.x,p.y,p.z,0,Math.atan2(t.x,t.z),0)}return c}
const base=k=>{k.cyl(C.soil,5.5,5.2,.5,0,-.55,0,40);k.cyl(C.grass,5.5,5.5,.12,0,-.1,0,40);k.box('#e9d6b0',1.7,.06,2.2,0,0,4.1)};

const MODELS={
 // open book, pencil tower, ruler tower, set square and blackboard
 school(){const k=kit();base(k);
  wall(k,C.stone,-3.7,2.2,-1.2,2.4,1.7);wall(k,C.stone,1.2,2.4,3.7,2.2,1.7);wall(k,C.stone,-3.7,2.2,-3.3,-2.4,1.7);wall(k,C.stone,3.7,2.2,3.3,-2.4,1.7);wall(k,C.stone,-3.3,-2.4,3.3,-2.4,1.7);
  k.box(C.stone,3.6,2.9,3.4,0,0,.3);k.box(C.blue,3.9,.18,3.7,0,2.9,.3);
  tower(k,0,-.2,1.35,5.4,{rh:2.8,band:.72,fh:1.1,win:[[0,.78],[-.8,.78],[.8,.78],[2.4,.75],[3.9,.75]],ws:.95});
  tower(k,-2.2,-.9,.72,4.9,{band:.6,win:[[0,.75],[3.1,.6]]});tower(k,2.2,-.9,.72,5.1,{band:.55,win:[[0,.75],[3.1,.6]]});
  tower(k,-3.9,2.2,.72,3.1,{band:.55,win:[[0,.62],[0,.18],[-1.6,.6]]});tower(k,3.9,2.2,.72,3.1,{band:.55,win:[[0,.62],[0,.18],[1.6,.6]]});tower(k,-3.3,-2.6,.6,2.8,{flag:false,win:[[3.4,.5]]});tower(k,3.3,-2.6,.6,2.8,{flag:false,win:[[2.9,.5]]});
  k.cyl(C.stone,.5,.55,2,-2.75,0,.9);k.cyl(C.yellow,.36,.36,3.1,-2.75,2,.9,6);k.cyl('#f4d3a0',.1,.36,.75,-2.75,5.1,.9,6);k.cyl(C.ink,.01,.11,.26,-2.75,5.83,.9,6);
  k.box(C.yellow,.7,3.7,.55,2.95,1.2,.9);for(let i=0;i<14;i++)k.box(C.ink,i%5?.16:.3,.035,.02,2.7+(i%5?0:.07),1.6+i*.23,1.185);k.cyl(C.blue,.02,.62,1,2.95,4.9,.9,4);k.ball(C.gold,.1,2.95,5.95,.9);
  door(k,2.05,1.5,1.55,C.gold);k.box(C.stone2,1.9,.16,.5,0,0,2.6);
  for(const s of[-1,1]){k.box(C.blue,1.35,.12,1.25,s*.64,2.95,2.3,.95,0,s*.12);k.box(C.white,1.22,.2,1.12,s*.62,3.03,2.36,.95,0,s*.14);for(let i=0;i<4;i++)k.box('#b9aa8d',.85,.02,.035,s*.62,3.42-i*.2,2.52+i*.15-.12,.95,0,s*.14)}
  slab(k,[[0,0],[1.75,0],[0,2.5]],[[.35,.35],[1.02,.35],[.35,1.3]],C.yellow,.14,-3.2,.1,2.62);
  k.box(C.wood,2.05,1.35,.12,2.35,.35,2.68);k.box(C.board,1.8,1.1,.06,2.35,.47,2.74);
  [[-4.6,1,1],[4.6,1,1],[-1.7,-4,1.1],[1.9,-4,1]].forEach(a=>tree(k,...a));[[-2.4,3.6,1],[2.4,3.6,1],[-3.6,3.3,.9],[3.6,3.3,.9],[-1.3,3.5,.8],[1.3,3.5,.8]].forEach(a=>bush(k,...a));return k.mesh()},
 // toy blocks in orange, yellow and blue
 cubes(){const k=kit();base(k);const Q=[C.yellow,C.orange,C.sky,C.orange,C.yellow,C.sky,C.yellow],b=(x,y,z,s,c)=>{k.box(c,s*.94,s*.94,s*.94,x,y+s*.03,z);k.box('#7a4b10',s*.86,s*.94,s*.86,x,y+.01,z)};let n=0;
  const row=(xs,y,z,s)=>xs.forEach((x,i)=>b(x,y,z,s,Q[(i*3+n++)%7]));
  for(let y=0;y<3;y++){row([-2,-1.05,1.05,2],y*.95,1.6,.95);row([-2,-1.05,0,1.05,2],y*.95,.65,.95);row([-2,-1.05,0,1.05,2],y*.95,-.3,.95);row([-2,-1.05,0,1.05,2],y*.95,-1.25,.95)}
  for(let y=3;y<5;y++)for(const z of[.2,-.75])row([-.95,0,.95],y*.95,z,.95);for(let i=-3;i<=3;i++)k.box(C.yellow,.42,.42,.5,i*.72,2.85,1.7);
  k.cyl(C.yellow,.95,.95,1.5,0,4.75,-.25);k.cyl(C.gold,1.12,1,.26,0,6.1,-.25);k.cyl(C.sky,.03,1.1,2,0,6.36,-.25,18);k.ball(C.gold,.16,0,8.36,-.25);flag(k,0,8.36,-.25,1);windowAt(k,0,5.1,-.25,0,.93,.9,C.gold,C.ink);windowAt(k,0,5.1,-.25,Math.PI,.93,.9,C.gold,C.ink);
  const T4=(x,z,h,f)=>{const cs=[C.sky,C.orange,C.sky];for(let i=0;i<h;i++)k.cyl(i%2?C.orange:C.sky,.88,.92,.98,x,i,z,10);k.cyl(C.yellow,1.08,1,.36,x,h,z,12);teeth(k,C.yellow,x,h+.36,z,.95,8,.26);k.cyl(C.sky,.78,.78,1.1,x,h+.3,z);k.cyl(C.gold,.96,.86,.2,x,h+1.35,z);k.cyl('#4f9cf0',.03,.94,1.7,x,h+1.55,z,16);k.ball(C.gold,.13,x,h+3.25,z);if(f)flag(k,x,h+3.25,z,.9);windowAt(k,x,h+.5,z,f?0:Math.PI,.76,.8,C.gold,C.ink)};
  T4(-2.95,1.3,3,1);T4(2.95,1.3,3,1);T4(-2.5,-1.9,3,0);T4(2.5,-1.9,3,0);
  door(k,2.05,1.5,1.45,C.yellow);k.box(C.sky,.8,.7,.12,0,2.6,2.12);k.add(new T.CylinderGeometry(.4,.4,.12,3),C.sky,0,2.55,2.12,Math.PI/2,Math.PI,0);
  [[-4.3,2.6,0],[-3.5,3.2,2],[-4.35,2.6,1,1],[4.3,2.6,1],[3.5,3.2,0],[4.35,2.6,2,1],[-4.4,-.6,0],[4.4,-.6,2],[-1.7,-3.9,1],[1.2,-4,0],[-4.35,2.6,0,2]].forEach(([x,z,c,l=0])=>b(x,l*.86,z,.86,[C.orange,C.yellow,C.sky][c]));return k.mesh()},
 // tall blue-roofed towers inside a coaster loop
 track(){const k=kit();base(k);
  wall(k,C.stone,-3.2,2.1,-1,2.3,1.6);wall(k,C.stone,1,2.3,3.2,2.1,1.6);wall(k,C.stone,-3.2,2.1,-2.8,-2,1.6);wall(k,C.stone,3.2,2.1,2.8,-2,1.6);wall(k,C.stone,-2.8,-2,2.8,-2,1.6);
  k.box(C.stone,3,3.3,2.9,0,0,.4);k.add(new T.CylinderGeometry(.03,2.1,1.9,4),C.blue,0,4.25,.4,0,Math.PI/4,0);k.box(C.stone,1.2,1.6,.5,0,2.6,1.75);k.add(new T.CylinderGeometry(.02,.82,1.1,4),C.blue,0,4.75,1.75,0,Math.PI/4,0);windowAt(k,0,2.95,1.75,0,.24,1.1);
  tower(k,0,-.9,.85,6.6,{rh:2.2,band:.72,teeth:1,fh:1,win:[[0,.86],[1.5,.8],[-1.5,.8],[3.1,.6]],ws:.8});
  tower(k,-1.75,-.2,.72,4.7,{teeth:1,win:[[0,.72],[-1.5,.6]]});tower(k,1.6,-.7,.55,5.5,{win:[[0,.8]]});tower(k,2.2,.3,.68,4.1,{teeth:1,win:[[0,.7],[1.5,.6]]});tower(k,-.95,1.7,.3,3.9,{flag:false,win:[]});tower(k,.95,1.7,.3,3.9,{flag:false,win:[]});
  tower(k,-3.2,1.1,.66,3.1,{teeth:1,win:[[0,.6],[-1.5,.5]]});tower(k,3.2,1.1,.66,2.7,{teeth:1,win:[[0,.6],[1.5,.5]]});tower(k,-1.7,2.5,.68,2.5,{teeth:1,flag:false,win:[[0,.35]]});tower(k,1.7,2.5,.68,2.5,{teeth:1,flag:false,win:[[0,.35]]});tower(k,-2.7,-2.1,.55,2.7,{flag:false,win:[[3.3,.5]]});tower(k,2.7,-2.1,.55,2.7,{flag:false,win:[[3,.5]]});
  door(k,2.05,1.4,1.4);slab(k,[[0,-.5],[.38,-.1],[.38,.4],[-.38,.4],[-.38,-.1]],null,C.gold,.12,0,2.6,2.2);slab(k,[[0,-.28],[.2,0],[0,.28],[-.2,0]],null,C.sky,.1,0,2.6,2.27);
  const pts=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;pts.push([Math.sin(a)*4.5,4.7-Math.cos(a)*4.1,-1.6+Math.sin(a)*.5+(Math.cos(a)>.3?-1.4*Math.cos(a):0)])}
  const c=rails(k,pts,true);for(const u of[.05,.12,.88,.95]){const p=c.getPointAt(u);k.cyl(C.grey,.07,.09,p.y,p.x,0,p.z,8)}
  const p=c.getPointAt(.2),t=c.getTangentAt(.2),a=Math.atan2(t.y,t.x);k.add(new T.BoxGeometry(1.6,.5,.6),C.red,p.x-.25,p.y+.1,p.z,0,0,a);k.add(new T.SphereGeometry(.36,10,8),C.red,p.x-.25-Math.cos(a)*.8,p.y+.1-Math.sin(a)*.8,p.z);for(let i=-1;i<2;i++){k.ball(C.skin,.2,p.x-.6+Math.cos(a)*i*.45,p.y+.36+Math.sin(a)*i*.45,p.z);k.ball('#5a3a22',.19,p.x-.63+Math.cos(a)*i*.45,p.y+.44+Math.sin(a)*i*.45,p.z-.03)}
  [[-4.6,1.2,1.1],[4.6,1.2,1.1],[-3.9,2.6,.9],[3.9,2.6,.9],[-1.6,-4.1,1],[1.6,-4.1,1]].forEach(a=>tree(k,...a));[[-2.5,3.7,1],[2.5,3.7,1],[-1.4,3.8,.8],[1.4,3.8,.8]].forEach(a=>bush(k,...a));return k.mesh()},
 // the clock tower with gears, compass dial, set square and a coaster around it
 test(){const k=kit();base(k);
  k.box(C.stone,3.6,5.6,2.6,0,0,-.1);k.box('#6b4a2a',3.2,2.2,2.9,0,.4,-.1);k.box(C.red,4,.35,3,0,5.6,-.1);k.box(C.gold,4.2,.12,3.2,0,5.95,-.1);k.box(C.stone,2,1.5,1.8,0,6.05,-.1);
  const disc=(R,d,c,y,z,x=0)=>k.add(new T.CylinderGeometry(R,R,d,30),c,x,y,z,Math.PI/2,0,0);
  for(const s of[1,-1]){const z=-.1+s*1.42;k.add(new T.TorusGeometry(1.72,.17,8,34),C.gold,0,3.95,z);disc(1.68,.18,C.white,3.95,z);disc(.86,.24,'#6b4a2a',3.95,z);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;k.add(new T.BoxGeometry(i%3?.08:.15,.34,.05),C.ink,Math.sin(a)*1.33,3.95+Math.cos(a)*1.33,z+s*.12,0,0,-a)}
   gear(k,.6,0,3.95,z+s*.16);k.add(new T.BoxGeometry(.12,1.2,.06),C.ink,0,4.5,z+s*.26);k.add(new T.BoxGeometry(.1,.9,.06),C.red,.34,4.2,z+s*.3,0,0,-.95);k.add(new T.SphereGeometry(.13,8,6),C.gold,0,3.95,z+s*.3);gear(k,.52,-2,2,z-s*.1);gear(k,.52,2,2,z-s*.1);k.add(new T.TorusGeometry(.46,.09,6,20),C.gold,0,6.95,z-s*.42);disc(.44,.2,C.sky,6.95,z-s*.42)}
  k.cyl(C.blue,.03,1.55,2.6,0,7.55,-.1,8);k.ball(C.gold,.18,0,10.15,-.1);k.cyl(C.gold,.03,.06,.6,0,10.2,-.1,6);
  tower(k,-2.35,.1,.76,5.3,{teeth:1,win:[[0,.68],[-1.5,.6]]});tower(k,2.35,.1,.76,5.3,{teeth:1,win:[[0,.68],[1.5,.6]]});tower(k,-1.35,-.7,.42,7.2,{teeth:1,win:[[0,.88]]});tower(k,1.35,-.7,.42,7.4,{teeth:1,win:[[0,.88]]});
  tower(k,-3.6,-.7,.6,3.6,{teeth:1,win:[[0,.55],[3.1,.5]]});tower(k,3.6,-.7,.6,3.6,{teeth:1,win:[[0,.55],[3.1,.5]]});tower(k,-1.35,1.9,.4,2.1,{flag:false,win:[[0,.4]]});tower(k,1.35,1.9,.4,2.1,{flag:false,win:[[0,.4]]});
  door(k,2,1.3,1.15);k.box(C.red,1.9,.3,.6,0,2,2,0,0,0);k.box(C.stone2,1.9,.16,.6,0,0,2.7);
  k.add(new T.TorusGeometry(.85,.11,6,26),C.gold,-2.75,1.05,2.6);disc(.82,.12,C.white,1.05,2.6,-2.75);k.box(C.gold,.1,1,.06,-2.9,.55,2.72,0,0,-.28);k.box(C.gold,.1,1,.06,-2.6,.55,2.72,0,0,.28);k.ball(C.sky,.12,-2.75,1.55,2.75);
  slab(k,[[-1,0],[1,0],[0,1.95]],[[-.5,.3],[.5,.3],[0,1.25]],C.yellow,.16,2.75,.05,2.55);
  const c=rails(k,[[-4.6,.7,2.2],[-4.9,1.9,-.6],[-4,3.6,-2.2],[-1,4.9,-2.6],[2,4.6,-2.6],[4.4,3.8,-1.8],[4.9,2.6,.4],[4.3,1.4,2],[4.7,.7,.2],[3.6,.7,-3],[0,1,-3.9],[-3.6,.7,-3]],true);for(let i=0;i<12;i++){const p=c.getPointAt(i/12);k.cyl(C.grey,.05,.07,p.y,p.x,0,p.z,6)}
  const p=c.getPointAt(.13);k.box(C.red,.5,.36,.9,p.x,p.y+.05,p.z,-.4,.5);k.ball(C.skin,.16,p.x,p.y+.55,p.z);
  [[-1.8,3.6,.8],[1.8,3.6,.8],[-1.2,-4.6,.8]].forEach(a=>tree(k,...a));return k.mesh()}};

/* ---------- one renderer for everything ---------- */
let R=null,dead=false;const cv=document.createElement('canvas');cv.className='gl';
function renderer(){if(R||dead)return R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'});R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));cv.addEventListener('webglcontextlost',()=>{dead=true;R=null;mapOff();ride.stop();World.onlost&&World.onlost()})}catch(e){dead=true}return R}
const lights=s=>{s.add(new T.HemisphereLight('#ffffff','#b79a72',2.1));const d=new T.DirectionalLight('#fff6e0',2.3);d.position.set(-5,9,8);s.add(d);return s};

/* ---------- castles on the map ---------- */
const made={},scene=lights(new T.Scene()),cam=new T.OrthographicCamera(-1,1,1,-1,.1,80),turn={};let slots=[],raf=0,host=null,last=0,intro=0;
cam.position.set(0,13,30);cam.lookAt(0,4.2,0);
const model=n=>made[n]||(scene.add(made[n]=MODELS[n]()),made[n].visible=false,made[n]);
function paint(){if(!R||!host)return;const b=host.getBoundingClientRect();if(!b.width)return;R.setSize(b.width,b.height,false);R.setClearColor(0,0);R.setScissorTest(false);R.clear();R.setScissorTest(true);
  for(const s of slots){const q=s.el.getBoundingClientRect(),w=q.width,h=q.height;if(!w)continue;const m=model(s.n),H=13.6,a=w/h,hw=Math.max(H*a/2,5.9),hh=hw/a;cam.left=-hw;cam.right=hw;cam.bottom=-hh+(hh-6.8);cam.top=hh+(hh-6.8);cam.updateProjectionMatrix();
    m.geometry.setAttribute('color',s.shut?m.geometry.userData.grey:m.geometry.userData.full);m.rotation.y=turn[s.n]||0;m.visible=true;const x=q.left-b.left,y=b.bottom-q.bottom;R.setViewport(x,y,w,h);R.setScissor(Math.max(0,x-w*.02),Math.max(0,y),w*1.04,h);R.render(scene,cam);m.visible=false}}
function loop(t){raf=0;if(!host||!host.isConnected)return;if(document.hidden){raf=requestAnimationFrame(loop);return}const now=slots.find(s=>s.now);
  if(intro<1&&!still){intro=Math.min(1,intro+(last?(t-last)/1400:0));const e=1-(1-intro)**3;slots.forEach(s=>turn[s.n]=(s.base=s.base||0)+(1-e)*-2.6);last=t;paint();raf=requestAnimationFrame(loop);return}
  if(now&&!still&&t-last>45){if(!now.held)turn[now.n]=(now.free||0)+Math.sin((t-(now.t0=now.t0||t))/1500)*.42;last=t;paint()}
  if(now&&!still)raf=requestAnimationFrame(loop)}
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
function spin(el,s){let x0=0,a0=0,on=false,moved=false;
  el.addEventListener('pointerdown',e=>{x0=e.clientX;a0=turn[s.n]||0;on=true;moved=false});
  el.addEventListener('pointermove',e=>{if(!on)return;const d=e.clientX-x0;if(!moved&&Math.abs(d)<8)return;if(!moved){moved=true;s.held=true;try{el.setPointerCapture(e.pointerId)}catch(_){}}turn[s.n]=a0+d*.014;paint()});
  const end=()=>{if(on&&moved)setTimeout(()=>moved=false,60);on=false};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();e.preventDefault()}},true)}
function mapOff(){cancelAnimationFrame(raf);raf=0;host=null;slots=[]}
// list: [{el: the box a castle fills, btn, n: school|cubes|track|test, shut, now}]
function map(h,list){if(!renderer())return false;cancelAnimationFrame(raf);raf=0;host=h;h.append(cv);slots=list;list.forEach(s=>spin(s.btn,s));last=0;if(intro>=1||still)paint();kick();return true}
addEventListener('resize',()=>{if(host)paint()});

/* ---------- riding the drawn track ----------
   Book axes (length, width, height) become x, y=height, z=-width, so the opening view matches the student's drawing. */
const ride=(()=>{let S=null,id=0;const X=p=>V(p[0],p[2],-p[1]);
  function solid(f){const P=[],N=[],K=[],E=[],col=[new T.Color('#F0E442'),new T.Color('#E69F00'),new T.Color('#2B8CCB'),new T.Color('#fff3a8')];
    const face=(q,n,c)=>{for(const i of[0,1,2,0,2,3]){P.push(q[i][0],q[i][2],-q[i][1]);N.push(n[0],n[2],-n[1]);K.push(c.r,c.g,c.b)}},edge=(a,b)=>E.push(a[0],a[2],-a[1],b[0],b[2],-b[1]);
    if(f.vox){const[A,B,H,on]=f.vox,occ=(l,w,z)=>l>=0&&w>=0&&z>=0&&l<A&&w<B&&z<H&&!!on(l,w,z);
      const D=[[[0,0,1],0],[[0,0,-1],0],[[0,1,0],1],[[0,-1,0],1],[[1,0,0],2],[[-1,0,0],2]];
      for(let l=0;l<A;l++)for(let w=0;w<B;w++)for(let z=0;z<H;z++)if(occ(l,w,z))for(const[n,c]of D)if(!occ(l+n[0],w+n[1],z+n[2])){const i=n.findIndex(v=>v),u=[0,0,0],v=[0,0,0],o=[l,w,z];u[(i+1)%3]=1;v[(i+2)%3]=1;if(n[i]>0)o[i]++;
        const add=(p,...d)=>p.map((x,j)=>x+d.reduce((s,e)=>s+e[j],0)),q=[o,add(o,u),add(o,u,v),add(o,v)];face(q,n,col[c]);
        [[u.map(x=>-x),3,0],[u,1,2],[v.map(x=>-x),0,1],[v,2,3]].forEach(([d,a,b])=>{const m=[l+d[0],w+d[1],z+d[2]];if(!occ(...m)||occ(m[0]+n[0],m[1]+n[1],m[2]+n[2]))edge(q[a],q[b])})}}
    for(const[o,w0,w1]of f.prisms||[]){const tri=T.ShapeUtils.triangulateShape(o.map(p=>new T.Vector2(...p)),[]);
      for(const[w,s]of[[w0,-1],[w1,1]])for(const t of tri)for(const i of t){P.push(o[i][0],o[i][1],-w);N.push(0,0,-s);K.push(col[1].r,col[1].g,col[1].b)}
      o.forEach((a,i)=>{const b=o[(i+1)%o.length],n=[b[1]-a[1],0,a[0]-b[0]],L=Math.hypot(...n);face([[a[0],w0,a[1]],[b[0],w0,b[1]],[b[0],w1,b[1]],[a[0],w1,a[1]]],n.map(v=>v/L),a[1]===b[1]?col[0]:a[0]===b[0]?col[2]:col[3]);for(const w of[w0,w1])edge([a[0],w,a[1]],[b[0],w,b[1]]);edge([a[0],w0,a[1]],[a[0],w1,a[1]])})}
    // extruded outlines (unit 2: cylinders, holes): points marked smooth get no edge line along the solid
    for(const e of f.ext||[]){const at=([a,b],t)=>e.ax===2?[a,b,t]:e.ax===1?[a,t,b]:[t,a,b],o=e.o3||e.o,h=e.hole3,sg=q=>Math.sign(q.reduce((s,p,i)=>{const n=q[(i+1)%q.length];return s+p[0]*n[1]-n[0]*p[1]},0));
      const all=h?o.concat(h):o,tri=T.ShapeUtils.triangulateShape(o.map(p=>new T.Vector2(p[0],p[1])),h?[h.map(p=>new T.Vector2(p[0],p[1]))]:[]),cc=col[e.ax===2?0:e.ax===1?1:2];
      for(const t of[e.t0,e.t1])for(const q of tri)for(const i of q){const p=at(all[i],t);P.push(p[0],p[2],-p[1]);N.push(0,1,0);K.push(cc.r,cc.g,cc.b)}
      for(const[q,k]of h?[[o,1],[h,-1]]:[[o,1]]){const s=sg(q)*k;q.forEach((a,i)=>{const b=q[(i+1)%q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)return;const n=at([(b[1]-a[1])/L*s,(a[0]-b[0])/L*s],0),w=[Math.abs(n[2]),Math.abs(n[1]),Math.abs(n[0])],m=w[0]+w[1]+w[2],c=new T.Color(0,0,0);w.forEach((v,j)=>{c.r+=col[j].r*v/m;c.g+=col[j].g*v/m;c.b+=col[j].b*v/m});if(k<0)c.multiplyScalar(.6);
        face([at(a,e.t0),at(b,e.t0),at(b,e.t1),at(a,e.t1)],n,c);for(const t of[e.t0,e.t1])edge(at(a,t),at(b,t));if(!a[2])edge(at(a,e.t0),at(a,e.t1))})}}
    const g=new T.BufferGeometry();[['position',P],['normal',N],['color',K]].forEach(([n,a])=>g.setAttribute(n,new T.Float32BufferAttribute(a,3)));
    const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(E,3));const G=new T.Group();G.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})),new T.LineSegments(e,new T.LineBasicMaterial({color:C.ink})));return G}
  // corners get a small bend so the cart can turn; every sample knows its own "up", which points away from the solid
  function route(pts,closed,s,ref){const v=pts.map(X),rv=(ref||pts).map(X),plane=['x','y','z'].find(k=>rv.every(p=>Math.abs(p[k]-rv[0][k])<1e-6)),mid=rv.reduce((a,p)=>a.add(p),V()).multiplyScalar(1/rv.length),out=[];
    for(let i=0;i<v.length;i++){const a=v[i-1],p=v[i],b=v[i+1];if(!a||!b){out.push(p.clone());continue}const r=Math.min(.75*s,p.distanceTo(a)*.45,p.distanceTo(b)*.45),A=p.clone().lerp(a,r/p.distanceTo(a)),B=p.clone().lerp(b,r/p.distanceTo(b));for(let j=0;j<=8;j++){const t=j/8;out.push(A.clone().multiplyScalar((1-t)**2).addScaledVector(p,2*t*(1-t)).addScaledVector(B,t*t))}}
    const d=[0];for(let i=1;i<out.length;i++)d.push(d[i-1]+out[i].distanceTo(out[i-1]));let nrm=null,sg=1;
    if(plane){nrm=V();nrm[plane]=1;const ar=V();for(let i=0;i<rv.length;i++)ar.add(rv[i].clone().cross(rv[(i+1)%rv.length]));sg=closed?-Math.sign(ar.dot(nrm))||1:1;
      if(!closed){let y=0;for(let i=1;i<rv.length;i++)y+=nrm.clone().cross(rv[i].clone().sub(rv[i-1])).y;sg=Math.sign(y)||1}}
    const at=q=>{q=Math.max(0,Math.min(d[d.length-1]-1e-4,q));let i=1;while(d[i]<q)i++;const t=out[i].clone().sub(out[i-1]).normalize(),p=out[i-1].clone().addScaledVector(t,q-d[i-1]);
      const up=nrm?nrm.clone().cross(t).multiplyScalar(sg):p.clone().sub(mid);up.addScaledVector(t,-up.dot(t));if(up.length()<.05)up.set(0,1,0);up.normalize();return{p,t,up}};
    return{at,L:d[d.length-1]}}
  function cartMesh(){const k=kit();k.box(C.red,.62,.34,1.25,0,.12,0);k.box(C.yellow,.64,.08,1.27,0,.22,0);k.ball(C.red,.31,0,.29,.62,.7);k.ball(C.yellow,.09,0,.33,.9);for(const x of[-.27,.27])for(const z of[-.4,.4])k.add(new T.CylinderGeometry(.11,.11,.08,10),C.ink,x,.1,z,0,0,Math.PI/2);
    [[.28,'#e23b3b','#6a4322',0],[-.28,'#3f7fd0','#6a3a1c',1]].forEach(([z,shirt,hair,girl])=>{k.box(shirt,.3,.32,.2,0,.42,z);k.ball(C.skin,.19,0,.9,z);k.ball(hair,.2,0,.97,z-.05);if(girl)for(const x of[-.17,.17])k.ball(hair,.1,x,.78,z-.05,1.8);for(const x of[-.2,.2]){k.box(shirt,.07,.34,.07,x,.6,z,0,0,-x*1.8);k.ball(C.skin,.06,x*1.6,1,z)}});return k.mesh()}
  const pose=(o,q,h)=>{const s=q.up.clone().cross(q.t).normalize();o.position.copy(q.p).addScaledVector(q.up,h);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(s,q.up,q.t))};
  // o: {fig, pts, closed, gauge, shift, cut: path length where the rail ends, view: 'out'|'in', done, state}
  function start(box,o){if(!renderer())return false;stop();box.append(cv);const sc=lights(new T.Scene()),pts=o.pts,all=[...pts.map(X)],ext=o.size||[0,1,2].map(i=>Math.max(...pts.map(p=>p[i]))-Math.min(...pts.map(p=>p[i]))),big=Math.max(...ext),s=9/big;
    const root=new T.Group();root.scale.setScalar(s);sc.add(root);const body=o.fig?solid(o.fig):new T.Group();root.add(body);const lift=3.4/s,c=V(ext[0]/2,ext[2]/2,-ext[1]/2);
    root.position.copy(c.clone().multiplyScalar(-s));const floor=-(lift)*1,G=kit();G.cyl(C.soil,big*1.5,big*1.45,.6/s,c.x,floor-.7/s,c.z,40);G.cyl(C.grass,big*1.5,big*1.5,.1/s,c.x,floor-.1/s,c.z,40);
    G.box('#ffffff',ext[0]+2.4/s,.04/s,ext[1]+2.4/s,c.x,floor,c.z);
    for(const l of[0,1])for(const w of[0,1]){const x=l?ext[0]-.5/s:.5/s,z=w?-(ext[1]-.5/s):-.5/s;let y=0;if(o.fig&&o.fig.vox){const[A,B,H,on]=o.fig.vox;while(y<H&&!on(Math.min(A-1,Math.floor(x)),Math.min(B-1,Math.floor(-z)),y))y++;if(y>=H)continue}G.cyl(C.grey,.16/s,.2/s,y-floor,x,floor,z,10)}
    for(let i=0;i<9;i++){const a=i*.7+.4,r=big*1.28;const x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r,u=(.8+(i%3)*.25)/s;G.cyl('#7a4a22',.08*u,.1*u,.4*u,x,floor,z,6);G.cyl(C.green,.02*u,.55*u,1.7*u,x,floor+.3*u,z,9)}
    root.add(G.mesh());
    const shift=o.shift?X(o.shift):V(),rt=route(pts,o.closed,1/s,o.ref),end=o.cut!=null?Math.min(o.cut,rt.L):rt.L,g=o.gauge||.24/s,K=kit(),h=.12/s;
    const side=q=>q.up.clone().cross(q.t).normalize();const n=Math.max(8,Math.round(end*s*5)),A=[],B=[];for(let i=0;i<=n;i++){const q=rt.at(end*i/n),m=q.p.add(shift).addScaledVector(q.up,h);A.push(m.clone().addScaledVector(side(q),g));B.push(m.addScaledVector(side(q),-g))}
    for(const a of[A,B])K.add(new T.TubeGeometry(new T.CatmullRomCurve3(a,false,'centripetal'),n*2,.055/s,6),C.red);
    const mm=new T.Matrix4();for(let d=.1/s;d<end;d+=.42/s){const q=rt.at(d);mm.makeBasis(side(q),q.up,q.t).setPosition(q.p.add(shift).addScaledVector(q.up,h*.55));K.put(new T.BoxGeometry(g*2.15,.05/s,.13/s),C.wood,mm)}
    const track=K.mesh();root.add(track);const cart=cartMesh();cart.scale.setScalar(1/s*1.05);root.add(cart);
    const net=kit();net.add(new T.TorusGeometry(1.7,.09,6,24),C.blue,0,0,0,Math.PI/2);net.add(new T.CylinderGeometry(1.7,1.7,.03,24),'#dcecff',0,-.02,0);const N=net.mesh();N.visible=false;sc.add(N);
    S={box,sc,root,body,track,cart,rt,shift,end,s,o,floorY:(floor-c.y)*s,N,rise:still?1:0,d:0,view:o.view||'out',az:0,el:Math.asin(1/Math.sqrt(3)),O:new T.OrthographicCamera(-1,1,1,-1,.1,200),P:new T.PerspectiveCamera(72,1,.05,200),fall:null,eye:null,wait:0,over:false};
    cart.updateMatrixWorld();drag(box);last2=0;id=requestAnimationFrame(tick);return true}
  let last2=0;
  function size(cam,w,h){R.setScissorTest(false);R.setSize(w,h,false);R.setViewport(0,0,w,h);if(cam.isPerspectiveCamera){cam.aspect=w/h;cam.fov=w<h?86:70}else{const H=Math.max(8.6,8.6*h/w),W=H*w/h;cam.left=-W;cam.right=W;cam.top=H;cam.bottom=-H}cam.updateProjectionMatrix()}
  function tick(t){id=0;if(!S)return;if(!S.box.isConnected)return stop();const dt=last2?Math.min(.05,(t-last2)/1000):0;last2=t;const{o,rt,cart,s}=S;
    if(S.rise<1){S.rise=Math.min(1,S.rise+dt/1.3);const e=1-(1-S.rise)**3;S.body.scale.y=Math.max(.001,e);S.track.visible=cart.visible=S.rise>=1}
    else if(!S.fall){const q0=rt.at(S.d),slow=still?0:1;S.d+=dt*slow*(3.1-q0.t.y*1.1)/s;
      if(S.d>=S.end){if(o.cut!=null){const q=rt.at(S.end);S.fall={v:q.t.clone().multiplyScalar(3.2),w:0,y:0}}else if(S.wait<1.1)S.wait+=dt,S.d=S.end;else{S.d=0;S.wait=0;if(!S.over){S.over=true;o.done&&o.done()}}}}
    const q=rt.at(S.d);q.p.add(S.shift);let sh=0;
    if(S.fall){const F=S.fall;F.v.y-=9*dt;const w=S.root.position;S.off=(S.off||V()).addScaledVector(F.v,dt);F.w+=dt;const y=q.p.y*s+w.y+S.off.y;if(y<S.floorY+.7&&F.v.y<0){S.off.y+=S.floorY+.7-y;F.v.multiplyScalar(0).setY(F.n?0:3.2);F.n=(F.n||0)+1;if(!S.N.visible){S.N.visible=true;S.N.position.set(q.p.x*s+w.x+S.off.x,S.floorY+.3,q.p.z*s+w.z+S.off.z)}if(F.n>2&&!S.over){S.over=true;o.done&&o.done()}}q.p.addScaledVector(S.off,1/s);if(!F.n){const ax=q.up.clone().cross(q.t);q.t.applyAxisAngle(ax,Math.min(1.2,F.w*1.1));q.up.applyAxisAngle(ax,Math.min(1.2,F.w*1.1))}else{q.up.set(0,1,0);q.t.y=0;if(q.t.length()<.1)q.t.set(1,0,0);q.t.normalize()}sh=F.n?0:.05}
    pose(cart,q,.13/s);const b=S.box,w=b.clientWidth,h=b.clientHeight;if(!w){id=requestAnimationFrame(tick);return}let cam;
    if(S.view==='in'&&S.rise>=1){cam=S.P;const W=S.root.position,p=q.p.clone().multiplyScalar(s).add(W),back=2.6/s,b0=rt.at(Math.max(0,S.d-back)),
      // the camera follows along the track itself, so it never ends up inside the solid at an inner corner
      eye=S.fall?p.clone().addScaledVector(q.up,2.1).addScaledVector(q.t,-2.4):b0.p.add(S.shift).multiplyScalar(s).add(W).addScaledVector(b0.up,2.3).addScaledVector(b0.t,-Math.max(0,back-S.d)*s),look=p.clone().addScaledVector(q.t,1.7).addScaledVector(q.up,.75),k=S.eye?1-Math.exp(-dt*7):1;if(sh)eye.x+=Math.sin(t/30)*sh;
      if(!S.eye)S.eye={e:eye.clone(),l:look.clone(),u:q.up.clone()};S.eye.e.lerp(eye,k);S.eye.l.lerp(look,k);S.eye.u.lerp(q.up,k).normalize();cam.position.copy(S.eye.e);cam.up.copy(S.eye.u);cam.lookAt(S.eye.l)}
    else{cam=S.O;S.eye=null;const a=-Math.PI/4+S.az,e=S.el;cam.position.set(Math.sin(a)*Math.cos(e)*60,Math.sin(e)*60,Math.cos(a)*Math.cos(e)*60);cam.lookAt(0,-.9,0);if(!S.held&&!still&&S.rise>=1){S.tt=(S.tt||0)+dt;S.az=Math.sin(S.tt*.35)*.55}}
    R.setClearColor('#8bdcec',1);size(cam,w,h);R.render(S.sc,cam);id=requestAnimationFrame(tick)}
  const D={};function drag(box){if(box.dataset.drag)return;box.dataset.drag=1;let on=null;
    cv.addEventListener('pointerdown',e=>{if(!S)return;on=[e.clientX,e.clientY,S.az,S.el];try{cv.setPointerCapture(e.pointerId)}catch(_){}});cv.addEventListener('pointermove',e=>{if(!S||!on)return;S.held=true;S.az=on[2]-(e.clientX-on[0])*.01;S.el=Math.max(.08,Math.min(1.45,on[3]+(e.clientY-on[1])*.008))});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>on=null)}
  function stop(){cancelAnimationFrame(id);id=0;if(S){S.sc.traverse(m=>{m.geometry&&m.geometry.dispose();m.material&&m.material.dispose()});if(cv.parentNode===S.box)cv.remove();S=null}}
  return{start,stop,view:v=>{if(S){S.view=v;S.eye=null;if(v==='out'){S.held=false}}},again:()=>{if(S){S.d=0;S.wait=0;S.fall=null;S.off=null;S.N.visible=false}},get on(){return S&&{view:S.view,d:S.d,end:S.end}}}})();
return{map,mapOff,ride,ok:()=>!!renderer(),repaint:paint,turn,onlost:null}})();
