/* 칠판의 분필 그림. 미적분은 돌리는 곡면, 선형대수는 끌어서 바꾸는 행렬.
   홈(index.html)과 편집 화면(edit.html)의 보기 모드가 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것.
   cv: 캔버스, cap: 설명 글. 돌려주는 함수에 'calc', 'lin', 'wave'를 넣으면 그 그림을 그림 */
function chalkBoard(cv,cap){
let lin=false,wave=false;
const g=cv.getContext('2d');let turn=.7,tilt=.6,M=[1.4,.5,-.4,1.2],grow=1,raf=0,hold=null;
const noise=i=>{const s=Math.sin(i*127.1)*43758.5;return s-Math.floor(s)-.5};
function chalk(pts,col,w){for(let k=0;k<2;k++){g.beginPath();pts.forEach((p,i)=>g.lineTo(p[0]+noise(i*3+k*7+w)*1.1,p[1]+noise(i*5+k*11+w)*1.1));g.strokeStyle=col;g.globalAlpha=k?.35:.8;g.lineWidth=k?w*1.9:w;g.lineCap=g.lineJoin='round';g.stroke()}g.globalAlpha=1}
function arrow(a,b,col){chalk([a,b],col,3);const t=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const o of[2.6,-2.6])chalk([b,[b[0]+13*Math.cos(t+o),b[1]+13*Math.sin(t+o)]],col,3)}
const unit=()=>Math.min(cv.clientWidth/9.5,cv.clientHeight/5.6);
function draw(){const W=cv.clientWidth,H=cv.clientHeight,r=devicePixelRatio||1;if(!W)return;
 if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}
 g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);
 if(!lin){const k=Math.min(W/3.6,H/2.35),c=Math.cos(turn),s=Math.sin(turn),ty=.75*Math.sin(tilt),tz=.75*Math.cos(tilt),P=(x,y)=>{const z=(wave?Math.sin(2.6*x)*Math.cos(2.6*y)*.5:x*x-y*y)*grow;return[W/2+(x*c-y*s)*k,H/2-((x*s+y*c)*ty+z*tz)*k]};
  for(let i=-6;i<=6;i++){const u=i/6,l=[],m=[];for(let j=-12;j<=12;j++){l.push(P(u,j/12));m.push(P(j/12,u))}chalk(l,i?'#9fd0ff':'#ffd86b',i?1.3:3);chalk(m,i?'#f4f1e6':'#ff9c8a',i?1.1:3)}
  cap.textContent=(wave?'z = sin x · cos y':'z = x² − y²')+'\n끌어서 돌려 보세요';cv.setAttribute('aria-label','분필로 그린 곡면. 화살표 키로 돌릴 수 있음')}
 else{const k=unit(),m=[1+(M[0]-1)*grow,M[1]*grow,M[2]*grow,1+(M[3]-1)*grow],P=(x,y)=>[W/2+(m[0]*x+m[2]*y)*k,H/2-(m[1]*x+m[3]*y)*k];
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();for(let i=-6;i<=6;i++){chalk([P(i,-6),P(i,6)],i?'#9fd0ff':'#f4f1e6',i?1:1.8);chalk([P(-6,i),P(6,i)],i?'#9fd0ff':'#f4f1e6',i?1:1.8)}
  g.beginPath();[[0,0],[1,0],[1,1],[0,1]].forEach(p=>g.lineTo(...P(...p)));g.fillStyle='rgba(255,216,107,.2)';g.fill();arrow(P(0,0),P(1,0),'#ff9c8a');arrow(P(0,0),P(0,1),'#ffd86b');g.restore();
  const f=n=>n.toFixed(1).replace('-','−').replace(/^−0\.0$/,'0.0'),t=`A = [ ${f(M[0])}  ${f(M[2])} ; ${f(M[1])}  ${f(M[3])} ]  넓이 ${f(M[0]*M[3]-M[1]*M[2])}배`;cap.textContent=t+'\n화살표 끝을 끌어 보세요';cv.setAttribute('aria-label','행렬로 바뀐 격자. '+t+'. 화살표 키로 첫 번째 벡터를 움직일 수 있음')}}
function appear(){cancelAnimationFrame(raf);if(matchMedia('(prefers-reduced-motion:reduce)').matches){grow=1;return draw()}const t0=performance.now();(function f(t){const x=Math.min(1,Math.max(0,(t-t0)/900));grow=1-(1-x)**3;draw();if(x<1)raf=requestAnimationFrame(f)})(t0)}
const tip=d=>tilt=Math.max(-1.5,Math.min(1.5,tilt+d));
const at=e=>{const b=cv.getBoundingClientRect(),k=unit();return[(e.clientX-b.left-b.width/2)/k,(b.height/2-e.clientY+b.top)/k]};
const lim=(v,m)=>Math.max(-m,Math.min(m,Math.round(v*10)/10));
cv.onpointerdown=e=>{cancelAnimationFrame(raf);grow=1;cv.setPointerCapture(e.pointerId);const[x,y]=at(e);hold={x:e.clientX,y:e.clientY,i:Math.hypot(x-M[0],y-M[1])<Math.hypot(x-M[2],y-M[3])?0:2}};
cv.onpointermove=e=>{if(!hold)return;if(!lin){turn+=(e.clientX-hold.x)*.01;tip((e.clientY-hold.y)*.01);hold.x=e.clientX;hold.y=e.clientY}else{const[x,y]=at(e);M[hold.i]=lim(x,4);M[hold.i+1]=lim(y,2.5)}draw()};
cv.onpointerup=cv.onpointercancel=()=>hold=null;
cv.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d)return;e.preventDefault();if(!lin){turn+=d[0]*.12;tip(d[1]*.12)}else{M[0]=lim(M[0]+d[0]*.1,4);M[1]=lim(M[1]+d[1]*.1,2.5)}draw()};
const ro=new ResizeObserver(()=>draw());ro.observe(cv);
return k=>{lin=k==='lin';wave=k==='wave';appear()}
}
