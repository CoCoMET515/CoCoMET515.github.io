/* 책상 배치와 3D 보기. 블로그 홈(index.html)과 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   3D 설정은 blog-depth에 기억하고, 정한 적이 없으면 꺼져 있음. 화면이 그려지기 전에 정해지도록 책상보다 먼저 불러올 것 */
{
const root=document.documentElement,EYE=1400,UP=-180,deep=()=>root.dataset.depth==='deep';
let saved;try{saved=localStorage.getItem('blog-depth')}catch(e){}
root.dataset.depth=saved==='deep'?'deep':'flat';

/* D: 책상(#desk), P: 나무판(#plane), B: 책들(#books) */
window.deskLayout=(D,P,B)=>{
 let T=0; /* 책상 기울기(도). 판이 길수록 눕혀서 앞쪽 책이 화면을 넘지 않게 함 */
 const plane=()=>{const W=D.clientWidth;return new DOMMatrix().translateSelf(W/2,0).rotateAxisAngleSelf(1,0,0,T).translateSelf(-W/2,0)};
 const project=(x,y,z=0)=>{const p=plane().transformPoint(new DOMPoint(x,y,z)),ex=D.clientWidth/2,k=EYE/(EYE-p.z);return[ex+(p.x-ex)*k,UP+(p.y-UP)*k]};
 return{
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
  /* 밤 불빛(desk.css): 책마다 스탠드(판의 가운데, 위에서 44%)까지의 자리와 밝기, 스탠드 반대쪽으로 지는 그림자를 정함 */
  light(){
   const h=Math.min(270,Math.max(122,innerWidth*.16+60)),X=D.clientWidth/2,Y=P.clientHeight*.44;
   for(const b of B.querySelectorAll('.slot')){
    const x=B.offsetLeft+b.offsetLeft,y=B.offsetTop+b.offsetTop,w=b.offsetWidth,k=b.offsetHeight,dx=x+w/2-X,dy=y+k/2-Y,r=(dx*dx+dy*dy)/h/h,far=v=>Math.max(-20,Math.min(20,v/h*24)).toFixed(1)+'px';
    for(const[n,v]of[['--lx',X-x+'px'],['--ly',Y-y+'px'],['--sx',far(dx)],['--sy',far(dy+h*.2)],['--lit',(1/(1+r)**(2/2.2)).toFixed(2)]])b.style.setProperty(n,v)}},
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
 }};

/* 3D 단추. change는 바뀌기 전(false)과 뒤(true)에 불림: 편 책을 덮고, 책상을 다시 맞춤 */
window.depthSwitch=(b,change)=>{
 const told=()=>b.setAttribute('aria-checked',deep());told();
 b.onclick=e=>{e.stopPropagation();change(false);root.dataset.depth=deep()?'flat':'deep';try{localStorage.setItem('blog-depth',root.dataset.depth)}catch(x){}told();change(true)}};
}
