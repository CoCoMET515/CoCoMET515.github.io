/* 날씨의 움직임: 빗줄기, 눈송이, 천천히 지나가는 구름 그늘. 블로그 홈(_includes/head/custom.html)과 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   날씨와 빛은 assets/sun.js가 정하고(SUN.sky), 여기서는 그 위에 그리기만 함. 보기 편하게 정한 모습이고 실제 비나 눈을 계산한 것은 아님(빗방울과 눈송이의 크기, 속력, 수는 실제 값)
   홈의 칠판과 책상(#room) 앞을 지나 화면 아래로 사라짐. 책상에 닿아 튀거나 쌓이지 않음. 글과 목록 화면에는 없음. 움직임을 줄이도록 정한 기기에서는 그리지 않음 */
addEventListener('DOMContentLoaded',()=>{
const c=document.createElement('canvas'),g=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)'),R=(a,b)=>a+Math.random()*(b-a);c.id='weather';c.setAttribute('aria-hidden',true);
/* 구름 그늘과 눈송이는 미리 그려 둔 그림을 찍음 */
const dot=(s,f)=>{const d=document.createElement('canvas'),q=d.getContext('2d'),e=q.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);d.width=d.height=s;f.forEach(([k,v])=>e.addColorStop(k,v));q.fillStyle=e;q.fillRect(0,0,s,s);return d},
 shade=dot(256,[[0,'rgba(18,28,42,1)'],[.5,'rgba(18,28,42,.55)'],[1,'rgba(18,28,42,0)']]);
/* 눈송이: 여섯 갈래 결정 여러 개가 엉겨 붙은 덩어리. 저마다 모양이 다른 여덟 개이고, 작게 그려도 매끈하도록 64, 32, 16, 8, 4px로 반씩 줄여 둠 */
const clump=Array.from({length:8},()=>{const d=document.createElement('canvas'),q=d.getContext('2d');d.width=d.height=64;q.translate(32,32);q.strokeStyle='rgba(255,255,255,.62)';q.lineCap='round';const e=q.createRadialGradient(0,0,0,0,0,24);e.addColorStop(0,'rgba(255,255,255,.75)');e.addColorStop(.5,'rgba(255,255,255,.45)');e.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=e;q.fillRect(-32,-32,64,64);
 for(let n=0;n<11;n++){const a=R(0,6.3),l=n?R(4,17):0,s=R(7,13);q.save();q.translate(Math.cos(a)*l,Math.sin(a)*l*.8);q.rotate(R(0,1));q.scale(1,R(.45,1));
  for(let i=0;i<6;i++){q.rotate(Math.PI/3);q.lineWidth=2.6;q.beginPath();q.moveTo(0,0);q.lineTo(s,0);q.stroke();q.lineWidth=1.8;q.beginPath();q.moveTo(s*.85,-s*.3);q.lineTo(s*.5,0);q.lineTo(s*.85,s*.3);q.stroke()}q.restore()}
 const L=[d];for(let z=32;z>=4;z/=2){const m=document.createElement('canvas'),x=m.getContext('2d');m.width=m.height=z;x.drawImage(L[L.length-1],0,0,z,z);L.push(m)}return L});
const room=document.getElementById('room');if(!room)return;let k0=1;let W=0,H=0,kind='',P=[],raf=0,past=0;
const settle=()=>{if(!c.parentElement)room.append(c);
 const w=c.clientWidth,h=c.clientHeight;if(w!==W||h!==H){const k=k0=Math.min(2,devicePixelRatio||1);W=w;H=h;c.width=Math.round(W*k);c.height=Math.round(H*k);g.setTransform(k,0,0,k,0,0);fill()}};
/* 비: 한 시간에 5mm 오는 비. 지름 1mm가 넘는 방울이 1m³에 148개쯤(마셜-파머 분포)이고, 지름 D(mm)인 방울은 1초에 9.65-10.3e^(-0.6D)m 떨어짐(1mm 4m, 2mm 6.5m, 3mm 7.9m). 옆바람 0.6m/s.
   화면의 1cm는 칠판과 책상 크기의 기준(SUN.lamp()가 30cm)과 같음. 보는 눈은 칠판 앞 144cm, 비는 칠판에서 앞으로 60cm까지 내림 */
