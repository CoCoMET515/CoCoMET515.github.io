/* 책상 배치와 3D 보기. 블로그 홈(index.html)과 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   3D 설정은 blog-depth에 기억하고, 정한 적이 없으면 꺼져 있음. 화면이 그려지기 전에 정해지도록 책상보다 먼저 불러올 것 */
{
const root=document.documentElement,EYE=1400,UP=-180,deep=()=>root.dataset.depth==='deep';
let saved;try{saved=localStorage.getItem('blog-depth')}catch(e){}
root.dataset.depth=saved==='deep'?'deep':'flat';

/* 밤 불빛. 아래를 보는 전구가 책상 가운데에서 높이 h에 있음. 빛의 양은 바로 아래를 1로 보고
   E = h²·cosα·cosβ/d² (d: 전구까지 거리, α: 전구가 보는 방향과의 각, β: 면에 닿는 각). 책상에서는 1/(1+(r/h)²)²가 됨.
   화면 값은 빛의 양의 1/2.2제곱. PEAK: 전구 밝기, ROOM: 방 안의 은은한 빛 */
const PEAK=.46,ROOM=.065,BULB=[1,.92,.75],AIR=[.75,.95,1],tone=v=>Math.min(1,v)**(1/2.2);
const tint=E=>BULB.map((c,i)=>Math.round(255*tone(PEAK*E*c**2.2+ROOM*AIR[i]))),lit=E=>tone(PEAK*E+ROOM),onDesk=r=>1/(1+r*r)**2;
{const R=[0,.2,.4,.6,.8,1,1.25,1.5,1.8,2.2,2.7,3.3,4],list=f=>R.map(r=>f(onDesk(r))+' '+r*25+'%').join();
 root.style.setProperty('--pool',list(E=>`rgb(${tint(E)})`));root.style.setProperty('--dim',list(E=>`rgba(12,6,3,${(1-lit(E)).toFixed(3)})`))}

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
   const W=D.clientWidth,h=Math.min(480,Math.max(240,W*.27+135)),X=W/2,Y=P.clientHeight*.44;if(!W)return;
   root.style.setProperty('--h',h+'px');
   for(const b of B.querySelectorAll('.slot')){
    const x=B.offsetLeft+b.offsetLeft,y=B.offsetTop+b.offsetTop,dx=x+b.offsetWidth/2-X,dy=y+b.offsetHeight/2-Y,far=v=>Math.max(-20,Math.min(20,v/h*30)).toFixed(1)+'px';
    for(const[n,v]of[['--lx',X-x+'px'],['--ly',Y-y+'px'],['--sx',far(dx)],['--sy',far(dy+h*.18)],['--lit',lit(onDesk(Math.hypot(dx,dy)/h)).toFixed(2)]])b.style.setProperty(n,v)}
   /* 칠판은 화면과 나란한 면이고 책상은 거기서 T도 기울어 앞으로 나옴. 그래서 3D를 끄면(T=0) 칠판과 책상이 한 평면이 되어 같은 식이 됨.
      py, pz: 칠판 아래 끝을 0으로 본 전구 자리(아래쪽, 앞쪽이 +). (x, y): 칠판 위의 점 */
   const a=deep()?T*Math.PI/180:0,sin=Math.sin(a),cos=Math.cos(a),py=Y*cos-h*sin,pz=Y*sin+h*cos,H=board.clientHeight,
    onBoard=(x,y)=>{const u=x-X,v=y-py;return h*h*Math.max(0,v*sin+pz*cos)*pz/(u*u+v*v+pz*pz)**2};
   const w=glow.width=96,k=glow.height=Math.max(8,Math.min(160,Math.round(w*H/W))),g=glow.getContext('2d'),m=g.createImageData(w,k);
   for(let j=0,o=0;j<k;j++)for(let i=0;i<w;i++){m.data.set(tint(onBoard((i+.5)/w*W,((j+.5)/k-1)*H)),o);m.data[o+3]=255;o+=4}
   g.putImageData(m,0,0);
   tray.style.setProperty('--tray',`linear-gradient(90deg,${Array.from({length:17},(_,i)=>`rgb(${tint(onBoard(i/16*W,-10))})`)})`);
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
 new ResizeObserver(()=>api.light()).observe(board);return api};

/* 3D 단추. change는 바뀌기 전(false)과 뒤(true)에 불림: 편 책을 덮고, 책상을 다시 맞춤 */
window.depthSwitch=(b,change)=>{
 const told=()=>b.setAttribute('aria-checked',deep());told();
 b.onclick=e=>{e.stopPropagation();change(false);root.dataset.depth=deep()?'flat':'deep';try{localStorage.setItem('blog-depth',root.dataset.depth)}catch(x){}told();change(true)}};
}
