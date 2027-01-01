/* 시간대 불빛. 블로그(_includes/head/custom.html)와 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   자동: 지금 서울의 해 높이대로. 낮·밤, 슬라이더로 정한 시각(자정부터 센 분): 스탠드 단추에서 고른 것(blog-time에 기억).
   날씨: 자동(지금 서울의 날씨, '내 위치 날씨'를 켜면 그곳의 날씨)·맑음·흐림·비·눈. 같은 단추에서 고름(blog-weather에 기억, 처음에는 자동). 칠판과 책상이 보이는 홈에만 넣고, 글과 목록 화면은 늘 맑음. 빛만 여기서 바꾸고, 떨어지는 비와 눈은 assets/weather.js가 그림
   화면이 그려지기 전에 색이 정해지도록 <head>에서 부름. 책상과 칠판(assets/desk.js)은 window.SUN의 값을 쓰고, 바뀔 때마다 sunchange를 받아 다시 그림
   <html>에 붙이는 것 - data-lit: 빛을 계산하는 중, data-bulb: 전구가 켜짐, data-sky: 날씨, data-lamp: 종이가 누르스름하면 night, 거의 하야면 day(글 속 시뮬레이터 색도 이것을 따름) */
{
const root=document.documentElement,rad=Math.PI/180,mix=(a,b,k)=>a+(b-a)*k,ease=(v,a,b)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k)};
/* 서울(북위 37.57도, 동경 126.98도)의 시각(분)으로 구한 해 높이(도, NOAA 근사식)와 방위(라디안. 북 0, 동 π/2, 남 π) */
const kst=()=>new Date(Date.now()+9*36e5),now=()=>{const d=kst();return d.getUTCHours()*60+d.getUTCMinutes()},
 day=()=>{const d=kst();return Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5)};
const sunAt=m=>{const g=2*Math.PI/365*(day()-1+(m/60-21)/24),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),
 de=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),ha=((m+eq+4*126.98-540)/4-180)*rad,la=37.57*rad;
 return[Math.asin(Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(ha))/rad,Math.atan2(-Math.cos(de)*Math.sin(ha),Math.cos(la)*Math.sin(de)-Math.sin(la)*Math.cos(de)*Math.cos(ha))]};
const cross=(a,b)=>{const up=sunAt(b)[0]>sunAt(a)[0];for(let i=0;i<20;i++){const m=(a+b)/2;if((sunAt(m)[0]>-.833)===up)b=m;else a=m}return a};
/* 칠판이 남쪽에서 서쪽으로 돌아간 각도(라디안). 춘분부터 추분까지(해가 정동보다 북쪽에서 뜰 때)는 남쪽만 보면 낮에 해가 칠판 뒤로 가 버림. 그래서 칠판을 옆으로 늘린 선이 오전에는 해가 뜬 자리, 해가 정남을 지난 뒤에는 해가 질 자리를 가리키게 함
   (뜨고 짐은 해의 위쪽 끝이 지평선에 닿을 때). 나머지 반년은 남쪽을 봄 */
