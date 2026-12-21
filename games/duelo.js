// Duelo 3D: motor 3D propio en canvas 2D (sin WebGL)
(function(){
const PI=Math.PI,R=(a,b)=>a+Math.random()*(b-a);
const mul=(a,b)=>{const r=new Array(12);for(let i=0;i<3;i++){for(let j=0;j<3;j++)r[i*4+j]=a[i*4]*b[j]+a[i*4+1]*b[4+j]+a[i*4+2]*b[8+j];r[i*4+3]=a[i*4]*b[3]+a[i*4+1]*b[7]+a[i*4+2]*b[11]+a[i*4+3];}return r;};
const ch=(...m)=>m.reduce(mul);
const T=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z];
const RX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,-s,0,0,s,c,0];};
const RY=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,s,0,0,1,0,0,-s,0,c,0];};
const RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,-s,0,0,s,c,0,0,0,0,1,0];};
const ap=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2]+m[3],m[4]*v[0]+m[5]*v[1]+m[6]*v[2]+m[7],m[8]*v[0]+m[9]*v[1]+m[10]*v[2]+m[11]];
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255];};
function lathe(prof,col,seg=20,M){const f=[],c=hex(col);for(let i=0;i<seg;i++){const a0=i/seg*2*PI,a1=(i+1)/seg*2*PI;for(let j=0;j<prof.length-1;j++){const[r0,y0]=prof[j],[r1,y1]=prof[j+1];if(r0===0&&r1===0)continue;
 let v=[[r0*Math.cos(a0),y0,r0*Math.sin(a0)],[r1*Math.cos(a0),y1,r1*Math.sin(a0)],[r1*Math.cos(a1),y1,r1*Math.sin(a1)],[r0*Math.cos(a1),y0,r0*Math.sin(a1)]];
 if(r0===0)v=[v[0],v[1],v[2]];else if(r1===0)v=[v[0],v[1],v[3]];if(M)v=v.map(p=>ap(M,p));f.push({v,c});}}return f;}
function box(x0,x1,y0,y1,z0,z1,col,M){const c=hex(col);const F=[
 [[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],[[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[x0,y0,z0]],
 [[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[x0,y0,z1]],[[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]],
 [[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]];
 return F.map(v=>({v:M?v.map(p=>ap(M,p)):v,c}));}
const sph=(cy,rx,ry,n=10)=>{const p=[];for(let i=0;i<=n;i++){const a=-PI/2+PI*i/n;p.push([Math.abs(Math.cos(a))<1e-6?0:rx*Math.cos(a),cy+ry*Math.sin(a)]);}return p;};
function nrm(v){let x=0,y=0,z=0;for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1]);}const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l];}
// ---------- piezas ----------
const base=[[0,0],[0.74,0],[0.78,0.04],[0.78,0.1],[0.74,0.15],[0.66,0.19],[0.6,0.22],[0.57,0.26],[0.6,0.29],[0.52,0.33]];
function bodyP(r,y,cr){const p=[...base],y0=0.33,r0=0.52,n=7;for(let i=1;i<=n;i++){const t=i/n,k=1-Math.pow(1-t,2.2);p.push([r0+(r-r0)*k,y0+(y-y0)*t]);}
 p.push([cr*0.92,y+0.015],[cr,y+0.04],[cr,y+0.075],[cr*0.92,y+0.1],[cr*0.5,y+0.11],[0,y+0.11]);return p;}
const FT={
 P:{n:'Peón',hp:70,spd:4.4,sp:'Embestida',scd:3.5,sp2:'Molotov',scd2:7},
 N:{n:'Caballo',hp:95,spd:4.8,sp:'Salto en L',scd:4,sp2:'Estampida en llamas',scd2:8},
 B:{n:'Alfil',hp:80,spd:4.1,sp:'Rayo sagrado',scd:2.6,sp2:'Excomunión',scd2:7},
 R:{n:'Torre',hp:150,spd:2.9,sp:'Cañonazo',scd:3,sp2:'Lluvia de flechas',scd2:8},
 Q:{n:'Dama',hp:120,spd:5.0,sp:'Danza de espadas',scd:4.5,sp2:'Teletransporte',scd2:6},
 K:{n:'Rey',hp:130,spd:3.7,sp:'Grito real',scd:5,sp2:'Ira del rey',scd2:10}};
const WP={
 P:[{id:'horca',n:'Horca',kind:'thrust',dmg:9,rng:1.9,cd:.45},{id:'hoz',n:'Hoz',kind:'swing',dmg:7,rng:1.7,cd:.3,fx:{bleed:1}},{id:'antorcha',n:'Antorcha',kind:'swing',dmg:6,rng:1.7,cd:.4,fx:{fire:1}}],
 N:[{id:'lanza',n:'Lanza',kind:'thrust',dmg:11,rng:2.3,cd:.6},{id:'mangual',n:'Mangual',kind:'swing',dmg:13,rng:2.0,cd:.75,fx:{stun:.3}},{id:'ballesta',n:'Ballesta',kind:'shoot',dmg:8,rng:9,cd:.6}],
 B:[{id:'baculo',n:'Báculo sagrado',kind:'swing',dmg:8,rng:1.9,cd:.5},{id:'incensario',n:'Incensario tóxico',kind:'swing',dmg:5,rng:2.1,cd:.45,fx:{poison:1}},{id:'daga',n:'Daga ritual',kind:'thrust',dmg:6,rng:1.6,cd:.22,fx:{life:.5}}],
 R:[{id:'martillo',n:'Martillo de guerra',kind:'swing',dmg:15,rng:2.0,cd:.95},{id:'ariete',n:'Ariete',kind:'thrust',dmg:18,rng:2.2,cd:1.15,fx:{kb:16}},{id:'caldero',n:'Aceite hirviendo',kind:'swing',dmg:8,rng:1.9,cd:.7,fx:{fire:1,zone:1}}],
 Q:[{id:'espadas',n:'Espadas gemelas',kind:'swing',dmg:10,rng:1.9,cd:.35},{id:'latigo',n:'Látigo de espinas',kind:'thrust',dmg:8,rng:2.9,cd:.5,fx:{pull:1,bleed:1}},{id:'estoque',n:'Estoque',kind:'thrust',dmg:9,rng:2.0,cd:.25,fx:{bleed:1}}],
 K:[{id:'hacha',n:'Hacha del verdugo',kind:'swing',dmg:16,rng:2.0,cd:.85},{id:'espadon',n:'Espadón',kind:'swing',dmg:21,rng:2.4,cd:1.15},{id:'cetro',n:'Cetro vampírico',kind:'swing',dmg:10,rng:1.9,cd:.5,fx:{life:.6}}]};
