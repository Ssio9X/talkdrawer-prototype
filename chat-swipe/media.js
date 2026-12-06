// 톡서랍 미디어 화면 (Figma 811:21350)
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

  const groups = MEDIA.map(([date, tiles]) => {
    const head = document.createElement("div");
    head.className = "m-date"; head.textContent = date;
    content.appendChild(head);
    const els = tiles.map(([img, exp, cx, cy]) => {
      const t = document.createElement("div");
      t.className = "m-tile" + (exp ? " exp" : "");
      const crop = cx !== undefined ? ` style="width:166.67%;height:166.67%;left:${cx}%;top:${cy}%"` : ` class="cover"`;
      t.innerHTML = `<img src="${IMG}${img}.png" alt="" draggable="false"${crop}>` + (exp ? `<i></i><img class="ic" src="${IMG}expired-icon.svg" alt="">` : "");
      content.appendChild(t);
      return t;
    });
    return { date, head, els };
  });
  const all = groups.flatMap(g => [g.head, ...g.els]);

  const place = (el, x, y, w, h) => {
    el._x = x; el._y = y; el._w = w;
    el.style.left = x + "px"; el.style.top = y + "px";
    if (h !== undefined) { el.style.width = w + "px"; el.style.height = h + "px"; }
  };
  const layout = n => {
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

  // 열 수 바꾸기: 손가락 아래 사진을 붙잡고 FLIP으로 제자리에서 커지거나 작아짐
  const VIEW_H = () => sc.clientHeight;
  const setCols = (n, ax = W / 2, ay = VIEW_H() / 2) => {
    if (n === cols) return;
    const st = sc.scrollTop, vh = VIEW_H();
    const old = new Map(all.map(e => [e, [e._x, e._y, e._w]]));
    // 기준 사진: 손가락 위치에 있는 칸(없으면 가장 가까운 칸)
    let anchor = null, best = 1e9;
    for (const g of groups) for (const t of g.els) {
      const cx = t._x + t._w / 2, cy = t._y - st + t._w / 2;
      const d = Math.hypot(cx - ax, cy - ay);
      if (d < best) { best = d; anchor = t; }
    }
    const fy = (ay - (anchor._y - st)) / anchor._w;   // 칸 안에서 손가락의 세로 비율
    layout(n);
    let nst = anchor._y + fy * anchor._w - ay;
    nst = Math.max(0, Math.min(nst, content.offsetHeight - vh));
    sc.scrollTop = nst;
    const moved = [];
    for (const e of all) {
      const [ox, oy, ow] = old.get(e);
      const visOld = oy - st < vh && oy - st + ow > 0, visNew = e._y - nst < vh && e._y - nst + e._w > 0;
      if (!visOld && !visNew) continue;
      const k = e.classList.contains("m-date") ? 1 : ow / e._w;
      e.style.transition = "none";
      e.style.transform = `translate(${ox - e._x}px, ${(oy - st) - (e._y - nst)}px) scale(${k})`;
      moved.push(e);
    }
    content.offsetHeight;
    for (const e of moved) { e.style.transition = ""; e.style.transform = ""; }
    onScroll();
  };
  const step = (dir, ax, ay) => {           // dir +1: 열 늘림(축소) · -1: 열 줄임(확대)
    const i = LEVELS.indexOf(cols) + dir;
    if (i >= 0 && i < LEVELS.length) setCols(LEVELS[i], ax, ay);
  };

  // ───────── 핀치 ─────────
  const local = (x, y) => {                 // 화면 좌표 → 스크롤 영역 좌표(휴대폰 배율 반영)
    const r = sc.getBoundingClientRect(), k = r.width / W;
    return [(x - r.left) / k, (y - r.top) / k];
  };
  let pinch = null;
  sc.addEventListener("touchstart", e => {
    if (e.touches.length === 2) {
      const [a, b] = e.touches;
      pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) };
    }
  }, { passive: true });
  sc.addEventListener("touchmove", e => {
    if (!pinch || e.touches.length !== 2) return;
    e.preventDefault();
    const [a, b] = e.touches;
    const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), r = d / pinch.d;
    const [mx, my] = local((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    if (r < 0.8) { step(+1, mx, my); pinch.d = d; }
    else if (r > 1.25) { step(-1, mx, my); pinch.d = d; }
  }, { passive: false });
  sc.addEventListener("touchend", e => { if (e.touches.length < 2) pinch = null; });

  // 트랙패드 핀치 (Chrome·Edge: ctrl+휠, Safari: gesture 이벤트)
  let wheelAcc = 0, wheelT = 0;
  sc.addEventListener("wheel", e => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    if (e.timeStamp - wheelT > 250) wheelAcc = 0;
    wheelT = e.timeStamp; wheelAcc += e.deltaY;
    const [mx, my] = local(e.clientX, e.clientY);
    if (wheelAcc > 30) { step(+1, mx, my); wheelAcc = -40; }
    else if (wheelAcc < -30) { step(-1, mx, my); wheelAcc = 40; }
  }, { passive: false });
  let gBase = 1, gPt = null;
  sc.addEventListener("gesturestart", e => { e.preventDefault(); gBase = 1; gPt = local(e.clientX, e.clientY); });
  sc.addEventListener("gesturechange", e => {
    e.preventDefault();
    const r = e.scale / gBase;
    if (r < 0.8) { step(+1, ...gPt); gBase = e.scale; }
    else if (r > 1.25) { step(-1, ...gPt); gBase = e.scale; }
  });
  // 키보드: - / + 로도 바꿀 수 있게
  addEventListener("keydown", e => {
    if (!media.classList.contains("on") || cal.classList.contains("open")) return;
    if (e.key === "-" ) step(+1);
    if (e.key === "=" || e.key === "+") step(-1);
  });

  // ───────── 빠른 스크롤 (날짜 말풍선) ─────────
  const TRACK_T = 8, TRACK_B = 8, THUMB_H = 44;
  let hideT = 0, dragging = false;
  const dateAt = st => {
    let d = groups[0].date;
    for (const g of groups) { if (g.head._y <= st + 24) d = g.date; else break; }
    return d;
  };
  const maxScroll = () => Math.max(1, content.offsetHeight - VIEW_H());
  const show = () => {
    fast.classList.add("on");
    clearTimeout(hideT);
    if (!dragging) hideT = setTimeout(() => fast.classList.remove("on"), 1300);
  };
  function onScroll() {
    const f = Math.min(1, Math.max(0, sc.scrollTop / maxScroll()));
    const y = TRACK_T + f * (VIEW_H() - TRACK_T - TRACK_B - THUMB_H);
    fast.style.transform = `translateY(${y}px)`;
    pill.textContent = dateAt(sc.scrollTop);
  }
  sc.addEventListener("scroll", () => { onScroll(); if (media.classList.contains("on")) show(); }, { passive: true });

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
  pill.addEventListener("click", () => openCal());
  $("#mCalBtn").addEventListener("click", () => openCal());

  // ───────── 캘린더 ─────────
  const THUMBS = { "2026. 10. 1": "cal-1001", "2026. 10. 6": "cal-1006", "2026. 10. 7": "cal-1007", "2026. 10. 8": "cal-1008",
    "2026. 10. 13": "cal-1013", "2026. 10. 19": "cal-1019", "2026. 10. 21": "cal-1021", "2026. 10. 30": "cal-1030", "2026. 11. 3": "cal-1103" };
  const monthHTML = (y, m) => {
    const first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate();
    let cells = "";
    for (let i = 0; i < first; i++) cells += `<div class="c-day"></div>`;
    for (let d = 1; d <= days; d++) {
      const key = `${y}. ${m}. ${d}`, th = THUMBS[key];
      cells += th
        ? `<button class="c-day photo" data-date="${key}"><img class="th" src="${IMG}${th}.png" alt=""><img class="th" src="${IMG}cal-scrim.svg" alt=""><span>${d}</span><img class="ring" src="${IMG}cal-ring.svg" alt=""></button>`
        : `<div class="c-day"><span>${d}</span></div>`;
    }
    for (let i = (first + days) % 7; i && i < 7; i++) cells += `<div class="c-day"></div>`;
    return `<div class="c-month"><div class="c-title">${y}년 ${m}월</div><div class="c-grid">${cells}</div></div>`;
  };
  $("#calMonths").innerHTML = monthHTML(2026, 10) + monthHTML(2026, 11);

  function openCal() {
    cal.classList.remove("sheet", "closing");
    cal.querySelectorAll(".c-day.sel").forEach(d => d.classList.remove("sel"));
    cal.classList.add("open");
    fast.classList.remove("on");
  }
  const closeCal = () => cal.classList.remove("open");
  $("#calClose").addEventListener("click", closeCal);

  // 08 날짜 선택 → 09 시트로 바뀌며 내려가고, 그 날짜 사진으로 바로 이동
  cal.addEventListener("click", e => {
    const day = e.target.closest(".c-day.photo");
    if (!day || cal.classList.contains("closing")) return;
    day.classList.add("sel");
    cal.classList.add("closing");
    setTimeout(() => {
      const g = groups.find(g => g.date === day.dataset.date);
      sc.scrollTop = Math.min(g.head._y, maxScroll());
      onScroll(); fast.classList.remove("on");
      cal.classList.add("sheet");
      requestAnimationFrame(() => requestAnimationFrame(() => cal.classList.remove("open")));
      setTimeout(() => cal.classList.remove("sheet", "closing"), 700);
    }, 380);
  });

  // ───────── 화면 열기·닫기 ─────────
  window.openMedia = () => {
    media.classList.add("on");
    document.getElementById("phone").classList.add("pushed");
  };
  const closeMedia = () => {
    media.classList.remove("on");
    document.getElementById("phone").classList.remove("pushed");
    fast.classList.remove("on");
  };
  $("#mBack").addEventListener("click", closeMedia);

  onScroll();
  // 확인용 주소: #media(미디어 화면), #cal(캘린더), #cols5 등
  const h = location.hash;
  if (h.startsWith("#media") || h === "#cal") { media.classList.add("on", "instant"); document.getElementById("phone").classList.add("pushed"); requestAnimationFrame(() => media.classList.remove("instant")); }
  const mc = h.match(/cols(\d)/); if (mc) layout(+mc[1]);
  if (h === "#cal") { cal.classList.add("open", "instant"); requestAnimationFrame(() => cal.classList.remove("instant")); }
})();
