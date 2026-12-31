/* 일기장의 성경. 본문은 assets/bible/(책 번호).json: 장마다 [시편 제목, 1절, 2절, …]. 성경전서 개역한글판(대한성서공회 1961, 저작재산권 보호기간 끝남)
   필기는 장마다 비공개 저장소의 bible/(책)-(장).json에 저장. n: 절마다 글자 메모, s: 손글씨 획 {i 이름표, v 붙은 절, c 색, p 좌표들}.
   좌표는 필기 칸 너비를 1000으로 본 값이고, 시작한 절의 위쪽 끝에서 잼. 그래서 화면 너비나 글자 크기가 바뀌어도 그 절을 따라감.
   diary.html의 함수($, el, btn, gh, read, write …)를 함께 씀. 고치면 diary.html의 ?v= 숫자를 올릴 것 */
const BNAMES='창세기,출애굽기,레위기,민수기,신명기,여호수아,사사기,룻기,사무엘상,사무엘하,열왕기상,열왕기하,역대상,역대하,에스라,느헤미야,에스더,욥기,시편,잠언,전도서,아가,이사야,예레미야,예레미야애가,에스겔,다니엘,호세아,요엘,아모스,오바댜,요나,미가,나훔,하박국,스바냐,학개,스가랴,말라기,마태복음,마가복음,누가복음,요한복음,사도행전,로마서,고린도전서,고린도후서,갈라디아서,에베소서,빌립보서,골로새서,데살로니가전서,데살로니가후서,디모데전서,디모데후서,디도서,빌레몬서,히브리서,야고보서,베드로전서,베드로후서,요한일서,요한이서,요한삼서,유다서,요한계시록'.split(','),
 BCH=[50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22],
 BINK=['#2a1d14','#b3261e','#1f5fa8'];
const bArt=()=>{const t=document.createElement('template');t.innerHTML='<svg class="art" viewBox="0 0 100 80" aria-hidden="true"><path d="M50 10v60M32 28h36" stroke-width="2.6"/></svg>';return t.content.firstChild};
let bAt=null,bText=null,bTool='type',bInk=0,bPen=false,bChain=Promise.resolve(),bTimer=0,bGen=0,bHas=null;
const bLast=()=>{try{const v=JSON.parse(localStorage.getItem('diary-bible'));if(BNAMES[v?.b-1]&&v.c>=1&&v.c<=BCH[v.b-1])return v}catch(e){}return null};
const bUnit=b=>b===19?'편':'장',bTitle=(b,c)=>`${BNAMES[b-1]} ${c}${bUnit(b)}`,bKey=(b,c)=>`diary-bible:${b}-${c}`,bPath=(b,c)=>`bible/${b}-${c}.json`;
const bBlank=()=>({n:{},s:[]}),bCopy=x=>JSON.parse(JSON.stringify(x)),bSame=(x,y)=>JSON.stringify(x)===JSON.stringify(y),bShow=t=>$('bstat').textContent=t;

/* 다른 기기에서도 고쳤을 때 합침. base: 마지막으로 맞춘 내용 */
function bMerge(base,mine,his){const n={...his.n};
 for(const v of new Set([...Object.keys(base.n),...Object.keys(mine.n)]))if(mine.n[v]!==base.n[v]){
  if(mine.n[v]===undefined)delete n[v];else if(his.n[v]!==base.n[v]&&his.n[v]&&his.n[v]!==mine.n[v])n[v]=his.n[v]+'\n'+mine.n[v];else n[v]=mine.n[v]}
 const ids=l=>new Set(l.map(x=>x.i)),was=ids(base.s),now=ids(mine.s),his2=ids(his.s);
 return{n,s:[...his.s.filter(x=>now.has(x.i)||!was.has(x.i)),...mine.s.filter(x=>!his2.has(x.i)&&!was.has(x.i))]}}
async function bRead(b,c){const r=await gh(`contents/${bPath(b,c)}?ref=${BRANCH}`);if(r.status===404)return{data:bBlank()};
 const j=await ok(r),t=j.content?j.content:(await ok(await gh('git/blobs/'+j.sha))).content; /* 1MB가 넘으면 내용이 비어서 옴 */
 return{sha:j.sha,data:{...bBlank(),...JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),x=>x.charCodeAt(0))))}}}
