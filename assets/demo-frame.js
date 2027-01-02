/* 시뮬레이터(demos/*.html) 안에서 도는 코드. 글 속에 들어 있을 때만 일함.
   바깥 틀(assets/artifact.js)에 내용 길이를 알리고, 낮·밤과 종이색을 받아 맞춤.
   편집 화면(edit.html)에서 올리는 파일에는 이 코드가 저절로 들어감.
   밤 색은 html에 data-fit이 있는 것(색 이름이 아래와 같은 것)만 안에서 바꾸고, 나머지는 바깥 틀이 종이색을 덧입힘 */
(function () {
  if (parent === self) return;
  var root = document.documentElement, night = root.hasAttribute('data-fit'), s = document.createElement('style');
  s.textContent = '[data-lamp=night] :is(canvas,svg){mix-blend-mode:multiply}[data-lamp=night] .view #c{background:#e6ecf7}[data-lamp=night] .seg button:not([aria-pressed=true]):hover,[data-lamp=night] .btn:not(.play):hover{background:var(--hover)}[data-lamp=night] .eq>div.on{background:var(--on)}' +
    '[data-lamp=night] input[type=range]::-webkit-slider-runnable-track{background:linear-gradient(90deg,var(--a,var(--c1)) var(--p,50%),var(--track) var(--p,50%))}[data-lamp=night] input[type=range]::-moz-range-track{background:linear-gradient(90deg,var(--a,var(--c1)) var(--p,50%),var(--track) var(--p,50%))}';
  if (night) document.head.append(s);
  /* 밤 색. 색 적응을 하기 전의 전구 빛(5400K)에서 종이가 #f2e4cd일 때의 값. 바깥 틀이 지금 종이색을 알려 주면 종이가 바뀐 비율만큼 셋(빨강, 초록, 파랑)을 똑같이 바꿈(assets/sun.js의 색 적응을 그대로 따라감) */
  var BASE = [242, 228, 205], NIGHT = { fg: '2a1d14', mu: '51402f', rule: 'c8c1b6', soft: 'dad3c6', c1: '1f5488', c2: '8f3a06', pu: '65298d', ok: '155a3d', hover: 'cac4bb', on: 'c2c7bb', track: 'b0b0ac' };
  function tint(on, paper) {
    var p = (String(paper).match(/^rgb\((\d+), ?(\d+), ?(\d+)\)$/) || [0].concat(BASE)).slice(1);
    for (var n in NIGHT) {
      if (!on) { root.style.removeProperty('--' + n); continue; }
      root.style.setProperty('--' + n, 'rgb(' + [0, 1, 2].map(function (i) { return Math.min(255, Math.round(parseInt(NIGHT[n].substr(i * 2, 2), 16) * p[i] / BASE[i])); }) + ')');
    }
  }
  /* 화면 가까이 있을 때만 움직임. 바깥 틀(assets/artifact.js)이 멀어지거나 가까워질 때 demo-play로 알림.
     멈춘 동안 들어온 requestAnimationFrame은 모아 두었다가 가까워지면 이어 감 */
  var raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window), far = false, kept = new Map(), real = new Map(), no = 0;
  window.requestAnimationFrame = function (cb) { if (!far) return raf(cb); kept.set(--no, cb); return no; };
  window.cancelAnimationFrame = function (id) { if (id < 0) { kept.delete(id); if (real.has(id)) { caf(real.get(id)); real.delete(id); } } else caf(id); };
  function play(on) {
    far = !on; if (far) return;
    var q = kept; kept = new Map(); q.forEach(function (cb, id) { real.set(id, raf(function (t) { real.delete(id); cb(t); })); });
  }
  addEventListener('message', function (e) {
    var d = e.data; if (e.source !== parent || !d) return;
    if (d.type === 'demo-play') return play(!!d.on);
    if (d.type !== 'demo-lamp') return;
    root.setAttribute('data-lamp', d.lamp === 'night' ? 'night' : 'day');
    if (night) tint(d.lamp === 'night', d.paper);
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
    parent.postMessage({ type: 'demo-size', height: h < 200 ? base : h, night: night, view: innerHeight }, '*');
  }
  addEventListener('load', tell); addEventListener('resize', tell);
  new ResizeObserver(tell).observe(document.body);
})();