const cache={};
function piece(t,white){const k=t+white;if(cache[k])return cache[k];const c=white?'#efe4cc':'#2e262c',ac=white?'#c8b48a':'#5a1a22',eye=white?'#2a1c14':'#ff2020';let body,head,hc,ny,nr;
 if(t==='P'){body=lathe(bodyP(0.3,0.95,0.4),c);head=lathe(sph(1.38,0.34,0.34),c);hc=1.38;ny=1.05;nr=0.3;}
 else if(t==='R'){body=lathe([...base,[0.5,0.35],[0.48,1.45],[0.58,1.5],[0.58,1.6],[0,1.6]],c);head=lathe([[0,1.6],[0.6,1.6],[0.62,1.95],[0,1.95]],c);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;head.push(...box(-0.13,0.13,1.95,2.17,-0.13,0.13,c,ch(RY(a),T(0,0,0.48))));}hc=1.85;ny=1.6;nr=0.55;}
 else if(t==='B'){body=lathe(bodyP(0.22,1.1,0.34),c);head=lathe(sph(1.55,0.3,0.38),c).concat(lathe(sph(2.02,0.09,0.09,4),ac));hc=1.55;ny=1.2;nr=0.24;}
 else if(t==='N'){body=lathe(bodyP(0.26,1.0,0.38),c);head=[...box(-0.2,0.2,1.08,1.78,-0.3,0.15,c),...box(-0.17,0.17,1.4,1.72,0.1,0.68,c),...box(-0.17,-0.07,1.75,1.96,-0.2,-0.08,c),...box(0.07,0.17,1.75,1.96,-0.2,-0.08,c),...box(-0.06,0.06,1.1,1.82,-0.42,-0.3,ac),...box(-0.22,-0.19,1.55,1.63,0.0,0.09,eye),...box(0.19,0.22,1.55,1.63,0.0,0.09,eye)];hc=1.45;ny=1.1;nr=0.28;}
 else if(t==='Q'){body=lathe(bodyP(0.24,1.25,0.36),c);head=lathe([[0,1.35],[0.26,1.35],[0.4,1.72],[0,1.72]],c);for(let i=0;i<5;i++)head.push(...box(-0.05,0.05,1.7,1.95,-0.05,0.05,ac,ch(RY(i*2*PI/5),T(0,0,0.34))));head.push(...lathe(sph(1.82,0.12,0.12,4),ac));hc=1.55;ny=1.35;nr=0.26;}
 else{body=lathe(bodyP(0.26,1.3,0.38),c);head=lathe([[0,1.4],[0.3,1.4],[0.38,1.62],[0.22,1.78],[0,1.8]],c).concat(box(-0.05,0.05,1.78,2.22,-0.05,0.05,ac),box(-0.17,0.17,2.0,2.09,-0.05,0.05,ac));hc=1.6;ny=1.4;nr=0.28;}
 const stump=lathe([[0,ny-0.02],[nr,ny-0.02],[nr*0.98,ny],[0,ny+0.005]],'#9a0a0a');
 return cache[k]={body,head,hc,ny,stump};}
const WD='#7a4a24',ME='#c4c8d0',GO='#d8b040';
const DK='#3a3a40';
const sword=[...box(-0.06,0.06,0.15,1.5,-0.02,0.02,ME),...box(-0.2,0.2,0.1,0.18,-0.04,0.04,GO),...box(-0.03,0.03,-0.25,0.1,-0.03,0.03,'#3a2020')];
const shieldM=box(-0.05,0.05,0.6,1.45,-0.36,0.36,'#8a1a1a').concat(box(-0.07,-0.05,0.9,1.15,-0.12,0.12,GO));
const WM={
 horca:()=>({m:[...box(-0.04,0.04,-0.04,0.04,-0.6,1.4,WD),...box(-0.19,0.19,-0.03,0.03,1.35,1.43,ME),...[-0.16,0,0.16].flatMap(c=>box(c-0.03,c+0.03,-0.03,0.03,1.4,1.9,ME))]}),
 hoz:()=>({m:[...box(-0.04,0.04,-0.5,0.62,-0.04,0.04,WD),...box(-0.03,0.03,0.55,0.66,-0.05,0.5,ME),...box(-0.03,0.03,0.38,0.6,0.42,0.54,ME),...box(-0.03,0.03,0.3,0.42,0.3,0.44,ME)]}),
 antorcha:()=>({m:[...box(-0.05,0.05,-0.4,0.8,-0.05,0.05,WD),...box(-0.09,0.09,0.8,1.02,-0.09,0.09,'#2a1a10')],glow:[0,1.18,0],gc:'255,140,40',gr:0.55}),
 lanza:()=>({m:lathe([[0,-0.6],[0.06,-0.6],[0.06,0.1],[0.26,0.16],[0.11,0.3],[0.02,2.4],[0,2.42]],ME,8,RX(PI/2)),hand:[0.75,1.15,-0.2]}),
 mangual:()=>({m:[...box(-0.05,0.05,-0.4,0.6,-0.05,0.05,WD),...box(-0.02,0.02,0.6,0.88,-0.02,0.02,DK),...lathe(sph(1.06,0.2,0.2,5),DK,8),...[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]].flatMap(([x,y,z])=>box(x*0.2-0.04,x*0.2+0.04,1.06+y*0.2-0.04,1.06+y*0.2+0.04,z*0.2-0.04,z*0.2+0.04,ME))]}),
 ballesta:()=>({m:[...box(-0.05,0.05,-0.06,0.06,-0.4,0.6,WD),...box(-0.48,0.48,-0.03,0.03,0.42,0.52,WD),...box(-0.02,0.02,0.06,0.1,-0.1,0.75,ME)],hand:[0.6,1.1,0]}),
 baculo:()=>({m:[...box(-0.04,0.04,-0.7,1.2,-0.04,0.04,WD),...lathe(sph(1.37,0.18,0.18,5),GO,8)],glow:[0,1.37,0],gc:'255,220,120',gr:0.45}),
 incensario:()=>({m:[...box(-0.04,0.04,-0.3,0.5,-0.04,0.04,GO),...box(-0.015,0.015,0.5,1.0,-0.015,0.015,GO),...lathe([[0,0.98],[0.16,1.05],[0.18,1.2],[0.1,1.3],[0,1.32]],GO,8)],glow:[0,1.2,0],gc:'90,255,90',gr:0.4}),
 daga:()=>({m:[...box(-0.03,0.03,-0.03,0.03,0,0.65,ME),...box(-0.14,0.14,-0.04,0.04,-0.04,0.03,GO),...box(-0.03,0.03,-0.03,0.03,-0.3,-0.04,'#3a2020')]}),
 martillo:()=>({m:[...box(-0.05,0.05,-0.6,1.0,-0.05,0.05,WD),...box(-0.38,0.38,0.95,1.38,-0.22,0.22,'#8a8a92')],hand:[0.85,1.0,0]}),
 ariete:()=>({m:lathe([[0,-0.7],[0.2,-0.7],[0.2,1.4],[0.27,1.45],[0.27,1.75],[0,1.75]],WD,8,RX(PI/2)).concat(lathe([[0,1.7],[0.27,1.7],[0.27,1.78],[0,1.8]],DK,8,RX(PI/2))),hand:[0.7,1.0,-0.3]}),
 caldero:()=>({m:[...box(-0.04,0.04,-0.4,0.62,-0.04,0.04,WD),...lathe([[0,0.6],[0.25,0.62],[0.32,0.85],[0.29,0.97],[0,0.93]],DK,8)],glow:[0,0.98,0],gc:'255,120,20',gr:0.4,hand:[0.85,1.0,0]}),
 espadas:()=>({m:sword,off:sword,offHand:[-0.7,1.0,0],swingOff:1}),
 latigo:()=>({m:[...box(-0.04,0.04,-0.04,0.04,-0.2,0.25,'#3a2020'),...[0,1,2,3,4,5,6].flatMap(i=>box(-0.025,0.025,-0.025,0.025,0.25+i*0.36,0.6+i*0.36,i%2?'#5a1a1a':'#3a1010'))],hand:[0.7,1.0,0]}),
 estoque:()=>({m:[...box(-0.015,0.015,-0.03,0.03,0.1,1.7,ME),...lathe([[0,-0.02],[0.12,0.05],[0.06,0.12],[0,0.12]],GO,8,RX(PI/2)),...box(-0.03,0.03,-0.03,0.03,-0.3,0,'#3a2020')]}),
 hacha:()=>({m:[...box(-0.04,0.04,-0.6,1.2,-0.04,0.04,WD),...box(-0.03,0.03,0.72,1.28,0.04,0.6,ME)],off:shieldM,offHand:[-0.7,0,0.1]}),
 espadon:()=>({m:[...box(-0.1,0.1,0.25,2.1,-0.025,0.025,ME),...box(-0.3,0.3,0.15,0.25,-0.05,0.05,GO),...box(-0.04,0.04,-0.4,0.15,-0.04,0.04,'#3a2020')],hand:[0.75,0.9,0]}),
 cetro:()=>({m:[...box(-0.04,0.04,-0.4,0.9,-0.04,0.04,GO),...lathe(sph(1.06,0.15,0.15,5),'#c01030',8)],glow:[0,1.06,0],gc:'255,40,60',gr:0.35,off:shieldM,offHand:[-0.7,0,0.1]})};