const turn=az=>{const r=sunAt(cross(180,720))[1];if(r>=Math.PI/2)return 0;return Math.sin(az)>=0?r-Math.PI/2:sunAt(cross(780,1300))[1]+Math.PI/2};
/* rise, set: 해 뜨고 지는 시각. dawn, dusk: 전에 있던 일출·일몰 단추의 시각(예전에 고른 사람의 기억을 시각으로 바꿀 때만 씀) */
const snap=v=>Math.round(v/5)*5,times=()=>{const r=cross(180,720),s=cross(780,1300);return{rise:r,set:s,auto:now(),dawn:snap(r+40),day:snap((r+s)/2),dusk:snap(s-40),night:1260}};
const NAME={auto:'자동',day:'낮',night:'밤'},SKIES={auto:'자동',clear:'맑음',cloud:'흐림',rain:'비',snow:'눈'},
 /* 날씨마다 [낮의 밝기, 빛의 색, 전구를 켜는 정도, 종이가 하얀 정도]. 구름이 해를 가려 햇살과 또렷한 그림자가 없음. 보기 편하게 정한 값(비 오는 낮에는 전구를 켜 아늑하게) */
 DULL={cloud:[.93,[.98,1,1.04],0,.9],rain:[.46,[.92,1,1.1],.6,.5],snow:[.9,[.97,1,1.06],0,.95]},clock=m=>(m<720?'오전 ':'오후 ')+(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0');

/* PEAK: 5W 전구가 30cm 위에 있을 때의 밝기, ROOM: 방 안의 은은한 빛, BULB: 5400K 빛의 색(플랑크 공식에서 나온 그대로). 화면 값은 빛의 양의 1/2.2제곱 */
const PEAK=1.035,ROOM=.065,BULB=[1,.949,.87],AIR=[.75,.95,1],tone=v=>Math.min(1,v)**(1/2.2);
/* v가 a와 b 사이면 1. 가리는 것이 멀수록 그림자 가장자리가 흐려짐(w) */
const soft=(v,a,b,w)=>{const f=t=>t<=-w?0:t>=w?1:.5+t/w*(.75-.25*(t/w)**2);return f(v-a)*f(b-v)};
const LUM=c=>.2126*c[0]+.7152*c[1]+.0722*c[2];
/* 아주 맑은 날(먼지 1µm 두께 0.04, 오존 300DU) 해 높이마다의 빛. 하늘 스펙트럼 시뮬레이터(둥근 지구의 대기에서 380~780nm를 여러 번 산란까지 계산)에서 뽑음
   하늘빛 색은 해가 11도보다 낮으면 실제로 잰 값에 맞춤(Spitschan 외 2016, 2014년 7월 미국 동부의 시골과 도시에서 바닥에 오는 빛을 19번 잰 것의 가운뎃값. 2도 위에서는 섞인 직사광을 뺀 나머지). 계산보다 더 푸름
   햇살의 세기는 해가 20도보다 낮을 때 먼지가 0.035만큼 더 있는 것으로 봄(합쳐서 0.075, 겨울의 맑은 날). 조명 기준(IES)의 맑은 하늘 식과 햇살 대 하늘빛의 비가 거의 같음
   [해 높이(도, 대기 굴절 전), 햇살 색(선형 RGB, 휘도 1), 하늘빛 색(하늘 전체에서 바닥에 오는 빛), 햇살(해를 마주 본 면, klx), 하늘빛(바닥, klx)] */
const SKY=[
 [-6,4.704,0,0,0.476,1.008,2.462,0,0.00544],
 [-4,4.704,0,0,0.511,1.028,2.159,0,0.0475],
 [-2.5,4.704,0,0,0.563,1.035,1.942,0,0.187],
 [-1.5,4.704,0,0,0.591,1.038,1.83,0,0.463],
 [-0.8,4.704,0,0,0.62,1.038,1.746,8.449e-05,0.8],
 [0,3.587,0.3319,0,0.665,1.035,1.637,0.02385,1.1],
 [0.7,2.943,0.5233,0,0.704,1.033,1.546,0.1957,1.41],
 [1.5,2.497,0.656,0,0.743,1.03,1.459,0.8528,1.82],
 [2.5,2.149,0.757,0.02324,0.782,1.026,1.38,2.69,2.39],
 [4,1.832,0.8388,0.1484,0.804,1.026,1.318,7.519,3.29],
 [6,1.606,0.892,0.284,0.803,1.027,1.31,16.2,4.46],
 [8,1.48,0.9192,0.3866,0.824,1.02,1.316,25.63,5.52],
 [11,1.373,0.94,0.495,0.851,1.01,1.338,39.3,6.9],
 [15,1.315,0.95,0.5691,0.838,1.01,1.381,56.88,8.43],
 [20,1.27,0.957,0.631,0.828,1.009,1.419,72.8,9.96],
 [27,1.224,0.964,0.7,0.818,1.008,1.456,84.1,11.6],
 [36,1.193,0.968,0.752,0.81,1.007,1.489,93.2,13.1],
 [50,1.169,0.97,0.796,0.802,1.006,1.522,101,14.7],
 [76,1.153,0.972,0.828,0.795,1.005,1.55,107,16.1]],
 air=al=>{const n=SKY.length-1;let i=0;while(i<n-1&&SKY[i+1][0]<al)i++;const a=SKY[i],b=SKY[i+1],k=Math.max(0,Math.min(1,(al-a[0])/(b[0]-a[0])));return a.map((v,j)=>v+(b[j]-v)*k)};
/* 칠판처럼 남쪽을 보고 서 있는 면에 오는 하늘빛(klx, 선형 RGB). 누운 면과 달리 해 쪽 지평선의 노을빛을 많이 받아 더 따뜻함. 하늘 스펙트럼 시뮬레이터로 하늘을 천여 방향으로 나눠 더하고, 바닥에서 잰 색과의 차이를 반만 옮김
   [해 높이, 그리고 해가 면의 정면에서 옆으로 0, 40, 80, 120, 160도 비켜 있을 때의 RGB] */
const WALL=[
 [-6,0.00502,0.00689,0.0114,0.0042,0.00591,0.0101,0.0025,0.00386,0.00739,0.00132,0.0024,0.00537,0.000957,0.00193,0.00464],
 [-4,0.0325,0.0447,0.0728,0.0283,0.0397,0.0663,0.0197,0.0294,0.0529,0.0135,0.0218,0.043,0.0114,0.0191,0.0393],
 [-2.5,0.114,0.15,0.227,0.103,0.137,0.211,0.0805,0.111,0.18,0.0665,0.0937,0.16,0.0635,0.0894,0.156],
 [-1.5,0.285,0.35,0.497,0.258,0.323,0.467,0.207,0.273,0.413,0.183,0.246,0.384,0.185,0.246,0.384],
 [-0.8,0.543,0.601,0.8,0.487,0.556,0.756,0.375,0.473,0.678,0.332,0.438,0.645,0.341,0.446,0.653],
 [0,0.92,0.861,1.03,0.804,0.791,0.975,0.561,0.658,0.882,0.471,0.611,0.85,0.487,0.629,0.869],
 [0.7,1.46,1.18,1.24,1.25,1.07,1.18,0.784,0.858,1.08,0.612,0.787,1.05,0.633,0.817,1.08],
 [1.5,2.41,1.73,1.55,2.01,1.54,1.47,1.13,1.14,1.33,0.789,1,1.3,0.809,1.04,1.34],
 [2.5,4.04,2.72,2.03,3.31,2.36,1.9,1.65,1.56,1.67,1.01,1.28,1.61,1.03,1.32,1.67],
 [4,6.76,4.72,3.06,5.46,3.97,2.8,2.48,2.31,2.27,1.32,1.68,2.1,1.32,1.73,2.17],
 [6,10.1,7.75,5.04,8.12,6.4,4.46,3.47,3.32,3.19,1.65,2.15,2.74,1.62,2.18,2.81],
 [8,13.1,10.5,7.33,10.4,8.61,6.34,4.32,4.21,4.12,1.94,2.51,3.29,1.88,2.51,3.36],
 [11,16.2,13.8,10.7,12.9,11.2,9.08,5.29,5.25,5.4,2.27,2.92,3.98,2.18,2.89,4.02],
 [15,18.7,16.4,13.6,14.9,13.3,11.4,6.19,6.17,6.46,2.65,3.31,4.49,2.51,3.23,4.48],
 [20,19.2,17.8,16.4,15.3,14.5,13.7,6.56,6.83,7.63,2.92,3.67,5.13,2.72,3.53,5.05],
 [30,17.1,17.2,18,13.9,14.1,15.2,6.54,7.21,8.81,3.28,4.15,5.99,3,3.9,5.77],
 [45,13.1,14.1,16.5,10.9,11.9,14.3,6.14,7.11,9.39,3.72,4.69,6.89,3.35,4.32,6.49],
 [76,7.01,8.22,11.2,6.52,7.71,10.6,5.49,6.63,9.39,4.67,5.77,8.42,4.31,5.39,7.98]],
 wall=(al,az)=>{let i=0;while(i<WALL.length-2&&WALL[i+1][0]<al)i++;const a=WALL[i],b=WALL[i+1],k=Math.max(0,Math.min(1,(al-a[0])/(b[0]-a[0]))),d=Math.acos(-Math.cos(az))/rad/40,j=Math.min(3,Math.floor(d)),u=Math.min(1,d-j),v=(r,c)=>r[1+j*3+c]*(1-u)+r[4+j*3+c]*u;return[0,1,2].map(c=>v(a,c)+(v(b,c)-v(a,c))*k)};
/* 눈이 밝기에 익는 정도(Krawczyk 외 2005): 둘레의 평균 밝기(cd/m²)가 v일 때 화면을 얼마나 밝게 보일지. 노을은 한낮보다 실제로 20배쯤 어두워도 눈에는 조금만 어두워 보임 */
const eye=v=>1.03-2/(2+Math.log10(v+1)),view=(dir,dif)=>1.05*Math.min(1,eye(57*(dif+.5*dir))/eye(3400));
/* 화면 한계(1)를 넘은 색은 셋을 같은 비율로 줄임. 밝기는 실제와 달라도 색조는 실제 그대로 남음 */
const clip=c=>{const p=Math.max(1,...c);return c.map(v=>v/p)};
/* 눈의 색 적응: 눈은 둘레 빛의 평균 색을 흰색으로 느끼도록 원추세포(긴, 중간, 짧은 파장) 셋의 감도를 따로 바꿈(폰 크리스). 낮, 노을, 밤, 모든 날씨에 늘 적용.
   RGB를 원추세포의 반응으로 바꾸고(CONE, CAT16 행렬), 셋을 저마다 몇 배 한 뒤 RGB로 되돌림(BACK). 화면의 흰색은 D65.
   w: 눈이 익은 빛(선형 RGB), la: 눈이 익은 밝기(cd/m²). D: 적응하는 정도(CIECAM02, 0~1). 어두울수록 덜 적응해 빛의 색이 조금 남음 */
const CONE=[[0.30279,0.60233,0.07043],[0.15381,0.77731,0.08535],[0.02798,0.14787,0.90892]],BACK=[[5.44616,-4.21516,-0.02621],[-1.07849,2.14460,-0.11780],[0.00780,-0.21914,1.12018]],
 mul=(m,c)=>m.map(r=>r[0]*c[0]+r[1]*c[1]+r[2]*c[2]),white=mul(CONE,[1,1,1]),fit=la=>1-Math.exp(-(la+42)/92)/3.6;
let gain=[1,1,1];const adapt=c=>{const l=mul(CONE,c);return mul(BACK,l.map((v,i)=>v*gain[i])).map(v=>Math.max(0,v))};
const SUN=window.SUN={mode:'auto',sky:'clear',pick:'auto',
 /* 전구 밝기(W). watt: 홈 책상의 둥근 전구, post: 글 화면의 나무를 비추는 전구(종이와 글, 시뮬레이터는 그대로). 둘은 따로 담아 둠 */
 watt:5,setWatt(v){SUN.watt=watts(v,'watt')??5;see();try{localStorage.setItem('blog-watt',SUN.watt)}catch(e){}mark();dispatchEvent(new Event('sunchange'))},
 post:15,setPost(v){SUN.post=watts(v,'post')??15;see();try{localStorage.setItem('blog-post-watt',SUN.post)}catch(e){}wood();mark()},
 /* 칠판은 남쪽을 봄(봄과 여름에는 turn만큼 돌아감). 해는 아침에 오른쪽, 한낮에 등 뒤, 저녁에 왼쪽에 있음.
    side: 해가 있는 쪽(1 오른쪽, -1 왼쪽), 해 쪽으로 옆으로 1cm 갈 때 tan만큼 위로, dz만큼 칠판에서 멀어짐(해가 칠판 뒤에 있으면 -)
    face: 방향이 (0, ny, nz)인 면이 해를 마주 보는 정도(코사인. 등지면 0) */
 face(ny,nz){return Math.max(0,(ny*SUN.tan+nz*SUN.dz)/Math.hypot(1,SUN.tan,SUN.dz))},
 /* 전구 높이 30cm가 몇 픽셀인지. 책 너비를 어느 화면에서나 15cm로 봄 */
 lamp(){const s=document.querySelector('.slot');return 2*(s?.offsetWidth||(innerWidth>600?146:Math.min(124,innerWidth*.32)))},
 /* 그 자리(cm)에 햇빛이 드는 정도. x: 가운데에서 오른쪽으로, y: 칠판 아래 끝에서의 높이, z: 칠판에서의 거리.
    창문과 벽이 없는 바깥이라 해가 칠판 뒤에 있어 칠판에 가릴 때만 그늘. 위 나무판 밑의 그림자는 계산하지 않고 .header의 box-shadow(custom.html)로만 그림. shelf: 칠판 너비 w와 높이 h(cm). desk.js가 정함 */
 beam(x,y,z){if(!SUN.sun[0])return 0;const s=SUN.shelf;if(!s||SUN.dz>=0)return 1;
  const q=z/-SUN.dz,w=.3+.006*q*Math.hypot(1,SUN.tan,SUN.dz);return 1-soft(y+q*SUN.tan,-60,s.h+2,w)*soft(x+SUN.side*q,-s.w/2,s.w/2,w)},
 /* 화면 값(0~255 세 개). E: 전구 빛(5W 바로 아래가 1), b: 햇빛이 드는 정도, o: 하늘빛이 안 가려진 정도,
    k: 햇빛을 비스듬히 받아 약해진 정도. 그림자 가장자리만 붉어지지 않게, 그늘과 햇살의 화면 색을 먼저 정하고 그 사이를 b로 이음 */
 rgb(E,b,o=1,k=1){const u=[0,1,2].map(i=>SUN.on*(PEAK*E*BULB[i]**2.2+ROOM*AIR[i]*o)+SUN.amb[i]*o),v=adapt(u),c=clip(v);if(!SUN.sun[0])return c.map(w=>255*tone(w));
  /* 둘 다 한계에 닿으면 햇살이 든 곳이 그늘보다 어두워질 수 있어, 그늘을 색조 그대로 줄여 햇살이 1.1배는 밝게 함(실제 차이가 그보다 작으면 실제만큼) */
  const t=adapt(u.map((w,i)=>w+SUN.sun[i]*k)),s=clip(t),d=Math.min(1,LUM(s)/LUM(c)/Math.min(1.1,LUM(t)/LUM(v)));return c.map((w,i)=>255*tone(w*d+(s[i]-w*d)*b))},
 set(m){SUN.mode=mode(m)||'auto';try{localStorage.setItem('blog-time',SUN.mode)}catch(e){}update()},
 setSky(k){SUN.pick=SKIES[k]?k:'auto';try{localStorage.setItem('blog-weather',SUN.pick)}catch(e){}update()}};

/* 종이색: 아래 밤 색은 낮 색에 전구 빛의 0.95배를 곱한 색이고, 화면에는 색 적응(see)을 거쳐 나감. 해가 뜨면 낮 색으로 감. 화면 전체가 같은 색(태블릿처럼) */
const PAPER={'--paper':['f2e4cd','fffdf8'],'--memo':['f2e0c1','fff8ea'],'--rule':['c8c1b6','e2d5bf'],'--gray':['dad3c6','e6eaf0']},hex=(s,i)=>parseInt(s.substr(i*2,2),16);
/* 날씨를 넣는 화면인지. 블로그는 홈, 편집 화면은 칠판과 책상(#room)이 보일 때만. pick: 고른 날씨, sky: 지금 화면의 날씨 */
const home=()=>root.dataset.page?root.dataset.page==='home':!!document.getElementById('room')?.offsetHeight;
/* 고를 수 있는 밝기: 책상은 15W, 글은 20W까지 */
const MAX={watt:15,post:20},watts=(v,k)=>/^\d{1,2}$/.test(v)&&+v<=MAX[k]?+v:null;
/* 고른 시각: 이름이거나 분(0~1439). 옛 이름은 분으로 바꿈 */
const mode=m=>NAME[m]?m:m==='dawn'||m==='dusk'?String(times()[m]):/^\d{1,4}$/.test(m)&&+m<1440?String(+m):'';
/* 자동 날씨: 지금 날씨 번호(WMO)와 구름 양(%)을 Open-Meteo에서 받음. 예보 모델 넷(일본, 유럽, 독일, 미국)의 값을 모아 정하고(vote), 실패하면 모델을 정하지 않고 한 번 더 물음. 지금 비나 눈이 오는지는 레이더(radar)를 먼저 믿음. 기상청 모델(kma_seamless)은 2026년 3월부터 Open-Meteo에서 갱신이 멈춰 쓰지 않음. 10분에 한 번만(앱을 열 때는 3분) 묻고 blog-weather-now7에 담아 둠. 3시간이 지난 것은 쓰지 않고, 모르면 맑음.
   번호: 0~2 맑음(구름 조금. 다만 구름이 80% 이상이면 흐림), 3 흐림, 45~48 안개, 51~67·80~82 비, 71~77·85~86 눈, 95~99 뇌우 */
const FROM=models=>{const[a,b]=(place||'37.57,126.98').split(',');return`https://api.open-meteo.com/v1/forecast?latitude=${a}&longitude=${b}&hourly=weather_code,cloud_cover,temperature_2m&forecast_hours=2${models}`},
 kind=(n,c)=>n>=71&&n<=77||n===85||n===86?'snow':n>=51?'rain':n>=3||c>=80?'cloud':'clear';
/* current=는 모델을 여럿 적어도 하나만 돌려주므로 hourly=로 모델마다 두 시간 값(지금 시각의 정시와 다음 정시)을 받음. 비·눈은 앞 한 시간의 것이라 둘 중 하나라도 오면 오는 것으로 봄.
   모델의 절반 이상이 비나 눈이라고 하면 그중 많은 쪽(비라고 해도 기온이 2도 이하면 눈), 아니면 (비와 눈까지 합쳐) 절반 이상이 흐림일 때 흐림 */
const read=h=>Object.keys(h).filter(k=>k.startsWith('weather_code')).flatMap(k=>{const c=h[k.replace('weather_code','cloud_cover')]||[],t=h[k.replace('weather_code','temperature_2m')]||[],v=h[k].flatMap((n,i)=>{if(!Number.isFinite(n))return[];const w=kind(n,c[i]);return[w==='rain'&&Number.isFinite(t[i])&&t[i]<=2?'snow':w]});return v.length?[v.includes('snow')?'snow':v.includes('rain')?'rain':v[0]]:[]});
/* 모델 기온의 가운데값이 2도 이하인가 */
const cold=h=>{const t=Object.keys(h).filter(k=>k.startsWith('temperature_2m')).map(k=>h[k][0]).filter(Number.isFinite).sort((x,y)=>x-y);return t.length>0&&t[t.length>>1]<=2};
const vote=k=>{const n=t=>k.filter(x=>x===t).length,wet=n('rain')+n('snow'),half=k.length/2;return wet>=half?n('snow')>=n('rain')?'snow':'rain':wet+n('cloud')>=half?'cloud':'clear'};
/* 레이더(RainViewer가 모아 주는 기상청 레이더, 10분마다): 지금 비나 눈이 실제로 떨어지는지. 약 300km짜리 지도 조각을 통째로 받아 그 안에서 내 자리 둘레 6km를 봄(서비스는 내 자리를 모름).
   색표 2번: 눈은 파랑이 255이고 빨강이 210 아래, 투명도가 세기. 눈은 5dBZ, 비는 10dBZ부터 셈. 둘레의 넷 중 하나 이상이면 오는 것, 거의 없으면 안 오는 것('no'), 사이거나 못 받으면 '' */
const radar=async p=>{try{const[a,b]=(p||'37.57,126.98').split(',').map(Number),g=u=>fetch(u,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout?.(8000)}).then(r=>{if(!r.ok)throw 0;return r}),d=await(await g('https://api.rainviewer.com/public/weather-maps.json')).json(),f=d.radar.past.at(-1);
 if(Date.now()/1000-f.time>2400||!/^https:\/\/[\w.-]+\.rainviewer\.com$/.test(d.host))return'';
 const n=128,x=(b+180)/360*n,y=(1-Math.asinh(Math.tan(a*Math.PI/180))/Math.PI)/2*n,X=Math.floor(x),Y=Math.floor(y),im=await createImageBitmap(await(await g(`${d.host}${f.path}/256/7/${X}/${Y}/2/0_1.png`)).blob()),c=document.createElement('canvas');c.width=c.height=256;
 const t=c.getContext('2d',{willReadFrequently:true});t.drawImage(im,0,0,256,256);const l=Math.max(0,Math.min(243,Math.floor((x-X)*256)-6)),u=Math.max(0,Math.min(243,Math.floor((y-Y)*256)-6)),q=t.getImageData(l,u,13,13).data;let snow=0,rain=0;
 for(let i=0;i<q.length;i+=4){const w=q[i+2]>=248&&q[i]<212;if(w&&q[i+3]>=185)snow++;else if(!w&&q[i+3]>=145)rain++}
 const all=q.length/4,wet=snow+rain;return wet>=all/4?snow>=wet*.3?'snow':'rain':wet<all*.05&&a>33&&a<38.7&&b>124.5&&b<131?'no':''}catch(e){return''}};