const DEEP=60,drop=p=>{const D=1-Math.log(1-Math.random())/2.92,k=SUN.lamp()/30/(1-R(0,DEEP)/144);p.vy=(965-1030*Math.exp(-.6*Math.min(D,5)))*k;p.vx=-60*k;p.w=D/10*k;p.x=R(0,W-p.vx/p.vy*H);return p};
/* 눈: 한 시간에 1cm쯤 쌓이는 눈. 녹였을 때 지름 m(mm)이 0.5를 넘는 송이가 1m³에 416개쯤(건-마셜 분포)이고, 송이의 지름은 √(m³/0.17)mm(대개 1~4mm, 드물게 1cm), 속력은 1초에 0.8×지름^0.16m(약 0.9m) */
const flake=p=>{const m=Math.min(2.6,.5-Math.log(1-Math.random())/2.55),D=Math.sqrt(m**3/.17),k=SUN.lamp()/30/(1-R(0,DEEP)/144);p.k=k;p.d=D/10*k*1.15;p.v=80*D**.16;p.f=R(5,10);p.s=R(5,18);p.a=R(0,6.3);p.t=R(0,6.3);p.q=R(-2.5,2.5);p.i=Math.random()*8|0;p.o=R(.75,1);p.x=R(0,W);return p};
function fill(){const cm=SUN.lamp()/30,n=kind==='rain'?Math.max(20,Math.min(160,W/cm*H/cm*DEEP*148e-6)):kind==='snow'?Math.max(60,Math.min(360,W/cm*H/cm*DEEP*416e-6)):kind==='cloud'?4:0;P=Array.from({length:Math.round(n)},(_,i)=>kind==='cloud'?{x:(i+R(.1,.9))/4,y:R(.1,.9),r:R(.38,.62)}:Object.assign((kind==='rain'?drop:flake)({}),{y:R(0,H)}))}
function draw(t){raf=requestAnimationFrame(draw);const dt=Math.min(.05,(t-past)/1000);past=t;settle();if(!W)return;
 g.clearRect(0,0,W,H);const day=Math.min(1,(SUN.amb[1]||0)*1.25);
 if(kind==='rain'){
  /* 빗방울이 실제 속력으로 떨어짐. 1/60초 동안 지나간 자리를 줄기로 그림(눈에 남는 잔상). 가까운 방울은 원근만큼 더 빠르고 굵게 보임 */
  const B=[[],[],[]];for(const p of P){p.y+=p.vy*dt;p.x+=p.vx*dt;if(p.y-p.vy/60>H){const y=p.y-H-p.vy/60;drop(p);p.y=y%H}B[p.w>2?2:p.w>1.5?1:0].push(p)}
  g.lineCap='round';B.forEach((b,i)=>{g.strokeStyle=`rgba(216,230,242,${(.2+.07*i)*(.62+.38*day)})`;g.lineWidth=1.1+.55*i;g.beginPath();for(const p of b){g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx/60,p.y-p.vy/60)}g.stroke()})}
 else if(kind==='snow'){
  /* 바람은 모두에게 같이 불고 천천히 바뀜(1초에 10~40cm). 송이마다 따로 살랑거리며 돎 */
  const wind=-(25+15*Math.sin(t/3700)*Math.cos(t/9100));for(const p of P){p.a+=p.f*dt;p.y+=(p.v+4*Math.sin(p.a*2))*p.k*dt;p.x+=(wind+p.s*Math.cos(p.a))*p.k*dt;p.t+=p.q*dt;const r=p.d/2;
   if(p.y>H+r){const y=p.y-H-r;flake(p);p.y=(y-p.d)%H}if(p.x<-r)p.x+=W+2*r;else if(p.x>W+r)p.x-=W+2*r;
   const z=Math.max(p.d,1.2),c=Math.cos(p.t)*z/64,n=Math.sin(p.t)*z/64,e=k0;g.setTransform(e*c,e*n,-e*n,e*c,e*p.x,e*p.y);g.globalAlpha=p.o*(.68+.32*day);g.drawImage(clump[p.i][Math.max(0,Math.min(4,Math.floor(Math.log2(64/(z*e)))))],-32,-32,64,64)}
  g.setTransform(k0,0,0,k0,0,0);g.globalAlpha=1}
 else for(const p of P){p.x+=dt*.011;const r=p.r*Math.max(W,H);if(p.x*W-r>W)p.x=-r/W;g.globalAlpha=.05+.1*day;g.drawImage(shade,p.x*W-r,p.y*H-r*.6,r*2,r*1.2);g.globalAlpha=1}}
const go=()=>{const k=SUN.sky,on=k!=='clear'&&!still.matches&&!document.hidden;if(!on){cancelAnimationFrame(raf);raf=0;if(k==='clear'||still.matches){c.remove();kind='';W=H=0}return}
 if(kind!==k){kind=k;W=H=0}if(!raf){past=performance.now();raf=requestAnimationFrame(draw)}};
addEventListener('sunchange',go);document.addEventListener('visibilitychange',go);still.addEventListener?.('change',go);go()});
