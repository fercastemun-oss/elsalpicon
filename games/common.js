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
/* ===== Motor de gore compartido (estilo Monkey Pull) =====
   C.gore.burst(x,y,power,{vx,vy,gibs,bone,eye})  salpicadura con gotas, neblina y pedazos
   C.gore.slash(x,y,dx,dy,power)                    chorro direccional
   C.gore.screen(n)                                  sangre en la "cámara" que escurre
   C.gore.view='side'|'top'; C.gore.floor=x=>y (side, coords de mundo); C.gore.cam={x,y} (mundo->pantalla: pantalla=mundo+cam)
*/
(()=>{
const MODES=[
 {k:'sangre',n:'Sangre',d:'#4a0006',m:'#b3101c',l:'#ff7070',g:1,b:0.15,sp:1,fade:0},
 {k:'alien',n:'Alien',d:'#0b4a10',m:'#36d42a',l:'#c4ff9e',g:1,b:0.2,sp:1.1,glow:1},
 {k:'azul',n:'Sangre azul',d:'#061a5a',m:'#1f5ad8',l:'#9ac0ff',g:1,b:0.15,sp:1},
 {k:'acido',n:'Ácido',d:'#3e4e00',m:'#b8f01a',l:'#f6ffb0',g:1,b:0.1,sp:1.3,glow:1,fizz:1},
 {k:'miel',n:'Miel',d:'#7a4400',m:'#e8a01a',l:'#ffe28a',g:0.55,b:0,sp:0.45,sticky:1},
 {k:'tinta',n:'Tinta',d:'#000000',m:'#1b1b2e',l:'#6a6a9a',g:1.1,b:0.1,sp:1.6},
 {k:'slime',n:'Slime rosa',d:'#7a0a4a',m:'#ff4fae',l:'#ffc2e4',g:0.8,b:0.55,sp:0.8},
 {k:'lava',n:'Lava',d:'#5a0a00',m:'#ff5a0a',l:'#ffe05a',g:0.9,b:0.05,sp:0.7,glow:1,cool:1},
];
const G=C.gore={view:'side',floor:null,cam:{x:0,y:0},drops:[],mist:[],gibs:[],pools:[],lens:[],on:true,MODES};
let mi=0;try{mi=Math.max(0,MODES.findIndex(m=>m.k===localStorage.getItem('goreMode')));}catch(e){}
G.mode=()=>MODES[mi];
const base=document.getElementById('cv')||document.querySelector('canvas');
const cv=document.createElement('canvas');cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none';
if(base&&base.parentNode)base.parentNode.insertBefore(cv,base.nextSibling);else document.body.appendChild(cv);
const x=cv.getContext('2d');let W=0,H=0,DPR=1;
function rs(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;}addEventListener('resize',rs);rs();
// botón de tipo de sangre
const bt=document.createElement('button');bt.title='Tipo de sangre';
bt.style.cssText='position:fixed;right:6px;top:50%;transform:translateY(-50%);z-index:50;width:38px;height:38px;border-radius:50%;border:2px solid rgba(0,0,0,.5);font-size:18px;cursor:pointer;opacity:.8;padding:0;line-height:1;box-shadow:0 2px 6px rgba(0,0,0,.4)';
function paintBt(){const m=G.mode();bt.style.background=m.m;bt.textContent='🩸';bt.setAttribute('aria-label','Tipo de sangre: '+m.n);}paintBt();
let tipT=0,tip='';
bt.onclick=e=>{e.stopPropagation();mi=(mi+1)%MODES.length;try{localStorage.setItem('goreMode',MODES[mi].k);}catch(_){}paintBt();tip=MODES[mi].n;tipT=1.4;G.burst(W-60,H/2,0.6,{gibs:0});};
['pointerdown','mousedown','touchstart'].forEach(ev=>bt.addEventListener(ev,e=>e.stopPropagation()));
document.body.appendChild(bt);
const R=C.rand;
function fy(wx){return G.floor?G.floor(wx):H-G.cam.y;}
G.burst=(wx,wy,p=1,o={})=>{if(!G.on)return;const m=G.mode(),n=Math.round(30*p),sp=520*Math.sqrt(p)*m.sp,vx0=o.vx||0,vy0=o.vy||0;
 for(let i=0;i<n;i++){const a=Math.random()*6.283,v=R(0.15,1)*sp;G.drops.push({x:wx,y:wy,z:G.view==='top'?R(4,20):0,vz:G.view==='top'?R(150,500)*Math.sqrt(p):0,vx:Math.cos(a)*v+vx0,vy:Math.sin(a)*v*(G.view==='top'?0.7:1)-(G.view==='side'?sp*0.35:0)+vy0,r:R(1.6,4.6)*Math.min(1.6,0.7+p*0.3)});}
 for(let i=0;i<Math.ceil(3*p);i++)G.mist.push({x:wx+R(-10,10),y:wy+R(-10,10),r:R(8,18)*Math.sqrt(p),t:0,T:R(0.4,0.8)});
 const ng=o.gibs!=null?o.gibs:Math.round(R(1,3)*p);for(let i=0;i<ng;i++)gib(wx,wy,p,o.bone&&i===0?'bone':o.eye&&i===1?'eye':Math.random()<0.25?'bone':'meat');
 if(G.view==='top')pool(wx,wy,R(10,18)*Math.sqrt(p),true);
 trim();};
G.slash=(wx,wy,dx,dy,p=1)=>{const l=Math.hypot(dx,dy)||1;G.burst(wx,wy,p*0.5,{gibs:0});const m=G.mode();for(let i=0;i<20*p;i++){const v=R(250,750)*m.sp;G.drops.push({x:wx,y:wy,z:G.view==='top'?10:0,vz:G.view==='top'?R(100,300):0,vx:dx/l*v+R(-80,80),vy:dy/l*v+R(-80,80),r:R(1.5,3.5)});}};
function gib(wx,wy,p,k){const a=Math.random()*6.283,v=R(150,520)*Math.sqrt(p);const pts=[];const n=k==='meat'?7:5;for(let i=0;i<n;i++)pts.push(R(0.65,1.15));
 G.gibs.push({x:wx,y:wy,z:G.view==='top'?R(6,20):0,vz:G.view==='top'?R(200,500):0,vx:Math.cos(a)*v,vy:Math.sin(a)*v*(G.view==='top'?0.7:1)-(G.view==='side'?R(250,550):0),a:0,va:R(-12,12),s:k==='eye'?7:R(6,12)*Math.min(1.5,0.8+p*0.2),k,pts,t:0,rest:0});}
function pool(wx,wy,r,top){const m=G.mode();G.pools.push({x:wx,y:wy,r:0,R:r,ry:top?0.8:0.28,t:0,m:mi});}
G.screen=(n=6)=>{if(!G.on)return;for(let i=0;i<n;i++)G.lens.push({x:R(0,W),y:R(0,H*0.8),r:R(18,60),t:0,T:R(2.5,4.5),drip:R(0,1)<0.7?R(20,80):0,m:mi,seed:Math.random()*99});};
function trim(){if(G.drops.length>900)G.drops.splice(0,G.drops.length-900);if(G.gibs.length>60)G.gibs.splice(0,G.gibs.length-60);if(G.pools.length>260)G.pools.splice(0,G.pools.length-260);if(G.lens.length>30)G.lens.splice(0,G.lens.length-30);}
G.clear=()=>{G.drops=[];G.mist=[];G.gibs=[];G.pools=[];G.lens=[];};
let last=performance.now();
function step(dt){const m=G.mode(),g=1600*m.g;
 for(const d of G.drops){if(G.view==='top'){d.vz-=g*0.9*dt;d.z+=d.vz*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=0.995;if(d.z<=0){d.dead=1;if(Math.random()<0.55)pool(d.x,d.y,d.r*R(1.3,2.6),true);}}
  else{d.vy+=g*dt;if(m.sticky){d.vx*=0.985;}d.x+=d.vx*dt;d.y+=d.vy*dt;const f=fy(d.x);if(d.y>=f){if(m.b>0.3&&!d.bn&&d.vy>300){d.vy*=-m.b;d.y=f-1;d.bn=1;}else{d.dead=1;pool(d.x,f,d.r*R(1.6,3.2),false);}}else if(d.y+G.cam.y>H+200)d.dead=1;}}
 G.drops=G.drops.filter(d=>!d.dead);
 for(const s of G.mist)s.t+=dt;G.mist=G.mist.filter(s=>s.t<s.T);
 for(const b of G.gibs){b.t+=dt;if(b.rest)continue;b.a+=b.va*dt;
  if(G.view==='top'){b.vz-=g*dt;b.z+=b.vz*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.z<=0){b.z=0;if(Math.abs(b.vz)>120){b.vz*=-0.35;b.vx*=0.6;b.vy*=0.6;pool(b.x,b.y,b.s*1.2,true);}else{b.vz=0;b.vx*=0.85;b.vy*=0.85;b.va*=0.85;if(Math.hypot(b.vx,b.vy)<8){b.rest=1;pool(b.x,b.y,b.s*1.8,true);}}}}
  else{b.vy+=g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const f=fy(b.x)-b.s*0.5;if(b.y>f){b.y=f;if(b.vy>140){b.vy*=-0.3;b.vx*=0.6;b.va*=0.6;pool(b.x,f+b.s*0.5,b.s*1.3,false);if(C.splat&&Math.random()<0.3)C.splat(0.25);}else{b.vy=0;b.vx*=0.85;b.va*=0.8;if(Math.abs(b.vx)<6){b.rest=1;pool(b.x,f+b.s*0.5,b.s*2,false);}}}if(b.y+G.cam.y>H+300)b.dead=1;}
  if(!b.rest&&Math.random()<0.4)G.drops.push({x:b.x,y:b.y,z:b.z||0,vz:0,vx:b.vx*0.3,vy:b.vy*0.3,r:R(1,2.2)});}
 G.gibs=G.gibs.filter(b=>!b.dead&&b.t<(G.view==='top'?14:30));
 for(const p of G.pools){p.t+=dt;const M=MODES[p.m];p.r+=(p.R-p.r)*Math.min(1,dt*3*(M.sticky?0.4:1));}
 const life=G.view==='top'?12:40;G.pools=G.pools.filter(p=>p.t<life);
 for(const l of G.lens){l.t+=dt;}G.lens=G.lens.filter(l=>l.t<l.T);
 if(tipT>0)tipT-=dt;}
function blob(cx,cy,r,ry,seed){x.beginPath();const n=9;for(let i=0;i<=n;i++){const a=i/n*6.283,k=0.82+0.18*Math.sin(seed+i*2.3);x.lineTo(cx+Math.cos(a)*r*k,cy+Math.sin(a)*r*ry*k);}x.closePath();}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,W,H);const cx=G.cam.x,cy=G.cam.y;
 // charcos (borde oscuro, cuerpo, brillo) por capas para que se junten
 const life=G.view==='top'?12:40;
 for(const L of [0,1,2]){for(const p of G.pools){const M=MODES[p.m],a=Math.min(1,(life-p.t)/3);if(a<=0)continue;x.globalAlpha=a*(L===2?0.35:0.92);x.fillStyle=L===0?M.d:L===1?(M.cool&&p.t>4?M.d:M.m):M.l;
   const r=p.r*(L===0?1.12:L===1?1:0.45);blob(p.x+cx+(L===2?-p.r*0.25:0),p.y+cy-(L===2?p.r*p.ry*0.25:0),r,p.ry,p.x*0.1);x.fill();}}
 x.globalAlpha=1;
 const m=G.mode();if(m.fizz)for(const p of G.pools){if(Math.random()<0.02){x.fillStyle=m.l;x.beginPath();x.arc(p.x+cx+R(-p.r,p.r)*0.6,p.y+cy-R(0,4),R(1,3),0,7);x.fill();}}
 // neblina
 for(const s of G.mist){const k=s.t/s.T;x.globalAlpha=(1-k)*0.35;x.fillStyle=m.m;x.beginPath();x.arc(s.x+cx,s.y+cy,s.r*(1+k*2),0,7);x.fill();}x.globalAlpha=1;
 if(m.glow){x.shadowColor=m.m;x.shadowBlur=8;}
 // gotas como estelas
 x.lineCap='round';for(const d of G.drops){const sx=d.x+cx,sy=d.y+cy-(d.z||0);x.strokeStyle=m.m;x.lineWidth=d.r*1.6;x.beginPath();x.moveTo(sx,sy);x.lineTo(sx-d.vx*0.018,sy-(d.vy-(d.vz||0))*0.018);x.stroke();}
 x.shadowBlur=0;
 // pedazos
 for(const b of G.gibs){const sx=b.x+cx,sy=b.y+cy-(b.z||0);x.save();x.translate(sx,sy);x.rotate(b.a);x.lineWidth=2;x.strokeStyle='#2a0a0a';
  if(b.k==='bone'){x.fillStyle='#f2ead6';x.beginPath();x.roundRect(-b.s,-b.s*0.25,b.s*2,b.s*0.5,b.s*0.2);x.fill();x.stroke();for(const sx2 of[-1,1]){x.beginPath();x.arc(sx2*b.s,-b.s*0.2,b.s*0.3,0,7);x.arc(sx2*b.s,b.s*0.2,b.s*0.3,0,7);x.fill();}x.fillStyle=m.m;x.beginPath();x.arc(b.s*0.3,0,b.s*0.25,0,7);x.fill();}
  else if(b.k==='eye'){x.fillStyle='#fff';x.beginPath();x.arc(0,0,b.s,0,7);x.fill();x.stroke();x.fillStyle='#2a6ad8';x.beginPath();x.arc(b.s*0.3,0,b.s*0.5,0,7);x.fill();x.fillStyle='#000';x.beginPath();x.arc(b.s*0.4,0,b.s*0.25,0,7);x.fill();x.strokeStyle=m.m;x.lineWidth=2;x.beginPath();x.moveTo(-b.s,0);x.lineTo(-b.s*2,b.s*0.4);x.stroke();}
  else{x.fillStyle=m.d;x.beginPath();b.pts.forEach((k,i)=>{const a=i/b.pts.length*6.283;x.lineTo(Math.cos(a)*b.s*k*1.1,Math.sin(a)*b.s*k*1.1);});x.closePath();x.fill();x.fillStyle=m.m;x.beginPath();b.pts.forEach((k,i)=>{const a=i/b.pts.length*6.283;x.lineTo(Math.cos(a)*b.s*k,Math.sin(a)*b.s*k);});x.closePath();x.fill();x.fillStyle=m.l;x.globalAlpha=0.6;x.beginPath();x.arc(-b.s*0.3,-b.s*0.3,b.s*0.25,0,7);x.fill();x.globalAlpha=1;}
  x.restore();}
 // sangre en la cámara
 for(const l of G.lens){const M=MODES[l.m],k=l.t/l.T,a=k<0.7?0.8:0.8*(1-(k-0.7)/0.3);x.globalAlpha=a;x.fillStyle=M.m;blob(l.x,l.y,l.r,1,l.seed);x.fill();
  if(l.drip){const dl=Math.min(1,l.t/1.5)*l.drip*3;x.fillRect(l.x-l.r*0.12,l.y,l.r*0.24,dl);x.beginPath();x.arc(l.x,l.y+dl,l.r*0.16,0,7);x.fill();}
  x.fillStyle=M.l;x.globalAlpha=a*0.5;x.beginPath();x.arc(l.x-l.r*0.35,l.y-l.r*0.35,l.r*0.18,0,7);x.fill();}
 x.globalAlpha=1;
 if(tipT>0){x.globalAlpha=Math.min(1,tipT*2);x.font='bold 16px system-ui,sans-serif';x.textAlign='right';x.lineWidth=4;x.strokeStyle='#000';x.strokeText(tip,W-52,H/2+6);x.fillStyle=m.l;x.fillText(tip,W-52,H/2+6);x.globalAlpha=1;}}
function loop(n){requestAnimationFrame(loop);const dt=Math.min(0.033,(n-last)/1000);last=n;step(dt);draw();}requestAnimationFrame(loop);
})();
