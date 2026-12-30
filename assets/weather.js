/* 날씨의 움직임: 빗줄기와 물방울, 눈송이, 천천히 지나가는 구름 그늘. 블로그(_includes/head/custom.html)와 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   날씨와 빛은 assets/sun.js가 정하고(SUN.sky), 여기서는 그 위에 그리기만 함. 보기 편하게 정한 모습이고 실제 비나 눈을 계산한 것은 아님
   홈에서는 칠판과 책상 앞에, 글 화면에서는 종이 뒤(나무 위)에 그려 글을 가리지 않음. 움직임을 줄이도록 정한 기기에서는 그리지 않음 */
addEventListener('DOMContentLoaded',()=>{
const c=document.createElement('canvas'),g=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)'),R=(a,b)=>a+Math.random()*(b-a);c.id='weather';c.setAttribute('aria-hidden',true);
/* 눈송이와 구름 그늘은 미리 그려 둔 그림을 찍음 */
const dot=(s,f)=>{const d=document.createElement('canvas'),q=d.getContext('2d'),e=q.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);d.width=d.height=s;f.forEach(([k,v])=>e.addColorStop(k,v));q.fillStyle=e;q.fillRect(0,0,s,s);return d},
 flake=dot(32,[[0,'#fff'],[.45,'rgba(255,255,255,.95)'],[1,'rgba(255,255,255,0)']]),shade=dot(256,[[0,'rgba(18,28,42,1)'],[.5,'rgba(18,28,42,.55)'],[1,'rgba(18,28,42,0)']]);
let W=0,H=0,room=null,kind='',P=[],rings=[],raf=0,past=0;
/* 자리: 홈이면 #room 안, 아니면 나무 바로 위 */
const settle=()=>{const r=document.getElementById('room');room=r&&r.offsetHeight?r:null;const host=room||document.querySelector('.page__main-inner')||document.body;if(c.parentElement!==host){host.append(c);c.classList.toggle('back',!room)}
 const w=c.clientWidth,h=c.clientHeight;if(w!==W||h!==H){const k=Math.min(1.5,devicePixelRatio||1);W=w;H=h;c.width=Math.round(W*k);c.height=Math.round(H*k);g.setTransform(k,0,0,k,0,0);fill()}};
/* z: 가까운 정도(0~1). land: 닿는 자리의 높이(책상이 보이는 곳 안에서) */
let top=0;const land=()=>R(Math.min(top,H),H+40),
 fresh=(p,first)=>{p.z=Math.random()**1.4;p.x=R(-.05*W,1.12*W);p.land=land();p.y=first?R(-20,p.land):-R(10,kind==='rain'?H*.6:60);p.a=R(0,6.3);return p};
function fill(){top=edge();rings=[];const n=kind==='rain'?Math.max(45,Math.min(130,W*H/8500)):kind==='snow'?Math.max(42,Math.min(120,W*H/7600)):kind==='cloud'?4:0;P=Array.from({length:Math.round(n)},(_,i)=>kind==='cloud'?{x:(i+R(.1,.9))/4,y:R(.1,.9),r:R(.38,.62)}:fresh({},true))}
const edge=()=>room?Math.max(0,document.getElementById('desk').getBoundingClientRect().top):0;
function draw(t){raf=requestAnimationFrame(draw);const dt=Math.min(.05,(t-past)/1000);past=t;settle();if(!W)return;top=edge();
 g.clearRect(0,0,W,H);const day=Math.min(1,(SUN.amb[1]||0)*1.25);
 if(kind==='rain'){
  /* 세 겹으로 나눠 그림. 먼 줄기는 짧고 옅고 느림 */
  const B=[[],[],[]];for(const p of P){const v=430+520*p.z;p.y+=v*dt;p.x-=v*.1*dt;if(p.y>=p.land){if(p.land<H)rings.push({x:p.x,y:p.land,t:0,z:p.z});fresh(p)}else B[Math.min(2,p.z*3|0)].push(p)}
  g.lineCap='round';B.forEach((b,i)=>{g.strokeStyle=`rgba(216,230,242,${(.26+.13*i)*(.62+.38*day)})`;g.lineWidth=1+.4*i;g.beginPath();for(const p of b){const l=14+22*p.z;g.moveTo(p.x,p.y);g.lineTo(p.x+l*.1,p.y-l)}g.stroke()});
  rings=rings.filter(r=>(r.t+=dt*1.7)<1);g.lineWidth=1;for(const r of rings){g.strokeStyle=`rgba(226,236,245,${.55*(1-r.t)*(.55+.45*day)})`;g.beginPath();const w=2+(5+7*r.z)*r.t;g.ellipse(r.x,r.y,w,w*.5,0,0,6.3);g.stroke()}}
 else if(kind==='snow')for(const p of P){const v=20+38*p.z;p.y+=v*dt;p.a+=dt*(.5+.5*p.z);p.x+=(Math.sin(p.a)*13-5)*dt;const gone=(p.y-p.land)/26;if(gone>1){fresh(p);continue}const s=(3.4+6.2*p.z);g.globalAlpha=(.5+.42*p.z)*(.62+.38*day)*(gone>0?1-gone:1);g.drawImage(flake,p.x-s/2,p.y-s/2,s,s);g.globalAlpha=1}
 else for(const p of P){p.x+=dt*.011;const r=p.r*Math.max(W,H);if(p.x*W-r>W)p.x=-r/W;g.globalAlpha=.05+.1*day;g.drawImage(shade,p.x*W-r,p.y*H-r*.6,r*2,r*1.2);g.globalAlpha=1}}
const go=()=>{const k=SUN.sky,on=k!=='clear'&&!still.matches&&!document.hidden;if(!on){cancelAnimationFrame(raf);raf=0;if(k==='clear'||still.matches){c.remove();kind='';W=H=0}return}
 if(kind!==k){kind=k;W=H=0}if(!raf){past=performance.now();raf=requestAnimationFrame(draw)}};
addEventListener('sunchange',go);document.addEventListener('visibilitychange',go);still.addEventListener?.('change',go);go()});