const wcache={};
function weapon(t,i){const w=WP[t][i],k=w.id;if(!wcache[k])wcache[k]=Object.assign({hand:[0.75,1.0,0]},WM[k]());return Object.assign({},w,wcache[k]);}
// ---------- estado ----------
let cv,ctx,W,H,E,F,Rt,Up,FL,L=[-0.35,0.85,-0.4];{const l=Math.hypot(...L);L=L.map(x=>x/l);}
let A,Bf,zones=[],parts=[],decals=[],projs=[],rings=[],pops=[],phase,pt,slow,endT,winner,opts,keys={},joy={},clusters=[],qa={},time=0,shake=0;
function proj(p){const x=p[0]-E[0],y=p[1]-E[1],z=p[2]-E[2];const cz=x*F[0]+y*F[1]+z*F[2];if(cz<0.2)return null;return[W/2+(x*Rt[0]+y*Rt[1]+z*Rt[2])*FL/cz,H*0.46-(x*Up[0]+y*Up[1]+z*Up[2])*FL/cz,cz];}
function cam(eye,tgt){E=eye;const f=[tgt[0]-eye[0],tgt[1]-eye[1],tgt[2]-eye[2]],l=Math.hypot(...f);F=f.map(v=>v/l);const r=[F[2],0,-F[0]],rl=Math.hypot(...r);Rt=r.map(v=>v/rl);Up=[F[1]*Rt[2]-F[2]*Rt[1],F[2]*Rt[0]-F[0]*Rt[2],F[0]*Rt[1]-F[1]*Rt[0]];FL=Math.min(W,H*1.3)*1.05;}
function addMesh(out,mesh,M,tint){for(const f of mesh){const w=f.v.map(p=>ap(M,p));const n=nrm(w);let cx=0,cy=0,cz=0;for(const p of w){cx+=p[0];cy+=p[1];cz+=p[2];}const k=w.length;cx/=k;cy/=k;cz/=k;
 const vx=E[0]-cx,vy=E[1]-cy,vz=E[2]-cz;if(n[0]*vx+n[1]*vy+n[2]*vz<=0)continue;const pts=[];let bad=0;for(const p of w){const s=proj(p);if(!s){bad=1;break;}pts.push(s);}if(bad)continue;
 const vl=Math.hypot(vx,vy,vz),hx=L[0]+vx/vl,hy=L[1]+vy/vl,hz=L[2]+vz/vl,hl=Math.hypot(hx,hy,hz),sp=Math.pow(Math.max(0,(n[0]*hx+n[1]*hy+n[2]*hz)/hl),28)*(f.c[0]+f.c[1]+f.c[2]<200?140:90);
 const rim=Math.pow(1-Math.max(0,(n[0]*vx+n[1]*vy+n[2]*vz)/vl),3)*40;
 const l=0.32+0.68*Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2]);let r=f.c[0]*l*1.08+sp+rim*1.2,g=f.c[1]*l*0.96+sp+rim*0.5,b=f.c[2]*l*0.86+sp+rim*0.4;if(tint){r+=(tint[0]-r)*tint[3];g+=(tint[1]-g)*tint[3];b+=(tint[2]-b)*tint[3];}
 out.push({d:(cx-E[0])*F[0]+(cy-E[1])*F[1]+(cz-E[2])*F[2],pts,fill:`rgb(${Math.min(255,r)|0},${Math.min(255,g)|0},${Math.min(255,b)|0})`});}}
