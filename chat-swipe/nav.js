// 화면 쌓기(목록 → 채팅방 → 메뉴 → 사진·파일·링크)와 채팅방(Figma 805:28166)·메뉴(800:19212) 그리기
(() => {
  const $ = s => document.querySelector(s);
  const IMG = "img/chat/";
  const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  // ───────── 화면 쌓기: 새 화면은 오른쪽에서 들어오고, 아래 화면은 왼쪽으로 30% 밀림 ─────────
  const stack = [$("#home")];
  window.NAV = {
    push(el) {
      if (stack.includes(el)) return;
      if (!el.classList.contains("pop")) stack.at(-1).classList.add("under");
      el.style.zIndex = 5 + stack.length;
      el.classList.add("on");
      stack.push(el);
    },
    pop() {
      if (stack.length < 2) return;
      const el = stack.pop();
      el.classList.remove("on");
      stack.at(-1).classList.remove("under");
    },
  };

  // ───────── 채팅방 ─────────
  const AV = { kang: "강팀장님", seo: "서연님", min: "민수님", yoon: "윤차장님" };
  const avatar = (k, size) => `<div class="ca ca-${k}" style="--s:${size / 36}"><img src="${IMG}av-${k}.png" alt=""></div>`;
  const tile = ([src, crop, dim]) => `<div class="c-tile">${crop
    ? `<img class="crop" src="${IMG}${src}.png" style="left:${crop[0]}%;top:${crop[1]}%" alt="">`
    : `<img src="${IMG}${src}.png" alt="">`}${dim ? "<i></i>" : ""}</div>`;
  const content = r => {
    if (r.text != null) return `<div class="bub${r.me ? " me" : ""}"><p>${esc(r.text)}</p>${r.tail ? `<img class="tail" src="${IMG}tail-${r.me ? "me" : "other"}.svg" alt="">` : ""}</div>`;
    if (r.file) return `<div class="c-file"><div class="i"><b>${esc(r.file[0])}</b><i></i><div><span>유효기간</span><em>${r.file[2]}</em></div><div><span>용량</span><em>${r.file[1]}</em></div></div><img src="${IMG}download.svg" alt=""></div>`;
    if (r.link) return `<div class="c-link"><div class="t"><img src="${IMG}link.svg" alt=""></div><div class="b"><b>${esc(r.link[0])}</b><u>${esc(r.link[1])}</u></div></div>`;
    const ts = r.photos;
    let html = "";
    for (let i = 0; i < ts.length; i += 2) {
      html += `<div class="row">${ts.slice(i, i + 2).map((t, j) => {
        const last = r.more && i + j === ts.length - 1;
        return last ? `<div class="c-more">${tile(t)}<i></i><b>${r.more}</b></div>` : tile(t);
      }).join("")}</div>`;
    }
    return `<div class="c-photos">${html}</div>`;
  };
  const side = r => r.share
    ? `<div class="side${r.me ? " me" : ""}"><i></i><span class="share"><img src="${IMG}share.svg" alt=""></span>${r.time ? `<time>${r.time}</time>` : ""}</div>`
    : r.time ? `<time>${r.time}</time>` : "";
  $("#chatLog").innerHTML = CHAT.map(r => {
    if (Array.isArray(r)) return `<div class="c-day-pill"><span>${r[1]}<i>›</i></span></div>`;
    const line = r.me ? `<div class="line">${side(r)}${content(r)}</div>` : `<div class="line">${content(r)}${side(r)}</div>`;
    if (r.me) return `<div class="msg me" style="padding-top:${r.pt}px">${line}</div>`;
    if (r.av) return `<div class="msg head" style="padding-top:${r.pt}px">${avatar(r.av, 36)}<div class="col"><b class="who">${r.name}</b>${line}</div></div>`;
    return `<div class="msg cont" style="padding-top:${r.pt}px">${line}</div>`;
  }).join("");


  const chat = $("#chat"), log = $("#chatScroll");

  // ───────── 곧 사라지는 4개 v2 (Figma 837:1934): 무료 저장 · 추천 용량 · 알아 두세요 · 약관 동의 → 바로 완료 ─────────
  const keep = $("#keep"), M = "img/media/";
  // 오늘 11/3 기준 보관 14일: 10/21 와이어프레임 사진 6장·콘티(11/4 끝남), 10/20 IA 초안(오늘 끝남)
  const WIRE = [["p6"], ["p7"], ["p6", 0, 0], ["p7", 0, 0], ["p6", -66.67, 0], ["p7", -66.67, 0]];
  const shot = ([img, cx, cy]) => `<img src="${M}${img}.png" alt=""${cx !== undefined ? ` style="width:166.67%;height:166.67%;left:${cx}%;top:${cy}%"` : ""}>`;
  const fic = ic => `<div class="k-th file"><img class="f" src="img/media/f-${ic}.svg" alt=""></div>`;
  const row = (th, name, sub, label) => `<div class="k-row">${th}<div class="k-tx"><b>${name}</b><span>${sub}</span></div><button type="button" class="k-save" aria-label="${label} 내 휴대폰에 저장">저장</button></div>`;
  const LB = ["11월 3일(오늘) 끝나요", "11월 4일(내일) 끝나요"];
  $("#kList").innerHTML = `<div class="lb">${LB[0]}</div>` + row(fic("pdf"), "누리은행_IA_초안_1020.pdf", "나 · 10월 20일 · 2.3MB", "IA 초안")
    + `<div class="k-div"></div><div class="lb">${LB[1]}</div><div class="k-shots">${WIRE.map(g => `<span>${shot(g)}</span>`).join("")}</div>`
    + row(`<div class="k-th">${shot(WIRE[0])}</div>`, "누리은행 메인 홈 와이어프레임 사진 6장", "나 · 10월 21일 오후 4:11", "와이어프레임 사진 6장")
    + row(fic("pdf"), "테라모빌리티_전시영상_콘티_v2.pdf", "민수님 · 10월 21일 · 19.3MB", "콘티");
  keep.querySelectorAll(".k-save").forEach(b => b.addEventListener("click", () => { b.textContent = "✓ 저장됨"; b.classList.add("on"); b.disabled = true; }));
  const setDone = done => {
    keep.classList.toggle("done", done);
    $("#kTitle").innerHTML = done ? "사진·파일 8개가<br><em>계속 보관돼요</em>" : "Deasign Team 5에서 주고받은<br><em>사진·파일 8개</em>의 보관 기간이 곧 끝나요";
    $("#kSub").innerHTML = done ? "날짜가 지나도 톡클라우드에서 볼 수 있어요<br>다음 결제일은 12월 3일이에요" : "보관 기간이 지나면 다시 열 수 없어요<br>[저장]을 누르면 내 휴대폰에 무료로 저장돼요";
    keep.querySelectorAll("#kList .lb").forEach((l, i) => l.textContent = done ? "✓ 계속 보관돼요" : LB[i]);
    $("#keepBtn").textContent = done ? "확인" : "50GB로 시작하기";
    if (done) { $("#chatBanner").classList.add("hide"); }
  };
  // 약관 동의 시트 (Figma 839:51129): 항목을 누르면 체크 해제/선택, 셋 다 체크돼야 구독 가능
  const terms = [...keep.querySelectorAll(".k-term")];
  const sheet = on => { keep.classList.toggle("sheet", on); if (on) terms.forEach(t => { t.classList.add("on"); t.setAttribute("aria-pressed", "true"); }), $("#kAgree").disabled = false; };
  terms.forEach(t => t.addEventListener("click", () => {
    const on = !t.classList.contains("on");
    t.classList.toggle("on", on); t.setAttribute("aria-pressed", on);
    $("#kAgree").disabled = !terms.every(x => x.classList.contains("on"));
  }));
  $("#kAgree").addEventListener("click", () => { sheet(false); setDone(true); keep.querySelector(".k-scroll").scrollTop = 0; });   // 로딩 없이 바로 완료(838:1934)
  $("#kLater").addEventListener("click", () => sheet(false));
  $("#kDim").addEventListener("click", () => sheet(false));
  // 다른 용량 보기 → 더 많은 상품 (839:51030) → 구독하면 완료 화면으로
  const plans = $("#plans");
  plans.querySelectorAll("input[name=plan]").forEach(r => r.addEventListener("change", () => {
    plans.querySelectorAll(".p-card").forEach(c => c.classList.toggle("on", c.contains(r)));
  }));
  $("#kMore").addEventListener("click", () => NAV.push(plans));
  $("#plansBack").addEventListener("click", () => NAV.pop());
  $("#plansBtn").addEventListener("click", () => { setDone(true); keep.querySelector(".k-scroll").scrollTop = 0; NAV.pop(); });
  const goSoon = () => { if (!keep.classList.contains("done")) setDone(false); keep.querySelector(".k-scroll").scrollTop = 0; NAV.push(keep); };
  $("#keepBtn").addEventListener("click", () => keep.classList.contains("done") ? NAV.pop() : sheet(true));
  $("#keepBack").addEventListener("click", () => { sheet(false); NAV.pop(); });
  // 톡클라우드(사진/동영상) 아래 [만료 예정 데이터 확인] → 같은 화면을 아래에서 올라오는 팝업으로
  keep.addEventListener("transitionend", e => { if (e.target === keep && !keep.classList.contains("on")) keep.classList.remove("pop"); });
  $("#mSoon").addEventListener("click", () => { keep.classList.add("pop", "instant"); keep.getBoundingClientRect(); keep.classList.remove("instant"); goSoon(); });
  $("#chatBanner").addEventListener("click", e => {
    if (e.target.closest("#bannerX")) { $("#chatBanner").classList.add("hide"); return; }
    goSoon();
  });
  const toBottom = () => { log.scrollTop = log.scrollHeight; };
  window.openChat = () => { toBottom(); NAV.push(chat); };
  $("#chatBack").addEventListener("click", () => NAV.pop());
  $("#chatMenu").addEventListener("click", () => NAV.push(menu));

  // ───────── 메뉴 ─────────
  const menu = $("#menu");
  $("#menuHero").innerHTML = `<div class="grp"><div>${avatar("kang", 44)}${avatar("yoon", 44)}</div><div>${avatar("min", 44)}${avatar("seo", 44)}</div></div><b>Deasign Team 5</b>`;
  $("#menuStrip").innerHTML = Array.from({ length: 19 }, (_, i) => `<div class="ms${i >= 5 ? " exp" : ""}"><img src="${IMG}ms${i}.png" alt=""></div>`).join("");
  $("#menuMembers").innerHTML = `<div class="mh"><span>대화상대</span><span>5</span></div>
    <div class="mem"><div class="me-av"><img src="${IMG}av-me.png" alt=""></div><div class="nm"><i class="me-tag">나</i><b>지현님</b></div><span class="prof">프로필 <b>1</b></span></div>` +
    ["kang", "yoon", "min", "seo"].map(k => `<div class="mem"><div class="avw">${avatar(k, 40)}${k === "kang" ? `<i class="crown"><img src="${IMG}m-crown.svg" alt=""></i>` : ""}</div><div class="nm">${AV[k]}</div></div>`).join("");
  $("#menuBack").addEventListener("click", () => NAV.pop());
  // 사진/동영상(사진 줄 포함)·파일·링크 → 그 탭으로
  menu.querySelectorAll("[data-tab]").forEach(el => el.addEventListener("click", () => window.openMedia(+el.dataset.tab, "톡클라우드")));

  // ───────── 잠금 화면 → 톡클라우드 알림 → 채팅방 위에 곧 사라지는 8개 팝업 ─────────
  // A/B: ?ab=B 이면 경고 없는 화면 (잠금 화면 톡클라우드 알림·채팅방 알림·탭 아래 알림 줄 숨김)
  if (new URLSearchParams(location.search).get("ab") === "B") document.documentElement.classList.add("ab-b");
  const lock = $("#lock");
  if (location.hash) lock.remove();   // 확인용 주소(#home, #chat …)로 열면 잠금 화면 없이
  else $("#lockMsg").addEventListener("click", () => {   // 강팀장님 메시지 알림 → 채팅방 (A·B 공통 시작)
    chat.classList.add("instant"); NAV.push(chat); toBottom();
    requestAnimationFrame(() => chat.classList.remove("instant"));
    lock.classList.add("off");
  });
  // A 시작 조건: 톡클라우드 알림이 왔지만 옆으로 밀어 넘김(평소처럼 무시) → 강팀장님 메시지로 들어감
  const cloud = $("#lockNoti");
  let sx = null, dx = 0, swiped = false;
  cloud.addEventListener("pointerdown", e => { sx = e.clientX; dx = 0; swiped = false; cloud.classList.remove("back"); cloud.setPointerCapture(e.pointerId); });
  cloud.addEventListener("pointermove", e => {
    if (sx === null) return; dx = e.clientX - sx;
    if (Math.abs(dx) > 6) swiped = true;
    cloud.style.transform = `translateX(${dx}px)`; cloud.style.opacity = String(Math.max(.2, 1 - Math.abs(dx) / 300));
  });
  const release = () => {
    if (sx === null) return; sx = null; cloud.classList.add("back");
    if (Math.abs(dx) > 90) { cloud.style.transform = `translateX(${dx > 0 ? 420 : -420}px)`; cloud.style.opacity = "0"; setTimeout(() => cloud.classList.add("gone"), 250); }
    else { cloud.style.transform = ""; cloud.style.opacity = ""; }
  };
  cloud.addEventListener("pointerup", release); cloud.addEventListener("pointercancel", release);
  if (!location.hash) cloud.addEventListener("click", () => {
    if (swiped) return;   // 밀다가 놓은 건 탭이 아님
    chat.classList.add("instant"); NAV.push(chat); toBottom();
    keep.classList.add("pop", "instant"); keep.getBoundingClientRect(); keep.classList.remove("instant");
    requestAnimationFrame(() => chat.classList.remove("instant"));
    goSoon(); lock.classList.add("off");
  });

  // 확인용 주소: #chat, #menu
  // 확인용 주소: #keep(곧 사라지는 4개), #kept(지키기 완료), #sheet(약관 시트), #plans(더 많은 상품)
  if (["#keep", "#kept", "#sheet", "#plans"].includes(location.hash)) {
    for (const el of [chat, keep, ...(location.hash === "#plans" ? [plans] : [])]) { el.classList.add("instant"); NAV.push(el); }
    setDone(location.hash === "#kept");
    if (location.hash === "#sheet") sheet(true);
    requestAnimationFrame(() => document.querySelectorAll(".scr.instant").forEach(e => e.classList.remove("instant")));
  }
  if (location.hash === "#chat" || location.hash === "#menu") {
    for (const el of [chat, menu].slice(0, location.hash === "#menu" ? 2 : 1)) { el.classList.add("instant"); NAV.push(el); }
    toBottom();
    requestAnimationFrame(() => document.querySelectorAll(".scr.instant").forEach(e => e.classList.remove("instant")));
  }
})();