let live=null,asked=0,lost=false,job=null,soon=false; /* soon: 앱을 막 열어 책상이 나오기를 기다리는 중(SUN.ready) */
/* 내 위치: 단추를 눌렀을 때만 물어봄. 약 10km 단위로 뭉뚱그려(소수 한 자리) 이 기기의 blog-place에만 담고, 날씨를 물을 때만 보냄. 비어 있으면 서울 */
let place='',finding=false,nope='';const spot=v=>/^-?\d{1,2}\.\d,-?\d{1,3}\.\d$/.test(v||'')?v:'';
const hear=s=>{try{const v=JSON.parse(s);if(v&&DULL[v.k]||v?.k==='clear')live=v}catch(e){}},real=()=>live&&(live.p||'')===place&&Math.abs(Date.now()-live.at)<108e5?live.k:'';
function ask(){
 if(SUN.pick!=='auto'||document.hidden||!(soon||home())||Date.now()-asked<(soon?6e4:3e5)||real()&&Math.abs(Date.now()-live.at)<(soon?18e4:6e5))return;asked=Date.now();const p=place;
 /* 이미 허용한 곳에서는 조용히 위치를 다시 봄(다시 묻지 않음) */
 if(p)try{navigator.permissions.query({name:'geolocation'}).then(s=>{if(s.state==='granted'&&place)locate()}).catch(()=>{})}catch(e){}
 const get=models=>fetch(FROM(models),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout?.(7000)}).then(r=>r.json()).then(d=>{const v=read(d.hourly);if(!v.length)throw 0;return{k:vote(v),cold:cold(d.hourly)}});
 /* 레이더가 먼저, 레이더로 모르면 예보. 레이더가 비라고 해도 추우면 눈, 안 온다고 하면 예보의 비·눈은 흐림으로 */
 job=Promise.all([get('&models=jma_seamless,ecmwf_ifs025,icon_seamless,gfs_seamless').catch(()=>get('')).catch(()=>null),radar(p)]).then(([m,r])=>{const dry=!r||r==='no';if(!m&&dry)throw 0;
  const k=dry?r&&/rain|snow/.test(m.k)?'cloud':m.k:r==='rain'&&m?.cold?'snow':r;if(p!==place)return;
  live={k,at:Date.now(),p};lost=false;try{localStorage.setItem('blog-weather-now7',JSON.stringify(live))}catch(e){}update()}).catch(()=>{if(p===place){lost=true;mark();
  /* 못 받으면 30초 뒤에 다시 물음 */
  asked=Date.now()-27e4;setTimeout(update,31e3)}})}
