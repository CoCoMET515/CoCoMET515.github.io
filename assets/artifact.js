/* 시뮬레이터 iframe에 코드, 확대, 저장, 전체화면, 접기 버튼이 있는 틀을 씌움. 블로그 글과 편집 화면(edit.html)이 함께 씀.
   고치면 두 곳의 ?v= 숫자를 올릴 것 */
function makeArtifact(frame) {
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
  var tall = 0;
  function fit() { if (tall) stage.style.setProperty('--h', Math.ceil(tall * steps[at] / 100) + 'px'); }
  /* 낮·밤과 종이색을 안쪽에도 전함. 받지 못하는 시뮬레이터는 artifact.css의 multiply로 종이색에 맞춤 */
  function sync() {
    var root = document.documentElement;
    if (tall) frame.contentWindow.postMessage({ type: 'demo-lamp', lamp: root.getAttribute('data-lamp'), paper: getComputedStyle(root).getPropertyValue('--paper').trim() }, '*');
  }
  function setZoom(i) {
    at = Math.max(0, Math.min(steps.length - 1, i));
    stage.style.setProperty('--z', steps[at] / 100); reset.textContent = steps[at] + '%';
    smaller.disabled = at === 0; bigger.disabled = at === steps.length - 1; fit();
  }
  var smaller = button('−', function () { setZoom(at - 1); }), bigger = button('+', function () { setZoom(at + 1); });
  var reset = button('100%', function () { setZoom(steps.indexOf(100)); });
  smaller.setAttribute('aria-label', '작게'); bigger.setAttribute('aria-label', '크게'); reset.title = '원래 크기로';
  zoom.append(smaller, reset, bigger);
  stage.style.setProperty('--h', (parseInt(frame.getAttribute('height'), 10) || 650) + 'px');

  var copy = button('복사', function () {
    if (code === null) return;
    navigator.clipboard.writeText(code).then(function () { copy.textContent = '복사됨'; }, function () { copy.textContent = '복사 실패'; })
      .then(function () { setTimeout(function () { copy.textContent = '복사'; }, 1500); });
  });
  var save = button('저장', function () {
    var a = make('a'); a.href = src; a.download = name.textContent.replace(/[\\/:*?"<>|]/g, ' ').trim() + '.html';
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
  /* 접으면 제목 줄만 남음. 안쪽 화면은 크기를 그대로 둔 채 가리기만 해서, 펴면 보던 상태가 이어짐. 접힌 줄은 아무 데나 눌러도 펴짐 */
  function setFold(on) {
    box.classList.toggle('artifact--folded', on); fold.textContent = on ? '펴기' : '접기';
    fold.setAttribute('aria-expanded', !on); fold.setAttribute('aria-label', name.textContent + (on ? ' 펴기' : ' 접기'));
  }
  var fold = button('접기', function (e) { e.stopPropagation(); setFold(!box.classList.contains('artifact--folded')); });
  fold.className = 'artifact__fold';
  bar.addEventListener('click', function () { if (box.classList.contains('artifact--folded') && !box.closest('[data-mode=edit]')) setFold(false); });
  bar.append(name, tabs, zoom, copy, save, full, fold);
  frame.before(box); stage.append(frame, pre); box.append(bar, stage); show(false); setFold(false);

  fetch(src).then(function (r) { if (!r.ok) throw Error(r.status); return r.text(); }).then(function (t) {
    code = t; pre.textContent = t;
    var title = new DOMParser().parseFromString(t, 'text/html').title.trim();
    if (title) { name.textContent = title; setFold(box.classList.contains('artifact--folded')); }
  }).catch(function () { pre.textContent = '코드를 불러오지 못했어요.'; });
  makeArtifact.all.push({ box: box, frame: frame, label: label, sync: sync,
    escape: function () { if (box.classList.contains('artifact--full')) cover(false); },
    size: function (h, night) { tall = Math.min(h, 20000); fit(); if (night) box.setAttribute('data-synced', ''); sync(); } });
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
  document.addEventListener('fullscreenchange', function () { each(function (a) { a.label(); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') each(function (a) { a.escape(); }); });
})();