/* 고칠 때마다 이 기기에 바로 담고, 잠시 쉬면 저장소에 올림 */
function bTouch(){const a=bAt;if(!a)return;store(bKey(a.b,a.c),JSON.stringify({base:a.base,cur:a.cur}));bShow('쓰는 중…');clearTimeout(bTimer);bTimer=setTimeout(()=>bSave(),3500)}
function bSave(a=bAt){clearTimeout(bTimer);if(!a?.ready||bSame(a.cur,a.base))return bChain;
 return bChain=bChain.then(async()=>{for(let n=0;;n++){if(bSame(a.cur,a.base))return;
  const sent=bCopy(a.cur);
  try{const r=await write(bPath(a.b,a.c),JSON.stringify(sent),a.sha);a.sha=r.content.sha;a.base=sent;bHas?.add(a.b+'-'+a.c);
   if(bSame(a.cur,a.base))try{localStorage.removeItem(bKey(a.b,a.c))}catch(e){}else store(bKey(a.b,a.c),JSON.stringify({base:a.base,cur:a.cur}));
   if(a===bAt)bShow('저장됨 '+new Date().toLocaleTimeString());return}
  catch(e){if(n>1||!/오류 (409|422)/.test(e.message)){if(a===bAt)bShow('이 기기에만 담음. 인터넷이 되면 다시 저장해요.');say('필기를 저장소에 올리지 못해 이 기기에만 담아 뒀어요. '+e.message);return}
   const h=await bRead(a.b,a.c).catch(()=>null);if(!h)continue;a.cur=bMerge(a.base,a.cur,h.data);a.base=h.data;a.sha=h.sha;if(a===bAt)bDraw()}}})}
/* 저장소에 못 올리고 이 기기에만 남은 필기를 앱을 열 때 마저 올림 */
function bFlush(){let keys=[];try{keys=Object.keys(localStorage).filter(k=>k.startsWith('diary-bible:'))}catch(e){}
 for(const k of keys)bChain=bChain.then(async()=>{const [b,c]=k.slice(12).split('-').map(Number);if(bAt?.b===b&&bAt.c===c)return;
  try{const v=JSON.parse(localStorage.getItem(k));if(!v)return;const h=await bRead(b,c),m=bMerge(v.base,v.cur,h.data);if(!bSame(m,h.data))await write(bPath(b,c),JSON.stringify(m),h.sha);if(!(bAt?.b===b&&bAt.c===c))localStorage.removeItem(k)}catch(e){}})}
setInterval(()=>{if(bAt?.ready&&!bSame(bAt.cur,bAt.base)&&!document.activeElement?.closest?.('#bverses')&&!bStroke)bSave()},30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){document.activeElement?.closest?.('#bverses')&&document.activeElement.blur();bSave()}});

/* 장 열기. 본문을 먼저 보여 주고, 필기는 받는 대로 얹음 */
async function bOpen(b,c){
 if(!$('ed').hidden)$('close').click();if(bAt)await bBlur();bSave();
 const a=bAt={b,c,cur:bBlank(),base:bBlank(),ready:false},gen=++bGen;store('diary-bible',JSON.stringify({b,c}));
 $('bible').hidden=false;$('bbook').value=b;bChapters();$('bh').textContent=bTitle(b,c);$('bprev').disabled=b===1&&c===1;$('bnext').disabled=b===66&&c===22;bShow('불러오는 중…');scrollTo(0,0);
 try{if(bText?.b!==b){const r=await fetch(`/assets/bible/${b}.json`);if(!r.ok)throw Error('본문을 불러오지 못했어요.');const t=await r.json();if(gen!==bGen)return;bText={b,t}}}
 catch(e){if(gen===bGen){$('bverses').replaceChildren();bShow('본문을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.')}return}
 bRows();
 let keep=null;try{keep=JSON.parse(localStorage.getItem(bKey(b,c)))}catch(e){}
 try{const h=await bChain.then(()=>bRead(b,c));if(gen!==bGen)return;a.sha=h.sha;a.base=h.data;a.cur=keep?bMerge(keep.base,keep.cur,h.data):bCopy(h.data);a.ready=true;bShow('');bDraw();if(keep)bSave()}
 catch(e){if(gen!==bGen)return;bShow('필기를 불러오지 못했어요. '+e.message);$('bverses').dataset.off='1'}
}
/* 필기가 있는 장에는 목록에 ✎ 표시 */
function bChapters(){const b=+$('bbook').value,c=bAt?.b===b?bAt.c:0;$('bchap').replaceChildren(...Array.from({length:BCH[b-1]},(_,i)=>{const o=new Option((i+1)+bUnit(b)+(bHas?.has(b+'-'+(i+1))?' ✎':''),i+1);o.selected=i+1===c;return o}))}
async function bWhere(){if(bHas)return;try{const r=await gh('contents/bible?ref='+BRANCH);if(r.status===404){bHas=new Set();return}bHas=new Set((await ok(r)).map(x=>x.name.replace('.json','')));bChapters()}catch(e){}}
function bRows(){const v=bText.t[bAt.c-1];delete $('bverses').dataset.off;
 $('bverses').replaceChildren(...(v[0]?[el('p','btitle',v[0])]:[]),...v.slice(1).map((t,i)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 1000 1000');s.setAttribute('aria-hidden','true');
  const note=el('div','bn',el('div','bm'),s),r=el('div','bv',el('p','',el('sup','',''+(i+1)),t),note);r.dataset.v=i+1;note.title=(i+1)+'절 필기';return r}));bDraw()}
