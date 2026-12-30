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
/* 일출은 해 뜨고 40분 뒤, 일몰은 해 지기 40분 전: 창문 햇빛이 가장 잘 보이는 때 */
const snap=v=>Math.round(v/5)*5,times=()=>{const r=cross(180,720),s=cross(780,1300);return{auto:now(),dawn:snap(r+40),day:snap((r+s)/2),dusk:snap(s-40),night:1260}};
const NAME={auto:'자동',dawn:'일출',day:'낮',dusk:'일몰',night:'밤'},clock=m=>(m<720?'오전 ':'오후 ')+(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0');

/* PEAK: 5W 전구가 30cm 위에 있을 때의 밝기, ROOM: 방 안의 은은한 빛, BULB: 5400K 빛의 색(플랑크 공식에서 나온 그대로). 화면 값은 빛의 양의 1/2.2제곱 */
const PEAK=1.035,ROOM=.065,BULB=[1,.949,.87],AIR=[.75,.95,1],tone=v=>Math.min(1,v)**(1/2.2);
/* v가 a와 b 사이면 1. 창틀에서 멀수록 그림자 가장자리가 흐려짐(w) */
const soft=(v,a,b,w)=>{const f=t=>t<=-w?0:t>=w?1:.5+t/w*(.75-.25*(t/w)**2);return f(v-a)*f(b-v)};
/* 햇살과 그늘의 실제 색. 밝기(휘도)는 그대로 두고 색만 바꿈
   sunlight: 5778K 태양 빛이 공기(레일리), 먼지(옹스트롬 0.1, 보통 맑은 날), 오존을 m만큼 지나고 남은 빛을 380~780nm에서 더해(CIE 1931) 화면 색으로 바꿈. 일출과 일몰에 약 2700K, 낮에 약 4500K
   skylight: 하늘빛(CIE 주광)의 색. T는 색온도(K). 해가 6도면 7560K, 30도면 8900K, 76도면 9900K(맑은 하늘의 산란을 계산해 하늘 전체에서 오는 빛을 더한 값) */
const LUM=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],fit=(c,to)=>{const k=LUM(to)/LUM(c);return c.map(v=>v*k)},
 toRGB=(x,y,z)=>[3.2406*x-1.5372*y-.4986*z,-.9689*x+1.8758*y+.0415*z,.0557*x-.204*y+1.057*z].map(v=>Math.max(0,v)),bell=(l,m,a,b)=>Math.exp(-.5*((l-m)*(l<m?a:b))**2),
 sunlight=m=>{let x=0,y=0,z=0;for(let l=380;l<=780;l+=5){const u=l/1000,e=u**-5/(Math.exp(14387.769/l/5.778)-1)*Math.exp(-m*(.008735*u**-4.08+.1*u**-1.3+.0375*Math.exp(-(((l-600)/62)**2))));
  x+=e*(1.056*bell(l,599.8,.0264,.0323)+.362*bell(l,442,.0624,.0374)-.065*bell(l,501.1,.049,.0382));y+=e*(.821*bell(l,568.8,.0213,.0247)+.286*bell(l,530.9,.0613,.0322));z+=e*(1.217*bell(l,437,.0845,.0278)+.681*bell(l,459,.0385,.0725))}return toRGB(x,y,z)},
 skylight=T=>{const t=1e3/T,x=T<=7000?.244063+.09911*t+2.9678*t*t-4.607*t**3:.23704+.24748*t+1.9018*t*t-2.0064*t**3,y=-3*x*x+2.87*x-.275;return toRGB(x/y,1,(1-x-y)/y)};