/* 앱(diary.html, edit.html)이 책상을 보여 주기 전에 기다림: 시각은 바로 맞추고, 날씨(와 내 위치)를 받는 중이면 다 받거나 못 받을 때까지. 3분 안에 받은 날씨가 있거나 날씨를 직접 골랐으면 바로 끝남. 인터넷이 느려도 ms보다 오래 기다리지 않음 */
SUN.ready=(ms=5000)=>{soon=true;const nap=t=>new Promise(r=>setTimeout(r,t)),done=(async()=>{
  /* 앱을 막 켠 순간에는 화면이 아직 숨은 것으로 나올 수 있음 */
  while(document.hidden)await nap(60);update();ask();
  for(let j=null;j!==job||finding;){j=job;await j;if(finding)await nap(60)}})();
 return Promise.race([done,nap(ms)]).then(()=>{soon=false})};
function settle(v){if(v===place)return mark();place=v;asked=0;lost=false;try{v?localStorage.setItem('blog-place',v):localStorage.removeItem('blog-place')}catch(e){}update()}
function locate(){
 if(finding)return;if(!navigator.geolocation){nope='쓸 수 없음';return mark()}finding=true;nope='';mark();
 navigator.geolocation.getCurrentPosition(p=>{finding=false;settle(p.coords.latitude.toFixed(1)+','+p.coords.longitude.toFixed(1))},
  e=>{finding=false;if(!place)nope=e.code===1?'허용 안 됨':'못 찾음';mark()},{maximumAge:18e5,timeout:15e3})}
