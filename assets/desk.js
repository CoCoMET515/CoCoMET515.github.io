/* 책상 배치와 3D 보기. 블로그 홈(index.html)과 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   3D 설정은 blog-depth에 기억하고, 정한 적이 없으면 꺼져 있음. 화면이 그려지기 전에 정해지도록 책상보다 먼저 불러올 것 */
{
const root=document.documentElement,EYE=1400,UP=-180,deep=()=>root.dataset.depth==='deep';
let saved;try{saved=localStorage.getItem('blog-depth')}catch(e){}
root.dataset.depth=saved==='deep'?'deep':'flat';

/* 불빛. 해와 전구의 세기, 색은 모두 assets/sun.js(window.SUN)에서 옴. 먼저 불러올 것.
   전구: 갓 없는 둥근 전구가 책상 가운데에서 칠판 쪽으로 10cm 간 곳, 높이 h(30cm)에 있음. 사방으로 고르게 비추므로 빛의 양은, 바로 아래를 1로 보고
   E = h²·cosβ/d² (d: 전구까지 거리, β: 면에 닿는 각). 책상에서는 1/(1+(r/h)²)^1.5가 됨 */
/* 종이 태블릿: 책 자리(.slot)마다 커버 태블릿이 하나씩 놓임. 두께는 너비의 1.3/18.4(desk.css의 --d와 같은 비율) */
const THICK=1.3/18.4;
/* 두께를 이루는 판(.ly)을 표지 밑에 깖. 앞 커버, 태블릿(.t), 뒤판과, 둥근 책등을 흉내 낸 석 장(.s) */
const layers=k=>{if(k.querySelector('.ly'))return;const add=(n,z)=>{const i=document.createElement('i');i.className=n;i.style.setProperty('--z',`calc(var(--d)*${z/12})`);k.prepend(i);return i};
 add('ly',9);add('ly t',3);add('ly',0);for(const z of[2,6,10])add(z===6?'ly s mid':'ly s',z).style.left=(-6*Math.sqrt(1-((z-6)/6)**2)).toFixed(1)+'px'};
/* D: 책상(#desk), P: 나무판(#plane), B: 책들(#books) */
window.deskLayout=(D,P,B)=>{
 const board=document.getElementById('board'),tray=board.querySelector('.tray'),glow=document.createElement('canvas');glow.id='glow';glow.setAttribute('aria-hidden',true);board.prepend(glow);
 let T=0; /* 책상 기울기(도). 판이 길수록 눕혀서 앞쪽 책이 화면을 넘지 않게 함 */
 const plane=()=>{const W=D.clientWidth;return new DOMMatrix().translateSelf(W/2,0).rotateAxisAngleSelf(1,0,0,T).translateSelf(-W/2,0)};
 const project=(x,y,z=0)=>{const p=plane().transformPoint(new DOMPoint(x,y,z)),ex=D.clientWidth/2,k=EYE/(EYE-p.z);return[ex+(p.x-ex)*k,UP+(p.y-UP)*k]};
 let drawn=''; /* 마지막으로 그린 조건. 자리도 빛도 그대로면 다시 계산하지 않음 */
 const api={
  /* 책상 높이: 책이 다 놓이고, 편 책이 들어가고, 화면 아래까지 빈틈이 없을 만큼. foot은 바닥글 높이.
     clientHeight는 휴대폰 주소창이 접혀도 그대로라 스크롤할 때 책상이 흔들리지 않음 */
  size(foot){this.fit(foot);this.light()},
  fit(foot){
   P.style.height=D.style.height=B.style.marginTop=B.style.maxWidth='';
   const on=deep(),near=innerWidth>600?.27:.18;
   if(on)B.style.maxWidth=Math.min(1212,D.clientWidth*(1-near))+'px'; /* 앞쪽은 1/(1-near)배까지 커 보이므로 그만큼 좁게 놓음 */
   const h=B.offsetHeight,open=innerWidth>600?390:(D.clientWidth-20)/2*4.15/3+36,want=Math.max(open,Math.max(root.clientHeight,parseFloat(getComputedStyle(document.body).minHeight)||0)-D.getBoundingClientRect().top-scrollY-foot);
   if(!on){const H=Math.floor(Math.max(h,want));D.style.height=H+'px';B.style.marginTop=(H-h)*.15+'px';return}
   let L=h;const tilt=()=>{T=Math.min(48,Math.asin(Math.min(1,near*EYE/L))*180/Math.PI);return project(0,L)[1]};
   let H=tilt();while(H<want&&L<4000){L+=6;H=tilt();if(H>want)H=want}
   P.style.height=L+'px';B.style.marginTop=(L-h)*.45+'px';D.style.setProperty('--t',T+'deg');D.style.height=Math.floor(H)+'px'},
  /* 전구 자리와, 책·칠판·분필 받침에 닿는 빛을 정함 */
  light(){
   const W=D.clientWidth,h=SUN.lamp(),h0=h,X=W/2,Y=P.clientHeight*.44-h*.333;if(!W)return;
   const slots=[...B.querySelectorAll('.slot')],key=JSON.stringify([W,innerWidth,h,T,deep(),P.clientHeight,board.clientHeight,B.offsetLeft,B.offsetTop,slots.map(b=>[b.offsetLeft,b.offsetTop,b.offsetWidth,b.offsetHeight,b.style.getPropertyValue('--r'),b.querySelector('.tails')?.children.length]),SUN.on,SUN.watt,SUN.al,SUN.side,SUN.tan,SUN.dz,SUN.amb,SUN.sun]);
   if(key===drawn&&slots.every(b=>b.querySelector('.book .lm')&&[...b.querySelectorAll('.tails span')].every(t=>t.querySelector('.lm'))))return;drawn=key;
   /* 칠판은 화면과 나란한 면이고 책상은 거기서 T도 기울어 앞으로 나옴. 그래서 3D를 끄면(T=0) 칠판과 책상이 한 평면이 되어 같은 식이 됨.
      py, pz: 칠판 아래 끝을 0으로 본 전구 자리(아래쪽, 앞쪽이 +). (x, y): 칠판 위의 점, (x, s): 책상 위의 점(s는 칠판에서 잰 거리) */
   SUN.shelf={w:W/(h/30),h:board.clientHeight/(h/30)};
   const a=deep()?T*Math.PI/180:0,sin=Math.sin(a),cos=Math.cos(a),py=Y*cos-h*sin,pz=Y*sin+h*cos,H=board.clientHeight,G=25*h/30,
    /* 직선 조명: 1m당 6W(전구 5W가 기준 1). 위 나무판 밑, 칠판에서 G(25cm)만큼 앞에 칠판 너비의 90% 길이로 숨어 있음. 짧은 전구가 이어진 것으로 보고 끝에서 끝까지 더함(적분).
       c: 면에서 조명이 있는 직선까지의 수직 거리, q: 점에서 그 직선까지 거리의 제곱 */
    line=(x,c,q)=>{const f=t=>t/Math.sqrt(t*t+q);return 6/5*.3*h*c/q*(f(W*.95-x)-f(W*.05-x))},
    /* pw: 5W 전구의 몇 배인지(메뉴의 전구 밝기 슬라이더). 직선 조명은 그대로 둠.
       eye: 5W보다 밝으면 화면 한계(.9)에서 뚝 잘려 둥근 테두리가 생기므로, 밝은 곳만 부드럽게 눌러 한계 안에 담음. 5W까지는 식 그대로 */
    pw=SUN.watt/5,knee=.9/pw,eye=e=>pw<=1||e<=knee?e:knee+(.9-knee)*(1-Math.exp((knee-e)/(.9-knee))),
    /* 자리마다 전구 빛과 햇빛을 더한 화면 값. 햇빛은 똑바로 선 칠판(seeB)과 거기서 꺾인 책상(seeD)이 해를 마주 보는 만큼 받음 */
    cm=h/30,seeB=SUN.face(0,1),seeD=SUN.face(sin,cos),onBoard=(x,y)=>{const u=x-X,v=y-py;return SUN.rgb(eye(pw*h*h*pz/(u*u+v*v+pz*pz)**1.5+line(x,G,G*G+(y+H)**2)),SUN.beam(u/cm,-y/cm,0),1,seeB)},
    /* 책상에 닿는 전구 빛(bulb)과 직선 조명 빛(strip), 햇빛이 드는 정도(ray). z: 책상에서의 높이(태블릿 표지는 두께만큼 위)
       햇빛도 책상이 꺾인 각도대로 셈: 칠판에서 s만큼 간 곳은 칠판 아래 끝보다 s·cos만큼 아래, s·sin만큼 앞. */
    bulb=(x,s)=>pw*(1+((x-X)/h)**2+((s-Y)/h)**2)**-1.5,strip=(x,s)=>line(x,sin*H+cos*G,(H+s*cos)**2+(G-s*sin)**2),
    ray=(x,s,z=0)=>SUN.beam((x-X)/cm,(z*sin-s*cos)/cm,(s*sin+z*cos)/cm),
    onDesk=(x,s,z=0)=>SUN.rgb(eye(bulb(x,s)+strip(x,s)),ray(x,s,z),1,seeD),
    lit=p=>p[1]/255,sunny=SUN.sun[0]?1:0,
    layer=e=>{let c=e.querySelector('.lm');if(!c){c=document.createElement('canvas');c.className='lm';c.setAttribute('aria-hidden',true);e.append(c)}return c},
    /* 빛 그림을 c에 그림. (x0, s0)에서 시작하는 pw×ph 크기, 가로 n칸 */
    cast=(c,x0,s0,pw,ph,n,z=0)=>{const k=Math.max(8,Math.min(160,Math.round(n*ph/pw))),g=c.getContext('2d');c.width=n;c.height=k;const m=g.createImageData(n,k);
     for(let j=0,o=0;j<k;j++)for(let i=0;i<n;i++){m.data.set(onDesk(x0+(i+.5)/n*pw,s0+(j+.5)/k*ph,z),o);m.data[o+3]=255;o+=4}
     g.putImageData(m,0,0);return c},
    /* 태블릿 그림자. 책상의 점마다 빛 쪽으로 선을 그어, 두께 d인 판(둥근 네모)에 막히는지 봄.
       해: 해 쪽 방향(옆 1, 위 SUN.tan, 앞 SUN.dz)을 책상 면에 세운 축으로 바꿔, 두께만큼 올라가는 동안 간 곳까지(두께의 6배를 넘지 않게). 전구: 전구 높이에 대한 두께의 비만큼 전구 쪽으로 간 곳까지. 직선 조명: 다섯 점으로 나눔.
       하늘빛은 판이 하늘을 가리는 비율 (1-cosθ)/2만큼 줄어듦. 결과는 그림자가 없을 때와의 비(곱할 색) */
    shade=(mx,my,bw,bh,rot,d)=>{
     const co=Math.cos(rot),si=Math.sin(rot),R=10,hw=bw/2-R,hh=bh/2-R,
      sd=(px,py)=>{const a=px-mx,b=py-my,qx=Math.abs(a*co+b*si)-hw,qy=Math.abs(b*co-a*si)-hh;return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-R},
      /* (px,py)에서 (vx,vy)까지 가는 선이 판에 얼마나 안 막히는지. 거리는 선 위에서 볼록이라 삼분 탐색. blur: 빛의 크기 때문에 번지는 정도 */
      pass=(px,py,vx,vy,blur)=>{if(sd(px,py)>Math.hypot(vx,vy)+.9+blur)return 1;let a=0,b=1;for(let i=0;i<9;i++){const u=a+(b-a)/3,v=b-(b-a)/3;if(sd(px+vx*u,py+vy*u)<sd(px+vx*v,py+vy*v))b=v;else a=u}const t=(a+b)/2,w=.9+blur*t,e=Math.max(-1,Math.min(1,sd(px+vx*t,py+vy*t)/w));return .5+e*(.75-.25*e*e)},
      down=SUN.dz*sin-SUN.tan*cos,up=sunny&&seeD?Math.min(d/Math.max(.01,SUN.tan*sin+SUN.dz*cos),6*d/Math.hypot(1,down)):0,sx=SUN.side*up,sy=down*up,sun=Math.hypot(sx,sy),hL=sin*H+cos*G,sL=sin*G-cos*H,XS=[.1,.3,.5,.7,.9].map(v=>v*W),
      pad=14+Math.max(sun,SUN.on?d*3:0),x0=mx-bw/2-pad,y0=my-bh/2-pad,q=W<620?1.5:2,n=Math.ceil((bw+pad*2)/q),k=Math.ceil((bh+pad*2)/q),c=document.createElement('canvas'),g=c.getContext('2d');
     c.width=n;c.height=k;const m=g.createImageData(n,k);
     for(let j=0,o=0;j<k;j++)for(let i=0;i<n;i++,o+=4){const x=x0+(i+.5)*q,s=y0+(j+.5)*q,D=sd(x,s);m.data[o+3]=255;
      if(D<-3){m.data[o]=m.data[o+1]=m.data[o+2]=60;continue}
      const D0=Math.max(0,D),b=ray(x,s);let e=0,f=0;
      if(SUN.on){const v=bulb(x,s),z=d/h,w=strip(x,s);let a=0,t=0;for(const p of XS){const r=((p-x)**2+(sL-s)**2+hL*hL)**-1.5;t+=r;a+=r*pass(x,s,(p-x)*d/hL,(sL-s)*d/hL,W*.1*d/hL)}
       f=v+w;e=v*pass(x,s,(X-x)*z,(Y-s)*z,3*cm*z)+w*a/t}
      const full=SUN.rgb(eye(f),b,1,seeD),dim=SUN.rgb(eye(e),b&&b*pass(x,s,sx,sy,1+sun*.05),1-.5*(1-D0/Math.hypot(D0,d)),seeD);
      for(let i=0;i<3;i++)m.data[o+i]=255*Math.min(1,dim[i]/Math.max(1,full[i]))}
     g.putImageData(m,0,0);return{c,x:x0,y:y0,w:n*q,h:k*q}};
   const wd=P.querySelector('.wood'),base=cast(document.createElement('canvas'),wd.offsetLeft,0,wd.offsetWidth,P.clientHeight,sunny?260:96),shades=[];
   for(const b of B.querySelectorAll('.slot')){layers(b.querySelector('.bk'));
    const x=B.offsetLeft+b.offsetLeft,y=B.offsetTop+b.offsetTop,bw=b.offsetWidth,bh=b.offsetHeight,d=bw*THICK;
    cast(layer(b.querySelector('.book')),x,y,bw,bh,sunny?96:24,d);
    /* --sg: 책등을 따라 위에서 아래로 아홉 곳에서 잰 빛. 가죽색이 탁해지지 않게 색은 35%만 남김 */
    b.style.setProperty('--sg',`linear-gradient(${Array.from({length:9},(_,i)=>{const p=onDesk(x-3,y+7+(bh-14)*i/8,d*.7),l=p[0]*.3+p[1]*.59+p[2]*.11;return`rgb(${p.map(v=>Math.round(l+(v-l)*.35))})`})})`);
    b.style.setProperty('--lit',lit(onDesk(x+bw/2,y+bh/2)).toFixed(2));
    shades.push([b,shade(x+bw/2,y+bh/2,bw,bh,parseFloat(b.style.getPropertyValue('--r'))*Math.PI/180,d)])}
   /* 나무의 빛 그림 = 빛 × 그림자. 펼쳐서 자리를 비운 태블릿의 그림자는 뺌. 겹친 곳은 더 어두운 쪽만 */
   this.paint=()=>{const c=layer(wd),pw=wd.offsetWidth,ph=P.clientHeight,z=Math.min(1.5,1600/pw),w=c.width=Math.round(pw*z),h=c.height=Math.round(ph*z),g=c.getContext('2d'),t=document.createElement('canvas'),q=t.getContext('2d');
    g.imageSmoothingQuality='high';g.drawImage(base,0,0,w,h);t.width=w;t.height=h;q.fillStyle='#fff';q.fillRect(0,0,w,h);q.globalCompositeOperation='darken';
    for(const[b,v]of shades)if(!b.classList.contains('out'))q.drawImage(v.c,(v.x-wd.offsetLeft)*z,v.y*z,v.w*z,v.h*z);
    g.globalCompositeOperation='multiply';g.drawImage(t,0,0);
    /* 책 밑으로 나온 책갈피(.tails span): 나무 위에 놓여 있으니 그 자리 나무의 빛과 그림자를 그대로 오려 곱함. 책이 기운 만큼 돌려서 맞춤.
       --tx, --ty: 책갈피가 나무에 드리우는 그림자의 방향(해나 전구의 반대쪽) */
    for(const b of B.querySelectorAll('.slot:has(.tails)')){const x=B.offsetLeft+b.offsetLeft+b.offsetWidth/2,y=B.offsetTop+b.offsetTop+b.offsetHeight/2,r=parseFloat(b.style.getPropertyValue('--r'))*Math.PI/180||0,e=b.querySelector('.tails');
     const s=y+b.offsetHeight/2;let u=sunny?-SUN.side:SUN.on?(x-X)/h0:0,v=sunny?SUN.tan*cos-SUN.dz*sin:SUN.on?(s-Y)/h0:0;const n=Math.max(1,Math.hypot(u,v)/1.6);u=u/n*1.4;v=v/n*1.4;
     e.style.setProperty('--tx',(u*Math.cos(r)+v*Math.sin(r)).toFixed(2)+'px');e.style.setProperty('--ty',(v*Math.cos(r)-u*Math.sin(r)).toFixed(2)+'px');
     for(const k of e.children){const l=layer(k),f=l.getContext('2d'),Q=2;l.width=Math.max(1,k.offsetWidth*Q);l.height=Math.max(1,k.offsetHeight*Q);
      f.scale(Q,Q);f.translate(b.offsetWidth/2-e.offsetLeft-k.offsetLeft,b.offsetHeight/2-e.offsetTop-k.offsetTop);f.rotate(-r);f.translate(wd.offsetLeft-x,-y);f.scale(1/z,1/z);f.drawImage(c,0,0)}}};
   this.paint();
   /* 편 태블릿의 그림자 방향 */
   const w=glow.width=sunny?260:96,k=glow.height=Math.max(8,Math.min(160,Math.round(w*H/W))),g=glow.getContext('2d'),m=g.createImageData(w,k);
   for(let j=0,o=0;j<k;j++)for(let i=0;i<w;i++){m.data.set(onBoard((i+.5)/w*W,((j+.5)/k-1)*H),o);m.data[o+3]=255;o+=4}
   g.putImageData(m,0,0);
   tray.style.setProperty('--tray',`linear-gradient(90deg,${Array.from({length:17},(_,i)=>`rgb(${onBoard(i/16*W,-10).map(Math.round)})`)})`);
   for(const c of tray.children)c.style.setProperty('--lit',lit(onBoard(c.offsetLeft+c.offsetWidth/2,-14)).toFixed(2))},
  /* 편 책(s)의 자리를 정함. max는 한쪽 페이지의 가장 큰 너비. 돌려주는 값은 [책상 위 책(b) 표지에 딱 겹치는 모양, 다 펴진 모양] */
  place(b,s,max){
   const W=D.clientWidth,H=D.clientHeight,phone=innerWidth<=600,m=phone?10:16,w=Math.min(max,Math.floor((W-m*2)/2)),h=w*4.15/3,bw=b.offsetWidth,bh=b.offsetHeight,r=b.style.getPropertyValue('--r'),
    mx=B.offsetLeft+b.offsetLeft+bw/2,my=B.offsetTop+b.offsetTop+bh/2,d=deep()?bw*THICK:0,[cx,cy]=deep()?project(mx,my,d):[mx,my];
   s.style.setProperty('--w',w+'px');
   /* 왼쪽에 있는 책은 왼쪽으로, 오른쪽에 있는 책은 오른쪽으로 펴서 옆 책을 덜 가림 */
   const x=Math.max(m,Math.min(W-w*2-m,cx<W/2?cx+bw/2-w*2:cx-bw/2)),y=Math.max(12,Math.min(H-h-24,cy-h/2));
   s.style.left=x+'px';s.style.top=y+'px';
   if(!deep())return[`translate(${cx-x}px,${cy-y}px) rotate(${r}) scale(${bw/w}) translate(${-w*1.5}px,${-h/2}px)`,'translate(0px,0px) rotate(0deg) scale(1) translate(0px,0px)'];
   return[new DOMMatrix().translateSelf(-x,-y).multiplySelf(plane()).translateSelf(mx,my).rotateSelf(parseFloat(r)).translateSelf(-bw/2,-bh/2,d+1).scaleSelf(bw/w,bh/h,1).translateSelf(-w,0).toString(),new DOMMatrix().translateSelf(0,0,.01).toString()]}
 };
 new ResizeObserver(()=>api.light()).observe(board);addEventListener('sunchange',()=>api.light());
 /* 태블릿이 펴지거나 덮일 때(.out) 그림자를 지우거나 되살림 */
 new MutationObserver(l=>{if(l.some(e=>e.target.matches('.slot')&&/\bout\b/.test(e.oldValue||'')!==e.target.classList.contains('out')))api.paint?.()}).observe(B,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
 return api};

/* 3D 단추. change는 바뀌기 전(false)과 뒤(true)에 불림: 편 책을 덮고, 책상을 다시 맞춤 */
window.depthSwitch=(b,change)=>{
 const told=()=>b.setAttribute('aria-checked',deep());told();
 b.onclick=e=>{e.stopPropagation();change(false);root.dataset.depth=deep()?'flat':'deep';try{localStorage.setItem('blog-depth',root.dataset.depth)}catch(x){}told();change(true)}};
}
