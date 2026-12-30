/* 시간대 불빛. 블로그(_includes/head/custom.html)와 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   자동: 지금 서울의 해 높이대로. 일출·낮·일몰·밤: 스탠드 단추에서 고른 것(blog-time에 기억).
   화면이 그려지기 전에 색이 정해지도록 <head>에서 부름. 책상과 칠판(assets/desk.js)은 window.SUN의 값을 쓰고, 바뀔 때마다 sunchange를 받아 다시 그림
   <html>에 붙이는 것 - data-lit: 빛을 계산하는 중, data-bulb: 전구가 켜짐, data-lamp: 종이가 누르스름하면 night, 거의 하야면 day(글 속 시뮬레이터 색도 이것을 따름) */
{
const root=document.documentElement,rad=Math.PI/180,mix=(a,b,k)=>a+(b-a)*k,ease=(v,a,b)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k)};
/* 서울(북위 37.57도, 동경 126.98도)의 시각(분)으로 구한 해 높이(도, NOAA 근사식)와 방위(라디안. 북 0, 동 π/2, 남 π) */
const kst=()=>new Date(Date.now()+9*36e5),now=()=>{const d=kst();return d.getUTCHours()*60+d.getUTCMinutes()},
 day=()=>{const d=kst();return Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5)};
const sunAt=m=>{const g=2*Math.PI/365*(day()-1+(m/60-21)/24),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),
 de=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),ha=((m+eq+4*126.98-540)/4-180)*rad,la=37.57*rad;
 return[Math.asin(Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(ha))/rad,Math.atan2(-Math.cos(de)*Math.sin(ha),Math.cos(la)*Math.sin(de)-Math.sin(la)*Math.cos(de)*Math.cos(ha))]};