/* 꺼져 있으면 위치를 물어 켜고, 켜져 있으면 끄고 담아 둔 위치를 지움 */
function here(){if(finding)return;const on=place&&SUN.pick==='auto';SUN.setSky('auto');if(on)settle('');else if(!place)locate()}
let last='',day01=0,low=0,lux=0,part=0;
/* 지금 눈이 익은 빛을 정하고(햇빛은 둘레의 바닥이 받는 만큼, 곧 해 높이의 사인(part)만큼 섞음. 그래서 한낮에는 햇빛이 하얘지고, 바닥에 해가 스치기만 하는 노을에는 하늘빛에 익어 햇살이 붉게 남음. 전구는 화면의 절반쯤에 닿는 것으로 봄) 종이색도 맞춤. lux: 낮의 둘레 밝기, 0이면 밤이라 전구에서 셈(화면 값 1이 400lx). 물체의 평균 반사율은 20% */
function see(){
 const w=(home()?SUN.watt:SUN.post)/5,W=[0,1,2].map(i=>SUN.amb[i]+part*SUN.sun[i]+SUN.on*(.5*PEAK*w*BULB[i]**2.2+ROOM*AIR[i])),Y=LUM(W),D=fit(.2/Math.PI*(lux||400*Y)),
  to=c=>mul(CONE,c).map((v,i)=>D*LUM(c)*white[i]/v+1-D),lamp=BULB.map(v=>v**2.2);
 /* 밤의 종이는 늘 전구 빛 아래 있는 것으로 봄 */
 gain=to(lamp);const b=clip(adapt(lamp)).map((v,i)=>tone(v)/BULB[i]);gain=to(W);
 /* 밤의 종이색은 전구 빛을 적응한 눈으로 본 색(b)으로 바꿈. 해가 낮을 때의 노란 기도 적응하지 못한 만큼만 남김 */
 const p=Math.max(...b.map((v,i)=>v*BULB[i])),warm=low*(1-D);
 for(const n in PAPER)root.style.setProperty(n,'rgb('+[0,1,2].map(i=>Math.round(mix(Math.min(255,hex(PAPER[n][0],i)*b[i]/p),hex(PAPER[n][1],i),day01)*(1-warm*[0,.012,.05][i])))+')')}
