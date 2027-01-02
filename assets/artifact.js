/* 시뮬레이터 iframe에 코드, 확대, 저장, 전체화면 버튼이 있는 틀을 씌움. 블로그 글과 편집 화면(edit.html)이 함께 씀.
   given: 아직 사이트에 없는 시뮬레이터의 코드(편집 화면에서 방금 올린 것). 없으면 주소에서 읽음.
   고치면 두 곳의 ?v= 숫자를 올릴 것 */
function makeArtifact(frame, given) {
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function button(text, fn) { var b = make('button', '', text); b.type = 'button'; b.onclick = fn; return b; }
  var src = frame.getAttribute('src'), code = null;
  var box = make('div', 'artifact'), bar = make('div', 'artifact__bar'), stage = make('div', 'artifact__stage');
  var name = make('b', '', frame.title || '시뮬레이터'), pre = make('pre', 'artifact__code'), tabs = make('div', 'artifact__tabs');
  pre.hidden = true; pre.tabIndex = 0; pre.textContent = '코드를 불러오는 중…';

  function show(isCode) {
    pre.hidden = !isCode; copy.hidden = !isCode; zoom.hidden = isCode;
    codeTab.setAttribute('aria-pressed', isCode); viewTab.setAttribute('aria-pressed', !isCode);
  }
  var codeTab = button('코드', function () { show(true); }), viewTab = button('미리보기', function () { show(false); });
  tabs.append(codeTab, viewTab);

  var steps = [50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200], at = steps.indexOf(100), zoom = make('div', 'artifact__zoom');
  /* assets/demo-frame.js를 넣은 시뮬레이터는 내용 길이를 알려 줌. 틀 높이를 거기에 맞춤 */
  var tall = 0, given0 = parseInt(frame.getAttribute('height'), 10) || 650;
  /* 높이를 화면(100vh)에 맞추는 시뮬레이터는 한 번 길어진 틀에서는 다시 짧아지지 않음. 배율이나 너비가 바뀌면 안쪽 화면을 잠깐 LOW로 줄여
     내용 길이를 새로 잼. 바깥 상자 높이는 그동안 그대로라 글이 들썩이지 않음. 답이 없으면 전의 높이를 씀 */
  var LOW = 200, probe = 0, found = 0;
  function measure() {
    if (!tall || isFull()) return;
    clearTimeout(probe); found = 0; frame.style.height = LOW + 'px'; probe = setTimeout(measured, 500);
  }
  function measured() {
    clearTimeout(probe); probe = 0; frame.style.height = '';
    if (found) tall = found > LOW + 2 ? found : given0;
    fit();
  }
  function fit() { if (tall) stage.style.setProperty('--h', Math.ceil(tall * steps[at] / 100) + 'px'); }
  /* 낮·밤과 종이색을 안쪽에도 전함. 받지 못하는 시뮬레이터는 artifact.css의 multiply로 종이색에 맞춤 */
  function sync() {
    var root = document.documentElement;
    if (tall) frame.contentWindow.postMessage({ type: 'demo-lamp', lamp: root.getAttribute('data-lamp'), paper: getComputedStyle(root).getPropertyValue('--paper').trim() }, '*');
  }
  function setZoom(i) {
    at = Math.max(0, Math.min(steps.length - 1, i));
    stage.style.setProperty('--z', steps[at] / 100); reset.textContent = steps[at] + '%';
    smaller.disabled = at === 0; bigger.disabled = at === steps.length - 1; if (tall && !isFull()) measure(); else fit();
  }
  var smaller = button('−', function () { setZoom(at - 1); }), bigger = button('+', function () { setZoom(at + 1); });
  var reset = button('100%', function () { setZoom(steps.indexOf(100)); });
  smaller.setAttribute('aria-label', '작게'); bigger.setAttribute('aria-label', '크게'); reset.title = '원래 크기로';
  zoom.append(smaller, reset, bigger);
  stage.style.setProperty('--h', given0 + 'px');

  var copy = button('복사', function () {
    if (code === null) return;
    navigator.clipboard.writeText(code).then(function () { copy.textContent = '복사됨'; }, function () { copy.textContent = '복사 실패'; })
      .then(function () { setTimeout(function () { copy.textContent = '복사'; }, 1500); });
  });
  var save = button('저장', function () {
    var a = make('a'); a.href = given ? URL.createObjectURL(new Blob([given], { type: 'text/html' })) : src; a.download = name.textContent.replace(/[\\/:*?"<>|]/g, ' ').trim() + '.html';
    document.body.append(a); a.click(); a.remove();
  });

  function isFull() { return document.fullscreenElement === box || box.classList.contains('artifact--full'); }
  function label() { full.textContent = isFull() ? '전체화면 닫기' : '전체화면'; }
  function cover(on) { box.classList.toggle('artifact--full', on); document.documentElement.style.overflow = on ? 'hidden' : ''; label(); }
  var full = button('전체화면', function () {
    if (document.fullscreenElement === box) document.exitFullscreen();
    else if (isFull()) cover(false);
    else if (box.requestFullscreen) box.requestFullscreen().catch(function () { cover(true); });
    else cover(true);
  });
  bar.append(name, tabs, zoom, copy, save, full);
  frame.before(box); stage.append(frame, pre); box.append(bar, stage); show(false);

  (given ? Promise.resolve(given) : fetch(src).then(function (r) { if (!r.ok) throw Error(r.status); return r.text(); })).then(function (t) {
    code = t; pre.textContent = t;
    var title = new DOMParser().parseFromString(t, 'text/html').title.trim();
    if (title) name.textContent = title;
  }).catch(function () { pre.textContent = '코드를 불러오지 못했어요.'; });
  /* 화면에서 200px 안에 있을 때만 재생 */
  var near = true;
  function play() { if (tall && frame.contentWindow) frame.contentWindow.postMessage({ type: 'demo-play', on: near }, '*'); }
  if (window.IntersectionObserver) new IntersectionObserver(function (l) { var v = l[l.length - 1].isIntersecting; if (v !== near) { near = v; play(); } }, { rootMargin: '200px', scrollMargin: '200px' }).observe(stage);
  /* 화면을 돌리거나 창 너비를 바꾸거나 전체화면을 닫으면 새로 잼 */
  var wide = 0, later = 0;
  if (window.ResizeObserver) new ResizeObserver(function () {
    var w = stage.clientWidth; if (!w || isFull() || w === wide) return;
    if (wide) { clearTimeout(later); later = setTimeout(measure, 150); } wide = w;
  }).observe(stage);
  makeArtifact.all.push({ box: box, frame: frame, label: label, sync: sync,
    escape: function () { if (box.classList.contains('artifact--full')) cover(false); },
    size: function (h, night, view) {
      h = Math.min(h, 20000);
      if (probe) { if (!(view > LOW + 2)) { found = h; clearTimeout(probe); probe = setTimeout(measured, 90); } }
      /* 늘 틀보다 1px 안팎 크다고 하는 시뮬레이터는 따라 키우면 끝없이 자람. 그만한 차이는 넘김 */
      else if (!tall || !(h > view - 1 && h - view <= 4)) { tall = h; fit(); }
       if (night) box.setAttribute('data-synced', ''); sync(); play(); } });
  return box;
}
makeArtifact.all = [];
(function () {
  /* 편집 화면은 글을 자주 다시 그리므로, 없어진 틀은 목록에서 뺌 */
  function each(fn) { makeArtifact.all = makeArtifact.all.filter(function (a) { return a.box.isConnected; }); makeArtifact.all.forEach(fn); }
  addEventListener('message', function (e) {
    var d = e.data; if (!d || d.type !== 'demo-size' || !(d.height > 0)) return;
    each(function (a) { if (a.frame.contentWindow === e.source) a.size(d.height, d.night !== false, d.view); });
  });
  new MutationObserver(function () { each(function (a) { a.sync(); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lamp'] });
  document.addEventListener('fullscreenchange', function () { each(function (a) { a.label(); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') each(function (a) { a.escape(); }); });
})();
