/* 아이패드·아이폰의 크롬은 화면을 돌려도 페이지에는 돌기 전 너비를 알려 줄 때가 있음(가로에서 오른쪽이 하얗게 비고, 세로에서 오른쪽이 잘림).
   창 너비 outerWidth는 맞으므로, 이 값이 바뀌면 페이지 너비를 맞춤. 블로그(_includes/head/custom.html)와 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것 */
if(/CriOS/.test(navigator.userAgent)){
 const root=document.documentElement;let seen=0;
 const frames=f=>requestAnimationFrame(()=>requestAnimationFrame(f));
 const fit=()=>{
  const w=outerWidth,meta=document.querySelector('meta[name=viewport]');
  if(!w||!meta||w!==seen||Math.abs((parseFloat(root.style.width)||root.clientWidth)-w)<=1)return;
  root.style.width='';meta.content=meta.content.replace(/width=[^,]+/,'width='+w);
  /* 브라우저가 옛 너비보다 좁게는 못 줄이는 때가 있어, 그때는 내용의 너비를 직접 줄임 */
  frames(()=>{if(w===outerWidth&&root.clientWidth>w+1)root.style.width=w+'px';dispatchEvent(new Event('resize'))})};
 setInterval(()=>{if(outerWidth!==seen){seen=outerWidth;for(const t of[150,500,1200,2500])setTimeout(fit,t)}},250)}