function fighter(p,ctrl,x,z){const t=p.toUpperCase(),white=p===t;return{p,t,white,ctrl,x,z,y:0,vx:0,vz:0,vy:0,face:0,hp:FT[t].hp,max:FT[t].hp,cd:0,scd:1.2,scd2:3,wi:0,swapT:0,burn:0,bleed:0,poison:0,curse:0,silence:0,berserk:0,dotT:0.5,stun:0,shield:0,flash:0,atkT:0,dash:0,spin:0,spinA:0,spinT:0,air:false,dead:false,tilt:0,head:null,gush:0,ai:{t:0,mx:0,mz:0,str:1},mesh:piece(t,white),wp:weapon(t,0)};}
const other=f=>f===A?Bf:A;
function setW(f,i){f.wi=(i+3)%3;f.wp=weapon(f.t,f.wi);f.atkT=0;}
const D=window.Duelo={on:false,FT,WP};
D.init=c=>{cv=c;ctx=c.getContext('2d');
 addEventListener('keydown',e=>{if(!D.on)return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab'].includes(e.code))e.preventDefault();if(!keys[e.code])qa[e.code]=1;keys[e.code]=1;});
 addEventListener('keyup',e=>{keys[e.code]=0;});
 cv.addEventListener('pointerdown',e=>{if(!D.on)return;for(const c of clusters){const j=c.joy;if(Math.hypot(e.clientX-j.x,e.clientY-j.y)<j.r*1.5){joy[c.ctrl]={id:e.pointerId,x:0,y:0,cx:j.x,cy:j.y,r:j.r};mvJ(e);return;}
   for(const k of['A','S','D','W'])if(Math.hypot(e.clientX-c[k].x,e.clientY-c[k].y)<c[k].r*1.15){qa[k+'_'+c.ctrl]=1;c[k].p=0.15;return;}}});
 const mvJ=e=>{for(const k in joy){const j=joy[k];if(j&&j.id===e.pointerId){let dx=(e.clientX-j.cx)/j.r,dy=(e.clientY-j.cy)/j.r;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}j.x=dx;j.y=dy;}}};
 addEventListener('pointermove',mvJ);const upJ=e=>{for(const k in joy)if(joy[k]&&joy[k].id===e.pointerId)joy[k]=null;};addEventListener('pointerup',upJ);addEventListener('pointercancel',upJ);};
D.start=o=>{opts=o;const aw=o.att===o.att.toUpperCase();const yw=o.you!=='b';const ctrlOf=white=>o.mode===0?(white?'p1':'p2'):(white===yw?'h':'ai');
 const a=fighter(o.att,ctrlOf(aw),aw?-2.6:2.6,aw?-1.6:1.6),d=fighter(o.def,ctrlOf(!aw),aw?2.6:-2.6,aw?1.6:-1.6);if(o.buff)for(const f of[a,d])if(f.ctrl==='ai'){f.hp=f.max=Math.round(f.max*(o.buff.hp||1));f.dm=o.buff.dmg||1;f.sm=o.buff.spd||1;f.ls=o.buff.life||0;}
 A=a;Bf=d;for(const f of[a,d])if(f.ctrl==='ai')setW(f,Math.random()*3|0);
 zones=[];parts=[];decals=[];projs=[];rings=[];pops=[];phase='intro';pt=0;slow=0;endT=0;winner=null;keys={};qa={};joy={};D.on=true;C.yell();};
const lvl=()=>opts.lvl||opts.mode||2;
// ---------- entrada ----------
const KM={h:{u:['KeyW','ArrowUp'],d:['KeyS','ArrowDown'],l:['KeyA','ArrowLeft'],r:['KeyD','ArrowRight'],a:['Space','KeyJ','KeyF'],s:['KeyK','ShiftLeft','ShiftRight','KeyG'],x:['KeyL','KeyE','KeyH'],w:['KeyQ','KeyI','Tab']},
 p1:{u:['KeyW'],d:['KeyS'],l:['KeyA'],r:['KeyD'],a:['KeyF'],s:['KeyG'],x:['KeyH','KeyE'],w:['KeyQ']},p2:{u:['ArrowUp'],d:['ArrowDown'],l:['ArrowLeft'],r:['ArrowRight'],a:['KeyK','Period','Numpad1'],s:['KeyL','Slash','Numpad2'],x:['KeyO','Numpad3'],w:['KeyI','Numpad0']}};
function input(f,e,dt){if(f.ctrl==='ai')return aiIn(f,e,dt);const m=KM[f.ctrl],any=a=>a.some(k=>keys[k]),edge=a=>a.some(k=>qa[k]);
 let dx=(any(m.r)?1:0)-(any(m.l)?1:0),dz=(any(m.u)?1:0)-(any(m.d)?1:0);const j=joy[f.ctrl];if(j){dx+=j.x;dz-=j.y;}const l=Math.hypot(dx,dz);if(l>1){dx/=l;dz/=l;}
 return{dx,dz,atk:edge(m.a)||qa['A_'+f.ctrl],sp:edge(m.s)||qa['S_'+f.ctrl],sp2:edge(m.x)||qa['D_'+f.ctrl],sw:edge(m.w)||qa['W_'+f.ctrl]};}
function aiIn(f,e,dt){const I=f.ai,w=f.wp;I.t-=dt;const dx=e.x-f.x,dz=e.z-f.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
 const react=[0,0.5,0.28,0.13,0.08][lvl()],acc=[0,0.55,0.8,0.95,0.99][lvl()];let atk=false,sp=false,sp2=false,sw=false;
 if(I.t<=0){I.t=react*R(0.7,1.3);if(Math.random()<0.25)I.str=-I.str;
  const ranged=w.kind==='shoot'||((f.t==='B'||f.t==='R')&&f.scd<=0);let want=ranged?4.2:w.rng*0.75;if(e.dead)want=99;
  let mx=0,mz=0;if(d>want+0.3){mx=ux;mz=uz;}else if(d<want-0.6){mx=-ux;mz=-uz;}
  const danger=projs.some(p=>p.o!==f&&Math.hypot(p.x-f.x,p.z-f.z)<4)||zones.some(z=>z.o!==f&&Math.hypot(z.x-f.x,z.z-f.z)<z.r+0.4);const sf=danger?1.1:0.5;mx+=-uz*I.str*sf;mz+=ux*I.str*sf;I.mx=mx;I.mz=mz;
  atk=d<w.rng+0.25&&Math.random()<acc;
  const good={P:d>2&&d<5.5,N:d>1.5&&d<6.5,B:d>2.5,R:d>2.5,Q:d<2.4,K:d<3.8}[f.t];sp=f.scd<=0&&good&&Math.random()<acc*0.8;
  const good2={P:d>2.5,N:d>2.5,B:d>2,R:true,Q:d>3||f.hp<f.max*0.4,K:d<4}[f.t];sp2=!sp&&f.scd2<=0&&good2&&Math.random()<acc*0.6;
  sw=Math.random()<0.03;}
 return{dx:I.mx,dz:I.mz,atk,sp,sp2,sw};}
// ---------- combate ----------
function spray(x,y,z,n,pw,dx=0,dz=0){for(let i=0;i<n&&parts.length<900;i++)parts.push({x,y,z,vx:R(-2.5,2.5)*pw+dx*R(1,4),vy:R(1,6)*pw,vz:R(-2.5,2.5)*pw+dz*R(1,4),r:R(0.03,0.09)});}
function hurt(t,d,src,kb,fx){if(t.dead||phase!=='fight')return 0;d*=src.dm||1;if(t.shield>0)d*=0.5;if(t.curse>0)d*=1.6;d=Math.round(d);t.hp-=d;t.flash=0.15;t.stun=Math.max(t.stun,0.16);
 const dx=t.x-src.x,dz=t.z-src.z,l=Math.hypot(dx,dz)||1;t.vx+=dx/l*kb;t.vz+=dz/l*kb;spray(t.x,t.y+1.2,t.z,d*2+6,1,dx/l,dz/l);pops.push({x:t.x,y:t.y+2.3,z:t.z,s:'-'+d,t:0.9});C.hit();shake=Math.max(shake,0.12);
 if(fx){if(fx.bleed){t.bleed=3.5;}if(fx.fire)t.burn=3;if(fx.poison){t.poison=4.5;}if(fx.stun&&Math.random()<fx.stun){t.stun=1;pops.push({x:t.x,y:2.8,z:t.z,s:'¡ATURDIDO!',t:1,col:'#ffe060'});}
  if(fx.pull){t.vx-=dx/l*(kb+9);t.vz-=dz/l*(kb+9);}if(fx.zone)zones.push({type:'fire',x:t.x,z:t.z,r:1.1,t:2.5,dps:4,o:src,tick:0});
  if(fx.curse){t.curse=4;t.silence=2.5;pops.push({x:t.x,y:2.9,z:t.z,s:'¡EXCOMULGADO!',t:1.3,col:'#c070ff'});}}
 const life=((fx&&fx.life)||0)+(src.berserk>0?0.3:0)+(src.ls||0);if(life&&!src.dead){src.hp=Math.min(src.max,src.hp+d*life);pops.push({x:src.x,y:2.4,z:src.z,s:'+'+Math.round(d*life),t:0.8,col:'#40e060'});}
 if(t.hp<=0)die(t,src);return d;}
function dot(t,d){if(t.dead||phase!=='fight')return;t.hp-=d;if(Math.random()<0.6)spray(t.x,t.y+1,t.z,3,0.4);pops.push({x:t.x+R(-0.3,0.3),y:t.y+2,z:t.z,s:'-'+Math.round(d),t:0.6,col:t.burn>0?'#ff9a30':t.poison>0?'#70ff70':'#ff4040',sm:1});if(t.hp<=0)die(t,other(t));}
function die(t,k){t.dead=true;t.hp=0;t.burn=t.poison=t.bleed=t.curse=0;const dx=t.x-k.x,dz=t.z-k.z,l=Math.hypot(dx,dz)||1;t.face=Math.atan2(-dx,-dz);t.y=0;t.air=false;
 t.head={x:t.x,y:t.mesh.hc,z:t.z,vx:dx/l*4+R(-1,1),vy:9,vz:dz/l*4+R(-1,1),rx:0,ry:0,vrx:R(-12,12),vry:R(-9,9)};t.gush=2;
 spray(t.x,t.mesh.ny,t.z,140,1.6);C.splat(2);C.boom();slow=1.3;phase='end';endT=0;winner=k;shake=0.5;
 pops.push({x:t.x,y:3,z:t.z,s:'¡DECAPITADO!',t:2,big:1});}
function puff(x,y,z,col,n){for(let i=0;i<n;i++)parts.push({x:x+R(-0.4,0.4),y:y+R(0,1.6),z:z+R(-0.4,0.4),vx:R(-2,2),vy:R(0,3),vz:R(-2,2),r:R(0.05,0.12),col,nd:1,g:0.2,life:R(0.4,0.8)});}
function special(f,e){const s=FT[f.t];const dx=e.x-f.x,dz=e.z-f.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;f.scd=s.scd*(f.berserk>0?0.6:1);pops.push({x:f.x,y:2.6,z:f.z,s:s.sp+'!',t:1,col:'#ffcf6a'});
 if(f.t==='P'){f.dash=0.38;f.dashHit=false;f.dashDmg=14;f.trail=0;f.vx=ux*14;f.vz=uz*14;C.yell();}
 else if(f.t==='N'){f.air=true;f.vy=10;const ft=2*10/22;f.vx=dx/ft;f.vz=dz/ft;C.swish();}
 else if(f.t==='B'){for(const o of[-0.3,0,0.3]){const a=Math.atan2(ux,uz)+o;projs.push({x:f.x,y:1.4,z:f.z,vx:Math.sin(a)*9,vz:Math.cos(a)*9,o:f,dmg:8,kb:3,type:'orb',life:1.5});}f.hp=Math.min(f.max,f.hp+6);C.coin();}
 else if(f.t==='R'){projs.push({x:f.x+ux*0.8,y:1.9,z:f.z+uz*0.8,vx:ux*11,vz:uz*11,o:f,dmg:22,kb:12,type:'ball',life:1.5});f.vx-=ux*5;f.vz-=uz*5;C.boom();shake=0.25;}
 else if(f.t==='Q'){f.spin=1.1;f.spinT=0;C.swish();}
 else{rings.push({x:f.x,z:f.z,r:0.5,t:0});f.shield=2;if(d<4.2&&!e.air){e.stun=1.3;pops.push({x:e.x,y:2.6,z:e.z,s:'¡ATURDIDO!',t:1.1,col:'#ffe060'});}C.yell();shake=0.3;}}
function special2(f,e){const s=FT[f.t];const dx=e.x-f.x,dz=e.z-f.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;f.scd2=s.scd2;pops.push({x:f.x,y:2.9,z:f.z,s:s.sp2+'!',t:1.1,col:'#ff8ad0'});
 if(f.t==='P'){const ft=0.8;projs.push({x:f.x,y:1.4,z:f.z,vx:dx/ft,vz:dz/ft,vy:22*ft/2-1.4/ft,o:f,type:'molotov',life:3});C.swish();}
 else if(f.t==='N'){f.dash=0.7;f.dashHit=false;f.dashDmg=12;f.trail=0.01;f.vx=ux*12;f.vz=uz*12;C.yell();}
 else if(f.t==='B'){projs.push({x:f.x,y:1.4,z:f.z,vx:ux*10,vz:uz*10,o:f,dmg:6,kb:2,type:'curse',fx:{curse:1},life:1.6});C.groan&&C.groan();}
 else if(f.t==='R'){zones.push({type:'rain',x:e.x,z:e.z,r:1.9,t:2.4,delay:0.75,waves:5,wt:0,o:f});C.swish();}
 else if(f.t==='Q'){puff(f.x,f.y,f.z,'#a040ff',30);const bx=e.x-Math.sin(e.face)*1.3,bz=e.z-Math.cos(e.face)*1.3;f.x=Math.max(-4.4,Math.min(4.4,bx));f.z=Math.max(-4.4,Math.min(4.4,bz));f.vx=f.vz=0;f.face=Math.atan2(e.x-f.x,e.z-f.z);puff(f.x,f.y,f.z,'#a040ff',30);
  if(!e.air)hurt(e,18,f,6,{bleed:1});pops.push({x:e.x,y:3.2,z:e.z,s:'¡POR LA ESPALDA!',t:1.1,col:'#c070ff'});C.swish();}
 else{f.berserk=5;f.stun=0;pops.push({x:f.x,y:3.2,z:f.z,s:'¡FURIA!',t:1.2,col:'#ff3030'});C.yell();shake=0.35;rings.push({x:f.x,z:f.z,r:0.5,t:0,blood:1});}}
function meleeHit(f,e){const w=f.wp;if(w.kind==='shoot'){const M=ch(T(f.x,f.y,f.z),RY(f.face)),h=ap(M,[w.hand[0],w.hand[1],w.hand[2]+0.7]);projs.push({x:h[0],y:h[1],z:h[2],vx:Math.sin(f.face)*17,vz:Math.cos(f.face)*17,o:f,dmg:w.dmg*(f.berserk>0?1.5:1),kb:3,type:'bolt',life:0.8});C.swish();return;}
 if(Math.hypot(e.x-f.x,e.z-f.z)<w.rng+0.35&&!e.air)hurt(e,w.dmg*(f.berserk>0?1.5:1),f,(w.fx&&w.fx.kb)||5,w.fx);}
function upd(f,e,dt){const s=FT[f.t];
 if(f.dead){f.tilt+=(1.5-f.tilt)*Math.min(1,dt*5);const h=f.head;h.vy-=22*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.z+=h.vz*dt;h.rx+=h.vrx*dt;h.ry+=h.vry*dt;
  if(h.y<0.35){h.y=0.35;if(h.vy<-3){h.vy*=-0.35;spray(h.x,0.4,h.z,10,0.6);C.pop&&C.pop();}else h.vy=0;h.vx*=0.6;h.vz*=0.6;h.vrx*=0.6;h.vry*=0.6;}
  if(Math.random()<0.5)parts.push({x:h.x,y:h.y,z:h.z,vx:R(-1,1),vy:R(0,2),vz:R(-1,1),r:0.04});
  if(f.gush>0){f.gush-=dt;const M=ch(T(f.x,0,f.z),RY(f.face),RX(-f.tilt));const n=ap(M,[0,f.mesh.ny,0]),u=ap(M,[0,1,0]),o=ap(M,[0,0,0]);const ax=u[0]-o[0],ay=u[1]-o[1],az=u[2]-o[2];
   for(let i=0;i<5;i++)parts.push({x:n[0],y:n[1],z:n[2],vx:ax*R(3,7)+R(-1,1),vy:ay*R(3,7)+R(0,2),vz:az*R(3,7)+R(-1,1),r:R(0.03,0.08)});}
  f.vx*=0.9;f.vz*=0.9;f.x+=f.vx*dt;f.z+=f.vz*dt;return;}
 const inp=phase==='fight'?input(f,e,dt):{dx:0,dz:0};
 f.cd-=dt;f.scd-=dt;f.scd2-=dt;f.stun-=dt;f.shield-=dt;f.flash-=dt;f.swapT-=dt;
 for(const k of['burn','bleed','poison','curse','silence','berserk'])f[k]=Math.max(0,f[k]-dt);
 f.dotT-=dt;if(f.dotT<=0){f.dotT=0.5;let d=0;if(f.burn>0)d+=2.5;if(f.bleed>0)d+=1.5;if(f.poison>0)d+=1.5;if(d>0)dot(f,d);if(f.dead)return;}
 if(f.burn>0&&Math.random()<0.5)parts.push({x:f.x+R(-0.3,0.3),y:R(0.5,1.8),z:f.z+R(-0.3,0.3),vx:0,vy:R(1,2.5),vz:0,r:R(0.08,0.14),col:'#ff8a20',nd:1,g:-0.3,life:0.4});
 if(f.poison>0&&Math.random()<0.3)parts.push({x:f.x+R(-0.4,0.4),y:R(0.5,1.8),z:f.z+R(-0.4,0.4),vx:0,vy:R(0.5,1.5),vz:0,r:R(0.05,0.1),col:'#60e060',nd:1,g:-0.2,life:0.6});
 if(f.bleed>0&&Math.random()<0.4)parts.push({x:f.x+R(-0.3,0.3),y:R(0.6,1.4),z:f.z+R(-0.3,0.3),vx:0,vy:0,vz:0,r:0.05});
 if(inp.sw&&f.swapT<=0&&f.atkT<=0){f.swapT=0.4;setW(f,f.wi+1);pops.push({x:f.x,y:2.7,z:f.z,s:f.wp.n,t:0.9,col:'#e9dcc0'});C.blip&&C.blip(500);}
 const sp=s.spd*(f.sm||1)*(f.spin>0?1.35:1)*(f.berserk>0?1.4:1)*(f.poison>0?0.7:1);
 if(f.air){f.vy-=22*dt;f.y+=f.vy*dt;if(f.y<=0){f.y=0;f.air=false;f.vx*=0.1;f.vz*=0.1;rings.push({x:f.x,z:f.z,r:0.3,t:0,dust:1});C.hit();shake=0.3;if(Math.hypot(e.x-f.x,e.z-f.z)<1.9)hurt(e,18,f,10);}}
 else if(f.dash>0){f.dash-=dt;if(f.trail){f.trail-=dt;if(f.trail<=0){f.trail=0.1;zones.push({type:'fire',x:f.x,z:f.z,r:0.8,t:2.6,dps:5,o:f,tick:0});}}if(!f.dashHit&&Math.hypot(e.x-f.x,e.z-f.z)<1.3){f.dashHit=true;hurt(e,f.dashDmg,f,9,f.trail?{fire:1}:null);}if(f.dash<=0){f.vx*=0.2;f.vz*=0.2;f.trail=0;}}
 else{const tx=f.stun>0?0:inp.dx*sp,tz=f.stun>0?0:inp.dz*sp,k=Math.min(1,dt*10);f.vx+=(tx-f.vx)*k;f.vz+=(tz-f.vz)*k;}
 f.x+=f.vx*dt;f.z+=f.vz*dt;f.x=Math.max(-4.4,Math.min(4.4,f.x));f.z=Math.max(-4.4,Math.min(4.4,f.z));
 if(f.dash<=0&&!e.dead){const w=Math.atan2(e.x-f.x,e.z-f.z);let da=w-f.face;while(da>PI)da-=2*PI;while(da<-PI)da+=2*PI;f.face+=da*Math.min(1,dt*12);}
 if(inp.atk&&f.cd<=0&&f.stun<=0&&!f.air&&f.spin<=0&&f.dash<=0){f.cd=f.wp.cd*(f.berserk>0?0.7:1);f.atkT=0.0001;f.hitDone=false;C.swish();}
 if(f.atkT>0){f.atkT+=dt;if(f.atkT>=0.13&&!f.hitDone){f.hitDone=true;meleeHit(f,e);}if(f.atkT>=0.32)f.atkT=0;}
 const can=f.stun<=0&&!f.air&&f.dash<=0&&f.spin<=0;if((inp.sp||inp.sp2)&&f.silence>0&&can&&f.swapT<=0){f.swapT=0.5;pops.push({x:f.x,y:2.7,z:f.z,s:'¡SILENCIADO!',t:0.8,col:'#c070ff'});}
 else{if(inp.sp&&f.scd<=0&&can)special(f,e);else if(inp.sp2&&f.scd2<=0&&can)special2(f,e);}
 if(f.spin>0){f.spin-=dt;f.spinA+=dt*20;f.spinT-=dt;if(f.spinT<=0){f.spinT=0.16;if(Math.hypot(e.x-f.x,e.z-f.z)<2.4&&!e.air)hurt(e,6,f,3);C.swish();}}else f.spinA=0;}
D.step=rdt=>{time+=rdt;shake=Math.max(0,shake-rdt);for(const c of clusters)for(const k of['A','S','D','W'])c[k].p-=rdt;
 const dt=rdt*(slow>0?0.3:1);slow-=rdt;pt+=rdt;
 if(phase==='intro'&&pt>2.2){phase='fight';C.boom();}
 if(phase==='end'){endT+=rdt;if(endT>3){D.on=false;opts.onEnd(winner===A);return;}}
 upd(A,Bf,dt);upd(Bf,A,dt);qa={};
 if(!A.dead&&!Bf.dead&&!A.air&&!Bf.air){const dx=Bf.x-A.x,dz=Bf.z-A.z,d=Math.hypot(dx,dz);if(d<1.3&&d>0){const p=(1.3-d)/2;A.x-=dx/d*p;A.z-=dz/d*p;Bf.x+=dx/d*p;Bf.z+=dz/d*p;}}
 for(const p of projs){p.x+=p.vx*dt;p.z+=p.vz*dt;p.life-=dt;const e=p.o===A?Bf:A;
  if(p.type==='molotov'){p.vy-=22*dt;p.y+=p.vy*dt;if(p.y<=0){p.life=0;zones.push({type:'fire',x:p.x,z:p.z,r:1.6,t:4,dps:6,o:p.o,tick:0});puff(p.x,0,p.z,'#ff9a30',25);C.boom();shake=0.2;}continue;}
  if(!e.dead&&Math.hypot(e.x-p.x,e.z-p.z)<0.85&&e.y<1.5){hurt(e,p.dmg,p.o,p.kb,p.fx);p.life=0;if(p.type==='ball'){C.boom();rings.push({x:p.x,z:p.z,r:0.3,t:0,dust:1});}}if(Math.abs(p.x)>5.5||Math.abs(p.z)>5.5)p.life=0;}
 projs=projs.filter(p=>p.life>0);
 for(const p of parts){p.vy-=18*dt*(p.g===undefined?1:p.g);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.life!==undefined){p.life-=dt;if(p.life<=0)p.dead=1;}if(p.y<=0){p.dead=1;if(!p.nd&&Math.abs(p.x)<5&&Math.abs(p.z)<5&&decals.length<500)decals.push({x:p.x,z:p.z,r:p.r*R(1.5,3.5)});}}
 parts=parts.filter(p=>!p.dead);
 for(const z of zones){z.t-=dt;const e=z.o===A?Bf:A,inside=Math.hypot(e.x-z.x,e.z-z.z)<z.r&&!e.air;
  if(z.type==='fire'){z.tick-=dt;if(z.tick<=0){z.tick=0.4;if(inside){dot(e,z.dps*0.4);e.burn=Math.max(e.burn,1.2);}}if(Math.random()<dt*z.r*14)parts.push({x:z.x+R(-z.r,z.r)*0.8,y:0.1,z:z.z+R(-z.r,z.r)*0.8,vx:0,vy:R(1.5,3),vz:0,r:R(0.08,0.16),col:Math.random()<.5?'#ff8a20':'#ffd040',nd:1,g:-0.2,life:R(0.3,0.6)});}
  else{z.delay-=dt;if(z.delay<=0){z.wt-=dt;if(z.wt<=0&&z.waves>0){z.waves--;z.wt=0.3;for(let i=0;i<6;i++){const a=R(0,6.28),r=R(0,z.r);parts.push({x:z.x+Math.cos(a)*r,y:7,z:z.z+Math.sin(a)*r,vx:0,vy:-18,vz:0,r:0.04,col:'#ddd',nd:1,arrow:1,g:0});}if(inside)hurt(e,6,z.o,1);}if(z.waves<=0)z.t=Math.min(z.t,0.2);}}}
 zones=zones.filter(z=>z.t>0);for(const r of rings){r.t+=dt;r.r+=dt*(r.dust?6:10);}rings=rings.filter(r=>r.t<0.5);for(const p of pops)p.t-=rdt;pops=pops.filter(p=>p.t>0);};
