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

  /* 배율: 글 너비를 꽉 채운 것이 100%이고 처음에는 2/3(67%). 100%까지는 상자도 같이 커지고, 그보다 크면 안쪽만 커짐(artifact.css의 --z).
     휴대폰은 글 너비가 좁아 처음부터 100%. 전체화면의 배율은 따로(처음 100%) */
  var steps = [50, 60, 67, 75, 90, 100, 110, 125, 150, 175, 200], full1 = steps.indexOf(100), phone = matchMedia('(max-width:600px)');
  function first() { return phone.matches ? full1 : steps.indexOf(67); }
  var at = first(), atFull = full1, zoom = make('div', 'artifact__zoom');
  function now() { return isFull() ? atFull : at; }
  /* assets/demo-frame.js를 넣은 시뮬레이터는 내용 길이를 알려 줌. 틀 높이를 거기에 맞춤 */
  var tall = 0, given0 = parseInt(frame.getAttribute('height'), 10) || 650;
  function fit() { var z = steps[at] / 100; stage.style.setProperty('--h', Math.ceil(tall ? tall * z : given0 * Math.min(1, z)) + 'px'); }
  /* 낮·밤과 종이색을 안쪽에도 전함. 받지 못하는 시뮬레이터는 artifact.css의 multiply로 종이색에 맞춤 */
  function sync() {
    var root = document.documentElement;
    if (tall) frame.contentWindow.postMessage({ type: 'demo-lamp', lamp: root.getAttribute('data-lamp'), paper: getComputedStyle(root).getPropertyValue('--paper').trim() }, '*');
  }
  function setZoom(i) {
    i = Math.max(0, Math.min(steps.length - 1, i));
    if (isFull()) atFull = i; else at = i;
    box.style.setProperty('--z', steps[i] / 100); reset.textContent = steps[i] + '%';
    smaller.disabled = i === 0; bigger.disabled = i === steps.length - 1; fit();
  }
  var smaller = button('−', function () { setZoom(now() - 1); }), bigger = button('+', function () { setZoom(now() + 1); });
  var reset = button('', function () { setZoom(isFull() ? full1 : first()); });
  smaller.setAttribute('aria-label', '작게'); bigger.setAttribute('aria-label', '크게'); reset.title = '처음 크기로';
  zoom.append(smaller, reset, bigger); setZoom(at);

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
  function label() { full.textContent = isFull() ? '전체화면 닫기' : '전체화면'; setZoom(now()); }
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
  makeArtifact.all.push({ box: box, frame: frame, label: label, turn: function () { at = first(); setZoom(now()); }, sync: sync,
    escape: function () { if (box.classList.contains('artifact--full')) cover(false); },
    size: function (h, night) { tall = Math.min(h, 20000); fit(); if (night) box.setAttribute('data-synced', ''); sync(); play(); } });
  return box;
}
makeArtifact.all = [];
(function () {
  /* 편집 화면은 글을 자주 다시 그리므로, 없어진 틀은 목록에서 뺌 */
  function each(fn) { makeArtifact.all = makeArtifact.all.filter(function (a) { return a.box.isConnected; }); makeArtifact.all.forEach(fn); }
  addEventListener('message', function (e) {
    var d = e.data; if (!d || d.type !== 'demo-size' || !(d.height > 0)) return;
    each(function (a) { if (a.frame.contentWindow === e.source) a.size(d.height, d.night !== false); });
  });
  new MutationObserver(function () { each(function (a) { a.sync(); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lamp'] });
  matchMedia('(max-width:600px)').addEventListener('change', function () { each(function (a) { a.turn(); }); });
  document.addEventListener('fullscreenchange', function () { each(function (a) { a.label(); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') each(function (a) { a.escape(); }); });
})();
