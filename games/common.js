/* Común: audio, sangre y dibujo del mono */
const C={};
(()=>{let AC=null,NB=null;
C.audio=()=>{try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}if(AC.state==='suspended')AC.resume();}catch(e){}};
const ok=()=>AC&&AC.state==='running'&&!C.muted;
function env(g,t,pk,a,d){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);}
function nz(type,f,q,pk,a,d,f2){if(!ok())return;const t=AC.currentTime,s=AC.createBufferSource();s.buffer=NB;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+a+d);fl.Q.value=q;const g=AC.createGain();env(g,t,pk,a,d);s.connect(fl);fl.connect(g);g.connect(AC.destination);s.start(t,Math.random()*0.5,a+d+0.05);}
function osc(type,f,f2,pk,a,d){if(!ok())return;const t=AC.currentTime,o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+a+d);const g=AC.createGain();env(g,t,pk,a,d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+a+d+0.05);}
C.splat=(v=1)=>{nz('bandpass',300,4,0.3*v,0.02,0.22,900);};
C.hit=(v=1)=>{osc('sine',140,40,0.5*v,0.004,0.16);nz('lowpass',900,1,0.25*v,0.002,0.08);};
C.saw=()=>{nz('bandpass',2400,6,0.18,0.01,0.25);osc('sawtooth',900,500,0.06,0.01,0.25);};
C.boom=()=>{nz('lowpass',420,0.7,0.9,0.005,0.9);osc('sine',110,28,0.6,0.005,0.6);};
C.pop=()=>{osc('sine',300,45,0.4,0.004,0.26);};
C.swish=()=>{nz('bandpass',4200,2,0.12,0.01,0.12,900);};
C.coin=()=>{osc('square',880,1320,0.08,0.005,0.12);};
C.boing=()=>{osc('sine',180,520,0.25,0.005,0.3);};
C.yell=()=>{osc('sawtooth',260,420,0.07,0.02,0.2);};
C.groan=()=>{osc('sawtooth',140,90,0.08,0.05,0.4);};
C.blip=(f=660)=>{osc('square',f,f*1.5,0.07,0.004,0.08);};
})();
C.rand=(a,b)=>a+Math.random()*(b-a);
C.OUT='#2a1a12';
/* gotas de sangre: lista compartida; floorY(x) devuelve el suelo */
C.blood=[];C.stains=[];
C.spray=(x,y,n,sp,vx0=0,vy0=0)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,v=C.rand(0.2,1)*sp;C.blood.push({x,y,vx:Math.cos(a)*v+vx0,vy:Math.sin(a)*v-sp*0.3+vy0,r:C.rand(1.5,4.5)});}if(C.blood.length>700)C.blood.splice(0,C.blood.length-700);};
C.updBlood=(dt,floorY)=>{for(const d of C.blood){d.vy+=1800*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;const fy=floorY(d.x);if(d.y>fy){d.dead=1;C.stains.push({x:d.x,y:fy,r:d.r*C.rand(1.2,2.6),k:C.rand(0.25,0.45)});}}C.blood=C.blood.filter(d=>!d.dead);if(C.stains.length>500)C.stains.splice(0,C.stains.length-500);};
C.best=(k,v)=>{try{const o=+localStorage.getItem(k)||0;if(v!=null&&v>o){localStorage.setItem(k,v);return v;}return Math.max(o,v||0);}catch(e){return v||0;}};
/* ===== Motor de gore realista compartido =====
   C.gore.burst(x,y,power,{vx,vy,gibs,bone,eye,artery})  C.gore.slash(x,y,dx,dy,power)  C.gore.screen(n)
   C.gore.view='side'|'top'; C.gore.floor=x=>y; C.gore.cam={x,y} (pantalla = mundo + cam)
*/
(()=>{
const G=C.gore={view:'side',floor:null,cam:{x:0,y:0},drops:[],mist:[],gibs:[],pools:[],splats:[],wall:[],lens:[],arts:[],on:true};
G.mode=()=>({m:'#7a0000'});
const base=document.getElementById('cv')||document.querySelector('canvas');
const cv=document.createElement('canvas');cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none';
if(base&&base.parentNode)base.parentNode.insertBefore(cv,base.nextSibling);else document.body.appendChild(cv);
const x=cv.getContext('2d');let W=0,H=0,DPR=1;
function rs(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;}addEventListener('resize',rs);rs();
const R=C.rand;
// color de sangre según edad (fresca -> coagulada)
const FRESH=[138,4,4],DRY=[48,6,6],DARK=[40,0,0];
const col=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const age=t=>Math.min(1,t/14);
function fy(wx){return G.floor?G.floor(wx):H-G.cam.y;}
function drop(wx,wy,vx,vy,r,o={}){G.drops.push({x:wx,y:wy,z:o.z||0,vz:o.vz||0,vx,vy,r,fine:o.fine||0});}
G.burst=(wx,wy,p=1,o={})=>{if(!G.on)return;const n=Math.round(34*p),sp=560*Math.sqrt(p),vx0=o.vx||0,vy0=o.vy||0,top=G.view==='top';
 for(let i=0;i<n;i++){const a=Math.random()*6.283,v=Math.pow(Math.random(),0.6)*sp;drop(wx,wy,Math.cos(a)*v+vx0*R(0.3,1),Math.sin(a)*v*(top?0.75:1)-(top?0:sp*0.3)+vy0*R(0.3,1),R(1.4,4.2)*Math.min(1.7,0.7+p*0.3),{z:top?R(4,20):0,vz:top?R(150,520)*Math.sqrt(p):0});}
 for(let i=0;i<Math.round(40*p);i++){const a=Math.random()*6.283,v=R(100,900)*Math.sqrt(p);drop(wx,wy,Math.cos(a)*v+vx0*0.5,Math.sin(a)*v*(top?0.75:1)-(top?0:200)+vy0*0.5,R(0.6,1.3),{z:top?10:0,vz:top?R(100,400):0,fine:1});}
 for(let i=0;i<Math.ceil(4*p);i++)G.mist.push({x:wx+R(-8,8),y:wy+R(-8,8),r:R(6,16)*Math.sqrt(p),t:0,T:R(0.5,1.1),vx:vx0*0.1+R(-20,20),vy:vy0*0.1+R(-30,10)});
 const ng=o.gibs!=null?o.gibs:Math.round(R(1,3)*p);for(let i=0;i<ng;i++)gib(wx,wy,p,o.bone&&i===0?'bone':o.eye&&i===1?'eye':Math.random()<0.22?'bone':'meat');
 if(top)pool(wx,wy,R(12,20)*Math.sqrt(p),true);
 if(o.artery!==false&&p>=1.4)G.arts.push({x:wx,y:wy,t:0,T:R(1.4,2.6)*Math.min(1.6,p/1.4),a:top?Math.random()*6.283:-Math.PI/2+R(-0.9,0.9),ph:0,p:Math.min(1.5,p)});
 trim();};
G.slash=(wx,wy,dx,dy,p=1)=>{const l=Math.hypot(dx,dy)||1,top=G.view==='top';G.burst(wx,wy,p*0.45,{gibs:0,artery:false});for(let i=0;i<22*p;i++){const v=R(250,850);drop(wx,wy,dx/l*v+R(-90,90),dy/l*v+R(-90,90),R(1.2,3.2),{z:top?10:0,vz:top?R(100,300):0});}};
function gib(wx,wy,p,k){const a=Math.random()*6.283,v=R(150,540)*Math.sqrt(p),top=G.view==='top';const pts=[];const n=k==='meat'?9:6;for(let i=0;i<n;i++)pts.push(R(0.6,1.15));
 G.gibs.push({x:wx,y:wy,z:top?R(6,20):0,vz:top?R(200,520):0,vx:Math.cos(a)*v,vy:Math.sin(a)*v*(top?0.75:1)-(top?0:R(250,560)),a:Math.random()*6,va:R(-12,12),s:k==='eye'?6.5:R(6,13)*Math.min(1.5,0.8+p*0.2),k,pts,fat:Math.random()<0.6,t:0,rest:0,ten:Math.random()<0.7,seed:Math.random()*99});}
function pool(wx,wy,r,top){G.pools.push({x:wx,y:wy,r:0,R:Math.min(r,90),ry:top?0.78:0.26,t:0,seed:Math.random()*99});}
function splat(wx,wy,vx,vy,r,top){const sp=Math.hypot(vx,vy);const a=Math.atan2(top?vy:0.0001,top?vx:(vx>=0?1:-1));const L=Math.min(5,1+sp/260);
 G.splats.push({x:wx,y:wy,r:r*1.2,a,L:top?L:Math.min(3,L),ry:top?1:0.35,t:0,sat:Array.from({length:Math.min(6,Math.floor(sp/150))},()=>({d:R(1.4,3.5),o:R(-0.5,0.5),r:R(0.2,0.5)}))});}
G.screen=(n=6)=>{if(!G.on)return;try{if(+localStorage.getItem('monkeyPullLens'))return;}catch(e){}n=Math.min(n,2);for(let i=0;i<n;i++)G.lens.push({x:Math.random()<0.5?R(14,W*0.18):W-R(14,W*0.18),y:R(H*0.1,H*0.8),r:R(7,15),t:0,T:R(1.6,2.6),seed:Math.random()*99,drips:Array.from({length:Math.floor(R(0,3.5))},()=>({o:R(-0.6,0.6),len:0,max:R(15,50),v:R(15,35),w:R(0.12,0.22)})),spk:Array.from({length:Math.floor(R(4,10))},()=>({a:R(0,6.28),d:R(1.2,2.4),r:R(0.04,0.14)}))});};
function trim(){const cap=(a,n)=>{if(a.length>n)a.splice(0,a.length-n);};cap(G.drops,1400);cap(G.gibs,60);cap(G.pools,240);cap(G.splats,500);cap(G.wall,300);cap(G.lens,5);cap(G.arts,8);}
G.clear=()=>{G.drops=[];G.mist=[];G.gibs=[];G.pools=[];G.splats=[];G.wall=[];G.lens=[];G.arts=[];};
let last=performance.now();
function step(dt){const g=1700,top=G.view==='top';
 for(const s of G.arts){s.t+=dt;s.ph+=dt*7.5;const beat=Math.max(0,Math.sin(s.ph))**3,k=1-s.t/s.T;if(beat>0.25&&Math.random()<0.9){const v=R(280,560)*beat*k*s.p+60;for(let i=0;i<3;i++){const a=s.a+R(-0.12,0.12);drop(s.x,s.y,Math.cos(a)*v,Math.sin(a)*v*(top?0.75:1),R(1.5,3.2),{z:top?8:0,vz:top?v*0.6:0});}}}
 G.arts=G.arts.filter(s=>s.t<s.T);
 for(const d of G.drops){if(top){d.vz-=g*0.9*dt;d.z+=d.vz*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.z<=0){d.dead=1;if(d.fine){if(Math.random()<0.5)G.splats.push({x:d.x,y:d.y,r:d.r,a:0,L:1,ry:1,t:0,sat:[]});}else if(Math.random()<0.6)splat(d.x,d.y,d.vx,d.vy,d.r,true);else pool(d.x,d.y,d.r*R(1.5,2.6),true);}}
  else{d.vy+=g*dt;d.vx*=0.998;d.x+=d.vx*dt;d.y+=d.vy*dt;
   // algunas gotas se estrellan contra la pared del fondo y escurren
   if(!d.fine&&!d.noWall&&Math.random()<dt*0.35&&Math.hypot(d.vx,d.vy)>250){d.dead=1;G.wall.push({x:d.x,y:d.y,r:d.r*R(1,1.8),a:Math.atan2(d.vy,d.vx),L:Math.min(3.5,1+Math.hypot(d.vx,d.vy)/350),t:0,drip:Math.random()<0.45?0:-1,dl:0,dmax:R(15,90)});continue;}
   const f=fy(d.x);if(d.y>=f){d.dead=1;if(d.fine)G.splats.push({x:d.x,y:f,r:d.r*1.2,a:0,L:1,ry:0.35,t:0,sat:[]});else{splat(d.x,f,d.vx,d.vy,d.r,false);if(d.r>2.6)pool(d.x,f,d.r*R(1.8,3.4),false);}}else if(d.y+G.cam.y>H+200)d.dead=1;}}
 G.drops=G.drops.filter(d=>!d.dead);
 for(const s of G.mist){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;}G.mist=G.mist.filter(s=>s.t<s.T);
 for(const w of G.wall){w.t+=dt;if(w.drip>=0&&w.dl<w.dmax){w.dl+=dt*R(8,26)*(1-age(w.t));}}
 for(const b of G.gibs){b.t+=dt;if(b.rest)continue;b.a+=b.va*dt;
  if(top){b.vz-=g*dt;b.z+=b.vz*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.z<=0){b.z=0;if(Math.abs(b.vz)>120){b.vz*=-0.3;b.vx*=0.6;b.vy*=0.6;splat(b.x,b.y,b.vx,b.vy,b.s*0.6,true);}else{b.vz=0;b.vx*=0.86;b.vy*=0.86;b.va*=0.85;if(Math.hypot(b.vx,b.vy)>30&&Math.random()<0.6)G.splats.push({x:b.x,y:b.y,r:b.s*0.45,a:Math.atan2(b.vy,b.vx),L:2.2,ry:0.6,t:0,sat:[]});if(Math.hypot(b.vx,b.vy)<8){b.rest=1;pool(b.x,b.y,b.s*1.7,true);}}}}
  else{b.vy+=g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const f=fy(b.x)-b.s*0.45;if(b.y>f){b.y=f;if(b.vy>140){b.vy*=-0.28;b.vx*=0.6;b.va*=0.6;splat(b.x,f+b.s*0.45,b.vx,b.vy,b.s*0.7,false);if(C.splat&&Math.random()<0.3)C.splat(0.25);}else{b.vy=0;b.vx*=0.86;b.va*=0.8;if(Math.abs(b.vx)>20&&Math.random()<0.7)G.splats.push({x:b.x,y:f+b.s*0.45,r:b.s*0.4,a:b.vx>0?0:Math.PI,L:2.6,ry:0.3,t:0,sat:[]});if(Math.abs(b.vx)<6){b.rest=1;pool(b.x,f+b.s*0.45,b.s*1.9,false);}}}if(b.y+G.cam.y>H+300)b.dead=1;}
  if(!b.rest&&Math.random()<0.5)drop(b.x,b.y,b.vx*0.25,b.vy*0.25,R(0.9,2),{z:b.z||0});}
 G.gibs=G.gibs.filter(b=>!b.dead&&b.t<(top?18:40));
 for(const p of G.pools){p.t+=dt;p.r+=(p.R-p.r)*Math.min(1,dt*1.6);}
 const life=top?16:45;G.pools=G.pools.filter(p=>p.t<life);G.splats=G.splats.filter(s=>(s.t+=dt)<life);G.wall=G.wall.filter(w=>w.t<12);
 for(const l of G.lens){l.t+=dt;for(const d of l.drips)if(d.len<d.max)d.len+=d.v*dt*(1-l.t/l.T);}G.lens=G.lens.filter(l=>l.t<l.T);}