// ---------- dibujo ----------
function swingM(f,offhand){const ph=f.atkT/0.32,s=f.wp;
 if(f.dead)return null;if(f.spin>0)return RZ(offhand?1.45:-1.45);
 if(s.kind==='shoot'){return T(0,0,f.atkT>0?-0.15*Math.sin(ph*PI):0);}
 if(s.kind==='thrust'){let z=0;if(f.atkT>0)z=ph<0.4?-0.4*ph/0.4:-0.4+1.4*Math.min(1,(ph-0.4)/0.25);if(f.dash>0||f.air)z=0.5;return T(0,0,z);}
 let a=0.35;if(f.atkT>0){const pp=offhand?Math.max(0,ph-0.15):ph;a=pp<0.35?0.35-1.4*pp/0.35:-1.05+2.9*Math.min(1,(pp-0.35)/0.25);}return RX(a);}
function drawF(out,f){const m=f.mesh;let tint=null;if(f.flash>0)tint=[255,60,60,0.55];else if(f.dead);else if(f.stun>0)tint=[255,230,80,0.25+0.2*Math.sin(time*30)];else if(f.curse>0)tint=[160,60,255,0.35];else if(f.poison>0)tint=[80,220,80,0.3];else if(f.berserk>0)tint=[255,30,30,0.3+0.1*Math.sin(time*20)];else if(f.shield>0)tint=[255,210,90,0.3];
 const M0=ch(T(f.x,f.y,f.z),RY(f.face+f.spinA)),Mb=f.dead?ch(M0,RX(-f.tilt)):M0;
 addMesh(out,m.body,Mb,tint);
 if(f.dead){addMesh(out,m.stump,Mb);const h=f.head;addMesh(out,m.head,ch(T(h.x,h.y,h.z),RY(h.ry),RX(h.rx),T(0,-m.hc,0)));addMesh(out,f.wp.m,ch(T(f.x,0.06,f.z),RY(f.face+0.8),T(1.1,0,0),RX(PI/2)));}
 else{addMesh(out,m.head,Mb,tint);addMesh(out,f.wp.m,ch(Mb,T(...f.wp.hand),swingM(f)));if(f.wp.off)addMesh(out,f.wp.off,ch(Mb,T(...f.wp.offHand),f.wp.swingOff?swingM(f,1):T(0,0,0)));
  if(f.wp.glow){const g=ap(ch(Mb,T(...f.wp.hand),swingM(f)),f.wp.glow),p=proj(g);if(p)out.push({d:p[2]-0.5,glow:[p[0],p[1],FL/p[2]*f.wp.gr*(0.9+0.15*Math.sin(time*15)),f.wp.gc]});}}}
