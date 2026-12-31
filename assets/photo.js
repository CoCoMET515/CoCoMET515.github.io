/* 글에 사진과 GIF를 넣음. edit.html과 diary.html이 함께 씀. 고치면 두 곳의 ?v= 숫자를 올릴 것.
   사진은 긴 쪽을 1600px로 줄이고 새로 그려서 올림(찍은 곳 같은 정보가 함께 지워짐). 움직이는 그림(GIF, 움직이는 WebP)은 그대로 올림 */
const PHOTO = (() => {
  const LONG = 1600, BIG = 1e7, TYPE = { jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' };
  const is = f => /^image\/(?!svg)/.test(f.type) || /\.(jpe?g|png|gif|webp|heic|heif|avif)$/i.test(f.name);
  const HERE = /^\/photos\/[\w-]+\.(jpg|png|gif|webp)$/;
  const toBlob = (c, type, q) => new Promise((yes, no) => c.toBlob(b => b ? yes(b) : no(Error('사진을 줄이지 못했어요.')), type, q));
  const base64 = b => new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(r.result.split(',')[1]); r.onerror = () => no(Error('파일을 읽지 못했어요.')); r.readAsDataURL(b); });
  async function prepare(f) {
    const head = String.fromCharCode(...new Uint8Array(await f.slice(0, 64).arrayBuffer())), ext = /^GIF8/.test(head) ? 'gif' : /^RIFF[\s\S]{4}WEBP/.test(head) && head.includes('ANIM') ? 'webp' : '';
    if (ext && f.size > BIG) throw Error(`'${f.name}'은(는) ${(f.size / 1e6).toFixed(1)}MB예요. 움직이는 그림은 10MB 이하만 넣을 수 있어요.`);
    let bmp; try { bmp = await createImageBitmap(f); } catch (e) { throw Error(`'${f.name}'은(는) 이 기기에서 열 수 없는 형식이에요. JPG나 PNG로 바꿔서 넣어 주세요.`); }
    let w = bmp.width, h = bmp.height;
    if (ext) { bmp.close(); return { blob: new Blob([f], { type: TYPE[ext] }), ext, w, h }; }
    const k = Math.min(1, LONG / Math.max(w, h)); w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, w, h); bmp.close();
    /* 화면을 찍은 PNG는 글씨가 또렷하게 PNG로. 너무 크면 JPG */
    if (/^\x89PNG/.test(head)) { const b = await toBlob(c, 'image/png'); if (b.size < 8e5) return { blob: b, ext: 'png', w, h }; }
    g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    return { blob: await toBlob(c, 'image/jpeg', .85), ext: 'jpg', w, h };
  }
  /* have: 이미 가진 그림(주소 → blob 주소) */
  const have = new Map(), wait = new Map();
  const get = (src, load) => { if (!wait.has(src)) wait.set(src, load(src.slice(1)).then(b => { const u = URL.createObjectURL(new Blob([b], { type: TYPE[src.split('.').pop()] })); have.set(src, u); return u; }).finally(() => wait.delete(src))); return wait.get(src); };
  let n = 0;
  /* put(주소, base64)로 올리고, 본문에 넣을 코드를 돌려줌 */
  async function add(f, put) {
    const p = await prepare(f), path = `photos/${Date.now().toString(36)}${(n++).toString(36)}-${Math.random().toString(36).slice(2, 6)}.${p.ext}`;
    await put(path, await base64(p.blob)); have.set('/' + path, URL.createObjectURL(p.blob));
    return `<img src="/${path}" alt="${p.ext === 'gif' ? 'GIF' : '사진'}" width="${p.w}" height="${p.h}" loading="lazy">`;
  }
  const near = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); e.target.bring(); } }), { rootMargin: '800px' });
  /* 상자 안의 사진을 보여 줌. hidden: 주소로는 열 수 없음(비공개 저장소). 아니면 아직 사이트에 없을 때만 load로 받아 옴 */
  function show(box, load, hidden) {
    box.querySelectorAll('img').forEach(i => {
      const src = i.getAttribute('src') || ''; if (!HERE.test(src)) return;
      const w = +i.getAttribute('width'), h = +i.getAttribute('height'); i.classList.add('photo'); if (w && h) { i.style.width = `min(100%,${w}px)`; i.style.aspectRatio = w + '/' + h; }
      if (have.has(src)) { i.src = have.get(src); return; }
      i.bring = () => get(src, load).then(u => { i.onerror = null; i.src = u; }, () => { i.alt = '사진을 불러오지 못했어요. 글을 다시 열어 보세요.'; });
      if (hidden) { i.removeAttribute('src'); i.alt = '사진 불러오는 중…'; near.observe(i); } else i.onerror = () => { i.onerror = null; i.bring(); };
    });
  }
  return { is, add, show };
})();
