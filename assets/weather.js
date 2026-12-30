/* 날씨의 움직임: 빗줄기, 눈송이, 천천히 지나가는 구름 그늘. 블로그 홈(_includes/head/custom.html)과 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   날씨와 빛은 assets/sun.js가 정하고(SUN.sky), 여기서는 그 위에 그리기만 함. 보기 편하게 정한 모습이고 실제 비나 눈을 계산한 것은 아님(빗방울의 속력과 수만 실제 값)
   홈의 칠판과 책상(#room) 앞을 지나 화면 아래로 사라짐. 책상에 닿아 튀거나 쌓이지 않음. 글과 목록 화면에는 없음. 움직임을 줄이도록 정한 기기에서는 그리지 않음 */
addEventListener('DOMContentLoaded',()=>{
const c=document.createElement('canvas'),g=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)'),R=(a,b)=>a+Math.random()*(b-a);c.id='weather';c.setAttribute('aria-hidden',true);
/* 눈송이와 구름 그늘은 미리 그려 둔 그림을 찍음 */
const dot=(s,f)=>{const d=document.createElement('canvas'),q=d.getContext('2d'),e=q.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);d.width=d.height=s;f.forEach(([k,v])=>e.addColorStop(k,v));q.fillStyle=e;q.fillRect(0,0,s,s);return d},
 flake=dot(32,[[0,'#f4f4f1'],[.5,'rgba(244,244,241,.95)'],[1,'rgba(244,244,241,0)']]),shade=dot(256,[[0,'rgba(18,28,42,1)'],[.5,'rgba(18,28,42,.55)'],[1,'rgba(18,28,42,0)']]);
const room=document.getElementById('room');if(!room)return;let W=0,H=0,kind='',P=[],raf=0,past=0;
const settle=()=>{if(!c.parentElement)room.append(c);
 const w=c.clientWidth,h=c.clientHeight;if(w!==W||h!==H){const k=Math.min(2,devicePixelRatio||1);W=w;H=h;c.width=Math.round(W*k);c.height=Math.round(H*k);g.setTransform(k,0,0,k,0,0);fill()}};
/* z: 가까운 정도(0~1) */
const fresh=(p,first)=>{p.z=Math.random()**1.4;p.x=R(-.05*W,1.12*W);p.y=first?R(-20,H):-R(10,60);p.a=R(0,6.3);p.vx=R(-4,8);p.v=R(-2,2);return p};
/* 비: 한 시간에 5mm 오는 비. 지름 1mm가 넘는 방울이 1m³에 148개쯤(마셜-파머 분포)이고, 지름 D(mm)인 방울은 1초에 9.65-10.3e^(-0.6D)m 떨어짐(1mm 4m, 2mm 6.5m, 3mm 7.9m). 옆바람 0.6m/s.
   화면의 1cm는 칠판과 책상 크기의 기준(SUN.lamp()가 30cm)과 같음. 보는 눈은 칠판 앞 144cm, 비는 칠판에서 앞으로 60cm까지 내림 */
const DEEP=60,drop=p=>{const D=1-Math.log(1-Math.random())/2.92,k=SUN.lamp()/30/(1-R(0,DEEP)/144);p.vy=(965-1030*Math.exp(-.6*Math.min(D,5)))*k;p.vx=-60*k;p.w=D/10*k;p.x=R(0,W-p.vx/p.vy*H);return p};
function fill(){const cm=SUN.lamp()/30,n=kind==='rain'?Math.max(20,Math.min(160,W/cm*H/cm*DEEP*148e-6)):kind==='snow'?Math.max(40,Math.min(260,W*H*13e-5)):kind==='cloud'?4:0;P=Array.from({length:Math.round(n)},(_,i)=>kind==='cloud'?{x:(i+R(.1,.9))/4,y:R(.1,.9),r:R(.38,.62)}:kind==='rain'?Object.assign(drop({}),{y:R(0,H)}):fresh({},true))}
function draw(t){raf=requestAnimationFrame(draw);const dt=Math.min(.05,(t-past)/1000);past=t;settle();if(!W)return;
 g.clearRect(0,0,W,H);const day=Math.min(1,(SUN.amb[1]||0)*1.25);
 if(kind==='rain'){
  /* 빗방울이 실제 속력으로 떨어짐. 1/60초 동안 지나간 자리를 줄기로 그림(눈에 남는 잔상). 가까운 방울은 원근만큼 더 빠르고 굵게 보임 */
  const B=[[],[],[]];for(const p of P){p.y+=p.vy*dt;p.x+=p.vx*dt;if(p.y-p.vy/60>H){const y=p.y-H-p.vy/60;drop(p);p.y=y%H}B[p.w>2?2:p.w>1.5?1:0].push(p)}
  g.lineCap='round';B.forEach((b,i)=>{g.strokeStyle=`rgba(216,230,242,${(.2+.07*i)*(.62+.38*day)})`;g.lineWidth=1.1+.55*i;g.beginPath();for(const p of b){g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx/60,p.y-p.vy/60)}g.stroke()})}
 /* 2026년 겨울 claude.ai 새 대화 화면의 눈처럼: 넓이 100만 px²에 130송이쯤, 지름 1.2~2.2px의 부드러운 점이 1초에 16~35px씩 거의 곧게 내려옴. 클수록 가까워 빠르고 또렷함 */
 else if(kind==='snow')for(const p of P){p.y+=(18+15*p.z+p.v)*dt;p.a+=dt*.6;p.x+=(p.vx+Math.sin(p.a)*2)*dt;if(p.y>H+10){fresh(p);continue}const s=(1.24+p.z)/.72;g.globalAlpha=(.55+.4*p.z)*(.7+.3*day);g.drawImage(flake,p.x-s/2,p.y-s/2,s,s);g.globalAlpha=1}
 else for(const p of P){p.x+=dt*.011;const r=p.r*Math.max(W,H);if(p.x*W-r>W)p.x=-r/W;g.globalAlpha=.05+.1*day;g.drawImage(shade,p.x*W-r,p.y*H-r*.6,r*2,r*1.2);g.globalAlpha=1}}
const go=()=>{const k=SUN.sky,on=k!=='clear'&&!still.matches&&!document.hidden;if(!on){cancelAnimationFrame(raf);raf=0;if(k==='clear'||still.matches){c.remove();kind='';W=H=0}return}
 if(kind!==k){kind=k;W=H=0}if(!raf){past=performance.now();raf=requestAnimationFrame(draw)}};
addEventListener('sunchange',go);document.addEventListener('visibilitychange',go);still.addEventListener?.('change',go);go()});
