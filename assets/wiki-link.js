/* 위키 링크 v3: [[글 제목]], [[글 제목>보일 글자]]를 링크로 바꿈. 블로그(_includes/wiki-link.html)와 편집 화면(edit.html)이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것
   posts는 [지금 제목, 주소, 옛 제목들]의 목록. 옛 제목(글 정보의 old_titles)으로도 찾고, 지금 제목으로 보여 줌 */
window.WIKI = (function () {
  // 띄어쓰기, 대소문자, 따옴표 모양 차이는 무시하고 제목을 비교
  function key(s) {
    return String(s).normalize('NFC').toLowerCase()
      .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"')
      .replace(/[\u2013\u2014]|-+/g, '-').replace(/\s+/g, '');
  }

  function links(root, posts) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [], n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue.indexOf('[[') > -1 &&
          !n.parentElement.closest('a, code, pre, script, style, textarea, .katex')) list.push(n);
    }
    if (!list.length) return;

    // 지금 제목을 먼저 넣고, 옛 제목은 겹치지 않을 때만 넣음
    var found = new Map();
    function add(title, p) {
      if (!found.has(key(title))) found.set(key(title), p);
    }
    posts.forEach(function (p) { add(p[0], p); });
    posts.forEach(function (p) {
      [].concat(p[2] || []).forEach(function (old) { add(old, p); });
    });

    list.forEach(function (node) {
      var text = node.nodeValue, re = /\[\[([^\[\]]+)\]\]/g;
      var out = document.createDocumentFragment(), last = 0, m;
      while ((m = re.exec(text))) {
        var post = found.get(key(m[1])), label = post && String(post[0]), cut = m[1].indexOf('>');
        if (!post && cut > 0) {
          label = m[1].slice(cut + 1).trim();
          post = found.get(key(m[1].slice(0, cut)));
        }
        if (!post || !label) continue; // 없는 제목은 글자 그대로 둠
        out.appendChild(document.createTextNode(text.slice(last, m.index)));
        var a = document.createElement('a');
        a.href = post[1];
        a.textContent = label;
        a.title = post[0];
        out.appendChild(a);
        last = re.lastIndex;
      }
      if (!last) return;
      out.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(out, node);
    });
  }

  return { links: links };
})();