function update(){
 ask();SUN.sky=!home()?'clear':SUN.pick==='auto'?real()||(live&&Math.abs(Date.now()-live.at)<108e5?live.k:'clear'):SUN.pick; /* 자리가 바뀌어 새로 받는 동안에는 앞의 날씨를 그대로 둠 */
 const t=times()[SUN.mode]??+SUN.mode,[al,az0]=sunAt(t),az=az0-turn(az0),key=SUN.mode+SUN.sky+al.toFixed(2)+'/'+az.toFixed(3);if(key===last)return mark();last=key;
 const ex=Math.sin(az),wide=Math.max(.02,Math.abs(ex));
 SUN.al=al;SUN.side=ex<0?-1:1;SUN.tan=Math.tan(Math.max(al,.2)*rad)/wide;SUN.dz=-Math.cos(az)/wide;
 /* 전구는 서울의 가로등처럼 해가 지고 15분쯤 뒤부터 뜨기 15분쯤 전까지 켬(-3.5도) */
 SUN.on=al<-3.5?1:0;
 SUN.sun=[0,0,0];
 /* dir: 해를 마주 본 면에 닿는 햇빛, soft3, dif: 서 있는 면에 오는 하늘빛(wall)과 땅에서 되비친 빛(klx).
    lv: 햇빛이 닿은 칠판에 놓인 흰 면의 화면 밝기(view). 눈은 눈앞에 보이는 면의 밝기에 익으므로, 해를 마주 본 면이 아니라 칠판이 해를 비스듬히 받는 만큼(face)을 기준으로 삼음. 그래서 해가 높은 여름 한낮에도 어둡지 않음. 햇빛과 그늘의 비는 실제 그대로. 전구가 켜진 뒤에는 전구 바로 아래(5W, 30cm에서 0.4klx)를 1로 보고 하늘빛을 그 비율대로 더함(글씨가 바래지 않게 .4까지) */
 /* gone: 표는 -6도까지라, 그 아래에서는 하늘빛을 1도마다 약 1/3로 줄임(맑은 날 바닥의 밝기가 -6도 약 5lx에서 -12도 약 0.008lx가 되는 비율). 한밤중에는 하늘빛이 없음 */
 const gone=10**(-.47*Math.max(0,-6-al)),c=air(al),up=Math.sin(Math.max(al,0)*rad),dir=c[7],
  soft3=wall(al,az).map((v,i)=>v+.1*(c[4+i]*c[8]+c[1+i]*c[7]*up)).map(v=>v*gone),dif=LUM(soft3),lv=SUN.on?Math.min(.4,2.6*dif):view(dir,dif),q=lv/(dir*SUN.face(0,1)+dif);
 SUN.amb=soft3.map(v=>v*q);if(q*dir>.0005)SUN.sun=c.slice(1,4).map(v=>v*q*dir);
 const dull=DULL[SUN.sky];if(dull){SUN.sun=[0,0,0];SUN.on=Math.max(SUN.on,dull[2]);SUN.amb=dull[1].map(v=>v*lv*dull[0])}
 day01=ease(al,-3,18)*(dull?dull[3]:1);low=(1-SUN.on)*(1-ease(al,0,20));part=up;lux=al<-3.5?0:1000*(dif+up*dir);see();
 /* --led: 스스로 빛나는 그래프(80cd/m²)를 전구 밑 분필(120cd/m²)에 견준 화면 값 */
 root.style.setProperty('--led',mix(1,.832,SUN.on).toFixed(3));
 /* --snow: 쌓인 눈의 색 */
 root.style.setProperty('--snow','rgb('+SUN.rgb(.45,0,1,0).map(v=>Math.round(v*.98))+')');root.setAttribute('data-sky',SUN.sky);
 root.setAttribute('data-lit','');root.toggleAttribute('data-bulb',SUN.on>.5);root.setAttribute('data-lamp',al<14?'night':'day');
 wood();mark();dispatchEvent(new Event('sunchange'))}

/* 편집 화면은 보안 설정(CSP)이 그림 주소를 막으므로 <canvas id="woodlight">에 바로 그림(<script data-canvas>) */
const direct='canvas' in document.currentScript.dataset;
/* 글 화면의 나무를 비추는 빛 그림(--woodlight). 전구는 화면 가운데(위에서 46%) 위 30cm, SUN.post와트. 화면에 고정되고 나무에만 곱함(assets/sun.css). 햇빛은 홈의 2D 책상과 같은 밝기 */
const pic=document.createElement('canvas');let size='';
function wood(){
 const p=document.createElement('div');p.style.cssText='position:fixed;top:0;visibility:hidden;height:100vh;height:100lvh';root.append(p);const L=p.offsetHeight||innerHeight,H=Math.max(L,innerHeight),W=root.clientWidth||innerWidth;p.remove();size=W+'x'+H;
 /* --ih: 아이패드가 화면 높이(100lvh)를 실제보다 짧게 셀 때(위에 주소 줄이 끼어든 때)만 진짜 높이. 책상과 빛이 화면 끝까지 닿게 함 */
 root.style.setProperty('--ih',innerHeight>L+1?innerHeight+'px':'0px');
 const cm=SUN.lamp()/30,n=96,k=Math.max(8,Math.min(300,Math.round(n*H/W))),g=pic.getContext('2d');pic.width=n;pic.height=k;const d=g.createImageData(n,k);
 for(let j=0,o=0;j<k;j++)for(let i=0;i<n;i++,o+=4){const x=((i+.5)/n-.5)*W/cm,y=((j+.5)/k-.46)*H/cm;d.data.set(SUN.rgb(SUN.post/5*(1+(x*x+y*y)/900)**-1.5,1,1,SUN.face(0,1)),o);d.data[o+3]=255}
 g.putImageData(d,0,0);if(direct)SUN.paint();else root.style.setProperty('--woodlight','url('+pic.toDataURL()+')')}
