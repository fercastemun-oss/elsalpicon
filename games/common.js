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
