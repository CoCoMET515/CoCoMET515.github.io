/* 시뮬레이터(demos/*.html) 안에서 도는 코드. 글 속에 들어 있을 때만 일함.
   바깥 틀(assets/artifact.js)에 내용 길이를 알리고, 낮·밤과 종이색을 받아 맞춤.
   편집 화면(edit.html)에서 올리는 파일에는 이 코드가 저절로 들어감.
   밤 색은 html에 data-fit이 있는 것(색 이름이 아래와 같은 것)만 안에서 바꾸고, 나머지는 바깥 틀이 종이색을 덧입힘 */
(function () {
  if (parent === self) return;
  var root = document.documentElement, night = root.hasAttribute('data-fit'), s = document.createElement('style');
  s.textContent = '[data-lamp=night]{--bg:#f2e4cd;--fg:#2a1d14;--mu:#51402f;--rule:#c8c1b6;--soft:#dad3c6;--c1:#1f5488;--c2:#8f3a06;--pu:#65298d;--ok:#155a3d}' +
    '[data-lamp=night] :is(canvas,svg){mix-blend-mode:multiply}[data-lamp=night] .view #c{background:#e6ecf7}[data-lamp=night] .seg button:not([aria-pressed=true]):hover,[data-lamp=night] .btn:not(.play):hover{background:#cac4bb}[data-lamp=night] .eq>div.on{background:#c2c7bb}' +
    '[data-lamp=night] input[type=range]::-webkit-slider-runnable-track{background:linear-gradient(90deg,var(--a,var(--c1)) var(--p,50%),#b0b0ac var(--p,50%))}[data-lamp=night] input[type=range]::-moz-range-track{background:linear-gradient(90deg,var(--a,var(--c1)) var(--p,50%),#b0b0ac var(--p,50%))}';
  if (night) document.head.append(s);
  /* 글을 넘기는 동안에는 움직이는 그림을 멈춤(힘이 약한 휴대폰에서 끊기지 않게). 바깥 틀(assets/artifact.js)이 demo-hold로 알림.
     멈춘 동안 들어온 requestAnimationFrame은 모아 두었다가 풀릴 때 이어 감. 푸는 소식을 못 받아도 1초 뒤에는 스스로 풂 */
  var raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window), held = false, kept = new Map(), real = new Map(), no = 0, safe = 0;
  window.requestAnimationFrame = function (cb) { if (!held) return raf(cb); kept.set(--no, cb); return no; };
  window.cancelAnimationFrame = function (id) { if (id < 0) { kept.delete(id); if (real.has(id)) { caf(real.get(id)); real.delete(id); } } else caf(id); };
  function hold(on) {
    clearTimeout(safe); held = on; if (on) { safe = setTimeout(hold, 1000, false); return; }
    var q = kept; kept = new Map(); q.forEach(function (cb, id) { real.set(id, raf(function (t) { real.delete(id); cb(t); })); });
  }
  addEventListener('message', function (e) {
    var d = e.data; if (e.source !== parent || !d) return;
    if (d.type === 'demo-hold') return hold(!!d.on);
    if (d.type !== 'demo-lamp') return;
    root.setAttribute('data-lamp', d.lamp === 'night' ? 'night' : 'day');
    if (night) root.style.setProperty('--bg', String(d.paper)); /* 바탕은 늘 글 종이와 같은 색 */
  });
  function tall() {
    var b = document.body, bottom = b.getBoundingClientRect().bottom + scrollY + (parseFloat(getComputedStyle(b).marginBottom) || 0), page = root.getBoundingClientRect().height;
    if (Math.abs(page - innerHeight) > 1) bottom = Math.max(bottom, page);
    if (root.scrollHeight > innerHeight + 1) bottom = Math.max(bottom, root.scrollHeight);
    return bottom;
  }
  /* 화면 높이(100vh)를 따라 커지는 시뮬레이터는 틀을 키우면 끝없이 자람. 그런 것은 처음 높이로 되돌리고 그만둠.
     화면에 고정된 그림뿐이라 내용 길이가 거의 없는 것도 처음 높이를 씀 */
  var base = innerHeight, last = null, chase = 0, stop = false;
  function tell() {
    if (stop) return;
    var h = tall(), v = innerHeight, w = innerWidth;
    if (last && last.w === w && v > last.v + 1) chase = h - last.h > (v - last.v) * .95 ? chase + 1 : 0;
    last = { h: h, v: v, w: w };
    if (chase > 1) { stop = true; h = base; }
    parent.postMessage({ type: 'demo-size', height: h < 200 ? base : h, night: night }, '*');
  }
  addEventListener('load', tell); addEventListener('resize', tell);
  new ResizeObserver(tell).observe(document.body);
})();
