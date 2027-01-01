/* =====================================================================
 * 和亞特出國旅行（交往中才有）：一趟一整週，行程鎖定，每天一段；每趟只去一次
 *   - 邀約：季節內亞特會傳訊息來約；女主也可以在見面或訊息裡主動約。婉拒沒有懲罰，季節內可以再約
 *   - 出發：答應之後最近的空週，避開頒獎典禮、生日、節日之約、約好的約會和住院；正在拍的通告順延一週
 *   - 台詞 [誰, 文字, 表情, 圖]；第 4 格寫 1 的行會放這一段的圖
 *   - 紀錄在 state.trips：{ sea: { w 出發週, by 誰約的, no 婉拒週, done, plan 原本的課表, go } }
 *   - 新的旅行：在 TRIPS 加一筆即可（season＝一年中的第幾週可以出發）
 * ===================================================================== */
(() => {
"use strict";
const ME = "jiangYiChen", N = "亞特", H = "{heroName}", S = "系統", TOGETHER = 4, byId = (x) => document.getElementById(x);
const bg = (k, label, src, fx) => { ASSETS.backgrounds[k] = { label, src: `assets/${src}.jpg`, fx: fx || "" }; };
bg("t_beach", "海島的沙灘", "scene_trip_beach"); bg("t_beach2", "傍晚的沙灘", "scene_trip_beach_dusk"); bg("t_cabin", "海邊的木屋", "scene_trip_cabin"); bg("t_cabin2", "木屋的露台", "scene_trip_beach", "tripnight");
bg("t_market", "島上的市場", "scene_market"); bg("t_bay", "安靜的海灣", "scene_trip_beach");
{ const st = document.createElement("style"); st.textContent = `#loc-screen[data-venue=tripnight] #loc-bg{filter:brightness(.4) saturate(.75) hue-rotate(12deg)}`; document.head.appendChild(st); }

const TRIPS = {
  sea: { name: "海島", icon: "🏝️", t: "不用趕時間", season: [23, 35], keep: "折起來的小島地圖", home: "t_beach", cover: "cg_at_trip_sea_dive",
    ask: ["緊急通知！我有七天假！整整七天！妳也把那個禮拜留給我，好不好？我們去看海！", [["好，我去請假！", "耶！！我現在就去買防曬！……等一下，還有好幾天耶。"], ["這次先不要", "好吧！那我先把海留著，它不會跑掉！"]]],
    me: { btn: "約他去海島玩", l: [[H, "夏天到了，我們去海島玩，好不好？"], [N, "海！！好！！我現在就去跟經紀人請假！", "happy"], [S, "他抓起手機跑到旁邊，過了五分鐘，又跑了回來。"], [N, "……他問我要請幾天。我說七天，他喝了一口水。可是他說好！", "happy"]] },
    back: ["五點半了！妳那邊有沒有海的聲音？", [["有，我剛剛也在想", "我就知道！……糟糕，我還有三十秒，先讓我安靜想妳一下。"], ["沒有，只有車子的聲音", "那妳閉上眼睛！車子開過去的時候，有一點點像！"]]],
    days: [
      { t: "全部關掉", day: "坐船到了小島。木屋就在海邊！", s: [
        { bg: "t_beach", cg: "cg_at_trip_sea1", l: [
          [S, "小島的木屋就在海邊。亞特拖著行李箱走在前面，走幾步就回頭看一次。"],
          [N, "快點快點！真的有海！", "happy", 1],
          [H, "剛剛在船上就看到了啊。", "", 1],
          [N, "那個是路上的海，這個是我們的海！", "happy", 1]] },
        { bg: "t_cabin", l: [
          [S, "進了房間，他的手機響了。他按掉，過了一分鐘，又響了。"],
          [H, "你到底設了幾個鬧鐘？"],
          [N, "十一個。集合、彩排、上車……平常不設會來不及。", "sheepish"],
          [S, "他在床邊坐下，把鬧鐘一個一個關掉。關到最後一個，手指停了一下。"],
          [H, "捨不得？"],
          [N, "不是。我在想，上一次全部關掉是什麼時候。"],
          [H, "想起來了嗎？"],
          [N, "……想不起來。所以，就從今天開始。", "serious"]] }] },
      { t: "跟海浪比賽", day: "在沙灘上蓋了一整天的城堡。", s: [
        { bg: "t_beach", l: [
          [S, "亞特蹲在沙灘上，蓋了一座半個人高的沙堡。"],
          [N, "完成！海島限定城堡！", "happy"],
          [H, "它好像歪歪的。"],
          [N, "它是在看海！", "happy"],
          [S, "一個海浪打上來，城堡少了一半。"],
          [N, "它怎麼可以不先講一聲！", "sad"],
          [H, "要重蓋嗎？"],
          [N, "要！這次蓋遠一點。妳當設計師，我負責搬沙！", "happy"],
          [S, "兩個人忙到太陽偏西。新的城堡比剛剛更歪，亞特卻看了很久。"],
          [H, "又在擔心海浪？"],
          [N, "沒有。我在想，今天一整天，我只做了這一件事。"],
          [H, "會不會太浪費？"],
          [N, "不會。我第一次覺得，浪費時間這麼好玩。", "shy"]] }] },
      { t: "走慢一點", day: "逛了島上小小的市場。", s: [
        { bg: "t_market", l: [
          [S, "島上的市場很小，十分鐘就能走完。亞特卻走得很快，一下子就走到了底。"],
          [H, "你在趕什麼？"],
          [N, "沒有啊，我走路本來就……"],
          [S, "他停下來，看了看自己的腳，又慢慢走回她身邊。"],
          [N, "習慣了。平常走太慢，會有人在後面推我。", "sheepish"],
          [H, "這裡沒有人推你。"],
          [N, "對耶。"],
          [S, "他牽起她的手，腳步慢了下來。走了幾步，又更慢了一點。"],
          [H, "現在有點太慢了。"],
          [N, "我在練習！專屬導航，接下來去哪裡？", "happy"]],
          p: [["再從頭走一次，這次慢慢看", [[S, "同一條路，兩個人走了一個小時。"], [N, "原來這裡有賣風鈴。我剛剛完全沒看到。", "shy"]]],
            ["那邊有椰子冰淇淋", [[N, "走！……不對，慢慢走！", "happy"], [S, "他忍了五步，第六步還是跑了起來。"]]],
            ["好熱，想回房間了", [[N, "好，那我們回去吹電風扇！"], [S, "他又看了市場一眼，才跟著轉身。"]]]] }] },
      { t: "水裡面", day: "民宿老闆帶他們去一個安靜的海灣潛水。", s: [
        { bg: "t_bay", cg: "cg_at_trip_sea_dive", l: [
          [S, "民宿老闆帶他們到一個安靜的海灣。水很淺，也很清，站在船邊就看得到魚。"],
          [N, "我準備好了！我閉氣很厲害，唱歌的人都很厲害！", "happy"],
          [H, "你已經在船上說了五分鐘了。"],
          [N, "……我在暖身。嘴巴也要暖身。", "sheepish"],
          [H, "你會怕嗎？"],
          [N, "不會！只有一點點。水裡面，不能講話耶。"],
          [H, "那我先下去等你。"],
          [S, "她滑進水裡。過了一會兒，身後傳來好大的一聲水花。"],
          [S, "海裡忽然好安靜。陽光從水面落下來，一道一道的，銀色的小魚從兩個人中間游過去。", "", 1],
          [S, "亞特睜大眼睛看著魚，又轉過來看她。他沒有笑鬧，也沒有指給她看。", "", 1],
          [S, "他只是慢慢靠近，額頭輕輕碰了碰她的額頭。", "", 1],
          [S, "他的嘴巴動了動，說了一句話。一串泡泡往上飄，什麼都聽不到。", "", 1],
          [S, "兩個人一起浮出水面，大口大口地吸氣。"],
          [H, "你剛剛在水裡說什麼？"],
          [N, "沒有啊，我在吐泡泡。", "shy"],
          [H, "你明明有說。"],
          [N, "……那妳再下去一次。我再說一次給妳看。", "sheepish"],
          [H, "上來說不行嗎？"],
          [N, "不行。在水裡，我才敢說那麼久。", "shy"]] }] },
      { t: "夕陽在那邊", day: "睡到中午，吃了兩碗冰，還認識了一隻螃蟹。", s: [
        { bg: "t_beach2", cg: "cg_at_trip_sea2", l: [
          [S, "太陽慢慢落到海面上。兩個人光著腳坐在沙灘上，鞋子放在一邊。"],
          [H, "我們今天好像什麼都沒有做。"],
          [N, "有啊！睡到中午，吃了兩碗冰，還跟一隻螃蟹講話。", "happy"],
          [H, "聽起來好忙。"],
          [N, "超忙的！", "happy"],
          [S, "笑完以後，兩個人都安靜下來。{heroName}看著海，亞特看著她。"],
          [S, "她一轉頭，才發現他靠得好近。", "", 1],
          [H, "夕陽在那邊。", "", 1],
          [N, "我知道。", "shy", 1],
          [H, "那你怎麼一直看這邊？", "", 1],
          [N, "平常見到妳，我都會先算還剩幾個小時。", "", 1],
          [N, "這幾天我都沒有算。", "serious", 1],
          [H, "那現在呢？", "", 1],
          [N, "現在也不想算。", "", 1],
          [S, "他靠過來，輕輕吻了她。再坐好的時候，天已經暗了。", "", 1],
          [N, "……啊，夕陽沒看到。", "shy"],
          [H, "明天還有。"],
          [N, "嗯。明天還有。這句話好好聽。", "shy"]] }] },
      { t: "五點半", day: "最後一晚。行李收好了，襪子少一隻。", s: [
        { bg: "t_cabin2", cg: "cg_at_trip_sea3", l: [
          [S, "行李收好了。{heroName}站在木屋的露台上，聽著外面的海浪聲。"],
          [S, "亞特走過來，從身後輕輕抱住她。她轉過頭，他的額頭就靠了過來。", "", 1],
          [H, "你不是在找襪子嗎？", "", 1],
          [N, "只找到一隻。另一隻，它想留在這裡。", "", 1],
          [H, "是你想留在這裡吧。", "", 1],
          [N, "……被發現了。", "shy", 1],
          [S, "他沒有放手，就這樣安靜了好一會兒。", "", 1],
          [N, "回去以後，鬧鐘又要全部打開了。", "", 1],
          [H, "十一個？", "", 1],
          [N, "十二個。我多設了一個，每天下午五點半。", "serious", 1],
          [H, "那是要做什麼？", "", 1],
          [N, "不做什麼。就是提醒我，停下來想妳一分鐘。", "", 1]],
          p: [["那我也設一個五點半的", [[N, "真的？那我們就會同時響！", "happy"], [S, "他馬上拿過她的手機，把名字打成「看海」。"]]],
            ["才一分鐘？", [[N, "那……三分鐘？五分鐘經紀人會來找我！", "sheepish"], [H, "好，三分鐘。"], [N, "其實，平常也都在想啦。", "shy"]]],
            ["你明天早上先起得來再說", [[N, "起得來！我設了……啊，我全部關掉了。", "sheepish"], [S, "他趕快放開手，跑進去找手機。"]]]] }] },
      { t: "折起來的小島", day: "坐船回家。口袋裡多了一張折好的地圖。", s: [
        { bg: "t_beach", l: [
          [S, "回程的船上，亞特把小島的地圖折好，收進口袋。上面有一座畫得歪歪的城堡。"],
          [S, "下船以後，他想了想，把地圖拿出來，放到她的手心裡。"],
          [S, "🗺️ {heroName}收下了「折起來的小島地圖」。"]] }] }
    ] }
};

/* ---------- 紀錄與出發的日子 ---------- */
const T = () => (state.trips = state.trips && typeof state.trips === "object" ? state.trips : {}), C = () => Celebs.C(), KEYS = Object.keys(TRIPS);
const loving = () => !!C() && C().partner === ME && Birthdays.dating(ME) && Celebs.hasContact(ME);
const inSeason = (k, w) => { const y = ((w - 1) % 52) + 1, [a, b] = TRIPS[k].season; return a <= b ? y >= a && y <= b : y >= a || y <= b; };
const rec = (w) => KEYS.find((k) => T()[k] && T()[k].w === w) || null;
const freeWeek = (k, w) => inSeason(k, w) && w < state.maxWeeks && !InjuryEvent.busy(w) && !StarNews.ceremonyInstances().some((c) => c.week === w) && !InjuryEvent.inWard(w) && !(w >= 90 && w <= 95 && !(state.injury && state.injury.h && w > state.injury.w))
  && !(state.scheduledDates || []).some((p) => !p.completed && p.targetWeek === w);
function depart(k) { for (let w = state.week + 1; w <= state.week + 5; w++) if (freeWeek(k, w)) return w; return 0; }
// 現在可以約的那一趟：在一起四週以上、這趟還沒去過、手上沒有另一趟
function open() {
  if (!state || state.ended || window.MEMOIR_ON || !loving() || state.week - (C().partnerWeek ?? state.week) < TOGETHER || KEYS.some((k) => T()[k] && T()[k].w >= state.week)) return null;
  return KEYS.find((k) => !(T()[k] && T()[k].w) && inSeason(k, state.week + 1) && depart(k)) || null;
}
const away = (w) => !!rec(w);   // 那一週在國外
const when = (k) => `第 ${T()[k].w} 週和亞特一起去${TRIPS[k].name}，一共七天。那一週不排工作。`;
const msgs = () => C().msgs[ME] || [], waiting = () => msgs().find((m) => m.reply === "trip" && !m.back);
function book(k, by) {
  const w = depart(k); if (!w) return false; const m = waiting(); if (m) delete m.reply;
  T()[k] = { ...(T()[k] || {}), w, by }; if (window.celebToast) celebToast(`${TRIPS[k].icon} 約好了！第 ${w} 週出發去${TRIPS[k].name}`); renderPlanner(); return true;
}
const love = (n) => { const a = C().aff; if (n) a[ME] = Math.min(100, (a[ME] || 0) + n); };

/* ---------- 邀約 ---------- */
const opts = (m) => (TRIPS[m.trip] || TRIPS.sea)[m.back ? "back" : "ask"][1];
function reply(m, i) {   // 訊息裡的回覆：回傳 [女主說的, 亞特說的]
  const k = m.trip, r = opts(m)[i]; delete m.reply; if (m.back) return r;
  if (i === 0 && open() === k && book(k, "n")) return r;
  if (i === 0) return ["好，可是最近好像排不開……", "沒關係！有空的時候再告訴我，我隨時都可以出發！"];
  T()[k] = { ...(T()[k] || {}), no: state.week }; return r;
}
function phoneBtn(ch) { const k = ch === ME ? open() : null; return k && !waiting() ? `<button class="cb-topic" onclick="TripStory.phone()">${TRIPS[k].icon} ${TRIPS[k].me.btn}</button>` : ""; }
function phone() {
  const k = open(); if (!k || activeDialogueQueue || runnerState.running) return; const L = TRIPS[k].me.l; if (!book(k, "h")) return;
  L.forEach(([s, t]) => { if (s !== S) Celebs.pushMsg(ME, s === H ? "me" : "them", t, { unread: false }); }); love(2); renderTopBar(); saveGame(false); celebPanel("thread", ME);
}
function face() {   // 見面時主動約
  const k = open(); if (!k || activeDialogueQueue || locState.npc !== ME || !book(k, "h")) return;
  love(2); saveGame(false); showDialogue(rows(TRIPS[k].me.l).concat({ speaker: S, text: `${TRIPS[k].icon} ${when(k)}` }), null, () => { if (locState.open) locRender(); }, { npc: ME, hideFx: true });
}
const _row = window.interactRowHtml; window.interactRowHtml = function () {
  const r = _row.apply(this, arguments), k = locState.npc === ME ? open() : null, at = `<button onclick="locFarewell()">`;
  return k && r.includes(at) ? r.replace(at, `<button onclick="TripStory.face()">${TRIPS[k].icon} ${TRIPS[k].me.btn}</button>${at}`) : r;
};
// 週末：回國後的訊息，或是亞特來約
function messages() {
  if (!loving()) return; const gone = rec(state.week - 1);
  if (gone && T()[gone].done && !T()[gone].msg) { T()[gone].msg = 1; send(gone, true); return; }
  const m = waiting(); if (m) { if (open() !== m.trip) delete m.reply; return; }   // 季節過了還沒回：收起選項
  const k = open(), x = k && T()[k]; if (!k || Celebs.pendingReply(ME) || (x && x.no && state.week - x.no < 4) || Math.random() >= 0.5) return;
  send(k, false);
}
function send(k, back) { Celebs.pushMsg(ME, "them", TRIPS[k][back ? "back" : "ask"][0], { reply: "trip", trip: k, ...(back ? { back: 1 } : {}) }); if (window.celebToast) celebToast("💬 亞特 傳來了訊息"); if (window.playSfx) window.playSfx("msg"); }

/* ---------- 每天一段 ---------- */
const fix = (t) => SY_DEBUG.heroText(t), src = (f) => `assets/${f}.jpg`;
const rows = (l, s) => l.map(([w, t, f, cg]) => ({ speaker: w, text: fix(t), ...(f ? { face: f } : {}), ...(cg && s && s.cg ? { endCg: src(s.cg), endCgBg: s.bg } : {}) }));
const picks = (s, fx) => (s.p || []).map(([text, r], i) => ({ text, effects: {}, affection: {}, after: rows(r), onPick: () => { if (fx) fx(i); return ""; } }));
function playDay(k, n, done) {
  const d = TRIPS[k].days[n], L = d.s; if (window.ReadSkip) ReadSkip.stop(); L.forEach((s) => { if (s.cg) new Image().src = src(s.cg); });
  const go = (i) => {
    if (i >= L.length) { applyEffects({ stress: -6 }, {}); love(L.some((s) => s.p) ? 0 : 2); if (n === TRIPS[k].days.length - 1) T()[k].done = 1; renderTopBar(); done(); return; }
    const s = L[i]; enterScene(s.bg, ME, "scene", null); locState.title = `${TRIPS[k].icon} ${d.t}`; locRender();
    showDialogue(rows(s.l, s), s.p ? picks(s, (c) => love([4, 2, 0][c])) : null, () => { if (locState.open) locLeave(); go(i + 1); }, { npc: ME, hideFx: true });
  };
  go(0);
}

/* ---------- 行程：出國那週七天都鎖定 ---------- */
const task = (k) => ({ id: "trip", category: "rest", name: `和亞特去${TRIPS[k || "sea"].name}`, icon: TRIPS[k || "sea"].icon, thumb: null, bg: TRIPS[k || "sea"].home, mood: "happy", effects: { stress: -8 }, affection: {}, rewardMoney: 0, costMoney: 0, desc: "一整週的假期，不排工作。" });
const view = () => (typeof viewWeek === "function" ? viewWeek() : state.week);
function lock() {
  if (!state || !Array.isArray(state.weekPlan) || !state.trips) return; const k = rec(view());
  if (k) { if (!state.weekPlan.includes("trip")) T()[k].plan = [...state.weekPlan]; state.weekPlan = Array(7).fill("trip"); return; }
  if (state.weekPlan.includes("trip")) { const P = (KEYS.map((x) => T()[x]).filter((x) => x && x.plan).pop() || {}).plan || []; state.weekPlan = state.weekPlan.map((t, i) => (t !== "trip" ? t : /^(train|gig|rest)/.test(String(P[i])) ? P[i] : "rest_home")); }
}
const TIP = (k) => `${TRIPS[k].icon} 這週和亞特去${TRIPS[k].name}，行程已經留給他了`, tip = (k) => { if (window.celebToast) celebToast(TIP(k)); };
const wrap = (n, f) => { const o = window[n]; window[n] = function (...a) { return f.call(this, o, a); }; };
wrap("findTaskById", (o, a) => (a[0] === "trip" ? task(rec(view()) || rec(state.week)) : o(...a)));
wrap("renderPlanner", (o, a) => { lock(); return o(...a); });
wrap("autoScheduleProjects", (o, a) => { const r = o(...a); lock(); return r; });
wrap("runWeek", (o, a) => {
  lock(); const k = !state.viewWeek && !runnerState.running && !activeDialogueQueue && !state.ended ? rec(state.week) : null;
  if (k && !T()[k].go) { T()[k].go = 1; (state.activeProjects || []).forEach((p) => { if (p.acceptedWeek) p.acceptedWeek += 1; }); }   // 通告順延一週，不影響殺青評價
  return o(...a);
});
wrap("assignTaskToSelectedDay", (o, a) => { const k = rec(view()); if (k) { tip(k); return; } return o(...a); });
["openMapModal", "openLocation"].forEach((n) => wrap(n, (o, a) => { const k = rec(state.week); if (k && !runnerState.running && !activeDialogueQueue) { tip(k); return; } return o(...a); }));
wrap("scheduleDatePlan", (o, [s, p]) => o(s, away(p.targetWeek ?? s.week + 1) ? { ...p, targetWeek: (p.targetWeek ?? s.week + 1) + 1 } : p));
wrap("renderInteractModal", (o, a) => { const r = o(...a), e = byId("dp-week"); if (e) [...e.options].filter((x) => away(+x.value) && e.options.length > 1).forEach((x) => x.remove()); return r; });
wrap("executeDay", (o, [idx]) => {
  const k = String(state.weekPlan[idx]) === "trip" ? rec(state.week) : null; if (!k) return o(idx);
  const t = task(k), desc = TRIPS[k].days[idx].day; applyEffects(t.effects, {}); state.bg = TRIPS[k].home; state.mood = "happy";
  const deltaStr = formatEffectsText(t.effects, 0, {}); runnerState.logs.push(`${DAYS[idx]}【${t.name}】${desc}（${deltaStr}）`);
  if (runnerState.running) (runnerState.dateScenes = runnerState.dateScenes || []).push({ __day: (next) => playDay(k, idx, next) });
  return { idx, dayName: DAYS[idx], shown: t, deltaStr, desc };
});
wrap("renderStage", (o, a) => { if (state && !state.ended && !runnerState.running && /^t_/.test(state.bg)) state.bg = "office"; return o(...a); });
// 剛回國的那個週末，其他小故事順延；訊息先送出
wrap("hurtDue", (o) => o() || away(state.week - 1));
wrap("afterWeekSequence", (o, a) => { if (!state.ended && state.week <= state.maxWeeks) messages(); return o(...a); });

/* ---------- 回憶錄、月曆、收藏 ---------- */
const seen = () => KEYS.filter((k) => T()[k] && T()[k].done), pg = StarMemoir.pages.find((x) => x.id === "love"), _list = pg.list;
pg.list = () => {
  const L = _list(), g = "💕 亞特"; let i = L.length; while (i > 0 && L[i - 1].group !== g) i--;
  L.splice(i || L.length, 0, ...seen().map((k) => { const D = TRIPS[k], w = `第 ${T()[k].w} 週`;
    return { id: `trip_${k}`, src: src(D.cover), kind: "pic", group: g, title: `${D.icon} ${D.name}：${D.t}`, sub: `${w}・出國旅行`, play: (back) => memoirReplay("w:", ME, "", D.days.flatMap((d) => d.s).map((s) => ({ bg: s.bg, raw: () => ({ lines: rows(s.l, s), choices: picks(s) }) })), back, `${D.name}：${D.t}`, w) }; }));
  return L;
};
const plans = () => KEYS.filter((k) => T()[k] && T()[k].w).map((k) => ({ a: (T()[k].w - 1) * 7, title: `和亞特去${TRIPS[k].name}`, note: "七天" }));
window.TripStory = { TRIPS, open, book, depart, away, reply, opts, phoneBtn, phone, face, messages, plans, playDay, keeps: (ch) => (ch === ME ? seen().map((k) => TRIPS[k].keep) : []) };
})();
