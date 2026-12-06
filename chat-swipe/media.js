// 톡클라우드 미디어 화면 (Figma 811:21350)
// 움직임 기반: Figma 800:19648 (공유 미디어 '하이퍼 스피드 스크롤' — 핀치로 열 수 바꾸기, 날짜 말풍선 빠른 스크롤, 캘린더로 날짜 이동)
(() => {
  const $ = s => document.querySelector(s);
  const media = $("#media"), sc = $("#mScroll"), content = $("#mContent");
  const fast = $("#mFast"), pill = $("#mPill"), thumb = $("#mThumb"), zone = $("#mZone");
  const cal = $("#cal");
  const IMG = "img/media/";

  // ───────── 격자 배치 ─────────
  const W = 402, GAP = 1.5;
  const LEVELS = [3, 4, 5, 7];            // 06 기본 3열 · 05 4열 · 02 5열 · 03 7열
  const INFO_H = 27.628, HEAD_H = 43.361, END_PAD = 42.094;
  let cols = 3;

  // 보관 14일 · 오늘(대화 마지막 날) 2026.11.3 · 오늘·내일 끝나는 것만 '만료 예정' (10/20 파일 + 10/21 사진 5장·파일 = 7개)
  const TODAY = new Date(2026, 10, 3);
  const endDate = date => { const [y, m, d] = date.split(". ").map(Number); return new Date(y, m - 1, d + 14); };
  const soonOf = date => {
    const end = endDate(date), left = Math.round((end - TODAY) / 864e5);
    return left >= 0 && left <= 1 ? { label: `${end.getMonth() + 1}.${end.getDate()} 만료 예정`, d: left ? `D-${left}` : "D-day" } : null;
  };
  const endOf = date => { const e = endDate(date); return `${e.getFullYear()}.${String(e.getMonth() + 1).padStart(2, "0")}.${String(e.getDate()).padStart(2, "0")}`; };
  const groups = MEDIA.map(([date, tiles]) => {
    const head = document.createElement("div"), soon = tiles.some(t => !t[1]) && soonOf(date);
    head.className = "m-date"; head.dataset.date = date;
    head.innerHTML = soon ? `${date}<em> · ${soon.label}</em><b class="db">${soon.d}</b>` : date;
    content.appendChild(head);
    const els = tiles.map(([img, exp, cx, cy]) => {
      const t = document.createElement("div");
      t.className = "m-tile" + (exp ? " exp" : "");
      t.dataset.img = img;
      const crop = cx !== undefined ? ` style="width:166.67%;height:166.67%;left:${cx}%;top:${cy}%"` : ` class="cover"`;
      t.innerHTML = `<img src="${IMG}${img}.png" alt="" draggable="false"${crop}>` + (exp ? `<i></i><img class="ic" src="${IMG}expired-icon.svg" alt="">` : "");
      content.appendChild(t);
      return t;
    });
    return { date, head, els };
  });
  const all = groups.flatMap(g => [g.head, ...g.els]);

  // ───────── 사진을 누르면 사진 뷰어 (Figma 874:85496) ─────────
  const viewer = $("#viewer"), vMain = $("#vMain").querySelector("img"), vThumbs = $("#vThumbs"), vCount = $("#vCount");
  let vList = [], vIdx = 0;
  // 날짜별 보낸 사람·시간 (10/21은 Figma 874:85496 그대로)
  const WHO = { "2026. 11. 3": ["지현님", "오후 3:12"], "2026. 10. 30": ["서연님", "오후 6:40"], "2026. 10. 21": ["지현님", "오후 4:11"],
    "2026. 10. 19": ["민수님", "오전 11:05"], "2026. 10. 13": ["강팀장님", "오후 2:30"], "2026. 10. 8": ["윤차장님", "오전 9:48"],
    "2026. 10. 7": ["지현님", "오전 10:40"], "2026. 10. 6": ["서연님", "오후 5:20"], "2026. 10. 1": ["민수님", "오후 1:15"] };
  let vGroup = null;
  const vShow = i => {
    vIdx = Math.max(0, Math.min(vList.length - 1, i));
    vMain.src = `${IMG}${vList[vIdx]}.png`;
    viewer.classList.toggle("gone", vGroup.els[vIdx].classList.contains("exp"));
    vThumbs.querySelectorAll("button").forEach((b, k) => b.classList.toggle("sel", k === vIdx));
    const sb = vThumbs.children[vIdx]; if (sb) vThumbs.scrollLeft = sb.offsetLeft - (402 - sb.offsetWidth) / 2;   // 고른 썸네일을 가운데로
    vCount.textContent = `${vList.length}장 중 ${vIdx + 1}번`;
  };
  const openViewer = (g, i) => {
    vGroup = g; vList = g.els.map(t => t.dataset.img);
    const [who, time] = WHO[g.date] || ["지현님", "오후 2:00"], e = endDate(g.date);
    $("#vWho").textContent = who; $("#vWhen").textContent = `${g.date}. ${time} ›`;
    $("#vEnd").textContent = `${e.getMonth() + 1}월 ${e.getDate()}일에 사라져요`;
    viewer.classList.toggle("no-end", !g.head.querySelector(".db"));   // 곧 사라지는 날만 '…에 사라져요 · 영구 보관하기'
    vThumbs.innerHTML = vList.map((img, k) => `<button type="button" aria-label="${k + 1}번 사진" style="background-image:url(${IMG}${img}.png)"></button>`).join("");
    vThumbs.querySelectorAll("button").forEach((b, k) => b.addEventListener("click", () => vShow(k)));
    vShow(i); NAV.push(viewer);
  };
  $("#vBack").addEventListener("click", () => NAV.pop());
  $("#vKeep").addEventListener("click", () => window.openKeepPop());
  let vx = null;
  $("#vMain").addEventListener("pointerdown", e => { vx = e.clientX; });
  $("#vMain").addEventListener("pointerup", e => { if (vx === null) return; const d = e.clientX - vx; vx = null; if (Math.abs(d) > 40) vShow(vIdx + (d < 0 ? 1 : -1)); });
  // A·B 모두: 어떤 사진이든 누르면 사진 뷰어 (끌어서 넘길 땐 열지 않음)
  groups.forEach(g => g.els.forEach((t, i) => t.addEventListener("click", () => openViewer(g, i))));
  window.openViewer = () => { const g = groups.find(x => x.date === "2026. 10. 21"); if (g) openViewer(g, 0); };

  const place = (el, x, y, w, h) => {
    el._x = x; el._y = y; el._w = w;
    el.style.left = x + "px"; el.style.top = y + "px";
    if (h !== undefined) { el.style.width = w + "px"; el.style.height = h + "px"; }
  };
  let layout = n => {
    cols = n;
    const s = (W - (n - 1) * GAP) / n;
    content.style.setProperty("--ic", Math.max(13.68, s * 0.2057) + "px");
    let y = INFO_H;
    for (const g of groups) {
      place(g.head, 0, y); g.head._w = W; y += HEAD_H;
      g.els.forEach((t, i) => place(t, (i % n) * (s + GAP), y + Math.floor(i / n) * (s + GAP), s, s));
      const rows = Math.ceil(g.els.length / n);
      y += rows * s + (rows - 1) * GAP;
    }
    content.style.height = y + END_PAD + "px";
  };
  layout(3);

  // ───────── 빠른 스크롤 (날짜 말풍선) ─────────
  const TRACK_T = 8, TRACK_B = 8, THUMB_H = 44;
  let hideT = 0, dragging = false;
  // 말풍선이 가리키는 높이(격자 좌표)에 있는 날짜: 날짜 제목이 말풍선에 닿는 순간 바뀜
  const dateAt = y => {
    let d = groups[0].date;
    for (const g of groups) { if (g.head._y <= y) d = g.date; else break; }
    return d;
  };
  const maxScroll = () => Math.max(1, layoutH - VIEW_H());
  const show = () => {
    fast.classList.add("on");
    clearTimeout(hideT);
    if (!dragging) hideT = setTimeout(() => fast.classList.remove("on"), 1300);
  };
  function onScroll() {
    const f = Math.min(1, Math.max(0, sc.scrollTop / maxScroll()));
    const y = TRACK_T + f * (VIEW_H() - TRACK_T - TRACK_B - THUMB_H);
    fast.style.transform = `translateY(${y}px)`;
    pill.textContent = dateAt(sc.scrollTop + y + THUMB_H / 2);
  }
  sc.addEventListener("scroll", () => { if (G) return; onScroll(); if (media.classList.contains("on")) show(); }, { passive: true });

  // ───────── 핀치: 손가락을 따라 크기가 계속 변함 ─────────
  // 격자 전체를 손가락 사이 거리만큼 실시간으로 키우고 줄이며, 손가락 아래 사진은 손가락에 붙어 다님.
  // 크기가 다음 열 수(3·4·5·7)에 더 가까워지는 순간 그 배치로 넘어가고, 칸들은 보이던 자리에서 새 자리로 미끄러짐.
  // 손을 떼면 가장 가까운 열 수의 원래 크기로 돌아감.
  const VIEW_H = () => sc.clientHeight;
  const SIZES = LEVELS.map(n => (W - (n - 1) * GAP) / n);
  const sizeOf = n => SIZES[LEVELS.indexOf(n)];
  const spacer = document.createElement("div");
  spacer.className = "m-spacer"; sc.appendChild(spacer);
  let layoutH = 0;
  const _layout = layout;
  layout = n => { _layout(n); layoutH = parseFloat(content.style.height); spacer.style.height = layoutH + "px"; };
  layout(cols);

  const local = (x, y) => {                 // 화면 좌표 → 스크롤 영역 좌표(휴대폰 배율 반영)
    const r = sc.getBoundingClientRect(), k = r.width / W;
    return [(x - r.left) / k, (y - r.top) / k];
  };
  const nearestTile = (px, py) => {
    let best = null, bd = 1e12;
    for (const g of groups) for (const t of g.els) {
      const d = Math.hypot(t._x + t._w / 2 - px, t._y + t._w / 2 - py);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  };

  let G = null;                             // 진행 중인 핀치
  const anchorPt = () => [G.tile._x + G.fx * G.tile._w, G.tile._y + G.fy * G.tile._w];
  // 세로는 손가락 아래 사진을 붙잡고, 가로는 손가락 위치를 중심으로만 확대·축소(격자가 옆으로 밀려 빈칸이 생기지 않게)
  const tFor = k => {
    const [, ay] = anchorPt();
    let ty = G.m[1] + G.st - k * ay;
    // 격자 윗면이 탭 아래로 떨어지거나, 아랫면이 화면 위로 올라가 빈칸이 생기지 않게
    const h = k * layoutH, vh = VIEW_H();
    ty = h > vh ? Math.min(G.st, Math.max(G.st + vh - h, ty)) : G.st;
    return [G.m[0] * (1 - k), ty];
  };
  const paint = () => {
    const k = G.S / sizeOf(cols), t = tFor(k);
    G.k = k; G.t = t;
    content.style.transform = `translate(${t[0]}px, ${t[1]}px) scale(${k})`;
    // 날짜 말풍선: 말풍선이 닿아 있는 높이의 날짜
    const topY = (G.st - t[1]) / k;
    const f = Math.min(1, Math.max(0, topY / Math.max(1, layoutH - VIEW_H())));
    const py = TRACK_T + f * (VIEW_H() - TRACK_T - TRACK_B - THUMB_H);
    fast.style.transform = `translateY(${py}px)`;
    pill.textContent = dateAt((G.st + py + THUMB_H / 2 - t[1]) / k);
  };
  const switchLevel = n => {
    const old = new Map(all.map(e => [e, [e._x, e._y, e._w]]));
    const k0 = G.k, t0 = G.t;
    layout(n);
    spacer.style.height = Math.max(layoutH, G.st + VIEW_H()) + "px";   // 핀치 중 스크롤 위치가 밀리지 않게
    const k1 = G.S / sizeOf(n), t1 = tFor(k1);
    for (const e of all) {
      const [ox, oy, ow] = old.get(e);
      const dx = (t0[0] + k0 * ox - (t1[0] + k1 * e._x)) / k1;
      const dy = (t0[1] + k0 * oy - (t1[1] + k1 * e._y)) / k1;
      e.style.transition = "none";
      e.style.transform = `translate(${dx}px, ${dy}px) scale(${(k0 * ow) / (k1 * e._w)})`;
    }
    content.offsetHeight;
    for (const e of all) { e.style.transition = "transform .26s cubic-bezier(.2,.8,.2,1)"; e.style.transform = ""; }
  };
  const gStart = (mx, my) => {
    if (G) return;
    const st = sc.scrollTop, tile = nearestTile(mx, my + st);
    G = { st, tile, fx: (mx - tile._x) / tile._w, fy: (my + st - tile._y) / tile._w, m: [mx, my], S: sizeOf(cols), k: 1, t: [0, 0] };
    G.S0 = G.S;
    content.style.transition = "none";
    spacer.style.height = Math.max(layoutH, st + VIEW_H()) + "px";
    fast.classList.add("on"); clearTimeout(hideT);
  };
  const gMove = (S, mx, my) => {
    if (!G) return;
    const lo = SIZES[SIZES.length - 1], hi = SIZES[0];
    if (S < lo) S = lo * Math.pow(S / lo, 0.3);          // 끝에서는 고무줄처럼 덜 따라옴
    if (S > hi) S = hi * Math.pow(S / hi, 0.3);
    G.S = S; G.m = [mx, my];
    let n = cols, bd = 1e9;
    LEVELS.forEach((lv, i) => { const d = Math.abs(Math.log(SIZES[i] / S)); if (d < bd) { bd = d; n = lv; } });
    if (n !== cols) switchLevel(n);
    paint();
  };
  const gEnd = () => {
    if (!G) return;
    const py = (G.m[1] + G.st - G.t[1]) / G.k;           // 지금 손가락 아래에 있는 격자 위치
    const atTop = Math.abs(G.t[1] - G.st) < 0.5;            // 맨 위에 붙어 있었으면 그대로 맨 위
    const st2 = atTop ? 0 : Math.max(0, Math.min(py - G.m[1], layoutH - VIEW_H()));
    const t2 = [G.t[0], G.t[1] + (st2 - G.st)];
    sc.scrollTop = st2;
    content.style.transform = `translate(${t2[0]}px, ${t2[1]}px) scale(${G.k})`;
    content.offsetHeight;
    content.style.transition = "transform .32s cubic-bezier(.2,.8,.2,1)";
    content.style.transform = "";
    G = null;
    setTimeout(() => { spacer.style.height = layoutH + "px"; }, 340);
    onScroll(); show();
  };

  // 터치(휴대폰): 두 손가락
  let pinchD0 = 0;
  const two = e => { const [a, b] = e.touches; return [Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), ...local((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2)]; };
  sc.addEventListener("touchstart", e => {
    if (e.touches.length !== 2) return;
    const [d, mx, my] = two(e);
    gStart(mx, my); pinchD0 = d; G.S0 = G.S;
  }, { passive: true });
  sc.addEventListener("touchmove", e => {
    if (!G || e.touches.length !== 2) return;
    e.preventDefault();
    const [d, mx, my] = two(e);
    gMove(G.S0 * d / pinchD0, mx, my);
  }, { passive: false });
  sc.addEventListener("touchend", e => { if (G && e.touches.length < 2) gEnd(); });
  sc.addEventListener("touchcancel", () => gEnd());

  // 트랙패드(Chrome·Edge): ctrl+휠이 연속으로 들어옴
  let wheelEnd = 0;
  sc.addEventListener("wheel", e => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    const [mx, my] = local(e.clientX, e.clientY);
    if (!G) gStart(mx, my);
    gMove(G.S * Math.exp(-e.deltaY * 0.012), mx, my);
    clearTimeout(wheelEnd); wheelEnd = setTimeout(gEnd, 160);
  }, { passive: false });
  // Safari 트랙패드: gesture 이벤트
  sc.addEventListener("gesturestart", e => { e.preventDefault(); const [mx, my] = local(e.clientX, e.clientY); gStart(mx, my); G.S0 = G.S; });
  sc.addEventListener("gesturechange", e => { e.preventDefault(); if (G) { const [mx, my] = local(e.clientX, e.clientY); gMove(G.S0 * e.scale, mx, my); } });
  sc.addEventListener("gestureend", e => { e.preventDefault(); gEnd(); });

  // 키보드: - / + 로도 한 단계씩 (손가락 대신 화면 가운데 기준)
  const step = dir => {
    const i = LEVELS.indexOf(cols) + dir;
    if (i < 0 || i >= LEVELS.length) return;
    gStart(W / 2, VIEW_H() / 2);
    const target = SIZES[i], from = G.S, t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / 260), e = 1 - Math.pow(1 - p, 3);
      gMove(from * Math.pow(target / from, e), W / 2, VIEW_H() / 2);
      if (p < 1) requestAnimationFrame(tick); else { content.style.transform = ""; gEnd(); }
    };
    requestAnimationFrame(tick);
  };
  addEventListener("keydown", e => {
    if (!media.classList.contains("on") || cal.classList.contains("open") || G) return;
    if (e.key === "-") step(+1);
    if (e.key === "=" || e.key === "+") step(-1);
  });

  const seek = clientY => {
    const [, y] = local(0, clientY);
    const f = (y - TRACK_T - THUMB_H / 2) / (VIEW_H() - TRACK_T - TRACK_B - THUMB_H);
    sc.scrollTop = Math.min(1, Math.max(0, f)) * maxScroll();
  };
  zone.addEventListener("pointerdown", e => {
    dragging = true; zone.setPointerCapture(e.pointerId);
    fast.classList.add("on", "drag"); clearTimeout(hideT);
    seek(e.clientY);
  });
  zone.addEventListener("pointermove", e => { if (dragging) seek(e.clientY); });
  const endDrag = () => { if (!dragging) return; dragging = false; fast.classList.remove("drag"); show(); };
  zone.addEventListener("pointerup", endDrag);
  zone.addEventListener("pointercancel", endDrag);
  // 06: 날짜 표시를 누르면 캘린더
  // 말풍선·막대를 잡고 끌면 그만큼 빠르게 스크롤, 거의 안 움직이고 떼면(탭) 캘린더
  let grab = null;
  fast.addEventListener("pointerdown", e => {
    if (!fast.classList.contains("on")) return;
    e.preventDefault();
    grab = { id: e.pointerId, y0: local(0, e.clientY)[1], st0: sc.scrollTop, moved: false, onPill: e.target === pill };
    fast.setPointerCapture(e.pointerId);
    dragging = true; clearTimeout(hideT);
  });
  fast.addEventListener("pointermove", e => {
    if (!grab || e.pointerId !== grab.id) return;
    const dy = local(0, e.clientY)[1] - grab.y0;
    if (!grab.moved && Math.abs(dy) < 6) return;
    if (!grab.moved) { grab.moved = true; fast.classList.add("drag"); }
    const track = VIEW_H() - TRACK_T - TRACK_B - THUMB_H;
    sc.scrollTop = Math.min(maxScroll(), Math.max(0, grab.st0 + dy * maxScroll() / track));
  });
  const endGrab = e => {
    if (!grab || e.pointerId !== grab.id) return;
    const tap = !grab.moved && grab.onPill && e.type === "pointerup";
    grab = null; dragging = false; fast.classList.remove("drag"); show();
    if (tap) openCal();
  };
  fast.addEventListener("pointerup", endGrab);
  fast.addEventListener("pointercancel", endGrab);
  $("#mCalBtn").addEventListener("click", () => openCal());

  // ───────── 캘린더 ─────────
  // 만료 안 된 날은 그날 사진을 그대로, 만료된 날은 Figma 썸네일 위에 어둡게
  const THUMBS = { "2026. 10. 1": "cal-1001.png", "2026. 10. 6": "cal-1006.png", "2026. 10. 7": "cal-1007.png", "2026. 10. 8": "cal-1008.png",
    "2026. 10. 13": "cal-1013.png", "2026. 10. 19": "cal-1019.png", "2026. 10. 21": "cal-1021.png", "2026. 10. 30": "cal-1030.png", "2026. 11. 3": "p3.png" };
  const EXPIRED = new Set(MEDIA.filter(([, ts]) => ts.every(t => t[1])).map(([d]) => d));
  // 탭마다 그 날 표시: 사진=그날 사진, 파일=회색 원(만료는 흐리게), 링크=링크 썸네일
  const FILE_DAYS = new Map(FILES.map(([d, fs]) => [d, fs.every(f => f[3])]));
  const LINK_DAYS = new Map(LINKS.map(([d, , , , th]) => [d, th]));
  const dayInfo = (tab, key) => {
    if (tab === 0) return THUMBS[key] && { img: THUMBS[key], exp: EXPIRED.has(key) };
    if (tab === 1) return FILE_DAYS.has(key) && { file: 1, exp: FILE_DAYS.get(key) };
    const th = LINK_DAYS.get(key);
    return th && (Array.isArray(th) ? { bg: th[1], file: th[1] === "#e9ecf0" } : { img: th });   // 밝은 폴더 칸은 검은 숫자
  };
  const monthHTML = (tab, y, m) => {
    const first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate();
    let cells = "";
    for (let i = 0; i < first; i++) cells += `<div class="c-day"></div>`;
    for (let d = 1; d <= days; d++) {
      const key = `${y}. ${m}. ${d}`, info = dayInfo(tab, key);
      const face = !info ? "" : info.img ? `<img class="th" src="${IMG}${info.img}" alt="">` : `<i class="th" style="background:${info.bg || "#e9ebef"}"></i>`;
      cells += info
        ? `<button class="c-day photo${info.file ? " file" : ""}${info.exp ? " exp" : ""}${!info.exp && soonOf(key) ? " soon" : ""}" data-date="${key}">${face}<i class="dim"></i><span>${d}</span><img class="ring" src="${IMG}cal-ring.svg" alt="">${!info.exp && soonOf(key) ? `<b class="cb">${soonOf(key).d}</b>` : ""}</button>`
        : `<div class="c-day${key === "2026. 11. 4" ? " endday" : ""}"><span>${d}</span></div>`;
    }
    for (let i = (first + days) % 7; i && i < 7; i++) cells += `<div class="c-day"></div>`;
    return `<div class="c-month"><div class="c-title">${y}년 ${m}월</div><div class="c-grid">${cells}</div></div>`;
  };
  let tab = 0;
  const renderCal = () => { $("#calMonths").innerHTML = monthHTML(tab, 2026, 11) + monthHTML(tab, 2026, 10); };   // 최근 달(11월)이 먼저
  renderCal();

  const dim = $("#calDim");
  function openCal() {
    renderCal();
    cal.querySelector(".cal-body").scrollTop = 0;
    cal.classList.remove("sheet", "closing", "drag");
    cal.style.transform = "";
    cal.querySelectorAll(".c-day.sel").forEach(d => d.classList.remove("sel"));
    cal.classList.add("open"); dim.classList.add("on");
    fast.classList.remove("on");
  }
  const closeCal = () => { cal.classList.remove("open", "drag"); cal.style.transform = ""; dim.classList.remove("on"); };
  $("#calClose").addEventListener("click", closeCal);
  dim.addEventListener("click", closeCal);                 // 어두운 뒤 화면을 눌러도 닫힘

  // 손잡이(위쪽 머리 부분)를 잡고 아래로 끌면 시트가 따라 내려오고, 충분히 내리면 닫힘
  let sd = null;
  const grabEl = $("#calGrab");
  grabEl.addEventListener("pointerdown", e => {
    if (!cal.classList.contains("open") || cal.classList.contains("closing")) return;
    sd = { id: e.pointerId, y0: local(0, e.clientY)[1], dy: 0, t0: performance.now() };
    grabEl.setPointerCapture(e.pointerId); cal.classList.add("drag");
  });
  grabEl.addEventListener("pointermove", e => {
    if (!sd || e.pointerId !== sd.id) return;
    sd.dy = Math.max(0, local(0, e.clientY)[1] - sd.y0);
    cal.style.transform = `translateY(${sd.dy}px)`;
    dim.style.opacity = String(Math.max(0, 1 - sd.dy / cal.offsetHeight));
  });
  const endSheetDrag = e => {
    if (!sd || e.pointerId !== sd.id) return;
    const fastFlick = sd.dy / Math.max(1, performance.now() - sd.t0) > 0.6;
    const close = sd.dy > 140 || (fastFlick && sd.dy > 30);
    sd = null; cal.classList.remove("drag"); cal.style.transform = ""; dim.style.opacity = "";
    if (close) closeCal();
  };
  grabEl.addEventListener("pointerup", endSheetDrag);
  grabEl.addEventListener("pointercancel", endSheetDrag);

  // 08 날짜 선택 → 링 표시 후 시트가 흐려지며 내려가고, 그 날짜 사진으로 바로 이동
  cal.addEventListener("click", e => {
    const day = e.target.closest(".c-day.photo");
    if (!day || cal.classList.contains("closing")) return;
    day.classList.add("sel");
    cal.classList.add("closing");
    setTimeout(() => {
      if (tab === 0) {
        const g = groups.find(g => g.date === day.dataset.date);
        sc.scrollTop = Math.min(g.head._y, maxScroll());
        onScroll(); show();                     // 이동한 날짜를 말풍선으로 잠깐 보여 줌
      } else {                                  // 파일·링크: 그 날짜 제목으로 이동
        const panel = $(tab === 1 ? "#mFiles" : "#mLinks");
        const head = [...panel.querySelectorAll(".p-date")].find(h => h.dataset.date === day.dataset.date);
        panel.scrollTop = Math.min(head.offsetTop, panel.scrollHeight - panel.clientHeight);
      }
      cal.classList.add("sheet");
      requestAnimationFrame(() => requestAnimationFrame(() => { cal.classList.remove("open"); dim.classList.remove("on"); }));
      setTimeout(() => cal.classList.remove("sheet", "closing"), 700);
    }, 380);
  });

  // ───────── 파일·링크 탭 ─────────
  const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  $("#mFiles").innerHTML = `<div class="p-info">${FILES.reduce((n, [, fs]) => n + fs.length, 0)}개 / 1.46 GB</div>` +
    FILES.map(([d, fs]) => { const soon = fs.some(f => !f[3]) && soonOf(d);
      return `<div class="p-date" data-date="${d}">${d}${soon ? `<em> · ${soon.label}</em><b class="db">${soon.d}</b>` : ""}</div>` + fs.map(([name, ic, meta, exp]) =>
      `<div class="f-row${exp ? " exp" : soon ? " soon" : ""}"><div class="f-ic"><img src="${IMG}f-${ic}.svg" alt=""></div><div class="f-txt"><b>${esc(name)}</b><span>${meta}${exp ? "" : soon ? ` · <em>${soon.label}</em>` : ` · ${endOf(d)} 만료 예정`}</span></div><div class="f-dl"><img src="${IMG}f-download.svg" alt=""></div></div>`).join(""); }).join("");
  $("#mLinks").innerHTML = `<div class="p-info">${LINKS.length}개</div>` +
    LINKS.map(([d, title, desc, host, th]) => `<div class="p-date" data-date="${d}">${d}</div><div class="l-row"><div class="l-card"><div class="l-th"${Array.isArray(th) ? ` style="background:${th[1]}"` : ""}>${Array.isArray(th)
      ? `<img src="${IMG}${th[0]}" width="${th[2]}" height="${th[3]}" alt="">` : `<img class="cover" src="${IMG}${th}" alt="">`}</div><div class="l-body"><b>${esc(title)}</b><span>${esc(desc)}</span><span>${host}</span></div></div></div>`).join("");
  const tabs = [...media.querySelectorAll(".m-tabs div")];
  const setTab = i => {
    tab = i;
    tabs.forEach((x, j) => x.classList.toggle("on", j === i));
    media.classList.toggle("t-files", i === 1);
    media.classList.toggle("t-links", i === 2);
    const mb = $("#mSoon");   // 탭 위 알림 줄: 사진 탭은 사진 5장, 파일 탭은 파일 2개
    mb.querySelector(".tx b").textContent = i === 1 ? "11월 4일까지 2개가 사라져요" : "11월 4일까지 5개가 사라져요";
    mb.classList.toggle("files", i === 1);
    fast.classList.remove("on");
  };
  tabs.forEach((t, i) => t.addEventListener("click", () => setTab(i)));

  // A: 탭 아래 알림 줄의 글자·사진을 누르면 → 곧 사라지는 날짜로 이동 ([알아보기]는 곧 사라지는 7개 창)
  window.goSoonPlace = () => {
    if (tab === 2) setTab(0);                   // 링크 탭엔 사라지는 게 없어 사진 탭으로
    if (tab === 0) {
      const g = groups.find(g => g.head.querySelector(".db"));
      const pad = 0;
      if (g) { sc.scrollTo({ top: Math.max(0, Math.min(g.head._y - pad, maxScroll())), behavior: "smooth" }); setTimeout(() => { onScroll(); show(); }, 450); }
    } else {
      const head = $("#mFiles").querySelector(".p-date .db");
      if (head) { const h = head.parentElement, panel = $("#mFiles"); panel.scrollTo({ top: Math.max(0, Math.min(h.offsetTop, panel.scrollHeight - panel.clientHeight)), behavior: "smooth" }); }
    }
  };

  // ───────── 화면 열기·닫기 ─────────
  // 열기: 톡클라우드 버튼(사진, 제목 kanana) 또는 채팅방 메뉴(누른 항목의 탭, 제목 Deasign Team 5)
  window.openMedia = (i = 0, title = "톡클라우드") => {
    setTab(i);
    media.querySelector(".m-title").textContent = title;
    sc.scrollTop = 0; $("#mFiles").scrollTop = 0; $("#mLinks").scrollTop = 0; onScroll();
    NAV.push(media);
  };
  const closeMedia = () => { closeCal(); NAV.pop(); fast.classList.remove("on"); };
  $("#mBack").addEventListener("click", closeMedia);

  onScroll();
  // 확인용 주소: #media(미디어 화면), #cal(캘린더), #cols5 등
  const h = location.hash;
  if (h.startsWith("#media") || h === "#cal" || h === "#viewer") { media.classList.add("instant"); NAV.push(media); requestAnimationFrame(() => media.classList.remove("instant")); }
  const mc = h.match(/cols(\d)/); if (mc) layout(+mc[1]);
  if (h === "#viewer") { viewer.classList.add("instant"); window.openViewer(); requestAnimationFrame(() => viewer.classList.remove("instant")); }
  if (h === "#cal") { dim.classList.add("on"); cal.classList.add("open", "instant"); requestAnimationFrame(() => cal.classList.remove("instant")); }
})();