function blob(cx,cy,r,ry,seed,n=14){x.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.283,k=0.84+0.1*Math.sin(seed+i*2.3)+0.06*Math.sin(seed*1.7+i*5.1);x.lineTo(cx+Math.cos(a)*r*k,cy+Math.sin(a)*r*ry*k);}x.closePath();}
function tear(cx,cy,r,a,L,ry){x.save();x.translate(cx,cy);x.scale(1,ry);x.rotate(a);x.beginPath();x.arc(0,0,r,Math.PI/2,Math.PI*1.5,true);x.quadraticCurveTo(-r*L*0.2,-r*0.6,-r*L,0);x.quadraticCurveTo(-r*L*0.2,r*0.6,0,r);x.closePath();x.restore();}
function lifeA(t,life){return Math.min(1,(life-t)/4);}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,W,H);const cx=G.cam.x,cy=G.cam.y,top=G.view==='top',life=top?16:45;
 // pared del fondo (solo vista lateral)
 for(const w of G.wall){const c=mix(FRESH,DRY,age(w.t)),A=lifeA(w.t,12)*0.55;x.globalAlpha=A;x.fillStyle=col(c);tear(w.x+cx,w.y+cy,w.r,w.a+Math.PI,w.L,1);x.fill();
  if(w.drip>=0&&w.dl>1){x.fillRect(w.x+cx-w.r*0.3,w.y+cy,w.r*0.6,w.dl);x.beginPath();x.arc(w.x+cx,w.y+cy+w.dl,w.r*0.45,0,7);x.fill();}}
 x.globalAlpha=1;
 // charcos: borde oscuro, cuerpo con coagulación, menisco y brillo
 for(const p of G.pools){const A=lifeA(p.t,life);if(A<=0)continue;x.globalAlpha=A*0.95;x.fillStyle=col(DARK);blob(p.x+cx,p.y+cy,p.r*1.07,p.ry,p.seed);x.fill();}
 for(const p of G.pools){const A=lifeA(p.t,life);if(A<=0)continue;const c=mix(FRESH,DRY,age(p.t));x.globalAlpha=A;x.fillStyle=col(c);blob(p.x+cx,p.y+cy,p.r,p.ry,p.seed);x.fill();}
 for(const p of G.pools){const A=lifeA(p.t,life)*(1-age(p.t)*0.75);if(A<=0.02||p.r<4)continue;const X=p.x+cx,Y=p.y+cy;
  x.globalAlpha=A*0.55;x.fillStyle='rgba(255,210,210,.55)';x.beginPath();x.ellipse(X-p.r*0.28,Y-p.r*p.ry*0.32,p.r*0.32,p.r*p.ry*0.13,-0.25,0,7);x.fill();
  x.globalAlpha=A*0.8;x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(X-p.r*0.36,Y-p.r*p.ry*0.36,p.r*0.08,p.r*p.ry*0.04,-0.25,0,7);x.fill();}
 // salpicaduras alargadas con gotitas satélite
 for(const s of G.splats){const A=lifeA(s.t,life);const c=mix(FRESH,DRY,age(s.t));x.globalAlpha=A*0.95;x.fillStyle=col(c);const X=s.x+cx,Y=s.y+cy;
  if(s.L<=1.05){x.beginPath();x.ellipse(X,Y,s.r,s.r*s.ry,0,0,7);x.fill();}else{tear(X,Y,s.r,s.a+Math.PI,s.L,s.ry);x.fill();}
  for(const q of s.sat){const a=s.a+q.o;x.beginPath();x.ellipse(X+Math.cos(a)*s.r*s.L*q.d,Y+Math.sin(a)*s.r*s.L*q.d*s.ry,s.r*q.r,s.r*q.r*Math.max(0.35,s.ry),0,0,7);x.fill();}}
 x.globalAlpha=1;
 // neblina de sangre
 for(const s of G.mist){const k=s.t/s.T,X=s.x+cx,Y=s.y+cy,r=s.r*(1+k*2.4);const gr=x.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,col([150,10,10],(1-k)*0.45));gr.addColorStop(1,col([150,10,10],0));x.fillStyle=gr;x.beginPath();x.arc(X,Y,r,0,7);x.fill();}
 // gotas en vuelo (lágrimas)
 for(const d of G.drops){const X=d.x+cx,Y=d.y+cy-(d.z||0);const vy=d.vy-(d.vz||0),sp=Math.hypot(d.vx,vy);x.fillStyle=d.fine?'rgba(150,8,8,.85)':'#8f0606';
  if(d.fine||sp<60){x.beginPath();x.arc(X,Y,d.r,0,7);x.fill();}else{tear(X,Y,d.r,Math.atan2(vy,d.vx),Math.min(4.5,1+sp/220),1);x.fill();if(d.r>2){x.fillStyle='rgba(255,190,190,.5)';x.beginPath();x.arc(X-d.r*0.3,Y-d.r*0.3,d.r*0.3,0,7);x.fill();}}}
 // pedazos
 for(const b of G.gibs){const X=b.x+cx,Y=b.y+cy-(b.z||0),s=b.s,wet=1-age(b.t);x.save();x.translate(X,Y);x.rotate(b.a);
  if(b.ten&&!b.rest){x.strokeStyle='rgba(200,110,110,.8)';x.lineWidth=1.2;x.beginPath();x.moveTo(-s*0.6,0);x.quadraticCurveTo(-s*1.6,Math.sin(b.t*14+b.seed)*s*0.6,-s*2.4,s*0.3);x.stroke();x.beginPath();x.moveTo(-s*0.5,s*0.3);x.quadraticCurveTo(-s*1.3,s*0.9,-s*1.9,s*0.4);x.stroke();}
  if(b.k==='bone'){x.fillStyle='#e8dcc0';x.strokeStyle='#8a7a5a';x.lineWidth=1;x.beginPath();x.moveTo(-s,-s*0.22);x.lineTo(s*0.6,-s*0.26);x.lineTo(s*0.8,-s*0.05);x.lineTo(s*1.05,-s*0.18);x.lineTo(s*0.92,s*0.1);x.lineTo(s*1.1,s*0.2);x.lineTo(s*0.6,s*0.26);x.lineTo(-s,s*0.22);x.closePath();x.fill();x.stroke();
   x.beginPath();x.arc(-s,-s*0.2,s*0.3,0,7);x.arc(-s,s*0.2,s*0.3,0,7);x.fill();x.fillStyle='#9a1010';x.beginPath();x.ellipse(s*0.75,0,s*0.12,s*0.16,0,0,7);x.fill();x.fillStyle=col(FRESH,0.8);x.beginPath();x.ellipse(-s*0.2,s*0.1,s*0.4,s*0.14,0,0,7);x.fill();}
  else if(b.k==='eye'){const gr=x.createRadialGradient(-s*0.3,-s*0.3,1,0,0,s);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#d8c8c0');x.fillStyle=gr;x.beginPath();x.arc(0,0,s,0,7);x.fill();x.strokeStyle='rgba(180,20,20,.6)';x.lineWidth=0.8;for(let i=0;i<5;i++){const a=i*1.3;x.beginPath();x.moveTo(Math.cos(a)*s,Math.sin(a)*s);x.lineTo(Math.cos(a+0.3)*s*0.5,Math.sin(a+0.3)*s*0.5);x.stroke();}
   x.fillStyle='#5a3a1a';x.beginPath();x.arc(s*0.35,0,s*0.45,0,7);x.fill();x.fillStyle='#000';x.beginPath();x.arc(s*0.45,0,s*0.2,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(s*0.3,-s*0.15,s*0.08,0,7);x.fill();
   x.strokeStyle='#8a1010';x.lineWidth=s*0.3;x.beginPath();x.moveTo(-s,0);x.quadraticCurveTo(-s*1.8,s*0.5,-s*2.4,s*0.2);x.stroke();}
  else{const shape=k=>{x.beginPath();b.pts.forEach((q,i)=>{const a=i/b.pts.length*6.283;x.lineTo(Math.cos(a)*s*q*k,Math.sin(a)*s*q*k*0.85);});x.closePath();};
   x.fillStyle='#4a0606';shape(1.08);x.fill();const gr=x.createRadialGradient(-s*0.3,-s*0.3,1,0,0,s*1.1);gr.addColorStop(0,'#c0303a');gr.addColorStop(0.6,'#8a0c12');gr.addColorStop(1,'#4a0408');x.fillStyle=gr;shape(1);x.fill();
   x.save();shape(1);x.clip();x.strokeStyle='rgba(230,120,130,.45)';x.lineWidth=1;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(-s,i*s*0.25);x.quadraticCurveTo(0,i*s*0.25+s*0.15,s,i*s*0.25);x.stroke();}
   if(b.fat){x.fillStyle='#f0dca0';x.beginPath();x.ellipse(s*0.45,s*0.3,s*0.38,s*0.22,0.4,0,7);x.fill();x.fillStyle='#e8c878';x.beginPath();x.ellipse(s*0.55,s*0.35,s*0.18,s*0.1,0.4,0,7);x.fill();}x.restore();
   x.globalAlpha=0.35+wet*0.5;x.fillStyle='#fff';x.beginPath();x.ellipse(-s*0.35,-s*0.35,s*0.22,s*0.08,-0.6,0,7);x.fill();x.globalAlpha=1;}
  x.restore();}
 // sangre en la cámara
 for(const l of G.lens){const k=l.t/l.T,a=k<0.5?0.5:0.5*(1-(k-0.5)/0.5);const X=l.x,Y=l.y,c=mix(FRESH,DRY,k*0.8);x.globalAlpha=a;
  x.fillStyle=col(c,0.9);blob(X,Y,l.r,1,l.seed,16);x.fill();for(const s of l.spk){x.beginPath();x.arc(X+Math.cos(s.a)*l.r*s.d,Y+Math.sin(s.a)*l.r*s.d,l.r*s.r,0,7);x.fill();}
  for(const d of l.drips){const dx=X+d.o*l.r,w=l.r*d.w;x.fillRect(dx-w/2,Y,w,d.len+l.r*0.5);x.beginPath();x.ellipse(dx,Y+d.len+l.r*0.5,w*0.75,w,0,0,7);x.fill();}
  const gr=x.createRadialGradient(X,Y,l.r*0.2,X,Y,l.r);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(30,0,0,.55)');x.fillStyle=gr;blob(X,Y,l.r,1,l.seed,16);x.fill();
  x.fillStyle='rgba(255,220,220,.45)';x.beginPath();x.ellipse(X-l.r*0.35,Y-l.r*0.4,l.r*0.22,l.r*0.08,-0.5,0,7);x.fill();}
 x.globalAlpha=1;}
function loop(n){requestAnimationFrame(loop);const dt=Math.min(0.033,(n-last)/1000);last=n;step(dt);draw();}requestAnimationFrame(loop);
})();