/* 화면 한계(1)를 넘은 색은 셋을 같은 비율로 줄임. 밝기는 실제와 달라도 색조는 실제 그대로 남음 */
const clip=c=>{const p=Math.max(1,...c);return c.map(v=>v/p)};
const SUN=window.SUN={mode:'auto',
 /* 칠판은 북쪽 벽에 걸려 남쪽을 봄. 그래서 오른쪽이 동쪽이고, 해는 아침에 오른쪽 창, 한낮에 등 뒤, 저녁에 왼쪽 창에 있음.
    side: 해가 드는 창(1 오른쪽, -1 왼쪽), 해 쪽으로 옆으로 1cm 갈 때 tan만큼 위로, dz만큼 칠판에서 멀어짐. east: 해가 동쪽으로 치우친 정도(1~-1)
    face: 방향이 (0, ny, nz)인 면이 해를 보는지. 해가 면과 나란해지면 부드럽게 0이 됨 */
 face(ny,nz){return ease((ny*SUN.tan+nz*SUN.dz)/Math.hypot(1,SUN.tan,SUN.dz),0,.06)},
 /* 그 자리(cm)에 햇빛이 드는 정도. x: 가운데에서 오른쪽으로, y: 책상에서의 높이, z: 칠판에서의 거리. 해 쪽으로 선을 그어 150cm 옆 창문(창 두 개, 창살)을 지나는지 봄 */
 beam(x,y,z){if(!SUN.sun[0])return 0;const t=150-SUN.side*x,Y=y+t*SUN.tan,Z=z+t*SUN.dz,w=.6+t*.014;return(soft(Y,6,72,w)+soft(Y,77,128,w))*(soft(Z,14,42,w)+soft(Z,46,74,w)+soft(Z,92,120,w)+soft(Z,124,152,w))},
 /* 화면 값(0~255 세 개). E: 전구 빛(5W 바로 아래가 1), b: 햇빛이 드는 정도, x: 가운데에서 몇 cm(창가가 조금 더 밝음), o: 하늘빛이 안 가려진 정도 */
 /* k: 햇빛을 비스듬히 받아 약해진 정도. 그림자 가장자리만 붉어지지 않게, 그늘과 햇살의 화면 색을 먼저 정하고 그 사이를 b로 이음 */
 rgb(E,b,x,o=1,k=1){const g=1+.16*SUN.east*x/64,v=[0,1,2].map(i=>SUN.on*(PEAK*E*BULB[i]**2.2+ROOM*AIR[i]*o)+SUN.amb[i]*g*o),c=clip(v);if(!SUN.sun[0])return c.map(w=>255*tone(w));
  /* 둘 다 한계에 닿으면 햇살이 든 곳이 그늘보다 어두워질 수 있어, 그늘을 색조 그대로 줄여 햇살이 1.1배는 밝게 함(실제 차이가 그보다 작으면 실제만큼) */
  const t=v.map((w,i)=>w+SUN.sun[i]*k),s=clip(t),d=Math.min(1,LUM(s)/LUM(c)/Math.min(1.1,LUM(t)/LUM(v)));return c.map((w,i)=>255*tone(w*d+(s[i]-w*d)*b))},
 set(m){SUN.mode=NAME[m]?m:'auto';try{localStorage.setItem('blog-time',SUN.mode)}catch(e){}update()}};

