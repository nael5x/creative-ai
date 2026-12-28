/* Creative AI brand interactions (redesign phase 1).
   G3 light rays on the home hero, T1 blur-in headline, K5 search palette over the real
   catalog, mobile menu, C3 card spotlight, C5 tilt and S7 reveal. Everything degrades to a
   static page when JavaScript, WebGL or motion is unavailable. */
(() => {
  "use strict";
  const doc = document.documentElement;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) doc.classList.add("js-motion");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
  const lang = () => (doc.lang === "ar" ? "ar" : "en");

  /* ---------- G3 light rays (one WebGL canvas, paused off-screen) ---------- */
  const RAYS = "precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;" +
    "void main(){vec2 uv=gl_FragCoord.xy/r;float as=r.x/r.y;vec2 p=vec2((uv.x-.5)*as,uv.y);" +
    "vec2 o=vec2((m.x-.5)*.35*as,1.18);vec2 d=p-o;float a=atan(d.x,-d.y);float dist=length(d);" +
    "float ry=pow(.5+.5*sin(a*18.+t*.35),6.)*.55+pow(.5+.5*sin(a*31.-t*.22+1.3),8.)*.4+pow(.5+.5*sin(a*9.+t*.15+2.1),4.)*.5;" +
    "float fan=smoothstep(.8,0.,abs(a));float v=ry*fan*exp(-dist*1.3)+exp(-pow(abs(a)*3.,2.))*exp(-dist*2.)*.65;" +
    "vec3 col=vec3(.024,.047,.149)+vec3(.114,.243,.843)*v*1.45+vec3(.62,.72,1.)*pow(v,2.)*.55;" +
    "col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.025;gl_FragColor=vec4(col,1.);}";

  function lightRays(host) {
    const c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    host.prepend(c);
    let gl = null;
    try { gl = c.getContext("webgl", {antialias: false, premultipliedAlpha: false}); } catch (e) { gl = null; }
    if (!gl) { c.remove(); return; }
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, RAYS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { c.remove(); return; }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ur = gl.getUniformLocation(prog, "r"), ut = gl.getUniformLocation(prog, "t"), um = gl.getUniformLocation(prog, "m");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5), t0 = performance.now();
    let mx = .5, target = .5, raf = 0, visible = true;
    const size = () => { c.width = Math.max(1, c.clientWidth * dpr | 0); c.height = Math.max(1, c.clientHeight * dpr | 0); gl.viewport(0, 0, c.width, c.height); };
    const draw = tt => { mx += (target - mx) * .04; gl.uniform2f(ur, c.width, c.height); gl.uniform1f(ut, tt); gl.uniform2f(um, mx, .5); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const loop = () => { raf = 0; if (!visible || document.hidden) return; draw((performance.now() - t0) / 1000); raf = requestAnimationFrame(loop); };
    if ("ResizeObserver" in window) new ResizeObserver(() => { size(); if (reduce) draw(8); }).observe(c);
    size();
    if (reduce) { draw(8); return; }
    window.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); target = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); }, {passive: true});
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop(); }).observe(c);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !raf) loop(); });
    loop();
  }
  document.querySelectorAll("[data-rays]").forEach(lightRays);

  /* ---------- B5 shader dithering (About hero; one still frame under reduced motion) ---------- */
  const DITHER = "precision mediump float;uniform vec2 r;uniform float t;" +
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}" +
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}" +
    "float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}float bayer(vec2 a){return b2(.5*a)*.25+b2(a);}" +
    "void main(){vec2 px=gl_FragCoord.xy;vec2 uv=px/r;float as=r.x/r.y;vec2 p=vec2(uv.x*as,uv.y)*2.6;" +
    "float v=n(p+vec2(t*.05,t*.03))*.6+n(p*2.1-vec2(t*.04,0.))*.3+n(p*4.3+t*.02)*.1;" +
    "v=v*.85+(1.-uv.y)*.35-.12;float cell=3.;float d=step(bayer(px/cell),v);" +
    "vec3 navy=vec3(.024,.047,.149),blue=vec3(.114,.243,.843);gl_FragColor=vec4(mix(navy,blue,d*.9),1.);}";
  function dither(host) {
    const c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    host.prepend(c);
    let gl = null;
    try { gl = c.getContext("webgl", {antialias: false}); } catch (e) { gl = null; }
    if (!gl) { c.remove(); return; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, DITHER));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { c.remove(); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ur = gl.getUniformLocation(prog, "r"), ut = gl.getUniformLocation(prog, "t"), t0 = performance.now();
    let raf = 0, visible = true;
    const size = () => { c.width = Math.max(1, c.clientWidth | 0); c.height = Math.max(1, c.clientHeight | 0); gl.viewport(0, 0, c.width, c.height); };
    const draw = tt => { gl.uniform2f(ur, c.width, c.height); gl.uniform1f(ut, tt); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const loop = () => { raf = 0; if (!visible || document.hidden) return; draw((performance.now() - t0) / 1000); raf = requestAnimationFrame(loop); };
    if ("ResizeObserver" in window) new ResizeObserver(() => { size(); if (reduce) draw(12); }).observe(c);
    size();
    if (reduce) { draw(12); return; }
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop(); }).observe(c);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !raf) loop(); });
    loop();
  }
  document.querySelectorAll("[data-dither]").forEach(dither);

  /* ---------- T1 blur-in headline (re-run after each language switch) ---------- */
  let lastHeadline = "";
  function splitWords(el) {
    if (!el || reduce) return;
    const instant = el.textContent === lastHeadline;
    lastHeadline = el.textContent;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3 && n.textContent.trim()) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement("span"); s.className = instant ? "word in" : "word"; s.textContent = part; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("word")) walk(n);
      });
    };
    walk(el);
    if (!instant) el.querySelectorAll(".word").forEach((w, i) => setTimeout(() => w.classList.add("in"), 80 + i * 70));
  }
  const headline = document.querySelector("[data-blur-words]");
  if (headline) {
    splitWords(headline);
    new MutationObserver(() => { if (!headline.querySelector(".word")) splitWords(headline); }).observe(headline, {childList: true});
  }

  /* ---------- Mobile menu ---------- */
  document.querySelectorAll(".menu-toggle").forEach(btn => {
    const bar = btn.closest(".top");
    btn.addEventListener("click", () => { const open = bar.classList.toggle("open"); btn.setAttribute("aria-expanded", String(open)); });
  });

  /* ---------- C3 spotlight + C5 tilt ---------- */
  document.addEventListener("pointermove", e => {
    const card = e.target.closest && e.target.closest(".spot,.card,.tool-card,.hub-link,.category-home-card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", (e.clientX - r.left) + "px");
    card.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, {passive: true});
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    document.querySelectorAll(".choice").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------- S7 reveal ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin: "0px 0px -8% 0px"});
    document.querySelectorAll(".reveal").forEach(el => io.observe(el));
  } else document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));

  /* ---------- K5 search palette over data/tools.json ---------- */
  const COPY = {
    en: {ph: "Search 600+ tools by name, task or category…", tools: "Tools", pages: "Pages", none: "No matching tools. Try another word.",
      nav: "to move", open: "to open", close: "to close", label: "Search the catalog",
      pagesList: [["tools.html", "All tools"], ["categories.html", "Categories"], ["recommend.html", "Guided finder"], ["compare.html", "Compare tools"], ["updates.html", "Updates"], ["new.html", "Newly tracked"], ["submit.html", "Suggest a tool"]]},
    ar: {ph: "ابحث بين أكثر من 600 أداة بالاسم أو المهمة أو التصنيف…", tools: "الأدوات", pages: "الصفحات", none: "لا توجد أدوات مطابقة. جرّب كلمة أخرى.",
      nav: "للتنقل", open: "للفتح", close: "للإغلاق", label: "ابحث في الدليل",
      pagesList: [["tools.html", "كل الأدوات"], ["categories.html", "التصنيفات"], ["recommend.html", "مساعد الاختيار"], ["compare.html", "قارن الأدوات"], ["updates.html", "التحديثات"], ["new.html", "المتتبع حديثًا"], ["submit.html", "اقترح أداة"]]}
  };
  let catalog = null, loading = null, items = [], index = 0, lastFocus = null;
  const pal = document.createElement("div");
  pal.className = "palette";
  pal.id = "searchPalette";
  pal.setAttribute("role", "dialog");
  pal.setAttribute("aria-modal", "true");
  pal.innerHTML = '<div class="palette-box"><div class="palette-in"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="paletteInput" type="search" autocomplete="off" spellcheck="false"></div><div class="palette-list" id="paletteList" role="listbox"></div><div class="palette-foot" id="paletteFoot"></div></div>';
  document.body.appendChild(pal);
  const input = pal.querySelector("#paletteInput"), list = pal.querySelector("#paletteList"), foot = pal.querySelector("#paletteFoot");

  const load = () => loading || (loading = fetch("data/tools.json", {cache: "default"})
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(rows => { catalog = rows.filter(x => Array.isArray(x) && x.length === 6 && x.every(v => typeof v === "string" && v.trim()) && /^https?:\/\//.test(x[5])); })
    .catch(() => { catalog = []; })
    .then(render));

  function render() {
    const t = COPY[lang()], q = input.value.trim().toLowerCase(), q2 = `?lang=${lang()}`;
    input.placeholder = t.ph;
    input.setAttribute("aria-label", t.label);
    foot.innerHTML = `<span><kbd>↑</kbd> <kbd>↓</kbd> ${esc(t.nav)}</span><span><kbd>Enter</kbd> ${esc(t.open)}</span><span><kbd>Esc</kbd> ${esc(t.close)}</span>`;
    let html = "";
    const pages = t.pagesList.filter(([, name]) => !q || name.toLowerCase().includes(q));
    if (catalog === null) html = `<div class="palette-empty">…</div>`;
    else {
      const tools = (q ? catalog.filter(x => [x[0], x[1], x[2], x[3]].join(" ").toLowerCase().includes(q))
        .sort((a, b) => (b[0].toLowerCase().startsWith(q) - a[0].toLowerCase().startsWith(q)) || a[0].localeCompare(b[0])) : catalog.slice(0, 6)).slice(0, 8);
      if (tools.length) html += `<h4>${esc(t.tools)}</h4>` + tools.map(x => {
        const logo = window.CreativeAIIcons ? window.CreativeAIIcons.markup(x[0], x[5]) : "";
        return `<a role="option" href="tool.html?tool=${encodeURIComponent(x[0])}&lang=${lang()}">${logo}<span>${esc(x[0])}</span><small>${esc(x[1])}</small></a>`;
      }).join("");
      if (pages.length) html += `<h4>${esc(t.pages)}</h4>` + pages.map(([href, name]) => `<a role="option" href="${href}${q2}"><span>${esc(name)}</span></a>`).join("");
      if (!html) html = `<div class="palette-empty">${esc(t.none)}</div>`;
    }
    list.innerHTML = html;
    items = [...list.querySelectorAll("a")];
    index = 0;
    highlight();
  }
  function highlight() { items.forEach((a, i) => { a.classList.toggle("sel", i === index); a.setAttribute("aria-selected", String(i === index)); }); if (items[index]) items[index].scrollIntoView({block: "nearest"}); }
  function open(q) { lastFocus = document.activeElement; pal.classList.add("on"); input.value = q || ""; render(); load(); setTimeout(() => input.focus(), 20); }
  function close() { pal.classList.remove("on"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  input.addEventListener("input", render);
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); index = Math.min(items.length - 1, index + 1); highlight(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); index = Math.max(0, index - 1); highlight(); }
    else if (e.key === "Enter" && items[index]) { e.preventDefault(); location.href = items[index].href; }
    else if (e.key === "Tab") { e.preventDefault(); }
  });
  pal.addEventListener("click", e => { if (e.target === pal) close(); });
  document.addEventListener("keydown", e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.classList.contains("on") ? close() : open(); }
    else if (e.key === "/" && !typing && !pal.classList.contains("on")) { e.preventDefault(); open(); }
    else if (e.key === "Escape" && pal.classList.contains("on")) close();
  });
  document.querySelectorAll("[data-open-search]").forEach(b => b.addEventListener("click", () => open()));
  window.CreativeAISearch = {open, close};

  /* ---------- Sonner-style toasts for real actions (copy link, stack changes) ---------- */
  let toaster = null;
  window.CreativeAIToast = (message, opts = {}) => {
    if (!message) return;
    if (!toaster) {
      toaster = document.createElement("section");
      toaster.className = "toaster";
      toaster.setAttribute("role", "status");
      toaster.setAttribute("aria-live", "polite");
      document.body.appendChild(toaster);
    }
    const item = document.createElement("div");
    item.className = "toast" + (opts.tone ? " " + opts.tone : "");
    item.innerHTML = '<span class="toast-dot" aria-hidden="true"></span><span class="toast-text"></span>';
    item.querySelector(".toast-text").textContent = message;
    toaster.appendChild(item);
    while (toaster.children.length > 3) toaster.firstElementChild.remove();
    requestAnimationFrame(() => item.classList.add("in"));
    const remove = () => { item.classList.remove("in"); setTimeout(() => item.remove(), reduce ? 0 : 220); };
    setTimeout(remove, opts.duration || 3200);
    item.addEventListener("click", remove);
  };

  /* ---------- Shared chrome copy follows the page language ---------- */
  const CHROME = {en: {search: "Search the catalog", menu: "Menu"}, ar: {search: "ابحث في الدليل", menu: "القائمة"}};
  const syncChrome = () => {
    const l = lang(), c = CHROME[l];
    document.querySelectorAll("[data-open-search]").forEach(b => b.setAttribute("aria-label", c.search));
    document.querySelectorAll(".menu-toggle").forEach(b => b.setAttribute("aria-label", c.menu));
    document.querySelectorAll("[data-en][data-ar]").forEach(el => { el.textContent = el.dataset[l]; });
    const bt = document.body.dataset[l === "ar" ? "titleAr" : "titleEn"]; if (bt) document.title = bt;
    document.querySelectorAll("[data-label-en][data-label-ar]").forEach(el => el.setAttribute("aria-label", el.dataset[l === "ar" ? "labelAr" : "labelEn"]));
    input.setAttribute("aria-label", COPY[l].label);
    document.querySelectorAll("a[data-keep-lang]").forEach(a => { const u = new URL(a.getAttribute("href"), location.href); u.searchParams.set("lang", l); a.href = u.pathname.split("/").pop() + u.search; });
    if (pal.classList.contains("on")) render();
  };
  new MutationObserver(syncChrome).observe(doc, {attributes: true, attributeFilter: ["lang"]});
  syncChrome();
})();