const SH='0,0,0';
D.draw=(c,w,h)=>{ctx=c;W=w;H=h;const intro=Math.min(1,pt/1.6),e=1-Math.pow(1-intro,3);const sx=Math.sin(time*0.4)*1.2;
 cam([sx*e,7.5+7*(1-e),-11.5-6*(1-e)],[0,0.5,0.6]);
 if(shake){E=E.map(v=>v+R(-1,1)*shake*0.25);}
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a0610');g.addColorStop(0.55,'#4a0e12');g.addColorStop(1,'#0a0406');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.fillStyle='#f4e2c0';c.globalAlpha=0.85;c.beginPath();c.arc(W*0.78,H*0.12,Math.min(W,H)*0.06,0,7);c.fill();c.globalAlpha=1;
 c.fillStyle='#0e0508';c.beginPath();c.moveTo(0,H*0.42);const cs=[0,.42,.08,.42,.08,.3,.11,.3,.11,.25,.14,.3,.17,.3,.17,.4,.3,.4,.3,.33,.34,.27,.38,.33,.38,.4,.6,.4,.6,.28,.63,.28,.63,.22,.66,.28,.69,.28,.69,.38,.85,.38,.85,.31,.9,.31,.9,.4,1,.4];for(let i=0;i<cs.length;i+=2)c.lineTo(W*cs[i],H*cs[i+1]);c.lineTo(W,H);c.lineTo(0,H);c.fill();
 // suelo
 const sl=(a,b,c2,d2,fill)=>{const P=[a,b,c2,d2].map(proj);if(P.some(p=>!p))return;c.fillStyle=fill;c.strokeStyle=fill;c.lineWidth=0.7;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.stroke();};
 sl([-5,0,-5],[5,0,-5],[5,-1.2,-5],[-5,-1.2,-5],'#2a140c');sl([-5,0,5],[-5,0,-5],[-5,-1.2,-5],[-5,-1.2,5],'#1e0e08');sl([5,0,-5],[5,0,5],[5,-1.2,5],[5,-1.2,-5],'#1e0e08');
 for(let j=7;j>=0;j--)for(let i=0;i<8;i++){const x0=-5+i*1.25,z0=-5+j*1.25;sl([x0,0,z0],[x0,0,z0+1.25],[x0+1.25,0,z0+1.25],[x0+1.25,0,z0],(i+j)%2?'#d8c9a8':'#5c2c22');}
 const ell=(x,z,r,fill)=>{const p=proj([x,0,z]),q=proj([x+r,0,z]),s=proj([x,0,z+r]);if(!p||!q||!s)return;c.fillStyle=fill;c.beginPath();c.ellipse(p[0],p[1],Math.abs(q[0]-p[0])+0.5,Math.abs(s[1]-p[1])+0.5,0,0,7);c.fill();};
 for(const d of decals)ell(d.x,d.z,d.r,'rgba(110,0,0,.75)');
 for(const z of zones){if(z.type==='fire'){const p=proj([z.x,0,z.z]),q=proj([z.x+z.r,0,z.z]),s2=proj([z.x,0,z.z+z.r]);if(p&&q&&s2){const rx=Math.abs(q[0]-p[0]),ry=Math.abs(s2[1]-p[1]);c.save();c.translate(p[0],p[1]);c.scale(1,ry/rx);const gg=c.createRadialGradient(0,0,0,0,0,rx);gg.addColorStop(0,`rgba(255,200,60,${Math.min(0.8,z.t)})`);gg.addColorStop(0.6,`rgba(255,90,20,${Math.min(0.6,z.t*0.7)})`);gg.addColorStop(1,'rgba(255,60,0,0)');c.fillStyle=gg;c.beginPath();c.arc(0,0,rx,0,7);c.fill();c.restore();}}
  else{const P=[];for(let i=0;i<=28;i++){const a=i/28*2*PI,q=proj([z.x+Math.cos(a)*z.r,0.03,z.z+Math.sin(a)*z.r]);if(q)P.push(q);}c.setLineDash([8,6]);c.strokeStyle=`rgba(255,40,40,${0.5+0.4*Math.sin(time*20)})`;c.lineWidth=3;c.beginPath();P.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.setLineDash([]);}}
 for(const r of rings){const p=[];for(let i=0;i<=24;i++){const a=i/24*2*PI,q=proj([r.x+Math.cos(a)*r.r,0.05,r.z+Math.sin(a)*r.r]);if(q)p.push(q);}c.strokeStyle=r.dust?`rgba(200,180,150,${1-r.t*2})`:r.blood?`rgba(220,20,20,${1-r.t*2})`:`rgba(255,220,90,${1-r.t*2})`;c.lineWidth=r.dust?6:4;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();}
 for(const f of[A,Bf])ell(f.x,f.z,0.8/(1+f.y*0.3),`rgba(${SH},.35)`);
 const out=[];
 for(const[x,z]of[[-5.6,-5.6],[5.6,-5.6],[-5.6,5.6],[5.6,5.6]]){addMesh(out,box(-0.3,0.3,-1.2,2.4,-0.3,0.3,'#3a3036'),T(x,0,z));const p=proj([x,2.75,z]);if(p)out.push({d:p[2]-0.6,glow:[p[0],p[1],FL/p[2]*(0.55+0.08*Math.sin(time*13+x)),'255,140,40'],flame:1});}
 drawF(out,A);drawF(out,Bf);
 for(const p of parts){const q=proj([p.x,p.y,p.z]);if(!q)continue;if(p.arrow){const q2=proj([p.x,p.y+0.7,p.z]);if(q2)out.push({d:q[2],ln:[q[0],q[1],q2[0],q2[1]]});}else out.push({d:q[2],dot:[q[0],q[1],Math.max(1,p.r*FL/q[2])],col:p.col||'#b00008',a:p.life!==undefined?Math.min(1,p.life*2.5):1});}
 for(const p of projs){const q=proj([p.x,p.y,p.z]);if(!q)continue;const G={orb:'255,230,140',curse:'170,70,255',molotov:'255,140,30'}[p.type];if(G)out.push({d:q[2],glow:[q[0],q[1],FL/q[2]*(p.type==='molotov'?0.3:0.4),G]});else if(p.type==='bolt'){const q2=proj([p.x-p.vx*0.04,p.y,p.z-p.vz*0.04]);if(q2)out.push({d:q[2],ln:[q[0],q[1],q2[0],q2[1]],w:3});}else out.push({d:q[2],dot:[q[0],q[1],FL/q[2]*0.28],col:'#141014'});}
 out.sort((a,b)=>b.d-a.d);
 for(const o of out){if(o.pts){c.fillStyle=o.fill;c.strokeStyle=o.fill;c.lineWidth=0.8;c.beginPath();o.pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.stroke();}
  else if(o.dot){c.globalAlpha=o.a===undefined?1:o.a;c.fillStyle=o.col;c.beginPath();c.arc(o.dot[0],o.dot[1],o.dot[2],0,7);c.fill();c.globalAlpha=1;}
  else if(o.ln){c.strokeStyle='#e8e8e8';c.lineWidth=o.w||2;c.beginPath();c.moveTo(o.ln[0],o.ln[1]);c.lineTo(o.ln[2],o.ln[3]);c.stroke();}
  else{const[x,y,r,rgb]=o.glow;const gg=c.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,`rgba(255,255,220,1)`);gg.addColorStop(0.3,`rgba(${rgb},.9)`);gg.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=gg;c.beginPath();c.arc(x,y,r,0,7);c.fill();}}
 c.textAlign='center';for(const p of pops){const q=proj([p.x,p.y+(p.big?0:(0.9-p.t)*1.2),p.z]);if(!q)continue;c.globalAlpha=Math.min(1,p.t*2);c.font=`${p.big?Math.min(64,W*0.09):p.sm?17:24}px 'Pirata One'`;c.lineWidth=5;c.strokeStyle='#000';const hw=c.measureText(p.s).width/2+8,px=Math.max(hw,Math.min(W-hw,q[0]));c.strokeText(p.s,px,q[1]);c.fillStyle=p.col||'#ff2a2a';c.fillText(p.s,px,q[1]);}c.globalAlpha=1;
 hud(c);};