/* 종이색: 밤에는 낮 색에 전구 빛의 0.95배를 곱한 색. 해가 뜨면 낮 색으로 감. 화면 전체가 같은 색(태블릿처럼) */
const PAPER={'--paper':['f2e4cd','fffdf8'],'--memo':['f2e0c1','fff8ea'],'--rule':['c8c1b6','e2d5bf'],'--gray':['dad3c6','e6eaf0']},hex=(s,i)=>parseInt(s.substr(i*2,2),16);
let last='';
function update(){
 const t=times()[SUN.mode],[al,az]=sunAt(t),key=SUN.mode+al.toFixed(2)+'/'+az.toFixed(3);if(key===last)return;last=key;
 /* 먼저 햇빛과 하늘빛의 밝기를 정하고, 아래에서 실제 색을 입힘. m: 지나는 공기의 양 */
 const h=Math.max(al,.1),m=1/(Math.sin(h*rad)+.50572*(h+6.07995)**-1.6364),raw=[.045,.095,.2].map(k=>Math.exp(-k*Math.min(m,16))),st=ease(al,.6,4)*(1-ease(al,24,34));
 const ex=Math.sin(az),wide=Math.max(.02,Math.abs(ex)),pm=(1-ex)/2;
 SUN.al=al;SUN.east=ex;SUN.side=ex<0?-1:1;SUN.tan=Math.tan(Math.max(al,.2)*rad)/wide;SUN.dz=-Math.cos(az)/wide;SUN.on=1-ease(al,1,5);
 SUN.sun=st>.004?raw.map(v=>(v/raw[0])**mix(.8,1.1,pm)*st*mix(1,.95,pm)*.95):[0,0,0];
 const sky=ease(al,-7,3)*.2+ease(al,1,24)*.78,w=ease(al,0,20),tw=[mix(.92,1.02,pm),mix(.95,.86,pm),mix(1.12,1.02,pm)];SUN.amb=tw.map((v,i)=>sky*mix(v,[1.02,1,.97][i],w));
 if(SUN.sun[0])SUN.sun=fit(sunlight(m),SUN.sun);if(sky>.001)SUN.amb=fit(skylight(al<6?mix(9000,7560,ease(al,-6,6)):7560+2750*(1-Math.exp((6-al)/37))),SUN.amb);
 /* 그늘이 화면 한계(1)를 넘으면 파랑만 잘려 초록빛이 됨. 햇살이 드는 동안은 색을 지키고 그만큼 어둡게, 해가 높아 하늘빛만 남으면 눈이 적응하듯 밝기를 지키고 흰빛으로 */
 const p=Math.max(...SUN.amb),L=LUM(SUN.amb),see=ease(st,0,.5);if(p>1)SUN.amb=SUN.amb.map(v=>mix(L+(v-L)*(1-L)/(p-L),v/p,see));
 const k=ease(al,-3,18),warm=(1-SUN.on)*(1-w);
 for(const n in PAPER)root.style.setProperty(n,'rgb('+[0,1,2].map(i=>Math.round(mix(hex(PAPER[n][0],i),hex(PAPER[n][1],i),k)*(1-warm*[0,.012,.05][i])))+')');
 /* --led: 스스로 빛나는 그래프(80cd/m²)를 전구 밑 분필(120cd/m²)에 견준 화면 값 */
 root.style.setProperty('--led',mix(1,.832,SUN.on).toFixed(3));
 root.setAttribute('data-lit','');root.toggleAttribute('data-bulb',SUN.on>.5);root.setAttribute('data-lamp',al<14?'night':'day');
 wood();mark();dispatchEvent(new Event('sunchange'))}

/* 편집 화면은 보안 설정(CSP)이 그림 주소를 막으므로 <canvas id="woodlight">에 바로 그림(<script data-canvas>) */
const direct='canvas' in document.currentScript.dataset;
/* 글 화면의 나무를 비추는 빛 그림(--woodlight). 전구는 화면 가운데(위에서 46%) 위 30cm, 15W. 화면에 고정되고 나무에만 곱함(assets/sun.css) */
const pic=document.createElement('canvas');let size='';
function wood(){
 const p=document.createElement('div');p.style.cssText='position:fixed;top:0;visibility:hidden;height:100vh;height:100lvh';root.append(p);const H=p.offsetHeight||innerHeight,W=root.clientWidth||innerWidth;p.remove();size=W+'x'+H;
 const cm=Math.min(320,Math.max(160,W*.18+90))/30,n=SUN.sun[0]?240:96,k=Math.max(8,Math.min(300,Math.round(n*H/W))),g=pic.getContext('2d');pic.width=n;pic.height=k;const d=g.createImageData(n,k);
 for(let j=0,o=0;j<k;j++)for(let i=0;i<n;i++,o+=4){const x=((i+.5)/n-.5)*W/cm,y=((j+.5)/k-.46)*H/cm;d.data.set(SUN.rgb(3*(1+(x*x+y*y)/900)**-1.5,SUN.beam(x,0,y+34),x),o);d.data[o+3]=255}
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