const cross=(a,b)=>{const up=sunAt(b)[0]>sunAt(a)[0];for(let i=0;i<20;i++){const m=(a+b)/2;if((sunAt(m)[0]>-.833)===up)b=m;else a=m}return a};
/* 일출은 해 뜨고 40분 뒤, 일몰은 해 지기 40분 전: 햇빛이 붉고 그림자가 긴 때 */
const snap=v=>Math.round(v/5)*5,times=()=>{const r=cross(180,720),s=cross(780,1300);return{auto:now(),dawn:snap(r+40),day:snap((r+s)/2),dusk:snap(s-40),night:1260}};
const NAME={auto:'자동',dawn:'일출',day:'낮',dusk:'일몰',night:'밤'},clock=m=>(m<720?'오전 ':'오후 ')+(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0');

/* PEAK: 5W 전구가 30cm 위에 있을 때의 밝기, ROOM: 방 안의 은은한 빛, BULB: 5400K 빛의 색(플랑크 공식에서 나온 그대로). 화면 값은 빛의 양의 1/2.2제곱 */
const PEAK=1.035,ROOM=.065,BULB=[1,.949,.87],AIR=[.75,.95,1],tone=v=>Math.min(1,v)**(1/2.2);
/* v가 a와 b 사이면 1. 가리는 것이 멀수록 그림자 가장자리가 흐려짐(w) */
const soft=(v,a,b,w)=>{const f=t=>t<=-w?0:t>=w?1:.5+t/w*(.75-.25*(t/w)**2);return f(v-a)*f(b-v)};
const LUM=c=>.2126*c[0]+.7152*c[1]+.0722*c[2];
/* 미국 동부의 맑은 날(먼지 1µm 두께 0.032, 오존 345DU) 해 높이마다의 빛. 먼지는 뉴욕주에서 잰 하늘에 맞춤. 하늘 스펙트럼 시뮬레이터 v2(둥근 지구의 대기에서 380~780nm를 여러 번 산란까지 계산)에서 뽑음
   [해 높이(도, 대기 굴절 전), 햇살 색(선형 RGB, 휘도 1), 하늘빛 색(하늘 전체에서 바닥에 오는 빛), 햇살(해를 마주 본 면, klx), 하늘빛(바닥, klx)] */
const SKY=[
 [-6,4.687,0.005,0,0.637,0.989,2.174,0,0.00528],
 [-4,4.687,0.005,0,0.71,0.983,2.019,0,0.0444],
 [-2.5,4.687,0.005,0,0.79,0.982,1.799,0,0.172],
 [-1.5,4.687,0.005,0,0.82,0.99,1.623,0,0.43],
 [-0.8,4.687,0.005,0,0.844,0.994,1.516,0.00254,0.755],
 [0,3.632,0.319,0,0.864,0.994,1.456,0.173,1.05],
 [0.7,3.045,0.493,0,0.88,0.995,1.405,0.879,1.35],
 [1.5,2.594,0.627,0,0.886,0.997,1.362,2.69,1.75],
 [2.5,2.222,0.734,0.039,0.881,1.002,1.335,6.43,2.29],
 [4,1.884,0.823,0.147,0.863,1.007,1.329,14,3.14],
 [6,1.641,0.883,0.273,0.842,1.011,1.353,25.4,4.22],
 [8,1.506,0.913,0.372,0.828,1.013,1.383,36.1,5.18],
 [11,1.392,0.936,0.479,0.814,1.013,1.423,49.7,6.42],
 [15,1.31,0.951,0.575,0.804,1.012,1.464,63.4,7.77],
 [20,1.255,0.959,0.651,0.796,1.01,1.499,75.4,9.09],
 [27,1.214,0.965,0.716,0.789,1.009,1.534,86.4,10.5],
 [36,1.185,0.969,0.765,0.783,1.008,1.564,95.1,11.8],
 [50,1.163,0.971,0.806,0.777,1.006,1.594,103,13.1],
 [76,1.148,0.973,0.836,0.771,1.006,1.62,108,14.4]],
 air=al=>{const n=SKY.length-1;let i=0;while(i<n-1&&SKY[i+1][0]<al)i++;const a=SKY[i],b=SKY[i+1],k=Math.max(0,Math.min(1,(al-a[0])/(b[0]-a[0])));return a.map((v,j)=>v+(b[j]-v)*k)};
/* 화면 한계(1)를 넘은 색은 셋을 같은 비율로 줄임. 밝기는 실제와 달라도 색조는 실제 그대로 남음 */
const clip=c=>{const p=Math.max(1,...c);return c.map(v=>v/p)};
const SUN=window.SUN={mode:'auto',
 /* 칠판은 남쪽을 봄. 그래서 오른쪽이 동쪽이고, 해는 아침에 오른쪽, 한낮에 등 뒤, 저녁에 왼쪽에 있음.
    side: 해가 있는 쪽(1 오른쪽, -1 왼쪽), 해 쪽으로 옆으로 1cm 갈 때 tan만큼 위로, dz만큼 칠판에서 멀어짐(해가 칠판 뒤에 있으면 -)
    face: 방향이 (0, ny, nz)인 면이 해를 마주 보는 정도(코사인. 등지면 0) */
 face(ny,nz){return Math.max(0,(ny*SUN.tan+nz*SUN.dz)/Math.hypot(1,SUN.tan,SUN.dz))},
 /* 전구 높이 30cm가 몇 픽셀인지. 책 너비를 어느 화면에서나 15cm로 봄 */
 lamp(){const s=document.querySelector('.slot');return 2*(s?.offsetWidth||(innerWidth>600?146:Math.min(124,innerWidth*.32)))},
 /* 그 자리(cm)에 햇빛이 드는 정도. x: 가운데에서 오른쪽으로, y: 칠판 아래 끝에서의 높이, z: 칠판에서의 거리.
    창문과 벽이 없는 바깥이라 칠판 위 나무 선반(깊이 3cm)에, 해가 칠판 뒤에 있으면 칠판에 가릴 때만 그늘. shelf: 칠판 너비 w와 높이 h(cm). desk.js가 정함 */
 beam(x,y,z){if(!SUN.sun[0])return 0;const s=SUN.shelf;if(!s)return 1;let t=(s.h-y)/SUN.tan,w=.3+.006*Math.hypot(t,s.h-y,t*SUN.dz),a=soft(z+t*SUN.dz,-60,3,w)*soft(x+SUN.side*t,-s.w/2,s.w/2,w);
  if(SUN.dz<0){const q=z/-SUN.dz;w=.3+.006*q*Math.hypot(1,SUN.tan,SUN.dz);a=soft(y+q*SUN.tan,-60,s.h+2,w)*soft(x+SUN.side*q,-s.w/2,s.w/2,w)}return 1-a},
 /* 화면 값(0~255 세 개). E: 전구 빛(5W 바로 아래가 1), b: 햇빛이 드는 정도, o: 하늘빛이 안 가려진 정도,
    k: 햇빛을 비스듬히 받아 약해진 정도. 그림자 가장자리만 붉어지지 않게, 그늘과 햇살의 화면 색을 먼저 정하고 그 사이를 b로 이음 */
 rgb(E,b,o=1,k=1){const v=[0,1,2].map(i=>SUN.on*(PEAK*E*BULB[i]**2.2+ROOM*AIR[i]*o)+SUN.amb[i]*o),c=clip(v);if(!SUN.sun[0])return c.map(w=>255*tone(w));
  /* 둘 다 한계에 닿으면 햇살이 든 곳이 그늘보다 어두워질 수 있어, 그늘을 색조 그대로 줄여 햇살이 1.1배는 밝게 함(실제 차이가 그보다 작으면 실제만큼) */
  const t=v.map((w,i)=>w+SUN.sun[i]*k),s=clip(t),d=Math.min(1,LUM(s)/LUM(c)/Math.min(1.1,LUM(t)/LUM(v)));return c.map((w,i)=>255*tone(w*d+(s[i]-w*d)*b))},
 set(m){SUN.mode=NAME[m]?m:'auto';try{localStorage.setItem('blog-time',SUN.mode)}catch(e){}update()}};

/* 종이색: 밤에는 낮 색에 전구 빛의 0.95배를 곱한 색. 해가 뜨면 낮 색으로 감. 화면 전체가 같은 색(태블릿처럼) */
const PAPER={'--paper':['f2e4cd','fffdf8'],'--memo':['f2e0c1','fff8ea'],'--rule':['c8c1b6','e2d5bf'],'--gray':['dad3c6','e6eaf0']},hex=(s,i)=>parseInt(s.substr(i*2,2),16);
let last='';
function update(){
 const t=times()[SUN.mode],[al,az]=sunAt(t),key=SUN.mode+al.toFixed(2)+'/'+az.toFixed(3);if(key===last)return;last=key;
 const ex=Math.sin(az),wide=Math.max(.02,Math.abs(ex));
 SUN.al=al;SUN.side=ex<0?-1:1;SUN.tan=Math.tan(Math.max(al,.2)*rad)/wide;SUN.dz=-Math.cos(az)/wide;SUN.on=1-ease(al,1,5);
 SUN.sun=[0,0,0];
 /* dir: 해를 마주 본 면에 닿는 햇빛, dif: 하늘빛과 땅에서 되비친 빛(klx).
    lv: 눈이 어두운 데 익는 정도를 흉내 낸 화면 밝기. 해를 마주 본 흰 면이 lv가 되게 맞추고, 햇빛과 그늘의 비는 실제 그대로 둠 */
 const c=air(al),dir=c[7],dif=c[8]*1.1+.1*dir*Math.sin(Math.max(al,0)*rad),lv=ease(al,-7,3)*.25+ease(al,-1,14)*.8,q=lv/(dir+dif);
 SUN.amb=c.slice(4,7).map(v=>v*q*dif);if(q*dir>.0005)SUN.sun=c.slice(1,4).map(v=>v*q*dir);
 const k=ease(al,-3,18),warm=(1-SUN.on)*(1-ease(al,0,20));
 for(const n in PAPER)root.style.setProperty(n,'rgb('+[0,1,2].map(i=>Math.round(mix(hex(PAPER[n][0],i),hex(PAPER[n][1],i),k)*(1-warm*[0,.012,.05][i])))+')');
 /* --led: 스스로 빛나는 그래프(80cd/m²)를 전구 밑 분필(120cd/m²)에 견준 화면 값 */
 root.style.setProperty('--led',mix(1,.832,SUN.on).toFixed(3));
 root.setAttribute('data-lit','');root.toggleAttribute('data-bulb',SUN.on>.5);root.setAttribute('data-lamp',al<14?'night':'day');
 wood();mark();dispatchEvent(new Event('sunchange'))}

/* 편집 화면은 보안 설정(CSP)이 그림 주소를 막으므로 <canvas id="woodlight">에 바로 그림(<script data-canvas>) */
const direct='canvas' in document.currentScript.dataset;
/* 글 화면의 나무를 비추는 빛 그림(--woodlight). 전구는 화면 가운데(위에서 46%) 위 30cm, 15W. 화면에 고정되고 나무에만 곱함(assets/sun.css). 햇빛은 홈의 2D 책상과 같은 밝기 */
const pic=document.createElement('canvas');let size='';
function wood(){
 const p=document.createElement('div');p.style.cssText='position:fixed;top:0;visibility:hidden;height:100vh;height:100lvh';root.append(p);const H=p.offsetHeight||innerHeight,W=root.clientWidth||innerWidth;p.remove();size=W+'x'+H;
 const cm=SUN.lamp()/30,n=96,k=Math.max(8,Math.min(300,Math.round(n*H/W))),g=pic.getContext('2d');pic.width=n;pic.height=k;const d=g.createImageData(n,k);
 for(let j=0,o=0;j<k;j++)for(let i=0;i<n;i++,o+=4){const x=((i+.5)/n-.5)*W/cm,y=((j+.5)/k-.46)*H/cm;d.data.set(SUN.rgb(3*(1+(x*x+y*y)/900)**-1.5,1,1,SUN.face(0,1)),o);d.data[o+3]=255}
 g.putImageData(d,0,0);if(direct)SUN.paint();else root.style.setProperty('--woodlight','url('+pic.toDataURL()+')')}
SUN.paint=()=>{const c=document.getElementById('woodlight');if(c){c.width=pic.width;c.height=pic.height;c.getContext('2d').drawImage(pic,0,0)}};

/* 스탠드 단추(#lamp)를 누르면 나오는 시간대 메뉴 */
let lamp,menu;
function mark(){
 if(!lamp)return;lamp.title='시간대: '+NAME[SUN.mode];lamp.setAttribute('aria-label',lamp.title);const t=times();
 for(const b of menu.children){b.setAttribute('aria-pressed',b.value===SUN.mode);b.lastChild.textContent=b.value==='auto'?'지금 '+clock(t.auto):clock(t[b.value])}}
function open(v){
 menu.hidden=!v;lamp.setAttribute('aria-expanded',v);if(!v)return;mark();
 const r=lamp.getBoundingClientRect(),w=menu.offsetWidth;menu.style.top=r.bottom+6+'px';menu.style.left=Math.max(8,Math.min(root.clientWidth-w-8,r.left+r.width/2-w/2))+'px'}
addEventListener('DOMContentLoaded',()=>{
 lamp=document.getElementById('lamp');if(!lamp)return;
 menu=document.createElement('div');menu.id='times';menu.hidden=true;menu.setAttribute('role','group');menu.setAttribute('aria-label','시간대');
 for(const k in NAME){const b=document.createElement('button');b.type='button';b.value=k;b.append(NAME[k],document.createElement('small'));b.onclick=()=>SUN.set(k);menu.append(b)}
 lamp.after(menu);lamp.onclick=()=>open(menu.hidden);mark();
 addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!lamp.contains(e.target))open(false)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){open(false);lamp.focus()}})});

let wait;addEventListener('resize',()=>{if(menu&&!menu.hidden)open(false);clearTimeout(wait);wait=setTimeout(()=>{if(size.split('x')[0]!=(root.clientWidth||innerWidth))wood()},120)});
setInterval(()=>{if(!document.hidden)update()},6e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
/* 다른 탭에서 바꾼 것도 따라감 */
addEventListener('storage',e=>{if(e.key==='blog-time'&&NAME[e.newValue]){SUN.mode=e.newValue;update()}});
let saved;try{saved=localStorage.getItem('blog-time')}catch(e){}if(NAME[saved])SUN.mode=saved;
update();
}