SUN.paint=()=>{const c=document.getElementById('woodlight');if(c){c.width=pic.width;c.height=pic.height;c.getContext('2d').drawImage(pic,0,0)}};

/* 시각 슬라이더: 원은 늘 손가락 바로 밑에 있음. 옆으로 밀면 5분씩(1픽셀에 5분이 안 되게 sun.css에서 폭을 넓힘), 누른 채 위아래로 12픽셀 넘게 움직이면 거기서부터 1분씩(위가 나중, 4픽셀에 1분이라 원은 거의 안 움직임) 바뀜. 자동일 때는 지금 시각을 1분까지 그대로 씀 */
function scrub(r){
 const box=document.createElement('span');box.className='scrub';r.before(box);box.append(r);let y=0;
 const put=e=>{const b=r.getBoundingClientRect(),v=y-e.clientY,n=Math.max(0,Math.min(+r.max,Math.round((e.clientX-b.left-14)/(b.width-28)*r.max/5)*5+Math.sign(v)*Math.round(Math.max(0,Math.abs(v)-12)/4)));if(+r.value!==n){r.value=n;r.dispatchEvent(new Event('input',{bubbles:true}))}};
 box.onpointerdown=e=>{if(e.button)return;box.setPointerCapture(e.pointerId);y=e.clientY;put(e)};box.onpointermove=e=>{if(box.hasPointerCapture(e.pointerId))put(e)}}

/* 스탠드 단추(#lamp)를 누르면 나오는 시간대와 날씨 메뉴 */
let lamp,menu,dial,knob;
/* 메뉴의 단색 그림. 공책 표지 그림(_includes/book-art.html)처럼 한 가지 색(메뉴 글씨색) 선으로 그리고, 덜 중요한 선은 흐리게. 뜻은 단추와 슬라이더의 이름(aria-label)과 title에 글로 적어 둠. */
const CLOUD='M7 17.5a4 4 0 0 1-.4-8 5.6 5.6 0 0 1 10.8-1.1 4.6 4.6 0 0 1-.4 9.1z',LOW='M7 14.5a4 4 0 0 1-.4-8 5.6 5.6 0 0 1 10.8-1.1 4.6 4.6 0 0 1-.4 9.1z',RAYS='M12 2v2.6M12 19.4V22M2 12h2.6M19.4 12H22M4.9 4.9l1.9 1.9M17.2 17.2l1.9 1.9M4.9 19.1l1.9-1.9M17.2 6.8l1.9-1.9',
 SUNNY=`<circle cx="12" cy="12" r="4.3"/><path d="${RAYS}" opacity=".7"/>`,
 ICON={day:SUNNY,night:'<path d="M20 14.4A8.6 8.6 0 0 1 9.6 4a8.6 8.6 0 1 0 10.4 10.4z"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.6 2.2"/>',bulb:'<path d="M9 17.5h6M10 21h4M9 17.5c0-2.4-3-3.6-3-7.5a6 6 0 0 1 12 0c0 3.9-3 5.1-3 7.5z"/>',
  clear:SUNNY,cloud:`<path d="${CLOUD}"/>`,rain:`<path d="${LOW}"/><path opacity=".7" d="m8.2 17.8-1.3 3.4M12.6 17.8l-1.3 3.4M17 17.8l-1.3 3.4"/>`,
  snow:`<path stroke-width="1.5" d="M12 12L12 2.4M9.73 4.14L12 6.1L14.27 4.14M12 12L20.31 7.2M17.67 6.1L17.11 9.05L19.94 10.04M12 12L20.31 16.8M19.94 13.96L17.11 14.95L17.67 17.9M12 12L12 21.6M14.27 19.86L12 17.9L9.73 19.86M12 12L3.69 16.8M6.33 17.9L6.89 14.95L4.06 13.96M12 12L3.69 7.2M4.06 10.04L6.89 9.05L6.33 6.1"/>`},
 icon=k=>{const t=document.createElement('template');t.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;return t.content.firstChild};
function mark(){
 if(!lamp)return;const at=home(),t=times(),m=t[SUN.mode]??+SUN.mode,now=real(),$=q=>menu.querySelector(q);
 lamp.title='시간: '+(NAME[SUN.mode]||clock(m))+(at?', 날씨: '+SKIES[SUN.pick]:'');lamp.setAttribute('aria-label',lamp.title);$('.sky').hidden=!at;
 for(const b of menu.querySelectorAll('.hours button[value]'))b.setAttribute('aria-pressed',b.value===SUN.mode);
 for(const b of menu.querySelectorAll('.sky button'))b.setAttribute('aria-pressed',b.value==='here'?!!place&&SUN.pick==='auto':b.value===SUN.pick);
 $('.hours small').textContent='지금 '+clock(t.auto);$('.sky small').textContent=(place?'내 위치 ':'서울 ')+(now?SKIES[now]:SUN.pick!=='auto'?'날씨':lost?'못 받음':'받는 중');$('[value=here] small').textContent=finding?'찾는 중':nope||(place?'켜짐':'꺼짐');
 dial.value=m;dial.setAttribute('aria-valuetext',clock(m));$('output').textContent=clock(m);
 const lit=SUN.on>.02,w=at?SUN.watt:SUN.post;knob.max=MAX[at?'watt':'post'];knob.value=w;knob.disabled=!lit;knob.setAttribute('aria-label',(at?'책상':'글')+' 전구 밝기');knob.parentNode.title=(at?'책상':'글')+' 전구 밝기';knob.setAttribute('aria-valuetext',w+'와트');$('.watt output').textContent=(at?'책상 ':'글 ')+(lit?w?w+'W':'끔':'전구는 낮에 꺼져요');
 /* 슬라이더 바탕: 밤, 해 뜰 때, 낮, 해 질 때의 하늘색 */
 const p=v=>(v/14.4).toFixed(1)+'%';dial.style.setProperty('--day',`linear-gradient(90deg,#1c2440 ${p(t.rise-50)},#e59a5b ${p(t.rise+10)},#a9cbe6 ${p(t.rise+100)},#a9cbe6 ${p(t.set-100)},#e59a5b ${p(t.set-10)},#1c2440 ${p(t.set+50)})`)}