const bRow=v=>$('bverses').querySelector(`.bv[data-v="${v}"]`);
const bD=p=>{if(p.length<3)return`M${p[0]} ${p[1]}h.1`;let d=`M${p[0]} ${p[1]}`;for(let i=2;i<p.length-2;i+=2)d+=`Q${p[i]} ${p[i+1]} ${(p[i]+p[i+2])/2} ${(p[i+1]+p[i+3])/2}`;return d+`L${p[p.length-2]} ${p[p.length-1]}`};
function bInkOn(s){const x=document.createElementNS('http://www.w3.org/2000/svg','path');x.setAttribute('d',bD(s.p));x.setAttribute('stroke',BINK[s.c]||BINK[0]);x.dataset.i=s.i;return x}
/* 메모와 획을 다시 그림. 좁은 칸에서 쓴 글씨가 넓은 칸에서 커져 다음 절을 덮지 않게 칸 높이를 확보함 */
function bDraw(){if(!bAt)return;const W=$('bverses').querySelector('.bn')?.clientWidth||0;
 for(const r of $('bverses').querySelectorAll('.bv')){const v=r.dataset.v,m=r.querySelector('.bm'),l=bAt.cur.s.filter(s=>s.v==v);
  if(!m.querySelector('textarea'))m.textContent=bAt.cur.n[v]||'';r.querySelector('svg').replaceChildren(...l.map(bInkOn));
  let low=0;for(const s of l)for(let i=1;i<s.p.length;i+=2)low=Math.max(low,s.p[i]);r.querySelector('.bn').style.minHeight=low?low/1000*W+8+'px':''}}
let bWide=0;

/* 글자 메모: 절 옆 칸을 누르면 그 자리에서 씀 */
function bType(r){const m=r.querySelector('.bm');if(m.querySelector('textarea'))return;const v=r.dataset.v,a=bAt,t=document.createElement('textarea');t.value=a.cur.n[v]||'';t.rows=1;t.setAttribute('aria-label',v+'절 메모');
 const fit=()=>{t.style.height='auto';t.style.height=t.scrollHeight+2+'px'};
 t.oninput=()=>{if(t.value.trim())a.cur.n[v]=t.value;else delete a.cur.n[v];fit();bTouch()};
 t.onblur=()=>{if(a.cur.n[v])a.cur.n[v]=a.cur.n[v].trimEnd();if(t.isConnected)m.textContent=a.cur.n[v]||''};
 m.replaceChildren(t);fit();t.focus({preventScroll:true})}
const bBlur=async()=>{const t=document.activeElement;if(t?.closest?.('#bverses'))t.blur()};
/* 손글씨: 필기 칸에서 펜이나 손가락, 마우스로 씀. 펜을 한 번이라도 쓰면 그 뒤로 손가락은 무시(손바닥이 닿아도 안 그어짐) */
let bStroke=null;
const bPoint=(e,box)=>[Math.round((e.clientX-box.left)/box.width*1000),Math.round((e.clientY-box.top)/box.width*1000)];
function bRub(e){const x=e.clientX,y=e.clientY;let hit=false;for(const n of $('bverses').querySelectorAll('.bn')){const box=n.getBoundingClientRect(),k=1000/box.width,px=(x-box.left)*k,py=(y-box.top)*k,far=11*k;
  for(const g of [...n.querySelectorAll('path')]){const s=bAt.cur.s.find(q=>q.i===g.dataset.i);if(!s)continue;
   let near=false;for(let i=0;i<s.p.length&&!near;i+=2){const ax=s.p[i],ay=s.p[i+1],bx=s.p[i+2]??ax,by=s.p[i+3]??ay,l=(bx-ax)**2+(by-ay)**2,t=l?Math.max(0,Math.min(1,((px-ax)*(bx-ax)+(py-ay)*(by-ay))/l)):0;near=Math.hypot(ax+t*(bx-ax)-px,ay+t*(by-ay)-py)<far}
   if(near){bAt.cur.s=bAt.cur.s.filter(q=>q!==s);g.remove();hit=true}}}
 if(hit)bTouch()}