function hud(c){const bw=Math.min(340,W*0.4);
 for(const[f,left]of[[A.white?A:Bf,1],[A.white?Bf:A,0]]){const x=left?14:W-14-bw,s=FT[f.t];c.textAlign=left?'left':'right';const tx=left?x:x+bw;
  c.font="22px 'Pirata One'";c.fillStyle=f.white?'#f3e6c8':'#c9a0b0';c.fillText(`${f.white?'Hueso':'Obsidiana'} · ${s.n}${f===A?' (ataca)':' (defiende)'}`,tx,26);
  c.fillStyle='#200';c.fillRect(x,34,bw,16);c.fillStyle=f.hp/f.max>0.3?'#c81e1e':'#ff5a2a';const hw=bw*Math.max(0,f.hp)/f.max;c.fillRect(left?x:x+bw-hw,34,hw,16);c.strokeStyle='#c8a060';c.lineWidth=2;c.strokeRect(x,34,bw,16);
  c.font="15px 'IM Fell English'";c.fillStyle='#e9dcc0';const cdT=v=>v<=0?' ✓':' '+Math.ceil(v)+'s';c.fillText(`🗡 ${f.wp.n} (${f.wi+1}/3)`,tx,68);c.fillText(`★ ${s.sp}${cdT(f.scd)} · ◆ ${s.sp2}${cdT(f.scd2)}`,tx,86);
  const ic=(f.burn>0?'🔥':'')+(f.bleed>0?'🩸':'')+(f.poison>0?'☠️':'')+(f.curse>0?'😈':'')+(f.silence>0?'🔇':'')+(f.berserk>0?'💢':'')+(f.stun>0.3?'💫':'');if(ic){c.font='18px system-ui';c.fillText(ic,tx,108);}}
 c.textAlign='center';
 if(phase==='intro'){const k=Math.min(1,pt/0.4);c.globalAlpha=k;c.font=`${Math.min(72,W*0.1)}px 'Pirata One'`;c.lineWidth=7;c.strokeStyle='#000';const t1=`${FT[A.t].n} vs ${FT[Bf.t].n}`;c.strokeText(t1,W/2,H*0.36);c.fillStyle='#f3e6c8';c.fillText(t1,W/2,H*0.36);
  const t2=pt<1.2?'Duelo a muerte':pt<1.7?'¿Listos?':'¡PELEAD!';c.font=`${Math.min(48,W*0.07)}px 'Pirata One'`;c.strokeText(t2,W/2,H*0.36+56);c.fillStyle='#e01818';c.fillText(t2,W/2,H*0.36+56);c.globalAlpha=1;}
 if(phase==='end'&&endT>0.8){const w=winner;c.font=`${Math.min(60,W*0.085)}px 'Pirata One'`;c.lineWidth=7;c.strokeStyle='#000';const t=`¡Gana ${w.white?'el':'el'} ${FT[w.t].n.toLowerCase()} de ${w.white?'hueso':'obsidiana'}!`;c.strokeText(t,W/2,H*0.26);c.fillStyle='#ffcf6a';c.fillText(t,W/2,H*0.26);
  c.font="20px 'IM Fell English'";c.fillStyle='#e9dcc0';c.fillText(w===A?'El atacante se come a su presa.':'El atacante muere. El defensor conserva su casilla.',W/2,H*0.26+34);}
 // controles táctiles / ayuda
 const hasH=[A,Bf].map(f=>f.ctrl).filter(x=>x!=='ai');clusters=[];const r=Math.min(56,W*0.09);
 if(hasH.length===1)clusters.push({ctrl:hasH[0],joy:{x:r*1.6,y:H-r*1.8,r},A:{x:W-r*1.4,y:H-r*1.5,r:r*0.85},S:{x:W-r*3.3,y:H-r*1.0,r:r*0.65},D:{x:W-r*1.4,y:H-r*3.5,r:r*0.65},W:{x:W-r*3.2,y:H-r*2.9,r:r*0.5}});
 else if(hasH.length===2){for(const[ct,sg,x0]of[['p1',1,0],['p2',-1,W]])clusters.push({ctrl:ct,joy:{x:x0+sg*r*1.5,y:H-r*1.7,r},A:{x:x0+sg*r*3.5,y:H-r*2.4,r:r*0.55},S:{x:x0+sg*r*3.5,y:H-r*1.0,r:r*0.5},D:{x:x0+sg*r*4.7,y:H-r*1.7,r:r*0.5},W:{x:x0+sg*r*1.5,y:H-r*3.6,r:r*0.42}});}
 for(const cl of clusters){const old=(D._cl||[]).find(o=>o.ctrl===cl.ctrl);if(old)for(const k of['A','S','D','W'])cl[k].p=old[k].p;
  const j=joy[cl.ctrl];c.globalAlpha=0.5;c.strokeStyle='#e9dcc0';c.lineWidth=3;c.beginPath();c.arc(cl.joy.x,cl.joy.y,cl.joy.r,0,7);c.stroke();c.fillStyle='#e9dcc0';c.beginPath();c.arc(cl.joy.x+(j?j.x*cl.joy.r:0),cl.joy.y+(j?j.y*cl.joy.r:0),cl.joy.r*0.4,0,7);c.fill();
  for(const[b,l,col]of[[cl.A,'⚔','#a01010'],[cl.S,'★','#b08a20'],[cl.D,'◆','#8a2a8a'],[cl.W,'⇄','#3a4a5a']]){c.globalAlpha=b.p>0?0.95:0.6;c.fillStyle=col;c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill();c.strokeStyle='#f3e6c8';c.stroke();c.fillStyle='#fff';c.font=`${b.r}px system-ui`;c.textBaseline='middle';c.fillText(l,b.x,b.y+2);c.textBaseline='alphabetic';}c.globalAlpha=1;}
 D._cl=clusters;
 c.font="15px 'IM Fell English'";c.fillStyle='rgba(233,220,192,.75)';c.fillText(hasH.length===2?'Hueso: WASD · F atacar · G ★ · H ◆ · Q arma   |   Obsidiana: Flechas · K atacar · L ★ · O ◆ · I arma':'Mover: WASD/Flechas · Atacar: Espacio/J · ★ K/Shift · ◆ L/E · Cambiar arma: Q',W/2,H-12);}
D._state=()=>({A,B:Bf,phase});
})();