function open(v){
 menu.hidden=!v;lamp.setAttribute('aria-expanded',v);if(!v)return;mark();
 const r=lamp.getBoundingClientRect(),w=menu.offsetWidth;menu.style.top=r.bottom+6+'px';menu.style.left=Math.max(8,Math.min(root.clientWidth-w-8,r.left+r.width/2-w/2))+'px'}
addEventListener('DOMContentLoaded',()=>{
 lamp=document.getElementById('lamp');if(!lamp)return;
 menu=document.createElement('div');menu.id='times';menu.hidden=true;
 const part=(n,l,names,pick)=>{const d=document.createElement('div'),h=document.createElement('b');d.className=n;d.setAttribute('role','group');d.setAttribute('aria-label',l);h.textContent=l;d.append(h);
  for(const k in names){const b=document.createElement('button');b.type='button';b.value=k;if(ICON[k]){b.append(icon(k));b.title=names[k];b.setAttribute('aria-label',names[k])}else b.append(names[k]);if(k==='auto')b.append(document.createElement('small'));b.onclick=()=>pick(k);d.append(b)}menu.append(d);return d},
  hours=part('hours','시간',NAME,SUN.set),watt=document.createElement('div'),sky=part('sky','날씨',SKIES,SUN.setSky);
 /* 전구 밝기 슬라이더 */
 const bulb=document.createElement('label'),what=document.createElement('span');watt.className='watt';bulb.className='dial';what.append(icon('bulb'),document.createElement('output'));knob=document.createElement('input');knob.type='range';knob.min=0;knob.max=MAX.post;knob.step=1;bulb.append(what,knob);watt.append(bulb);sky.before(watt);
 let hold=0;knob.oninput=()=>{const at=home(),k=at?'watt':'post';SUN[k]=+knob.value;mark();hold||=setTimeout(()=>{hold=0;at?SUN.setWatt(SUN.watt):SUN.setPost(SUN.post)},40)};
 /* 시각 슬라이더: 끄는 동안 글자는 바로, 빛은 조금씩 모아서 바꿈 */
 const row=document.createElement('label'),name=document.createElement('span');row.className='dial';name.title='시각';name.append(icon('time'),document.createElement('output'));dial=document.createElement('input');dial.type='range';dial.min=0;dial.max=1439;dial.step=1;dial.setAttribute('aria-label','시각');row.append(name,dial);scrub(dial);hours.append(row);
 let wait=0;dial.oninput=()=>{SUN.mode=dial.value;mark();wait||=setTimeout(()=>{wait=0;SUN.set(SUN.mode)},40)};
 const mine=document.createElement('button');mine.type='button';mine.value='here';mine.append('내 위치 날씨',document.createElement('small'));mine.onclick=here;sky.querySelector('button').after(mine);
 const from=document.createElement('a');from.href='https://open-meteo.com/';from.target='_blank';from.rel='noopener';from.textContent='날씨 자료 Open-Meteo';sky.append(from);const from2=from.cloneNode();from2.href='https://www.rainviewer.com/';from2.textContent='레이더 RainViewer';sky.append(from2);
 lamp.after(menu);lamp.onclick=()=>open(menu.hidden);mark();
 /* 편집 화면에서 글을 열고 닫을 때 */
 if(!root.dataset.page){const seen=new MutationObserver(()=>{update();mark()});for(const i of['app','ed','bible']){const e=document.getElementById(i);if(e)seen.observe(e,{attributes:true,attributeFilter:['hidden']})}
  /* 여기까지 오기 전에 이미 책상이 나왔을 수 있어 한 번 맞춤 */
  update()}
 addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!lamp.contains(e.target))open(false)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){open(false);lamp.focus()}})});

let wait;addEventListener('resize',()=>{if(menu&&!menu.hidden)open(false);clearTimeout(wait);wait=setTimeout(()=>{if(size.split('x')[0]!=(root.clientWidth||innerWidth)||size.split('x')[1]<innerHeight){wood();dispatchEvent(new Event('sunchange'))}},120)});
/* 나뭇결: 사파리가 그림을 받기 전 모습(민무늬)에 멈춰 있는 일이 있어, 그림이 준비되면 주소 끝에 #1을 붙여(같은 그림) 나무를 모두 다시 그리게 함 */
addEventListener('DOMContentLoaded',()=>{const v=getComputedStyle(root).getPropertyValue('--wood').trim(),m=v.match(/url\(["']?([^"')]+)/);if(!m)return;const i=new Image();i.src=m[1];i.decode().then(()=>requestAnimationFrame(()=>{root.style.setProperty('--wood','url("'+m[1]+'#1")');if(direct)SUN.paint()})).catch(()=>{})});
setInterval(()=>{if(!document.hidden)update()},6e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
/* 다른 탭에서 바꾼 것도 따라감 */
addEventListener('storage',e=>{if(e.key==='blog-time'&&mode(e.newValue)){SUN.mode=mode(e.newValue);update()}if(e.key==='blog-watt'&&watts(e.newValue,'watt')!==null)SUN.setWatt(e.newValue);if(e.key==='blog-post-watt'&&watts(e.newValue,'post')!==null)SUN.setPost(e.newValue);if(e.key==='blog-place'){place=spot(e.newValue);update()}if(e.key==='blog-weather-now7'){hear(e.newValue);update()}if(e.key==='blog-weather'&&SKIES[e.newValue]){SUN.pick=e.newValue;update()}});
let saved;try{saved=localStorage.getItem('blog-time')}catch(e){}if(mode(saved))SUN.mode=mode(saved);try{place=spot(localStorage.getItem('blog-place'));hear(localStorage.getItem('blog-weather-now7'));saved=localStorage.getItem('blog-weather')}catch(e){saved=null}if(SKIES[saved])SUN.pick=saved;try{SUN.watt=watts(localStorage.getItem('blog-watt'),'watt')??5;SUN.post=watts(localStorage.getItem('blog-post-watt'),'post')??15}catch(e){}
update();
}