function bEvents(){const z=$('bverses');new ResizeObserver(()=>{const w=$('bverses').clientWidth;if(w&&w!==bWide&&!bStroke){bWide=w;bDraw()}}).observe($('bverses'));
 z.addEventListener('click',e=>{const r=e.target.closest('.bn')?.parentNode;if(!r||bTool!=='type'||view)return;if(!bAt?.ready)return say('필기를 불러온 뒤에 쓸 수 있어요.');bType(r)});
 z.addEventListener('pointerdown',e=>{const n=e.target.closest('.bn');if(!n||bTool==='type'||view||bStroke||e.button>0)return;if(!bAt?.ready)return say('필기를 불러온 뒤에 쓸 수 있어요.');
  if(e.pointerType==='pen')bPen=true;if(bPen&&e.pointerType==='touch')return;e.preventDefault();z.setPointerCapture(e.pointerId);
  if(bTool==='rub'){bStroke={id:e.pointerId,rub:true};return bRub(e)}
  const box=n.getBoundingClientRect(),s={i:Date.now().toString(36)+Math.random().toString(36).slice(2,5),v:+n.parentNode.dataset.v,c:bInk,p:bPoint(e,box)},g=bInkOn(s);n.querySelector('svg').append(g);bStroke={id:e.pointerId,n,s,g}});
 z.addEventListener('pointermove',e=>{if(!bStroke||e.pointerId!==bStroke.id)return;if(bStroke.rub)return bRub(e);
  const box=bStroke.n.getBoundingClientRect(),p=bStroke.s.p,all=e.getCoalescedEvents?.()||[];for(const q of all.length?all:[e]){const[x,y]=bPoint(q,box);if(Math.hypot(x-p[p.length-2],y-p[p.length-1])>=4)p.push(x,y)}
  bStroke.g.setAttribute('d',bD(p))});
 const end=e=>{if(!bStroke||e.pointerId!==bStroke.id)return;const k=bStroke;bStroke=null;if(k.rub)return;bAt.cur.s.push(k.s);bTouch()};
 z.addEventListener('pointerup',end);z.addEventListener('pointercancel',e=>{if(bStroke&&!bStroke.rub&&e.pointerId===bStroke.id){bStroke.g.remove();bStroke=null}else end(e)});
 $('bbook').append(...[['구약',0,39],['신약',39,66]].map(([t,x,y])=>{const g=document.createElement('optgroup');g.label=t;g.append(...BNAMES.slice(x,y).map((n,i)=>new Option(n,x+i+1)));return g}));
 $('bbook').onchange=()=>bOpen(+$('bbook').value,1);$('bchap').onchange=()=>bOpen(+$('bbook').value,+$('bchap').value);
 const step=d=>{let{b,c}=bAt;c+=d;if(c<1){b--;c=BCH[b-1]}else if(c>BCH[b-1]){b++;c=1}bOpen(b,c)};$('bprev').onclick=()=>step(-1);$('bnext').onclick=$('bmore').onclick=()=>step(1);
 let size=18;try{size=+localStorage.getItem('diary-bible-size')||18}catch(e){}const zoom=d=>{size=Math.max(14,Math.min(30,size+d));$('bible').style.setProperty('--bs',size+'px');store('diary-bible-size',size);bDraw()};zoom(0);$('bless').onclick=()=>zoom(-2);$('bbig').onclick=()=>zoom(2);
 const tool=t=>{bBlur();bTool=t;z.dataset.tool=t;document.querySelectorAll('[data-btool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.btool===t));$('binks').hidden=t!=='pen'};document.querySelectorAll('[data-btool]').forEach(b=>b.onclick=()=>tool(b.dataset.btool));
 $('binks').replaceChildren(...['검정','빨강','파랑'].map((n,i)=>{const b=btn('',n+' 펜',()=>{bInk=i;[...$('binks').children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i))});b.style.setProperty('--k',BINK[i]);b.setAttribute('aria-pressed',i===0);return b}));tool('type');
 $('bundo').onclick=()=>{const s=bAt?.cur.s;if(!bAt?.ready||!s.length)return;s.pop();bDraw();bTouch()};$('bclose').onclick=bClose}
function bClose(){if($('bible').hidden)return;bBlur();bSave();bAt=null;bGen++;$('bible').hidden=true;render();scrollTo(0,0)}
/* 책상에 놓인 성경의 오른쪽 면과 목차: 책 목록 */
function bList(){const l=bLast(),go=(b,c)=>()=>{bWhere();bOpen(b,c)};
 return[...(l?[Object.assign(btn('이어 읽기: '+bTitle(l.b,l.c),'이어 읽기 '+bTitle(l.b,l.c),()=>{const x=bLast()||l;go(x.b,x.c)()}),{className:'bgo'})]:[]),
  ...[['구약',0,39],['신약',39,66]].flatMap(([t,x,y])=>[el('h3','',t),el('div','bbooks',...BNAMES.slice(x,y).map((n,i)=>btn(n,n+' 열기',go(x+i+1,1))))])]}
