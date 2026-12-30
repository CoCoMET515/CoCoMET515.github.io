/* 책상 배치와 3D 보기. 블로그 홈(index.html)과 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   3D 설정은 blog-depth에 기억하고, 정한 적이 없으면 꺼져 있음. 화면이 그려지기 전에 정해지도록 책상보다 먼저 불러올 것 */
{
const root=document.documentElement,EYE=1400,UP=-180,deep=()=>root.dataset.depth==='deep';
let saved;try{saved=localStorage.getItem('blog-depth')}catch(e){}
root.dataset.depth=saved==='deep'?'deep':'flat';

/* 불빛. 해와 전구의 세기, 색은 모두 assets/sun.js(window.SUN)에서 옴. 먼저 불러올 것.
   전구: 갓 없는 둥근 전구가 책상 가운데에서 칠판 쪽으로 20cm 간 곳, 높이 h(30cm)에 있음. 사방으로 고르게 비추므로 빛의 양은, 바로 아래를 1로 보고
   E = h²·cosβ/d² (d: 전구까지 거리, β: 면에 닿는 각). 책상에서는 1/(1+(r/h)²)^1.5가 됨 */
/* D: 책상(#desk), P: 나무판(#plane), B: 책들(#books) */
window.deskLayout=(D,P,B)=>{
 const board=document.getElementById('board'),tray=board.querySelector('.tray'),glow=document.createElement('canvas');glow.id='glow';glow.setAttribute('aria-hidden',true);board.prepend(glow);
 let T=0; /* 책상 기울기(도). 판이 길수록 눕혀서 앞쪽 책이 화면을 넘지 않게 함 */
 const plane=()=>{const W=D.clientWidth;return new DOMMatrix().translateSelf(W/2,0).rotateAxisAngleSelf(1,0,0,T).translateSelf(-W/2,0)};
 const project=(x,y,z=0)=>{const p=plane().transformPoint(new DOMPoint(x,y,z)),ex=D.clientWidth/2,k=EYE/(EYE-p.z);return[ex+(p.x-ex)*k,UP+(p.y-UP)*k]};
 const api={
  /* 책상 높이: 책이 다 놓이고, 편 책이 들어가고, 화면 아래까지 빈틈이 없을 만큼. foot은 바닥글 높이.
     clientHeight는 휴대폰 주소창이 접혀도 그대로라 스크롤할 때 책상이 흔들리지 않음 */
  size(foot){this.fit(foot);this.light()},
  fit(foot){
   P.style.height=D.style.height=B.style.marginTop=B.style.maxWidth='';
   const on=deep(),near=innerWidth>600?.27:.18;
   if(on)B.style.maxWidth=Math.min(1212,D.clientWidth*(1-near))+'px'; /* 앞쪽은 1/(1-near)배까지 커 보이므로 그만큼 좁게 놓음 */
   const h=B.offsetHeight,open=innerWidth>600?390:(D.clientWidth-20)/2*4.15/3+36,want=Math.max(open,root.clientHeight-D.getBoundingClientRect().top-scrollY-foot);
   if(!on){const H=Math.floor(Math.max(h,want));D.style.height=H+'px';B.style.marginTop=(H-h)*.15+'px';return}
   let L=h;const tilt=()=>{T=Math.min(48,Math.asin(Math.min(1,near*EYE/L))*180/Math.PI);return project(0,L)[1]};
   let H=tilt();while(H<want&&L<4000){L+=6;H=tilt();if(H>want)H=want}
   P.style.height=L+'px';B.style.marginTop=(L-h)*.45+'px';D.style.setProperty('--t',T+'deg');D.style.height=Math.floor(H)+'px'},
  /* 전구 자리와, 책·칠판·분필 받침에 닿는 빛을 정함 */
  light(){
   const W=D.clientWidth,h=Math.min(320,Math.max(160,W*.18+90)),X=W/2,Y=P.clientHeight*.44-h*.667;if(!W)return;
   /* 칠판은 화면과 나란한 면이고 책상은 거기서 T도 기울어 앞으로 나옴. 그래서 3D를 끄면(T=0) 칠판과 책상이 한 평면이 되어 같은 식이 됨.
      py, pz: 칠판 아래 끝을 0으로 본 전구 자리(아래쪽, 앞쪽이 +). (x, y): 칠판 위의 점, (x, s): 책상 위의 점(s는 칠판에서 잰 거리) */
   const a=deep()?T*Math.PI/180:0,sin=Math.sin(a),cos=Math.cos(a),py=Y*cos-h*sin,pz=Y*sin+h*cos,H=board.clientHeight,G=25*h/30,
    /* 직선 조명: 1m당 6W(전구 5W가 기준 1). 위 나무판 밑, 칠판에서 G(25cm)만큼 앞에 칠판 너비의 90% 길이로 숨어 있음. 짧은 전구가 이어진 것으로 보고 끝에서 끝까지 더함(적분).
       c: 면에서 조명이 있는 직선까지의 수직 거리, q: 점에서 그 직선까지 거리의 제곱 */
    line=(x,c,q)=>{const f=t=>t/Math.sqrt(t*t+q);return 6/5*.3*h*c/q*(f(W*.95-x)-f(W*.05-x))},
    /* 자리마다 전구 빛과 햇빛을 더한 화면 값. 햇빛은 칠판이 똑바로 선 교실이라 보고 셈(칠판에는 비스듬히 닿아 0.8배) */
    cm=h/30,onBoard=(x,y)=>{const u=x-X,v=y-py;return SUN.rgb(h*h*pz/(u*u+v*v+pz*pz)**1.5+line(x,G,G*G+(y+H)**2),SUN.beam(u/cm,-y/cm,0)*.8,u/cm)},
    onDesk=(x,s)=>{const u=(x-X)/h,v=(s-Y)/h;return SUN.rgb((1+u*u+v*v)**-1.5+line(x,sin*H+cos*G,(H+s*cos)**2+(G-s*sin)**2),SUN.beam((x-X)/cm,0,s/cm),(x-X)/cm)},
    lit=p=>p[1]/255,sunny=SUN.sun[0]?1:0,off=1-SUN.on,
    /* 요소 e 위에 빛 그림(.lm)을 얹음. (x0, s0)에서 시작하는 pw×ph 크기, 가로 n칸 */
    cast=(e,x0,s0,pw,ph,n)=>{let c=e.querySelector('.lm');if(!c){c=document.createElement('canvas');c.className='lm';c.setAttribute('aria-hidden',true);e.append(c)}
     const k=Math.max(8,Math.min(160,Math.round(n*ph/pw))),g=c.getContext('2d');c.width=n;c.height=k;const m=g.createImageData(n,k);
     for(let j=0,o=0;j<k;j++)for(let i=0;i<n;i++){m.data.set(onDesk(x0+(i+.5)/n*pw,s0+(j+.5)/k*ph),o);m.data[o+3]=255;o+=4}
     g.putImageData(m,0,0)};
   const wd=P.querySelector('.wood');cast(wd,wd.offsetLeft,0,wd.offsetWidth,P.clientHeight,sunny?260:96);
   for(const b of B.querySelectorAll('.slot')){
    const x=B.offsetLeft+b.offsetLeft,y=B.offsetTop+b.offsetTop,bw=b.offsetWidth,bh=b.offsetHeight,dx=x+bw/2-X,dy=y+bh/2-Y,far=v=>Math.max(-20,Math.min(20,v/h*30)).toFixed(1)+'px';
    cast(b.querySelector('.book'),x,y,bw,bh,sunny?64:24);
    for(const[n,v]of[['--sx',far(dx*SUN.on-off*sunny*SUN.side*.62*h)],['--sy',far((dy+h*.18)*SUN.on+off*(.25-sunny*.1)*h)],['--lit',lit(onDesk(x+bw/2,y+bh/2)).toFixed(2)]])b.style.setProperty(n,v)}
   const w=glow.width=sunny?260:96,k=glow.height=Math.max(8,Math.min(160,Math.round(w*H/W))),g=glow.getContext('2d'),m=g.createImageData(w,k);
   for(let j=0,o=0;j<k;j++)for(let i=0;i<w;i++){m.data.set(onBoard((i+.5)/w*W,((j+.5)/k-1)*H),o);m.data[o+3]=255;o+=4}
   g.putImageData(m,0,0);
   tray.style.setProperty('--tray',`linear-gradient(90deg,${Array.from({length:17},(_,i)=>`rgb(${onBoard(i/16*W,-10).map(Math.round)})`)})`);
   for(const c of tray.children)c.style.setProperty('--lit',lit(onBoard(c.offsetLeft+c.offsetWidth/2,-14)).toFixed(2))},
  /* 편 책(s)의 자리를 정함. max는 한쪽 페이지의 가장 큰 너비. 돌려주는 값은 [책상 위 책(b) 표지에 딱 겹치는 모양, 다 펴진 모양] */
  place(b,s,max){
   const W=D.clientWidth,H=D.clientHeight,phone=innerWidth<=600,m=phone?10:16,w=Math.min(max,Math.floor((W-m*2)/2)),h=w*4.15/3,bw=b.offsetWidth,bh=b.offsetHeight,r=b.style.getPropertyValue('--r'),
    mx=B.offsetLeft+b.offsetLeft+bw/2,my=B.offsetTop+b.offsetTop+bh/2,d=deep()?parseFloat(getComputedStyle(b).getPropertyValue('--d')):0,[cx,cy]=deep()?project(mx,my,d):[mx,my];
   s.style.setProperty('--w',w+'px');
   /* 왼쪽에 있는 책은 왼쪽으로, 오른쪽에 있는 책은 오른쪽으로 펴서 옆 책을 덜 가림 */
   const x=Math.max(m,Math.min(W-w*2-m,cx<W/2?cx+bw/2-w*2:cx-bw/2)),y=Math.max(12,Math.min(H-h-24,cy-h/2));
   s.style.left=x+'px';s.style.top=y+'px';
   if(!deep())return[`translate(${cx-x}px,${cy-y}px) rotate(${r}) scale(${bw/w}) translate(${-w*1.5}px,${-h/2}px)`,'translate(0px,0px) rotate(0deg) scale(1) translate(0px,0px)'];
   return[new DOMMatrix().translateSelf(-x,-y).multiplySelf(plane()).translateSelf(mx,my).rotateSelf(parseFloat(r)).translateSelf(-bw/2,-bh/2,d+1).scaleSelf(bw/w,bh/h,1).translateSelf(-w,0).toString(),new DOMMatrix().translateSelf(0,0,.01).toString()]}
 };
 new ResizeObserver(()=>api.light()).observe(board);addEventListener('sunchange',()=>api.light());return api};

/* 3D 단추. change는 바뀌기 전(false)과 뒤(true)에 불림: 편 책을 덮고, 책상을 다시 맞춤 */
window.depthSwitch=(b,change)=>{
 const told=()=>b.setAttribute('aria-checked',deep());told();
 b.onclick=e=>{e.stopPropagation();change(false);root.dataset.depth=deep()?'flat':'deep';try{localStorage.setItem('blog-depth',root.dataset.depth)}catch(x){}told();change(true)}};
}
