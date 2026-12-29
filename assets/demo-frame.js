/* 시뮬레이터(demos/*.html) 안에서 도는 코드. 글 속에 들어 있을 때만 일함.
   바깥 틀(assets/artifact.js)에 내용 길이를 알리고, 낮·밤과 종이색을 받아 맞춤 */
(function () {
  if (parent === self) return;
  var root = document.documentElement, s = document.createElement('style');
  s.textContent = '[data-lamp=night]{--bg:#f3e6cb;--fg:#2a1d14;--mu:#5c4937;--rule:#d5c29e;--soft:#ecdcbb;--c1:#285d96;--c2:#a0430a;--pu:#6d2e97;--ok:#1b6547}' +
    '[data-lamp=night] :is(canvas,svg){mix-blend-mode:multiply}[data-lamp=night] .view #c{background:#faf5ea}[data-lamp=night] .seg button:not([aria-pressed=true]):hover,[data-lamp=night] .btn:not(.play):hover{background:#e0cea9}[data-lamp=night] .eq>div.on{background:#ccd3cb}';
  document.head.append(s);
  addEventListener('message', function (e) {
    var d = e.data; if (e.source !== parent || !d || d.type !== 'demo-lamp') return;
    root.setAttribute('data-lamp', d.lamp === 'night' ? 'night' : 'day');
    root.style.setProperty('--bg', String(d.paper)); /* 바탕은 늘 글 종이와 같은 색 */
  });
  function tell() { parent.postMessage({ type: 'demo-size', height: document.body.getBoundingClientRect().height }, '*'); }
  addEventListener('load', tell);
  new ResizeObserver(tell).observe(document.body);
})();
