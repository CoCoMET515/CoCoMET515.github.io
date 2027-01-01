/* 날씨의 움직임: 빗줄기와 눈송이. 흐림에는 그리는 것이 없음(화면을 덮는 구름 그늘은 밤에도 어두워져서 뺌). 블로그 홈(_includes/head/custom.html)과 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   날씨와 빛은 assets/sun.js가 정하고(SUN.sky), 여기서는 그 위에 그리기만 함. 보기 편하게 정한 모습이고 실제 비나 눈을 계산한 것은 아님
   홈의 칠판과 책상(#room) 앞을 지나 화면 아래로 사라짐. 책상에 닿아 튀거나 쌓이지 않음. 글과 목록 화면에는 없음. 움직임을 줄이도록 정한 기기에서는 그리지 않음 */
addEventListener('DOMContentLoaded',()=>{
const c=document.createElement('canvas'),g=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)'),R=(a,b)=>a+Math.random()*(b-a);c.id='weather';c.setAttribute('aria-hidden',true);
/* 눈송이는 미리 그려 둔 그림을 찍음 */
const dot=(s,f)=>{const d=document.createElement('canvas'),q=d.getContext('2d'),e=q.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);d.width=d.height=s;f.forEach(([k,v])=>e.addColorStop(k,v));q.fillStyle=e;q.fillRect(0,0,s,s);return d},
 flake=dot(32,[[0,'#fff'],[.45,'rgba(255,255,255,.95)'],[1,'rgba(255,255,255,0)']]);
const room=document.getElementById('room');if(!room)return;let W=0,H=0,kind='',P=[],raf=0,past=0;
const settle=()=>{if(!c.parentElement)room.append(c);
 const w=c.clientWidth,h=c.clientHeight;if(w!==W||h!==H){const k=Math.min(1.5,devicePixelRatio||1);W=w;H=h;c.width=Math.round(W*k);c.height=Math.round(H*k);g.setTransform(k,0,0,k,0,0);fill()}};
/* 비의 모습(2027-01-01에 데모에서 고름). FAST: 속력과 줄기 길이의 배율, MANY: 개수의 배율, FADE: 진하기의 배율(가장 가까운 줄기의 투명도 50%. 그 전은 48%). 셋 다 1이면 처음 모습 */
const FAST=2.5,MANY=.5,FADE=.5/.52;
/* 눈이 떨어지는 속력의 배율(2027-01-01에 데모에서 고름). 1이면 처음 모습. 좌우로 살랑이는 것은 그대로 */
const DRIFT=2;
/* z: 가까운 정도(0~1) */
const fresh=(p,first)=>{p.z=Math.random()**1.4;p.x=R(-.05*W,1.12*W);p.y=first?R(-20,H):-R(10,kind==='rain'?H*.6:60);p.a=R(0,6.3);return p};
function fill(){const n=kind==='rain'?MANY*Math.max(45,Math.min(130,W*H/8500)):kind==='snow'?Math.max(42,Math.min(120,W*H/7600)):0;P=Array.from({length:Math.round(n)},()=>fresh({},true))}
function draw(t){raf=requestAnimationFrame(draw);const dt=Math.min(.05,(t-past)/1000);past=t;settle();if(!W)return;
 g.clearRect(0,0,W,H);const day=Math.min(1,(SUN.amb[1]||0)*1.25);
 if(kind==='rain'){
  /* 세 겹으로 나눠 그림. 먼 줄기는 짧고 옅고 느림 */
  const B=[[],[],[]];for(const p of P){const v=FAST*(430+520*p.z);p.y+=v*dt;p.x-=v*.1*dt;if(p.y>H+40*FAST)fresh(p);else B[Math.min(2,p.z*3|0)].push(p)}
  g.lineCap='round';B.forEach((b,i)=>{g.strokeStyle=`rgba(216,230,242,${FADE*(.26+.13*i)*(.62+.38*day)})`;g.lineWidth=1+.4*i;g.beginPath();for(const p of b){const l=FAST*(14+22*p.z);g.moveTo(p.x,p.y);g.lineTo(p.x+l*.1,p.y-l)}g.stroke()});}
 else if(kind==='snow')for(const p of P){const v=DRIFT*(20+38*p.z);p.y+=v*dt;p.a+=dt*(.5+.5*p.z);p.x+=(Math.sin(p.a)*13-5)*dt;if(p.y>H+10){fresh(p);continue}const s=(3.4+6.2*p.z);g.globalAlpha=(.5+.42*p.z)*(.62+.38*day);g.drawImage(flake,p.x-s/2,p.y-s/2,s,s);g.globalAlpha=1}}
const go=()=>{const k=SUN.sky,wet=k==='rain'||k==='snow',on=wet&&!still.matches&&!document.hidden;if(!on){cancelAnimationFrame(raf);raf=0;if(!wet||still.matches){c.remove();kind='';W=H=0}return}
 if(kind!==k){kind=k;W=H=0}if(!raf){past=performance.now();raf=requestAnimationFrame(draw)}};
addEventListener('sunchange',go);document.addEventListener('visibilitychange',go);still.addEventListener?.('change',go);go()});
