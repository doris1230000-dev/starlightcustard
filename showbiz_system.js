(function () {
/* =====================================================================
 * 演藝圈：作品銷量／票房／收視、排行榜、競爭對手
 *   ‧ 音樂、電影、戲劇殺青後過幾週正式推出，每週公布成績；廣告與主持沒有銷量
 *   ‧ 成績 = 殺青評價＋推出當時的知名度＋製作規模＋話題；背景計算，不顯示公式
 *   ‧ 其他藝人的作品由週次推算（同一局固定），不寫進存檔；存檔只記女主角的作品
 * ===================================================================== */
const byId = (id) => document.getElementById(id);
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KIND = {
  music: { label: "音樂榜", icon: "🎵", top: 10, delay: 2, run: 10, verb: "發行", unit: "銷量" },
  movie: { label: "票房榜", icon: "🎬", top: 5, delay: 4, run: 6, verb: "上映", unit: "票房" },
  drama: { label: "收視榜", icon: "📺", top: 5, delay: 3, run: 8, verb: "播出", unit: "平均收視" }
};
// 分紅：作品下檔時結算一次，依整體成績給尾款的一小部分（收入平衡維持原本設定，不讓它變成主要收入）
const ROYALTY = [[78, 0.15], [62, 0.10], [46, 0.06], [0, 0.03]];
const NO1_FAME = 1;   // 拿過冠軍的作品，下檔時知名度小幅增加

const S = () => {
  const s = state.showbiz = state.showbiz || {};
  s.rel = s.rel || {}; s.seen = s.seen || []; s.seed = s.seed || (1 + Math.floor(Math.random() * 99999)); s.lastWeek = s.lastWeek || 0; s.buzz = s.buzz || 0;
  return s;
};
const rnd = (...k) => { let h = 2166136261 ^ S().seed; for (const c of k.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const yearOf = (w) => Math.max(1, Math.min(3, Math.ceil(w / 52)));

/* ---------- 其他藝人 ---------- */
// power：第 1～3 年實力；every／at：每幾週推出一件、從第幾週開始
const ACTS = {
  suWanQing: { name: "蘇晚晴", rival: true, tag: "創作歌手", img: "suWanQing", pop: [50, 66, 82],
    music: { power: [58, 71, 84], every: 16, at: 5, titles: ["雨季鋼琴", "沒有署名的信", "半格月光", "失眠的人", "晴天備忘錄", "慢板", "第十三樓", "冬眠練習", "留白", "再見之後"] } },
  heYuTong: { name: "何語彤", rival: true, tag: "學院派演員", img: "heYuTong", pop: [54, 68, 82],
    movie: { power: [56, 70, 83], every: 21, at: 9, titles: ["長夜微光", "無人月台", "她的證詞", "白晝來信", "最後一場雨", "對岸", "無聲合約", "盛夏之前"] },
    drama: { power: [57, 69, 81], every: 27, at: 18, titles: ["雨後的告白", "第七名證人", "夜班律師", "繁花巷", "離線戀人", "暗房"] } },
  linMoLi: { name: "林茉莉", friend: true, tag: "甜心歌手", pop: [42, 56, 68], img: "linMoLi",
    music: { power: [46, 58, 70], every: 18, at: 11, titles: ["蜜糖星河", "汽水心事", "草莓警報", "下課後見", "糖霜天氣", "跟我一起跳", "小小的願望", "粉紅色備份", "閃亮亮"] } },
  jiangYiChen: { name: "亞特", tag: "人氣偶像", pop: [76, 82, 88], img: "jiangYiChen",
    music: { power: [67, 77, 87], every: 17, at: 2, titles: ["Runway", "心跳倒數", "Neon Boy", "逆風", "All Night", "零點直播", "Replay", "夏日失重", "Hello, You", "最後一站"] } },
  luChengQian: { name: "韓瑞俊", tag: "影帝", pop: [80, 84, 88], img: "luChengQian",
    movie: { power: [72, 80, 87], every: 23, at: 3, titles: ["灰燼之城", "一個人的法庭", "潮汐線", "無名氏", "第九封信", "冷鋒過境", "歸途"] } },
  yeZhiXia: { name: "葉知夏", tag: "國民女神", pop: [72, 77, 82], img: "yeZhiXia",
    movie: { power: [62, 70, 77], every: 31, at: 14, titles: ["盛裝", "玻璃花園", "她與她的倒影", "頭版", "落日酒店"] } }
};
const EXTRA_ACTS = { music: ["許嘉樹", "晚風信號", "周予安", "三月兔", "白日夢樂團", "程語", "南方列車", "夏川", "紀念日樂隊", "唐小滿"], movie: ["許嘉樹 主演", "沈若寧 主演", "群星合演", "周予安 主演", "羅彥 主演", "紀嵐 主演"], drama: ["沈若寧 主演", "羅彥 主演", "唐小滿 主演", "紀嵐 主演", "群星合演", "程語 主演"] };
const WORDS = {
  music: [["海岸線", "凌晨", "未接", "紙船", "霧裡", "雙人份", "遠方", "單程", "逆光", "舊城", "候鳥", "落地窗"], ["來電", "情書", "的你", "小步舞曲", "日記", "旅行", "以後", "便利店", "頻道", "約定", "藍調"]],
  movie: [["極夜", "破曉", "失蹤", "黃金", "暗湧", "荒島", "雙城", "紅線", "迷途"], ["追緝", "計畫", "二十四小時", "檔案", "之戰", "協議", "的夏天", "來客"]],
  drama: [["幸福", "巷口", "閃耀", "候診室", "鄰家", "甜蜜", "律政", "隔壁", "花火"], ["事務所", "進行式", "物語", "日常", "小姐", "便當", "同盟", "時光"]]
};
const popFillers = [["許嘉樹", [46, 52, 58]], ["晚風信號", [40, 48, 54]], ["沈若寧", [48, 52, 56]], ["周予安", [36, 40, 46]]];
const decayStep = (power) => (power >= 70 ? 0.07 : power >= 50 ? 0.09 : 0.115);
const weekFactor = (k, power) => (k < 0 ? 0 : k === 0 ? 0.92 : Math.max(0.25, 1 - decayStep(power) * (k - 1)));

function npcEntries(kind, w) {
  const K = KIND[kind], out = [], push = (id, act, title, start, power, extra) => { const k = w - start; if (k >= 0 && k < K.run) out.push({ id, act, title, k, power, score: power * weekFactor(k, power) + (rnd(id, w) - 0.5) * 5, ...extra }); };
  for (const [key, a] of Object.entries(ACTS)) {
    const c = a[kind]; if (!c) continue;
    for (let n = Math.floor((w - c.at) / c.every); n >= 0 && w - (c.at + n * c.every) < K.run; n--) {
      const start = c.at + n * c.every, title = c.titles[n % c.titles.length];
      push(`${key}_${kind}_${n}`, a.name, title, start, c.power[yearOf(start) - 1] + (rnd(key, kind, n) - 0.5) * 12, { key });
    }
  }
  const [A, B] = WORDS[kind], N = A.length * B.length, off = Math.floor(rnd("off", kind) * N);
  for (let s = w - K.run + 1; s <= w; s++) {   // 其他藝人每週推出一件；片名用互質步長走訪組合，不會短期重複
    const m = (n, len) => ((n % len) + len) % len, title = A[m(s * 7 + off, A.length)] + B[m(s * 5 + off, B.length)], acts = EXTRA_ACTS[kind];
    push(`x_${kind}_${s}`, acts[(((s * 3) % acts.length) + acts.length) % acts.length], title, s, 32 + rnd("p", kind, s) * 34 + yearOf(s) * 5 + (rnd("hit", kind, s) < 0.1 ? 16 : 0), {});
  }
  return out;
}

/* ---------- 女主角的作品 ---------- */
const nameOf = (cp) => { const t = String(cp.masterpiece || cp.name || ""), m = t.match(/《([^》]+)》/); return m ? m[1] : t.replace(/^【.*?】/, "").trim() || "新作"; };
const pubWeek = (cp) => cp.pubWeek || cp.week || 1;
const GRADE_POWER = { S: 34, A: 24, B: 13 };
function makeRelease(cp, p) {
  const K = KIND[p.jobType], r = p.req || {}, big = Math.min(12, Math.max(r.fame || 0, (r.singing || 0) * 0.6, (r.acting || 0) * 0.6) / 6);
  return { id: cp.id, kind: p.jobType, title: nameOf(cp), start: pubWeek(cp) + K.delay, base: 14 + (GRADE_POWER[cp.grade] || 18) + big + (rnd("hero", cp.id) - 0.5) * 9, power: null, wk: 0, total: 0, best: 0, ranks: [] };
}
const heroScore = (r, w) => { const k = w - r.start; return k < 0 || k >= KIND[r.kind].run ? 0 : Math.max(3, r.power * weekFactor(k, r.power) + (rnd(r.id, w) - 0.5) * 4); };
const amount = (kind, score) => (kind === "music" ? Math.round(1500 * Math.exp(score / 23) / 100) * 100 : kind === "movie" ? Math.round(150 * Math.exp(score / 22)) : Math.round((0.5 + score / 21) * 100) / 100);   // 張／萬元／收視率%
const fmtAmt = (kind, n) => (kind === "music" ? (n >= 10000 ? `${(n / 10000).toFixed(1)} 萬張` : `${n.toLocaleString()} 張`) : kind === "movie" ? (n >= 10000 ? `${(n / 10000).toFixed(2)} 億` : `${Math.round(n).toLocaleString()} 萬`) : `${n.toFixed(2)}%`);
const resultOf = (r) => (r.kind === "drama" ? (r.wk ? r.total / r.wk : 0) : r.total);
const medal = (r) => { const n = resultOf(r); return r.kind === "music" ? (n >= 400000 ? "雙白金唱片" : n >= 200000 ? "白金唱片" : n >= 100000 ? "金唱片" : "") : r.kind === "movie" ? (n >= 20000 ? "年度賣座片" : n >= 10000 ? "票房破億" : "") : n >= 4 ? "收視冠軍級" : n >= 3 ? "收視破三" : ""; };

function chart(kind, w) {
  const mine = Object.values(S().rel).filter((r) => r.kind === kind && r.power != null && w >= r.start && w < r.start + KIND[kind].run)
    .map((r) => ({ id: "h_" + r.id, act: state.heroName, title: r.title, k: w - r.start, score: heroScore(r, w), hero: true, rel: r }));
  return npcEntries(kind, w).concat(mine).sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1)).map((e, i) => ({ ...e, rank: i + 1 }));
}
function ranked(kind, w) { const prev = new Map(chart(kind, w - 1).map((e) => [e.id, e.rank])), top = KIND[kind].top; return chart(kind, w).slice(0, top).map((e) => ({ ...e, prev: prev.has(e.id) && prev.get(e.id) <= top ? prev.get(e.id) : null })); }
function heroPop(w) { const hot = Math.max(0, ...Object.values(S().rel).filter((r) => r.power != null).map((r) => heroScore(r, w))); return (state.stats.fame || 0) * 0.4 + hot * 0.16; }
function popChart(w) {
  const y = yearOf(w) - 1, t = Math.min(1, ((w - 1) % 52) / 52), mix = (p) => p[y] + ((p[y + 1] ?? p[y] + 3) - p[y]) * t;
  return Object.entries(ACTS).map(([key, a]) => ({ key, act: a.name, tag: a.tag, score: mix(a.pop) + (rnd("pop", key, Math.floor(w / 2)) - 0.5) * 7 }))
    .concat(popFillers.map(([n, p]) => ({ act: n, tag: "", score: mix(p) + (rnd("pop", n, Math.floor(w / 2)) - 0.5) * 7 })), [{ act: state.heroName, tag: "星光卡士達", hero: true, score: heroPop(w) }])
    .sort((a, b) => b.score - a.score).map((e, i) => ({ ...e, rank: i + 1 }));
}

/* ---------- 每週結算 ---------- */
const running = (r, w) => r.power != null && w >= r.start && w < r.start + KIND[r.kind].run;
function syncReleases(w, silent) {   // 殺青的作品登記發行日；未結案的《未完成的星光》暫緩
  const s = S();
  for (const cp of state.completedProjects || []) {
    if (!cp || cp.renew || s.rel[cp.id]) continue;
    const p = PROJECTS_DATA.find((x) => x.id === cp.id); if (!p || p.repeatable || !KIND[p.jobType] || (window.starAwardHold && window.starAwardHold(cp.id))) continue;
    const r = s.rel[cp.id] = makeRelease(cp, p);
    if (silent) { r.old = true; } else if (r.start < w) r.start = w;
  }
}
function settleWeek(w, news) {
  const s = S(), charts = {};
  const due = Object.values(s.rel).filter((r) => r.power == null && r.start <= w);
  for (const r of due) { r.power = Math.min(97, r.base + (state.stats.fame || 0) * 0.14 + (s.buzz || 0)); if (s.buzz && news) { r.buzz = s.buzz; s.buzz = 0; } }
  for (const r of Object.values(s.rel)) {
    if (!running(r, w) || r.wk > w - r.start) continue;
    const c = charts[r.kind] = charts[r.kind] || chart(r.kind, w), rank = c.find((e) => e.id === "h_" + r.id).rank, K = KIND[r.kind], first = r.wk === 0, was = r.best;
    r.total = Math.round((r.total + amount(r.kind, heroScore(r, w))) * 100) / 100; r.wk += 1; r.ranks.push(rank); if (!r.best || rank < r.best) r.best = rank;
    if (!news) continue;
    const T = `${K.icon}《${r.title}》`, on = rank <= K.top;
    if (first) news.lines.push(`${T}本週${K.verb}！${rank === 1 ? `空降${K.label}冠軍 🥇` : on ? `空降${K.label}第 ${rank} 名` : "首週還沒有進榜，靠口碑慢慢累積中"}。`);
    if (rank === 1 && was !== 1) { news.no1 = true; if (!first) news.lines.push(`${T}拿下${K.label}冠軍！🥇`); }
    else if (!first && on && (was > K.top || (rank <= 3 && was > 3))) news.lines.push(`${T}${was > K.top ? "擠進" : "衝上"}${K.label}第 ${rank} 名。`);
  }
  for (const r of Object.values(s.rel)) {   // 下檔：公布總成績並結算分紅
    if (r.done || r.power == null || w < r.start + KIND[r.kind].run - 1) continue;
    r.done = true; const K = KIND[r.kind], md = medal(r); if (!news || r.old) continue;
    const p = PROJECTS_DATA.find((x) => x.id === r.id), rate = ROYALTY.find(([min]) => r.power >= min)[1], pay = Math.round(((p && p.finalMoney) || 0) * rate / 10) * 10;
    r.pay = pay; state.money += pay; let fame = "";
    if (r.best === 1) { const f0 = Math.round(state.stats.fame || 0); applyEffects({ fame: NO1_FAME }, {}); if (typeof enforceStatCaps === "function") enforceStatCaps(state); if (Math.round(state.stats.fame || 0) > f0) fame = "，知名度+1"; }
    news.lines.push(`${K.icon}《${r.title}》${r.kind === "music" ? "榜期結束" : r.kind === "movie" ? "下檔" : "播畢"}：${r.kind === "drama" ? "" : "總"}${K.unit} ${fmtAmt(r.kind, resultOf(r))}${md ? `・${md}` : ""}，最高第 ${r.best} 名。分紅 $${pay.toLocaleString()}${fame}。`);
  }
}
function tick() {   // 每週行程結束後呼叫一次；同一週重複呼叫不會重算
  const s = S(), w = state.week - 1, news = { lines: [], no1: false };
  if (w < 1 || s.lastWeek >= w) return news;
  if (!s.init) {   // 舊存檔第一次進來：過去的作品補成績，不補發分紅
    s.init = true; const old = state.completedProjects.some((c) => pubWeek(c) < w); if (old) { syncReleases(w, true); for (let i = 1; i < w; i++) settleWeek(i, null); }
  }
  syncReleases(w, false); settleWeek(w, news); s.lastWeek = w;
  const pc = popChart(w), pr = pc.find((e) => e.hero).rank; if (s.popBest && pr < s.popBest && pr <= 10) news.lines.push(`⭐ 人氣榜上升到第 ${pr} 名！`); if (!s.popBest || pr < s.popBest) s.popBest = pr;
  return news;
}
const chartWeek = () => Math.max(1, Math.min(S().lastWeek || state.week - 1, state.maxWeeks || 156));

/* ---------- 畫面：記事本「排行榜」分頁 ---------- */
let chartTab = "music";
window.showbizTab = (t) => { chartTab = t; const el = byId("nb-other"); if (el) el.innerHTML = nbPageHtml("chart"); };
// 頭像裁切：[頭頂, 腳底, 水平中心, 臉佔身高]
const FACE = { linMoLi: [.06, .976, .529, .27], luChengQian: [.001, .998, .45, .165], jiangYiChen: [.003, .997, .51, .18], yeZhiXia: [.001, .996, .499, .19], suWanQing: [.010, .993, .500, .165], heYuTong: [.010, .994, .500, .165], hero: [.02, .99, .5, .25] };
const faceCss = (k) => { const [t, b, cx, f] = FACE[k] || FACE.hero, h = 36 / (f * (b - t)); return `height:${h.toFixed(1)}px;top:${(2 - t * h).toFixed(1)}px;left:50%;transform:translateX(${(-cx * 100).toFixed(1)}%)`; };
const face = (key, name, hero) => { const a = ACTS[key] || {}, src = hero ? (typeof heroPortraitSrc === "function" ? heroPortraitSrc() : ASSETS.hero && ASSETS.hero.idle) : a.img && ASSETS.characters[a.img]; return src ? `<span class="sb-face"><img src="${esc(src)}" alt="" style="${faceCss(hero ? "hero" : key)}"></span>` : `<span class="sb-face sb-ini">${esc(String(name).slice(0, 1))}</span>`; };
const chip = (key, hero) => { const a = ACTS[key] || {}; return hero ? '<b class="sb-chip me">我</b>' : a.rival ? '<b class="sb-chip rv">對手</b>' : a.friend ? '<b class="sb-chip fr">好友</b>' : ""; };
const move = (e) => (e.k === 0 ? '<i class="sb-mv new">NEW</i>' : e.prev == null ? '<i class="sb-mv up">▲</i>' : e.prev > e.rank ? `<i class="sb-mv up">▲${e.prev - e.rank}</i>` : e.prev < e.rank ? `<i class="sb-mv dn">▼${e.rank - e.prev}</i>` : '<i class="sb-mv">－</i>');
const row = (e, main, sub, right, key) => `<div class="sb-row ${e.hero ? "me" : ""}"><span class="sb-rank r${e.rank}">${e.rank}</span>${key !== false ? face(e.key, e.act, e.hero) : ""}<span class="sb-main"><b>${main}</b><small>${sub}</small></span><span class="sb-right">${right}</span></div>`;
function chartPage() {
  const w = chartWeek(), TABS = [["music", "🎵 音樂"], ["movie", "🎬 票房"], ["drama", "📺 收視"], ["pop", "⭐ 人氣"], ["mine", "📀 成績"]];
  let h = `<div class="wk-head"><div class="wk-ribbon">排行榜</div></div><div class="wk-sub">第 ${w} 週公布・每週行程結束後更新</div><div class="sb-tabs">${TABS.map(([k, l]) => `<button class="${k === chartTab ? "on" : ""}" onclick="showbizTab('${k}')">${l}</button>`).join("")}</div>`;
  if (chartTab === "mine") {
    const list = Object.values(S().rel).sort((a, b) => b.start - a.start); if (!list.length) return h + `<div class="interact-card-desc">還沒有推出的作品。音樂、電影、戲劇殺青後，過幾週就會正式推出並公布成績。</div>`;
    return h + list.map((r) => { const K = KIND[r.kind], wait = r.power == null || !r.wk, md = medal(r);
      return `<div class="sb-row"><span class="sb-rank">${K.icon}</span><span class="sb-main"><b>《${esc(r.title)}》</b><small>${wait ? `預計第 ${r.start} 週${K.verb}` : `${r.done ? "已結束" : `第 ${r.wk} 週`}・最高第 ${r.best} 名${md ? `・${md}` : ""}`}</small></span><span class="sb-right">${wait ? "籌備中" : fmtAmt(r.kind, resultOf(r))}</span></div>`; }).join("");
  }
  if (chartTab === "pop") {
    const prev = new Map(popChart(w - 1).map((e) => [e.act, e.rank])), list = popChart(w), top = list.slice(0, 10), me = list.find((e) => e.hero); if (me.rank > 10) top.push(me);
    return h + top.map((e) => row(e, `${esc(e.act)}${chip(e.key, e.hero)}`, esc(e.tag || "藝人"), move({ ...e, k: 1, prev: w > 1 ? prev.get(e.act) : e.rank }))).join("");
  }
  const K = KIND[chartTab], full = chart(chartTab, w), top = ranked(chartTab, w), out = full.filter((e) => e.hero && e.rank > K.top);
  h += top.map((e) => row(e, `《${esc(e.title)}》`, `${esc(e.act)}${chip(e.key, e.hero)}`, `${move(e)}<small>${fmtAmt(chartTab, amount(chartTab, Math.max(3, e.score)))}</small>`)).join("");
  if (out.length) h += `<div class="loc-sec">榜外的作品</div>` + out.map((e) => `<div class="nb-line"><span>《${esc(e.title)}》</span><span>第 ${e.rank} 名</span></div>`).join("");
  return h + `<div class="sb-note">數字為本週${chartTab === "drama" ? "收視率" : K.unit}。</div>`;
}
const _nbPage = window.nbPageHtml;
window.nbPageHtml = function (t) {
  if (t === "chart") return chartPage();
  return _nbPage.apply(this, arguments);
};
window.showbizWorkTag = (cp) => { const r = !cp.renew && S().rel[cp.id]; return r && r.wk ? `<small class="sb-tag">${KIND[r.kind].unit} ${fmtAmt(r.kind, resultOf(r))}・最高第 ${r.best} 名</small>` : ""; };
{ const st = document.createElement("style"); st.textContent = `
.sb-tabs{display:flex;gap:4px;flex-wrap:wrap;justify-content:center;margin:8px 0 10px}.sb-tabs button{font-size:12px;padding:5px 7px;border-radius:999px;background:#f3e3c2;color:var(--tx);box-shadow:none}.sb-tabs button.on{background:var(--br);color:#fffaf0}
.sb-row{display:flex;align-items:center;gap:9px;padding:7px 8px;border-bottom:1px dashed #d9bf95}.sb-row.me{background:#fff0c9;border-radius:10px;border-bottom-color:transparent}
.sb-rank{width:26px;flex:none;text-align:center;font-weight:800;font-size:16px}.sb-rank.r1{color:#c08a12;font-size:20px}.sb-rank.r2{color:#7d8794;font-size:18px}.sb-rank.r3{color:#a8653a;font-size:18px}
.sb-face{position:relative;width:36px;height:36px;flex:none;border-radius:50%;overflow:hidden;background:#ecd9b4;border:1.5px solid #c79f6b}.sb-face img{position:absolute;max-width:none}.sb-ini{display:grid;place-items:center;font-weight:800;color:var(--br)}
.sb-main{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.35}.sb-main b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sb-main small{color:var(--muted);font-size:12px}.sb-right{flex:none;text-align:right;font-weight:700;font-size:13px;display:flex;flex-direction:column;align-items:flex-end}.sb-right small{color:var(--muted);font-weight:600;font-size:11.5px}
.sb-mv{font-style:normal;font-size:12px;color:var(--muted)}.sb-mv.up{color:var(--ok)}.sb-mv.dn{color:var(--danger)}.sb-mv.new{color:#fff;background:var(--danger);border-radius:6px;padding:0 5px;font-size:10.5px}
.sb-chip{font-size:10.5px;border-radius:6px;padding:1px 5px;margin-left:5px;color:#fff;background:var(--muted)}.sb-main .sb-chip{display:inline}.sb-chip.me{background:#c08a12}.sb-chip.rv{background:var(--danger)}.sb-chip.fr{background:var(--ok)}
.sb-note{font-size:11.5px;color:var(--muted);text-align:center;margin-top:8px}.sb-tag{display:block;color:var(--muted);font-size:11.5px;font-weight:600}
@media (max-width:420px){.nb-tabs button{font-size:11px;letter-spacing:-.5px;padding:8px 0}}`; document.head.appendChild(st); }
/* ---------- 競爭對手劇情 ----------
 * 蘇晚晴：創作歌手，話少、標準高，對作品誠實；何語彤：學院派演員，禮貌好勝；林茉莉：好友兼良性競爭
 * 每段只演一次，兩段之間至少隔 3 週；立繪與表情登記在 celebs_expr.js */
const RIVAL_GAP = 3;
const mineOf = (kind) => Object.values(S().rel).filter((r) => r.kind === kind && !r.old && r.wk > 0);
const topOf = (kind, w, key) => { const e = chart(kind, w).find((x) => x.key === key); return e ? e.rank : 99; };
const myTop = (kind, w) => { const e = chart(kind, w).find((x) => x.hero); return e ? e.rank : 99; };
const seen = (id) => S().seen.includes(id);
const kindBeat = (key, kinds, w) => kinds.find((k) => { const m = myTop(k, w), t = topOf(k, w, key); return t <= KIND[k].top && m < t; });
const kindLose = (key, kinds, w) => kinds.find((k) => { const m = myTop(k, w), t = topOf(k, w, key); return m <= KIND[k].top && t < m; });
const H = "{heroName}", N = "系統";
const RIVAL_EVENTS = [
  { id: "su_meet", bg: "training", when: (w) => mineOf("music").length > 0,
    lines: [[N, "錄音室外的走廊上，一個抱著譜夾的女生擋在門口，正低頭改和弦。"], ["蘇晚晴", "……抱歉，我只剩一小節。"], [N, "她寫完最後一個音才抬頭，看了看你手上的歌詞。"], ["蘇晚晴", "你就是{heroName}？我聽過你那首歌了。"], [H, "真的嗎？妳覺得怎麼樣？"], ["蘇晚晴", "副歌好聽，第二段主歌在偷懶。"], [N, "她說完就走，走了幾步又停下來。"], ["蘇晚晴", "我叫蘇晚晴。下次榜上見。"]],
    pick: [["那我下次把第二段寫到妳挑不出毛病。", { singing: 2 }, [["蘇晚晴", "……好。我會認真挑。"]]], ["謝謝妳認真聽完。", { eloquence: 2 }, [["蘇晚晴", "不用謝。不好聽的，我不會聽到第二段。"]]]] },
  { id: "he_meet", bg: "cinema", when: () => mineOf("movie").length + mineOf("drama").length > 0,
    lines: [[N, "試片會散場，一位粉色長髮的女演員朝你走來，一手拿著劇本，先伸出了另一隻手。"], ["何語彤", "你好，我是何語彤。剛才那場哭戲，是一次過的嗎？"], [H, "其實拍了四次。"], ["何語彤", "四次還留得住情緒，不容易。"], [N, "她笑得很得體，握手的力道卻比想像中重。"], ["何語彤", "先跟你說一聲，下一部戲的角色，我也投了試鏡。"]],
    pick: [["那就各憑本事。", { acting: 2 }, [["何語彤", "我喜歡這個回答。試鏡那天，別遲到。"]]], ["能跟前輩爭同一個角色，我很榮幸。", { etiquette: 2 }, [["何語彤", "嘴真甜。不過我不會因為這樣就讓你。"]]]] },
  { id: "mo_bet", bg: "street", when: (w) => myTop("music", w) <= 10 && topOf("music", w, "linMoLi") <= 10 && (state.metCharacters || []).includes("linMoLi"),
    lines: [["林茉莉", "{heroName}！妳看妳看，我們兩個同時在榜上耶！"], [N, "她把手機舉到你面前，螢幕亮度開到最大。"], ["林茉莉", "來打賭！這週名次比較後面的人，請吃草莓蛋糕！"]],
    pick: [["賭了，而且我要大塊的。", { stress: -6 }, [["林茉莉", "好！輸的人不可以賴皮喔！"], [N, "最後誰也沒算清楚名次，蛋糕倒是吃了兩塊。"]]], ["不管誰贏，都一起去吃吧。", { stress: -8 }, [["林茉莉", "嗚，妳這樣我會沒有鬥志啦……好，走！"]]]] },
  { id: "su_beat", bg: "stage", need: "su_meet", when: (w) => kindBeat("suWanQing", ["music"], w),
    lines: [[N, "音樂節目的後台，這週的名次剛貼出來。你的名字排在蘇晚晴前面。"], ["蘇晚晴", "我看到了。"], [H, "……妳還好嗎？"], ["蘇晚晴", "很好。我昨天把你的歌從頭聽到尾，第二段沒有偷懶。"], [N, "她把譜夾抱緊了一點。"], ["蘇晚晴", "所以我輸得不冤。不過，下一首我會贏回來。"]],
    pick: [["我等妳那一首。", { singing: 3 }, [["蘇晚晴", "別等。你也繼續寫。"]]], ["要不要一起吃宵夜？", { stress: -6 }, [["蘇晚晴", "……可以。但只聊音樂。"], [N, "那天你們聊到打烊，真的只聊了音樂。"]]]] },
  { id: "su_lose", bg: "stage", need: "su_meet", when: (w) => !seen("su_beat") && kindLose("suWanQing", ["music"], w),
    lines: [[N, "這週的音樂榜上，蘇晚晴的歌排在你前面。她在後台叫住了你。"], ["蘇晚晴", "你高音之前會先吸一口很大的氣。"], [H, "咦？"], ["蘇晚晴", "聽眾會先知道你要用力，驚喜就沒了。……我以前也這樣。"]],
    pick: [["可以教我怎麼改嗎？", { singing: 3 }, [["蘇晚晴", "十分鐘。我只教一次。"], [N, "結果她教了一個小時。"]]], ["謝謝，我自己練練看。", { singing: 2, wisdom: 1 }, [["蘇晚晴", "嗯。練好了，唱給我聽。"]]]] },
  { id: "he_audition", bg: "cinema", need: "he_meet", when: (w) => w >= 20,
    lines: [[N, "一部新片的試鏡會場，椅子上只剩兩個人：你，和何語彤。"], ["何語彤", "果然是你。導演說只留一個名額做特別演出。"], [N, "場務探出頭：「兩位請準備，演同一段分手戲。」"]],
    pick: [["用自己的方式，把這場戲演到底。", null, "duel"], ["先看她怎麼演，再找不同的切入點。", { wisdom: 3 }, [[N, "何語彤演得很滿，你選了安靜。最後角色給了她，導演卻在你的資料上畫了星號。"], ["何語彤", "你剛才那個停頓，我學起來了。"]]]],
    duel: { stat: "acting", need: [60, 150, 280], buzz: 6,
      win: [[N, "你把台詞說得很輕，全場卻靜了下來。導演放下筆，只說了一句：「就是她。」"], ["何語彤", "……我輸了。你剛才，是真的在難過。"], [N, "試鏡片段傳了出去，下一部作品還沒推出就有了話題。"]],
      lose: [[N, "你全力演完，導演點點頭，最後還是選了何語彤。"], ["何語彤", "差一點點。再磨一陣子，下次會更難分。"], [H, "下次，我不會輸。"]], loseFx: { acting: 3 } } },
  { id: "he_beat", bg: "cinema", need: "he_meet", when: (w) => kindBeat("heYuTong", ["movie", "drama"], w),
    lines: [[N, "慶功宴的角落，何語彤端著杯子走過來，笑容難得有點僵。"], ["何語彤", "恭喜。這週的成績，你在我前面。"], [H, "謝謝。妳的那部我也看了，結尾我哭了。"], ["何語彤", "……你這樣我很難討厭你。"]],
    pick: [["那就別討厭，一起拍一部吧。", { acting: 3 }, [["何語彤", "你先把劇本挑好。我的標準很高。"]]], ["討厭也沒關係，戲好看就好。", { eloquence: 3 }, [["何語彤", "哈，這句話我會記著。"]]]] },
  { id: "su_stage", bg: "stage", need: "su_meet", when: (w) => w >= 60 && myTop("music", w) <= 10,
    lines: [[N, "音樂節目臨時調整流程，主持人宣布：接下來由{heroName}和蘇晚晴同台，各唱一段不插電版本。"], ["蘇晚晴", "沒有和聲、沒有伴奏帶。怕嗎？"], [N, "台下的燈暗了，只剩一把吉他和兩支麥克風。"]],
    pick: [["不怕。我先唱。", null, "duel"], ["我們把兩首歌接在一起唱吧。", { singing: 3, charm: 2 }, [["蘇晚晴", "……現在？"], [N, "她想了兩秒，把吉他降了半個調。那段合唱後來被轉了好幾萬次。"], ["蘇晚晴", "下次，提早跟我說。我可以寫更好的橋段。"]]]],
    duel: { stat: "singing", need: [70, 160, 300], buzz: 6,
      win: [[N, "你唱完最後一句，台下安靜了一拍，才爆出掌聲。"], ["蘇晚晴", "我剛才忘記自己接著要唱。"], [H, "這是稱讚嗎？"], ["蘇晚晴", "是。只講一次。"], [N, "這段現場被瘋傳，歌迷都在問下一首新歌什麼時候出。"]],
      lose: [[N, "你唱得很穩，但蘇晚晴一開口，整個攝影棚都跟著她的呼吸。"], ["蘇晚晴", "你沒有輸給我，你是輸給今天太緊張。"], [H, "……那我下次不緊張。"]], loseFx: { singing: 3 } } },
  { id: "su_respect", bg: "training", need: "su_beat", when: (w) => w >= 105,
    lines: [[N, "深夜的錄音室，蘇晚晴敲了敲你的門，手上是一張沒有歌名的譜。"], ["蘇晚晴", "我寫的，但我唱不好。"], [H, "怎麼可能？"], ["蘇晚晴", "它需要一個相信明天會更好的人。我不是，你是。"], [N, "她把譜放在譜架上，像放下一件很重的東西。"], ["蘇晚晴", "三年前我覺得你只是運氣好。我收回。"]],
    pick: [["我會把它唱好。", { singing: 4 }, [["蘇晚晴", "我知道。所以才給你。"]]], ["那妳來幫我唱和聲。", { singing: 3, stress: -6 }, [["蘇晚晴", "……你很會得寸進尺。"], [N, "她嘴上這麼說，還是戴上了耳機。"]]]], buzz: 5 },
  { id: "he_respect", bg: "cinema", need: "he_beat", when: (w) => w >= 110,
    lines: [[N, "頒獎季前的茶會，何語彤把你拉到窗邊，語氣比平常輕。"], ["何語彤", "有記者問我，最怕跟誰競爭。我說了你的名字。"], [H, "妳怕我？"], ["何語彤", "怕啊。不過有你在，我這三年沒有一天敢隨便演。"], [N, "她舉起茶杯，輕輕碰了一下你的。"], ["何語彤", "所以，謝謝你沒有放棄。"]],
    pick: [["我也是因為妳，才一直往前。", { acting: 4 }, [["何語彤", "那就說好了，誰都不准先停下來。"]]], ["下一部，我們演姊妹吧。", { acting: 3, stress: -6 }, [["何語彤", "可以，但我要演比較聰明的那個。"]]]], buzz: 5 }
];
const rivalLines = (l) => l.map(([speaker, text]) => ({ speaker, text }));
function rivalReady(w) {
  const s = S(); if (state.ended || state.week > state.maxWeeks || state.stats.stress >= 90 || (s.rivalWeek && w - s.rivalWeek < RIVAL_GAP)) return null;
  return RIVAL_EVENTS.find((e) => !seen(e.id) && (!e.need || seen(e.need)) && e.when(w));
}
function playRival(e, done) {
  const s = S(), w = state.week - 1; s.seen.push(e.id); s.rivalWeek = w; if (e.buzz) s.buzz = Math.max(s.buzz, e.buzz);
  enterScene(e.bg, null, "scene", null);
  const gain = (fx, after) => { applyEffects(fx, {}); if (typeof enforceStatCaps === "function") enforceStatCaps(state); after.push({ speaker: N, text: `（${formatEffectsText(fx, 0, {})}）` }); };
  showDialogue(rivalLines(e.lines), e.pick.map(([text, fx, reply]) => {
    const c = { text, effects: {}, affection: {}, after: [] };
    c.onPick = () => {
      if (reply === "duel") { const d = e.duel, win = (state.stats[d.stat] || 0) >= d.need[yearOf(w) - 1]; c.after = rivalLines(win ? d.win : d.lose); if (win) { s.buzz = Math.max(s.buzz, d.buzz); s.duelWins = (s.duelWins || 0) + 1; } else gain(d.loseFx, c.after); }
      else { c.after = rivalLines(reply); gain(fx, c.after); }
      return "";
    };
    return c;
  }), () => { if (locState.open) locLeave(); renderTopBar(); done(); }, { hideFx: true });
}

/* ---------- 接進每週流程：殺青／約會／巧遇都演完後，才公布榜單與對手劇情 ---------- */
const _afterWeekSb = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  const news = tick(), w = state.week - 1;
  return _afterWeekSb.call(this, cgs, encs, dates, () => {
    renderTopBar();
    const story = () => { const e = rivalReady(w); if (e) playRival(e, done); else done(); };
    if (!news.lines.length) { story(); return; }
    if (window.playSfx) window.playSfx(news.no1 ? "win" : "news");
    const L = []; for (let i = 0; i < news.lines.length; i += 3) L.push({ speaker: "📊 星光排行榜", text: news.lines.slice(i, i + 3).join("\n") });
    showDialogue(L, null, story, { hideFx: true });
  });
};
window.Showbiz = { S, tick, chart, ranked, popChart, npcEntries, KIND, ACTS, RIVAL_EVENTS, playRival, rivalReady, amount, resultOf, heroPop };
/* ---------- 音效：全部由瀏覽器即時合成，不需要音檔、沒有版權問題 ----------
 * 第一次點擊畫面後才會出聲（瀏覽器規定）；開關記在這台裝置，不寫進遊戲存檔 */
const SFX_KEY = "starlight_custard_sfx";
let sfxOn = true, ac = null, out = null, lastSfx = {};
try { sfxOn = localStorage.getItem(SFX_KEY) !== "off"; } catch (e) {}
const SFX_VOL = 1.5, limiter = (c) => { const d = c.createDynamicsCompressor(); d.threshold.value = -8; d.ratio.value = 12; d.attack.value = 0.002; d.release.value = 0.12; return d; };
function audio() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); out = ac.createGain(); out.gain.value = SFX_VOL; const c = limiter(ac); out.connect(c); c.connect(ac.destination); }
  if (ac.state !== "running" && ac.resume) ac.resume().catch(() => {});
  return ac;
}
const tone = (f, at, len, vol = 0.3, type = "sine", to) => {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
};
const bell = (f, at, len = 0.7, vol = 0.22) => { tone(f, at, len, vol); tone(f * 2, at, len * 0.6, vol * 0.35); tone(f * 3, at, len * 0.35, vol * 0.12); };
const noise = (at, len, vol, freq, type = "bandpass") => { const t = ac.currentTime + at, n = Math.max(1, Math.floor(ac.sampleRate * len)), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(out); s.start(t); };
const SFX = {
  tap: () => { tone(740, 0, 0.09, 0.75, "triangle", 560); tone(1480, 0, 0.05, 0.3); },
  next: () => { tone(988, 0, 0.09, 0.55, "sine", 880); tone(1976, 0, 0.05, 0.15); },
  pick: () => { bell(659, 0, 0.25, 0.14); bell(988, 0.07, 0.35, 0.14); },
  close: () => { tone(620, 0, 0.12, 0.7, "triangle", 400); tone(1240, 0, 0.05, 0.2); },
  page: () => { noise(0, 0.18, 0.4, 2600); noise(0.05, 0.14, 0.25, 4200); },
  day: () => bell(784, 0, 0.16, 0.3),
  coin: () => { bell(1319, 0, 0.18, 0.14); bell(1760, 0.07, 0.4, 0.14); },
  gift: () => [784, 988, 1175, 1568].forEach((f, i) => bell(f, i * 0.07, 0.5, 0.14)),
  ring: () => [0, 0.9].forEach((s) => [0, 0.12, 0.24, 0.36].forEach((d, i) => bell(i % 2 ? 1175 : 988, s + d, 0.22, 0.14))),
  msg: () => { bell(1047, 0, 0.25, 0.16); bell(1397, 0.11, 0.4, 0.16); },
  heart: () => { [523, 659, 784, 988].forEach((f, i) => bell(f, i * 0.13, 1.1, 0.13)); },
  news: () => [587, 740, 880].forEach((f, i) => bell(f, i * 0.09, 0.45, 0.15)),
  wrap: () => { [523, 659, 784, 1047].forEach((f, i) => bell(f, i * 0.1, 0.6, 0.17)); [523, 659, 784].forEach((f) => tone(f, 0.45, 0.9, 0.07, "triangle")); noise(0.45, 0.5, 0.05, 6000, "highpass"); },
  win: () => { [523, 523, 523, 698, 880, 1047].forEach((f, i) => bell(f, [0, 0.12, 0.24, 0.36, 0.52, 0.68][i], i > 3 ? 1 : 0.35, 0.18)); [698, 880, 1047].forEach((f) => tone(f, 0.7, 1.3, 0.07, "triangle")); for (let i = 0; i < 7; i++) noise(0.7 + i * 0.09, 0.22, 0.05, 3000 + i * 400); }
};
window.playSfx = function (name) {
  if (!sfxOn || !SFX[name] || document.hidden) return; const now = Date.now(); if (now - (lastSfx[name] || 0) < 60) return; lastSfx[name] = now; lastSfx.any = now;
  try { if (audio()) SFX[name](); } catch (e) {}
};
const sfxLabel = () => { const b = byId("sfx-btn"); if (b) b.textContent = sfxOn ? "🔊 音效：開" : "🔇 音效：關"; };
window.toggleSfx = function () { sfxOn = !sfxOn; try { localStorage.setItem(SFX_KEY, sfxOn ? "on" : "off"); } catch (e) {} sfxLabel(); if (sfxOn) window.playSfx("msg"); };
sfxLabel();
// 按鈕：依用途給不同聲音（特殊音效剛響過就不再疊按鍵聲）
document.addEventListener("click", (ev) => {
  const b = ev.target.closest && ev.target.closest("button"); if (!b || b.disabled || b.id === "sfx-btn") return;
  const t = b.textContent || "", before = lastSfx.any || 0;
  const name = b.closest(".nb-tabs,.sb-tabs") || /行程表|排行榜|線索筆記/.test(t) ? "page" : b.closest(".dlg-choices") || /-choices$/.test((b.parentElement || {}).id || "") ? "pick" : /繼續|完成/.test(t) ? "next" : /關閉|返回|取消|道別|先不要/.test(t) ? "close" : "tap";
  setTimeout(() => { if ((lastSfx.any || 0) === before) window.playSfx(name); }, 0);
}, true);
// iPhone／iPad 只允許在手指點擊的當下解鎖聲音，切到別的 App 再回來也要重新解鎖
["pointerdown", "touchend", "click", "keydown"].forEach((t) => document.addEventListener(t, () => { if (sfxOn && (!ac || ac.state !== "running")) try { audio(); } catch (e) {} }, { capture: true, passive: true }));
window.SfxTest = { names: Object.keys(SFX), state: () => ac && ac.state, render: (k, c) => { const o = ac, u = out; ac = c; out = c.createGain(); out.gain.value = SFX_VOL; const d = limiter(c); out.connect(d); d.connect(c.destination); SFX[k](); ac = o; out = u; } };
const after = (fn, f) => { const o = window[fn]; if (typeof o !== "function") return; window[fn] = function () { const pre = f.before ? f.before() : null, r = o.apply(this, arguments); try { f.done(pre, r, arguments); } catch (e) {} return r; }; };
const spent = { before: () => state.money, done: (m) => { if (state.money < m) window.playSfx("coin"); } };
["buyOutfit", "buyGift", "buyOutfitShop", "locSubAction"].forEach((f) => after(f, spent));
after("sendGift", { before: () => (state.giftHistory || []).length, done: (n) => { if ((state.giftHistory || []).length > n) window.playSfx("gift"); } });
after("executeDay", { done: () => { if (!runnerState.skipping) window.playSfx("day"); } });
after("acceptProject", { before: () => state.activeProjects.length, done: (n) => { if (state.activeProjects.length > n) window.playSfx("news"); } });
after("showWrapCgQueue", { done: (p, r, a) => { if (a[0] && a[0].length) window.playSfx("wrap"); } });
after("renderDialogueStep", { done: () => {
  const q = activeDialogueQueue, l = q && q.lines && q.lines[q.index]; if (!l || !q.lines || l.__sfx) return; l.__sfx = 1;
  if (/我喜歡妳|我喜歡你|跟我交往|正式交往吧/.test(l.text || "") && SPEAKER_CHAR[l.speaker]) window.playSfx("heart");
  else if (/成就解鎖/.test(l.speaker || "")) window.playSfx("news");
} });
{ const ob = (id, f) => { const e = byId(id); if (e) new MutationObserver(f).observe(e, { attributes: true, childList: true, subtree: true, attributeFilter: ["hidden"] }); };
  let paper = false; ob("award-modal", () => { const on = !byId("award-modal").hidden; if (on && !paper) window.playSfx(/🏆.*獲|得獎|封后|奪冠/.test(byId("award-box").textContent) && byId("award-box").querySelector(".sp-card.hero.winner") ? "win" : "page"); paper = on; });
  let unread = 0; const msg = () => { const i = document.querySelector("#celeb-msg-btn i"), n = i && !i.hidden ? parseInt(i.textContent, 10) || 0 : 0; if (n > unread) window.playSfx("msg"); unread = n; }; ob("celeb-msg-btn", msg); }
/* ---------- 月曆：主畫面獨立入口，自動記下生日、約會、頒獎典禮、通告與作品發行 ----------
 * 一年 52 週＝364 天、每年 1/1 都是週一；12/31 不在行程表內，只顯示日期
 * 過去的約會與通告在遊戲裡跑完就會移除，所以每天執行時另外記一筆在 state.diary */
{
  const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MS = MD.map((_, i) => MD.slice(0, i).reduce((a, b) => a + b, 0));
  // 角色生日（要改日期改這裡就好）：[月, 日]
  const BIRTHDAYS = { shenYao: [11, 9], guTingYu: [1, 8], linMoLi: [5, 20], aBao: [8, 6], luChengQian: [10, 2], jiangYiChen: [7, 15], yeZhiXia: [6, 21] };
  const HOLIDAYS = { "1/1": "元旦", "2/14": "情人節", "3/14": "白色情人節", "4/1": "愚人節", "8/8": "父親節", "10/31": "萬聖節", "12/24": "平安夜", "12/25": "聖誕節", "12/31": "跨年夜" };
  const FEST_ICON = { "2/14": "🍫", "12/25": "🎄", "12/31": "🎆" };   // 有節日事件的日子
  const ORDER = ["bday", "date", "cer", "work"];
  const WD = ["日", "一", "二", "三", "四", "五", "六"];
  const abs = (y, m, d) => (y - 1) * 364 + MS[m - 1] + d - 1;                       // 第 1 年 1/1 = 0
  const inPlan = (m, d) => MS[m - 1] + d - 1 < 364;
  const fromAbs = (a) => { const y = Math.floor(a / 364) + 1, doy = a % 364; let m = 12; while (MS[m - 1] > doy) m--; return { y, m, d: doy - MS[m - 1] + 1, w: Math.floor(a / 7) + 1, i: a % 7 }; };
  const todayAbs = () => (Math.min(state.week, state.maxWeeks) - 1) * 7;
  const years = () => Math.ceil(state.maxWeeks / 52);
  const cname = (k) => (CHARACTERS_META[k] || {}).name || "";
  const metAll = () => Object.keys(BIRTHDAYS).filter((k) => (state.metCharacters || []).includes(k) || ((state.celebs || {}).met || []).includes(k));
  const jobName = (id) => { const p = getProject(id); return p ? `《${p.name.replace(/^【.*?】/, "").replace(/[《》]/g, "")}》` : ""; };

  // 每天執行時記下當天的約會與通告
  const _exec = window.executeDay;
  window.executeDay = function (idx) {
    const a = (state.week - 1) * 7 + idx, t = String(state.weekPlan[idx]), sd = (state.scheduledDates || []).filter((p) => !p.completed && p.targetWeek === state.week && p.targetDayIndex === idx).map((p) => ({ ...p }));
    const n0 = state.completedProjects.length, r = _exec.apply(this, arguments);
    try {
      const L = (state.diary = Array.isArray(state.diary) ? state.diary : []), add = (e) => { if (!L.some((x) => x.a === a && x.k === e.k && x.id === e.id)) L.push({ a, ...e }); };
      sd.forEach((p) => { const now = (state.scheduledDates || []).find((x) => x.id === p.id); if (t === "date:" + p.id || (now && now.completed)) add({ k: "date", id: p.characterId, v: p.venueName }); });
      if (t.startsWith("proj:")) add({ k: "work", id: t.slice(5), wrap: state.completedProjects.slice(n0).some((c) => c.id === t.slice(5)) ? 1 : 0 });
    } catch (e) {}
    return r;
  };

  function eventMap() {
    const map = {}, seen = new Set(), t0 = todayAbs();
    const put = (a, k, title, note, key) => { const id = key || a + k + title; if (a < 0 || seen.has(id)) return; seen.add(id); (map[a] = map[a] || []).push({ a, k, title, note: note || "" }); };
    for (let y = 1; y <= years(); y++) {
      if (inPlan(state.birthMonth, state.birthDay)) put(abs(y, state.birthMonth, state.birthDay), "bday", `${state.heroName}的生日`, state.zodiacName);
      metAll().forEach((k) => { const [m, d] = BIRTHDAYS[k]; put(abs(y, m, d), "bday", `${cname(k)}的生日`, calcZodiac(m, d).name); });
    }
    (window.ceremonyInstances ? window.ceremonyInstances(state) : []).forEach((c) => {
      const rec = (state.awardHistory || []).find((r) => r && r.instanceId === c.instanceId), won = rec && (rec.results || []).some((r) => r.won);
      put((c.week - 1) * 7 + c.day, "cer", c.ceremony, won ? `拿下${c.name}` : c.name);
    });
    (state.diary || []).forEach((e) => { if (e.k === "date") put(e.a, "date", `和${cname(e.id)}約會`, e.v, e.a + "date" + e.id); else put(e.a, "work", jobName(e.id), e.wrap ? "殺青" : "通告", e.a + "work" + e.id); });
    (state.scheduledDates || []).filter((p) => !p.completed && !p.__cer).forEach((p) => put((p.targetWeek - 1) * 7 + p.targetDayIndex, "date", `和${cname(p.characterId)}約會`, p.venueName, (p.targetWeek - 1) * 7 + p.targetDayIndex + "date" + p.characterId));
    (state.bdayPlans || []).forEach((p) => put(p.a, "date", p.t === "self" ? `陪${cname(p.k)}過生日` : `和${cname(p.k)}慶生`, "生日之約"));
    (state.festPlans || []).forEach((p) => { const D = Festivals.DAY[p.t]; put(p.a, "date", p.t === "nye" ? `和${cname(p.k)}跨年（12/31）` : `和${cname(p.k)}過${D.name}`, "節日之約"); });
    if (window.TripStory) TripStory.plans().forEach((p) => put(p.a, "date", p.title, p.note));
    if (window.StageStory) StageStory.plans().forEach((p) => put(p.a, "date", p.title, p.note));
    const plans = { ...(state.futurePlans || {}), [state.week]: state._curPlan || state.weekPlan };
    if (state._curPlan && state.viewWeek > state.week) plans[state.viewWeek] = state.weekPlan;
    Object.entries(plans).forEach(([w, pl]) => { if (+w >= state.week) (pl || []).forEach((t, i) => { const a = (w - 1) * 7 + i; if (a >= t0 && String(t).startsWith("proj:") && jobName(t.slice(5))) put(a, "work", jobName(t.slice(5)), "通告", a + "work" + t.slice(5)); }); });
    Object.values((state.showbiz || {}).rel || {}).forEach((r) => put((r.start - 1) * 7 + 4, "work", `《${r.title}》`, { music: "發行", movie: "上映", drama: "首播" }[r.kind]));
    Object.values(map).forEach((l) => l.sort((x, y) => ORDER.indexOf(x.k) - ORDER.indexOf(y.k)));
    return map;
  }

  let vy = 1, vm = 1, sel = null, picked = false;
  const ICON = { bday: "🎂", date: "💗", cer: "🏆", work: "🎬" }, MOOD = ["⛄", "💝", "🌸", "🌷", "🍓", "☔", "🌊", "🍉", "🌙", "🎃", "🍂", "🎄"];
  const big = (e) => e.k !== "work" || e.note !== "通告";   // 平常的通告看行程表就好，月曆只放重要的
  const li = (e, date) => { const p = fromAbs(e.a); return `<li onclick="calPick(${e.a})"><i>${ICON[e.k]}</i><b>${esc(e.title)}</b><small>${date ? (e.title.includes("12/31") ? "12/31" : `${p.m}/${p.d}`) : esc(e.note)}</small></li>`; };
  function draw() {
    const map = eventMap(), t0 = todayAbs(), first = (MS[vm - 1] % 7 + 1) % 7, of = (a) => (map[a] || []).filter(big); let cells = "<span></span>".repeat(first);
    for (let d = 1; d <= MD[vm - 1]; d++) {
      const ok = inPlan(vm, d), a = ok ? abs(vy, vm, d) : -1, ev = of(a), own = !ok && state.birthMonth === vm && state.birthDay === d, ic = own ? "🎂" : ev.length ? ICON[ev[0].k] : ""; const fest = ic ? "" : FEST_ICON[`${vm}/${d}`] || "";
      cells += `<button class="${[ic ? "has" : "", a === t0 ? "today" : "", ok && picked && a === sel ? "sel" : ""].join(" ").trim()}" ${ok ? `onclick="calPick(${a})"` : "disabled"} aria-label="${vm}月${d}日"><b>${d}</b><i>${ic || fest}</i></button>`;
    }
    const s = fromAbs(sel), ev = picked ? of(sel) : [], hol = HOLIDAYS[`${s.m}/${s.d}`];
    const next = Object.keys(map).map(Number).filter((a) => a >= t0).sort((x, y) => x - y).flatMap(of).slice(0, 3);
    const box = picked ? `<h3>${s.m}/${s.d}（${WD[(s.i + 1) % 7]}）${hol ? esc(hol) : ""}</h3>${ev.length ? `<ul>${ev.map((e) => li(e)).join("")}</ul>` : `<p>這天沒有特別的安排 ☁️</p>`}` : `<h3>接下來</h3>${next.length ? `<ul>${next.map((e) => li(e, true)).join("")}</ul>` : `<p>還沒有重要行程 ☁️</p>`}`;
    byId("cal-body").innerHTML = `<button class="x" onclick="closeCalendar()" aria-label="關閉">✕</button>
      <header><button onclick="calMove(-1)" ${vy === 1 && vm === 1 ? "disabled" : ""} aria-label="上個月">‹</button><h2 onclick="calToday()">${MOOD[vm - 1]} ${vm}月<small>第 ${vy} 年</small></h2><button onclick="calMove(1)" ${vy === years() && vm === 12 ? "disabled" : ""} aria-label="下個月">›</button></header>
      <div class="wd">${WD.map((x) => `<span>${x}</span>`).join("")}</div><div class="grid">${cells}</div><section>${box}</section>`;
  }
  const show = (a, pick) => { picked = !!pick && !(picked && sel === a); sel = a; const p = fromAbs(a); vy = p.y; vm = p.m; draw(); };
  Object.assign(window, {
    openCalendar() { if (runnerState.running || activeDialogueQueue) return; show(todayAbs()); byId("cal-modal").hidden = false; byId("cal-body").scrollTop = 0; },
    closeCalendar() { byId("cal-modal").hidden = true; }, calPick: (a) => show(a, true), calToday() { show(todayAbs()); },
    calMove(n) { const i = (vy - 1) * 12 + vm - 1 + n; if (i < 0 || i >= years() * 12) return; vy = Math.floor(i / 12) + 1; vm = i % 12 + 1; picked = false; draw(); },
    CalendarV1: { eventMap, abs, fromAbs, BIRTHDAYS }
  });

  const modal = document.createElement("div"); modal.id = "cal-modal"; modal.className = "modal-backdrop"; modal.hidden = true; modal.innerHTML = `<div id="cal-body" role="dialog" aria-label="月曆"></div>`;
  modal.addEventListener("click", (e) => { if (e.target === modal) closeCalendar(); }); document.body.appendChild(modal);
  // 圖示會跟著顯示本週日期；本週有生日、約會或典禮時亮紅點
  const icon = () => { const b = byId("cal-btn"); if (!b) return; const p = fromAbs(todayAbs()), m = eventMap(), t = todayAbs(); let hot = false; for (let i = 0; i < 7; i++) if ((m[t + i] || []).some((e) => e.k !== "work")) hot = true; b.innerHTML = `<span><b>${p.m}月</b>${p.d}</span>${hot ? "<i></i>" : ""}`; };
  const _top = window.renderTopBar; window.renderTopBar = function () { const r = _top.apply(this, arguments); try { icon(); } catch (e) {} return r; };
  const st = document.createElement("style"); st.textContent = `
#cal-btn{position:relative;display:grid;place-items:center}#cal-btn span{display:block;width:25px;border-radius:6px;overflow:hidden;background:#fff;border:1px solid #f3c6c9;font-size:13px;font-weight:800;line-height:14px;color:#6b4a3a;text-align:center}#cal-btn b{display:block;background:#ee8f98;color:#fff;font-size:8px;line-height:10px;font-weight:800}#cal-btn>i{position:absolute;top:0;right:0;width:10px;height:10px;border-radius:50%;background:#eb4d47;border:2px solid #fff}
#cal-modal{z-index:45;padding:14px}#cal-body{position:relative;background:#fffaf3;border:3px solid #f3c6c9;border-radius:28px;width:100%;max-width:400px;max-height:90dvh;overflow-y:auto;padding:18px 14px 16px;color:#6b4a3a;box-shadow:0 12px 30px rgba(90,50,40,.35)}
#cal-body button{background:none;border:0;box-shadow:none;color:inherit;padding:0;margin:0;transform:none;min-height:0;min-width:0}
#cal-body .x{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:50%;background:#fde8e8;font-size:14px}
#cal-body header{display:flex;justify-content:center;align-items:center;gap:10px;margin-bottom:12px}#cal-body header button{width:34px;height:34px;border-radius:50%;background:#fde8e8;font-size:20px;line-height:1;color:#d9767f}#cal-body header button:disabled{opacity:.35}#cal-body h2{margin:0;font-size:23px;line-height:1.15;font-weight:800;text-align:center;min-width:112px;color:inherit}#cal-body h2 small{display:block;font-size:12px;font-weight:600;color:#a5826f}
#cal-body .wd,#cal-body .grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}#cal-body .wd{text-align:center;font-size:12px;font-weight:700;color:#a5826f;margin-bottom:4px}
#cal-body .grid button{height:46px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center}#cal-body .grid b{font-size:15px;line-height:18px;font-weight:700}#cal-body .grid i{font-style:normal;font-size:14px;line-height:17px;height:17px}#cal-body .grid i:empty{display:none}#cal-body .has{background:#fdeedd}#cal-body .today{background:#ee8f98;color:#fff}#cal-body .sel{box-shadow:0 0 0 2.5px #ee8f98}
#cal-body section{margin-top:14px;background:#fff;border-radius:18px;padding:10px 14px}#cal-body h3{margin:0 0 4px;font-size:14px;font-weight:800;color:#d0656f}#cal-body p{margin:4px 0;font-size:14px}#cal-body ul{list-style:none;margin:0;padding:0}#cal-body li{display:flex;align-items:center;gap:8px;padding:6px 0;cursor:pointer}#cal-body li i{font-style:normal;font-size:17px}#cal-body li b{flex:1;min-width:0;font-size:14.5px;font-weight:700}#cal-body li small{font-size:12.5px;color:#94705d;white-space:nowrap}`;
  document.head.appendChild(st); try { icon(); } catch (e) {}
}
/* ---------- 生日、節日的圖 ----------
 * 只在台詞對得上畫面的句子出現：at＝正文從哪一句開始（開頭文字）；p＝兩個選項的回應，true 整段留著、文字＝唸到那一句就收起、false 不放
 * to＝正文唸到哪一句收起；src 有兩張時隨機一張；next＝同一段的第二張圖和它開始的句子；pSrc＝某個選項的回應換用另一張圖。補圖時照格式加一行即可。這些圖不受約會圖的頻率限制，每次演都有 */
const DAY_CG = {
  hero_shenYao_flirt: { src: "cg_day_sy_herobday_flirt", at: "白色的奶油蛋糕上", p: ["他說完自己", false] },
  hero_shenYao_friend: { src: "cg_day_sy_herobday", at: "控制台上擺著", p: ["他把沾著", false] },
  hero_shenYao_love: { src: "cg_day_sy_herobday_love", at: "你把手輕輕", p: ["他把臉", true] },
  self_shenYao_first: { src: "cg_day_sy_bday", at: "他嘴上這麼說", p: [true, "他按下錄音鍵"] },
  val_shenYao: { src: "cg_day_sy_val", at: "妳打開盒子", p: [true, "沈曜接過禮物"] },
  self_shenYao_close: { src: "cg_day_sy_bday_close", at: "聽。", p: [true, true] },
  self_shenYao_love: { src: "cg_day_sy_bday_love", at: "他在你旁邊坐下", p: ["他握住你按錯音", true] },
  xmas_shenYao: { src: "cg_day_sy_xmas_pick", at: "他一手抱著小樹", next: ["cg_day_sy_xmas", "沈曜抱著那棵小樹"], p: [false, false] },
  nye_shenYao: { src: "cg_day_sy_nye", at: "妳靠在他的肩上", next: ["cg_day_sy_nye_kiss", "他說完，低下頭"], p: [true, true] },
  val_shenYao_g: { src: "cg_day_sy_val_aquarium", at: "妳把手放上欄杆", p: [true, "走出水族館的時候"] },
  xmas_shenYao_g: { src: "cg_day_sy_xmas_flirt", at: "妳放好熱可可", to: "他打開檔案", p: [false, "他拿起熱可可"] },
  nye_shenYao_g: { src: "cg_day_sy_nye_flirt", at: "他沒有看煙火", p: ["沈曜轉頭看向河面", true] },
  xmas_guTingYu_g: { src: "cg_day_gt_xmas_flirt", at: "妳打開盒子", p: ["顧廷宇低頭，把散開的緞帶", "妳想了想，把紙袋"] },
  val_guTingYu_g: { src: "cg_day_gt_val_flirt", at: "這個，給妳", to: "妳低頭聞了聞", p: [true, false] },
  nye_guTingYu_g: { src: "cg_day_gt_nye_flirt", at: "……你到底有沒有在看煙火", p: ["他低頭喝了一口茶", true] },
  xmas_jiangYiChen_g: { src: "cg_day_at_xmas_flirt", at: "他倒著滑", p: [true, "他慢慢鬆開一隻手"] },
  val_jiangYiChen_g: { src: "cg_day_at_val_flirt", at: "妳拿起一顆愛心", to: "妳忍著笑", p: [false, false] },
  nye_jiangYiChen_g: { src: "cg_day_at_nye_flirt", at: "他接過水", p: ["十二點整", "他跑了幾步"] },
  xmas_luChengQian_g: { src: "cg_day_hr_xmas_flirt", at: "白色的雪慢慢飄下", p: ["造雪機停了", false] },
  val_luChengQian_g: { src: "cg_day_hr_val_flirt", at: "他拿出兩張紙本電影票", p: ["電影演到一半", "他把電影票收進"] },
  nye_luChengQian_g: { src: "cg_day_hr_nye_flirt", at: "他用手擋住風", to: "仙女棒一枝一枝燒完", p: [false, false] },
  hero_luChengQian_flirt: { src: "cg_day_hr_herobday_flirt", at: "他把白毛巾掛上手臂", p: ["他安靜了幾秒", false] },
  hero_luChengQian_friend: { src: "cg_day_hr_herobday", at: "畫面一換", p: [true, true] },
  hero_luChengQian_love: { src: "cg_day_hr_herobday_love", at: "晚上的公園長椅上", p: [true, true] },
  self_luChengQian_first: { src: "cg_day_hr_bday", at: "他往旁邊挪了挪", p: [true, true] },
  self_luChengQian_close: { src: "cg_day_hr_bday_close", at: "我的第一部戲", p: [true, true] },
  self_luChengQian_love: { src: "cg_day_hr_bday_love", at: "他放下外套", p: [true, false] },
  val_luChengQian: { src: "cg_day_hr_val", at: "他一手端著巧克力", p: [false, false] },
  xmas_luChengQian: { src: ["cg_day_hr_xmas", "cg_day_hr_xmas_kiss"], at: "他靠到妳身旁", more: { cg_day_hr_xmas_kiss: [["系統", "妳還在看照片，他已經低下頭，輕輕吻了妳。"], ["韓瑞俊", "……這張就不用拍了。", "shy"]] }, atBy: { cg_day_hr_xmas_kiss: "妳還在看照片" }, pBy: { cg_day_hr_xmas_kiss: [false, false] }, p: [false, true] },
  nye_luChengQian: { src: ["cg_day_hr_nye", "cg_day_hr_nye_kiss"], at: "韓瑞俊牽住妳的手", more: { cg_day_hr_nye_kiss: [["{heroName}", "嗯，說好了。"], ["系統", "他低下頭，在滿天的煙火裡吻了妳。"], ["韓瑞俊", "……這樣，就算約好了。", "shy"]] }, atBy: { cg_day_hr_nye_kiss: "他低下頭，在滿天" }, p: [true, true] },
  hero_jiangYiChen_flirt: { src: "cg_day_at_herobday_flirt", at: "你用兩隻手拿起", p: ["亞特把手心", "你忍不住笑了出來"] },
  hero_jiangYiChen_friend: { src: ["cg_day_at_herobday", "cg_day_at_herobday2"], at: "怎麼了？不好看嗎", p: [true, false] },
  hero_jiangYiChen_love: { src: "cg_day_at_herobday_love", at: "他把臉埋進", p: [true, false] },
  self_jiangYiChen_first: { src: "cg_day_at_bday", at: "他笑得太用力", p: [true, false] },
  val_jiangYiChen: { src: "cg_day_at_val", at: "他把那一大束玫瑰", p: [false, false] },
  self_jiangYiChen_close: { src: "cg_day_at_bday_close", at: "（選了選項才出現）", p: [true, true] },
  self_jiangYiChen_love: { src: ["cg_day_at_bday_love", "cg_day_at_bday_love2", "cg_day_at_bday_love3"], at: "你把手作的紙皇冠", atBy: { cg_day_at_bday_love2: "他笑著吸了吸鼻子", cg_day_at_bday_love3: "他笑著吸了吸鼻子" }, p: [true, true] },
  xmas_jiangYiChen: { src: "cg_day_at_xmas", at: "妳打開門", to: "他從袋子裡", p: [false, false] },
  nye_jiangYiChen: { src: "cg_day_at_nye", at: "煙火升起", p: [true, true] },
  hero_linMoLi_friend: { src: ["cg_day_lm_herobday", "cg_day_lm_herobday2"], at: "桌上排滿了", p: [true, true] },
  hero_linMoLi_again: { src: "cg_day_lm_herobday_again", at: "兩個人當場夾上" },
  hero_linMoLi_again2: { src: "cg_day_lm_herobday_again2", at: "我偷偷收集的" },
  self_linMoLi_first: { src: "cg_day_lm_bday", at: "她切下第一口", p: [false, false] },
  self_linMoLi_again: { src: "cg_day_lm_bday", at: "第一口給妳", p: [false, false] },
  self_linMoLi_close: { src: "cg_day_lm_bday_close", at: "今天的見面會", p: [true, "她笑了出來"], pSrc: { 1: "cg_day_lm_bday_close2" } },
  hero_yeZhiXia_friend: { src: "cg_day_yz_herobday", at: "葉知夏在一排衣架前", p: [false, false] },
  self_yeZhiXia_first: { src: "cg_day_yz_bday", at: "我猜妳會來", p: [true, false] },
  self_yeZhiXia_close: { src: "cg_day_yz_bday_close", at: "午後的公園裡", p: [true, false], pSrc: { 0: "cg_day_yz_bday_close2" } },
  hero_guTingYu_flirt: { src: "cg_day_gt_herobday_flirt", at: "服務生端來一個", p: [true, true] },
  hero_guTingYu_friend: { src: "cg_day_gt_herobday", at: "顧廷宇的辦公桌上", p: [true, true] },
  hero_boss_first: { src: "cg_day_gt_herobday", at: "下一個會議在", p: [true, false] },
  hero_guTingYu_love: { src: "cg_day_gt_herobday_love", at: "他把車停在", p: [false, true] },
  self_guTingYu_first: { src: "cg_day_gt_bday", at: "你從身後端出", p: [true, true] },
  self_guTingYu_close: { src: "cg_day_gt_bday_close", at: "下午的行程", p: [false, true] },
  self_guTingYu_love: { src: "cg_day_gt_bday_love", at: "他也沾了一點奶油", p: ["平常都是我", false] },
  val_guTingYu: { src: "cg_day_gt_val", at: "妳打開信封", p: [true, "他把空信封"] },
  xmas_guTingYu: { src: "cg_day_gt_xmas", at: "服務人員送上", p: [true, true] },
  nye_guTingYu: { src: "cg_day_gt_nye", at: "午夜鐘聲響起", p: [true, "他伸手牽住"] },
};
function dayCg(key, bg) {   // 回傳 [正文加圖, 回應加圖]
  const d = DAY_CG[key]; if (!d) return [(l) => l, (l) => l];
  const f = [].concat(d.src), one = f[Math.floor(Math.random() * f.length)], at = (d.atBy || {})[one] || d.at, src = `assets/${one}.jpg`, on = (l, s) => ({ ...l, endCg: s || src, endCgBg: bg }), src2 = d.next && `assets/${d.next[0]}.jpg`; new Image().src = src; if (src2) new Image().src = src2;
  const more = ((d.more || {})[one] || []).map(([speaker, text, face]) => ({ speaker, text, ...(face ? { face } : {}) })), P = (d.pBy || {})[one] || d.p;   // more：抽到這張圖才多出來的台詞
  return [(ls0) => { const ls = ls0.concat(more), i = ls.findIndex((l) => l.text.startsWith(at)); const z = d.to ? ls.findIndex((l) => l.text.startsWith(d.to)) : ls.length; const j = src2 ? ls.findIndex((l) => l.text.startsWith(d.next[1])) : -1; return i < 0 ? ls : ls.map((l, n) => (n >= i && n < z ? on(l, j >= 0 && n >= j && src2) : l)); },
    (ls, c) => { const k = P[c], e = k === true ? ls.length : k ? ls.findIndex((l) => l.text.startsWith(k)) : 0; const s = (d.pSrc || {})[c]; return ls.map((l, n) => (n < e ? on(l, s && `assets/${s}.jpg`) : l)); }];
}
window.DAY_CG = DAY_CG; window.dayCg = dayCg;
/* ---------- 生日邀約與女主角慶生：文字資料 ----------
 * ask：角色自己的生日約女主角（first／close／again）｜yes／no：答應、婉拒後的回覆
 * wish：女主角生日的祝福，依好感度三段｜inv：約女主角慶生（friend／flirt／love／again）
 * hero：慶生劇情 friend 朋友、flirt 曖昧中、love 交往中、again／again2 之後每年｜self2：角色自己生日的第三段
 * {day} 會換成「週五」等；H 女主角、N 旁白、T 角色 */
const BD2 = {
  shenYao: {
    ask: { first: "{day}收工後來錄音室一趟。……幫我聽個混音。", close: "{day}有空嗎？有一段東西，想讓妳聽。", love: "{day}我會早點回家。……妳也會在吧。", again: "{day}來錄音室。老樣子。" }, yes: "嗯。別遲到。", no: "……知道了。忙完早點睡。",
    wish: ["生日快樂。嗓子保養好。", "生日快樂。今天不准練唱，嗓子也要放假。", "生日快樂。……本來想當面說的。今天過得好一點。"],
    inv: { friend: "{day}來錄音室。妳生日，總不能還在練唱。", flirt: "{day}晚上來工作室。……有蛋糕。一個人吃不完。", love: "{day}空出來。……別問為什麼，妳自己知道。", again: "{day}，錄音室。妳生日，我記得。" },
    hero: {
      friend: { bg: "training", l: [["N", "控制台上擺著一個小蛋糕，旁邊是一個包好的盒子。拆開來，是全新的麥克風防噴罩。"], ["T", "妳那個舊的，聲音悶得我受不了。"], ["N", "包裝紙的邊角摺得很整齊，看得出來重包過好幾次。"]],
        p: [["你包的？摺得好漂亮。", [["T", "店員包的。"], ["N", "他把沾著膠帶的手指收到了身後。"], ["T", "……生日快樂。"]]], ["當場換上，唱一句給他聽", [["N", "他閉著眼聽完。"], ["T", "嗯。這才是妳的聲音。生日快樂。"]]]] },
      flirt: { t: "蛋糕上的字", bg: "f_studio", l: [["N", "沈曜的工作室裡，桌上放著一個綁著白色緞帶的蛋糕盒。"], ["H", "是蛋糕！我可以打開嗎？"], ["T", "等一下。"], ["N", "他先把盒蓋掀開一條縫，看了一眼，又立刻蓋上。"], ["T", "……拿錯了。", "frown"], ["H", "拿錯了？裡面不是蛋糕嗎？"], ["T", "是蛋糕。"], ["H", "那就沒有拿錯呀！"], ["N", "你趁他轉過身的時候，偷偷打開了盒子。"], ["N", "白色的奶油蛋糕上，插著一塊巧克力牌，寫著「給女朋友，生日快樂」。"], ["H", "……這個是？"], ["T", "店員自己寫的。", "shy"], ["H", "他怎麼會這樣寫？"], ["T", "他問我送給誰。"], ["H", "那你怎麼回答？"], ["T", "……我想太久了。", "shy"]],
        p: [["那你原本想回答什麼？", [["T", "同事。"], ["H", "這兩個字，需要想那麼久嗎？"], ["T", "所以沒說出口。"], ["N", "他說完自己先愣住，轉過身去翻抽屜裡的蠟燭。"], ["H", "沈曜，蠟燭在桌上。"], ["T", "……我知道。", "shy"], ["N", "蠟燭點亮了，暖暖的光映在他的鏡片上。"], ["T", "生日快樂。許願。"], ["T", "那塊牌子……不想要的話，我拿掉。"], ["H", "不用，留著吧。字寫得滿好看的。"], ["N", "他沒有說話，嘴角卻輕輕揚了起來。"]]], ["把巧克力牌拿起來，咬一口", [["N", "喀的一聲，「女朋友」三個字少了一半。"], ["T", "妳……"], ["H", "這樣就沒有人看到啦！幫你解圍。"], ["T", "我沒有說要解圍。", "shy"], ["H", "嗯？"], ["T", "我說，先吹蠟燭再吃。"], ["N", "你把剩下的半塊遞給他。他看了很久，才放進嘴裡。"], ["H", "好吃嗎？"], ["T", "太甜。"], ["N", "他說太甜，卻把掉在盤子上的碎片也吃完了。"], ["T", "……生日快樂。", "happy"]]]] },
      pre: { bg: "v_ryotei", l: [["H", "你今天怎麼訂了這麼好的餐廳？"], ["T", "生日一年一次。"], ["H", "你平常不是不喜歡太多儀式感？"], ["T", "是不喜歡麻煩。"], ["H", "那今天呢？"], ["T", "今天不一樣。"], ["N", "吃完飯後，他拿出一個小禮物。"], ["T", "生日快樂。"], ["H", "你準備了多久？"], ["T", "沒有很久。"], ["H", "真的？"], ["T", "好吧，比妳想的久一點。"], ["N", "他看著妳笑了笑。"], ["T", "希望妳今年也過得開心。"], ["N", "走出餐廳，他沒有往回家的方向走，而是牽著妳回到錄音室。"], ["T", "還有一樣。不在盒子裡。"]] },   // 交往後第一次一起過生日：先吃飯，再接錄音室那一段
      love: { bg: "training", l: [["N", "沈曜按下播放鍵。前奏很輕，像有人在清晨慢慢走近。"], ["T", "這首沒有要發行。"], ["H", "那是寫給誰的？"], ["T", "明知故問。"], ["N", "譜的最上方，他用鉛筆寫了今天的日期，和你的名字。"], ["N", "你把手輕輕放在他的手背上。他沒有抽開。"], ["H", "我好喜歡。這是我收過最好的禮物。"]],
        p: [["那明年還有嗎？", [["T", "有。以後每一年，我都寫一首。"], ["T", "……生日快樂。"], ["N", "他把臉轉向另一邊，耳朵卻紅了。"]]], ["我來幫它填詞，好不好？", [["T", "就等妳這句。"], ["T", "不急。我們有很多時間。生日快樂。"]]]] },
      again: { bg: "training", l: [["N", "控制台上擺著一個小得可憐的蛋糕，上面插著一支鉛筆。"], ["H", "蠟燭呢？"], ["T", "會觸發灑水器。"], ["H", "所以是鉛筆？"], ["T", "許願的功能一樣。快許。"]] },
      again2: { bg: "training", l: [["N", "沈曜遞給你一個隨身碟，上面貼著你的名字。"], ["T", "妳每一次錄音的第一個音，我剪在一起了。"], ["H", "每一次？"], ["T", "聽聽看，妳走了多遠。生日快樂。"]] } },
    self2: { bg: "training", l: [["N", "控制台的螢幕上開著一個新檔案，檔名是今天的日期。"], ["T", "幫個忙。妳隨便哼一段，我來編。"], ["H", "這算什麼忙？"], ["T", "生日禮物。我自己點的。"], ["N", "那天的成品有點亂，他卻存了三份備份。"]] } },
  guTingYu: {
    ask: { first: "{day}下班前，方便來我辦公室一趟嗎？不是公事。", close: "{day}下午，願意陪我走一段嗎？不談工作。", love: "{day}我不排任何工作。那天，我想和妳一起過。", again: "{day}來辦公室坐坐吧。茶已經替妳備好了。" }, yes: "好。我等妳。", no: "沒關係，工作要緊。別太累。",
    wish: ["生日快樂。祝新的一歲，一切順利。", "生日快樂。今天的會議我替妳往後排了，好好過。", "生日快樂。今天有任何人找妳談工作，就說是我不准。"],
    inv: { friend: "{day}下午，請把時間留給我。不是開會，是妳生日。", flirt: "{day}是妳生日。想請妳吃晚餐，只有我們兩個人。……如果妳願意的話。", love: "{day}的妳，我可以預約嗎？", again: "{day}來辦公室一趟，有樣東西要給妳。放心，不是合約。" },
    hero: {
      friend: { bg: "office", l: [["N", "顧廷宇的辦公桌上沒有文件，只有一個小蛋糕和兩只茶杯。"], ["T", "坐。今天這張桌子不談合約。"], ["H", "那談什麼？"], ["T", "談妳。最近有沒有哪一天特別累，卻沒有告訴任何人？"]],
        p: [["有。不過說出來，好像沒那麼累了。", [["T", "那就好。下次不用等到生日才說。"], ["T", "生日快樂。"]]], ["今天想先吃蛋糕。", [["N", "他笑了一下，把切蛋糕的刀遞給你。"], ["T", "是我失禮了。壽星先請。生日快樂。"]]]] },
      flirt: { t: "三個月前的訂位", bg: "v_dinner", l: [["N", "餐廳在很高的樓層，窗外是整座城市的燈光。"], ["N", "帶位的服務生看了看名單，笑著說：「顧先生，您三個月前訂的窗邊位子，已經準備好了。」"], ["H", "三個月前？"], ["T", "這裡的位子比較難訂。"], ["H", "可是你前幾天才約我耶。"], ["T", "位子可以先訂。人，要好好問過才算數。"], ["N", "他替你拉開椅子，等你坐好，才走回對面坐下。"], ["H", "要是我那天沒空呢？"], ["T", "那就取消。"], ["H", "聽說這種餐廳，取消要付違約金吧？"], ["T", "是的。", "happy"], ["N", "服務生端來一個點著蠟燭的小蛋糕，燭光輕輕地晃著。"], ["H", "你做生意的時候，也這麼冒險嗎？"], ["T", "不會。沒有把握的事，我通常不做。"], ["N", "他看著你，停了一下。"], ["T", "只有這一件，例外。"]],
        p: [["那你原本有幾成把握？", [["T", "三成。"], ["H", "這麼低！我看起來很難約嗎？"], ["T", "是我想要的太多，就不敢高估。"], ["N", "燭光裡，平常什麼都算得清清楚楚的人，安靜地看著你許願。"], ["H", "我許好了。你不問我許了什麼？"], ["T", "不問。說出來就不靈了。"], ["T", "如果剛好和我想的一樣，我等得起。", "happy"], ["T", "生日快樂。"]]], ["那明年的，也要提早訂喔", [["N", "顧廷宇端起水杯，又放了下來。"], ["T", "……已經訂了。"], ["H", "咦？已經訂了？"], ["T", "剛才妳看菜單的時候，我去問了一下。"], ["H", "你不是說去接電話嗎？"], ["T", "是我沒有說實話。抱歉。", "worry"], ["N", "他說抱歉的時候，眼裡都是笑意。"], ["T", "妳可以明年再答覆。這個位子，我只替妳留著。"], ["T", "生日快樂。先許願吧。", "happy"]]]] },
      love: { bg: "street", l: [["N", "他把車停在很遠的地方，牽著你慢慢走過整條街。"], ["T", "本來訂了餐廳，又覺得那樣太像我平常的工作。"], ["H", "所以改成散步？"], ["T", "改成聽妳的。今天去哪裡、走多久，都由妳決定。"]],
        p: [["拉著他走進路邊的小吃店", [["N", "他看著牆上的手寫菜單，認真得像在看合約。"], ["T", "妳點。我相信妳的眼光。……生日快樂。"]]], ["就這樣一直走，好不好？", [["N", "他把你的手握緊了一些。"], ["T", "好。走到妳說停為止。生日快樂。"]]]] },
      again: { bg: "office", l: [["N", "桌上放著一個信封，裡面是一張蓋了章的休假單。"], ["H", "這是……？"], ["T", "生日禮物。日期妳填，理由那一欄我已經寫好了。"], ["N", "理由欄裡只有三個字：「她值得。」"]] },
      again2: { bg: "office", l: [["N", "顧廷宇打開抽屜，拿出一本剪報。從你的第一則新聞開始，每一則都貼得整整齊齊。"], ["H", "連這麼小的一篇你都留著？"], ["T", "那是妳第一次上報。對我來說，是頭條。"], ["T", "生日快樂。後面的空白頁，還很多。"]] } },
    self2: { bg: "office", l: [["N", "辦公室門口掛著「外出中」的牌子，顧廷宇卻坐在裡面。"], ["H", "你不是外出了嗎？"], ["T", "對外是這樣說的。"], ["T", "一年一次，我想把這一個小時，留給不用開會的事。"]] } },
  linMoLi: {
    ask: { first: "{day}我生日！！陪我去吃蛋糕好不好！我會點很多很多！", close: "{day}見面會結束以後……可以陪我一下嗎？一下下就好。", again: "{day}老地方！第一口蛋糕留給妳！" }, yes: "耶！！那就說好了喔！", no: "嗚……好啦，下次一定要補給我喔！",
    wish: ["生日快樂！要吃蛋糕喔！🍰", "生日快樂生日快樂生日快樂！說三次，願望就有三個！🍓", "生日快樂！！我幫妳許了一個願，內容是祕密，可是超級厲害！🍓"],
    inv: { friend: "{day}妳生日！！我全部安排好了，妳只要負責出現！", again: "{day}給我！我要當面跟妳說生日快樂！" },
    hero: {
      friend: { bg: "street", l: [["N", "林茉莉用雙手遮住你的眼睛，一路把你帶到甜點店門口。"], ["T", "好了，睜開！"], ["N", "桌上排滿了杯子蛋糕，每一個上面都開著一朵奶油做的玫瑰。"], ["T", "這些花全部都是我擠的喔！生日快樂！"], ["N", "她抱住你的手臂，笑得比你還開心。"]],
        p: [["先吃最大朵的那一個！", [["T", "啊！那朵我擠了五次才成功！……好啦，給妳吃！"], ["N", "你們笑到旁邊的客人都轉過頭來。"]]], ["這些花好漂亮，我捨不得吃。", [["T", "不行！吃掉它，願望才會成真！來，啊——"]]]] },
      again: { bg: "street", l: [["N", "甜點店的燈光亮著，林茉莉站在門口，把手藏在背後。"], ["T", "生日快樂！今年的禮物是這個！"], ["N", "她攤開手掌，是一對小小的草莓髮夾，一人一個。"], ["H", "妳也有份？"], ["T", "當然！朋友的生日，也是我的節日嘛！"], ["N", "兩個人當場夾上，頭靠著頭，笑個不停。"], ["T", "這樣大家一看，就知道我們是一組的！"], ["H", "那我今天都不拿下來了。"]] },
      again2: { bg: "park", l: [["N", "公園的草地上，林茉莉鋪好了野餐墊，旁邊是一個點著蠟燭的小蛋糕。"], ["T", "生日快樂！這個給妳！"], ["N", "她拿出一本手作的小冊子，封面寫著「{heroName}笑的時候」。"], ["T", "我偷偷收集的！每次妳笑，我就畫一張！"], ["H", "等一下，為什麼我都綁著跟妳一樣的頭髮？"], ["T", "因為我只會畫這種頭髮嘛！"], ["H", "哈哈哈！可是笑起來的樣子，真的很像我。"], ["T", "對吧！今天生日，至少要再補三張！"]] } },
    self2: { bg: "street", l: [["T", "我今年的願望，是希望妳的願望都實現！"], ["H", "那妳自己的呢？"], ["T", "咦？這就是我的呀！"], ["N", "她說得理所當然，又低頭吃了一大口蛋糕。"]] } },
  aBao: {
    ask: { first: "{day}中午有空嗎？公園，我請客！……請妳喝水也算請客吧？", close: "{day}有空來公園嗎？想給妳看個東西，不是八卦啦！", again: "{day}公園見！妳是固定班底，不准缺席！" }, yes: "收到！不見不散！", no: "沒事沒事！改天再約，我隨時有空！",
    wish: ["生日快樂！今天不拍妳，放妳一天假！", "獨家快訊：今天有人生日！當事人請查收，祝妳天天沒有黑料！", "生日快樂！今天誰敢亂寫妳，我第一個衝去跟他理論！"],
    inv: { friend: "獨家：{day}公園，有神祕人士要幫妳慶生。……對啦，就是我！", again: "{day}公園見！生日驚喜我準備好了，快憋不住了！" },
    hero: {
      friend: { bg: "park", l: [["N", "阿寶從樹後面跳出來，拉開一張手寫的生日布條。寫錯的地方，被他用膠帶補了起來。"], ["T", "生日快樂！為了佈置這個，我早上五點就來占位子！"], ["H", "占位子？公園今天沒什麼人啊。"], ["T", "……所以我占得特別成功！"]],
        p: [["布條可以送我嗎？", [["T", "妳要這個？上面還有膠帶耶。"], ["N", "他一邊唸，一邊把布條摺得方方正正，交到你手上。"]]], ["你早餐吃了嗎？", [["T", "……沒有。"], ["N", "你把蛋糕切成兩半，大的那塊給了他。"], ["T", "明明是妳生日耶。……謝啦。"]]]] },
      again: { bg: "park", l: [["T", "鏘鏘！這是妳今年的「零黑料證書」！"], ["N", "護貝過的紙上，蓋著他自己刻的橡皮章。"], ["H", "章上面怎麼有你的臉？"], ["T", "防偽標章！全世界只有一張！生日快樂！"]] },
      again2: { bg: "park", l: [["N", "阿寶遞來一張照片，是你某次收工後，靠在牆邊打瞌睡的樣子。"], ["T", "這張有人出價，我沒賣。"], ["H", "為什麼？"], ["T", "因為這張的妳，看起來很安心。這種照片，只能給本人。生日快樂！"]] } },
    self2: { bg: "park", l: [["T", "報告！今年的壽星飯糰升級了！"], ["N", "他得意地打開塑膠袋，裡面有兩顆。"], ["T", "一顆是妳的。有福同享，有飯糰同吃！"]] } },
  luChengQian: {
    ask: { first: "{day}收工後，如果妳剛好在附近。……來坐一下。", close: "{day}收工後，有東西想給妳看。", love: "{day}我會早點收工。……想跟妳一起過。", again: "{day}，電影中心。我等妳。" }, yes: "好。路上小心。", no: "嗯。沒關係。",
    wish: ["生日快樂。願妳今天順心。", "生日快樂。今天不用當誰，當妳自己就好。", "生日快樂。今天的月亮不錯，記得抬頭看看。"],
    inv: { friend: "{day}妳生日。收工後，留半小時給我。", flirt: "{day}晚上，攝影棚有一家店只開一桌。……我替妳留了位子。", love: "{day}我沒有排戲。整天都是妳的。", again: "{day}，我在電影中心等妳。不急，慢慢來。" },
    hero: {
      friend: { bg: "cinema", l: [["N", "電影中心的放映廳沒有別人，大銀幕上原本輪播著新片預告。"], ["T", "跟經理借了三分鐘。"], ["N", "畫面一換，出現的是你剛出道時的訪問，緊張得一直眨眼。"], ["H", "這是從哪裡找來的！"], ["T", "妳說「我會努力」的時候，沒有眨眼。我記得。"]],
        p: [["我現在還是會緊張。", [["T", "我也是。這麼多年了，每次開拍前都會。"], ["T", "會緊張，是因為在乎。生日快樂。"]]], ["可以再放一次嗎？", [["T", "可以。"], ["T", "這次，我陪妳一起看。生日快樂。"]]]] },
      flirt: { t: "打烊後的服務生", bg: "g_cafeset", l: [["N", "收工後的攝影棚裡，只剩下一個咖啡廳布景還亮著燈。"], ["N", "韓瑞俊穿著白襯衫和黑色圍裙，站在門口等你。"], ["T", "歡迎光臨。請問幾位？", "waiter"], ["H", "一位！……你這是在演哪一齣？"], ["T", "今天的服務生。只排一場。", "waiter"], ["N", "他替你拉開椅子，遞上一張手寫的菜單。上面只有一行字：「壽星蛋糕，一份。」"], ["H", "請問今天有什麼推薦的嗎？"], ["T", "蛋糕。其他的，廚房不會做。", "waiter"], ["H", "廚房是誰？"], ["T", "……也是我。", "waiter_shy"], ["N", "他把白毛巾掛上手臂，端來一塊點著蠟燭的小蛋糕，動作流暢得像真的做過好幾年。"], ["N", "只是把盤子放下的時候，叉子掉到了地上。"], ["H", "影帝，你 NG 了。"], ["T", "嗯。妳一直看我。", "waiter_shy"]],
        p: [["服務生，可以陪我一起坐嗎？", [["T", "服務生上班的時候，不能坐下。", "waiter"], ["H", "那韓瑞俊可以嗎？"], ["N", "他安靜了幾秒，拿下手臂上的白毛巾，摺好，放在桌邊。"], ["T", "他可以。", "waiter"], ["N", "他在你對面坐下。沒有了角色，反而不知道該把手放在哪裡。"], ["H", "怎麼不說話了？"], ["T", "剛才那些有劇本。", "waiter"], ["T", "從現在開始，沒有。", "waiter_shy"], ["H", "那第一句，你想說什麼？"], ["T", "生日快樂。……妳來了，我很高興。", "waiter"]]], ["那我不看你，你重演一次", [["N", "你用雙手遮住眼睛，聽見他重新走過來的腳步聲。"], ["N", "盤子輕輕放下，叉子也好好地擺在旁邊。這次一點聲音都沒有。"], ["H", "好了嗎？我可以看了嗎？"], ["T", "再等一下。", "waiter"], ["H", "為什麼？"], ["T", "妳不看我的時候，我才敢看妳。", "waiter_shy"], ["N", "你悄悄張開手指。他正好移開視線，耳朵紅了一片。"], ["T", "……偷看，算犯規。", "waiter_shy"], ["T", "生日快樂。蠟燭要滴下來了，先許願。", "waiter"]]]] },
      love: { bg: "f_parknight", l: [["N", "晚上的公園長椅上，他把熱茶放到你手裡，再用一條大毯子蓋住你們兩個人。"], ["T", "想過很多台詞，都不夠好。"], ["H", "影帝也會想不到台詞？"], ["T", "對著妳，我不想用別人寫的。"]],
        p: [["那就不要說，再靠過來一點。", [["N", "他伸手攬住你，讓你靠在他的肩膀上。"], ["T", "……生日快樂。這句是我自己的。"]]], ["我想聽你說說看。", [["N", "他想了很久。"], ["T", "有妳在的日子，我不用演。生日快樂。"]]]] },
      again: { bg: "cinema", l: [["N", "韓瑞俊遞給你一張電影票，日期是今天，片名那一欄是空白的。"], ["H", "沒有片名？"], ["T", "等妳最喜歡的那部作品上映，再填上去。"], ["T", "第一張票，先留給妳。生日快樂。"]] },
      again2: { bg: "cinema", l: [["N", "他把一本筆記本放到你手裡，第一頁已經寫了一行字。"], ["H", "「今天的她，笑了七次。」……這是什麼？"], ["T", "表演筆記。觀察來的。"], ["T", "後面的，換妳自己寫。生日快樂。"]] } },
    self2: { bg: "cinema", l: [["N", "韓瑞俊把蛋糕上唯一的一支蠟燭轉了方向，朝著你。"], ["T", "今年換妳吹。"], ["H", "可是今天是你生日。"], ["T", "我想要的，已經有了。"]] } },
  jiangYiChen: {
    ask: { first: "{day}我在電視台過生日！妳一定要來！不來我會哭！", close: "{day}直播結束以後……妳可以過來一下嗎？", love: "{day}收工以後，我可以去找妳嗎？今年生日，我想跟妳過！", again: "{day}好話大賽開始報名！第一位參賽者就是妳！" }, yes: "太好了！！我現在就開始倒數！", no: "這樣啊……沒關係！工作加油！",
    wish: ["生日快樂！祝妳今天開開心心！", "生日快樂！！我剛剛對著窗外大喊了一次，妳有聽到嗎！", "生日快樂！！我錄了一首生日歌給妳，高音破掉的地方，是因為太開心！"],
    inv: { friend: "{day}妳生日對不對！我記得！遊樂園，出發！", flirt: "{day}晚上妳是我的！……啊，我是說，妳的生日！可以交給我嗎？", love: "{day}只准跟我過！……拜託？", again: "{day}來電視台！我有東西要給妳，藏得好辛苦！" },
    hero: {
      friend: { bg: "amusement_park", l: [["N", "亞特拿著兩個壽星頭箍跑過來，一個套在你頭上，一個戴到自己頭上。"], ["H", "你也戴？今天又不是你生日。"], ["T", "這樣大家就不會只盯著妳看，妳才能放心玩啊！"], ["H", "……"], ["T", "怎麼了？不好看嗎？"], ["N", "他用手指著自己頭上的小蛋糕，你終於忍不住笑了出來。"]],
        p: [["很好看。走，先坐雲霄飛車！", [["T", "等、等等，先從旋轉木馬開始好不好？"], ["N", "最後，你們坐了五次旋轉木馬。"]]], ["謝謝你，想得這麼仔細。", [["N", "他抓了抓頭，頭箍歪到一邊。"], ["T", "嘿嘿。生日快樂！今天妳說了算！"]]]] },
      flirt: { t: "亞特使用券", bg: "f_river", l: [["N", "夜晚的河岸很安靜。亞特戴著帽子，在階梯上鋪了野餐墊，旁邊放著一盞小露營燈。"], ["T", "壽星來了！請坐！最好的位子！", "happy"], ["H", "這裡只有一個位子耶。"], ["T", "所以是最好的啊！"], ["N", "他從口袋裡拿出一張手工做的卡片，雙手捧到你面前。"], ["T", "這是妳的生日禮物！「亞特使用券」！全世界只有這一張！"], ["H", "可以用來做什麼？"], ["T", "迷路的時候可以叫我！半夜想講電話也可以！甜點分妳一半，也可以！", "happy"], ["H", "只有一半？"], ["T", "好啦，草莓也給妳！"], ["H", "可是卡片中間，怎麼塗得黑黑的？"], ["T", "那是寫錯字！不算！", "shy"], ["N", "你用兩隻手拿起卡片，舉到露營燈的光裡。暖暖的光從紙的背後透了過來。"], ["H", "啊，看得到耶！"], ["T", "不要看——！", "shy"], ["N", "他來不及搶，只好用手遮住自己的眼睛。塗黑的地方，慢慢浮出了三個字。"], ["N", "「牽手券」。"]],
        p: [["那我現在就要用這張", [["T", "咦？！", "shy"], ["T", "等一下，那裡塗掉了，可能不能用……"], ["H", "上面沒有寫塗掉就作廢呀。"], ["N", "亞特把手心在褲子上擦了又擦，才慢慢地伸過來。"], ["N", "他只敢輕輕勾住你的手指。"], ["T", "……這樣算用掉了嗎？", "shy"], ["H", "還沒吧，你只牽了一根手指。"], ["T", "那、那剩下的，先幫妳存著！"], ["N", "一直到河對岸的燈都暗了，他都沒有把那根手指放開。"], ["T", "生日快樂。……我今天是不是比妳還開心？", "happy"]]], ["這張有使用期限嗎？", [["N", "他張開嘴，難得沒有馬上回答。"], ["T", "沒有。"], ["T", "什麼時候都可以用。明天可以，明年也可以。", "serious"], ["H", "那我先好好收著。"], ["T", "嗯！……可是也不要收太久喔。", "shy"], ["H", "為什麼？不是沒有期限嗎？"], ["T", "券沒有，是我會一直等，等到睡不著！"], ["N", "你忍不住笑了出來，把那張券小心地收進包包裡。"], ["T", "生日快樂！明年我再做第二張給妳！", "happy"]]]] },
      love: { bg: "amusement_park", l: [["N", "摩天輪前面，亞特難得安靜了下來。"], ["T", "我練習了一整個禮拜，要怎麼說生日快樂才帥。"], ["H", "結果呢？"], ["T", "結果一看到妳，全部忘光了。"], ["N", "他把臉埋進外套領子裡，只露出紅紅的耳朵，手卻把你抱得緊緊的。"]],
        p: [["那就說不帥的版本。", [["T", "……生日快樂。我真的，好喜歡妳。"], ["N", "他的聲音悶在領子裡，可是你聽得很清楚。"]]], ["牽起他的手，走向售票口", [["N", "他看著牽在一起的手，又看看你，笑得比太陽還亮。"], ["T", "生日快樂！等一下到最高的地方，我再說一次！"]]]] },
      again: { bg: "stage", l: [["T", "登登！生日快樂！"], ["N", "他拉開布幕，是一張比人還高的生日卡片，整個攝影棚的工作人員都簽了名。"], ["H", "這要怎麼帶回家？"], ["T", "……啊。我沒有想到這件事。"]] },
      again2: { bg: "stage", l: [["N", "亞特把一疊明信片交給你，每一張都來自不同的城市。"], ["T", "我每次去外地表演都會寫一張給妳，可是一直不好意思寄。"], ["H", "所以存到今天？"], ["T", "對！生日一次送達，郵資全免！"]] } },
    self2: { bg: "stage", l: [["N", "亞特神祕兮兮地拿出一個本子，裡面寫滿了別人對他說過的好話。"], ["T", "心情不好的時候我就會翻。妳看，妳說的都用螢光筆畫起來了！"], ["H", "為什麼用螢光筆？"], ["T", "這樣才能最快找到啊！"]] } },
  yeZhiXia: {
    ask: { first: "{day}下午有空嗎？我找到一家不錯的咖啡廳。", close: "{day}我難得沒有行程。要不要陪我去公園坐坐？", again: "{day}陪我吃蛋糕吧，這次口味妳決定。" }, yes: "那就這麼說定了。", no: "沒關係，忙的時候我懂。",
    wish: ["生日快樂。今天也要漂漂亮亮的。", "生日快樂。今天記得多疼自己一點，這是前輩的命令。", "生日快樂。累的時候打給我，不管幾點，我都會接。"],
    inv: { friend: "{day}別排工作。前輩帶妳去逛街，算是生日福利。", again: "{day}留一點時間給我，我想當面祝妳生日快樂。" },
    hero: {
      friend: { bg: "mall", l: [["N", "葉知夏在一排衣架前挑了很久，最後拿出一件，在你身前比了比。"], ["T", "不要看標價，先看鏡子。"], ["H", "這件……會不會太亮了？"], ["T", "妳總是挑最安全的顏色。今天生日，可以不安全一次。"]],
        p: [["走進試衣間", [["N", "你走出來的時候，她沒有說話，先替你把領子理好。"], ["T", "記住現在的樣子。這就是大家喜歡妳的原因。"]]], ["那妳也挑一件不安全的。", [["N", "她愣了愣，笑著拿起一頂誇張的草帽。"], ["T", "好，一起丟臉。生日快樂。"]]]] },
      again: { bg: "street", l: [["T", "生日快樂。手伸出來。"], ["N", "一支口紅落在你掌心，外殼磨得有點舊。"], ["T", "我第一次拿獎那天擦的。不是要妳用，是要妳記得。"], ["T", "每個人都有第一次發抖的時候，我也是。"]] },
      again2: { bg: "street", l: [["N", "葉知夏點了兩杯一樣的飲料，然後把你們的杯子對調。"], ["H", "這是什麼儀式嗎？"], ["T", "我剛出道時，前輩這樣幫我過生日。她說，交換以後，好運就會分給對方一半。"], ["T", "所以今年的好運，妳先拿去。"]] } },
    self2: { bg: "street", l: [["N", "葉知夏把蠟燭排成了一個問號。"], ["T", "幾歲這件事，今年開始保密。"], ["H", "那要許幾個願？"], ["T", "一個就好。希望明年這時候，妳還肯陪我吃蛋糕。"]] } }
};
// 還沒有人熟到會來約時，由老闆顧廷宇在公司準備小蛋糕；還沒見過他時只留下蛋糕和卡片
const BD_BOSS = {
  first: { bg: "office", l: [["N", "推開辦公室的門，顧廷宇站在桌邊。桌上是一個小蛋糕，蠟燭已經插好了。"], ["T", "生日快樂。"], ["H", "顧總？你怎麼知道今天是我生日？"], ["T", "合約第一頁寫著。公司的人，生日我都會記。"], ["N", "他看了看錶，替你把椅子拉開。"], ["T", "下一個會議在十五分鐘後。這十五分鐘，是妳的。"]],
    p: [["謝謝顧總，那我先許願。", [["N", "你閉上眼睛的時候，他把手機轉成了靜音。"], ["T", "許完了？那就去做。公司會站在妳後面。"]]], ["十五分鐘夠吃兩塊，一人一塊。", [["T", "……我很少吃甜的。"], ["N", "他還是接過盤子，把那塊蛋糕吃得乾乾淨淨。"]]]] },
  again: { bg: "office", l: [["N", "顧廷宇準備的蛋糕，比上次大了一圈。"], ["T", "上次的太小。我記下來了。"], ["H", "顧總連這個都記？"], ["T", "該記的事，我不會忘。生日快樂。"]] },
  again2: { bg: "office", l: [["N", "蛋糕旁邊放著一張卡片，是顧廷宇親手寫的字。"], ["H", "「願妳每一步，都走得踏實。」"], ["T", "不太會寫這種東西。寫了三張，這張最像樣。"], ["T", "生日快樂。"]] },
  card: { bg: "office", l: [["N", "推開辦公室的門，桌上擺著一個小蛋糕，旁邊壓著一張卡片。"], ["N", "「生日快樂。公司裡的每個人，生日我都會記得。——顧廷宇」"], ["H", "顧廷宇……是公司的老闆？"], ["N", "蠟燭的火光很小，卻讓整間辦公室都暖了起來。"]] }
};
/* ---------- 角色生日 ----------
 * 生日那週一開始：月曆提醒；熟到一定程度的角色會主動約女主角，答應才有生日劇情（不加好感，只降一點壓力）
 * 角色生日：first＝第一次一起過（有圖的話，不管多熟都先演這段）、close＝很親近（love＝正在交往時多一句）、love＝交往版、again／self2＝之後每年
 * 女主角生日：還沒交往時，夠熟的人都會來約、由玩家選一位；交往中只有另一半來約。其他認識的人依好感度給不同祝福；沒有熟的人就由老闆顧廷宇慶生 */
{
  const B = window.CalendarV1.BIRTHDAYS, H = "H", N = "N", T = "T";   // H 女主角、N 旁白、T 壽星
  const BDAY = {
    shenYao: {
      gift: "還有……謝謝妳記得我的生日。",
      first: { bg: "training", l: [[N, "錄音室的燈還亮著。沈曜坐在控制台前，手邊是一杯冷掉的咖啡。"], [H, "今天是你生日，你怎麼還在工作？"], [T, "……誰跟妳說的。"], [H, "月曆說的。"], [T, "那本月曆話太多。"], [N, "你把兩塊小蛋糕放到桌上，一塊草莓，一塊巧克力。"], [H, "壽星先選！要不要點蠟燭？"], [T, "別點，會觸發灑水器。"], [N, "他嘴上這麼說，還是放下工作，把草莓的那塊端給了你。"], [H, "今天是你生日耶，怎麼先給我？"], [T, "妳剛才一直在看這塊。"]],
        p: [["我哪有一直看！", [[T, "有。三次。"], [H, "你還數喔！"], [T, "快吃。……謝謝妳的蛋糕。"]]], ["那我唱一首生日快樂歌，免費的。", [[T, "等等。"], [N, "他按下錄音鍵，才朝你抬了抬下巴。"], [T, "唱吧。走音我會留著，明年放給妳聽。"]]]] },
      close: { bg: "training", l: [[N, "沈曜把一副耳機遞過來，自己戴上另一副。"], [T, "聽。"], [N, "是一段沒有歌詞的鋼琴，很短，只有四十秒。"], [H, "這是什麼？"], [T, "每年生日我都會寫一小段。寫給自己的，沒給別人聽過。"], [H, "那今年為什麼給我聽？"], [T, "……今年寫得比較好。"]],
        p: [["因為今年你比較開心吧。", [[T, "少分析我。"], [N, "他把音量調大了一點，沒有否認。"]]], ["可以再聽一次嗎？", [[T, "可以。"], [N, "那四十秒，你們聽了七遍。"]]]], love: "明年那段，我想寫兩個人的。" },
      love: { bg: "f_home2", l: [[N, "沈曜回到家，客廳只留了一盞燈。你坐在鋼琴前面，旁邊放著點了蠟燭的小蛋糕，朝他招了招手。"], [T, "……怎麼不開燈？"], [H, "噓，先坐下。今天換我彈給你聽。"], [N, "你用一根手指，慢慢地彈起生日快樂歌。第二句就按錯了一個音。"], [H, "等一下，我練了一個禮拜，剛剛那個不算！"], [T, "不用重來。繼續。"], [N, "他在你旁邊坐下，左手輕輕放上琴鍵，替你配上了和弦。"], [H, "……突然變得好好聽。"], [T, "本來就好聽。"]],
        p: [["生日快樂，沈曜。", [[T, "嗯。"], [T, "以前都是我彈給別人聽。第一次有人彈給我。"], [N, "他握住你按錯音的那隻手，很久都沒有放開。"]]], ["我是不是彈得很爛？", [[T, "錯了三個音。"], [H, "你還真的數！"], [T, "三個我都記得。……以後每年都彈給我聽。"]]]] },
      again: { bg: "training", l: [[N, "你把咖啡放在控制台旁邊，杯子上貼著一張「生日快樂」。"], [T, "……又是月曆說的？"], [H, "這次是我自己記得的。"], [T, "嗯。謝了。"]] } },
    guTingYu: {
      gift: "今年收到的禮物裡，這一份我會自己拆。",
      first: { bg: "office", l: [[N, "快下班了，顧廷宇還坐在辦公桌前。桌上堆著好幾個包裝精緻的禮盒，一個都沒拆。"], [H, "生日快樂。這些你不拆嗎？"], [T, "大多是合作廠商送的。誰送的比送什麼重要，我都記下來了。"], [H, "那你今天有吃蛋糕嗎？"], [T, "……被妳這麼一問，好像沒有。"], [N, "你從身後端出一小塊蛋糕，上面點著一支蠟燭。"], [H, "那現在有了！快許願！"]],
        p: [["有點小，是我自己買的。", [[T, "大小剛好。"], [H, "你不用安慰我啦。"], [T, "不是安慰。這一塊，我會吃完。"]]], ["快點，蠟燭要滴下來了！", [[N, "他閉上眼睛，過了一會兒，才把蠟燭吹熄。"], [H, "你許了什麼願？"], [T, "說出來就不靈了。……不過，跟妳有一點關係。"]]]] },
      close: { bg: "street", l: [[N, "冬天難得放晴。顧廷宇站在街角等你，身邊沒有司機，也沒有助理。"], [T, "下午的行程，我都推掉了。"], [H, "包括慶生的飯局嗎？主角不去可以嗎？"], [T, "他們想見的是公司老闆。今天，我想只當顧廷宇。"], [H, "那顧廷宇今天想做什麼？"], [T, "散步。走到想停下來為止。"]],
        p: [["那先把手機關靜音。", [[N, "他看了看螢幕，真的按下了靜音。"], [T, "上一次這麼做，我已經不記得是什麼時候了。"]]], ["那我們走慢一點。", [[T, "好。今天不趕時間。"]]]], love: "以後每年的今天，我都先留給妳。" },
      love: { bg: "home", l: [[N, "顧廷宇準時按了門鈴。你打開門，遞給他一件圍裙。"], [T, "……我以為今天是來吃蛋糕的。"], [H, "是啊，可是蛋糕要一起做！快把外套脫掉。"], [N, "他把袖子捲起來，照著食譜，連麵粉都量得一點不差。"], [H, "廷宇，你好認真喔。這又不是在開會。"], [T, "第一次做，不想搞砸。"], [N, "你趁他低頭，把一點奶油抹到他的臉上。他愣住了。"], [H, "哈哈哈！你現在一點都不像老闆了！"], [T, "是嗎？"], [N, "他也沾了一點奶油，輕輕點在你的鼻尖上，臉靠得好近。"], [T, "那今天，就不當老闆了。"]],
        p: [["幫他把臉上的奶油擦掉", [[N, "他沒有躲，微微低下頭，讓你慢慢擦。"], [T, "平常都是我照顧別人。"], [T, "原來被人照顧，是這種感覺。"]]], ["快許願，蠟燭點好了！", [[T, "我想要的，今天都有了。"], [H, "不行，還是要許一個！"], [T, "那就希望明年，妳還願意教我做蛋糕。"]]]] },
      again: { bg: "office", l: [[N, "你把一張手寫卡片夾進他的行程表。"], [T, "「生日快樂，今天請準時下班。」……這是命令？"], [H, "是祝福。"], [T, "那我照辦。"]] } },
    linMoLi: {
      gift: "這是生日禮物對不對！我今天要抱著它睡覺！",
      first: { bg: "street", l: [[T, "{heroName}！妳來了！快坐，我點了三種蛋糕！"], [H, "三種？"], [T, "一年才過一次生日，只能選一種太為難人了嘛！"], [N, "她切下第一口蛋糕，用叉子遞到你嘴邊，眼睛笑得彎彎的。"], [T, "第一口給妳吃，這樣願望會加倍！"]],
        p: [["閉上眼睛，認真替她許願", [[T, "妳許了什麼？"], [H, "說出來就不靈了。"], [T, "那我猜，一定跟我有關！嘿嘿。"]]], ["妳先許願，我幫妳拍照。", [[N, "她對著蠟燭閉上眼，許了好久好久。"], [T, "好了！第三個願望是，明年也要跟妳一起吃蛋糕！"]]]] },
      close: { bg: "street", l: [[N, "甜點店門口的小桌旁，林茉莉一個人坐著，面前只有一小塊蛋糕。"], [T, "今天的見面會，大家一起唱生日歌給我聽，我笑了一整天。"], [T, "可是回到休息室，我突然好想見一個不用一直笑的人。"], [H, "所以妳找了我。"], [T, "嗯。在妳面前，我可以暫時不可愛一下下嗎？"]],
        p: [["當然，想發呆就發呆。", [[N, "你們並肩看著路上的行人，誰也沒說話。"], [T, "……這是我今天收到最好的禮物。"]]], ["把蛋糕上的草莓夾給她", [[T, "妳怎麼知道我現在需要草莓！"], [N, "她笑了出來，這次不是給鏡頭看的。"]]]] },
      again: { bg: "street", l: [[T, "第一口給妳！這是傳統！"], [H, "什麼時候變成傳統的？"], [T, "從第一次開始就是傳統了啊！"]] } },
    aBao: {
      gift: "等等，這是生日禮物？真的假的！我要拍照存證！",
      first: { bg: "park", l: [[N, "公園的長椅上，阿寶抱著相機，正在啃一顆超商飯糰。"], [H, "今天你生日耶，就吃這個？"], [T, "這叫壽星飯糰！鮪魚口味，比平常貴五塊！"], [H, "……"], [T, "妳那什麼眼神，我很滿足的好嗎！"]],
        p: [["相機給我，今天換我拍你。", [[T, "欸？不要啦，我都是拍別人的……"], [N, "快門響的時候，他嘴角還黏著一粒飯。"], [T, "這張要是外流，我就爆妳的料！……開玩笑的，記得傳給我。"]]], ["請他吃一碗加蛋的熱湯麵", [[T, "加蛋！妳知道加蛋代表什麼嗎？"], [H, "代表多十塊錢？"], [T, "代表義氣！"]]]] },
      close: { bg: "park", l: [[N, "阿寶把一本相簿攤在膝蓋上。每一頁都是生日那天的自拍，每一張都只有他。"], [T, "我每年都拍一張，看自己有沒有變老，哈哈。"], [H, "怎麼都只有你一個人？"], [T, "狗仔嘛，認識的人很多，叫得出來的沒幾個。"]],
        p: [["湊過去，對著鏡頭比耶", [[N, "喀嚓。"], [T, "……糟糕，今年這張有點晃。一定是風太大。"]]], ["那今年這頁，多留一個位子。", [[T, "留！留最大張！"], [N, "他低頭找膠水，找了很久。"]]]] },
      again: { bg: "park", l: [[T, "來來來，年度生日照！妳的位子我留好了！"], [N, "這次，他先擦掉了嘴角的飯粒。"], [T, "三、二、一，說加薪！"]] } },
    luChengQian: {
      gift: "生日的事，謝謝妳記得。",
      first: { bg: "cinema", l: [[N, "收工後，劇組推出了蛋糕。韓瑞俊吹完蠟燭，沒多久就不見人影。你在安靜的角落找到他。"], [T, "外面太熱鬧了。"], [H, "那我也先走，不吵你。"], [T, "妳不算在「外面」裡。"], [N, "他往旁邊挪了挪，讓你也坐到木箱上，手裡還拿著一塊小蛋糕。"]],
        p: [["安靜地陪他坐一會兒", [[N, "你們聽著遠處的笑聲，誰都沒有說話。"], [T, "這樣就很好。"]]], ["生日快樂。就這一句，說完了。", [[T, "今天聽了很多句。"], [T, "這句，我會記得。"]]]] },
      close: { bg: "cinema", l: [[N, "韓瑞俊把一本翻舊的劇本遞給你，封面的日期是出道那一年。"], [T, "我的第一部戲。那天也是我生日，沒有人知道。"], [H, "你沒有說？"], [T, "我只有一句台詞。怕說了，別人以為我想多要一句。"], [N, "他指著用鉛筆圈了好幾圈的那一行。"]],
        p: [["那句台詞，可以演給我看嗎？", [[T, "「路上小心，早點回來。」"], [N, "明明只有八個字，你卻聽得鼻子發酸。"]]], ["那今年，換我知道了。", [[T, "嗯。有一個人知道，就夠了。"]]]], love: "明年的今天，也留給我。" },
      love: { bg: "f_home", l: [[N, "韓瑞俊收工回到家，門一打開，屋裡的燈是亮的，還聞得到熱湯的香味。"], [H, "你回來啦！生日快樂！"], [N, "你端著一個點了蠟燭的小蛋糕走出來。他站在門口，好一會兒沒有動。"], [H, "怎麼了？嚇到了嗎？"], [T, "回家的戲，我拍過很多次。"], [T, "可是每次門一打開，裡面都是攝影機。"], [H, "那這次呢？"], [T, "這次有妳。"], [N, "他放下外套，走過來，輕輕抱住你，把臉靠了過來。"], [T, "……不用演的，比較好。"]],
        p: [["那你重說一次，我回來了。", [[T, "我回來了。"], [H, "歡迎回家。"], [N, "他笑了，不是電影裡的那種笑，是只有你看過的那種。"]]], ["先吹蠟燭，湯要涼了。", [[N, "他低頭吹熄蠟燭，抱著你的手卻沒有鬆開。"], [H, "你這樣我怎麼盛湯？"], [T, "再一分鐘。今天我生日。"]]]] },
      again: { bg: "cinema", l: [[T, "今年我沒有躲起來。"], [H, "因為劇組沒準備蛋糕？"], [T, "因為知道妳會來。"]] } },
    jiangYiChen: {
      gift: "生日禮物！今天的開心直接破表！",
      first: { bg: "stage", l: [[N, "電視台後台貼滿了氣球，亞特頂著一頂歪掉的紙皇冠朝你跑來。"], [T, "妳來了！壽星規定，今天見到我的人都要說一句好話！"], [H, "一定要嗎？"], [T, "一定！我已經收集四十七句了！"], [N, "他笑得太用力，皇冠滑了下來，你伸手幫他扶住。"]],
        p: [["你今天的皇冠，歪得很帥。", [[T, "第四十八句！等等，歪掉也算稱讚嗎？……算！"]]], ["你每次上台，都讓人覺得明天會更好。", [[N, "他愣了一下，伸手把皇冠拉低，遮住了耳朵。"], [T, "……犯規。這句我要放第一名。"]]]] },
      close: { bg: "stage", l: [[N, "生日直播結束，亞特關掉鏡頭，整個人趴在桌上。"], [T, "我小時候以為，長大以後過生日會比較不寂寞。"], [H, "今天有好多人陪你過耶。"], [T, "對啊，所以我很開心，真的！……只是鏡頭一關，房間就變得好大。"]],
        p: [["把剩下的蛋糕端過來，坐到他旁邊", [[N, "亞特撐起下巴看著你，拿起叉子，終於又笑了。"], [T, "那現在，房間剛剛好。"], [H, "蛋糕也剛剛好，一人一半。"], [T, "那草莓給妳！"]]], ["那就再唱一次，這次只唱給自己聽。", [[N, "他小聲地唱完整首歌。最後一句，你也跟著唱了。"], [T, "這次不算表演。"]]]], love: "以後關掉鏡頭，第一個就看到妳，好不好？" },
      love: { bg: "home_bday", l: [[N, "晚上，亞特一走進你家，星星燈串忽然亮了，掛滿整面牆。桌上有一個歪歪的蛋糕，蠟燭已經點好了。"], [H, "生日快樂！蛋糕是我自己做的，有一點歪。"], [T, "……妳做的？全部都是妳弄的？"], [H, "還有這個，今年的皇冠我幫你戴。"], [N, "你把手作的紙皇冠戴到他頭上，上面畫滿了小星星。"], [T, "慘了，我今天明明說好不哭的。"], [H, "今天不用逗大家笑，你想怎麼樣都可以。"], [N, "他笑著吸了吸鼻子，低下頭，輕輕靠上你的額頭。"], [T, "那我想先這樣，待一下下。"], [N, "你捧住他的臉，輕輕吻了他一下。"], [T, "……那我要再待久一點。"]],
        p: [["快許願，蠟燭要融化了！", [[T, "我的願望，現在就在我面前啊。"], [H, "不行，要許一個新的！"], [T, "那我希望，明年的蛋糕也是歪的！"]]], ["你最想收到什麼禮物？", [[T, "我想聽妳說那句話。"], [H, "……我喜歡你。"], [T, "再一次！今天是我生日，可以聽兩次！"]]]] },
      again: { bg: "stage", l: [[T, "今年的好話大賽開始！上次的冠軍也是妳喔！"], [H, "那我今年要衛冕。"], [T, "來吧，我準備好了！"]] } },
    yeZhiXia: {
      gift: "生日還有人替我挑禮物，真好。",
      first: { bg: "street", l: [[N, "咖啡廳的角落，葉知夏朝你招了招手。桌上有兩份蛋糕，其中一份還沒動。"], [T, "我猜妳會來，先幫妳點了。"], [H, "今天是妳生日，應該是我請妳吧？"], [T, "壽星最大。所以聽我的，吃蛋糕。"]],
        p: [["那至少讓我唱歌給妳聽。", [[T, "在這裡？整間店都會知道我又老了一歲。"], [N, "她想了想，把耳朵湊近。"], [T, "小聲唱，我一個人聽。"]]], ["送上一朵在路口買的向日葵", [[T, "夏天的花。妳知道我的名字怎麼來的嗎？"], [H, "因為是夏至生的？"], [T, "聰明。這朵我會放在化妝台上。"]]]] },
      close: { bg: "park", l: [[N, "午後的公園裡，葉知夏和你並肩坐在長椅上。一路走來，沒有人認出她。"], [T, "出道以後，生日都在攝影機前面過。笑幾秒、看哪裡，都有人安排。"], [H, "那今天呢？"], [T, "今天沒有安排。……老實說，有點不知道該做什麼。"]],
        p: [["那就什麼都不做。", [[N, "你們看著樹影慢慢變長。那是一年裡，白天最長的一天。"], [T, "原來什麼都不做，也可以過得這麼好。"]]], ["拉著她去買路邊攤的冰", [[T, "經紀人會唸我一整個月。"], [T, "……兩球，謝謝。"]]]] },
      again: { bg: "street", l: [[T, "今年換妳挑蛋糕。我想知道，妳覺得我像哪一種。"], [H, "檸檬塔。"], [T, "酸的？"], [H, "第一口酸，後面都是甜的。"]] } }
  };
  Object.keys(BDAY).forEach((k) => { BDAY[k].again2 = BD2[k].self2; });
  const NEAR = 40, CLOSE = 60;   // 會主動來約／視為很親近
  const log = () => (state.bdayLog = Array.isArray(state.bdayLog) ? state.bdayLog : []), plans = () => (state.bdayPlans = Array.isArray(state.bdayPlans) ? state.bdayPlans : []);
  const isC = (k) => !!Celebs.CELEBS[k], nm = (k) => k === "boss" ? CHARACTERS_META.guTingYu.name : CHARACTERS_META[k].name;
  const known = (k) => (state.metCharacters || []).includes(k) || Celebs.met(k), everyone = () => Object.keys(BDAY).filter(known);
  const yearOfW = (w) => Math.ceil(w / 52);
  // 12/31 不在行程表內，併到當年最後一天
  const inWeek = (m, d, w) => { const q = Math.min(363, CalendarV1.abs(1, m, d)); return Math.floor(q / 7) === (w - 1) % 52 ? q % 7 : -1; };
  const heroDay = (w) => inWeek(state.birthMonth, state.birthDay, w), dayText = (m, d, w) => m === 12 && d === 31 ? "跨年夜" : DAYS[inWeek(m, d, w)];
  const ofWeek = (w) => everyone().filter((k) => inWeek(...B[k], w) >= 0);
  const dating = (k) => isC(k) ? Celebs.C().partner === k : getRelationshipStage(state, k) === "dating";
  const val = (k) => isC(k) ? Celebs.aff(k) : (state.affection || {})[k] || 0;
  const near = (k) => dating(k) || val(k) >= NEAR, close = (k) => dating(k) || val(k) >= CLOSE;
  const lines = (k, l) => l.map(([s, text, face]) => ({ speaker: s === H ? "{heroName}" : s === N ? "系統" : nm(k), text, ...(face ? { face } : {}) }));
  const planOf = (w, t, k) => plans().find((p) => p.w === w && p.t === t && (!k || p.k === k));
  const selfVer = (k) => { const L = log(), h = (v) => L.includes(`${k}_${v}`); return BDAY[k].love && dating(k) && !h("love") ? "love" : !dating(k) && DAY_CG[`self_${k}_first`] && !h("first") && !h("close") && !h("love") ? "first" : close(k) && !h("close") ? "close" : !h("first") && !h("close") && !h("love") ? "first" : !h("again") ? "again" : "again2"; };
  const heroVer = (k) => { const L = log(), h = (v) => L.includes(`hero_${k}_${v}`), D = k === "boss" ? BD_BOSS : BD2[k].hero; return k === "boss" ? (!known("guTingYu") ? "card" : !h("first") ? "first" : !h("again") ? "again" : "again2") : D.love && dating(k) && !h("love") ? "love" : D.flirt && !h("flirt") && Festivals.flirting(k) ? "flirt" : !h("friend") && !h("flirt") && !h("love") ? "friend" : !h("again") ? "again" : "again2"; };
  // 誰來約女主角：交往中只有另一半；還沒交往時，夠熟的人都會來（男主在前、朋友在後，各依好感排序）
  const HERO_MEN = ["shenYao", "guTingYu", "luChengQian", "jiangYiChen"], man = (k) => +HERO_MEN.includes(k);
  const heroHosts = () => { const l = everyone().filter(near), p = l.find(dating); return p ? [p] : l.sort((a, b) => man(b) - man(a) || val(b) - val(a)); };
  const HERO_PASS = {   // 沒有選他時的回覆（選了別人、或想自己過都適用）
    shenYao: "知道了。……蛋糕留一塊給我就好。", guTingYu: "明白。那天的主角是妳，照妳喜歡的方式過就好。", luChengQian: "嗯。那天玩得開心。生日快樂，我先說了。", jiangYiChen: "好吧！那我當天第一個傳生日快樂給妳！說好了喔！",
    linMoLi: "好吧……那妳要替我多吃一塊蛋糕喔！", aBao: "沒關係！生日布條我先收好，下次還用得到！", yeZhiXia: "沒關係，好好玩。前輩的祝福，當天會準時送到。" };

  ASSETS.backgrounds.home_bday = { label: "主角家・生日夜晚", src: "assets/scene_home_bday.jpg" };   // 亞特交往後的生日
  function playScene(k, e, open, love, done, key) {
    const who = k !== "boss" ? k : known("guTingYu") ? "guTingYu" : null; enterScene(e.bg, who, "scene", null);
    const tail = () => { const fx = { stress: e.p ? -5 : -3 }; applyEffects(fx, {}); return [...(love ? [{ speaker: nm(k), text: love }] : []), { speaker: "系統", text: `（${formatEffectsText(fx, 0, {})}）` }]; };
    const end = () => { if (locState.open) locLeave(); renderTopBar(); done(); }, opt = { npc: who, hideFx: true }, [pic, picP] = dayCg(key, e.bg), L = [...open, ...pic(lines(k, e.l))];
    if (!e.p) { showDialogue([...L, ...tail()], null, end, opt); return; }
    showDialogue(L, e.p.map(([text, r], i) => { const c = { text, effects: {}, affection: {}, after: [] }; c.onPick = () => { c.after = [...picP(lines(k, r), i), ...tail()]; return ""; }; return c; }), end, opt);
  }
  function playBirthday(k, w, done) {   // 角色的生日（女主角已答應邀約）
    const L = log(), y = yearOfW(w); if (L.includes(`${k}_y${y}`)) { done(); return; }
    const v = selfVer(k); L.push(`${k}_y${y}`, `${k}_${v}`);
    playScene(k, BDAY[k][v], [{ speaker: "🎂 生日", text: `${B[k][0]} 月 ${B[k][1]} 日，${nm(k)}的生日。` }], v === "close" && dating(k) ? BDAY[k].close.love : "", done, `self_${k}_${v}`);
  }
  const wishOf = (k) => BD2[k].wish[close(k) ? 2 : near(k) ? 1 : 0];
  function playHero(w, done) {   // 女主角的生日：先收祝福，再赴約
    const L = log(), y = yearOfW(w); if (L.includes(`heroday_y${y}`)) { done(); return; } L.push(`heroday_y${y}`);
    const p = planOf(w, "hero"), host = p ? p.k : L.includes(`heroask_y${y}`) ? null : "boss", from = everyone().filter((k) => k !== (host === "boss" ? "guTingYu" : host));
    from.forEach((k) => { if (Celebs.hasContact(k)) Celebs.pushMsg(k, "them", wishOf(k), { unread: false }); });
    const open = [{ speaker: "🎂 生日", text: `${state.birthMonth} 月 ${state.birthDay} 日，你的生日。${from.length ? "一早就收到了祝福。" : ""}` }, ...from.sort((a, b) => val(b) - val(a)).map((k) => ({ speaker: `${Celebs.hasContact(k) ? "💬" : "💌"} ${nm(k)}`, text: wishOf(k) }))];
    if (window.playSfx) window.playSfx("gift");
    if (!host) { showDialogue(open, null, done, { hideFx: true }); return; }
    const v = heroVer(host); L.push(`hero_${host}_${v}`);
    const D = host === "boss" ? BD_BOSS : BD2[host].hero, main = () => playScene(host, D[v], [], "", done, `hero_${host}_${v}`);
    showDialogue(open, null, () => v === "love" && D.pre ? playScene(host, D.pre, [], "", main) : main(), { hideFx: true });
  }
  function ask(k, w, t, md, done) {   // 傳訊息來約；沒有聯絡方式就請公司轉達
    const D = BD2[k], v = t === "self" ? selfVer(k) : heroVer(k), say = (t === "self" ? D.ask[v] || D.ask.again : D.inv[v] || D.inv.again).replace("{day}", dayText(...md, w));
    const has = Celebs.hasContact(k), who = has ? `💬 ${nm(k)}` : `${nm(k)}（請公司轉達）`, rec = (from, x) => { if (has) Celebs.pushMsg(k, from, x, { unread: false }); }; rec("them", say);
    showDialogue([{ speaker: who, text: say }], [["好，我會去。", D.yes, true], ["那天可能沒辦法。", D.no, false]].map(([text, r, ok]) => { const c = { text, effects: {}, affection: {}, after: [] }; c.onPick = () => { rec("me", text); rec("them", r); if (ok) plans().push({ w, a: (w - 1) * 7 + inWeek(...md, w), k, t }); c.after = [{ speaker: who, text: r }, ...(ok ? [{ speaker: "📅 月曆", text: "已經記到月曆和行程表了。當天的行程照常進行，晚上再赴約。" }] : [])]; return ""; }; return c; }), done, { hideFx: true });
  }
  function askHero(who, w, md, done) {   // 大家都來約，由玩家選一位
    const day = dayText(...md, w), inv = (k) => { const D = BD2[k].inv; return (D[heroVer(k)] || D.again).replace("{day}", day); }, tag = (k) => (Celebs.hasContact(k) ? `💬 ${nm(k)}` : `${nm(k)}（請公司轉達）`);
    const rec = (k, from, x) => { if (Celebs.hasContact(k)) Celebs.pushMsg(k, from, x, { unread: false }); };
    const text = Object.fromEntries(who.map((k) => [k, inv(k)])); who.forEach((k) => rec(k, "them", text[k]));
    const pick = (k) => { const c = { text: k ? `🎂 和${nm(k)}一起過` : "今年想自己過", effects: {}, affection: {}, after: [] };
      c.onPick = () => {
        if (k) plans().push({ w, a: (w - 1) * 7 + inWeek(...md, w), k, t: "hero" });
        who.forEach((x) => { rec(x, "me", x === k ? "好，我會去。" : k ? "那天已經有約了，謝謝你！" : "今年想自己過，謝謝你！"); rec(x, "them", x === k ? BD2[x].yes : HERO_PASS[x]); });
        c.after = [...who.filter((x) => x === k), ...who.filter((x) => x !== k)].map((x) => ({ speaker: tag(x), text: x === k ? BD2[x].yes : HERO_PASS[x] })).concat(k ? [{ speaker: "📅 月曆", text: "已經記到月曆和行程表了。當天的行程照常進行，晚上再赴約。" }] : []); return ""; }; return c; };
    showDialogue(who.map((k) => ({ speaker: tag(k), text: text[k] })), [...who.map(pick), pick(null)], done, { hideFx: true });
  }
  function weekStart(w, done) {
    const L = log(), y = yearOfW(w), out = [], asks = []; if (state.ended || w > state.maxWeeks) { done(); return; }
    let hosts = [];
    if (heroDay(w) >= 0 && !L.includes(`hero_y${y}`)) {
      L.push(`hero_y${y}`); hosts = heroHosts(); const md = [state.birthMonth, state.birthDay]; out.push(`${dayText(...md, w) === "跨年夜" ? "跨年夜" : "這" + dayText(...md, w)}（${md.join("/")}）是你的生日！`);
      if (hosts.length) { L.push(`heroask_y${y}`); asks.push([hosts, "hero", md]); }
    }
    ofWeek(w).forEach((k) => { const key = `r_${k}_y${y}`; if (L.includes(key)) return; L.push(key); out.push(`這${dayText(...B[k], w)}（${B[k].join("/")}）是${nm(k)}的生日！`); if (near(k) && !hosts.includes(k)) asks.push([k, "self", B[k]]); });
    if (!out.length) { done(); return; }
    renderTopBar(); if (window.playSfx) window.playSfx("msg");
    const step = () => { const a = asks.shift(); if (a && a[1] === "hero") askHero(a[0], w, a[2], step); else if (a) ask(a[0], w, a[1], a[2], step); else { renderTopBar(); done(); } };
    showDialogue([{ speaker: "📅 月曆", text: out.join("\n") }], null, step, { hideFx: true });
  }
  const _aw = window.afterWeekSequence;
  window.afterWeekSequence = function (cgs, encs, dates, done) {
    return _aw.call(this, cgs, encs, dates, () => {
      const w = state.week - 1, q = [], fin = () => weekStart(state.week, () => Festivals.weekStart(state.week, () => { renderTopBar(); done(); }));
      if (!state.ended) { const base = (w - 1) * 7; if (heroDay(w) >= 0) q.push([base + heroDay(w), (d) => playHero(w, d)]); plans().filter((p) => p.w === w && p.t === "self").forEach((p) => q.push([p.a, (d) => playBirthday(p.k, w, d)])); q.push(...Festivals.scenes(w)); q.sort((x, y) => x[0] - y[0]); }
      const step = () => { if (window.ReadSkip) ReadSkip.stop(); const f = q.shift(); if (f) f[1](step); else fin(); }; step();
    });
  };
  window.birthdayGiftLine = (k) => BDAY[k] && inWeek(...B[k], state.week) >= 0 ? BDAY[k].gift : "";
  const _gift = window.applyGiftReaction;
  window.applyGiftReaction = function (s, ss, ch) { const r = _gift.apply(this, arguments), x = window.birthdayGiftLine(ch); return x && r && r.line ? { ...r, line: r.line + x } : r; };
  window.Birthdays = { heroDay, known, dating, BDAY, BD2, BD_BOSS, playBirthday, playHero, ofWeek, weekStart, heroHosts, wishOf, selfVer, heroVer };
}
/* =====================================================================
 * 節日限定事件（使用者文本）：情人節 2/14、聖誕節 12/25、跨年 12/31
 *   [說話者, 台詞, 表情]：N 角色、H 女主角、S 旁白；l 正文、p 兩個聊天選項
 *   FEST_AGAIN：同一位角色第二、三次一起過節時的短篇（補寫，避免每年演同一段）
 * ===================================================================== */
const FESTIVALS = {
  luChengQian: {
    val: { id: "hrj_valentine_chocolate", t: "親手準備的巧克力", bg: "f_home",
      l: [["H", "你今天怎麼這麼早就叫我過來？"], ["N", "有東西想給妳。"], ["S", "他帶妳走進廚房，拿出一個包裝精緻的小盒子。"], ["H", "這是什麼？"], ["N", "巧克力。"], ["H", "你買的？"], ["N", "自己做的。", "shy"], ["S", "他打開盒蓋，裡面整齊地放著六顆巧克力。"], ["H", "你還會做這個？"], ["N", "試了幾次，最後總算有能看的成品。"], ["H", "所以前幾天你說有事情要忙，就是在準備這個？"], ["N", "嗯。"], ["S", "他看著妳。"], ["N", "情人節快樂。希望妳會喜歡。"], ["S", "他一手端著巧克力，低下頭，輕輕吻了妳。"], ["H", "……我都還沒吃呢。"], ["N", "嗯。我知道。", "shy"]],
      p: [["我可以現在就吃嗎？", [["N", "當然。"], ["H", "那我先挑一個。"], ["N", "慢慢挑，都是妳的。", "happy"], ["H", "那你呢？"], ["N", "我負責看妳吃。", "shy"]]], ["下次我們一起做。", [["N", "好。"], ["H", "不過我可能會把廚房弄得很亂。"], ["N", "沒關係。"], ["H", "你不怕？"], ["N", "比起自己做，兩個人一起做應該更有趣。", "happy"]]]] },
    xmas: { id: "hrj_christmas_evening", t: "留給兩個人的晚上", bg: "f_home",
      l: [["S", "客廳裡亮著聖誕樹的小燈，餐桌上擺著準備好的晚餐。"], ["H", "你連聖誕樹都準備好了？"], ["N", "前幾天買的。"], ["H", "我還以為你不太在意這些節日。"], ["N", "以前確實沒有特別安排。"], ["H", "那今年怎麼突然這麼有氣氛？"], ["N", "因為今年有人可以一起過。", "shy"], ["S", "他替妳拉開椅子。"], ["N", "先吃飯吧，菜涼了就不好吃了。"], ["H", "等一下，先拍一張照片！"], ["S", "他靠到妳身旁，配合妳調整手機的角度。"], ["N", "……要笑嗎？"], ["H", "當然要！"], ["S", "喀嚓。照片裡的他，笑得比平常明顯多了。"]],
      p: [["你以前怎麼過聖誕節？", [["N", "大多數時候都在工作。"], ["H", "都沒有和朋友出去？"], ["N", "偶爾有，但不會特別安排。"], ["H", "那今年呢？"], ["N", "今年有好好留時間。"], ["H", "明年也要喔。"], ["N", "好，我會記得。"]]], ["你看，拍得很好耶！", [["S", "韓瑞俊看了一眼照片。"], ["N", "拍得不錯。"], ["H", "你喜歡嗎？"], ["N", "喜歡。", "happy"], ["S", "他將照片傳到自己的手機。"], ["N", "我也留一份。"]]]] },
    nye: { id: "hrj_new_year_countdown", t: "新年的第一個約定", bg: "f_view",
      l: [["S", "遠處的城市燈光逐漸亮起，人群開始等待跨年倒數。"], ["H", "今年過得好快。"], ["N", "嗯，發生了不少事。"], ["H", "你今年有沒有完成什麼原本想做的事？"], ["N", "有幾件，也有幾件還沒完成。"], ["H", "那明年繼續努力。"], ["N", "妳也是。"], ["S", "倒數聲逐漸響起。"], ["眾人", "十、九、八……"], ["S", "新年的煙火在夜空中綻放。"], ["S", "韓瑞俊牽住妳的手。"], ["N", "新年快樂。"], ["H", "新年快樂。"], ["N", "明年也一起過吧。", "shy"]],
      p: [["明年想和你去旅行。", [["N", "有想去的地方嗎？"], ["H", "還沒有，想跟你一起決定。"], ["N", "那就慢慢找。"], ["H", "你會安排時間嗎？"], ["N", "會。這次換我負責規劃。", "happy"]]], ["希望明年也能一直這樣。", [["N", "哪樣？"], ["H", "一起吃飯、聊天，偶爾出來走走。"], ["N", "這些聽起來都不難。"], ["S", "他握緊妳的手。"], ["N", "只要妳還願意，我就陪妳。", "shy"]]]] },
  },
  jiangYiChen: {
    val: { id: "at_valentine_surprise", t: "男朋友的專屬巧克力", bg: "f_homeat", fit: "jacket",
      l: [["S", "手機突然收到亞特的訊息。"], ["N", "下班後來我家！有東西要給妳！", "happy"], ["S", "晚上，妳換上紅色的洋裝，按了亞特家的門鈴。"], ["N", "歡迎光……"], ["S", "他看著妳，話只說了一半。"], ["N", "……臨。妳今天好漂亮。", "shy"], ["H", "情人節嘛。那，東西在哪裡？"], ["S", "他帶妳走進客廳。沙發上，坐著一隻好大的黃色小狗玩偶。"], ["H", "牠是誰？"], ["N", "我室友！牠很安靜，就是不幫忙洗碗。", "happy"], ["S", "說完，他跑到樓梯後面，抱出了一盒巧克力，還有一大束粉紅色的玫瑰。"], ["H", "這些都是你準備的？"], ["N", "對啊！怎麼樣？有沒有很厲害？"], ["H", "很漂亮。"], ["N", "巧克力也是我挑的！我還特地問了好幾個人。"], ["H", "所以你問了誰？"], ["N", "這個嘛……不能全部告訴妳。"], ["H", "為什麼？"], ["N", "因為我想讓妳覺得，我很懂妳啊！", "shy"], ["S", "他把那一大束玫瑰塞進妳懷裡，趁妳低頭看花，飛快地親了妳一下。"], ["H", "……你偷襲！"], ["N", "這是情人節限定！", "happy"]],
      p: [["那你最喜歡哪一種巧克力？", [["N", "妳送的都喜歡！"], ["H", "我還沒送你耶。"], ["N", "那我先預約！"], ["H", "你也太會想了吧。"], ["N", "情人節嘛，當然要積極一點！"]]], ["謝謝你，今天很開心。", [["N", "真的嗎？", "shy"], ["H", "真的。"], ["S", "亞特笑得很開心。"], ["N", "那我今天的任務就成功了！", "happy"], ["H", "什麼任務？"], ["N", "讓妳開心啊！", "happy"]]]] },
    xmas: { id: "at_christmas_santa", t: "聖誕老人來敲門", bg: "home",
      l: [["S", "門鈴響起。"], ["S", "妳打開門，亞特戴著一頂聖誕帽，手裡拿著大袋禮物。"], ["H", "你這是什麼打扮？"], ["N", "聖誕老人！", "happy"], ["H", "聖誕老人不是穿紅色的嗎？"], ["N", "我今天是特別版！"], ["S", "妳忍不住笑了。"], ["N", "先收禮物！我準備了很久耶！"], ["H", "怎麼這麼多？"], ["N", "有些是送妳的，有些是我們等一下要一起玩的！"], ["S", "他從袋子裡拿出一副小型桌遊。"], ["N", "今晚不准無聊！", "happy"]],
      p: [["你小時候相信聖誕老人嗎？", [["N", "相信啊！"], ["H", "真的？"], ["N", "小時候還會偷偷等到半夜，想看看聖誕老人到底什麼時候來。"], ["H", "那有等到嗎？"], ["N", "沒有，最後都睡著了。"], ["H", "哈哈哈！"], ["N", "所以今年我要自己當聖誕老人！", "happy"]]], ["今天我們交換禮物吧。", [["N", "好啊！妳先選！"], ["H", "為什麼是我先？"], ["N", "因為我想看妳拆禮物的表情。", "shy"], ["H", "那你也要拆我的。"], ["N", "當然！"], ["S", "他接過妳的禮物，笑得像個期待驚喜的小孩。"]]]] },
    nye: { id: "at_new_year_call", t: "趕在倒數之前", bg: "f_river",
      l: [["S", "離倒數只剩十分鐘，亞特還沒有出現。妳正想著他是不是還在忙，門鈴就響了。", "", "g_homenight"], ["N", "{heroName}！我收工了！快下來！", "happy"], ["S", "妳跑下樓。亞特站在路燈下喘著氣，臉凍得紅紅的。", "", "g_downstairs"], ["H", "你怎麼喘成這樣？"], ["N", "我一路跑過來的！我怕趕不上！"], ["H", "趕不上也沒關係啊，我會等你。"], ["N", "不行！今年的最後一分鐘，我想跟妳一起過！", "shy"], ["N", "快點快點，河邊看得到煙火！只剩七分鐘！"], ["S", "你們跑到河邊，剛好聽見大家開始倒數。", "", "f_river"], ["N", "五、四、三、二、一！"], ["S", "煙火升起。亞特把自己的圍巾分了一半給妳。"], ["N", "新年快樂！{heroName}！", "happy"], ["H", "新年快樂！你的手好冰喔。"], ["N", "那妳牽著！這樣就不冰了！", "shy"]],
      p: [["明年也要一起創造回憶。", [["N", "好！", "happy"], ["H", "你答應得也太快。"], ["N", "這種事情不用考慮啊！"], ["H", "那明年要去哪裡？"], ["N", "先把時間留給妳，地點我們再慢慢決定！"]]], ["新年第一個願望是你要好好休息。", [["N", "欸，怎麼是這個？", "frown"], ["H", "你最近真的太忙了。"], ["N", "好啦，我答應妳。"], ["H", "不能只是嘴上說說。"], ["N", "知道了！我會努力！"], ["S", "他笑著補了一句。"], ["N", "不過，我的另一個願望是每天都能見到妳。", "shy"]]]] },
  },
  shenYao: {
    val: { id: "sy_valentine_chocolate", t: "不太甜的巧克力", bg: "f_home2",
      l: [["N", "妳來了？"], ["H", "嗯。你今天怎麼這麼早下班？"], ["N", "把工作提前處理完了。"], ["S", "桌上放著一盒包裝簡單的巧克力。"], ["H", "這是給我的？"], ["N", "不然妳覺得我買來自己吃？", "shy"], ["H", "你也喜歡巧克力？"], ["N", "還可以。這盒是挑給妳的。"], ["S", "妳打開盒子，拿起其中一顆愛心形狀的。"], ["H", "這顆是愛心耶！"], ["N", "……店員配的。", "shy"], ["H", "那怎麼幾乎都是黑巧克力？"], ["N", "妳不是說過不喜歡太甜的？"], ["H", "你還記得喔。"], ["N", "這種事情又不難記。", "shy"]],
      p: [["那你有沒有收到別人的巧克力？", [["N", "有。"], ["H", "很多嗎？"], ["N", "還好。"], ["H", "你怎麼回答得這麼平靜？"], ["N", "不然要怎麼回答？"], ["H", "我還以為你會很得意。"], ["N", "我比較在意妳手上那盒吃不吃得完。"]]], ["我也準備了禮物給你。", [["N", "給我的？"], ["H", "對啊，情人節快樂。"], ["S", "沈曜接過禮物，仔細看了看。"], ["N", "謝謝。"], ["H", "你不拆開嗎？"], ["N", "等一下。"], ["S", "他將禮物放在桌上。"], ["N", "我想晚點再慢慢看。", "shy"]]]] },
    xmas: { id: "sy_christmas_tree", t: "一起挑聖誕樹", bg: "f_store",
      l: [["H", "這棵好可愛！"], ["N", "太大了。", "frown"], ["H", "那這棵呢？"], ["N", "顏色太亮。", "frown"], ["H", "你怎麼每一棵都有意見？"], ["N", "妳不是叫我一起挑？"], ["H", "好，那你選。"], ["S", "沈曜看了一圈，最後拿起一棵小巧的聖誕樹。"], ["N", "這個。"], ["H", "這麼小？"], ["N", "放家裡剛好，不會佔太多空間。"], ["H", "那裝飾呢？"], ["N", "妳挑。"], ["H", "你不參與？"], ["N", "我負責付錢，這樣分工可以嗎？"], ["H", "不可以！"], ["S", "沈曜笑了一聲。"], ["N", "好，妳挑，我陪妳。", "happy"], ["S", "他一手抱著小樹，看妳把紅色和金色的吊飾拿起來，比了又比。"], ["H", "紅色好看，還是金色好看？"], ["N", "都買。"], ["S", "四周高高的聖誕樹，剛好把你們擋住了。"], ["S", "沈曜抱著那棵小樹，低下頭，輕輕吻了妳一下。"], ["H", "……你不是只負責付錢嗎？"], ["N", "這個不用錢。", "shy"]],
      p: [["你喜歡過聖誕節嗎？", [["N", "沒有特別喜歡或不喜歡。"], ["H", "那今年呢？"], ["N", "今年還不錯。", "happy"], ["H", "因為有聖誕樹？"], ["N", "因為有人堅持要買。", "shy"]]], ["今年聖誕節想收到什麼？", [["N", "沒有特別想要的。"], ["H", "真的沒有？"], ["N", "如果一定要說……"], ["S", "他看向妳。"], ["N", "希望妳不要每次都買一堆用不到的東西。"], ["H", "這算什麼願望啦！"], ["N", "那就當作提醒。"]]]] },
    nye: { id: "sy_new_year_song", t: "一起聽完最後一首歌", bg: "f_studio",
      l: [["H", "你怎麼還在工作室？"], ["N", "有一首歌想在今年結束前完成。"], ["H", "今天還要工作？"], ["N", "快好了。"], ["S", "他把一邊的耳機遞給妳，播放一段剛完成的旋律。"], ["H", "很好聽。"], ["N", "還有一點地方想調整。"], ["H", "你不是說快好了嗎？"], ["N", "對妳來說是好了，對我來說還差一點。"], ["H", "那我陪你等到完成。"], ["S", "沈曜看了妳一眼。"], ["N", "好。"], ["S", "妳靠在他的肩上，兩個人共用一副耳機。窗外的煙火升起時，最後一段音樂剛好結束。"], ["N", "新年快樂。", "happy"], ["H", "新年快樂。"], ["N", "今年辛苦了。"], ["S", "他說完，低下頭，輕輕吻了妳。"]],
      p: [["新的一年想做什麼？", [["N", "把手上的作品做好，其他的慢慢來。"], ["H", "沒有其他願望嗎？"], ["N", "有。"], ["H", "是什麼？"], ["N", "希望明年也能有妳在。", "shy"]]], ["明年可以一起去旅行嗎？", [["N", "可以。"], ["H", "你都不問我要去哪裡？"], ["N", "妳先決定。"], ["H", "那如果很遠呢？"], ["N", "只要時間排得出來，就去。"], ["H", "你真的願意？"], ["N", "嗯。偶爾離開工作室也不錯。", "happy"]]]] },
  },
  guTingYu: {
    val: { id: "gty_valentine_letter", t: "一封手寫卡片", bg: "v_dinner",
      l: [["H", "今天的餐廳好像很有氣氛。"], ["N", "我想妳應該會喜歡這裡。"], ["S", "用餐結束後，他拿出一個信封。"], ["H", "這是什麼？"], ["N", "給妳的。"], ["S", "妳打開信封，裡面是一張手寫卡片。"], ["H", "你親手寫的？"], ["N", "嗯。有些話用訊息說，總覺得不太一樣。"], ["S", "妳看著卡片，露出微笑。"], ["H", "我很喜歡。"], ["N", "那就好。"]],
      p: [["你平常也會寫卡片嗎？", [["N", "以前偶爾會。"], ["H", "現在呢？"], ["N", "很少有機會。"], ["H", "那我是不是很特別？"], ["S", "顧廷宇笑了笑。"], ["N", "妳可以這麼認為。", "happy"]]], ["我也想寫一張給你。", [["N", "我很期待。"], ["H", "可是我不太會寫這種東西。"], ["N", "不用寫得多好。"], ["H", "那你會收好嗎？"], ["N", "會。"], ["S", "他把空信封收進外套內袋，像是先替那張卡片留好了位置。"], ["N", "重要的東西，我不會隨便丟掉。"]]]] },
    xmas: { id: "gty_christmas_dinner", t: "安靜的聖誕晚餐", bg: "f_dinner",
      l: [["H", "你訂了這裡？"], ["N", "希望環境能讓妳放鬆一些。"], ["H", "這裡的景色真的很好。"], ["N", "今天不需要趕時間，可以慢慢吃。"], ["H", "你最近不是很忙嗎？"], ["N", "所以更應該把時間安排好。"], ["S", "服務人員送上甜點，盤子上有一個小小的聖誕裝飾。"], ["H", "這個好可愛。"], ["N", "我特別請他們準備的。"], ["H", "你連這個都注意到了？"], ["N", "既然是一起過的節日，總希望有些不一樣。"]],
      p: [["你喜歡聖誕節嗎？", [["N", "喜歡它讓人有機會停下腳步。"], ["H", "只是這樣？"], ["N", "還有和重要的人一起吃頓飯。"], ["H", "那今年呢？"], ["N", "今年很好。", "happy"]]], ["明年也要一起過。", [["N", "如果妳願意，我很樂意。"], ["H", "你怎麼每次都這麼客氣？"], ["N", "不是客氣，是尊重妳的想法。"], ["S", "他看著妳。"], ["N", "但我確實希望明年也能坐在妳對面。"]]]] },
    nye: { id: "gty_new_year_message", t: "新年的第一封訊息", bg: "f_river",
      l: [["S", "兩人沿著河岸慢慢散步，遠處傳來跨年活動的聲音。"], ["H", "你不喜歡人多的地方，怎麼會選這裡？"], ["N", "這裡可以看見煙火，也不至於太擁擠。"], ["H", "你真的很會安排。"], ["N", "只是先確認過環境。"], ["S", "倒數前，顧廷宇拿出手機。"], ["H", "你在做什麼？"], ["N", "想傳一封新年訊息給妳。"], ["H", "我不是就在你旁邊嗎？"], ["N", "有些話，想留下來。"], ["S", "午夜鐘聲響起，妳的手機收到訊息。"], ["N", "新年快樂。很高興今年有妳陪伴，也希望未來的日子，我們都能好好珍惜。"], ["S", "妳抬起頭。"], ["H", "我收到了。"], ["N", "那就好。"]],
      p: [["今年最讓你難忘的是什麼？", [["N", "有幾件工作上的事，也有一些私人時刻。"], ["H", "哪一件私人時刻？"], ["N", "第一次和妳一起出門的那天。"], ["H", "你還記得？"], ["N", "記得。"], ["N", "有些事情，不需要刻意提醒。"]]], ["新的一年，你有什麼期待？", [["N", "希望工作和生活都能取得更好的平衡。"], ["H", "那感情呢？"], ["N", "也一樣。"], ["S", "他伸手牽住妳。"], ["N", "希望我們都能自在地走下去。"]]]] },
  },
  linMoLi: {
    val: { id: "lm_valentine_party", t: "女生的巧克力派對", bg: "v_cafe",
      l: [["N", "{heroName}！妳終於來了！"], ["H", "妳怎麼買這麼多巧克力？"], ["N", "今天是情人節耶！就算沒有約會，也要好好過！"], ["H", "所以我們今天是巧克力派對？"], ["N", "沒錯！我還準備了交換禮物！"], ["H", "交換什麼？"], ["S", "林茉莉拿出一個包裝漂亮的小盒子。"], ["N", "這個是給妳的！"], ["H", "謝謝妳！"], ["N", "快拆！我想看妳喜不喜歡！"]],
      p: [["妳今年有收到巧克力嗎？", [["N", "有啊！工作人員和朋友都有送。"], ["H", "那妳收到最多的是誰送的？"], ["N", "這個不能說！"], ["H", "有秘密喔？"], ["N", "才不是！只是今天不想聊工作啦！", "frown"]]], ["下次我們自己做巧克力吧。", [["N", "好啊！"], ["H", "妳會做嗎？"], ["N", "可以學嘛！"], ["H", "那失敗怎麼辦？"], ["N", "失敗就自己吃掉！"]]]] },
    xmas: { id: "lm_christmas_gift", t: "聖誕交換禮物", bg: "f_market",
      l: [["N", "{heroName}！妳覺得這個好不好看？"], ["H", "很可愛啊。"], ["N", "那我們買一對吧！"], ["H", "又要買同款？"], ["N", "當然！聖誕節就是要有紀念品！"], ["S", "兩人挑好禮物後，坐在市集旁的休息區拆禮物。"], ["H", "妳送我的是什麼？"], ["N", "自己拆！"], ["S", "妳打開盒子，裡面是一個精緻的小飾品。"], ["H", "好漂亮！"], ["N", "我挑了好久耶！"], ["H", "謝謝妳。"], ["N", "我們每年都要交換禮物！"]],
      p: [["妳最喜歡聖誕節的什麼？", [["N", "燈飾、禮物、甜點！全部！"], ["H", "妳真的很喜歡節日。"], ["N", "因為平常工作很忙，節日就可以找理由好好玩啊！"]]], ["今年有什麼想實現的願望？", [["N", "希望工作順利，也希望可以多休息。"], ["H", "很實際耶。"], ["N", "還有，希望我們明年也可以一起出來玩！"]]]] },
    nye: { id: "lm_new_year_countdown", t: "一起倒數吧", bg: "f_square",
      l: [["N", "{heroName}！這邊！"], ["H", "妳怎麼找到這麼好的位置？"], ["N", "我提早來的！今天一定要拍到漂亮的煙火！"], ["H", "妳連跨年都在想拍照。"], ["N", "這可是重要紀念日！"], ["S", "倒數聲響起。"], ["N", "快！我們一起倒數！", "shock"], ["S", "兩人跟著人群一起喊出最後幾秒。"], ["S", "煙火綻放。"], ["N", "新年快樂！"], ["H", "新年快樂！"], ["N", "來！我們自拍一張！"]],
      p: [["今年有沒有什麼遺憾？", [["N", "有啊，有些想做的事情還沒完成。", "worry"], ["H", "那明年繼續努力。"], ["N", "嗯！妳也要喔！"], ["H", "當然。"], ["N", "那我們明年一起變得更厲害！"]]], ["明年也要當好朋友。", [["N", "這還用說嗎！"], ["H", "妳答應得好快。"], ["N", "因為這件事根本不用考慮啊！"], ["S", "她伸手抱了妳一下。"], ["N", "新的一年也要一起加油！"]]]] },
  },
  aBao: {
    val: { id: "ab_valentine_interview", t: "情人節專題採訪？", bg: "v_cafe",
      l: [["N", "{heroName}！今天有沒有什麼特別安排？"], ["H", "怎麼了？"], ["N", "情人節啊！我想做個街頭觀察專題！"], ["H", "所以你今天是來工作的？"], ["N", "一半工作，一半聊天！"], ["H", "那你想問什麼？"], ["S", "阿寶拿出筆記本。"], ["N", "請問這位小姐，妳認為情人節最重要的是什麼？"], ["H", "巧克力吧。"], ["N", "太普通了！", "shock"], ["H", "那你覺得呢？"], ["N", "當然是放假！"], ["H", "你這答案也太真實了。"]],
      p: [["你有送過巧克力嗎？", [["N", "有啊！以前送過朋友。"], ["H", "那有收到回禮嗎？"], ["N", "有！不過通常都是吃的。"], ["H", "那不是很好嗎？"], ["N", "很好啊！至少不會浪費！"]]], ["你今天有工作成果嗎？", [["N", "有！我拍了很多照片！"], ["H", "有拍到什麼有趣的嗎？"], ["N", "有一對情侶為了選哪家餐廳討論了半小時。"], ["H", "這也算新聞？"], ["N", "這叫真實生活觀察！"]]]] },
    xmas: { id: "ab_christmas_gift_game", t: "交換禮物大災難", bg: "f_market2",
      l: [["N", "{heroName}！今天我們來玩交換禮物！"], ["H", "你準備了什麼？"], ["N", "保密！"], ["H", "我有點擔心。"], ["N", "妳不要這麼不相信我！", "worry"], ["S", "交換禮物開始，妳拆開盒子，發現裡面是一個造型奇特的小擺飾。"], ["H", "這是什麼？"], ["N", "藝術品！"], ["H", "你確定？"], ["N", "我挑了很久耶！老闆說這個很有特色！"], ["H", "……謝謝你。"], ["N", "妳那個表情是什麼意思？", "worry"]],
      p: [["你到底為什麼選這個？", [["N", "因為第一眼看到就覺得很有趣！"], ["H", "所以你是憑感覺買的？"], ["N", "沒錯！送禮物最重要的就是心意！"], ["H", "那我下次也送你一個很有特色的。"], ["N", "好啊！我很期待！"]]], ["我們去拍聖誕照吧。", [["N", "這個我在行！"], ["S", "他拿出相機，找好角度。"], ["N", "來，笑一個！"], ["H", "你不要拍得太奇怪。"], ["N", "放心！交給專業的！"], ["S", "拍完後，阿寶把照片傳給妳。"], ["N", "這張不錯，記得收藏！"]]]] },
    nye: { id: "ab_new_year_recap", t: "年度回顧大作戰", bg: "f_square",
      l: [["N", "{heroName}！今天我們來做年度回顧！"], ["H", "你連跨年都要工作？"], ["N", "這不是工作，是生活紀錄！"], ["H", "那你想回顧什麼？"], ["N", "今年最開心的事、最糗的事、最想忘記的事！"], ["H", "你確定最後一個要公開？"], ["N", "放心！妳的部分我會保密！", "serious"], ["H", "這還差不多。"], ["S", "阿寶拿起手機，對著妳拍了一張照片。"], ["N", "好了，這張就是今年的最後一張照片！"]],
      p: [["今年你最難忘的事情是什麼？", [["N", "有一次追新聞追到迷路，最後還是靠路人指路才回去。", "worry"], ["H", "這也太糗了吧。"], ["N", "所以我才說是難忘的事！"], ["H", "那明年要小心一點。"], ["N", "知道啦！新的一年要更專業！"]]], ["明年有什麼目標？", [["N", "希望可以採訪到更多重要人物，拍到更好的照片！"], ["H", "聽起來很有企圖心。"], ["N", "那當然！還有一個目標。"], ["H", "什麼？"], ["N", "明年也要有時間跟朋友出來玩。", "serious"], ["H", "這個目標我支持。"]]]] },
  },
};
const FEST_AGAIN = {
  luChengQian: {
    xmas: [[["S", "聖誕樹還是去年那一棵，樹頂多了一顆新的星星。"], ["H", "你換了星星？"], ["N", "去年那顆有點歪。妳看了它好幾次。"], ["H", "我自己都不記得了。"], ["N", "我記得。……先坐下吧，今年的菜，比去年多一道。", "happy"]]],
    nye: [[["S", "還是那座觀景台。只是今年，他多帶了一條圍巾。"], ["N", "去年妳的手很冰。"], ["S", "倒數聲響起時，圍巾已經圍在妳的脖子上，妳的手也在他的口袋裡。"], ["N", "新年快樂。……我說到做到了。", "shy"], ["H", "那明年呢？"], ["N", "已經排好了。", "happy"]]] },
  jiangYiChen: {
    xmas: [[["S", "門鈴響起。這次站在門外的，是一隻戴著鹿角的亞特。"], ["N", "今年聖誕老人請假，派麋鹿來送貨！", "happy"], ["H", "去年的聖誕帽呢？"], ["N", "太多人戴了！麋鹿比較稀有！"], ["S", "他把鹿角摘下來，輕輕戴到妳的頭上，往後退了一步。"], ["N", "好，我今年的禮物收到了。", "shy"]]],
    nye: [[["S", "亞特比妳更早到河邊，手上拿著保溫瓶，還有兩個暖暖包。"], ["H", "你今年怎麼這麼早？"], ["N", "我拜託主辦單位讓我第一個唱！唱完就跑過來了！"], ["S", "他拿出去年那條圍巾，先圍好自己的一半，把另外一半舉得高高的。"], ["N", "這邊是妳的位子，我幫妳留好了！", "happy"], ["H", "去年還喘得說不出話呢。"], ["N", "所以今年，我要慢慢地跟妳一起倒數。", "shy"]]] },
  shenYao: {
    xmas: [[["S", "沈曜把去年那棵小聖誕樹從紙箱裡拿出來，擺回原來的位置。"], ["H", "它看起來有點孤單，再買一些吊飾好不好？"], ["N", "一袋。不能再多了。"], ["H", "你剛才不是還說不用嗎？"], ["S", "他已經拿起外套，站在門口了。"], ["N", "快點。店九點關門。", "happy"]]],
    nye: [[["S", "工作室的燈還亮著，控制台卻已經關了。"], ["H", "今年沒有要趕的歌嗎？"], ["N", "有。昨天寫完了。"], ["N", "去年讓妳等到半夜。今年不想。"], ["S", "他放了一首很慢的歌，朝妳伸出手。"], ["N", "……不會踩到妳的。我練過了。", "shy"]]] },
  guTingYu: {
    xmas: [[["S", "還是那間餐廳，還是靠窗的位置。妳的座位上，放著一份沒有署名的禮物。"], ["H", "是你送的？"], ["N", "妳可以先猜。"], ["H", "你一露出這種表情，就一定是你。"], ["N", "被妳發現了。", "happy"], ["N", "我想了很久，該怎麼做才不會只是重複去年。後來發現，和妳一起，就不會。"]]],
    nye: [[["S", "河岸的風比去年更冷一點。離倒數還有三分鐘，妳的手機先響了。"], ["H", "今年提早傳了？"], ["N", "去年十二點，訊號不太穩定。今年我做了準備。"], ["S", "訊息只有一句話：「今年所有的事情裡，我最慶幸的是妳。」"], ["H", "我可以現在就回覆嗎？"], ["N", "可以。不過，我想先聽妳親口說。"]]] },
  linMoLi: {
    val: [[["S", "甜點店的桌上，這次只放了一個大盒子。"], ["N", "我學會做巧克力了！……大概吧！"], ["H", "為什麼它又方又圓的？"], ["N", "這叫抽象派！"], ["S", "妳們一人咬了一口，安靜了三秒。"], ["N", "……明年還是用買的好了。", "worry"], ["H", "我覺得很好吃啊。"], ["N", "騙人！妳已經喝了三杯水！", "frown"]],
      [["N", "今年是巧克力鍋！絕對不會失敗！"], ["H", "為什麼旁邊有小黃瓜？"], ["N", "猜拳輸的人，要吃小黃瓜沾巧克力！"], ["S", "她連輸了三次，每一次都吃得很認真。"], ["N", "其實……還滿好吃的耶。妳要不要也輸一次？", "shock"]]],
    xmas: [[["N", "今年的規則是，禮物不能超過一百塊！"], ["H", "為什麼？"], ["N", "這樣才要動腦筋呀！"], ["S", "妳拆開她的禮物，是一張手寫的「陪妳一整天券」，沒有寫期限。"], ["H", "這個超過一百塊了吧。"], ["N", "不行嗎？那……算九十九塊！"]],
      [["S", "聖誕市集的燈一亮，林茉莉就脫下一隻手套，塞到妳手裡。"], ["N", "一人一隻！這樣另一隻手才可以牽著走！"], ["H", "這就是今年的禮物？"], ["N", "這是前菜！真正的禮物是，我排到兩天假了！我們去看海，好不好？"]]],
    nye: [[["N", "今年的位置比去年更好！我中午就來了！"], ["H", "中午？！"], ["N", "我帶了野餐墊、熱可可，還有一本數獨！"], ["S", "倒數結束，她才發現手機拿反了，整段影片都是她自己的下巴。"], ["N", "……沒關係！今年的下巴，也很有紀念價值！", "worry"]],
      [["S", "今年，林茉莉沒有拿出手機。"], ["H", "不拍煙火嗎？"], ["N", "嗯。前兩年都忙著看螢幕，今年我想用眼睛看。"], ["S", "煙火亮起時，她轉過頭來，笑得比煙火還早一步。"], ["N", "新年快樂！這一年有妳在，真好！"]]] },
  aBao: {
    val: [[["N", "今年的專題升級了！「情人節，路邊的狗都在做什麼？」"], ["H", "結果呢？"], ["N", "都在睡覺。"], ["H", "那不是跟平常一樣嗎？"], ["N", "對！所以結論是，幸福就是跟平常一樣！"], ["S", "他把一顆巧克力放到妳手上，包裝紙上寫著：「受訪費」。"]],
      [["N", "今天換妳採訪我！快問！問什麼都可以！"], ["H", "請問這位先生，情人節最重要的是什麼？"], ["S", "阿寶難得想了很久。"], ["N", "有人可以一起吃飯。", "serious"], ["N", "……放假第二！"]]],
    xmas: [[["S", "妳拆開盒子。是去年那個奇怪擺飾的……另一個。"], ["H", "為什麼還有一個？"], ["N", "老闆說它們是一對！分開賣太可憐了！"], ["H", "所以你去年就知道？"], ["N", "去年我的錢，只夠買一個嘛。", "worry"], ["S", "兩個擺飾靠在一起，剛好拼成一個歪歪的笑臉。"]],
      [["N", "今年換我先拆！"], ["S", "妳送給他的，是一卷包得很仔細的底片。"], ["N", "底片？！這個現在很難買耶！", "shock"], ["H", "聽說重要的照片，要用底片拍。"], ["N", "……那第一張，要拍送底片的人。", "serious"], ["S", "喀嚓。這一次，他沒有喊三二一。"]]],
    nye: [[["N", "年度回顧大作戰，第二季！"], ["H", "今年最糗的事是什麼？"], ["N", "跟拍跟了一整個下午，才發現跟錯人。", "worry"], ["H", "後來呢？"], ["N", "對方請我喝了一杯茶，還問我要不要轉行。"], ["S", "倒數開始，他把鏡頭轉過來，拍了一張兩個人的合照。"], ["N", "好！今年的最後一張，也是跟妳！"]],
      [["N", "今年的年度回顧，我全部洗成照片了！"], ["S", "厚厚一疊，有城市、有貓、有陌生人的背影。最後一張，是空白的相紙。"], ["H", "這張怎麼是白的？"], ["N", "因為還沒發生啊。明年的，先預約給朋友。", "serious"], ["S", "煙火在頭頂散開。他把那張白色的相紙，放進了妳的口袋。"]]] }
};
// 邀約訊息與答覆
const FEST_ASK = {
  luChengQian: { val: "情人節那天，方便來一趟嗎？有東西想給妳。", xmas: "聖誕節那天，我把晚上留下來了。晚餐我來準備。", nye: "跨年那晚，有個地方看得到整座城市。一起去？", yes: "好。那天見。", no: "沒關係。妳好好過，就好。" },
  jiangYiChen: { val: "情人節那天下班後不准跑！有驚喜！……啊，我是不是說出來了？", xmas: "聖誕節在家等我！會有人去敲門喔！先說好，不是快遞！", nye: "跨年那天我有活動，可是我一收工就去找妳！我們一起去河邊看煙火，好不好？", yes: "耶！我已經開始倒數了！", no: "好吧……那妳要記得想我一下下！" },
  shenYao: { val: "情人節那天我會提早收工。妳有空的話，過來。", xmas: "妳上次說想買聖誕樹。聖誕節那天，我陪妳去挑。", nye: "跨年那晚我在工作室。……妳要來的話，門沒鎖。", yes: "嗯。別遲到。", no: "嗯。那就改天。" },
  guTingYu: { val: "情人節的晚餐，我訂好了位子。只差妳點頭。", xmas: "聖誕節那天，我把晚上空下來了。想請妳吃頓飯。", nye: "跨年那晚，想找妳到河岸走走。那裡安靜，也看得到煙火。", yes: "謝謝。那天，我會去接妳。", no: "我明白。那天也祝妳愉快。" },
  linMoLi: { val: "情人節！女生限定的巧克力派對！妳一定要來！", xmas: "聖誕市集開了！我們去交換禮物，好不好？", nye: "跨年我會先去占位子！妳只要負責出現就好！", yes: "太好了！我現在就開始準備！", no: "好～那妳要拍照給我看喔！" },
  aBao: { val: "情人節有空嗎？我有一個超有深度的專題，需要妳幫忙！", xmas: "聖誕節來交換禮物吧！我的已經準備好了，妳絕對猜不到！", nye: "跨年要不要一起做年度回顧？我保證，妳的部分不外流！", yes: "收到！不見不散！", no: "了解！那我幫妳把好玩的拍下來！" }
};
/* ---------- 節日限定事件：曖昧階段 ----------
 * 還沒交往、正在曖昧的男主角也會來約。劇本另外寫，填好才會啟用：ask 邀約訊息（一則一句）、yes／no 女主角的回覆＋他的回應、l 正文、p 兩個選項（格式同 FESTIVALS）
 * 每位角色每個節日只演一次；圖放 DAY_CG 的「節日_角色_g」，檔名 cg_day_（sy／gt／hr／at）_（xmas／val／nye）_flirt.jpg */
const FEST_FLIRT = {
  shenYao: {
    xmas: { id: "sy_flirt_xmas", t: "控制台上的小燈", bg: "f_studio",
      ask: ["聖誕節那天我會在工作室。", "有一段合音，想請妳幫忙聽。", "有空就過來。"],
      yes: ["好啊，我帶點喝的過去。", "不用買太多。", "工作室暖氣不太夠，穿暖一點。"], no: ["那天我有安排，可能沒辦法過去。", "知道了。排好了就別趕。", "合音我先處理，有空再給妳聽。"],
      l: [["S", "妳推開工作室的門，手裡提著兩杯熱可可。"], ["H", "聖誕快樂！我沒有買太多吧？"], ["N", "兩杯。勉強算有聽話。"], ["N", "先放桌上，離控制台遠一點。"], ["S", "妳放好熱可可，轉過身，看見控制台邊緣繞著一圈暖黃色小燈。"], ["H", "等等！這串燈是你布置的？"], ["N", "不是。上一組客人留下的。", "shy"], ["H", "上一組客人還真有品味。"], ["N", "……嗯。"], ["H", "那包裝袋怎麼還在垃圾桶裡？"], ["S", "沈曜伸出腳，把垃圾桶往桌子底下推。"], ["N", "妳是來聽合音，還是來查案？", "frown"], ["H", "我只是想知道，你是不是偷偷過節。"], ["N", "我只是覺得工作室太暗。"], ["H", "所以真的是你布置的嘛！"], ["N", "……聽合音。", "shy"], ["S", "他打開檔案。螢幕上的合音軌，早就完整錄好了。"], ["H", "這段不是上次就完成了嗎？"], ["N", "想確認妳有沒有聽出問題。"], ["H", "所以今天是聽力測驗？"], ["N", "現在才發現，也不算太晚。", "happy"]],
      p: [["那就陪你再聽一次", [["S", "妳拉過椅子，在他旁邊坐下。"], ["N", "椅子那麼多，偏偏挑這張？"], ["H", "這張離喇叭最近呀。"], ["S", "沈曜沒有把自己的椅子移開，只把音量調低了一格。"], ["H", "怎麼變小聲了？"], ["N", "這樣，妳講話我也聽得到。", "shy"], ["H", "你剛剛說什麼？"], ["N", "我說音量剛好。"]]], ["這串燈可以送我嗎？", [["N", "不行。"], ["H", "拒絕得也太快了吧！"], ["N", "妳帶走了，這裡就沒有了。"], ["H", "可是我想常常看到它。"], ["N", "……誰說不准妳再來？", "shy"], ["S", "他拿起熱可可，低頭喝了一大口。"], ["N", "燙。", "frown"], ["H", "我還沒提醒你呢。"], ["N", "妳現在可以提醒了。"]]]] },
    val: { id: "sy_flirt_val", t: "水母的拍子", bg: "g_aquarium",
      ask: ["情人節那天下午有空嗎？", "我在寫一首跟海有關的歌，要去水族館找感覺。", "一個人去，有點奇怪。"],
      yes: ["好啊，幾點見？", "三點。水族館門口。", "裡面冷氣很強，帶件外套。"], no: ["那天有工作，可能沒辦法。", "知道了。工作先處理。", "我錄一段水聲，晚點傳給妳。"],
      l: [["S", "情人節的水族館，到處都是手牽手的情侶。沈曜站在門口，手裡拿著兩張票。"], ["H", "你先買好啦？多少錢，我給你。"], ["N", "不用。"], ["H", "咦，這上面寫的是「情侶套票」耶。"], ["N", "……比較便宜。", "shy"], ["H", "便宜多少？"], ["N", "二十塊。"], ["S", "他收起票，快步走進館裡。妳忍著笑，跟了上去。"], ["S", "大家都去看企鵝了，水母區很安靜。藍色的燈光裡，水母一張一合，慢慢地往上飄。"], ["H", "好漂亮。牠們在想什麼呀？"], ["N", "什麼都沒想。水母沒有大腦，也沒有心臟。"], ["H", "沒有心臟？那牠們就不會緊張了。"], ["N", "……嗯。真好。", "shy"], ["S", "他看著水母，手指在欄杆上輕輕敲了起來。一下，又一下，剛好跟著水母的動作。"], ["H", "你在打拍子？"], ["N", "一分鐘四十下左右。那首歌，可以用這個速度。"], ["H", "我也要試試看。"], ["S", "妳把手放上欄杆，跟著他一起敲。兩個人的指尖，只隔著一點點距離。"], ["N", "太快了。慢一點。"], ["H", "這樣？"], ["N", "嗯。……很準。", "happy"]],
      p: [["那你的心跳，現在是幾拍？", [["S", "敲著欄杆的手指，忽然停了下來。"], ["N", "……沒有在數。", "shy"], ["H", "那我幫你數？"], ["N", "不用。"], ["N", "會數錯。太快了。", "shy"], ["H", "你剛剛說什麼？"], ["N", "我說水母。"], ["H", "水母不是很慢嗎？"], ["N", "……看水母。", "shy"]]], ["我們再逛一圈好不好？", [["N", "不是都看過了？"], ["H", "還沒看夠嘛。"], ["N", "……那走慢一點。", "happy"], ["S", "走出水族館的時候，天已經黑了。沈曜把兩張票根疊好，小心地收進皮夾裡。"], ["H", "你要留著票根呀？"], ["N", "要報帳。"], ["H", "情侶套票也可以報帳嗎？"], ["S", "沈曜的動作停了一下。"], ["N", "……那就不報了。", "shy"]]]] },
    nye: { id: "sy_flirt_nye", t: "頂樓的煙火", bg: "g_roof",
      ask: ["跨年那晚，工作室頂樓看得到煙火。", "樓下太吵。", "妳要不要過來？"],
      yes: ["好啊，我帶外套。", "帶厚一點的。", "頂樓風大，別只穿好看的。"], no: ["跨年我有安排，這次不過去了。", "嗯。人多的地方，手機收好。", "新年快樂。先說也一樣。"],
      l: [["S", "頂樓的鐵門有點重。沈曜先推開門，等妳走出來。"], ["H", "哇！這裡看得到整條河。"], ["N", "煙火會從那個方向放。"], ["H", "你以前也都在這裡看嗎？"], ["N", "沒有。以前這個時間都在工作。"], ["H", "那今年怎麼有空？"], ["N", "……檔案剛好輸出完了。"], ["S", "一陣風吹過來，妳縮了縮脖子。"], ["N", "外套呢？", "frown"], ["H", "有帶。可是我放在樓下沙發上了……"], ["N", "帶來放在樓下，有什麼用。"], ["S", "他脫下自己的外套，披到妳肩上，又遞給妳一個保溫瓶。"], ["H", "你還準備了熱水？"], ["N", "妳上次錄音四個小時，只喝了兩口。"], ["S", "遠處的倒數聲結束，第一朵煙火升上夜空。"], ["H", "新年快樂，沈曜！"], ["N", "新年快樂。", "happy"], ["S", "他沒有看煙火。煙火聲響起時，他看著妳，低聲說了另一句話。"], ["H", "你剛剛說什麼？"], ["N", "沒什麼。", "shy"], ["H", "我明明看到你嘴巴在動。"], ["N", "妳不是在看煙火嗎。", "shy"]],
      p: [["再說一次嘛", [["N", "不要。"], ["H", "就一次！"], ["N", "好話不說第二次。"], ["H", "所以真的是好話？"], ["S", "沈曜轉頭看向河面，耳朵有點紅。"], ["N", "……看煙火。", "shy"], ["H", "你轉移話題的技術很差耶。"]]], ["那我也說一句", [["H", "我也有一句話想說。"], ["N", "說。"], ["H", "等煙火放完再告訴你。"], ["S", "沈曜看了妳一眼，沒有催促。"], ["N", "……好。我等。"], ["H", "你不問我要說什麼？"], ["N", "問了，妳就會故意不說。", "happy"]]]] },
  },
  guTingYu: {
    xmas: { id: "gt_flirt_xmas", t: "散場後的聖誕樹", bg: "g_lobby",
      ask: ["聖誕節公司有一場晚會。", "結束後，方便為我多留十分鐘嗎？", "有一份東西，想親自交給妳。"],
      yes: ["好啊，我會留下來。", "謝謝。晚會結束後，我在大廳等妳。", "如果累了，也不必勉強。"], no: ["晚會結束後我還有安排，可能不能留下來。", "明白。那就照妳原本的計畫。", "東西我改天再交給妳，不急。"],
      l: [["S", "晚會散場了，大廳裡只剩下一棵還亮著的聖誕樹。"], ["N", "辛苦了。今天和很多人說話，累了嗎？"], ["H", "還好，大家都很親切，公司還送了禮物！"], ["S", "妳舉起紙袋，裡面是一個印著公司標誌的馬克杯。"], ["N", "杯子還喜歡嗎？"], ["H", "很實用。每個人都一樣，對吧？"], ["N", "是的。採購部挑了三個星期。", "happy"], ["S", "顧廷宇從西裝內袋裡，拿出一個綁著銀色緞帶的小盒子。"], ["N", "這一份，是另外準備的。"], ["H", "也是公司的禮物？"], ["N", "不是。這一份不走公司的帳。"], ["S", "妳打開盒子。裡面是一支鋼筆，筆蓋上刻著一顆小星星。"], ["H", "好漂亮！怎麼會想到送我筆？"], ["N", "上次簽合約，妳的筆寫到一半沒水了。"], ["H", "你還記得！那次真的很尷尬。"], ["N", "妳甩了三次，還很鎮定地向我借筆。", "happy"], ["H", "可以不要記得這麼清楚嗎？"], ["N", "恐怕有點困難。"]],
      p: [["那我要用它簽什麼好？", [["N", "簽什麼都可以。只有一個建議。"], ["H", "什麼建議？"], ["N", "先把內容看完，再簽名。"], ["H", "這是老闆的建議嗎？"], ["N", "今天晚上，不是。"], ["H", "那是什麼身分的建議？"], ["S", "顧廷宇低頭，把散開的緞帶慢慢繞好，放回妳手裡。"], ["N", "一個希望妳少吃點虧的人。", "happy"]]], ["可是我沒有準備你的禮物", [["N", "妳願意留下來，就很夠了。"], ["H", "不行，這樣不公平。"], ["S", "妳想了想，把紙袋裡的馬克杯拿出來，遞給他。"], ["H", "這個送你！"], ["N", "公司發的杯子，我也有一個。"], ["H", "那不一樣，這個是我送的。"], ["N", "妳說得對。那我用這一個。", "happy"], ["H", "不可以收進櫃子裡喔。"], ["N", "放心。明天就會在我桌上。"]]]] },
    val: { id: "gt_flirt_val", t: "順路買的花", bg: "g_florist",
      ask: ["情人節傍晚，我會到妳公司附近。", "方便見個面嗎？", "不會耽誤妳太久。"],
      yes: ["好啊，我忙完就過去。", "不必趕時間。", "我在街角的花店門口等妳。"], no: ["那天工作排得比較滿，可能抽不出時間。", "明白，工作優先。", "祝妳那天順利，改天再見。"],
      l: [["S", "傍晚的街角，花店門口擺著一桶一桶的鮮花。"], ["H", "顧總！等很久了嗎？"], ["N", "剛到。工作還順利嗎？"], ["H", "順利！你今天來這附近開會？"], ["N", "沒有，只是順路。"], ["H", "你的公司不是在城市的另一邊嗎？"], ["N", "是的。所以這條路，稍微長了一點。", "happy"], ["S", "他走到花桶前，挑了一小束白色鬱金香，請店員包好。"], ["N", "這個，給妳。"], ["H", "謝謝！今天大家都在買玫瑰，你怎麼選這個？"], ["N", "玫瑰的意思太明確，我不想讓妳有壓力。"], ["H", "那鬱金香呢？"], ["N", "它會慢慢開，不用急著看懂。"], ["S", "妳低頭聞了聞，花苞還沒有完全打開。"], ["H", "我要怎麼照顧它？"], ["N", "每天換水，放在涼爽的地方。莖的底部，斜斜剪掉一點。"], ["H", "你記得真清楚。"], ["N", "店員說了五分鐘，我不好意思只記一半。"], ["H", "為了一束花，這麼認真？"], ["N", "既然是送給妳的，就應該問清楚。", "happy"]],
      p: [["那我每天跟你回報", [["N", "每天？"], ["H", "對啊，開了多少，我拍照給你看。"], ["N", "那麼，我每天會把那段時間空下來。"], ["H", "看一張照片，不用特地空時間啦。"], ["S", "他停了一下，替妳把花紙的折角整理好。"], ["N", "照片很快就看完了。"], ["N", "回覆妳，我想慢慢來。", "happy"]]], ["你還有空的話，走一段？", [["N", "我七點原本有一個會議。"], ["H", "那你快回去吧，別耽誤工作！"], ["S", "顧廷宇看了一眼手錶，拿出手機，傳了一則訊息。"], ["N", "會議改到明天了。"], ["H", "這麼臨時也可以？"], ["N", "偶爾一次，大家會很高興的。", "happy"], ["H", "那就走吧！"], ["S", "他走到靠車道的那一側，配合著妳的步伐。"]]]] },
    nye: { id: "gt_flirt_nye", t: "窗邊的兩杯茶", bg: "g_office",
      ask: ["跨年那晚，我會留在辦公室。", "這裡看得到煙火，也準備了熱茶。", "想邀請妳一起。"],
      yes: ["好啊，我忙完就過去。", "好的。到了告訴我，我下樓接妳。", "結束後會很晚，我送妳回去。"], no: ["跨年我已經有安排了。", "明白。那就祝妳玩得開心。", "回程人多，請留意安全。"],
      l: [["S", "整層樓都暗了，只有他的辦公室還亮著一盞檯燈。"], ["N", "外面很冷吧？茶剛泡好。"], ["H", "謝謝。你今天還在工作？"], ["N", "原本打算把年度報表看完。"], ["S", "桌上的報表攤開著，停在第一頁。"], ["H", "你幾點開始看的？"], ["N", "八點。"], ["H", "現在十一點半了耶。三個半小時，只看一頁？"], ["N", "今天比較容易分心。"], ["H", "報表有這麼難看嗎？"], ["N", "報表沒有問題。是我一直在看時間。", "happy"], ["S", "你們站在窗邊喝茶聊天，直到遠處傳來倒數的聲音。"], ["H", "快看！那邊有煙火！"], ["N", "嗯，看到了。"], ["S", "妳轉過頭，才發現他正透過玻璃，看著妳的倒影。"], ["H", "……你到底有沒有在看煙火？"], ["N", "有。只是這個角度，也看得到妳。"], ["H", "顧總，你今天講話有點不一樣。"], ["N", "今晚沒有其他人，可以不用叫我顧總。"], ["H", "那我要叫什麼？"]],
      p: [["那……廷宇？", [["S", "顧廷宇拿著茶杯的手，停了一下。"], ["N", "嗯。"], ["H", "只有嗯？我還以為你會嚇一跳。"], ["N", "有。只是我不太容易看出來。", "happy"], ["H", "那我以後可以繼續這樣叫嗎？"], ["N", "如果妳願意，我會很高興。"], ["S", "他低頭喝了一口茶，杯子早就空了。"], ["H", "茶喝完了耶。"], ["N", "……我再去泡一壺。"]]], ["我還是叫顧總好了", [["N", "當然可以，不必勉強。"], ["H", "你真的不介意？"], ["N", "有一點遺憾。不過不急。"], ["H", "那我下次再試試看。"], ["S", "窗外又亮起一片煙火。"], ["N", "新年快樂，{heroName}。", "happy"], ["H", "……你怎麼就叫得這麼自然！"], ["N", "因為這一句，我準備得比較久。"]]]] },
  },
  luChengQian: {
    xmas: { id: "hr_flirt_xmas", t: "片場的雪", bg: "g_set",
      ask: ["聖誕節那天，我有夜戲。", "收工後，片場會安靜一點。", "妳想來看看嗎？"],
      yes: ["好，我會穿厚一點。", "再帶圍巾。", "那裡比外面冷。"], no: ["那天可能沒辦法過去，祝你拍攝順利。", "好。妳早點休息。", "不用等我收工。"],
      l: [["S", "導演喊了收工，工作人員開始收拾器材。"], ["N", "等很久了？"], ["H", "沒有，我看得很入迷。最後那場戲真的好難過。"], ["N", "那就好。"], ["H", "難過還好？"], ["N", "表示我沒有演壞。", "happy"], ["S", "他撐開一把黑色的長傘，走到妳身邊。"], ["H", "又沒有下雨，為什麼要撐傘？"], ["S", "他朝遠處的工作人員點了點頭。造雪機又轉了起來。"], ["H", "下雪了！"], ["N", "我請他們多開五分鐘。"], ["S", "白色的雪慢慢飄下。傘幾乎都在妳這邊，他的肩膀積了一層白。"], ["H", "你那邊都是雪耶。"], ["N", "沒關係，是假的。"], ["H", "假的也會沾在衣服上呀。"], ["N", "我在雪裡演過很多場戲。該說什麼，都有人寫好。"], ["H", "那現在呢？"], ["N", "現在沒有劇本。"], ["S", "他安靜了一會兒，才再開口。"], ["N", "聖誕快樂。……我想了很久，只想到這一句。", "shy"]],
      p: [["這句就很好了", [["N", "會不會太短？"], ["H", "不會，你說得很認真。"], ["N", "我練習過。"], ["H", "練習這四個字？"], ["N", "嗯。在車上，說了幾次。", "shy"], ["S", "造雪機停了，最後幾片雪落在妳的頭髮上。"], ["N", "別動。沾到了。"], ["S", "他伸出手，很輕地替妳拂掉那片雪。"]]], ["把傘推回他那邊", [["S", "妳握住傘柄，往他那邊推了一點。"], ["H", "這樣才公平。"], ["N", "妳會淋到。"], ["H", "你剛剛說是假的，沒關係呀。"], ["S", "韓瑞俊看著妳，安靜了幾秒。"], ["N", "被妳記住了。", "laugh"], ["H", "你說過的話，我都有在聽。"], ["S", "他往妳這邊站近一步。這樣，兩個人就都在傘下了。"]]]] },
    val: { id: "hr_flirt_val", t: "兩張電影票", bg: "g_cinema",
      ask: ["情人節那天，老電影院有重映。", "我買了兩張票。", "妳有空嗎？"],
      yes: ["好啊，幾點開始？", "七點半。", "我在售票口旁邊等妳。"], no: ["那天我有安排，這次不能去了。", "沒關係。電影還會再播。", "下次有合適的場次，再問妳。"],
      l: [["S", "老電影院的招牌亮著，售票口前沒有什麼人。"], ["S", "韓瑞俊戴著黑框眼鏡，站在海報旁邊。"], ["H", "你幹嘛戴眼鏡？"], ["N", "偽裝。"], ["H", "可是我一眼就認出你了耶。"], ["N", "……妳不算。", "shy"], ["H", "那有別人認出你嗎？"], ["N", "有。售票員說，我長得很像韓瑞俊。"], ["H", "才第一關就失敗了！那你怎麼回答？"], ["N", "我說，常有人這樣講。", "happy"], ["H", "哈哈！然後呢？"], ["N", "她說，本人比較高。", "frown"], ["H", "對了，今天是看你演的電影嗎？"], ["N", "不是。今天不想看見自己。", "happy"], ["S", "他拿出兩張紙本電影票，把其中一張遞給妳。"], ["H", "現在還有這種票，好可愛！"], ["N", "可以留著。"], ["H", "這部在演什麼？"], ["N", "一個人，等另一個人回家。"], ["H", "就這樣？"], ["N", "就這樣。小時候，我在這裡看哭了。"], ["H", "真的？你也會哭？"], ["N", "那是我第一次在電影院哭。"], ["N", "出來以後，我跟我媽說，是爆米花太鹹。"], ["H", "哈哈，這個藉口好爛。"], ["N", "她相信了。", "laugh"], ["S", "他看了看手上的票，又看向妳。"], ["N", "這件事，我沒有跟別人說過。"]],
      p: [["那我們買甜的爆米花", [["N", "為什麼？"], ["H", "這樣你哭了，就不能怪它太鹹。"], ["N", "……我現在不會哭了。"], ["S", "電影演到一半，妳聽見身旁傳來很輕的吸鼻聲。"], ["H", "韓瑞俊？"], ["N", "冷氣有點強。", "shy"], ["H", "我還沒問你怎麼了耶。"], ["S", "他沒有回答，只是摘下眼鏡，擦了擦鏡片。"], ["H", "偽裝用的眼鏡，也會起霧喔？"], ["N", "……會。", "shy"]]], ["謝謝你告訴我", [["N", "嗯。"], ["H", "我會幫你保密。"], ["N", "不用保密。只是一直沒有遇到想說的人。"], ["H", "……你這樣說，我會不知道怎麼回答。"], ["N", "不用回答。", "shy"], ["S", "他把電影票收進大衣口袋。"], ["N", "快開始了。走吧。"], ["H", "好，今天不准再用爆米花當藉口。"], ["N", "……我盡量。", "happy"]]]] },
    nye: { id: "hr_flirt_nye", t: "海堤上的仙女棒", bg: "g_pier",
      ask: ["跨年那晚，市區應該很熱鬧。", "我想去海邊走走。", "妳要一起嗎？"],
      yes: ["好啊，我帶熱水。", "我帶手套。", "海邊風大，穿厚一點。"], no: ["跨年那天我已經有安排了。", "好。那就照妳的計畫。", "外面很冷，回家路上小心。"],
      l: [["S", "海堤上很安靜，遠處的城市亮成一條線。"], ["H", "這裡真的好安靜。"], ["N", "會不會太無聊？"], ["H", "不會。只是這裡看不到煙火吧？"], ["N", "看不到。所以我帶了這個。"], ["S", "他從大衣口袋裡，拿出一包仙女棒。"], ["H", "影帝也會去便利商店買仙女棒？"], ["N", "店員問我，要不要加購飲料。"], ["H", "結果呢？"], ["N", "……不好意思拒絕，買了兩瓶。", "shy"], ["S", "海風很大，妳手上那枝仙女棒，怎麼點都點不著。"], ["N", "過來一點。"], ["S", "他用手擋住風，先點亮自己那枝，再靠過來碰了碰妳的。火花亮了。"], ["H", "點著了！"], ["N", "嗯。"], ["H", "你怎麼一直看我？看火花啦。"], ["N", "都看得到。", "shy"], ["S", "仙女棒一枝一枝燒完。手機跳到十二點，遠處傳來歡呼聲。"], ["N", "新年快樂。", "happy"], ["H", "新年快樂！啊，只剩最後一枝了。"]],
      p: [["最後一枝一起點", [["S", "你們一起握著仙女棒的握柄，手指差一點就碰到。"], ["H", "要許願嗎？"], ["N", "這個也可以許願？"], ["H", "今天可以。"], ["S", "他閉上眼睛，很快又睜開。"], ["H", "這麼快？你許了什麼？"], ["N", "很簡單的事。想過很多次了。"], ["H", "不能告訴我嗎？"], ["N", "先保密。", "happy"]]], ["留到明年再點吧", [["N", "好。"], ["H", "你答應得好快。"], ["N", "我也想留著。"], ["S", "他把最後一枝仙女棒包好，放進大衣內袋。"], ["H", "會不會放到受潮？"], ["N", "我會收好。"], ["H", "那明年要記得拿出來喔。"], ["N", "我會記得。妳也要記得。", "shy"]]]] },
  },
  jiangYiChen: {
    xmas: { id: "at_flirt_xmas", t: "不准放手的溜冰場", bg: "g_rink",
      ask: ["聖誕節要不要去溜冰！", "我超會溜的！", "保證不會讓妳跌倒！"],
      yes: ["好啊，我想去試試看。", "太好了！記得戴手套！", "跌倒的話……不是，妳一定不會跌倒！"], no: ["那天我有安排，可能沒辦法去。", "嗚，好吧！那妳要玩得開心！", "我先去練習，下次再溜給妳看！"],
      l: [["S", "溜冰場旁的聖誕樹好高，彩色的燈映在冰面上。"], ["N", "來！跟著我，重心放低，然後——"], ["S", "話還沒說完，亞特腳下一滑，坐到了冰上。"], ["H", "你不是說超會溜嗎？"], ["N", "我這是……示範錯誤動作！", "shy"], ["H", "示範得很有說服力。"], ["N", "謝謝！我可是專業的！", "happy"], ["S", "他拍拍褲子站起來，朝妳伸出兩隻手。"], ["N", "換妳！抓著我！"], ["H", "你確定站穩了？"], ["N", "確定！這次真的！"], ["S", "妳剛踏上冰面，腳就往前滑了出去。"], ["H", "哇！等一下！"], ["N", "抓到了！", "happy"], ["S", "他倒著滑，兩隻手緊緊牽著妳，慢慢往前。"], ["H", "不要放手喔！"], ["N", "不會放！這是安全規定第一條，手不可以放！"], ["H", "入口的牌子上沒有這條啊。"], ["N", "那是內部規定！"], ["H", "誰訂的？"], ["N", "……我剛剛訂的。", "shy"]],
      p: [["那第二條是什麼？", [["N", "第二條，要溜滿一個小時！"], ["H", "第三條呢？"], ["N", "溜完要一起喝熱巧克力！", "happy"], ["H", "這根本是你想做的事吧。"], ["N", "被發現了！", "shy"], ["S", "他低頭看了一眼。你們的手，還牽在一起。"], ["N", "不過第一條，是認真的。", "serious"]]], ["我好像會溜了，放手看看", [["N", "咦？這麼快？"], ["H", "你先放一隻手就好。"], ["S", "他慢慢鬆開一隻手，另一隻卻還握著。"], ["H", "亞特，還有一隻。"], ["N", "我知道！我在做心理準備！"], ["H", "要自己溜的是我，你準備什麼？"], ["N", "……就是，有點捨不得嘛。", "shy"], ["S", "他終於放開手，下一秒自己先滑倒，又坐回冰上。"], ["H", "看來還是要有人牽著你耶。"], ["N", "我同意！非常同意！", "happy"]]]] },
    val: { id: "at_flirt_val", t: "失敗的手作巧克力", bg: "g_practice",
      ask: ["情人節那天，可以來練習室一下嗎！", "我有東西要……沒事！", "總之，妳有空嗎？"],
      yes: ["好啊，我會過去。", "耶！那天不要吃太飽！", "啊，當我沒說！"], no: ["那天我有安排，可能沒辦法過去。", "沒關係！妳先忙！", "那我先……練舞！對，練舞！"],
      l: [["S", "練習室的音樂關著。亞特坐在地板上，背後藏著一個盒子。"], ["H", "你手指怎麼了？貼這麼多 OK 繃。"], ["N", "這個？造型！最近很流行！"], ["H", "上面是小熊耶。"], ["N", "小熊今年很紅的！", "shy"], ["S", "妳在他對面坐下，指了指他身後的鏡子。"], ["H", "背後的盒子，鏡子裡都看得到喔。"], ["S", "亞特回頭看了一眼，整張臉紅了起來。"], ["N", "……妳先答應，不可以笑！", "shy"], ["H", "好，我保證不笑。"], ["S", "盒子打開了。裡面的愛心巧克力有大有小，沒有兩顆一模一樣。"], ["H", "哇，全部都是愛心！"], ["N", "有一顆歪掉了……妳不要找！", "frown"], ["S", "妳拿起一顆愛心，湊到他面前。亞特立刻用雙手遮住臉。"], ["H", "是這顆嗎？"], ["N", "就是那顆！它融化過一次！", "shy"], ["H", "都是你自己做的？"], ["N", "嗯。做了一整個晚上，還做了兩批。"], ["N", "現在廚房禁止我進入了。"], ["S", "妳忍著笑，把那顆放進嘴裡。"]],
      p: [["好吃耶！我要再吃一顆", [["N", "真的？！", "happy"], ["S", "妳拿起第二顆，亞特整個人坐直了。"], ["N", "妳不是在安慰我吧？"], ["H", "安慰你的話，我只會吃一顆。"], ["S", "他突然安靜下來，把盒子往妳面前推。"], ["N", "……那全部都給妳。", "shy"], ["H", "你不留一顆嗎？"], ["N", "不用。本來就全部都是妳的。", "shy"]]], ["有點苦，你也吃一顆", [["N", "苦？不可能！我有加糖！"], ["S", "他拿起一顆咬了一口，表情慢慢僵住。"], ["N", "……這是第一批。忘記加糖的那一批。", "frown"], ["H", "你怎麼把兩批裝在一起？"], ["N", "因為第一批長得比較像愛心嘛！", "shy"], ["S", "他伸手要收盒子，妳先一步抱進懷裡。"], ["H", "送出來的東西，不可以收回去。"], ["N", "……那我陪妳吃完。一起苦。", "happy"]]]] },
    nye: { id: "at_flirt_nye", t: "倒數前五分鐘", bg: "g_backstage",
      ask: ["跨年那晚我有演出！", "我幫妳留了工作證！", "要不要來後台找我？！"],
      yes: ["好啊，我會去看你的演出。", "太棒了！看到妳在，我一定唱得更好！", "我幫妳留了舞台左邊的位置！"], no: ["那天我有安排，可能沒辦法到現場。", "好！那妳要好好玩！", "有空的話看一下轉播，我會對鏡頭揮手！"],
      l: [["S", "舞台上的歌剛結束，歡呼聲一路傳到後台。"], ["S", "亞特從通道那頭跑過來，額頭上都是汗。"], ["N", "找到妳了！", "happy"], ["H", "你不是等一下還要上台倒數嗎？"], ["N", "還有五分鐘！跑回去一分鐘就夠了！"], ["H", "那你先喝水！"], ["S", "他接過水，一口氣喝了半瓶，還在喘，眼睛卻一直看著妳。"], ["N", "我準備了一段話，想在倒數之前跟妳說。", "serious"], ["H", "什麼話？"], ["N", "就是……那個……"], ["S", "他張開嘴，又閉上。平常停不下來的人，忽然沒有聲音了。"], ["H", "亞特？"], ["N", "我全部忘記了。", "shy"], ["H", "你不是連歌詞都不會忘嗎？"], ["N", "歌詞是對很多人唱的。這個不一樣。", "serious"], ["S", "工作人員在遠處喊他的名字。"], ["H", "快去吧，大家都在等你！"], ["N", "等一下！還有三十秒！"]],
      p: [["那先跟我說新年快樂？", [["N", "不行！那句要等到十二點才算！"], ["H", "十二點你在台上呀。"], ["N", "所以妳要看我！倒數完，我會往左邊揮手！"], ["H", "因為我站在左邊？"], ["N", "對！位置是我挑的，我不會看錯！", "shy"], ["S", "十二點整，滿場燈光亮起。他第一個看向的，是左邊。"], ["N", "新年快樂——！", "happy"]]], ["想起來再告訴我，不急", [["N", "真的可以嗎？"], ["H", "嗯，我又不會突然消失。"], ["S", "亞特愣了一下，笑得有點傻。"], ["N", "妳這樣說，我等一下會唱錯歌詞！", "shy"], ["S", "他跑了幾步，又回過頭來。"], ["N", "我想起來了！可是太長，三十秒講不完！"], ["H", "那就等你下台再說。"], ["N", "說好了喔！妳不可以先走！", "happy"]]]] },
  },
};
/* ---------- 節日限定事件 ----------
 * 情人節、跨年在當週一開始邀約；聖誕節和跨年同一週，所以聖誕節提前一週約
 * 男主角正在交往時會約；沒有交往對象時，曖昧中的男主角也會約（FEST_FLIRT，劇本填好才會出現）；林茉莉、阿寶認識並交換過聯絡方式就會約。每個節日每年只赴一個約，不加好感、不設新門檻 */
{
  const B = window.Birthdays, YE = 363;   // 12/31 不在行程表內，併到當年最後一天
  const DAY = { val: { name: "情人節", md: "2/14", icon: "🍫", doy: 44, ask: 0 }, xmas: { name: "聖誕節", md: "12/25", icon: "🎄", doy: 358, ask: 1 }, nye: { name: "跨年夜", md: "12/31", icon: "🎆", doy: YE, ask: 0 } };
  const LOVERS = ["shenYao", "guTingYu", "luChengQian", "jiangYiChen"], PALS = ["linMoLi", "aBao"];
  const bg = (k, label, src, fx) => { ASSETS.backgrounds[k] = { label, src: `assets/${src}.jpg`, fx: fx || "" }; };
  bg("f_home", "韓瑞俊的家", "bg_home", "soft"); bg("f_home2", "沈曜的住處", "bg_home", "soft"); bg("f_studio", "沈曜的工作室", "bg_training"); bg("f_dinner", "景觀餐廳", "scene_dinner"); bg("f_lounge", "公司休息室", "bg_office"); bg("f_homeat", "亞特的家", "scene_home_at"); bg("f_store", "家居用品店", "bg_mall"); bg("f_market", "百貨公司聖誕市集", "bg_mall"); bg("f_market2", "聖誕市集", "bg_street", "night");
  bg("f_view", "高樓觀景台", "bg_street", "night"); bg("f_call", "手機視訊", "bg_home", "night"); bg("f_river", "河岸步道", "scene_river_night"); bg("f_parknight", "夜晚的公園", "scene_park_night"); bg("f_square", "跨年活動廣場", "scene_amusement_park", "night");
  bg("g_aquarium", "水族館", "scene_aquarium"); bg("g_roof", "工作室頂樓", "bg_street", "night"); bg("g_lobby", "公司大廳", "bg_office", "night"); bg("g_florist", "街角花店", "scene_florist"); bg("g_office", "顧廷宇的辦公室", "bg_office", "night"); bg("g_set", "夜間拍攝現場", "bg_street", "night");
  bg("g_homenight", "家裡", "bg_home", "night"); bg("g_downstairs", "家樓下", "bg_street", "night"); bg("g_cinema", "老電影院", "bg_cinema"); bg("g_pier", "海堤", "scene_river_night"); bg("g_rink", "戶外溜冰場", "scene_amusement_park", "night"); bg("g_cafeset", "咖啡廳布景", "scene_cafe_night"); bg("g_practice", "練習室", "bg_training"); bg("g_backstage", "演唱會後台", "bg_award_backstage");
  const weekOf = (t, y) => (y - 1) * 52 + Math.floor(DAY[t].doy / 7) + 1, yearOfW = (w) => Math.ceil(w / 52), nm = (k) => CHARACTERS_META[k].name;
  const log = () => (state.festLog = Array.isArray(state.festLog) ? state.festLog : []), plans = () => (state.festPlans = Array.isArray(state.festPlans) ? state.festPlans : []);
  const times = (k, t) => log().filter((x) => x.startsWith(`${k}_${t}_y`)).length;
  const script = (k, t) => { const e = (FEST_FLIRT[k] || {})[t]; return e && e.ask && e.yes && e.no && e.l.length && e.p.length ? e : null; };
  const flirting = (k) => LOVERS.includes(k) && !LOVERS.some((x) => B.dating(x)) && (k === "shenYao" || k === "guTingYu" ? leadStage(k) === "g" : celebStage(k) === 1);
  const flirtAsk = (k, t) => (flirting(k) && !times(k, t + "_g") ? script(k, t) : null);   // 每位角色每個節日只演一次
  const says = (k, t, w) => { const e = !PALS.includes(k) && !B.dating(k) && script(k, t); return e ? (w === t ? e.ask : e[w].slice(1)) : [FEST_ASK[k][w]]; };   // 他說的話，一則一句
  const reply = (k, t, yes) => { const e = !PALS.includes(k) && !B.dating(k) && script(k, t); return e ? e[yes ? "yes" : "no"][0] : yes ? "好，那天見！" : "那天可能沒辦法，下次再約！"; };
  const push = (k, who, l) => l.forEach((x) => Celebs.pushMsg(k, who, x, { unread: false }));
  const hosts = (t) => [...LOVERS.filter((k) => B.dating(k)).slice(0, 1), ...(t ? LOVERS.filter((k) => flirtAsk(k, t)) : []), ...PALS.filter((k) => B.known(k) && Celebs.hasContact(k))];
  const lines = (k, l, fit) => l.map(([s, text, face, sceneBg]) => ({ speaker: s === "H" ? "{heroName}" : s === "N" ? nm(k) : s === "S" ? "系統" : s, text, ...(face ? { face } : {}), ...(sceneBg ? { sceneBg } : {}), ...(fit ? { fit } : {}) }));   // 第 4 格：從這句開始換背景；fit：這一段的穿搭

  function play(k, t, w, done) {
    const g = !PALS.includes(k) && !B.dating(k) && script(k, t) ? "_g" : "", E = g ? script(k, t) : FESTIVALS[k][t], D = DAY[t], n = g ? 0 : times(k, t), again = (FEST_AGAIN[k] || {})[t] || [], short = n > 0 && again.length ? again[Math.min(n, again.length) - 1] : null;
    log().push(`${k}_${t}${g}_y${yearOfW(w)}`); state.seenEvents = state.seenEvents || []; if (!state.seenEvents.includes(E.id)) state.seenEvents.push(E.id);
    enterScene(E.bg, k, "scene", null);
    byId("loc-title").innerHTML = `<span>${D.icon} ${D.name}・${nm(k)}</span><small>${ASSETS.backgrounds[E.bg].label}</small>`;
    byId("loc-chips").innerHTML = `<span>📅 第 ${yearOfW(w)} 年 ${D.md}</span>`;
    const tail = () => { const fx = { stress: -5 }; applyEffects(fx, {}); return [{ speaker: "系統", text: `（${formatEffectsText(fx, 0, {})}）` }]; };
    const end = () => { if (locState.open) locLeave(); renderTopBar(); saveGame(false); done(); }, opt = { npc: k, hideFx: true }, [pic, picP] = dayCg(`${t}_${k}${g}`, E.bg);
    if (short) { showDialogue([...lines(k, short, E.fit), ...tail()], null, end, opt); return; }
    showDialogue(pic(lines(k, E.l, E.fit)), E.p.map(([text, r], i) => { const c = { text, effects: {}, affection: {}, after: [] }; c.onPick = () => { c.after = [...picP(lines(k, r, E.fit), i), ...tail()]; return ""; }; return c; }), end, opt);
  }
  function ask(t, y, done) {
    const D = DAY[t], w = weekOf(t, y), key = `ask_${t}_y${y}`, who = hosts(t);
    if (log().includes(key) || !who.length) { done(); return; } log().push(key);
    const when = t === "nye" ? "這週末" : (D.ask ? "下" : "這") + DAYS[D.doy % 7];
    who.forEach((k) => { if (Celebs.hasContact(k)) push(k, "them", says(k, t, t)); });
    const pick = (k) => { const c = { text: k ? `${D.icon} 和${nm(k)}一起過` : "今年想自己過", effects: {}, affection: {}, after: [] };
      c.onPick = () => { if (k) plans().push({ w, a: (y - 1) * 364 + D.doy, k, t }); who.forEach((x) => { if (Celebs.hasContact(x)) { push(x, "me", [reply(x, t, x === k)]); push(x, "them", says(x, t, x === k ? "yes" : "no")); } });
        c.after = [...who.filter((x) => x === k), ...who.filter((x) => x !== k)].map((x) => ({ speaker: `💬 ${nm(x)}`, text: says(x, t, x === k ? "yes" : "no").join("") })).concat(k ? [{ speaker: "📅 月曆", text: `已記下：${D.md}${D.name}，和${nm(k)}一起過。月曆和行程表都看得到。` }] : []); return ""; }; return c; };
    if (window.playSfx) window.playSfx("msg");
    showDialogue([{ speaker: "📅 月曆", text: `${D.icon} ${when}（${D.md}）是${D.name}！` }, ...who.map((k) => ({ speaker: `💬 ${nm(k)}`, text: says(k, t, t).join("") }))], [...who.map(pick), pick(null)], () => { renderTopBar(); saveGame(false); done(); }, { hideFx: true });
  }
  // 給生日模組共用的「每週開始／每週結束」流程
  function weekStart(w, done) {
    if (state.ended || w > state.maxWeeks) { done(); return; }
    const q = Object.keys(DAY).filter((t) => w + DAY[t].ask === weekOf(t, yearOfW(w))), step = () => { const t = q.shift(); if (t) ask(t, yearOfW(w), step); else done(); }; step();
  }
  const live = (p) => !!(PALS.includes(p.k) || B.dating(p.k) || (flirting(p.k) && script(p.k, p.t)));   // 這個約還算數
  const scenes = (w) => plans().filter((p) => p.w === w && !log().some((x) => x === `${p.k}_${p.t}_y${yearOfW(w)}` || x === `${p.k}_${p.t}_g_y${yearOfW(w)}`) && live(p)).map((p) => [p.a, (d) => play(p.k, p.t, w, d), p]);
  window.Festivals = { live, DAY, FEST_FLIRT, flirting, FESTIVALS, FEST_AGAIN, FEST_ASK, hosts, play, ask, weekStart, scenes, weekOf };
}
/* ---------- 快轉看過的對話：看過的台詞記在這台裝置（重新開始也有效），遇到沒看過的台詞或選項自動停下 ---------- */
{
  const KEY = "starlight_custard_read_v1", MAX = 12000; let read = new Set(), on = false, timer = null, saveT = null;
  try { read = new Set((localStorage.getItem(KEY) || "").split(",").filter(Boolean)); } catch (e) {}
  const hash = (t) => { let h = 5381, g = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); h = Math.imul(h, 33) ^ c; g = Math.imul(g, 31) + c | 0; } return (h >>> 0).toString(36) + ((g >>> 0) % 1296).toString(36); };
  const flush = () => { clearTimeout(saveT); saveT = null; try { localStorage.setItem(KEY, [...read].slice(-MAX).join(",")); } catch (e) {} };
  const stop = () => { on = false; clearTimeout(timer); timer = null; };
  const footer = () => ["cg-dlg", "loc-dlg", "dlg"].map(byId).find((b) => b && !b.hidden && b.offsetParent)?.querySelector(".dlg-footer");
  const advance = () => { timer = null; if (!on) return; const b = [...(footer() || { querySelectorAll: () => [] }).querySelectorAll("button:not(.ff-btn)")].find((x) => !x.disabled); if (b && activeDialogueQueue) b.click(); else stop(); };
  const next = () => { clearTimeout(timer); timer = setTimeout(advance, 45); };
  const _r = window.renderDialogueStep;
  window.renderDialogueStep = function () {
    const r = _r.apply(this, arguments), q = activeDialogueQueue;
    if (!q || !q.lines) { if (on) { clearTimeout(timer); timer = setTimeout(() => { if (!activeDialogueQueue) stop(); }, 600); } return r; }
    const l = q.lines[q.index]; if (!l) return r;
    if (!q.__rd) Object.defineProperty(q, "__rd", { value: {}, enumerable: false });   // 記「這次播放前有沒有看過」，重畫同一句不會誤判
    if (!(q.index in q.__rd)) { const h = hash((l.speaker || "") + "|" + (l.text || "")); q.__rd[q.index] = read.has(h); if (!read.has(h)) { read.add(h); if (!saveT) saveT = setTimeout(flush, 800); } }
    const seen = q.__rd[q.index], end = q.index >= q.lines.length - 1, pick = end && q.choices && q.choices.length;
    if (on && !seen) stop();
    if (pick) { clearTimeout(timer); return r; }   // 停在選項；選完若後續也看過，會接著快轉
    const ft = footer(); if (ft && (on || (seen && !end))) {
      const b = document.createElement("button"); b.className = "ghost ff-btn"; b.textContent = on ? "⏸ 停止快轉" : "⏩ 快轉"; b.title = "快轉看過的對話";
      b.onclick = () => { if (on) { stop(); renderDialogueStep(); } else { on = true; renderDialogueStep(); } }; ft.appendChild(b);
    }
    if (on) next();
    return r;
  };
  for (const f of ["enterScene", "playStoryEvent"]) { const o = window[f]; window[f] = function () { stop(); return o.apply(this, arguments); }; }   // 快轉只到這一段為止：新的劇情一律從頭慢慢播
  window.addEventListener("pagehide", flush);
  window.ReadSkip = { count: () => read.size, isOn: () => on, stop, flush, clear() { read.clear(); flush(); } };
  const st = document.createElement("style"); st.textContent = `.dlg-footer .ff-btn{order:-1;margin-right:auto}`; document.head.appendChild(st);
}
/* ---------- 存檔點：選單的「存檔」「讀檔」共用同一個視窗，共 20 格 ----------
 * 平常的進度仍會自動存檔（STORAGE_KEY）；這 20 格是玩家自己留的存檔點，內容就是整份 state，另外記下 _savedAt
 * 1～3 格沿用原本「製作人備忘」的槽位，舊存檔直接看得到 */
{
  const MAX = 20, KEY = (n) => `starlight_custard_slot_${n}`;
  let mode = "save", ask = null, msg = "";   // ask：{ n, act } 等玩家確認的那一格
  const read = (n) => { try { const s = JSON.parse(localStorage.getItem(KEY(n)) || "null"); return s && s.heroName ? s : null; } catch (e) { return null; } };
  const busy = () => Boolean(activeDialogueQueue) || runnerState.running;
  const pad = (n) => String(n).padStart(2, "0");
  const when = (s) => { const d = s._savedAt ? new Date(s._savedAt) : null; return d && !isNaN(d) ? `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}` : "先前的存檔"; };
  const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const week = (s) => {   // 一年 52 週，每年 1/1 都是週一（和月曆相同）
    const w = s.week || 1; if (s.ended || w > (s.maxWeeks || 156)) return "結局";
    let d = ((w - 1) % 52) * 7, m = 0; while (d >= MD[m]) d -= MD[m++];
    return `第 ${Math.ceil(w / 52)} 年 ${m + 1}/${d + 1}`;
  };
  const face = (s) => { const o = OUTFITS_DATA.find((x) => x.id === s.equippedOutfit); return (o && ((o.portraits && o.portraits.idle) || o.img)) || ASSETS.hero.idle; };

  const ASK = { save: ["要覆蓋這個存檔嗎？", "覆蓋"], load: ["目前的進度會換成這一份，要讀取嗎？", "讀取"], del: ["要刪除這個存檔嗎？", "刪除"] };
  function card(n) {
    const s = read(n), wait = ask && ask.n === n, off = mode === "load" ? !s : busy();
    const info = s ? `<b>${esc(week(s))}</b><span>${esc(s.heroName)}・第 ${Math.min(s.week || 1, s.maxWeeks || 156)} 週・$${(s.money || 0).toLocaleString()}</span><small>${esc(when(s))}</small>` : `<b class="sv-none">空的存檔點</b>`;
    return `<div class="sv-slot${wait ? " sv-wait" : ""}">
      <button class="sv-main" ${off ? "disabled" : ""} onclick="pickSave(${n})"><i class="sv-no">${n}</i><span class="sv-face">${s ? `<img src="${face(s)}" alt=""${/mermaid|outfit_tux/.test(face(s)) ? ' class="far"' : ""}>` : mode === "save" ? "＋" : ""}</span><span class="sv-info">${info}</span></button>
      ${s && !wait ? `<button class="sv-del" aria-label="刪除存檔點 ${n}" onclick="askSave(${n},'del')">✕</button>` : ""}
      ${wait ? `<div class="sv-ask"><span>${ASK[ask.act][0]}</span><button class="ghost" onclick="askSave()">取消</button><button onclick="doSave()">${ASK[ask.act][1]}</button></div>` : ""}</div>`;
  }
  function draw() {
    const tip = msg || (mode === "load" ? "選一格，回到那個時候。" : busy() ? "劇情或行程進行中，等這一段結束再存。" : "選一格存下現在的進度。");
    const old = byId("save-box").querySelector(".sv-list"), y = old ? old.scrollTop : 0;   // 重畫後停在原本的位置
    byId("save-box").innerHTML = `<h3>${mode === "save" ? "💾 存檔" : "📂 讀檔"}</h3><div class="sv-tip" role="status">${esc(tip)}</div>
      <div class="sv-list">${Array.from({ length: MAX }, (_, i) => card(i + 1)).join("")}</div>
      <div style="display:flex;justify-content:flex-end;margin-top:12px"><button onclick="closeSaves()">關閉</button></div>`;
    byId("save-box").querySelector(".sv-list").scrollTop = y;
    const w = byId("save-box").querySelector(".sv-wait"); if (w) w.scrollIntoView({ block: "nearest" });
  }
  function write(n) {
    try { localStorage.setItem(KEY(n), JSON.stringify({ ...state, _savedAt: Date.now() })); msg = `已存到存檔點 ${n}。`; }
    catch (e) { msg = "存檔失敗：瀏覽器的儲存空間不足或不允許寫入。"; }
  }
  function load(n) {
    const s = read(n); if (!s) { msg = "這份存檔損毀了，無法讀取。"; return false; }
    const { _savedAt, ...data } = s;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { msg = "讀取失敗：瀏覽器不允許寫入儲存空間。"; return false; }
    closeSaves(); closeMenu(); closePlannerBase();
    resumeSave();   // 和重新打開遊戲走同一條路
    toast(`已讀取存檔點 ${n}`); return true;
  }
  let tt = 0;
  function toast(t) { const el = byId("save-toast"); el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => { el.hidden = true; }, 2000); }

  Object.assign(window, {
    openSaves(m) { mode = m; ask = null; msg = ""; draw(); byId("save-modal").hidden = false; byId("save-box").querySelector(".sv-list").scrollTop = 0; },
    closeSaves() { byId("save-modal").hidden = true; ask = null; },
    askSave(n, act) { ask = n ? { n, act } : null; msg = ""; draw(); },
    pickSave(n) { if (mode === "load" || read(n)) askSave(n, mode); else if (!busy()) { write(n); draw(); } },   // 空格直接存，其餘先確認
    doSave() {
      if (!ask) return;
      const { n, act } = ask; ask = null;
      if (act === "load") { if (!load(n)) draw(); return; }
      if (act === "del") { try { localStorage.removeItem(KEY(n)); } catch (e) {} msg = `已刪除存檔點 ${n}。`; }
      else if (!busy()) write(n);
      draw();
    }
  });

  const st = document.createElement("style");
  st.textContent = `#save-modal{z-index:60}.sv-tip{font-size:13px;color:var(--muted);margin:-4px 0 10px;min-height:1.4em}.sv-list{display:grid;gap:8px;max-height:calc(100dvh - 260px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
    .sv-slot{position:relative;background:#fdf5e4;border:2px solid #dcc394;border-radius:14px;overflow:hidden}.sv-slot.sv-wait{border-color:var(--br)}
    .sv-slot .sv-main{display:flex;align-items:center;gap:10px;width:100%;min-height:68px;padding:7px 44px 7px 10px;background:none;border:0;border-radius:0;box-shadow:none;text-align:left;color:inherit;font-weight:400}
    .sv-slot .sv-main:disabled{opacity:.5}.sv-no{font-style:normal;font-weight:700;color:var(--br);flex:none;width:20px;text-align:center}
    .sv-face{flex:none;width:52px;height:52px;border-radius:12px;overflow:hidden;background:#f7e6c4;display:grid;place-items:center;color:#b89a62;font-size:20px;position:relative}
    .sv-face img{position:absolute;left:50%;top:0;width:190%;max-width:none;height:auto;transform:translateX(-50%)}
    .sv-face img.far{width:320%}
    .sv-info{display:grid;gap:1px;min-width:0;line-height:1.4}.sv-info b{font-size:15px}.sv-info span{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sv-info small{font-size:12px;color:var(--muted)}.sv-info .sv-none{color:var(--muted);font-weight:400}
    .sv-slot .sv-del{position:absolute;right:4px;top:4px;width:36px;height:36px;padding:0;background:none;border:0;box-shadow:none;color:#a98a5a;font-size:14px}
    .sv-ask{display:flex;align-items:center;gap:8px;padding:8px 10px;border-top:2px dashed #dfc79e;font-size:13px}.sv-ask span{flex:1;line-height:1.4}.sv-ask button{flex:none;padding:7px 12px}
    #save-toast{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 70px);transform:translateX(-50%);z-index:80;background:rgba(74,48,22,.94);color:#fff;border-radius:999px;padding:9px 18px;font-size:14px;white-space:nowrap;pointer-events:none}#save-toast[hidden]{display:none}`;
  document.head.appendChild(st);
  document.body.insertAdjacentHTML("beforeend", `<div class="modal-backdrop" id="save-modal" hidden><div class="modal-box" id="save-box"></div></div><div id="save-toast" role="status" hidden></div>`);
  byId("save-modal").addEventListener("click", (e) => { if (e.target.id === "save-modal") closeSaves(); });
  window.SaveSlots = { MAX, KEY, read };
}
/* ---------- 社群文案：{t}=作品名 {n}=對象或名次 ---------- */
const FAN_NAMES = ["布丁不加焦糖", "夏天的橙子", "追星不追車", "今天也有好好吃飯", "月台上的貓", "雨停了記得叫我", "三號倉庫管理員", "早睡失敗選手", "一口卡士達", "星光後援會長", "阿嬤也愛看", "小熊餅乾本人", "路過的上班族", "晚自習中", "海邊的收音機", "沒睡醒的企鵝", "橙子汽水", "隔壁班的眼鏡", "存錢買專輯", "週五快點來"];
const POST_WRAP = {
  movie: ["《{t}》殺青！抱著花束回家的路上，忽然有點捨不得那個角色。", "最後一顆鏡頭，過了。謝謝《{t}》的每一位工作人員，大銀幕見！", "《{t}》拍完了。戲服還給服裝組，她的故事還留在我這裡。"],
  drama: ["《{t}》全劇殺青！跟大家抱了一輪，妝全花了 😂", "收工收工！《{t}》播出那天，一起守在電視機前吧。", "《{t}》拍完最後一場，走出攝影棚才發現天亮了。"],
  music: ["《{t}》錄完了！摘下耳機的時候，世界變得好安靜。", "終於可以說了：《{t}》錄音完成！等不及唱給你們聽。", "《{t}》最後一軌收工。今天要喝三杯溫水獎勵自己。"],
  host: ["《{t}》錄影結束！手卡寫得滿滿的，結果最好笑的都不在上面。", "今天是主持人 {me}！《{t}》順利收工，喉嚨跟腳都辛苦了。", "《{t}》收工！謝謝所有來賓，也謝謝願意笑的觀眾。"],
  ad: ["《{t}》拍攝完成！猜猜看一個微笑拍了幾次？", "《{t}》收工～很快就會在街上看到囉。", "今天拍了《{t}》，偷偷說，道具真的很好吃（也很好用）。"]
};
const CM_WRAP = {
  movie: ["《{t}》什麼時候上映！我先去電影院門口排隊", "光看《{t}》這個片名就想哭", "已經揪好全家要去看《{t}》了", "《{t}》求首映會抽票 🙏", "拍《{t}》辛苦了，花束好漂亮！", "導演太有眼光了，《{t}》就是要找妳演"],
  drama: ["《{t}》要播了嗎？我的晚餐時間準備好了", "媽媽問我為什麼對著手機尖叫，因為《{t}》殺青了", "《{t}》拜託不要寫壞結局", "先說好，《{t}》播出那天誰都不要找我", "《{t}》的劇照可以多放幾張嗎", "妝花了也好看，期待《{t}》"],
  music: ["《{t}》我要設成鬧鐘，這樣才願意起床", "《{t}》可以先哼一句嗎？一句就好", "耳機已經充好電，等《{t}》", "聽歌名就覺得《{t}》會單曲循環", "《{t}》會有 KTV 版嗎！我要點", "喉嚨要保護好喔，《{t}》慢慢等沒關係"],
  host: ["《{t}》笑到隔壁同事來關心我", "妳主持《{t}》接話真的好快", "《{t}》可以每週都給妳主持嗎", "《{t}》那段來賓的表情我可以看一百次", "聲音好舒服，《{t}》變成我的下飯節目了"],
  ad: ["看完《{t}》，錢包已經自己打開了", "今天在捷運看到《{t}》的廣告，差點坐過站", "《{t}》是我唯一不想按跳過的廣告", "我媽說要買跟妳《{t}》一樣的", "猜一百次！《{t}》那個笑容太難了"]
};
const CM_GRADE = {
  S: ["聽說《{t}》現場的人看完都在鼓掌，是真的嗎", "有劇組的朋友說，《{t}》這次好到不行 🔥", "《{t}》先預定年度最佳，不接受反駁"],
  A: ["感覺妳在《{t}》又進步了好多", "《{t}》的花絮看起來狀態超好", "從第一支作品追到《{t}》，真的一直在往前"],
  B: ["《{t}》辛苦了！下一次一定會更好", "不管成績怎麼樣，《{t}》我都支持", "第一眼就喜歡《{t}》的氣氛"]
};
const CM_EVENT = ["聽說拍《{t}》的時候發生了「{e}」？求花絮！", "《{t}》那個「{e}」的傳聞，工作人員講得好精彩", "「{e}」的幕後會收進《{t}》的特輯嗎？拜託了"];
const CM_RENEW = ["《{t}》續約了！太好了，又可以看到妳了", "《{t}》還有下一次！很期待再見面"];
const FRIEND_CM = {   // 認識的人會來留言
  linMoLi: { any: ["辛苦了！！晚上宵夜我請，《{t}》要第一個講給我聽 💕", "我家 {me} 最棒！《{t}》我要看三遍！"], music: ["《{t}》的和聲我可以去唱嗎！不收錢！"] },
  aBao: { any: ["《{t}》的現場花絮照我有留著！（放心，沒有要公開！）", "我那天路過《{t}》現場，被保全請出來了 😭"] },
  guTingYu: { any: ["《{t}》辛苦了。明天上午不排行程，請好好休息。", "拍攝成果很好。便當的發票記得交給公司。"] },
  shenYao: { music: ["《{t}》第二段的呼吸，留著。那樣很好。", "《{t}》聽過了。……不錯。"] },
  jiangYiChen: { any: ["《{t}》殺青怎麼沒有找我！我要去探班的！", "《{t}》的海報給我一張！我要貼在練舞室！"], music: ["《{t}》出來我要第一個翻跳，先說先贏！"] },
  luChengQian: { any: ["《{t}》，期待成品。", "殺青後第一天最容易感冒。早點休息。"], movie: ["《{t}》那個導演很嚴格。妳做到了。"] },
  yeZhiXia: { any: ["恭喜《{t}》收工。花束記得剪斜口再插水。", "《{t}》我會去看，帽子和口罩都準備好了。"] }
};
const POST_REL = { music: ["《{t}》今天發行了！現在，它是你們的歌了。"], movie: ["《{t}》今天上映！走進戲院的你們，記得留到片尾。"], drama: ["《{t}》今晚首播！我會跟大家一起看，一起緊張。"] };
const CM_REL = {
  music: ["《{t}》循環第十七遍，鄰居已經會唱了", "《{t}》副歌一出來我就起雞皮疙瘩", "通勤聽《{t}》，結果眼淚比捷運先到站"],
  movie: ["《{t}》看完坐在位子上五分鐘站不起來", "《{t}》二刷完成，明天三刷", "全場安靜到沒有人敢吃爆米花，《{t}》厲害"],
  drama: ["《{t}》第一集就這樣結束？下一集現在給我", "全家搶電視，最後都坐下來看《{t}》", "《{t}》看到一半忘記關瓦斯，差點燒焦鍋子"]
};
const CM_RANK = { one: ["冠軍！！《{t}》第一名！！我在公司叫出來了", "《{t}》拿第一，今天全世界都要請客", "從街頭唱到第一名，看著《{t}》真的會哭"], on: ["《{t}》進榜了！第 {n} 名！", "《{t}》穩穩的，下週繼續往上"], off: ["《{t}》雖然沒有進榜，在我心裡是第一", "《{t}》是慢慢會被發現的那種，不急"] };
const POST_AWARD = ["謝謝。這座獎很重，但我會好好拿著它，繼續往前走。", "今天的獎盃，有一半是台下每一個人的。", "剛剛在台上腦袋一片空白，現在補說一次：謝謝你們！"];
const CM_AWARD = ["恭喜【{t}】！！！我哭得比得獎人還慘", "【{t}】實至名歸", "致詞的時候我全家都在鼓掌", "以後可以跟孫子說，我從一開始就追到【{t}】"];
const MY_POST = {   // 每週可以自己發一則
  work: { label: "📸 工作花絮", tip: "讓大家看看工作時的樣子", text: ["正在忙《{t}》！先放一張背影，其他的還不能說。", "《{t}》休息時間，跟工作人員猜拳輸了，去買飲料。", "今天的《{t}》：台詞本已經被翻到捲起來了。"], none: ["今天練習到教室關燈。鏡子裡的人，好像比昨天穩一點了。", "聲樂課、演技課、體能課。便當是這三堂課的救星。"], cm: ["工作的樣子也太好看了吧", "工作要記得喝水！", "認真的樣子最好看", "工作人員好幸福，我也想去現場", "每次看到妳這麼認真，我就去念書了"] },
  promo: { label: "📣 宣傳新作", tip: "替快要推出的作品暖身", text: ["倒數中！《{t}》就快要跟大家見面了。", "《{t}》的預告你們看了嗎？第十二秒有彩蛋。", "幫我把《{t}》告訴一個你喜歡的人，好嗎？"], cm: ["等好久了！！終於！！", "已經轉給全班同學，《{t}》等你", "《{t}》我請好假了", "倒數開始，誰都不要吵我"] },
  life: { label: "🍮 生活日常", tip: "放鬆一下，壓力會少一點", text: ["買到最後一個卡士達泡芙，今天的運氣大概用完了。", "陽台的植物長出新葉子了。它比我還努力。", "煮了湯，鹽放成糖。……甜湯也不錯。", "午睡醒來，窗外是粉紅色的。先不說了，我要看完。", "把鞋櫃整理好了，找到三雙忘記買過的鞋。"], cm: ["今天也被妳療癒了", "看到妳發文，今天就圓滿了", "原來妳也會這樣，我不孤單了", "請多發這種，我愛看", "妳過得好我就放心了", "看完嘴角一直是上揚的"] },
  thanks: { label: "💌 感謝粉絲", tip: "跟一直陪著的人說說話", text: ["今天收到一封信，寫了五頁。每一個字我都看了，謝謝你。", "有人問我累不累。會累，但是看到你們的留言，又可以再走一段。", "不管你是昨天才認識我，還是從第一天就在，謝謝你在這裡。", "今晚不宣傳，只想說：辛苦了，早點睡。"], cm: ["這則我要存起來，我哭了", "是我們要謝謝妳才對", "看完這則，今天的累都不見了", "從第一天就在，舉手 🙋", "明天要考試，被妳加油到了"] }
};
const NPC_POSTS = {
  linMoLi: ["新髮色！猜猜看我這次是不是又染失敗了 💗", "便利商店的草莓牛奶全部被我買光了，對不起大家！", "練舞練到踩到自己的鞋帶，沒事，姿勢很漂亮！", "有人說我唱歌像汽水，這是誇獎吧？是吧！"],
  jiangYiChen: ["演唱會彩排完，吃了三個便當。跳舞的人不算胖！", "今天的帽子戴反了一整天，沒有人告訴我！！", "新歌練習室版本，看我有沒有同手同腳", "粉絲問我不熬夜的祕訣：沒有這種東西 😂"],
  luChengQian: ["殺青。", "今天的雲，很像小時候的那一片。", "劇本看完了。茶也涼了。"],
  yeZhiXia: ["花市的繡球開了，買了藍色的。", "拍照的時候，風幫我做了造型。", "讀完一本很慢的書，捨不得放回架上。"],
  suWanQing: ["凌晨的歌，寫到第三遍才敢聽。", "鋼琴調好了。今晚會下雨嗎？", "把一首歌刪掉了。沒關係，它還在我手上。"],
  heYuTong: ["今天的功課：把同一句台詞說二十種意思。", "劇場的地板，還是比攝影棚的好睡。", "看了一場很好的戲，回家路上走得很慢。"]
};
const FAN_MARKS = [[10000, "1 萬"], [50000, "5 萬"], [100000, "10 萬"], [300000, "30 萬"], [500000, "50 萬"], [1000000, "100 萬"]];
const FAN_LETTERS = ["「我是第一個按追蹤的人。那時候妳的頭像還是空白的。我一直覺得，妳會走到很遠的地方。」", "「我在醫院上大夜班，休息時間都看妳的作品。謝謝妳陪我把很多個晚上走完。」", "「我女兒上台表演前很緊張，她說想想妳就不怕了。今天，她拿了第三名。」", "「我們公司的茶水間貼著妳的海報。開會很煩的時候，大家都會去倒水。」", "「我阿嬤不會用手機，但是她記得妳每一首歌。她要我替她跟妳說：要吃飽。」", "「從妳在街頭唱歌的那天開始，我就在了。現在人好多，我站得比較後面。可是，我還在。」"];
/* ---------- 緋聞 ---------- */
const SCN = {
  shenYao: {
    work: [["N", "「工作夥伴」。……也沒有說錯。"], ["S", "沈曜把耳機掛回脖子上，按下了播放鍵。"], ["N", "聲明寫得很乾淨。歌的事，照舊。晚上七點，別遲到。"]],
    friend: [["N", "聊得來？"], ["H", "不是嗎？"], ["N", "我一天說的話，有一半是跟妳說的。……大概算是吧。"], ["S", "他轉過頭去調音，耳朵卻有一點紅。"]],
    quiet: [["N", "不說話也好。"], ["N", "他們會自己編完。等他們編累了，我們的歌也寫好了。"]],
    deny: [["N", "聲明我看了。"], ["S", "他安靜地把一條線收好，又拆開，再收了一次。"], ["N", "我知道妳是為了保護我們。只是看到「沒有特別關係」那幾個字，還是停了一下。"], ["H", "……對不起。"], ["N", "不用道歉。今天錄完，陪我多坐一會兒就好。"]],
    admit: [["N", "妳真的發了？"], ["H", "後悔嗎？"], ["S", "沈曜看著螢幕，看了很久，然後把手機反過來放在桌上。"], ["N", "沒有。只是在想，以後大家聽到那些歌，就會知道是寫給誰的了。"], ["N", "……這樣也好。我本來就不太會藏。"]],
    silent: [["N", "不回應，我沒意見。"], ["S", "他把一只耳機遞過來，裡面是一段還沒有名字的旋律。"], ["N", "外面很吵的時候，聽這個。"]]
  },
  guTingYu: {
    work: [["N", "聲明已經發出去了。措辭沒有問題。"], ["S", "他停頓了一下，把那張週刊封面收進了抽屜，沒有丟掉。"], ["N", "只是……這張照片拍得不差。妳笑得很自然。"]],
    friend: [["N", "「聊得來的朋友」。以公關來說，這個說法很聰明。"], ["H", "那以你個人來說呢？"], ["N", "……以我個人來說，我也同意。"]],
    quiet: [["N", "不回應，也是一種回應。公司會處理後續。"], ["N", "妳專心工作。擋在前面，是我的責任。"]],
    deny: [["N", "身為老闆，我認為這是最安全的做法。"], ["H", "那，身為你自己呢？"], ["S", "顧廷宇拿下眼鏡，捏了捏鼻樑，沉默了幾秒。"], ["N", "有一點難受。不過，我分得清楚哪一個比較重要。妳沒事，就好。"]],
    admit: [["N", "妳想清楚了？會有人說，妳的機會是因為我。"], ["H", "那我就用作品，讓他們說不出口。"], ["S", "他看了妳很久，然後親手刪掉了公關部寫好的那份聲明。"], ["N", "好。那就由我來寫第一句：『是我先追求她的。』"]],
    silent: [["N", "先不說，也可以。"], ["N", "只是下次，我會把車停到地下室。不是怕被拍，是不想讓妳吹風。"]]
  },
  luChengQian: {
    work: [["N", "「工作夥伴」。很標準的答案。"], ["S", "韓瑞俊合上劇本，語氣和平常一樣平靜。"], ["N", "我用過很多次。第一次覺得，它不太好聽。"]],
    friend: [["N", "圈內說我沒有朋友。"], ["H", "現在有了。"], ["N", "……嗯。那張照片，寄一份給我。"]],
    quiet: [["N", "聰明。這種事，火沒有柴，三天就滅了。"], ["N", "委屈的話，來找我。不用說話也行。"]],
    deny: [["N", "我演過很多次這種場面。台詞都背得出來。"], ["S", "他替妳把外套拉好，手停在領口，過了一會兒才放開。"], ["N", "原來戲外被否認，是這種感覺。……沒事，下次換我來說。"]],
    admit: [["S", "記者會上，韓瑞俊不等主持人說完，就走到了妳的身邊。"], ["N", "各位，不用猜了。"], ["N", "我這輩子演過很多人的戀人。只有這一次，沒有劇本。"], ["S", "閃光燈亮成一片。他在桌子底下，穩穩地握住了妳的手。"], ["S", "所有人都說他好帥。只有妳知道，他的手心全是汗。"]],
    silent: [["N", "不想說，就不說。"], ["N", "他們拍得到我們走路，拍不到我們在說什麼。這樣，剛好。"]]
  },
  jiangYiChen: {
    work: [["N", "工作夥伴！對！沒錯！就是這樣！"], ["S", "亞特連點了三下頭，然後慢慢蹲到了地上。"], ["N", "……可是我明明還請妳吃了冰淇淋耶。工作夥伴會請冰淇淋嗎？"]],
    friend: [["N", "聊得來的朋友！這個好！我可以轉發嗎？"], ["H", "你經紀人會生氣吧？"], ["N", "已經生氣了！所以沒差了！"]],
    quiet: [["N", "不說話？可是我超想說的！"], ["N", "好啦，我忍。我把話都寫進歌裡，誰都猜不到！……應該猜不到。"]],
    deny: [["N", "沒事啦！我是專業的！我超會演沒事的！"], ["S", "他笑得很大聲，笑完以後，悄悄拉住了妳的袖子。"], ["N", "……可不可以跟我說一次真的？只跟我說就好。"], ["H", "我喜歡你。"], ["N", "好！充電完畢！"]],
    admit: [["N", "妳發了！妳真的發了！！"], ["S", "他抱著手機在練舞室跑了整整三圈，最後在妳面前停下來，忽然安靜了。"], ["N", "可能會有粉絲難過。我會好好跟他們說，也會更認真跳舞。"], ["N", "可是，今天可以讓我開心一下嗎？就一下！"]],
    silent: [["N", "收到！祕密模式！"], ["S", "他把口罩、墨鏡和漁夫帽全部戴上，走進了便利商店。店員說：『亞特你好。』"], ["N", "……到底是哪裡露餡了啊？"]]
  }
};
const SCN_CM = {
  work: ["照片明明就只是在走路，大家想太多", "好的，工作夥伴（我不信）", "支持妳專心工作，作品最重要"],
  friend: ["大方承認是朋友，好感度上升", "這種朋友我也想要一個", "聊得來最重要，不管是哪一種"],
  quiet: ["不回應也沒關係，我們等作品", "週刊真的很閒", "希望大家給她一點空間"],
  deny: ["聲明寫沒有，那就是沒有，散會", "不管真的假的，我都站妳這邊", "可是她看對方的眼神……算了我不說"],
  admit: ["雖然有點失戀，但是恭喜妳 😭", "哭完了。要幸福喔！", "謝謝妳願意告訴我們", "先說好，對她不好的話，我們會排隊去找你"],
  silent: ["沒有否認耶。我什麼都沒說", "不說也沒關係，照顧好自己", "給他們一點隱私吧"]
};
const SCN_POST = { work: "關於這幾天的報導：我們是一起工作的夥伴。謝謝大家關心，也請多多關心作品。", friend: "對，是很聊得來的朋友！那天的東西真的很好吃，推薦給大家。", deny: "關於報導的內容，並沒有特別的關係。讓大家擔心了，我會繼續把工作做好。", admit: "想自己告訴你們：我們在交往。我會更認真地工作，也會好好地喜歡一個人。謝謝你們一直在。" };
const SIGHT_CM = ["在路上遇到 {me} 跟{n}，兩個人在搶最後一塊餅乾", "又被拍到了，這次兩個人都笑得好開心", "他幫她拿包包耶，合格", "以前失戀，現在變成在追劇了"];
/* ---------- 角色的社群貼文：t=貼文 r=認識的角色來留言 near=和女主熟了才會發 love=交往後才會發（不點名，只有自己人看得懂） ----------
 *   一律接在 NPC_POSTS 後面（存檔以順序記錄發過哪一則）；{me}=女主的名字 */
Object.assign(NPC_POSTS, { shenYao: [], guTingYu: [], aBao: [] });
const NPC_MORE = {
  shenYao: [
    { t: "混音第九版。跟第二版一樣。", r: [["linMoLi", "所以第三版到第八版去哪裡了！"]] },
    { t: "下雨。錄了四十分鐘雨聲。", r: [["yeZhiXia", "屋簷那邊的聲音比較圓，可以試試。"]] },
    { t: "請不要把 demo 用「最終版」「最終版2」「真的最終版」命名。", r: [["jiangYiChen", "……老師，你是不是在說我？"], ["linMoLi", "是在說我啦！對不起！"]] },
    { t: "咖啡喝完了。歌還沒寫完。" },
    { t: "琴房的燈壞了一盞。這樣剛好。" },
    { t: "有人問我為什麼不笑。照片是靜止的，你怎麼知道下一秒沒有。", r: [["aBao", "我蹲了三年，真的沒有。"]] },
    { t: "把一段旋律刪了。半夜又起來，把它寫回去。", r: [["suWanQing", "會回來的，才是對的。"]] },
    { t: "一首歌三分半。一個人願意停下來聽完，已經很多了。" },
    { t: "耳機修好了。用了七年，不打算換。" },
    { t: "今天休息。（在錄音室）", r: [["guTingYu", "休息的定義，我們需要談一談。"]] },
    { t: "有人在我桌上放了潤喉糖。沒有寫名字，但字條上的錯字我認得。", near: 1 },
    { t: "錄音室的椅子多了一張。不是我的。", near: 1, r: [["linMoLi", "是誰是誰是誰！"]] },
    { t: "副歌改成大調了。不要問原因。", love: 1, r: [["linMoLi", "我什麼都沒說喔（笑）"]] },
    { t: "今天提早關燈。有人說湯要趁熱喝。", love: 1 },
    { t: "以前覺得安靜最好。現在覺得，有腳步聲也不錯。", love: 1 }],
  guTingYu: [
    { t: "公司的咖啡機今天修好了。這是本季最受歡迎的決策。", r: [["linMoLi", "老闆萬歲！！我第三杯了！"]] },
    { t: "新人甄選第一天。看到很多雙緊張的手，也看到很多不肯放棄的眼睛。" },
    { t: "提醒同仁：便當的發票請寫統編。不是第一次說了。", r: [["aBao", "我不是員工，但我默默把發票收好了。"]] },
    { t: "晚上十點的辦公室，還有三盞燈亮著。剛剛走過去，請他們都回家了。", r: [["yeZhiXia", "第四盞是你自己的吧。"]] },
    { t: "合約最重要的一頁，通常不是簽名那一頁。", r: [["luChengQian", "是違約那一頁。"]] },
    { t: "今天有人在會議上說「我不會，但我想學」。這句話，比任何簡報都好。" },
    { t: "窗台的盆栽開花了。我以為它去年就放棄了。" },
    { t: "提醒公司的每一位同仁：藝人也會累，也會生病，也需要放假。行程請不要全部排滿。", r: [["yeZhiXia", "謝謝你願意公開說出來。"], ["linMoLi", "嗚嗚老闆 😭"]] },
    { t: "今天沒有開車，走路回家。路上發現一家豆花店，吃了一碗才走。" },
    { t: "收到一封三年前面試落選者的信，他現在過得很好。真是個好消息。" },
    { t: "辦公桌上多了一盒布丁，便條寫著「給加班的人」。我決定，今天算是加班。", near: 1, r: [["linMoLi", "哇～～誰送的呀～～"]] },
    { t: "今天的會議，提早十五分鐘結束。有位很認真的人，值得好好吃一頓午餐。", near: 1 },
    { t: "學會了一道新菜。失敗兩次，第三次有人說好吃。", love: 1, r: [["aBao", "有人？誰？我是以朋友的身分問的！"]] },
    { t: "手機的桌布換了。同事都注意到了，沒有人敢問。", love: 1 },
    { t: "週末不看信箱。這是今年最難，也最好的決定。", love: 1 }],
  aBao: [
    { t: "蹲點第六小時。目前拍到：三隻貓、一位外送大哥、我自己的影子。", r: [["jiangYiChen", "我從後門走了！哈哈哈哈！"]] },
    { t: "聲明：我不是狗仔，我是「有在跑步的記者」。" },
    { t: "鏡頭蓋沒有拿下來，拍了兩百張。黑得很有層次。", r: [["yeZhiXia", "可以裱起來，取名叫《夜》。"]] },
    { t: "今天的消息查了三個來源，全部是假的。省下一篇道歉文，算賺到。" },
    { t: "誰能告訴我，為什麼每一場記者會的便當都是排骨。" },
    { t: "鞋子又破了。這雙跑過四十二場活動，辛苦你了，兄弟。", r: [["linMoLi", "我這裡有贊助的鞋！你穿幾號！"]] },
    { t: "主編說標題要聳動。我寫「震驚！今天天氣很好」。被退稿了。" },
    { t: "跟保全大哥變成朋友了。他還是不讓我進去，但是會請我喝茶。" },
    { t: "有些照片拍到了，不會發。做這行久了，才知道哪張不該按下去。", r: [["guTingYu", "謝謝你。"], ["luChengQian", "嗯。"]] },
    { t: "相機包裡找到一顆不知道哪一年的糖。看了保存期限，已經過期半年。今天跟它道別。" },
    { t: "家裡的貓把我的採訪稿抓成拼圖。拼好了，少一塊，剛好是重點。" },
    { t: "今天沒帶相機，跟朋友吃了一頓飯。原來不用找角度的晚餐，這麼好吃。", near: 1 },
    { t: "有人問我，認識明星是什麼感覺。我說不知道耶，我只認識一個叫 {me} 的朋友，她吃麵會加很多辣。", near: 1, r: [["linMoLi", "這個爆料我可以作證！"]] }],
  linMoLi: [
    { t: "新買的假睫毛掉進泡麵裡了。看著它沉下去的那一刻，我決定今天不戴了。", r: [["aBao", "這張一定要給我拍！！"]] },
    { t: "今天練高音，隔壁教室的人來敲門。結果是來問我歌名的！開心！", r: [["shenYao", "第三個音偏高。"]] },
    { t: "減肥第一天：成功。現在是早上九點。" },
    { t: "下雨天就要穿最亮的襪子！左腳黃色右腳粉紅，不是穿錯！", r: [["jiangYiChen", "我也有一雙！我們是襪子同盟！"]] },
    { t: "收到粉絲寄來的手織圍巾，長到可以圍三個人。誰要一起！" },
    { t: "台上笑得太用力，下來臉頰抽筋。這就是職業傷害吧。" },
    { t: "整理房間找到出道前的日記，第一頁寫：我要讓大家聽完我的歌會想去吃冰。目標沒有變！" },
    { t: "今天有點想哭，就去唱了兩個小時的歌。現在好了，只剩下肚子餓。", r: [["yeZhiXia", "門口有熱湯，去拿。"]] },
    { t: "跟 {me} 約好了，誰先紅誰請客。後來我們決定，一起紅，各付各的。", near: 1 },
    { t: "全世界最幸運的事：半夜傳「睡了嗎」，真的有人回我「還沒，怎麼了」。", near: 1 }],
  jiangYiChen: [
    { t: "導航說「您已抵達目的地」。我面前是一片湖。", r: [["yeZhiXia", "站在原地，拍一張給我看。"]] },
    { t: "新舞步練好了！唯一的問題是，教室的地板現在有一個我的腳印。" },
    { t: "【甜點報告】今日草莓塔，酥度九分，奶油十分，經紀人的表情一分。", r: [["linMoLi", "求店名！！！"]] },
    { t: "今天在電梯遇到瑞俊哥。我們安靜地搭了十二層樓，我覺得很充實。", r: [["luChengQian", "你按錯樓層了。"]] },
    { t: "有粉絲說我的歌陪她考完試。欸，那這張成績單有一點點是我的吧！恭喜妳！！" },
    { t: "把冷氣遙控器當成麥克風唱完了一整首。溫度現在是十六度。" },
    { t: "想問大家，雨傘都是怎麼不弄丟的？今年第六把了，很認真地在問。", r: [["aBao", "第四把在我這裡。"], ["shenYao", "有一把在錄音室。"]] },
    { t: "演唱會散場後，在空空的舞台上躺了一下。原來從那裡看，燈好像星星。" },
    { t: "昨天沒睡好，今天照樣元氣滿滿！……好啦，八分滿。跟你們說實話。" },
    { t: "新歌寫好了！我媽聽完說：「吃飽沒？」我把這個當作五顆星。" },
    { t: "交到一個會看地圖的朋友，人生從此不一樣了。", near: 1, r: [["yeZhiXia", "替她謝謝你，也替你謝謝她。"]] },
    { t: "今天有人誇我安靜的時候也很好。我開心到，又開始講話了。", near: 1 },
    { t: "最近寫的歌全部都是甜的。製作人問我是不是蛀牙了。", love: 1 },
    { t: "回家的時候，燈是亮的。就這樣，晚安。", love: 1, r: [["yeZhiXia", "晚安。睡飽一點。"]] },
    { t: "我今天走路一直笑，撞到電線杆。電線杆，對不起。", love: 1 }],
  luChengQian: [
    { t: "工作人員教我用濾鏡。拍出來有貓耳朵。沒有存。", r: [["jiangYiChen", "瑞俊哥！！！拜託！！我願意付費！！"]] },
    { t: "跑了八公里。遇到一隻不想回家的狗，和牠的主人一起等了一會兒。" },
    { t: "今天的戲沒有台詞。站了六個小時。回家以後，反而想說話。" },
    { t: "舊書店買的書裡，夾著一張二十年前的電影票。希望他們看得開心。", r: [["yeZhiXia", "是哪一部？"]] },
    { t: "經紀人要我多發文。這是一篇。", r: [["jiangYiChen", "哈哈哈哈哈哈這就是我的偶像！！"]] },
    { t: "影展回來。獎沒有拿到，看到三部很好的片。算下來是賺的。" },
    { t: "泡茶，等雨停。雨沒停，茶喝完了。再泡一次。" },
    { t: "新人忘詞，眼眶紅了。我說我出道那年忘過更長的。他笑了，下一次就過了。", r: [["heYuTong", "您也跟我說過這句話。謝謝前輩。"]] },
    { t: "不拍戲的日子，時間走得比較慢。也好。" },
    { t: "有人寄來一張企鵝的貼圖。研究了一下，會動。", near: 1, r: [["jiangYiChen", "是誰改變了我們瑞俊哥！！"]] },
    { t: "長椅的左邊沒有太陽。今天坐了右邊。", near: 1 },
    { t: "學會了怎麼設定專屬鈴聲。只設了一個。", love: 1 },
    { t: "買了第二把傘。", love: 1, r: [["jiangYiChen", "第二把！！等一下！！為什麼需要第二把！！"]] },
    { t: "殺青。有人來接。", love: 1 }],
  yeZhiXia: [
    { t: "今天穿了平底鞋走很遠的路。原來這條街上有三家花店。" },
    { t: "化妝師請假，自己畫了眉毛。左邊是平靜，右邊是驚訝。", r: [["linMoLi", "知夏姐怎樣都美！！兩邊都要！！"]] },
    { t: "給今天覺得自己不夠好的人：先把水喝完，再決定要不要難過。" },
    { t: "在海邊拍照，等一朵雲走開，等了四十分鐘。後來發現，有雲比較好看。" },
    { t: "收到一整箱橘子，附近的鄰居今天都很幸福。", r: [["guTingYu", "公司茶水間代表全體同仁致謝。"]] },
    { t: "有人問怎麼保持優雅。祕訣是，跌倒的時候慢一點站起來。" },
    { t: "把用了十年的相機送去保養。師傅說它很累，但是還想拍。我說我也是。" },
    { t: "今天沒有行程。睡到太陽照到腳踝。" },
    { t: "替一位妹妹拍了照。她說不知道手要放哪裡，後來笑開了，手在哪裡都好看。", near: 1 },
    { t: "喝茶的時候多擺了一個杯子。朋友說十分鐘後到，遲到二十分鐘，帶了我喜歡的餅乾。原諒她了。", near: 1 }],
  suWanQing: [
    { t: "唱了一首沒有人點的歌。最後一排有人跟著唱。" },
    { t: "把「還好」寫進歌詞裡。唱出來才知道，並沒有還好。" },
    { t: "琴弦斷了一根，臨時改了編曲。好像比原本的更對。", r: [["shenYao", "確實。"]] },
    { t: "今天的月亮很薄，像沒寫完的副歌。" },
    { t: "聽了 {me} 的新聲音。嗯，我該回去練琴了。" }],
  heYuTong: [
    { t: "排練時哭了三次，三次的理由都不一樣。導演選了第二次。" },
    { t: "收工後穿著角色的鞋，在棚裡走了一圈，終於知道她為什麼走得那麼快。" },
    { t: "今天對手戲的前輩，等我等了五分鐘，一句話都沒有催。我會記得。", r: [["luChengQian", "慢慢來，比較快。"]] },
    { t: "劇本第四十二頁，畫滿了線。快要看不到字了。" },
    { t: "看了 {me} 最近的工作花絮。不想輸，所以又多練了一個小時。" }]
};
const NPC_FAN = {   // 粉絲在各角色貼文下的留言
  shenYao: ["老師今天也辛苦了", "一個字都沒多說，可是我看了五遍", "每天都在等你發文", "字好少，好喜歡", "翻譯：他今天心情不錯", "敲碗新歌，敲到碗破了"],
  guTingYu: ["請問貴公司還缺人嗎", "這是老闆還是偶像劇男主角", "顧總今天發文了！", "顧總也要記得休息", "下班看到顧總的貼文，心情變好了", "顧總可以多發一點文嗎"],
  aBao: ["阿寶你還好嗎哈哈哈哈", "全台灣最善良的狗仔", "記者大哥辛苦了", "阿寶的貼文每次都好好笑", "每天就靠你這則活下去", "今天也辛苦了，喝口水"],
  linMoLi: ["茉莉今天也好可愛 💗", "茉莉加油！", "妳是我的草莓牛奶", "再笑一個給我看！", "請永遠這麼快樂", "最喜歡茉莉了"],
  jiangYiChen: ["亞特你認真的嗎哈哈哈", "看到你就有電了 ⚡", "經紀人辛苦了", "亞特今天也要好好休息", "全世界最可愛的頂流", "亞特的貼文我每則都看"],
  luChengQian: ["惜字如金，每個字都是金", "影帝發文了！通知有開！", "已截圖收藏", "好像在看一部短片", "短短一句，看了很久", "前輩請多發文 🙏"],
  yeZhiXia: ["女神講話都像詩", "看完心就靜下來了", "今天也想好好過了", "知夏姐今天也好美", "抄進筆記本了", "今天也被溫柔到"],
  suWanQing: ["這句可以直接寫成歌", "每次看到妳發文都好開心", "等妳的新歌", "妳的歌陪我走過很多晚上"],
  heYuTong: ["好認真，好喜歡", "舞台劇求加場", "妳值得更多人看見", "下一部什麼時候上"]
};
const NPC_FAN_LOVE = ["等一下，這則是什麼意思", "我聞到戀愛的味道了", "不管是誰，謝謝你讓他這麼開心", "我先不說話，我先笑", "好的，我今天會失眠", "請幸福，然後繼續發文"];
const NPC_POP = { shenYao: 58, guTingYu: 46, aBao: 32 };   // 沒有上榜資料的角色：粉絲量級（只影響按讚數）
/* ---------- 社群留言互動 ----------
 * SO_TALK[角色]：順序和 npcAll 相同（NPC_POSTS 在前、NPC_MORE 在後），每則兩個「女主留言|角色回覆」
 * SO_MINE[類型]：女主自己發的文，角色會來留言；順序和 MY_POST 的 text（work0＝none）相同，每則 [角色, 留言, "女主回覆|角色再回", …]
 * SO_WRAP：殺青貼文下角色留言（FRIEND_CM）的回覆；都不影響好感 */
const SO_TALK = {
  linMoLi: [
    ["很好看，這次沒有失敗！|真的嗎！！那我今天要走路去公司，讓大家都看到！", "等一下，左邊是不是比較粉？|噓！！那是設計！是設計！"],
    ["難怪我今天買不到！|啊啊啊是妳！我留兩瓶給妳，放在公司冰箱，上面有寫妳的名字！", "妳一個人喝得完嗎？|可以！……大概可以。妳要不要來幫忙？"],
    ["有受傷嗎？|沒有！只有鞋帶受傷了！", "姿勢真的很漂亮，我在旁邊看到了。|妳怎麼沒有扶我啦！！"],
    ["是誇獎，喝了心情會變好。|我要把這句寫在牆上！！", "是會打嗝的意思嗎？|{me}！！妳今天晚餐自己吃！……騙妳的，一起吃。"],
    ["那碗泡麵怎麼辦？|倒掉了！假睫毛可以重買，肚子不能冒險！", "所以今天真的沒有戴假睫毛？|對！結果大家都說我今天眼睛很亮！"],
    ["教我唱高音！|好啊！第一步，先確定隔壁教室有沒有人！", "所以歌名是什麼？|妳也想知道！那妳要當第二個聽到的人喔！"],
    ["加油，已經撐九個小時了！|其中八個小時我在睡覺，嘻嘻。", "那中午一起吃炸雞？|妳是惡魔嗎！！……幾點？"],
    ["真的不是穿錯嗎？|……好啦，一開始是穿錯。後來覺得很好看！", "我也去穿不一樣的襪子！|耶！！拍照給我看！"],
    ["我要一起圍！|那妳站中間，中間最暖！", "第三個人要找誰？|看誰先來搶！阿寶已經在跑了我猜！"],
    ["快去熱敷，再按摩一下。|好～可是按摩的時候又笑出來了，好癢！", "明天試試看笑小一點？|做不到！看到大家就會笑出來嘛！"],
    ["我聽完妳的歌，真的去買冰了。|目標達成！！！我要哭了！！", "日記第二頁寫什麼？|第二頁寫：今天沒有練歌，好累。……不要笑！"],
    ["妳在哪裡？我買宵夜過去。|妳真的很懂我耶……我要吃蔥油餅，加蛋。", "想哭就哭，沒關係的。|嗯！剛剛有哭一點點，然後就唱得更好聽了！"],
    ["各付各的，可是妳都點最貴的。|所以才要各付各的啊！我很有良心的！", "一起紅，說好了。|說好了！打勾勾！大家都是證人！"],
    ["那個人是不是我？|還會有誰啦！今天晚上也不准先睡！", "妳半夜到底都在想什麼？|想說妳睡了沒！"]],
  jiangYiChen: [
    ["三個？那我吃一個算很客氣了。|妳也太少了吧！下次我的分妳半個！最多半個！", "第三個是誰的便當？|……我還以為是多的。經紀人剛剛走過來了，先這樣！"],
    ["我以為是新造型。|對！是新造型！從現在開始就是！", "我有看到，忘了跟你說。|妳看到了！！妳居然忘了！！"],
    ["第十二秒，同手同腳。|妳真的有在看！！我重練，現在就練！", "沒有，跳得很好。|好，今天的練習到此結束，謝謝大家！……開玩笑的，再跳五次。"],
    ["那現在快去睡。|好！……再回三則留言就去！", "你昨天是幾點睡的？|早上六點！可是睡到下午才醒，這樣算有睡飽嗎？"],
    ["湖漂亮嗎？|很漂亮！所以沒有迷路，是來看湖的！", "你站在那裡不要動，會有人去接你。|好。可是有一隻鴨子一直看我，我有點緊張。"],
    ["老師有生氣嗎？|老師叫我在腳印旁邊簽名！", "跳這麼用力，腳不痛嗎？|現在開始痛了，妳一講我就想起來了！"],
    ["經紀人那一分是什麼？|是最後也偷吃了一口！不然是零分！", "分我一半，我幫你一起挨罵。|成交！妳負責站前面！"],
    ["十二樓都沒說話？|有！到了的時候，他說「到了」！", "你按錯幾樓？|我要去三樓。……我們到了十二樓。"],
    ["算你一點點，另外的是她自己努力的。|沒錯！所以我只拿一分，她拿九十九分！", "我也是邊聽你的歌邊背台詞的。|那妳的台詞也有我的一份！今天是大豐收！"],
    ["快把溫度調回來，會感冒！|找不到遙控器了！我剛剛拿去謝幕！", "唱了哪一首？|慢歌！所以才會越唱越冷！"],
    ["把名字寫在傘上。|第五把有寫！現在有人撐著寫著「亞特」的傘走在路上！", "下次出門看到下雨再買。|對耶！這樣就不用怕弄丟！……等一下，那就是第七把了！"],
    ["躺著的時候在想什麼？|想說剛剛大家唱得好大聲，現在好安靜。然後就睡著了，被掃地阿姨叫起來！", "地板不冰嗎？|很冰！可是燈很漂亮，值得！"],
    ["八分就夠了，剩下兩分去睡覺。|好。妳這樣講，我真的有點想睡了。", "謝謝你跟我們說實話。|嘿嘿，說出來就變九分了！"],
    ["所以你吃飽沒？|還沒！妳跟我媽說一樣的話！", "五顆星，我也給五顆。|妳還沒聽耶！……沒關係，我收下了！"],
    ["那個朋友有沒有很辛苦？|她說還好！可是她現在出門都會先拉住我的袖子！", "你現在知道北邊在哪裡了嗎？|知道！她在的那邊！"],
    ["安靜的你可以維持多久？|四分鐘！是我的新紀錄！", "講話的你也很好。|完蛋了，妳這樣說我今天停不下來了！"],
    ["記得刷牙。|有刷！還是很甜！怎麼辦！", "什麼時候可以聽？|第一個給妳聽！偷偷的！"],
    ["晚安，早點睡。|嗯，晚安。今天會睡很好。", "是誰幫你留的燈？|祕密！可是我現在笑得很大聲！"],
    ["有沒有撞傷？|沒有！只有電線杆看起來有點驚訝！", "走路要看前面啦。|有看啊！只是腦袋在看別的地方！"]],
  luChengQian: [
    ["辛苦了。|謝謝。今天終於能睡了。", "就兩個字嗎？|……殺青了。"],
    ["我也抬頭看了，好像真的很像。|妳看的是同一朵嗎？……應該是。", "小時候的那一片，是什麼樣子？|像一隻睡著的狗。"],
    ["好看嗎？|好看。看到忘了喝茶。", "茶涼了就再泡一杯。|正在燒水。"],
    ["請把那張照片給我看。|刪了。……還沒清垃圾桶。", "亞特說他願意付費。|他每天問三次。"],
    ["後來狗回家了嗎？|回了。主人把牠抱回去的。", "八公里！你不累嗎？|還好。等狗的時候有休息。"],
    ["那現在想說什麼？|想說，今天很冷，多穿一點。", "站六個小時，腳還好嗎？|剛泡過熱水。沒事。"],
    ["票後來怎麼辦？|夾回去了。那是他們的。", "是喜劇還是悲劇？|喜劇。所以我想，他們應該笑得很開心。"],
    ["這也算一篇嗎？|經紀人說算。", "可以再多寫一點嗎？|今天天氣很好。……這樣夠了。"],
    ["你也應該要得獎的。|謝謝。下次再試。", "推薦一部給我吧。|有一部講燈塔的。很慢，但是妳會喜歡。"],
    ["第二壺喝完，雨停了嗎？|停了。有點可惜。", "喝這麼多茶，晚上睡得著嗎？|……沒想到這件事。"],
    ["你忘過多長的詞？|整整一頁。導演等我等到便當都涼了。", "那個新人一定會記得你。|希望他記得的是那場戲。"],
    ["休息的時候都在做什麼？|看書，跑步，把杯子洗乾淨。", "難得放假，好好休息。|嗯。妳也找一天。"],
    ["那隻企鵝好可愛，是誰傳給你的？|一個很會用貼圖的人。", "你要不要也傳一張試試看？|傳了。傳錯人，經紀人問我怎麼了。"],
    ["曬太陽很好。|嗯。左邊留給怕曬的人。", "你在等人嗎？|也不算等。剛好有空位。"],
    ["你設了什麼歌？|鋼琴。很輕，不會嚇到人。", "只有一個？那其他人打來怎麼辦？|會震動。"],
    ["一把不夠用嗎？|兩個人，一把會淋到肩膀。", "什麼顏色的？|她選的。深藍色。"],
    ["殺青快樂，早點回家。|正在路上。", "有人來接真好。|嗯。有人來接，比收到花還好。"]],
  yeZhiXia: [
    ["放在哪裡？|放在窗邊。早上起來第一眼就會看到。", "藍色的好難買到！|我去得早。老闆說，再晚十分鐘就沒有了。"],
    ["風的手藝很好。|而且不收費。", "會不會拍到一半頭髮卡進嘴巴？|會。那張我請攝影師刪掉了。"],
    ["借我看！|好，妳慢慢看，不用急著還。", "是什麼樣的書？|講一個人種樹，種了三十年。很慢，很好看。"],
    ["下次帶我去那三家！|好，記得穿平底鞋。", "腳會痛嗎？|不會。穿高跟鞋走十步才會。"],
    ["所以整張臉是什麼表情？|「平靜地嚇了一跳」。", "知夏姐自己畫的也很好看。|謝謝妳。明天還是交給化妝師好了。"],
    ["我剛剛去喝水了。|很好。那現在，還難過嗎？難過也可以。", "謝謝，今天剛好需要這句。|那我再多說一句：妳做得夠多了，休息吧。"],
    ["等四十分鐘，腿不酸嗎？|酸。可是海很好看，就忘了。", "有雲的那張，可以給我看嗎？|傳給妳了。妳看左下角，還有一隻海鷗。"],
    ["還有剩嗎？|有，替妳留了六顆。", "一整箱要剝到什麼時候！|所以才送給鄰居啊。大家一起剝比較快。"],
    ["妳也會跌倒嗎？|上個月才在樓梯口跌過。我站起來的樣子很優雅。", "學起來了。|不過最好還是先不要跌倒。"],
    ["跟它說，辛苦了。|我說了。它「喀嚓」了一聲。", "十年都沒有想過換新的嗎？|想過。後來發現，捨不得的是它拍過的那些人。"],
    ["好羨慕，我六點就起床了。|妳好努力。今天晚上早點睡，算是補我的份。", "太陽照到腳踝是幾點？|十一點。別告訴經紀人。"],
    ["那位妹妹一定很開心。|她後來跟我說，那是她第一張喜歡的照片。", "手真的好難擺！|對吧？所以最好的辦法，就是先逗妳笑。"],
    ["那位朋友下次會準時的！|她每次都這樣說。", "餅乾真的很好吃對不對！|很好吃。所以遲到這件事，我就忘了。"]],
  suWanQing: [
    ["前兩遍為什麼不敢聽？|因為知道哪裡寫得不夠真。", "寫好了請讓我們聽！|好。妳聽完，請說實話。"],
    ["氣象說晚上會下。|那今晚適合彈慢歌。", "雨聲跟鋼琴很配。|嗯。不過要記得關窗，琴怕潮濕。"],
    ["刪掉不可惜嗎？|可惜。但是寫過，就不算白費。", "等它自己回來。|很多歌都是這樣來的。"],
    ["那首歌叫什麼？|沒有名字。那個人走的時候，還在哼。", "最後一排的那個人，一定很高興。|我也很高興。只是當下忘了說。"],
    ["那現在呢，還好嗎？|今天比較好了。謝謝妳問。", "我也常常說「還好」。|那下次，我們都試著說實話吧。"],
    ["現場聽到了，真的很好聽。|那妳聽到的，是唯一一次的版本。", "臨時改編曲，不緊張嗎？|很緊張。手抖的地方，大家以為是抖音。"],
    ["我剛剛也看到月亮了。|那我們看的是同一首歌。", "那副歌什麼時候會寫完？|月圓的時候吧。"],
    ["妳的新歌，我也很期待。|好。那我們都不要偷懶。", "聽到妳這樣說，我好緊張。|不用緊張。我是真的覺得好聽。"]],
  heYuTong: [
    ["「我吃飽了」也能說二十種？|可以。第十四種，是嘴上說吃飽了，其實還想再吃一點。", "最難的是哪一種？|若無其事的那一種。"],
    ["妳真的在劇場地板睡過？|睡過。被舞台監督用手電筒照醒的。", "攝影棚的地板都是電線。|對，翻個身就會壓到。"],
    ["是哪一齣？我也想看。|散場以後才發現忘了留票根。……我去查，再告訴妳。", "好的戲就是會讓人走得很慢。|嗯。我還坐過站了。"],
    ["第二次是為了什麼哭？|想到我媽來看我演戲，坐錯了場次。", "哭三次，眼睛還好嗎？|腫了。明天剛好要拍剛睡醒的戲。"],
    ["她為什麼走得那麼快？|因為鞋子太緊，她又不想讓別人知道。", "拍完還穿著戲鞋在棚裡走，組上沒有找妳嗎？|有。我立刻就還給服裝組了。"],
    ["我也遇過這樣的前輩。|那以後，換我們等別人五分鐘。", "後來那場戲順利嗎？|一次就過了。他只說了一句「很好」。"],
    ["我的劇本也是，連咖啡都滴上去了。|咖啡漬是認真的證明。……水漬是睡著的證明。", "看不到字怎麼辦？|沒關係，都背起來了。"],
    ["那我也要再多練一個小時。|……妳這樣，我今天就回不了家了。", "花絮裡那個 NG，拜託忘掉！|不會忘。因為妳第二次就演對了。"]],
  shenYao: [
    ["那第三版到第八版呢？|繞遠路。", "所以第二版就很好了。|嗯。可是沒有做到第九版，不會知道。"],
    ["四十分鐘，都沒有淋濕嗎？|麥克風沒有。我有。", "那段雨聲會放進歌裡嗎？|會。第三首，妳到時候聽。"],
    ["我的檔名是「真的真的最終版」。|……我看到了。昨天打開過。", "那要怎麼命名才對？|日期。拜託。"],
    ["咖啡少喝一點，喝水。|水也喝完了。", "歌還差多少？|差一句。最難的那一句。"],
    ["太暗了會傷眼睛。|閉著眼睛彈就好。", "要不要找人來修？|修了，就要重新習慣。過幾天再說。"],
    ["我看過你笑。|妳看錯了。", "那下一秒到底有沒有笑？|攝影師先收工了。"],
    ["還好你有寫回去。|嗯。差一點就忘了。", "半夜幾點起來的？|三點。……四點又改了一次。"],
    ["我都會聽到最後一秒。|最後一秒我有留東西。聽得出來嗎？", "所以前奏很重要嗎？|很重要。不好聽的話，第十秒人就走了。"],
    ["七年！它一定很耐用。|修過四次。左邊的線是我自己接的。", "不想試試看新的嗎？|試過。聽起來很好，只是不像我認識的聲音。"],
    ["在錄音室不算休息。|我有坐著。", "那今天請早點回家。|……再十分鐘。"],
    ["我才沒有寫錯字！|「喉嚨」寫成「猴嚨」。字條還在我這裡。", "那有吃嗎？|吃了兩顆。剩下的先留著。"],
    ["那張椅子很好坐。|嗯。所以妳每次都坐到睡著。", "錄音室要變熱鬧了。|別太吵就好。"],
    ["大調很好聽。|嗯。最近寫小調，寫不出來。", "真的不能問原因嗎？|不能。……妳知道就好。"],
    ["湯好喝嗎？|有點鹹。喝完了。", "提早關燈，歌怎麼辦？|明天還在。湯不等人。"],
    ["腳步聲不會影響錄音嗎？|會。所以有人進來，我都先停下來。", "你以前不是最怕吵嗎？|嗯。現在太安靜，反而會看時間。"]],
  guTingYu: [
    ["我今天喝了兩杯！|難怪。採購剛剛問我，豆子怎麼用得這麼快。", "拜託以後不要再壞了。|我跟廠商也是這樣說的，語氣比妳兇一點。"],
    ["我那時候的手也很抖。|看得出來。可是妳沒有往後退。", "祝大家都順利！|謝謝妳。妳有空的話，來替他們打打氣。"],
    ["……我這個月的好像忘了寫。|我知道。所以我才又說了一次。", "統編是幾號？|貼在茶水間的牆上，已經貼兩年了。"],
    ["那你自己呢，回家了嗎？|被妳發現了。現在關燈。", "大家一定很感動。|他們跑得很快，沒有看出來有沒有感動。"],
    ["我只看得懂簽名那一頁。|那下次簽之前，先拿來，我一頁一頁解釋給妳聽。", "我有乖乖看完三遍。|很好。整間公司，大概只有妳和法務做得到。"],
    ["那個人後來怎麼樣了？|我請三個同事輪流教他。他筆記寫得比誰都多。", "我也有很多不會的，可以說嗎？|當然可以。跟我說就好。"],
    ["是你每天澆水的功勞。|其實是清潔的阿姨澆的。我剛剛才知道。", "是什麼顏色的花？|白色的，很小一朵。妳下次來，我指給妳看。"],
    ["那我也可以放假嗎？|當然可以。跟經紀人說一聲，我會准。", "聽到這句，覺得很安心。|那就好。覺得累的時候，也要直接告訴我。"],
    ["豆花好吃嗎？|很好吃，花生煮得很軟。下次可以帶妳去。", "走路回家不累嗎？|走了四十分鐘，有一點累。不過吃完豆花就好多了。"],
    ["他一定很感謝你。|他說謝謝我當年把話講清楚。我讀了兩遍。", "你會回信給他嗎？|已經回了，手寫的。字寫得不太好看，希望他看得懂。"],
    ["布丁好吃嗎？|很好吃。便條我也收起來了。", "這樣不算加班吧！|那我再看一份文件，就算了。"],
    ["謝謝你，牛肉麵很好吃！|那就好。下次換妳選店。", "可以每天都提早十五分鐘嗎？|可以考慮。如果有人每天都願意好好吃飯。"],
    ["是什麼菜？|番茄炒蛋。第一次太鹹，第二次忘了放鹽。", "第三次真的很好吃。|妳說的，我就當真了。"],
    ["換成什麼了？|一個人的背影。這樣就好，不多說了。", "你可以直接告訴他們啊。|不急。讓他們再猜一陣子。"],
    ["真的一封都沒看？|真的。星期一早上有兩百封，也沒有後悔。", "那週末都做了什麼？|睡到九點，去買菜，走了很遠的路。都很好。"]],
  aBao: [
    ["貓有拍清楚嗎？|超清楚！比我拍過的明星都清楚！", "六個小時，有吃東西嗎？|有！外送大哥送錯一杯珍奶給我，今天最大的收穫！"],
    ["可是你都蹲在草叢裡。|那是……跑步中間的休息！", "狗仔記者，快回家休息。|妳把兩個都講了啦！！"],
    ["兩百張都沒發現？|我還覺得今天光線怎麼那麼有感覺！", "辛苦了，請你喝飲料。|還是妳最好！我要大杯的！今天的心需要大杯的！"],
    ["有查證的記者最棒。|欸，妳這句可以幫我寫給主編看嗎？", "假消息說了什麼？|說有個歌手會飛。我查了三個來源耶！我為什麼要查三個！"],
    ["也有雞腿的吧？|有！可是我到的時候，永遠只剩排骨！", "下次我幫你留一個雞腿。|妳說的喔！我截圖了！這是有證據的！"],
    ["跟它說聲謝謝再丟。|捨不得丟啦，我把它放在鞋櫃上當長官。", "快去買雙新的，腳會痛。|好啦，已經在特價區蹲點了！這次一定蹲得到！"],
    ["我會點進去看耶。|妳看！有讀者！我要把這則給主編看！", "後來改成什麼？|改成「驚！今天居然沒下雨」。過了。我也不懂。"],
    ["他泡什麼茶？|烏龍茶！還配花生！我現在都專程去找他！", "那你去是為了工作，還是為了喝茶？|……本來是工作。"],
    ["你是個好人，阿寶。|哎唷不要突然這樣講，我不會接啦！", "那張照片，後來呢？|刪掉了。我記得就好。"],
    ["還好你有先看保存期限！|對！今天的我，終於有一點生活常識了！", "你本來是不是想吃掉它？|……想了三秒。真的只有三秒！"],
    ["也許貓覺得那段寫得不好。|妳跟我主編說一樣的話……", "那個重點，你還記得嗎？|記得！就是那天便當很好吃！"],
    ["是跟誰吃的？|就、就一個朋友啊，還有誰。……吃很多的那個。", "下次換我請客。|妳上次也這樣說！我有記帳！"],
    ["你也加很多辣，還邊吃邊哭！|那是麵太感人！不是辣！", "下次一起去吃！|走！老闆說我們兩個去，辣椒要另外算錢！"]]
};
const SO_MINE = {
  work: [
    [["linMoLi", "背影也很可愛！轉過來轉過來！", "轉過去就被導演抓到了啦！|那我去現場看！我帶飲料，導演就不會罵了！", "妳猜我是什麼表情？|肚子餓的表情！我太懂妳了！"],
     ["guTingYu", "進度順利就好。有任何需要，直接跟公司說。", "很順利，謝謝你！|好。那我就放心等成品了。", "需要好吃的便當！|收到。明天請他們換一家。"],
     ["jiangYiChen", "我認得！那是認真的背影！", "你怎麼看得出來？|因為肩膀很用力啊！記得放鬆，深呼吸！", "你要不要來探班？|要！！地址給我！……不對，給經紀人，我會迷路！"]],
    [["aBao", "妳出什麼？妳每次都出剪刀對不對！", "你怎麼知道！|我是記者耶！觀察妳很久了！……這句話好像怪怪的。", "那下次你來幫我猜。|我都出布，我也沒有贏過。"],
     ["shenYao", "冰的少喝。", "我買的是溫的！|嗯。那沒事了。", "一口而已……|一口也是冰的。"],
     ["yeZhiXia", "買了幾杯？手提得動嗎？", "十二杯！燈光大哥有幫我提。|那就好。下次猜拳，試試看先出石頭。", "手好酸喔。|回家用熱毛巾敷一下，明天會舒服很多。"]],
    [["luChengQian", "翻到捲起來，就快要背起來了。", "你的劇本也會這樣嗎？|會。有一本已經合不起來了。", "可是我還是會忘詞。|正常。睡一覺，明天會自己跑出來。"],
     ["linMoLi", "我的台詞本是乾淨的！因為我還沒打開！", "快打開！！|好啦好啦！妳陪我對詞，我請妳喝草莓牛奶！", "明天不是要拍了嗎？|……妳為什麼要提醒我！！"],
     ["guTingYu", "看得出來，妳很用心。", "因為這個角色我很喜歡。|觀眾看得出來的。別忘了也要睡覺。", "是我記性不好啦！|那更不容易。辛苦了。"]]],
  work0: [
    [["shenYao", "關燈前那一遍，拍子穩了。", "你有聽到？|門沒關。……剛好路過。", "真的嗎！我自己都沒發現。|所以我說出來，讓妳知道。"],
     ["guTingYu", "練到這麼晚，回家的路上小心。", "已經到家了！|好。早點休息，明天的課我會請老師晚半小時開始。", "你怎麼也還沒睡？|剛要睡，就看到妳的貼文。"],
     ["linMoLi", "鏡子裡的人超棒的！我說的！", "鏡子裡還有妳在後面做鬼臉。|被發現了！我是在幫妳加油！", "明天也一起練嗎？|一起！但是要先吃早餐！"]],
    [["aBao", "便當是什麼口味？這很重要！", "三杯雞！|三杯雞！！妳那邊還缺學生嗎！", "跟你一樣，排骨。|兄弟！我們是排骨同盟！"],
     ["jiangYiChen", "體能課！妳撐幾分鐘？", "棒式，一分鐘。|很厲害了！我第一次只有二十秒，還說是地板太滑！", "我現在連手機都拿不起來。|哈哈哈我懂！記得拉筋，不然明天會更慘！"],
     ["shenYao", "聲樂課之後別再大聲說話。", "知道了，現在開始用打字的。|很好。……字也不用打那麼多。", "可是演技課要吼耶。|用肚子的力氣，不要用喉嚨。下次教妳。"]]],
  promo: [
    [["linMoLi", "我已經設好鬧鐘了！設了五個！", "妳哪一次有被鬧鐘叫醒！|所以才要五個啊！！", "謝謝妳，妳是最棒的。|妳才最棒！《{t}》一定會很紅！"],
     ["guTingYu", "公司這邊都準備好了。妳只要好好睡一覺。", "緊張得睡不著。|那就什麼都別想。該做的，妳都已經做完了。", "好，今天十點就睡！|我會記得這句話的。"],
     ["aBao", "《{t}》的消息我忍了一個月沒有爆！快誇我！", "阿寶你最有義氣了！|嘿嘿嘿！我可以把這句裱起來嗎！", "你忍得很辛苦吧？|超辛苦！我連作夢都在摀嘴巴！"]],
    [["shenYao", "第十二秒。看到了。", "你有發現！|第三遍才發現。藏得不錯。", "那個是我的主意喔。|……看得出來。"],
     ["jiangYiChen", "第十二秒那個是什麼！！我看了二十遍！！", "看了二十遍還沒找到嗎？|給我一點提示！左邊還是右邊！", "正式版你就知道了。|好壞喔！！我今天睡不著了啦！"],
     ["luChengQian", "剪接很乾淨。會去看。", "真的嗎！我好開心。|嗯。看完再跟妳說。", "可以給我一點意見嗎？|現在沒有。等看完整的。"]],
    [["yeZhiXia", "已經告訴三個朋友了。", "謝謝知夏姐！|不客氣。她們說，早就知道了。", "是哪三位？|花店老闆、鄰居奶奶，還有我自己。"],
     ["aBao", "我告訴巷口賣麵的老闆了！他說要送妳一顆滷蛋！", "幫我跟老闆說謝謝！|好！那顆蛋我先幫妳吃掉，怕它涼！", "為什麼不是送你？|對耶！！我去問他！"],
     ["linMoLi", "我告訴全公司了！用廣播！", "妳用廣播？！|只有一下下！然後老闆就走過來了！", "難怪大家都在看我。|不客氣！！"]]],
  life: [
    [["linMoLi", "最後一個？！我排在妳後面的後面耶！！", "分妳一半，快過來。|我就知道！我已經在路上了！", "對不起，已經吃完了。|{me}！！！……好吃嗎？"],
     ["shenYao", "甜的。唱歌前別吃。", "今天沒有要唱歌！|嗯。那可以。", "你要不要吃吃看？|……半個。"],
     ["guTingYu", "運氣用完了沒關係，明天的我先替妳準備好了。", "明天有什麼？|一整盒。還沒跟同事說，先別聲張。", "你也喜歡泡芙嗎？|還好。只是看妳吃，會覺得很好吃。"]],
    [["yeZhiXia", "是什麼植物？記得偶爾轉動花盆，讓每一面都曬到太陽。", "是薄荷！|薄荷很好照顧，連忘記澆水的人都種得活。", "原來要轉花盆，我都不知道。|沒關係，它還是長出來了，表示它很喜歡妳家。"],
     ["guTingYu", "妳也很努力，別輸給它了。", "那我也要長新葉子。|妳已經長很多了，只是自己沒看到。", "它只要曬太陽就好，好羨慕。|那週末也去曬曬太陽吧。"],
     ["aBao", "我家的仙人掌死了三盆，妳可以開班授課嗎？", "仙人掌怎麼會死掉？|我怕它渴，每天都幫它澆水！", "第一課：不要澆那麼多水。|太晚了老師！！它們已經去游泳了！"]],
    [["shenYao", "……那是什麼湯？", "玉米排骨湯。|加糖。……玉米本來就甜，也許還好。", "你要喝嗎？|不要。……留一碗，我看看有多甜。"],
     ["linMoLi", "天才！這是新口味！下次煮給我喝！", "妳確定？|我相信妳！……我會先帶胃藥！", "妳不是只會泡麵嗎？|泡麵也是料理！要看水量的！"],
     ["jiangYiChen", "我上次把洗碗精當成橄欖油！妳贏我很多！", "你沒有吃下去吧！|沒有！鍋子一直冒泡泡，我就覺得怪怪的！", "我們都離廚房遠一點吧。|好！那以後就一起叫外送！"]],
    [["luChengQian", "這邊也是粉紅色。", "你也在看嗎？|嗯。站在路邊看了十分鐘。", "有拍照嗎？|沒有。用看的比較好。"],
     ["yeZhiXia", "傍晚的光只有二十分鐘，妳選對時間醒來了。", "是被熱醒的啦。|那也要謝謝那個熱。", "剛剛真的好美。|好好記住，寒流的時候可以拿出來想。"],
     ["guTingYu", "會議開到一半，大家都轉頭看窗外了。", "那會議怎麼辦？|暫停五分鐘。沒有人反對。", "原來我們看的是同一片天空。|是啊。妳那邊應該看得比較清楚。"]],
    [["linMoLi", "裡面是不是有我找很久的那雙！", "粉紅色的那雙？|對！！妳什麼時候借走的！！", "真的不是妳的啦！|那借我穿！這樣就變成我的了！"],
     ["aBao", "三雙！我連一雙好的都沒有！", "你穿幾號？|42！女生的鞋我也可以考慮！……算了當我沒說。", "先把你那雙破的換掉！|它還可以再跑一場！一場就好！"],
     ["jiangYiChen", "我有找到五頂帽子！都是同一頂！", "為什麼買五頂一樣的？|每次都以為弄丟了啊！結果它們都在家等我！", "那分我一頂？|好啊！這樣我們就是帽子同盟！"]]],
  thanks: [
    [["linMoLi", "五頁！！是哪位天使！我也想寫給妳！", "妳寫！我會看！|好！第一頁先寫：妳欠我一個泡芙！", "妳每天都有傳訊息給我啊。|那些加起來有五百頁了吧！"],
     ["guTingYu", "這樣的信，請好好收著。以後累的時候，拿出來看。", "我放在床頭了。|那是最好的位置。", "看完哭了一下。|是好的眼淚就好。"],
     ["luChengQian", "我也收過一封。到現在還帶著。", "上面寫了什麼？|「今天也請好好吃飯。」就這一句。", "帶在身上嗎？|在劇本的最後一頁。"]],
    [["shenYao", "累就停。沒有人會怪妳。", "再一下下就好。|……妳上次也這樣說。早點回家。", "你也是喔。|嗯。一起收工。"],
     ["jiangYiChen", "我也是！看到留言就會充電！我們是同一種電池！", "那你現在有幾分？|看到妳的貼文，變八十五分了！", "你今天也很累吧？|有一點。所以剛剛那句，我也是說給自己聽的。"],
     ["yeZhiXia", "累的時候，坐下來也算是在往前走。", "我喜歡這句。|送給妳。今晚好好泡個腳。", "那我現在坐下來了。|很好。茶也可以倒一杯了。"]],
    [["aBao", "我是從妳還沒什麼人認識的時候就在的！舉手！", "你那時候還躲在牆角！|那是取材！！……好啦，是我的榮幸。", "謝謝你一直都在。|完了，我眼睛進沙子了。室內的沙子。"],
     ["linMoLi", "我是第一天！我一定是第一天！", "妳是第一個跟我說話的人。|對吧對吧！我眼光超好的！", "妳第一次見面就請我喝飲料！|對吧！現在換妳請我了！嘿嘿！"],
     ["guTingYu", "看到這麼多人留下來，我也很高興。", "謝謝你當初選了我。|是妳自己走過來的。我只是把門打開。", "以後會有更多人的。|我相信。妳慢慢來就好。"]],
    [["shenYao", "嗯。晚安。", "你怎麼這麼快就回了？|……剛好看手機。", "你也早點睡，不准熬夜。|妳先睡。我再十分鐘。"],
     ["jiangYiChen", "晚安！！全世界都晚安！！", "太有精神了吧，這樣睡得著嗎？|說完就沒電了……晚……", "晚安，不要再滑手機了。|妳怎麼知道！好，我放下了！真的！"],
     ["yeZhiXia", "晚安。窗戶記得留一點縫，今天的風很舒服。", "真的耶，好舒服。|那就好好睡，明天見。", "晚安，知夏姐。|晚安。作個好夢。"]]]
};
const SO_WRAP = {
  "辛苦了！！晚上宵夜我請，《{t}》要第一個講給我聽 💕": ["我要吃滷味！|沒問題！我連豆干都幫妳夾好了！", "妳上次也說妳請！|這次錢包真的有帶！我檢查過了！"],
  "我家 {me} 最棒！《{t}》我要看三遍！": ["三遍也太多了啦！|不多！第一遍看妳，第二遍看妳，第三遍才看劇情！", "謝謝妳！等一下抱一個。|現在就抱！隔著手機抱！"],
  "《{t}》的和聲我可以去唱嗎！不收錢！": ["當然好，妳來！|耶！！我現在就開始喝溫水！", "妳不要唱得比我大聲喔。|我會努力忍住！……努力！"],
  "《{t}》的現場花絮照我有留著！（放心，沒有要公開！）": ["快傳給我看！|傳了！第三張妳閉眼睛，可是很可愛！", "你什麼時候拍的？|妳吃便當的時候！吃得超專心！"],
  "我那天路過《{t}》現場，被保全請出來了 😭": ["你真的是路過嗎？|……路過了四次。", "下次先跟工作人員登記，別再被請出去了。|好！我下次一定走正門！"],
  "《{t}》辛苦了。明天上午不排行程，請好好休息。": ["太好了！我要睡到中午！|請便。中午以前，不會有人打給妳。", "你也一起休息嘛。|我考慮一下。……好，晚一小時進公司。"],
  "拍攝成果很好。便當的發票記得交給公司。": ["發票……我找找看。|不急。上次那張，也還在找嗎？", "收到！這次有寫統編！|太好了。財務部會很感動的。"],
  "《{t}》第二段的呼吸，留著。那樣很好。": ["我還以為你會叫我重錄。|本來想。聽了三遍，就不想了。", "那是我不小心的啦。|不小心的，才像真的。"],
  "《{t}》聽過了。……不錯。": ["「不錯」是幾分？|以我的標準，很高。", "就兩個字喔？|很好聽。……四個字了。"],
  "《{t}》殺青怎麼沒有找我！我要去探班的！": ["怕你迷路啊！|……好，這個理由我接受！", "下次第一個找你！|說好了！我要帶一百個甜甜圈去！"],
  "《{t}》的海報給我一張！我要貼在練舞室！": ["要簽名嗎？|要！簽大一點！寫「給不會迷路的亞特」！", "貼在練舞室，會被大家看到耶。|就是要給大家看啊！"],
  "《{t}》出來我要第一個翻跳，先說先贏！": ["那我要看第一手影片！|好！同手同腳的版本也給妳看！", "這首沒有舞蹈耶。|沒關係！現在有了！"],
  "《{t}》，期待成品。": ["謝謝！我也好期待。|嗯。會去看。", "你會看到最後嗎？|會。片尾名單也會看完。"],
  "殺青後第一天最容易感冒。早點休息。": ["你怎麼知道我打噴嚏了？|……猜的。喝點熱的。", "好，今天早點睡。|嗯。戲已經拍完了，可以放心睡。"],
  "《{t}》那個導演很嚴格。妳做到了。": ["他真的好可怕！|我知道。我也被他罵過。", "聽你這樣說，我好想哭。|可以哭。殺青的人都可以。"],
  "恭喜《{t}》收工。花束記得剪斜口再插水。": ["剛剪好，現在很漂亮！|很好。每兩天換一次水，可以陪妳一個星期。", "已經直接插進水瓶了……|沒關係，現在剪也來得及。"],
  "《{t}》我會去看，帽子和口罩都準備好了。": ["還是會被認出來吧？|那我就說，我是妳的粉絲。這是實話。", "我們一起去看！|好。爆米花我來買。"]
};
const SO_SEEN = ["本人回覆了！！", "等等，你們感情也太好了吧", "這兩個人的對話我可以看一整天", "截圖了截圖了", "原來你們認識！！", "我也想被回覆 😭", "這串好好笑", "多聊一點，我們愛看"];   // 路人看到兩人對話的反應
/* ---------- 社群新增內容 ----------
 * NPC_PLUS：接在各角色貼文後面。t=貼文 th=角色們在留言區的一來一往（照順序，全部認識才會出現）near／love 同 NPC_MORE talk=女主可留的兩句「留言|回覆」
 * MY_PLUS：女主的新貼文，[貼文, 三位角色的留言（同 SO_MINE）, 角色之間的一來一往（可省略）] */
const NPC_PLUS = {
  shenYao: [
    { t: "錄音室借人三天。回來發現，琴鍵上有餅乾屑。", th: [["linMoLi", "不是我！我吃的是洋芋片！"], ["shenYao", "……也有洋芋片。"], ["jiangYiChen", "對不起，餅乾是我的……"], ["shenYao", "你們兩個，明天來擦琴。"]], talk: ["那我去幫忙擦！|妳不用。妳那天只喝水，我記得。", "他們擦得乾淨嗎？|不期待。我自己會再擦一次。"] },
    { t: "有人說我的貼文像簡訊。以前的簡訊，一則要三塊錢。", th: [["aBao", "所以你是在省錢？"], ["shenYao", "習慣。"], ["guTingYu", "合約的附註也麻煩你寫多一點。"], ["shenYao", "好。"], ["guTingYu", "……就是這個意思。"]], talk: ["那這則大概要九塊錢。|嗯。今天多花了一點。", "現在傳訊息不用錢了喔。|知道。所以才回妳這麼多字。"] },
    { t: "便利商店的店員問我是不是沈曜。我說不是。他說，也對，本人應該比較高。", th: [["linMoLi", "哈哈哈哈哈哈哈哈哈！！"], ["shenYao", "不好笑。"], ["yeZhiXia", "抱歉，我也笑了。"], ["aBao", "這則可以當明天的頭條嗎！"], ["shenYao", "不可以。"]], talk: ["你明明就很高！|……嗯。謝謝。", "下次就說你是。|說了，還要簽名。簽名要排隊。"] },
    { t: "今天聽了一整天別人的歌。有三首，寫得比我好。", th: [["suWanQing", "哪三首？"], ["shenYao", "其中一首是妳的。"], ["suWanQing", "……那我今天可以早點睡了。"]], talk: ["是哪三首，我也想聽。|晚點把歌單傳給妳。照順序聽。", "你的也很好聽。|妳聽過最新的那首嗎？……還沒放出來。下次放給妳聽。"] },
    { t: "琴行老闆送我一個節拍器。壞的。他說，反正你也不看它。", th: [["guTingYu", "它可以放在我的會議室。有些會，開得太慢。"], ["shenYao", "它是壞的。會更慢。"]], talk: ["修得好嗎？|修好了。慢了半拍，我覺得剛好。", "那你要放在哪裡？|放在窗邊。當擺飾。"] },
    { t: "有人把我的咖啡換成熱牛奶。我喝完了才發現。", near: 1, th: [["linMoLi", "怎麼可能喝完才發現啦！"], ["shenYao", "在想事情。"], ["yeZhiXia", "那個人做得很好。"]], talk: ["昨天有睡好嗎？|有。七個小時。很久沒有這樣了。", "不知道是誰做的呢。|杯子下面壓著字條，畫了一隻羊。……只有妳會畫。"] },
    { t: "去看了海。沒有帶錄音機。", love: 1, th: [["aBao", "一個人嗎？"], ["shenYao", "你猜。"], ["aBao", "你居然會打「你猜」！！我現在手在抖！！"]], talk: ["海好看嗎？|沒什麼看海。", "下次記得帶錄音機。|不用。那天的聲音，我都記得。"] }],
  guTingYu: [
    { t: "公司尾牙的抽獎，頭獎是三天特休。財務部的歡呼聲，我在樓上都聽見了。", th: [["linMoLi", "藝人可以抽嗎！我要抽！"], ["guTingYu", "妳上週才放過假。"], ["linMoLi", "那是上週的我！不是今天的我！"]], talk: ["我也想抽！|妳的假不用抽。想休息的時候，直接跟我說。", "你自己有抽嗎？|我抽到一台氣炸鍋。正在研究怎麼打開。"] },
    { t: "今天收到一份企劃，標題是「讓老闆多笑的十個方法」。沒有人承認是誰寫的。", th: [["jiangYiChen", "第三點寫得很好耶！說故事給老闆聽！"], ["guTingYu", "我沒有公布內容。你怎麼知道第三點？"], ["jiangYiChen", "……先去練舞了！大家再見！"]], talk: ["你採用了幾個？|三個。說笑話那一項，我還在練習。", "所以現在有多笑嗎？|看到他匆忙逃走的時候，有。"] },
    { t: "影印機旁邊貼了一張紙：「請溫柔地對待我」。今天它沒有卡紙。", th: [["yeZhiXia", "對人也適用。"], ["guTingYu", "已經請同事把它貼到會議室了。"]], talk: ["那張是我貼的！|原來是妳。它今天印了兩百張，表現很好。", "我也要貼一張在背後。|不用貼。我會記得。"] },
    { t: "開車等紅燈的時候，隔壁車在放我們公司的歌。我把窗戶打開了一點。", th: [["linMoLi", "是誰的歌！是我的嗎！"], ["guTingYu", "是妳的。他連和聲都會唱。"], ["linMoLi", "我要哭了！！那個人在哪裡！我要抱他！"], ["guTingYu", "他已經左轉了。"]], talk: ["有跟著一起唱嗎？|小聲地唱了兩句。請不要告訴別人。", "聽到的時候在想什麼？|想說，大家的努力，真的有人聽到。"] },
    { t: "替一位離職的同事寫推薦信。寫到第二頁，才發現自己捨不得。", th: [["yeZhiXia", "你可以把這句也寫進去。"], ["guTingYu", "寫了。"]], talk: ["他一定會常常回來的。|他說會帶蛋糕來。我決定相信他。", "你是個好老闆。|謝謝。這句話，我今天很需要。"] },
    { t: "有人教我用手機拍照要先擦鏡頭。原來過去五年的照片都有霧，不是氣氛。", near: 1, th: [["aBao", "哈哈哈哈我以為你是故意的耶！"], ["guTingYu", "你怎麼不告訴我。"], ["aBao", "我以為那是老闆的風格！"]], talk: ["那現在拍的很清楚了吧？|很清楚。第一張拍了窗外，第二張拍了教我的人。", "用什麼擦的？|領帶。……後來才知道，應該用眼鏡布。"] },
    { t: "早餐做了兩份。烤焦的那份，我說是我喜歡的口味。", love: 1, th: [["aBao", "兩份？？？"], ["linMoLi", "阿寶！安靜！吃你的飯糰！"]], talk: ["烤焦的也分一點給別人吃啊。|不行。好的那一份，才是要給人的。", "明天換人做吧！|好。那我負責洗碗，還有稱讚。"] }],
  aBao: [
    { t: "幫主編買咖啡，他說隨便。我買了一杯「隨便」回來，店裡真的有賣。", th: [["jiangYiChen", "好喝嗎！"], ["aBao", "是苦瓜汁。"], ["jiangYiChen", "哈哈哈哈哈主編還好嗎！"], ["aBao", "他現在每次都講得很清楚。"]], talk: ["這招我學起來了。|小心用！我下午多寫了兩篇稿！", "你自己喝了什麼？|珍奶！我講得很清楚：半糖少冰！"] },
    { t: "為了追一則新聞跑了三站，才發現我追的是送貨的叔叔。他還以為我要搶貨。", th: [["guTingYu", "人沒事就好。"], ["aBao", "沒事！後來我幫他搬了兩箱水！"], ["yeZhiXia", "這才是今天的好新聞。"]], talk: ["你跑得比車快？|他一直遇到紅燈！老天爺都在幫我追錯人！", "手會不會酸？|兩隻手都舉不起來！我現在是用下巴在打字！"] },
    { t: "相機保養好了，師傅問我最想拍什麼。我想了很久，說：吃飯的時候，大家都在笑的那種。", th: [["linMoLi", "阿寶你今天怎麼這麼感人！"], ["aBao", "我一直都很感人好不好！"], ["luChengQian", "這張，可以拍。"]], talk: ["那下次吃飯，你來拍。|好！可是我也要在裡面！要設定時！", "師傅說了什麼？|他說，那你應該少拍一點躲在車裡的。……很有道理。"] },
    { t: "我媽問我什麼時候要上電視。我說我是拍電視上的人的人。她說，那你後腦勺有上嗎。", th: [["jiangYiChen", "有！上次我的採訪，你的後腦勺有入鏡！"], ["aBao", "真的假的！第幾分鐘！！"], ["jiangYiChen", "第三分鐘！還搔了一下頭！"]], talk: ["你媽媽好可愛！|她現在每天都在看新聞，找我的後腦勺！", "下次轉過來揮手啊！|會被主編罵！……揮一根手指可以嗎？"] },
    { t: "今天下大雨，躲在騎樓下，旁邊也站著一個我追了半年的明星。我們聊了二十分鐘的火鍋料。", th: [["luChengQian", "豆皮。"], ["aBao", "你怎麼可以自己講出來啦！！"], ["yeZhiXia", "我投芋頭一票。"], ["luChengQian", "芋頭會化掉。"]], talk: ["那你有拍照嗎？|沒有。那二十分鐘我放假。", "你最喜歡哪一種火鍋料？|蛋餃！這個問題我可以寫三千字！"] },
    { t: "搬家整理出一箱底片，最舊的一張，是我第一天上班拍到自己的手指。", near: 1, th: [["linMoLi", "好珍貴！這是你的出道作！"], ["aBao", "還有第二張，是另一根手指。"]], talk: ["兩根手指都拍得很好。|對吧！對焦超準的！就是沒有對到別人！", "搬家怎麼沒叫我幫忙？|怕妳閃到腰啊！大明星的腰很貴的！不過搬完要請吃火鍋，妳要來！"] },
    { t: "有件事不能寫，也不能說，只好在這裡說：我今天很替我的朋友高興。", near: 1, th: [["guTingYu", "嗯，我也是。"], ["linMoLi", "我也是！雖然我不知道是誰！"], ["aBao", "妳明明就知道！"]], talk: ["那個朋友一定也很高興。|她最好是！我為了她憋到臉都紅了！", "謝謝你沒有寫。|小事！……不過消夜可以算在妳那邊嗎？"] }],
  linMoLi: [
    { t: "我學會做蛋糕了！！雖然中間凹下去一個洞，但是可以放草莓！這叫設計！", th: [["jiangYiChen", "我願意當試吃的人！我什麼都吃！"], ["linMoLi", "你昨天才說你要控制飲食！"], ["jiangYiChen", "昨天是昨天！"], ["yeZhiXia", "你們兩個，記得喝水。"]], talk: ["放多一點草莓就看不到洞了！|對！！妳也是設計師！！", "真的可以吃嗎？|可以！我吃了三塊，現在還活著！"] },
    { t: "今天練舞，老師說我像一隻快樂的螃蟹。我問是稱讚嗎，老師說，快樂那部分是。", th: [["shenYao", "螃蟹的拍子也錯了。"], ["linMoLi", "你又沒有看到！！"], ["shenYao", "音樂從隔壁傳過來。腳步聲也是。"]], talk: ["橫著走也很可愛！|那我要把它編進新歌裡！叫螃蟹步！", "我也去練，陪妳當螃蟹。|兩隻螃蟹！我們要出道了！"] },
    { t: "在電梯裡唱歌，唱到最高音，門打開了。外面站著老闆，還有十個客人。", th: [["guTingYu", "客人都說很好聽。"], ["linMoLi", "真的嗎！！"], ["guTingYu", "真的。有一位以為是我們安排的迎賓節目。"]], talk: ["然後妳怎麼辦？|我鞠躬！然後按關門！按了好多下！", "妳是全公司最會迎賓的人！|我要加薪！老闆有看到嗎！"] },
    { t: "請問大家，冰箱裡的布丁上面寫「不要吃我」，是布丁寫的還是人寫的？急。已經吃了。", th: [["aBao", "是我寫的！！那是我的布丁！！"], ["linMoLi", "你又不是我們公司的！為什麼布丁在這裡！"], ["aBao", "……借放一下嘛。"]], talk: ["快去買一個還他！|買了！買了兩個！可是我又吃掉一個！", "好吃嗎？|超好吃！所以我才吃得那麼快！"] },
    { t: "晚上走路回家，發現我的影子的髮型比我好看。明天要叫設計師照著影子剪！", th: [["yeZhiXia", "是路燈的功勞。"], ["linMoLi", "那我可以帶著路燈出門嗎！"], ["aBao", "我有閃光燈！我可以跟在妳後面！"], ["linMoLi", "你本來就跟在大家後面啊！"]], talk: ["妳本人比影子好看！|啊啊啊我要把這句設成鬧鐘！", "到家了嗎？|到了到了！影子也到了！"] },
    { t: "我存了一張我們的合照當桌布！照片裡有人閉眼睛，我不會說是誰。", near: 1, th: [["aBao", "是我拍的！閉眼睛的是她不是我！"], ["linMoLi", "阿寶你這樣大家就知道了啦！"]], talk: ["換掉！快換掉！|不要～～妳閉眼睛的樣子像在許願，很可愛！", "閉眼睛的不是我。|{me}，妳這樣是自己承認喔！"] },
    { t: "今天有人幫我綁頭髮，綁得歪歪的。我就這樣上節目了，誰都不准說不好看！", near: 1, th: [["yeZhiXia", "很好看。歪的那邊特別好看。"], ["heYuTong", "我覺得很有角色感。"]], talk: ["下次我會綁正的……|不要！歪的才是妳綁的！別人學不來！", "主持人有說什麼嗎？|他問我是不是新造型！我說對，是手工的！"] }],
  jiangYiChen: [
    { t: "我學會煎蛋了！第一顆黑的，第二顆黑的，第三顆，灰的！有進步！", th: [["yeZhiXia", "火轉小一點。"], ["jiangYiChen", "可以轉小喔！！"], ["luChengQian", "……你先不要動。我過去。"]], talk: ["第四顆一定會是黃的！|是黃的！！我做到了！可是掉在地上了！", "廚房還好嗎？|警報器有叫一下下，它是在幫我加油！"] },
    { t: "今天的訪問問我最想跟誰一起被困在電梯裡。我說瑞俊哥，因為很安靜，可以睡覺。", th: [["luChengQian", "我會走樓梯。"], ["jiangYiChen", "瑞俊哥！！！"], ["luChengQian", "開玩笑的。"], ["jiangYiChen", "你會開玩笑了！！大家快看！！"]], talk: ["那我呢，我也很安靜啊。|妳跟我在一起，電梯會變成 KTV！", "你在電梯裡真的睡得著嗎？|站著就可以！上次睡到一樓又回到十二樓！"] },
    { t: "買了一盆小番茄，名字叫阿紅。目前它是綠的，但是我對它有信心。", th: [["linMoLi", "阿紅加油！！"], ["shenYao", "太常講話，植物會累。"], ["jiangYiChen", "真的嗎！！那我改用唱的！"], ["shenYao", "……更累。"]], talk: ["阿紅今天好嗎？|很好！長高了一公分！也可能是我蹲低了！", "變紅了要不要吃？|不行！它是家人！……可以吃它的小孩嗎？"] },
    { t: "襪子又只剩一隻了。另外一隻你在哪裡，我不生氣，回來就好。", th: [["linMoLi", "在我這裡！！你上次來練舞脫在這裡的！"], ["jiangYiChen", "它過得好嗎？"], ["linMoLi", "它現在是我的手機套！"]], talk: ["反正你都穿不同隻的啊。|對耶！那我根本沒有弄丟！我只是有很多種搭配！", "我也有一隻找不到另一半的。|那我們湊一雙！剛剛好！"] },
    { t: "工作人員說我謝謝講太多次了，今天算了一下，一百三十二次。謝謝他幫我算！啊，一百三十三。", th: [["guTingYu", "這是很好的習慣。"], ["jiangYiChen", "謝謝顧總！一百三十四！"], ["aBao", "我幫你記著！"], ["jiangYiChen", "謝謝阿寶！一百三十五！"]], talk: ["不客氣，一百三十六。|哈哈哈妳幫我加的！謝謝！一百三十七！", "講這麼多，喉嚨會痛喔。|對耶，謝謝提醒！……啊！"] },
    { t: "有人教我看星星。她指了很久，我一直說看到了，其實我在看她的手。", love: 1, th: [["yeZhiXia", "你現在說出來了。"], ["jiangYiChen", "啊。"], ["luChengQian", "已經有兩萬人看到了。"], ["jiangYiChen", "啊啊啊啊啊！！"]], talk: ["所以你到底看到哪一顆？|……最亮的那顆！我現在馬上去找！", "下次她會再教你一次的。|真的嗎！那我還要學不會！"] },
    { t: "冰箱上貼了一張字條：記得吃早餐。我捨不得撕下來，所以天天都有吃早餐！", love: 1, th: [["linMoLi", "是經紀人寫的對不對～"], ["jiangYiChen", "對！經紀人！字很漂亮的經紀人！"], ["yeZhiXia", "你先別說話了。"]], talk: ["今天早餐吃什麼？|吐司！夾蛋！這次蛋是黃的！", "明天會有新的字條喔。|真的嗎！！那我現在就去睡，讓明天快點來！"] }],
  luChengQian: [
    { t: "便利商店的加熱便當，要撕開一個角。今天才知道。", th: [["jiangYiChen", "那你以前都怎麼熱！"], ["luChengQian", "爆開。"], ["jiangYiChen", "每次？"], ["luChengQian", "每次。"]], talk: ["有沒有燙到？|沒有。習慣退後三步。", "今天的便當有成功嗎？|成功了。店員替我鼓掌。"] },
    { t: "劇組的狗叫「開麥拉」。導演一喊，牠就跑過來。今天拍了二十七次。", th: [["heYuTong", "其中有五次，是牠演得比較好。"], ["luChengQian", "同意。"], ["linMoLi", "我要看狗狗！！有照片嗎！"], ["luChengQian", "有。牠都在動。"]], talk: ["可以幫牠改名字嗎？|討論過了。沒有人捨得。", "牠是不是最喜歡你？|牠都睡在我的椅子上。應該是喜歡椅子。"] },
    { t: "有人問我有沒有不擅長的事。拍照的時候比「耶」。", th: [["jiangYiChen", "我教你！兩根手指！要放鬆！"], ["luChengQian", "放鬆了。"], ["jiangYiChen", "那個是剪刀！"], ["aBao", "我有拍到！很珍貴！不賣！"]], talk: ["可以比讚就好。|試過。攝影師說，像在驗收工程。", "多練幾次就自然了。|在鏡子前面練了。鏡子裡的人也很為難。"] },
    { t: "睡前讀了一個笑話。早上刷牙的時候，才想通。", th: [["yeZhiXia", "是哪一個？"], ["luChengQian", "講出來，要從頭解釋。"], ["shenYao", "那就別說了。"], ["luChengQian", "嗯。"]], talk: ["所以刷牙的時候笑了嗎？|笑了。牙膏噴到鏡子上。", "說給我聽嘛！|有一隻魚走進店裡。……後面，見面再說。"] },
    { t: "收到觀眾的信。她說，我演的那個人，很像她爸爸。我把信讀了三遍。", th: [["heYuTong", "這是最好的獎。"], ["luChengQian", "嗯。比真的獎輕，但是比較重。"]], talk: ["你會回信給她嗎？|正在寫。撕掉兩張了。", "聽了好想哭。|我也是。所以去跑了一圈。"] },
    { t: "平常不吃甜的。今天吃了半塊餅乾。還可以。", near: 1, th: [["jiangYiChen", "瑞俊哥吃甜的！！是誰給的！我給你一百次你都不吃！"], ["luChengQian", "你給的上面有彩色的糖。"]], talk: ["那另外半塊呢？|包起來了。明天吃。", "下次可以做淡一點的。|這個甜度就好。不用改。"] },
    { t: "玄關多了一雙拖鞋，尺寸小很多。鄰居的貓以為是牠的床。", love: 1, th: [["linMoLi", "等一下！你什麼時候養貓了！"], ["luChengQian", "鄰居的。常來。"], ["aBao", "大家的重點怎麼會是貓！！"]], talk: ["那貓睡得好嗎？|睡得很好。所以拖鞋的主人，現在穿我的。", "再買一雙給貓啊。|買了。牠還是喜歡小的那雙。"] }],
  yeZhiXia: [
    { t: "計程車司機說我長得很像葉知夏。我說謝謝。他說，不過她本人應該比較兇。", th: [["linMoLi", "知夏姐一點都不兇！！"], ["jiangYiChen", "上次我遲到，她只是對我笑，我就再也不敢遲到了！"], ["yeZhiXia", "那個笑，是友善的笑。"]], talk: ["後來有告訴他嗎？|下車的時候簽了名。他在原地站了很久。", "妳笑起來最溫柔了。|謝謝妳。不過開會的時候，我也可以不笑。"] },
    { t: "想把陽台種滿香草，目前活著的是薄荷，還有一株不知道是什麼的草。", th: [["aBao", "那是雜草吧？"], ["yeZhiXia", "它很努力，所以我也幫它澆水了。"], ["guTingYu", "請問可以把這句話用在新人訓練嗎？"], ["yeZhiXia", "請用。"]], talk: ["幫它取個名字吧！|叫「小客人」。它自己來的。", "薄荷可以泡茶！|泡了。下次來，我泡給妳喝。"] },
    { t: "試穿了一件很貴的外套，照鏡子照了很久。最後買了旁邊的襪子，三雙一百。", th: [["linMoLi", "我也要那個襪子！！"], ["jiangYiChen", "我也要！"], ["yeZhiXia", "買了九雙。早就知道你們會來。"]], talk: ["妳穿襪子也像在走秀。|那我明天就這樣走出去拿信。", "外套不會捨不得嗎？|會。所以我跟它說了再見。"] },
    { t: "今天的工作是微笑三小時。收工之後，花了三小時，把臉放回原來的樣子。", th: [["shenYao", "不笑，比較省力。"], ["yeZhiXia", "你是專家，請多指教。"], ["shenYao", "先從不回答問題開始。"]], talk: ["今天晚上不用笑，好好休息。|謝謝。不過看到妳的留言，又笑了一下。", "我幫妳按摩臉！|約好了。我也幫妳，妳最近也笑很多。"] },
    { t: "收到一位小妹妹的畫，她把我畫成三頭身，頭髮是紫色的。我要把它裱起來。", th: [["linMoLi", "紫色頭髮好適合妳！"], ["yeZhiXia", "我正在考慮。"], ["guTingYu", "請先跟廣告商討論。"], ["yeZhiXia", "開玩笑的，顧先生。"]], talk: ["三頭身的知夏姐一定超可愛！|腿只有一公分。我第一次這麼矮。", "要掛在哪裡？|玄關。每天出門都先跟她打招呼。"] },
    { t: "朋友傳來一張拍壞的照片，本來要刪掉。我問她能不能留給我，她答應了。那是她笑得最大聲的一張。", near: 1, th: [["linMoLi", "是誰是誰！我也要看！"], ["yeZhiXia", "不行。她只答應我自己留著，不能給別人看。"], ["aBao", "那可以用說的嗎！描述一下就好！"]], talk: ["妳真的沒有給別人看吧？|沒有。答應妳的事，我會做到。", "那張真的很醜啦！|一點也不。妳笑得很開心，我很喜歡。"] }],
  suWanQing: [
    { t: "樓下的早餐店老闆娘問我做什麼工作。我說唱歌。她說，那妳要多吃一顆蛋。", th: [["yeZhiXia", "很有智慧的老闆娘。"], ["suWanQing", "我現在每天都多吃一顆蛋。"]], talk: ["我也要去那家店！|好。跟她說妳也唱歌，她會幫妳加蛋。", "有唱給她聽過嗎？|唱過一次。她說，蛋糊了，都是我害的。"] },
    { t: "把手機關掉一整天。打開以後，有三十則訊息，沒有一則是急的。", th: [["shenYao", "我也常這樣。"], ["suWanQing", "你是常常不回。"], ["shenYao", "……差不多。"]], talk: ["一整天都做了什麼？|彈琴，睡午覺，看樓下的狗曬太陽。", "我也想試試看。|試試看吧。世界不會因為這樣就停下來。"] },
    { t: "新歌的歌詞裡有一句「沒關係」。唱了十七次，第十七次才像真的沒關係。", th: [["heYuTong", "我懂。台詞也是。"], ["suWanQing", "妳都說幾次？"], ["heYuTong", "上次那句，說了四十次。"]], talk: ["那第十七次在想什麼？|什麼都沒想。大概就是因為這樣。", "想聽第一次的版本。|不行。那一次，聽起來很有關係。"] },
    { t: "路上聽到 {me} 的歌。我站著聽完了，才過馬路。", talk: ["妳聽了哪一首？|慢的那首。第二段很好。……別得意，我也快寫完新歌了。", "謝謝妳聽完。|綠燈等了我兩次。值得。"] }],
  heYuTong: [
    { t: "演醫生演了三個月。今天在捷運上有人問「有沒有醫生」，我差點站起來。", th: [["luChengQian", "我演過廚師。朋友到現在還在問我怎麼煮魚。"], ["heYuTong", "那前輩會嗎？"], ["luChengQian", "不會。我只會端盤子。"]], talk: ["那個人後來還好嗎？|還好，只是低血糖。我給了他一顆糖。這個我會。", "妳站起來的話，會說什麼？|「請讓開，我是演員」。……幸好沒有站起來。"] },
    { t: "為了角色學騎腳踏車。教練今年七歲，非常嚴格。", th: [["jiangYiChen", "他收學生嗎！我想學倒著騎！"], ["heYuTong", "他說你先學會看路。"]], talk: ["有沒有跌倒？|跌了四次。教練說，不可以哭。", "教練怎麼教的？|「看前面，不要看腳」。這句對演戲也有用。"] },
    { t: "謝幕的時候，第一排的小朋友在睡覺。媽媽一直道歉，我說沒關係，那一場本來就是搖籃曲。", th: [["suWanQing", "能讓人睡著，也是一種本事。"], ["heYuTong", "謝謝。我會努力，下次讓他醒著睡著。"]], talk: ["他一定作了很好的夢。|希望夢裡，我沒有忘詞。", "妳人真好。|其實我那時候也很睏。"] },
    { t: "看了 {me} 的新作品，做了三頁筆記。第一頁是學習，第二頁是不服氣，第三頁是再看一次。", talk: ["可以借我看第二頁嗎？|不行。那一頁，等我贏了再給妳看。", "我也有看妳的，寫了四頁。|……那我今天要再寫兩頁。"] }]
};
Object.entries(NPC_PLUS).forEach(([k, L]) => L.forEach((x) => { (NPC_MORE[k] = NPC_MORE[k] || []).push(x); SO_TALK[k].push(x.talk); }));

const MY_PLUS = {
  work: [
    ["《{t}》今天收工比較早。原來下午四點的太陽，長這個樣子。",
      [["guTingYu", "難得早收工，別又跑去練習了。", "被你猜到了……|今天放過自己吧。練習室明天也還在。", "我正在公園吃冰！|很好。替我也吃一支。"],
       ["linMoLi", "出來玩出來玩出來玩！！", "去哪裡？|哪裡都好！我已經穿好鞋子了！", "我想先睡一下。|好吧……那睡醒打給我！我會一直等！"],
       ["luChengQian", "四點的光很好。值得看。", "你那邊也看得到嗎？|看得到。剛好在窗邊。", "平常都錯過了。|明天也有。後天也有。"]]],
    ["拍《{t}》的時候忘詞了，我就說：「今天天氣很好。」導演居然說，這句留下來。",
      [["heYuTong", "臨場反應，我要記下來。", "別記啦！好丟臉！|已經寫在第一頁了。", "其實那天在下雨。|……那這句台詞更厲害了。"],
       ["jiangYiChen", "我也用過這招！我說的是「我肚子餓」！", "導演有留下來嗎？|沒有！可是便當提早來了！", "我們都是天才。|對！天才忘詞二人組！"],
       ["shenYao", "唱歌忘詞，就不要說天氣。", "那要唱什麼？|哼過去。眼神要很確定。", "你也忘過詞？|……沒有人發現的，就不算。"]]]],
  work0: [
    ["跟著舊影片練了三個小時。影片裡的人都沒有流汗，好奇怪。",
      [["yeZhiXia", "他們流了。只是剪掉了。", "原來如此！|所以妳流的汗，也只有妳自己知道。很了不起。", "知夏姐也會流汗嗎？|會。只是我站在風扇前面。"],
       ["linMoLi", "三小時！！妳有沒有偷休息！", "有，躺在地上十分鐘。|那叫做地板伸展！老師說的！", "妳要不要一起來？|要！我負責放音樂跟喊加油！"],
       ["aBao", "我光看就流汗了！", "你也來運動！|我每天都在追新聞，那個就是運動！", "擦一下啦！|用袖子擦了！帥不帥！"]]],
    ["今天對著牆壁說了五十次「你好，請多指教」。牆壁現在跟我很熟了。",
      [["shenYao", "牆壁有回妳嗎？", "它說我第三十次最好。|它聽力不錯。", "沒有，它很冷淡。|……習慣就好。它對我也是。"],
       ["guTingYu", "下週有一場見面會，牆壁的朋友們都會來。", "我準備好了！|我知道。那五十次，都不會白費。", "現在又緊張了……|那就看著我這邊說。我會坐在第一排。"],
       ["jiangYiChen", "我也跟牆壁練過！我還跟它握手！", "怎麼握！|就、就擊掌啊！手有點痛！", "你好，請多指教。|妳好！請多指教！哇，好正式喔！"]]]],
  promo: [
    ["《{t}》快要來了！我緊張到把洗面乳擠在牙刷上。",
      [["linMoLi", "什麼味道！！", "很乾淨的味道。|哈哈哈哈哈那妳現在牙齒會發光！", "妳為什麼想知道！|因為我也差一點做過！"],
       ["yeZhiXia", "漱口漱乾淨了嗎？緊張的時候，先慢慢吐一口氣。", "吐出來的都是泡泡。|……那就多吐幾口。很漂亮。", "好多了，謝謝知夏姐。|不客氣。《{t}》一定會有人喜歡的。"],
       ["luChengQian", "上映前一天，我穿過兩隻左腳的鞋。", "你也會緊張喔！|每次都會。只是走得比較慢。", "那你怎麼走回家的？|慢慢地走。"]],
      [["linMoLi", "洗面乳是什麼牌子的？"], ["yeZhiXia", "茉莉，不可以試。"], ["linMoLi", "我只是問問嘛！"]]]],
  life: [
    ["在路上跟一隻貓對看了三分鐘。我輸了，我先眨眼睛。",
      [["aBao", "是橘色的那隻嗎！那隻很強！我輸過五次！", "對！橘色的，很胖！|就是牠！牠是這條街的老大！", "你都在做什麼工作啊！|這是蹲點的……中場休息！"],
       ["luChengQian", "慢慢地眨眼，牠會覺得妳是朋友。", "真的嗎！我明天再去。|嗯。記得蹲低一點。", "你好懂貓。|鄰居的貓教的。"],
       ["jiangYiChen", "我也跟貓對看過！後來牠走了，我還站在那裡！", "站了多久？|兩個小時！開玩笑的！十分鐘！", "所以是你贏了？|對！可是贏了有點寂寞！"]],
      [["aBao", "我提議：貓咪對看大賽。"], ["jiangYiChen", "我報名！！"], ["luChengQian", "……我也可以。"], ["aBao", "影帝參加的話，貓會先緊張吧！"]]],
    ["剪了瀏海。然後，又剪了一點。然後，現在很短。",
      [["linMoLi", "給我看給我看！！我保證不會笑！", "妳先保證三次。|保證保證保證！……噗。沒有！我沒有笑！", "兩個禮拜後再給妳看。|不行！我現在就去妳家門口！"],
       ["yeZhiXia", "把剪刀放下，明天來找我。髮夾可以救。", "真的救得回來嗎？|可以。我出道那年，也剪過同樣的瀏海。", "剪刀已經放下了。|很好。最難的一步妳做到了。"],
       ["shenYao", "……額頭會冷。", "你就只有這個感想嗎！|還可以。看得到眼睛。", "那我戴帽子。|不用戴。過幾天就習慣了。"]],
      [["jiangYiChen", "短瀏海很好看啊！我去年也剪過！"], ["yeZhiXia", "你去年是被剪刀夾到。"], ["jiangYiChen", "知夏姐不要說出來啦！"]]],
    ["搭公車坐過站，發現了一家很小的書店。今天的坐過站，我覺得很值得。",
      [["luChengQian", "是有木頭樓梯的那一家嗎？", "你也去過？|常去。二樓靠窗，有一張椅子。", "對！樓梯會嘎嘎叫！|第四階最大聲。要跨過去。"],
       ["shenYao", "買了什麼？", "一本舊的歌譜。|……哪一本？下次帶來。", "只有逛逛，沒有買。|那下次可以再坐過站一次。"],
       ["guTingYu", "平安到家就好。書店的名字，方便告訴我嗎？", "你也想去嗎？|是。週末想找個不用說話的地方。", "我忘了看名字！|那就把它當成一個祕密吧。"]]],
    ["房間的燈泡壞了，請管理員來幫忙換好。我在旁邊看完整個過程，覺得自己也學會了一件事。",
      [["guTingYu", "請管理員來換是對的，這樣比較安全。", "我有在旁邊認真學！|很好。不過以後還是請他來換。", "我有提醒他先關電源喔！|很細心。這一步最重要。"],
       ["jiangYiChen", "我上次自己換燈泡，換完整間都沒電了！", "你按到什麼了！|我不知道！鄰居也都出來了！大家變成朋友了！", "下次你也請管理員來吧。|他已經認得我了！我家還有三顆不亮的！"],
       ["linMoLi", "那妳學會了，下次來換我家的！", "妳家的燈不是好好的嗎？|可是我想看妳換燈泡很帥的樣子！", "請我喝草莓牛奶就去！|成交！兩瓶！"]]],
    ["今天下雨，我把傘借給一位阿姨。然後我自己用跑的回家，現在在吹頭髮。",
      [["shenYao", "頭髮吹乾。熱水喝了嗎？", "正在喝！|嗯。下次傳訊息，我那邊有傘。", "喝牛奶可以嗎？|熱的就可以。"],
       ["yeZhiXia", "那位阿姨今天會跟家裡的人說起妳。", "希望她沒有淋到雨。|沒有。妳把傘借給她，她就能平安回家了。", "我跑步的樣子很好笑。|我倒覺得，一定很好看。"],
       ["aBao", "我就說那個用跑的人怎麼那麼眼熟！！", "你為什麼不叫我！|我也沒有帶傘啊！我也在跑！", "你有沒有拍到？|拍到了！但是只有水花！"]],
      [["guTingYu", "公司門口明天會多放十把傘。"], ["linMoLi", "可以有粉紅色的嗎！"], ["guTingYu", "兩把。"], ["linMoLi", "老闆最好了！！"]]]],
  thanks: [
    ["今天在路上，有人小聲地跟我說「加油」，說完就跑掉了。我想說：我有聽到喔。",
      [["linMoLi", "好害羞的粉絲！好可愛！！", "我差點追上去！|哈哈哈那他會跑得更快！", "妳也遇過嗎？|我都是追著粉絲說加油的那個！"],
       ["luChengQian", "很小的聲音，有時候會記得最久。", "嗯，我會一直記得。|那個人也會。", "你也有這樣的經驗嗎？|有。在一個下雨的公車站。"],
       ["guTingYu", "這就是我們工作的意義。", "這句可以寫在公司牆上。|茶水間的統編旁邊，還有位置。", "我又有力氣了！|那就好。不過還是要準時下班。"]]],
    ["整理信箱，把你們寫的話抄在一本筆記本裡。第一本，今天寫滿了。",
      [["yeZhiXia", "去挑第二本吧，要挑喜歡的顏色。", "我想買黃色的！|很適合妳，像一塊布丁。", "陪我一起去挑？|好。順便喝杯茶。"],
       ["shenYao", "抄的時候，手不痠嗎？", "有一點，可是停不下來。|嗯。我懂那種感覺。", "你要不要也寫一句？|……第二本的第一頁，留給我。"],
       ["aBao", "裡面有我寫的嗎？我有匿名寫過一封！", "「吃飽再追夢」那封是你？|妳怎麼知道！！那是我的人生哲學！", "你為什麼要匿名！|會害羞啊！我也是有臉皮的！"]]]],
  food: [
    ["鹹酥雞、珍珠奶茶、宵夜場的電影。今天的我，誰都攔不住。",
      [["guTingYu", "明天早上有拍攝。我什麼都沒看到。", "謝謝你沒看到！|不客氣。不過請多喝一點水。", "你要不要也來一口？|……幫我留一塊雞皮。"],
       ["linMoLi", "九層塔要多一點！！妳有加嗎！", "加了兩倍！|妳是懂的人！！我現在出門來得及嗎！", "妳快點，要沒了！|啊啊啊等我！五分鐘！"],
       ["jiangYiChen", "我也想吃！可是我明天有腹肌拍攝！", "只吃一塊沒關係吧？|好，一塊！……一塊的意思是一包嗎？", "加油，忍住。|我正在看妳的照片配水煮蛋！"]],
      [["linMoLi", "亞特，我幫你吃你的份！"], ["jiangYiChen", "謝謝妳！等一下，這樣我有比較好嗎？"], ["linMoLi", "你的腹肌有比較好！"]]],
    ["今天自己包水餃。有的像元寶，有的像帽子，有一顆像顧總的公事包。",
      [["guTingYu", "請問那一顆，裡面有放合約嗎？", "只有高麗菜。|那我放心了。看起來很好吃。", "那顆留給你吃！|謝謝。我會先拍照存檔。"],
       ["aBao", "像帽子的給我！！我不挑！", "全部都破掉了。|那就是湯！湯我也喝！", "你自己來拿。|已經在妳家樓下了！開玩笑的！……真的可以去嗎？"],
       ["yeZhiXia", "皮的邊緣沾一點水，就不容易破了。", "難怪一直打開！|下次一起包。我負責捏邊，妳負責取名字。", "知夏姐什麼都會！|只會這個。我不會煮。"]],
      [["linMoLi", "老闆的公事包可以吃！！"], ["guTingYu", "辦公室那個不行。"], ["aBao", "他還特地說明耶哈哈哈！"]]],
    ["早餐店阿姨幫我把蛋餅切成十二塊。她說，這樣看起來比較多。",
      [["shenYao", "有吃早餐就好。", "你吃了嗎？|咖啡。……等一下去買蛋餅。", "切十二塊真的有比較飽！|那是錯覺。不過不錯。"],
       ["linMoLi", "阿姨是天才！！我也要切十二塊！", "妳都一口吃一整個啊。|那是因為沒有人幫我切！", "明天一起去吃！|好！我們就有二十四塊了！"],
       ["luChengQian", "我那家切八塊。", "那你來我這家！|幾點開門？", "八塊也很多了。|嗯。但是十二塊比較開心。"]]],
    ["挑戰了一碗超辣拉麵。老闆問我還好嗎，我用寫的回答：很好。",
      [["shenYao", "明天喉嚨還要工作。", "……對不起。|明天不准唱高音。牛奶喝了嗎？", "已經喝兩瓶牛奶了！|嗯。這幾天先別吃這麼辣的。"],
       ["aBao", "哪一家！我跟妳拚了！", "有人哭著走出來喔。|那個人該不會是妳吧！", "輸的人請客！|好！……先說好，流眼淚不算輸！"],
       ["jiangYiChen", "我上次吃完，臉紅了三天！大家以為我談戀愛了！", "你怎麼解釋的？|我說是拉麵！沒有人相信！", "下次一起去挑戰！|好！我帶十瓶水！"]],
      [["yeZhiXia", "辣的時候喝牛奶，不要喝水。"], ["jiangYiChen", "難怪我上次喝水越喝越辣！"], ["aBao", "你喝了幾瓶？"], ["jiangYiChen", "六瓶！"]]],
    ["冰箱只剩一顆蛋、半根紅蘿蔔，和勇氣。我決定炒飯。",
      [["luChengQian", "飯要用冷的。", "你會煮飯？|只會炒飯。演過一個很窮的人。", "已經用熱的了……|也可以吃。會軟一點。"],
       ["guTingYu", "如果失敗了，公司對面有一家粥，開到十點。", "你對我這麼沒信心！|我對妳很有信心。對那半根紅蘿蔔，比較沒有。", "成功了！很好吃！|恭喜。那勇氣，記得留一點明天用。"],
       ["linMoLi", "勇氣是最重要的調味料！！", "鹽更重要吧！|對喔！妳有加嗎！不要又加成糖！", "我要把這句寫進食譜。|食譜第一頁寫我的名字！"]]]],
  night: [
    ["睡不著，數羊數到第八十隻，牠們開始排隊跳舞了。",
      [["jiangYiChen", "第八十隻跳得好嗎！要不要來我的演唱會！", "牠跳得比你好。|什麼！！我要去找牠單挑！", "你怎麼也還沒睡？|我在數妳的貼文！"],
       ["shenYao", "把手機放遠一點，會比較快睡著。", "那我就看不到你的留言了。|……那看完這句再放。晚安。", "你也睡不著嗎？|還在寫歌。快好了。"],
       ["yeZhiXia", "那就別數了，看牠們跳完吧。", "跳完還有安可。|那妳會是最後一個離開的觀眾。晚安。", "謝謝知夏姐，我眼睛閉起來了。|嗯。好好睡。"]],
      [["linMoLi", "我也想睡了，可是我也開始看到羊了！"], ["jiangYiChen", "茉莉的羊一定是粉紅色的！"], ["linMoLi", "你怎麼知道！！"]]],
    ["今天有點不順利。但是晚風很涼，便利商店的關東煮也很熱。就這樣，明天再來。",
      [["guTingYu", "今天辛苦了。不順利的部分，明天我們一起看。", "謝謝你，我好多了。|那就好。關東煮的湯，記得喝完。", "其實我有點想哭。|想哭就哭。電話我開著。"],
       ["linMoLi", "妳在哪一家！我現在過去！", "這麼晚了，不用啦。|不行！我連外套都穿好了！幫我夾一個蘿蔔！", "巷口那一家。|三分鐘！不准先吃完！"],
       ["shenYao", "……明天早上沒課。睡晚一點。", "真的可以嗎？|嗯。早上那堂是我的課，改到下午。", "我以為你會叫我練習。|今天不會。"]]],
    ["翻到剛出道時的照片，那時候的我，連笑都不太敢。好想抱抱她。",
      [["aBao", "那張是我拍的耶！那時候妳還躲在門後面！", "你怎麼還留著底片！|當然要留！我就知道妳會紅！……好啦，我是猜的。", "那時候謝謝你。|幹嘛突然這樣！我這邊沒有衛生紙！"],
       ["yeZhiXia", "她如果看到現在的妳，會很高興的。", "希望她有一點點驕傲。|不只一點點。我都替她驕傲。", "我現在比較敢笑了。|嗯。而且笑得很好看。"],
       ["luChengQian", "不敢笑的那個人，也很好。", "你也這樣想嗎？|嗯。她沒有走掉。所以才有現在。", "我會記得她的。|那就好。"]]],
    ["樓上的鄰居在彈鋼琴，每天都卡在同一個地方。今天，他彈過去了！我在床上鼓掌。",
      [["shenYao", "哪一首？", "我哼給你聽，等一下傳給你。|好。……這首，那一段的確很難。", "就是你也教過我的那首！|難怪。妳當初卡了兩個禮拜。"],
       ["luChengQian", "他應該也在等這一天。", "我想寫張紙條給他。|寫吧。他會收很久。", "我差點哭出來。|那就記住這個聲音。明天醒來，心情會好一點。"],
       ["linMoLi", "我也要鼓掌！！啪啪啪！！", "太大聲了，現在半夜！|啪……啪……小聲的……", "妳上次那段舞也是這樣過的！|對！那天妳也有幫我鼓掌！"]],
      [["suWanQing", "卡住的那一段，後來都會變成最喜歡的一段。"], ["shenYao", "嗯。"], ["linMoLi", "你們音樂人講話都好像歌詞喔！"]]],
    ["關燈以後，突然想起今天忘了跟大家說：今天也很喜歡你們。好，真的要睡了。",
      [["linMoLi", "我也喜歡妳！！！最喜歡了！！！", "小聲一點啦，睡覺了。|我在心裡喊的！是妳聽得太清楚了！", "我最喜歡妳的泡麵。|妳要說喜歡我！！不是喜歡泡麵！！"],
       ["guTingYu", "收到了。晚安，好好睡。", "晚安，明天見。|明天見。早餐我請大家喝豆漿。", "你也要說一句才公平。|……好。今天也謝謝妳，這麼努力。"],
       ["jiangYiChen", "啊啊啊我也是！！晚安！我抱著枕頭在滾！", "快睡！|好！！……我又回來了，再說一次晚安！", "你會滾下床的。|來不及了！地板也滿舒服的！"]]]]
};
Object.assign(MY_POST, {
  food: { label: "🍜 今天吃什麼", tip: "跟大家分享好吃的，壓力會少一點", text: [], cm: ["看餓了，現在去買", "我不該在肚子餓的時候看到這則", "看起來也太好吃了吧！！", "我也想被妳餵一口", "今天晚餐就決定是這個了", "妳吃得開心，我就開心"] },
  night: { label: "🌙 睡前碎念", tip: "把一天的心情說出來，壓力會少一點", text: [], cm: ["晚安，今天也辛苦了", "我也還沒睡，原來不是只有我", "看完可以安心關燈了", "希望妳今天睡得很好", "妳說的話，我抄在日記裡了", "明天也一起加油"] }
});
const MINE_TH = {};   // 女主貼文下，角色之間的一來一往
for (const [type, L] of Object.entries(MY_PLUS)) {
  const T = type === "work0" ? MY_POST.work.none : MY_POST[type].text, M = (SO_MINE[type] = SO_MINE[type] || []);
  L.forEach(([t, P, th]) => { if (th) (MINE_TH[type] = MINE_TH[type] || {})[T.length] = th; T.push(t); M.push(P); });
}
/* 編劇稿新增的貼文（一律接在最後面，存檔以順序記錄） */
Object.entries({"shenYao": [{"t": "今天有人把歌聽到最後。問我最後那個呼吸聲是不是故意留的。", "near": 1, "talk": ["是故意留給聽得仔細的人嗎？|嗯。妳有聽見。", "我倒回去聽了三次。|不用倒了。下次現場聽。"]},
  {"t": "冰箱裡多了一排無糖豆漿。現在有人會檢查保存期限。", "love": 1, "th": [["linMoLi", "有人開始過得很健康喔！"], ["shenYao", "本來就有在喝。"]], "talk": ["我只是怕你忘記喝。|沒忘。每天都喝。", "那下次換我補貨。|好。記得買妳喜歡的那種。"]}], "guTingYu": [{"t": "今天提早結束會議。不是因為議程少，是大家終於有把資料看完。", "near": 1, "th": [["aBao", "顧總，這是在誇員工還是在誇自己？"], ["guTingYu", "兩者都有進步空間。"]], "talk": ["那你今天可以早點下班了。|我正打算這麼做。謝謝妳提醒。", "大家一定很開心。|是的。剛才有人走出會議室時，甚至哼了歌。"]},
  {"t": "週末的行程只有兩項：買菜，和把晚餐好好吃完。", "love": 1, "th": [["linMoLi", "顧總居然有空買菜！"], ["guTingYu", "行程排得很妥當。"]], "talk": ["那甜點呢？|已經買好了。飯後再吃，不能取代正餐。", "今天不談工作，說好了。|遵守約定。手機已經收進抽屜了。"]}], "luChengQian": [{"t": "收工後去了一趟舊書店。老闆說，我上次有一張書籤忘了拿。", "near": 1, "th": [["jiangYiChen", "瑞俊哥！你居然會忘東西！"], ["luChengQian", "偶爾。"]], "talk": ["書籤長什麼樣子？|一片銀杏葉。乾了，還留著。", "下次我也想去那家書店。|好。不難找，我帶路。"]},
  {"t": "今天的晚餐有人多煮了一份。味道很好，份量也剛好。", "love": 1, "th": [["linMoLi", "瑞俊哥最近很常提到「有人」耶。"], ["luChengQian", "嗯。"]], "talk": ["下次我也想試試看自己煮。|好。需要幫忙就說。", "你有吃飽嗎？|有。一粒米都沒有剩。"]}], "jiangYiChen": [{"t": "今天終於找到一家不會迷路的甜點店！我已經記下地址、路線，還拍了門口！", "near": 1, "th": [["linMoLi", "你上次不是也說記下來了嗎！"], ["jiangYiChen", "這次有截圖！還傳給經紀人了！"]], "talk": ["那下次帶我去。|好！我負責找店，妳負責確認我有沒有走錯！", "甜點好吃嗎？|超好吃！我本來只想買一個，最後買了四個！"]},
  {"t": "今天收到一張手寫的行程表。最下面還畫了一顆小星星。我把它放進手機殼了！", "love": 1, "th": [["aBao", "你手機殼不是透明的嗎？大家都看得到吧！"], ["jiangYiChen", "看得到才好啊！！"]], "talk": ["放進手機殼，不會弄丟嗎？|不會！這是我的幸運符，要天天帶著！", "記得照著行程走喔。|有！第一項就是好好吃早餐！我完成了！"]}], "linMoLi": [{"t": "今天練歌練到忘記時間，走出錄音室才發現外面已經天黑。還好有人傳訊息問我要不要吃飯！", "near": 1, "th": [["shenYao", "下次設鬧鐘。"], ["linMoLi", "知道啦！我有記得吃飯！"]], "talk": ["我只是怕妳又忘記吃飯。|我知道！所以我現在要去吃兩碗！", "下次換我提醒妳收工。|好！妳要負責把我從麥克風前面拉走！"]},
  {"t": "今天試唱新歌，唱完以後工作人員都沒說話。三秒後才一起鼓掌，嚇死我了！", "th": [["suWanQing", "有時候安靜，是因為還在聽。"], ["linMoLi", "妳這句好像歌詞！"]], "talk": ["一定是太好聽，大家都聽入迷了。|希望是！我剛剛差點以為自己唱錯！", "妳自己喜歡這個版本嗎？|喜歡！而且這次是真的喜歡！"]}], "aBao": [{"t": "今天採訪完一位老店老闆。他說，做生意最重要的不是招牌，是每天開門的心情。我記下來了。", "near": 1, "th": [["yeZhiXia", "能一直開門，是很不容易的事。"], ["aBao", "所以我明天也要準時上班！"]], "talk": ["這句話很適合寫在你的桌上。|我已經貼了！旁邊還貼著外送菜單！", "那你今天有好好吃飯嗎？|有！老闆請我吃滷肉飯，還加蛋！"]},
  {"t": "相機送修三天，今天終於拿回來。第一張不是拍明星，是拍我媽煮的晚餐。", "th": [["linMoLi", "阿姨的菜看起來好好吃！"], ["aBao", "她看到這句會再煮一桌！"]], "talk": ["你媽媽一定很開心。|她已經問妳什麼時候有空了！我還沒回答喔！", "第一張就拍晚餐，很有紀念價值。|對啊。新聞每天都在變，這張照片可以留很久。"]}], "yeZhiXia": [{"t": "今天把衣櫃整理出一個空位。不是要買新衣服，只是想讓房間看起來寬一點。", "near": 1, "th": [["guTingYu", "這個方法值得推廣到公司倉庫。"], ["yeZhiXia", "先從自己的桌面開始吧。"]], "talk": ["整理完是不是很舒服？|是。連呼吸都覺得寬了一點。", "那個空位要留給什麼？|暫時不放東西。空著，也很好。"]},
  {"t": "今天去朋友家作客。天黑了，她在門口替我留了一盞燈。", "th": [["linMoLi", "這句我先存起來！好溫暖！"], ["yeZhiXia", "有時候，一盞燈就夠了。"]], "talk": ["下次來，我也會幫妳留燈。|好。那我會記得早一點到。", "燈泡要記得定期檢查。|妳總是這麼實際。很好。"], "near": 1}], "suWanQing": [{"t": "今天把一段副歌改了六次。最後留下第一版。原來有些答案，一開始就知道。", "th": [["shenYao", "有時候是這樣。"], ["suWanQing", "只是要繞一圈才肯相信。"]], "talk": ["那第一版一定有特別的地方。|它最接近我當時的心情。", "可以讓我聽聽六個版本嗎？|可以。妳聽完再告訴我，哪一版最像我。"]},
  {"t": "演出結束後，有個小女孩問我，唱歌是不是每天都很快樂。我想了一下，跟她說：不是每天，但我很喜歡。", "th": [["yeZhiXia", "很好的回答。"], ["suWanQing", "希望她以後也能找到喜歡的事。"]], "talk": ["我也想這樣回答。|那就記住今天的心情。以後會用得到。", "她有聽懂嗎？|有。她說她喜歡畫畫，不是每天都喜歡。"]}], "heYuTong": [{"t": "拍完一場情緒很重的戲，回家後還是花了一點時間才走出角色。", "th": [["luChengQian", "先讓自己休息。明天再看回放。"], ["heYuTong", "我知道。今天不看了。"]], "talk": ["妳今天已經做得很好了。|謝謝。我會把這句記下來，明天繼續努力。", "要不要找我吃點東西？|好。吃完就回家，不談工作。"]},
  {"t": "今天去看新人試鏡。她緊張到一直道歉，我告訴她，先把戲演完再說。", "th": [["guTingYu", "願意給新人機會，是很重要的事。"], ["heYuTong", "以前也有人這樣等過我。"]], "talk": ["妳一定也給了她勇氣。|希望如此。她最後有把那場戲演完。", "如果是我，可能也會很緊張。|會緊張很正常。不要因為緊張，就先否定自己。"]}]}).forEach(([k, L]) => L.forEach((x) => { NPC_MORE[k].push(x); SO_TALK[k].push(x.talk); }));
Object.entries({"work": [["今天拍《{t}》的時候，導演說再來一次。我問是哪裡不對，他說：「剛剛很好，再留一個版本。」", [["heYuTong", "這句話很重要。不是每一次重來，都是因為做錯了。", "我聽完就放心了。|很好。把那份安心留著，下一次也用得上。", "可是我還是想一次就做好。|我也想。但演員要學會相信不同的可能。"], ["shenYao", "多留一個版本，不吃虧。", "你錄歌也會這樣嗎？|會。最後留下哪個，不一定是最完美的。", "那你會選哪一個？|最像當下的那個。"]]]], "work0": [["今天沒有排課，去圖書館待了一個下午。沒有特別做什麼，心情卻很好。", [["luChengQian", "有時候，沒有安排也是一種安排。", "你也會去圖書館嗎？|會。通常坐靠窗的位置。", "我差點在裡面睡著。|那張椅子應該很舒服。"], ["yeZhiXia", "能放心把時間留給自己，很好。", "我想以後也常常這樣。|那就替自己留一個下午，不必等到有空。", "知夏姐平常也會這樣嗎？|會。我很珍惜沒有行程的日子。"]]]], "promo": [["《{t}》的宣傳正式開始了！準備了很久，終於可以跟你們多說一點。", [["suWanQing", "預告我看了。妳這次比上一次更自在。", "妳真的看了？有什麼感想？|有幾個地方我很喜歡。見面再慢慢說。", "謝謝妳一直有在關注。|好的作品，值得慢慢等。"], ["heYuTong", "我看了預告。妳處理得很好，沒有急著把情緒全部放出來。", "那一段我試了好多次。|看得出來。所以才會那麼自然。", "我還有很多地方要學。|當然。但今天先接受自己的進步。"], ["guTingYu", "宣傳已經正式開始了。辛苦妳，也恭喜妳完成這個階段。", "接下來也要拜託你了！|交給公司。妳只要照顧好自己就好。", "終於可以讓大家看到了。|是的。我也很期待大家的反應。"]]]], "life": [["今天搭錯一班公車，意外看到一間很可愛的花店。回家前，還是忍不住買了一小束。", [["yeZhiXia", "花很適合放在床邊。晚上看見，心情會很好。", "我放在書桌上了！|也很好。記得每天換水。", "下次想跟知夏姐一起去。|好。我知道另一家，花也很漂亮。"], ["aBao", "搭錯車還有花可以帶回家，這趟不虧！", "你最近有沒有搭錯車？|有！但我沒有買花，我買到一袋地瓜球！", "地瓜球也不錯啊。|對！所以我決定把迷路當成美食探險！"], ["shenYao", "什麼花？", "白色的小雛菊。|嗯。放在窗邊也好看。", "我不知道名字，只覺得好看。|喜歡就好。不一定要知道名字。"]]]], "thanks": [["今天收到一張手寫卡片。字不多，只有一句「妳也要好好照顧自己」。我會記得的。", [["linMoLi", "這句也送給我！我們都要好好照顧自己！", "那妳先答應我，不要又忘記吃飯。|答應！我剛剛已經吃完一個便當了！", "我們互相提醒。|好！誰先偷懶，另一個就請喝飲料！"], ["guTingYu", "提醒得很好。工作重要，身體也一樣重要。", "你也要記得休息。|我會。妳提醒過，我就記得了。", "我會把卡片收好。|放在容易看見的地方，偶爾提醒自己。"], ["luChengQian", "記得就好。", "你也有收到過這樣的卡片嗎？|有。一直放在書桌抽屜裡。", "我會好好照顧自己的。|嗯。說到做到。"]]]], "food": [["第一次做奶油燉飯，水分抓得不太好。看起來像湯，但味道還不錯！", [["jiangYiChen", "燉飯變燉湯！我可以！我超會吃這種！", "你真的什麼都吃耶。|好吃的我都吃！不好吃的……我也會努力！", "下次做成功一點再請你。|不用等成功！我現在就可以當試吃員！"], ["luChengQian", "米心有熟就好。", "你會做燉飯嗎？|做過幾次。火不要太大。", "下次請你教我。|好。先從簡單的開始。"], ["guTingYu", "第一次做就願意分享成果，很有勇氣。", "你是不是在安慰我？|有一點。不過我相信味道真的不錯。", "下次做給你吃。|我很期待。需要幫忙的話，請先告訴我。"]]]], "night": [["今天把手機放遠一點，坐在窗邊聽完一整張專輯。好久沒有這樣了。", [["shenYao", "哪一張？", "你之前推薦給我的那張。|聽到最後一首了嗎？", "不告訴你，先猜猜看。|……應該是那張。妳會喜歡最後一首。"], ["suWanQing", "完整聽完一張專輯，需要一點耐心。很好的晚上。", "妳最近也有推薦的專輯嗎？|有。下次整理歌單傳給妳。", "我差點聽到睡著。|那也很好。音樂陪妳休息了。"], ["yeZhiXia", "替自己留一段安靜的時間，很值得。", "明天也想這樣過。|那就把明天的行程留白一點。", "晚安，知夏姐。|晚安。希望妳今晚睡得安穩。"]]]]}).forEach(([type, L]) => L.forEach(([t, P]) => { (type === "work0" ? MY_POST.work.none : MY_POST[type].text).push(t); SO_MINE[type].push(P); }));
/* 韓瑞俊反差：外界覺得他很會放電，其實怕生、愛待在家 */
[
  { t: "雜誌說我「眼神危險」。那天隱形眼鏡戴反了。", th: [["jiangYiChen", "瑞俊哥！！這個不要講出來啦！！"], ["luChengQian", "為什麼？"], ["jiangYiChen", "因為大家都說那張超深情！！"]], talk: ["戴反了不會痛嗎？|會。所以看起來很深情。", "照片還是很好看。|攝影師也這麼說。我什麼都沒看到。"] },
  { t: "被拍到深夜獨自走進巷子。是去倒垃圾。", th: [["aBao", "週刊蹲了三天，就拍到這個！"], ["luChengQian", "辛苦他們了。那天還下雨。"]], talk: ["有做好分類嗎？|有。照片裡看得出來。", "他們一定很失望。|下次我穿好看一點。"] },
  { t: "聚會待了四十分鐘。破紀錄了。", th: [["yeZhiXia", "其中二十分鐘，你在陽台。"], ["luChengQian", "陽台也算。"]], talk: ["好厲害，辛苦了！|謝謝。回家躺了一小時。", "上次的紀錄是多久？|二十五分鐘。包含找停車位。"] }
].forEach((x) => { NPC_MORE.luChengQian.push(x); SO_TALK.luChengQian.push(x.talk); });
NPC_FAN.luChengQian.push("這個眼神誰受得了", "聽說很花心，結果每天都在喝茶", "他不是在放電，他是在放空");
/* 女主貼文第二批：寫手稿 50 則（已順過語氣、稱呼和時間）；一樣接在最後面 */
Object.entries({"work": [["今天拍《{t}》，在雨裡跑了一整天。收工的時候，鞋子裡可以養魚了。導演說很有氣氛，我說很有水分。", [["aBao", "我有拍到妳倒鞋子的畫面！", "刪掉！那是幕後機密！|好啦好啦，刪了。……我心裡還有一份。", "你居然還拍了！|記者的本能！手比腦袋快！"], ["guTingYu", "辛苦了。下次拍雨戲，請多帶一雙替換的鞋子。", "收到，我會寫進清單。|很好。今天先泡個熱水腳，別著涼了。", "你怎麼連鞋子都注意到？|妳的貼文寫得很清楚。鞋子裡可以養魚了。"], ["jiangYiChen", "雨戲！我也想拍！可以踩水嗎！", "可以，但是要先問導演。|那我現在就開始練習踩水！", "你先練習不要滑倒。|我會！……應該會！"]]], ["《{t}》的道具組太厲害了，連一張舊車票都做得像真的。我差點想帶回家收藏。", [["luChengQian", "小地方真了，故事就真了。", "真的，拿在手上就有感覺。|嗯。演的時候，手會先相信。", "你最喜歡哪一種道具？|有人用過的舊東西。磨損的地方，都有故事。"], ["yeZhiXia", "喜歡的話，拍張照留念就好。帶走的話，道具組會哭的。", "好主意，我要做一本拍攝紀錄。|記得寫上日期。以後翻到，會很開心。", "知夏姐好會保存回憶。|因為記性不好，只好勤勞一點。"], ["linMoLi", "帶回家啦！我幫妳藏在包包裡！", "不可以啦，會被道具組追殺。|那我們跟車票合照！合照不犯法！", "妳怎麼比我還想要？|因為那張車票真的很酷嘛！"]]], ["《{t}》休息的時候玩猜台詞。結果我忘了自己的，別人的倒是背得很熟。", [["shenYao", "先背自己的。", "知道了！我現在就背！|嗯。下次見面，我抽考。", "那你要出題嗎？|出。錯一題，重來。"], ["jiangYiChen", "我也要玩！我超會猜！", "那你猜我下一句要說什麼？|「我肚子餓了」！對不對！", "猜錯的人請喝飲料。|好！……等一下，那我先去領錢！"], ["heYuTong", "會背別人的台詞，表示妳有認真聽對方說話。", "我只是覺得那句很好笑。|好笑也是一種記法。我寫下來了。", "妳也會這樣嗎？|會。對手的台詞，我都背兩遍。"]]], ["今天為了《{t}》第一次吊鋼絲，落地以後腿還在抖。工作人員說我很勇敢，我覺得是安全繩比較勇敢。", [["guTingYu", "安全檢查都確認過了嗎？", "有，大家檢查了三遍。|那就好。替我謝謝他們。", "你問得好像家長。|確保每個人平安回家，本來就是我的工作。"], ["jiangYiChen", "下次換我！我可以轉三圈！", "先從一圈開始吧。|好！那我先轉一圈半！", "轉完還走得動嗎？|……走得動！但是可能會走錯方向！"], ["heYuTong", "第一次就完成了，很不簡單。我第一次的時候，喊到沒有聲音。", "妳也會怕嗎？|會。所以我去練了十次，練到不怕為止。", "我也喊得很大聲……|那很好。導演說，害怕的表情最難演。"]]], ["今天幫《{t}》錄音，冷氣太強了。我裹著外套唱歌，像一顆會發出聲音的飯糰。", [["shenYao", "開嗓了嗎？", "有，還喝了溫水。|那就好。高音別硬撐。", "你是不是又要檢查我的聲音？|……沒有。只是問問。"], ["linMoLi", "飯糰歌手出道！我要當經紀人！", "那妳要負責幫我挑海苔。|沒問題！我順便試吃！", "幫我取一個藝名！|鮪魚美乃滋！聽起來就會紅！"], ["aBao", "獨家！知名女星變成飯糰！", "不准寫！|好啦，那妳告訴我是什麼口味就好。", "標題太普通了。|那改成「震驚！這顆飯糰會唱高音」！"]]], ["今天有一隻貓跑來《{t}》的拍攝現場，大家都自動變小聲。牠才是真正的導演。", [["yeZhiXia", "牠有選到舒服的位置嗎？", "選在螢幕旁邊，最暖的那裡。|看來牠很懂得照顧自己。我們該學一學。", "牠還打了一個哈欠。|那就是對今天的進度很滿意了。"], ["jiangYiChen", "我要跟牠合照！", "牠可能不會看鏡頭喔。|沒關係！我看牠就好！", "你太大聲，會把牠嚇跑。|（小聲）那我要跟牠合照……"], ["guTingYu", "記得問問附近的人，牠有沒有主人。", "問過了，是隔壁麵店的貓。|那就好。下班記得送牠回家。", "顧總連貓都照顧到了。|來到現場的，都算同事。"]]]], "work0": [["難得沒有工作。早上醒來，第一件事不是看行程，是翻身繼續睡。今天的成就：睡得很飽。", [["linMoLi", "羨慕！我也想睡到自然醒！", "下次我們一起放假。|約好了！誰都不准臨時接工作！", "把鬧鐘關掉就好啦。|我關了！結果是我媽打電話來！"], ["shenYao", "休息也是行程。", "那今天的行程，我完成得很好。|嗯。明天也別排太滿。", "你今天有休息嗎？|……有。坐著發呆了五分鐘。"], ["guTingYu", "很好。今天的工作訊息，都不用回。", "我會努力不偷看。|把手機放遠一點，會比較容易。", "你也要做到喔。|……我盡量。先從晚餐時間開始。"]]], ["今天沒有工作，去逛了書店。沒有買很多，只帶走一本書，和兩個小時的安靜。", [["luChengQian", "哪一本？", "一本散文集，封面很漂亮。|讀完告訴我，妳喜歡哪一篇。", "你最近在看什麼？|一本舊小說。看第三遍了。"], ["yeZhiXia", "下午的書店很舒服，適合慢慢待著。", "我在窗邊坐了好久。|那是最好的位置。下次我也去坐坐。", "下次一起去吧！|好啊。我知道一間有賣茶的書店。"], ["aBao", "有沒有看到攝影書！", "有，差點又多買一本。|買啊！然後借我看！", "你也會去逛書店喔？|會！冷氣很涼！……我是說，書很好看！"]]], ["今天把房間整理了一遍。找到三支沒水的筆、兩張舊電影票，還有失蹤很久的耳環。", [["linMoLi", "我也該整理了！可是我怕會找到更多東西！", "那就先整理一個抽屜。|我打開了！裡面有上個月的蛋糕叉子！", "找到寶物要拍照給我看。|找到了！妳上次借我的髮夾！……對不起！"], ["guTingYu", "整理完記得休息，不用一次做到完美。", "我已經坐下來了。|很好。剩下的明天再說。", "你的桌子是不是都很整齊？|看得到的地方很整齊。抽屜請不要打開。"], ["jiangYiChen", "電影票是哪一部！好看嗎！", "是很久以前看的喜劇。|我也要看！我負責買爆米花！", "我忘記演什麼了……|那就等於沒看過！可以再看一次，賺到了！"]]], ["今天出門，只為了買一盆小植物。我幫它取名叫小綠，從今天起，它就是我的室友。", [["yeZhiXia", "記得先問問老闆，它喜歡多少陽光。", "問過了，它喜歡窗邊。|那小綠會過得很好的。", "知夏姐要不要來看看它？|好啊。我帶一點薄荷過去，跟它作伴。"], ["jiangYiChen", "小綠！歡迎加入大家！", "它目前還不會回話。|沒關係！我跟它說話，它聽就好！", "我每天都會跟它說早安！|那它一定很快就會長高！我也想要有人跟我說早安！"], ["shenYao", "不要澆太多水。", "我會設提醒。|嗯。別把它淹死。", "你有養過植物嗎？|仙人掌。……很難照顧。"]]], ["今天沒有行程，去河邊散步。走到一半突然下雨，只好躲在屋簷下，看了好久的雨。", [["luChengQian", "有帶傘嗎？", "沒有，完全沒想到。|包裡放一把小的。不重。", "雨停了我才走的。|嗯。等雨停，也是一種散步。"], ["aBao", "有拍到雨嗎？", "拍了，還拍到一隻很淡定的狗。|狗的照片傳我！我需要牠的淡定！", "我忘記拍了。|沒關係，最好的畫面都是忘記拍的。這句話我練很久了。"], ["linMoLi", "下雨天就是要喝熱可可！", "我回家就去泡。|我也要泡！我們隔空乾杯！", "要加棉花糖嗎？|要！加到看不見可可！"]]]], "promo": [["終於可以跟大家分享《{t}》了！準備了很久，希望你們會在裡面找到喜歡的地方。", [["guTingYu", "恭喜。妳的努力，大家很快就會看到了。", "謝謝你一路幫忙。|是整個團隊的功勞。我會把妳的謝意轉告大家。", "我有點緊張。|很正常。會緊張，是因為妳很認真。"], ["linMoLi", "我設好提醒了！推出那天，誰都不准找我！", "妳也太認真了吧！|當然！我連零食都買好了！", "結束之後要跟我說感想喔。|我會寫超長的！妳要看完喔！"], ["luChengQian", "期待。這次想必又不一樣了。", "謝謝，希望你會喜歡。|我會坐下來，好好看。", "看完可以告訴我感想嗎？|好。好的和不好的，都說。"]]], ["《{t}》的預告出來了！最緊張的那幾秒，連我自己看都忘了呼吸。", [["jiangYiChen", "我看了三遍！第三遍還是忘記呼吸！", "你要記得呼吸啊！|好！呼——吸——好了，我再看第四遍！", "你最喜歡哪一段？|妳轉身那一段！超帥的！我剛剛在客廳學了一次！"], ["shenYao", "音樂進來的時間，剛剛好。", "我也很喜歡那一段。|嗯。早一拍就太急了。", "你果然先聽音樂。|畫面也有看。……第二遍才看的。"], ["suWanQing", "預告很乾淨。沒有多說，反而更想知道。", "謝謝妳看得這麼仔細。|不用謝。我本來只想看一遍的。", "妳猜得到結局嗎？|猜得到。但我不說。"]]], ["《{t}》的海報公開了！這次的造型跟平常很不一樣。猜猜看，我最喜歡哪一個小地方？", [["yeZhiXia", "我猜，是袖口。", "猜對了！妳怎麼知道？|拍照的時候，妳一直把手舉起來。", "差一點！是髮飾。|髮飾也很好看。很襯妳的眼睛。"], ["aBao", "我猜是鞋子！", "海報又沒有拍到鞋子！|所以我才猜啊！看不到的最神祕！", "為什麼是鞋子？|因為妳站得很開心！鞋子一定很好走！"], ["guTingYu", "這個造型很適合妳。造型團隊辛苦了。", "我會幫你轉告他們！|麻煩妳了。今天的下午茶，由公司請客。", "那你猜是哪裡？|……這題我需要開會討論。"]]], ["《{t}》快要推出了。這幾天，每天都有人問我緊不緊張。答案是：非常。", [["linMoLi", "我比妳還緊張！", "那我們一起緊張！|好！手牽手！深呼吸！……沒有用耶！", "妳緊張什麼啦！|我怕我哭得太大聲，會吵到隔壁！"], ["luChengQian", "會緊張，表示妳在乎。", "嗯，真的很在乎。|那就夠了。剩下的，交給看的人。", "你以前也會這樣嗎？|現在也會。只是臉上看不出來。"], ["jiangYiChen", "我每天都來幫妳加油！今天是第一天！", "那就拜託你了！|包在我身上！加油加油加油！這是今天的份！", "你可不能說溜嘴喔。|我最會保密了！……上次那個不算！"]]], ["公開《{t}》的幕後花絮！裡面笑場的次數，比正式拍的還多。", [["aBao", "笑場那段，我可以看一整天！", "你不要截圖喔！|來不及了！已經變成我的手機桌布了！", "我的表情很奇怪吧。|很奇怪！所以才好看啊！"], ["jiangYiChen", "大家笑得好開心！我也想去現場！", "你來的話，會笑場更多次。|那花絮就會更長！大家都賺到！", "下次來當氣氛組！|好！我自備螢光棒！"], ["heYuTong", "一共笑場十一次。我數過了。", "妳為什麼要數！|第九次最自然。值得參考。", "妳都不會笑場嗎？|會。所以我會先在家裡笑完。"]]]], "life": [["搭電梯遇到一個小朋友，他很認真地跟我說：「姐姐，妳的鞋子會發光。」我開心了一整天。", [["linMoLi", "小朋友的眼光真好！", "我也覺得今天的鞋子很可愛。|下次穿來給我看！我也穿最亮的那雙！", "妳要不要也買一雙？|要！我們一起發光！電梯就不用開燈了！"], ["shenYao", "真的會發光？", "只有燈照到的時候啦。|嗯。那我就放心了。", "會喔，走路要看我這裡。|……難怪今天覺得有點刺眼。"], ["luChengQian", "小孩子不會說客氣話。", "所以我才特別開心。|嗯。那就是真的。", "你也被小朋友稱讚過嗎？|有。他說我長得很像他們校長。"]]], ["剛剛找耳機找了十分鐘。最後發現，我一直戴著它。", [["jiangYiChen", "我也常常在找帽子！帽子就在頭上！", "我們可以組一個失物招領隊。|好！隊長是妳！……欸，隊員名單放在哪裡？", "下次互相提醒吧！|好！妳看我的頭，我看妳的耳朵！"], ["guTingYu", "今天是不是太累了？", "還好，可能只是太專心了。|那就好。晚一點記得休息，耳朵也是。", "顧總沒有這樣過嗎？|……上週找眼鏡，找了一個早上。請不要告訴同事。"], ["aBao", "這個可以拍成短劇！", "你不要真的來拍我！|不拍不拍！那我可以演耳機嗎？", "那你要演什麼？|演耳機！全場最重要，一句台詞都沒有！"]]], ["路過一家花店，看見一束橘色的花，很像夕陽。沒有買，可是一路上都記得它的顏色。", [["yeZhiXia", "有時候只是看見，就很足夠了。", "真的，顏色很溫柔。|會記得的，就算是妳的了。", "有點後悔沒有買。|那就明天再去一次。它說不定也在等妳。"], ["luChengQian", "橘色。應該很顯眼。", "像傍晚的天空那樣。|妳這樣說，我就看到了。", "你喜歡什麼顏色的花？|白的。安靜一點。"], ["linMoLi", "下次我陪妳去買！", "好，妳幫我挑。|我要挑最亮的那一束！遠遠就看得到！", "那我要先買花瓶。|用牛奶瓶就好！我家有一整排草莓牛奶的！"]]], ["終於把一件拖了很久的小事做完了。其實只花了十五分鐘。我之前到底在怕什麼？", [["guTingYu", "開始的那一步，通常最難。", "做完以後，整個人都輕了。|很好。今天可以安心休息了。", "你也會拖延嗎？|會。我桌上有一封信，已經想了三天要怎麼回。"], ["heYuTong", "我也有一張拖延清單。一共九項。", "妳居然也會拖延！|會。第一項就是「整理拖延清單」。", "我們一起做完它！|好。輸的人請喝咖啡。"], ["linMoLi", "恭喜！要不要吃甜點慶祝！", "這個理由我接受！|妳選店，我選蛋糕！", "只做了十五分鐘耶。|那就吃小塊的！"]]], ["在便利商店結帳，店員跟我說：「祝妳今天順利。」陌生人的一句話，也可以很溫暖。", [["luChengQian", "簡單的話，會記得比較久。", "我也想把這份心情傳出去。|那就從下一個遇到的人開始。", "你今天有遇到好事嗎？|有。走過來的路上，都是綠燈。"], ["yeZhiXia", "這句話，也別忘了對自己說一次。", "好，祝我自己今天順利。|很好。聽起來就會順利。", "知夏姐今天也要順利！|謝謝妳。現在已經順利一半了。"], ["jiangYiChen", "那我也要說！祝大家今天都順利！！", "我在家裡就聽到了。|太好了！那表示我有傳到！", "也祝你今天不迷路！|謝謝！……我現在在哪裡？"]]], ["把以前的照片整理成一本相簿。我每年都換髮型，只有一件事沒變：拍完都會問「這張可以嗎？」", [["aBao", "下次讓我拍！妳就不用問了！", "你這麼有自信？|當然！因為我會先說「再一張」！", "你上次把我拍到閉眼睛。|那叫做陶醉！是藝術！"], ["suWanQing", "每個時期的聲音，也都不一樣。", "妳有聽過我以前的歌？|有。那時候比較急，現在比較穩。", "妳會看以前的照片嗎？|很少。我會聽以前的錄音，然後想把它刪掉。"], ["linMoLi", "我要看妳以前的髮型！", "可以，但是不准笑。|我保證只笑一點點！", "那妳也要給我看妳的。|不行！我有一年染成綠色的！"]]], ["今天走錯出口，繞了好大一圈，卻發現一間很漂亮的咖啡店。迷路也不全是壞事。", [["jiangYiChen", "對吧！！我就說迷路是好事！", "下次一起去，但是我看地圖。|太好了！那我負責點甜點！", "你都是這樣找到甜點店的嗎？|對！我有八家口袋名單，都是迷路找到的！"], ["guTingYu", "平安到家了嗎？", "到了，這次我有記住路。|那就好。店名也請分享一下，同事在問下午茶。", "我還帶了蛋糕回來。|很好。這一趟就不算走錯路了。"], ["yeZhiXia", "偶然找到的店，總是特別喜歡。", "店裡還有一扇大窗戶。|那下次帶一本書去，坐久一點。", "我想約妳一起去！|好，我帶路。……還是妳帶吧，妳繞的路比較漂亮。"]]], ["收到一張手繪的小卡，畫的是我在舞台上唱歌的樣子。線條有點歪，可是我看了好久。", [["linMoLi", "我要看！一定超可愛！", "下次帶去給妳看。|好！我也要畫一張給妳！先說好，會更歪！", "我收在盒子裡了。|那我要打開盒子看！一秒就好！"], ["luChengQian", "歪的地方，是認真畫的地方。", "我也這麼覺得。|好好收著。以後看，會更喜歡。", "你會留著粉絲送的東西嗎？|會。信都留著，有一整個抽屜。"], ["guTingYu", "如果有地址，可以回一封信給對方。", "我已經寫好了！|很好。寄信的郵票，公司這邊有。", "我的字很醜耶。|沒關係。看得出來是妳寫的，就很珍貴。"]]], ["今天學會一道新的家常菜。長得很普通，可是吃第一口的時候，我偷偷幫自己鼓掌了。", [["jiangYiChen", "我可以試吃嗎！", "下次多做一點給你。|好！我帶最大的碗去！", "真的長得很普通喔。|沒關係！我閉著眼睛吃！"], ["yeZhiXia", "自己煮的第一口，最好吃了。", "我想再做一次！|下次火關小一點，會更香。", "知夏姐有拿手菜嗎？|燉蔬菜。因為只要等，不用翻。"], ["shenYao", "有吃飽就好。", "吃了兩碗！|嗯。不錯。", "你有好好吃飯嗎？|……有。剛剛想起來的。"]]], ["看到路邊有人幫流浪貓放了水和飼料。小小的一個碗，讓整條街都變溫柔了。", [["luChengQian", "每天都有人記得，很難得。", "希望牠一直都有得吃。|會的。我路過的時候，也會多看一眼。", "你也喜歡貓嗎？|喜歡。牠們不用說話，也能相處。"], ["yeZhiXia", "溫柔的事，小小的就好，能一直做下去更好。", "我也想做點什麼。|那就從路過時放輕腳步開始吧。", "那個碗還洗得很乾淨。|那一定是一個很細心的人。"], ["aBao", "我下次也帶水去！", "記得不要擋到路喔。|知道！我會先問附近的人！", "阿寶今天好可靠。|偶爾也是會有的！請截圖！"]]], ["出門忘了帶充電線，手機只剩百分之八。所以我今天，很認真地看了沿路的天空。", [["shenYao", "天空不用充電。", "這句話好像歌詞！|……我先記下來。", "可是我差點找不到路。|抬頭看路牌。跟天空同一個方向。"], ["linMoLi", "百分之八也太刺激了！", "我一路都不敢滑手機。|下次我包包裡多放一條給妳！", "最後剩百分之一到家！|好險！我看得手心都是汗！"], ["guTingYu", "重要的電話號碼，記得抄一份放在錢包裡。", "收到，我今天就抄。|很好。公司的電話，請寫在第一行。", "你背得出我的電話嗎？|背得出來。緊急聯絡人的電話，我都會背。"]]]], "thanks": [["今天出門的時候有點沒精神，打開留言，看到好多人寫「今天也加油」。結果，我真的加到油了。", [["linMoLi", "我也要寫！今天也加油加油加油！", "我收下三次！|明天還有三次！我每天都來！", "妳也要加油喔！|收到！我們互相加滿！"], ["guTingYu", "有精神了就好。", "看完留言，精神都回來了。|那也請妳替我謝謝他們。", "你今天也加油！|謝謝。這句話，我會用一整天。"], ["jiangYiChen", "加油！！我也有來留言，妳有看到嗎！", "有，你用了十個驚嘆號。|我數過了，是十二個！", "太多留言了，我還在找。|沒關係！我再留一次，留到妳看到！"]]], ["有人說，他很難過的那一天，是我的作品陪著他。看到這句話，我覺得所有的努力都值得了。", [["luChengQian", "能陪到一個人，就很好了。", "我也被這句話鼓勵了。|那就收好。累的時候，拿出來看。", "你也收過這樣的信嗎？|收過。那封信，我還留著。"], ["suWanQing", "我寫歌，也是為了那個人。雖然不知道是誰。", "妳的歌也陪過我。|……謝謝。今天晚上，我會多寫一段。", "希望他今天好一點了。|會的。願意說出來，就是好一點了。"], ["linMoLi", "看完我也想哭了！可是是好的那種！", "我也哭了一下。|那我們一起哭！哭完去吃紅豆餅！", "妳也陪過很多人喔。|真的嗎！那我今天要再練久一點！"]]], ["今天在活動現場，大家一起唱我的歌。聲音傳上來的時候，我差點忘了下一句歌詞。", [["shenYao", "我聽到了。大家唱得很整齊。", "你有來？|看了影片。……看了兩遍。", "我真的忘了半句。|知道。他們幫妳唱完了。這樣更好。"], ["jiangYiChen", "我看影片也跟著唱了！我家隔壁都聽到了！", "你唱得比現場還大聲吧。|隔壁鄰居還幫我和聲！", "下次一起唱副歌！|好！我現在就去開嗓！"], ["guTingYu", "辛苦了。也謝謝每一位到場的人。", "我會記得那個聲音的。|我也會。那是今天最好的一刻。", "希望下次還能見到他們。|會的。下一場的場地，我已經請同事去看了。"]]], ["謝謝大家花時間寫信給我。我會一封一封慢慢看，看得很慢，因為捨不得看完。", [["yeZhiXia", "慢慢看，別看到太晚。", "我會分幾天看！|很好。這樣每天都有期待的事。", "有一封讓我好感動。|那今天就停在那一封吧。"], ["aBao", "我可以幫妳拆信！", "你不可以偷看喔。|我只看郵票！我對郵票很有研究！", "你幫我泡茶就好。|收到！茶來了！……有點燙，也有點淡。"], ["luChengQian", "手寫的字，看得出那天的心情。", "有些字，寫得好用力。|嗯。那是很想讓妳知道。", "你也會寫信嗎？|偶爾。比傳訊息慢，但不會寫錯話。"]]], ["有人告訴我，他第一次看到我，是在一個很小很小的舞台。謝謝你，連那時候的我都記得。", [["guTingYu", "每一個大舞台，都是從小舞台開始的。", "那時候我連站哪裡都不知道。|現在知道了。一步一步走過來的。", "你看過我那時候的影片嗎？|看過。唱錯了一句，但是妳笑著唱完了。"], ["linMoLi", "好羨慕那個人喔！我也想看那時候的妳！", "我緊張到手都是冰的。|早知道我就坐時光機去，幫妳搓手！", "妳的第一個舞台呢？|在超市門口！旁邊在賣高麗菜！"], ["shenYao", "小舞台，聽得比較清楚。", "那時候唱得不好啦。|不會。不好的，沒有人會記得。", "你也喜歡小舞台嗎？|嗯。最後一排的表情，都看得到。"]]], ["你們畫的圖，我都放大看了很久，連角落的小星星都看到了。謝謝你們，把喜歡變成這麼漂亮的東西。", [["aBao", "有幾張構圖比我拍的還好！", "你要不要跟他們學一下？|要！請問哪裡可以報名！", "你拍的也很好啊。|真的嗎！我要截圖！我要給主編看！"], ["yeZhiXia", "如果想分享，記得先問問畫的人。", "好，我會先問的。|這樣他們會更開心。", "我每一張都想收藏。|那就買一本大一點的本子吧。"], ["jiangYiChen", "我也想畫一張給妳！", "你要畫什麼？|畫我們大家一起吃蛋糕！蛋糕會畫得最大！", "你會畫畫嗎？|會！我畫的狗，大家都說很像馬！"]]], ["收到粉絲一起錄的影片。大家說話的時候都在笑，我看完，也跟著笑了好久。", [["linMoLi", "我也想錄一段！現在還來得及嗎！", "來得及！但是不要唱太大聲。|來不及了！我已經開始唱了！", "妳直接來找我說就好啦。|對耶！那我現在出門！"], ["luChengQian", "笑會傳染。隔著螢幕也會。", "你也有笑嗎？|有。一點點。", "真的，我心情好多了。|那今天就記住這個。"], ["guTingYu", "能讓這麼多人一起笑，很不容易。", "是他們讓我笑的。|那就是互相的。這樣最好。", "我想回一段影片給他們。|好主意。攝影棚下午有空，請盡量使用。"]]], ["有人說，我的一句台詞，陪他走過了很辛苦的日子。謝謝你告訴我。希望現在的你，過得好一點了。", [["suWanQing", "一句話能被記住這麼久，很難得。", "我自己都快忘了那一句。|他沒有忘。這樣就夠了。", "妳也有記得很久的一句話嗎？|有。有人說，我的歌像雨停的時候。"], ["shenYao", "希望他現在睡得好。", "我也希望。|嗯。會好的。", "你也遇過這樣的粉絲嗎？|有。所以歌不能亂寫。"], ["yeZhiXia", "他願意告訴妳，也是很勇敢的事。", "我想好好回覆他。|不用寫很長。真心的一句，就很好。", "希望大家身邊都有人陪。|也包括妳。累的時候，記得來找我。"]]], ["今天的留言區好像一座小花園，每個人都留下不一樣顏色的話。謝謝你們，讓這裡一直很溫暖。", [["yeZhiXia", "那我就常常來散步。", "知夏姐隨時都可以來！|好。我會記得幫大家澆水。", "妳最喜歡哪一種花？|繡球。一大團，看起來很熱鬧。"], ["jiangYiChen", "我要種一棵超大的向日葵！", "那一定很顯眼。|對！這樣我就不會迷路了！", "會不會擋到別人的陽光？|那我種在最後面！大家都看得到！"], ["aBao", "我負責幫花園拍照！", "不要拍到大家的名字喔。|放心，我只拍花！我是有原則的！", "你站的那裡是草地！|啊！對不起！我馬上移開！"]]], ["謝謝每一個留言的人，也謝謝沒有留言、只是安靜看完的人。我都知道，你們有來過。", [["guTingYu", "安靜的支持，也是很大的力量。", "不用很大聲，也算數。|當然。我也是安靜看完的那一種。", "那你今天怎麼留言了？|因為這一則，值得說出來。"], ["luChengQian", "我也是安靜看的那種。", "可是你今天留言了！|嗯。今天例外。", "我有發現喔。|……被發現了。"], ["linMoLi", "我是大聲的那種！！", "妳的聲音我最熟悉。|那我要再大聲一點！大家好！！", "兩種我都喜歡！|那我明天試試看安靜的！……應該做不到！"]]], ["今天想把這句話送給你們：不用每天都很厲害，你也值得被喜歡。", [["luChengQian", "這句，也送給妳。", "我收下了。|嗯。別轉送給別人。", "你也值得！|……謝謝。我也收下了。"], ["linMoLi", "嗚嗚我需要這句！", "那就把它存起來。|存了！還設成鎖定畫面了！", "妳今天怎麼了？|跳舞跳錯八次！可是現在好多了！"], ["yeZhiXia", "說得真好。今天就到這裡，也可以。", "妳也有不厲害的一天嗎？|有。那天我就吃蛋糕。", "謝謝知夏姐。|不客氣。妳也要記得，這句話是妳自己說的。"]]]], "food": [["今天吃了熱騰騰的鍋燒意麵，連最後一口湯都喝完了。累的時候，胃都知道自己想要什麼。", [["linMoLi", "我要加兩顆蛋！", "妳真的很懂吃。|這是我最厲害的才藝！", "下次一起去吃！|好！但是不准搶我的魚板！"], ["shenYao", "有吃熱的就好。", "你今天吃什麼？|……吃了麵包。站著吃的。", "你也要好好吃飯。|知道。等一下去吃。"], ["jiangYiChen", "我可以吃三碗！", "先吃一碗就好。|好！吃完第一碗，再來討論第二碗！", "明天不是要拍照嗎？|……對耶。那兩碗半！"]]], ["午餐點了咖哩飯，店員給我超大份。他說，因為我看起來很餓。", [["guTingYu", "吃不完可以打包，不要勉強。", "我找同事一起吃完了！|很好。看來今天的下午茶可以晚一點。", "我真的看起來很餓嗎？|……店員的觀察力很好。"], ["jiangYiChen", "咖哩飯！我最喜歡了！", "你吃辣的還是不辣的？|甜的！加蘋果的那種！", "下次推薦一家給我。|有！地址我不記得，但是我記得味道！"], ["aBao", "有拍照嗎？我要看有多大！", "拍了，碗比我的臉還大。|哇！這個可以上頭條了！", "你是想笑我吧。|不是！我是想問那家店在哪裡！"]]], ["試了新的水果優格，酸酸甜甜的。本來只想吃幾口，結果碗一下就見底了。", [["yeZhiXia", "加一點堅果也很好吃。", "下次試試看！|少少的就好，很香。", "知夏姐都加什麼？|香蕉。切得很醜，但是很好吃。"], ["linMoLi", "我要加草莓！加滿！", "加到看不見優格嗎？|對！優格只是草莓的床！", "下次一起做！|好！我負責洗草莓！順便偷吃！"], ["luChengQian", "看起來很清爽。", "你要不要也試試看？|好。我不太吃甜的，少一點就好。", "你平常吃什麼點心？|堅果。還有茶。"]]], ["晚餐煮了番茄蛋麵，湯意外地很好喝。今天的廚房小獎盃，頒給我自己。", [["jiangYiChen", "恭喜主廚！得獎感言呢！", "謝謝番茄，謝謝雞蛋。|太感人了！我在台下哭！然後想吃！", "下次煮給大家吃。|好！我負責洗碗！碗會少幾個，先跟妳說！"], ["shenYao", "番茄先炒過，會更香。", "我有先炒喔！|嗯。那難怪會得獎。", "你也會煮飯嗎？|會一點。能吃。"], ["yeZhiXia", "番茄蛋麵，看起來簡單，要煮得好不容易。", "我煮了三次才成功。|前面兩次，都是在練習這一次。", "下次我要加青菜！|很好，顏色也會更漂亮。"]]], ["買了烤地瓜，拿在手上暖暖的。還沒走到家，就吃掉一半了。", [["linMoLi", "我要黃色的那種！", "只剩一小口了。|一小口也可以！妳站在那裡不要動！", "妳要的話，我再去買一個。|買兩個！因為我也會在路上吃掉！"], ["luChengQian", "小心燙。", "已經吹涼了。|嗯。那就慢慢走，慢慢吃。", "你也喜歡烤地瓜嗎？|喜歡。拿著的時候最喜歡。"], ["aBao", "地瓜要先拍剖面照啊！", "已經吃掉了。|太可惜了！那拍一下皮也可以！", "下次補拍給你。|好！我會準備燈光！給地瓜用的！"]]], ["第一次吃這家的豆花，糖水不會太甜，料也很多。我的口袋名單，又多了一家。", [["guTingYu", "豆花店，我也有一家很喜歡的。", "真的嗎！是哪一家？|回家路上發現的。改天把地址給妳。", "你都加什麼料？|花生。這一點，我很堅持。"], ["jiangYiChen", "我要加粉圓！還要加布丁！", "豆花加布丁？|對！軟的加軟的！超幸福！", "下次我們點不一樣的，交換吃！|好！那我先點最大碗的！"], ["heYuTong", "請問料有幾種？我想先做功課。", "有八種！|那要去八次。我排一下時間。", "妳直接去吃就好啦！|……好。我帶筆記本去。"]]]], "night": [["今天有點累，沒有做什麼特別的事。把燈調暗，讓自己慢慢安靜下來。晚安。", [["yeZhiXia", "今天辛苦了。什麼都不做，也很好。", "謝謝知夏姐，晚安。|晚安。明天醒來，再慢慢開始。", "我還在看手機……|那就看到這一則為止吧。"], ["shenYao", "手機放下。", "再看幾則就睡。|三則。", "你也別熬夜。|……盡量。"], ["linMoLi", "晚安抱抱！", "隔空抱緊！|收到了！我抱著枕頭睡！", "明天再聊！|好！我有好多事要跟妳說！先說晚安！"]]], ["窗外有風的聲音。小時候覺得晚上好長，現在倒是希望，時間走慢一點。", [["luChengQian", "晚上的風，聽起來比較近。", "你也還沒睡嗎？|泡了茶。喝完就睡。", "我想再聽一首歌。|選一首沒有歌詞的。比較好睡。"], ["guTingYu", "明天的事，明天再想就好。", "好，今晚先不想了。|很好。晚安，做個好夢。", "你也早點休息。|好。我把最後一盞燈關了。"], ["jiangYiChen", "我小時候超怕晚上的風！", "現在還怕嗎？|不怕了！……今天的有一點大聲！", "那就開一盞小燈。|好！開了！現在換我想睡了！"]]], ["先把明天要穿的衣服準備好了，突然覺得自己很可靠。希望明天早上的我，也一樣可靠。", [["linMoLi", "明天的妳一定可以！", "謝謝！妳的衣服準備好了嗎？|還沒！我明天早上再用跑的！", "希望我不會賴床。|我打電話叫妳！……如果我有起來的話！"], ["guTingYu", "先準備好一件事，明天就少慌張一次。", "真的，心裡踏實多了。|那就安心睡吧。明天見。", "你每天都會先準備嗎？|會。不過領帶，還是會選很久。"], ["shenYao", "鬧鐘設了嗎？", "啊！我忘了！|……現在設。", "設了三個。|嗯。記得要醒。"]]], ["今天沒有特別開心，也沒有特別難過。平平靜靜地走到晚上，這樣也很好。", [["luChengQian", "這樣的日子，以後會想念的。", "那我要好好記住今天。|嗯。寫下來也可以。", "你今天也是這樣嗎？|是。喝了茶，走了一段路。很好。"], ["yeZhiXia", "平凡的一天，也值得好好說晚安。", "晚安，知夏姐。|晚安。今天的妳，也很好。", "我以前會覺得有點無聊。|現在不會了吧。這就是長大了。"], ["jiangYiChen", "那我送妳一個笑話！為什麼月亮不會迷路？", "為什麼？|因為它每天都走一樣的路！……我也走一樣的路啊，為什麼會迷路！", "因為它有星星帶路？|妳怎麼知道！！這個答案比我的好！"]]], ["睡前把今天拍的照片看了一遍。平常沒注意的小事，存起來，就變成回憶了。", [["aBao", "照片有備份嗎？", "有，存了兩份！|很好！不愧是我教出來的！", "還沒耶。|快！現在！這是專業人士的眼淚換來的建議！"], ["suWanQing", "我也會把今天的聲音錄起來。睡前聽一次。", "今天錄了什麼？|樓下關門的聲音。還有一點點風。", "聽起來好浪漫。|……還好。有時候只錄到冰箱的聲音。"], ["linMoLi", "我要看今天的照片！", "挑幾張傳給妳。|耶！我要當第一個觀眾！", "裡面有妳喔。|真的嗎！有把我拍得很瘦嗎！"]]], ["今天有幾件事沒做好，不過還是一步一步走到晚上了。謝謝今天的自己。晚安，明天再來。", [["guTingYu", "會謝謝自己的人，走得比較遠。", "我會記得，不要只看做不好的地方。|很好。那些地方，我們明天一起想辦法。", "你今天也謝謝自己了嗎？|……還沒有。謝謝妳提醒我。"], ["shenYao", "今天到這裡就好。", "你也辛苦了。|嗯。妳也是。", "有一件事，我還是很在意。|明天再修。睡一覺，會聽得比較清楚。"], ["heYuTong", "我今天也有三件事沒做好。已經寫下來了。", "妳也會這樣喔？|會。然後我會在旁邊，寫一件做好的事。", "別想了，快睡吧。|好。「早點睡」，我加進清單了。"]]]]}).forEach(([type, L]) => L.forEach(([t, P]) => { (type === "work0" ? MY_POST.work.none : MY_POST[type].text).push(t); SO_MINE[type].push(P); }));
/* 補男主留言：每則女主貼文至少兩位男主。[類型, 第幾則, 留言] */
[["work", 1, ["guTingYu", "飲料的發票記得留著，公司幫妳報帳。", "真的可以報嗎！|可以。但是猜拳輸的紀錄，不用附上。", "顧總要喝什麼？|無糖綠茶。……下次我也去跟你們猜一次。"]], ["work", 5, ["luChengQian", "「再留一個」，是導演很喜歡的意思。", "真的嗎？我還以為哪裡不好。|不好的話，他會說「休息十分鐘」。", "那你都留幾個？|最多一次，留了十七個。"]], ["work", 7, ["jiangYiChen", "上面有寫要去哪裡嗎！", "有，寫著海邊。|我要去！……這張可以搭嗎？", "看不清楚了。|那更浪漫！不知道去哪裡，跟我平常一樣！"]], ["work", 10, ["guTingYu", "冷氣的事，我請同事去調整了。", "你也太快了吧！|妳的嗓子比較要緊。飯糰可以晚一點再當。", "我沒關係啦！|請不要跟公司客氣。外套先穿好。"]], ["work0", 2, ["shenYao", "影片會剪。汗不會白流。", "你也看舊影片練習嗎？|聽舊錄音。聽到想關掉為止。", "我練到腿好痠。|今天別練了。去拉筋。"]], ["work0", 2, ["jiangYiChen", "有流啦！我每次跳完，地板都可以養魚！", "你都怎麼休息？|躺在地板上！變成一隻魚！", "三個小時算久嗎？|超久了！妳好厲害！快去喝水！"]], ["work0", 4, ["guTingYu", "能這樣休息一天，很好。", "我一頁都沒有看完。|沒關係。圖書館不會考試。", "你也會去圖書館嗎？|以前常去。冷氣很舒服，也沒有人找我開會。"]], ["work0", 6, ["shenYao", "書店放什麼音樂？", "好像是鋼琴，很小聲。|嗯。那家店不錯。", "你怎麼先問音樂！|……書的事，韓瑞俊會問。"]], ["work0", 9, ["guTingYu", "有淋到雨嗎？", "只有鞋子濕了一點。|回家先換襪子。這是很重要的事。", "沒有，我躲得很快。|那就好。下次出門前，看一下天氣。"]], ["promo", 0, ["jiangYiChen", "倒數！我每天早上都在看還剩幾天！", "你比我還期待！|當然！我連那天要穿什麼都想好了！", "那你猜還有幾天？|……我好像多撕了一張日曆！"]], ["promo", 2, ["shenYao", "告訴了。", "你告訴誰了？|錄音室的人。……只有我一個。", "這麼快！|本來就打算說。"]], ["promo", 2, ["luChengQian", "可以告訴不只一個人嗎？", "當然可以！|那我從明天的劇組開始。", "你想告訴誰？|管理員先生。他每天都問我最近看什麼。"]], ["promo", 3, ["jiangYiChen", "我也做過！我是把洗面乳擠在麵包上！", "你有吃下去嗎？|一小口！嘴巴超乾淨的！", "你在緊張什麼？|那天要第一次開演唱會！所以我懂妳！"]], ["promo", 4, ["shenYao", "可以說了？那說多一點。", "你想先聽什麼？|妳最喜歡哪一段。先說那個。", "說太多會破梗耶。|……那說一半。"]], ["promo", 7, ["shenYao", "光。打在側臉的那一道。", "你居然看得這麼仔細。|海報放在桌上。……剛好看到。", "不是喔，再猜一次！|不猜了。我覺得是那個就好。"]], ["promo", 9, ["luChengQian", "笑得出來的劇組，作品都不會差。", "你也會笑場嗎？|會。只是我會先轉過去。", "導演最後也笑了。|那表示那天很順利。"]], ["life", 1, ["shenYao", "植物不用趕進度。妳也是。", "你是在安慰我嗎？|……我在說植物。", "它一個禮拜長一片！|嗯。寫歌也差不多。"]], ["life", 4, ["luChengQian", "找到的那三雙，穿穿看。", "有一雙太小了！|那就留著。當作以前的自己。", "你有幾雙鞋？|四雙。都認得。"]], ["life", 6, ["jiangYiChen", "我覺得很好看！像一顆很有精神的香菇！", "這是稱讚嗎！|是！我最喜歡香菇了！", "我不敢出門了……|戴帽子！我有很多頂！有些還是正的！"]], ["life", 9, ["guTingYu", "借傘是好事。用跑的，就不太好了。", "我跑得很快！|雨也很快。公司櫃台有備用的傘，請拿一把去。", "那位阿姨有說謝謝。|那很值得。頭髮要吹到全乾，再去睡。"]], ["life", 10, ["luChengQian", "買了什麼花？", "一小束雛菊。|很適合放在窗邊。", "老闆幫我挑的。|那老闆很會看人。"]], ["life", 13, ["guTingYu", "如果想買，那家店幾點關門？", "好像是八點。|那今天來得及早點下班。", "我只是看看啦。|能記得一路，就不只是看看了。"]], ["life", 14, ["shenYao", "十五分鐘。半首歌的時間都不到。", "那你有拖著沒做的事嗎？|……有。電話要回。", "你怎麼用歌算時間！|好算。妳唱慢一點，就會更久。"]], ["life", 16, ["guTingYu", "每一張都可以。", "你都沒有看，就說可以！|公司的檔案裡都有。我看過了。", "有一張頭髮翹起來耶。|那一張，很有精神。"]], ["life", 16, ["jiangYiChen", "我每年也換髮型！有一年像鳳梨！", "我要看鳳梨的那一年！|不行！那是我的黑歷史！……好吧，只有一張！", "你最喜歡我哪一年的？|每一年！不過現在的最好看！"]], ["life", 20, ["shenYao", "那碗水，我也看過。", "原來你也會經過那裡！|嗯。牠會讓路給我。", "你有摸到貓嗎？|沒有。牠看我，我看牠。這樣就好。"]], ["thanks", 2, ["jiangYiChen", "我也在這裡！我也要被謝謝！", "謝謝你在這裡！|啊啊啊我收到了！今天可以跳三首歌！", "你是哪一天開始的？|忘記了！反正感覺是第一天！"]], ["thanks", 5, ["luChengQian", "寫滿的本子，拿起來會比較重。", "真的！而且有一點翹起來。|那是翻過很多次的樣子。", "我要去買第二本了。|買厚一點的。很快又會寫滿。"]], ["thanks", 8, ["shenYao", "所以，歌要好好寫。戲也是。", "嗯，我會更認真。|妳已經很認真了。照這樣就好。", "你也陪過很多人喔。|……我只是把歌寫完。"]], ["thanks", 10, ["shenYao", "看完別馬上睡。會想很多。", "那要做什麼？|聽一首歌。再睡。", "你也會看信看到很晚嗎？|會。所以才知道。"]], ["thanks", 12, ["luChengQian", "小星星那張，我也看了很久。", "你也有看到那顆星星！|嗯。藏在左下角。畫的人很用心。", "你也有收過畫嗎？|有。把我畫得很年輕。很感謝。"]], ["thanks", 14, ["guTingYu", "能把這句話告訴妳，他也很勇敢。", "我會好好回覆他的。|好。慢慢寫，今天的會議幫妳往後延。", "看完我也有力氣了。|那句話，現在也回到妳身上了。"]], ["thanks", 15, ["shenYao", "種薄荷。會自己長。", "你選得好實際。|好照顧，又可以泡水喝。", "那就給你一個角落！|嗯。靠牆的就好。安靜。"]], ["thanks", 17, ["jiangYiChen", "我要把這句話唸三遍！我也值得！我也值得！", "還有一遍！|留著明天早上用！", "你今天怎麼了？|舞步一直記錯！不過現在不難過了！"]], ["food", 1, ["jiangYiChen", "像帽子的那顆給我！我要戴……我要吃！", "帽子那顆破掉了。|沒關係！破掉的比較好入口！", "下次一起包！|好！我會包！我包的都像石頭！"]], ["food", 8, ["jiangYiChen", "上面可以放布丁嗎！餅乾呢！冰淇淋呢！", "那就不是優格了！|對耶！那就是聖代了！更好！", "你先吃一口原味的。|……好酸！可是好好吃！"]], ["food", 10, ["guTingYu", "走路的時候，請先看路。", "我有看路，也有看地瓜。|比例請調整一下。七比三。", "你要不要也來一個？|好。每次聞到香味，我都會停下來。"]], ["night", 2, ["shenYao", "我也看過以前的自己。頭髮很怪。", "我想看！|不行。", "你會想跟那時候的自己說什麼？|早點睡。還有，那首歌不要刪。"]], ["night", 5, ["luChengQian", "這樣的晚上，很難得。", "你也會這樣聽音樂嗎？|會。配一壺茶，不說話。", "手機放在哪裡比較好？|抽屜。關起來，就忘了。"]], ["night", 6, ["luChengQian", "燈調暗，是很好的開始。", "然後呢？|然後什麼都不用做。晚安。", "你都怎麼睡著的？|看書。通常看不到第三頁。"]], ["night", 10, ["luChengQian", "哪一張最喜歡？", "有一張是路邊的影子。|影子不會擺姿勢。所以好看。", "選不出來。|那就都留著。以後會自己選出來。"]], ["night", 10, ["jiangYiChen", "有沒有拍到好吃的！", "有，中午的便當。|太好了！那也是很重要的回憶！", "有一張拍到你在找路。|刪掉！……等一下，先傳給我！"]]].forEach(([type, i, c]) => SO_MINE[type][i].push(c));
/* ---------- 社群：粉絲數、貼文、留言（不影響收入與好感；知名度越高粉絲越多） ---------- */
{
  const _s = () => {
    const s = state.social = state.social || {};
    if (!s.posts) { Object.assign(s, { posts: [], n: 0, unread: 0, fans: fanBase(), done: {}, rel: {}, aw: {}, marks: 0, myWeek: 0, used: {}, bounce: 0 });
      if (state.week > 1) seedOld(s); }
    return s;
  };
  const fanBase = () => Math.round(700 * Math.exp((state.stats.fame || 0) / 27.5));   // 知名度 50≈4 千、100≈2.7 萬、150≈16 萬、200≈100 萬
  const keyOf = (c) => `${c.id}_${c.week || 0}`, awKey = (a) => a.instanceId || a.id, titleOf = (c) => { const m = String(c.masterpiece || c.name || "").match(/《([^》]+)》/); return m ? m[1] : String(c.masterpiece || c.name || "新作").replace(/^【.*?】/, ""); };
  function seedOld(s) {   // 舊存檔：以前的作品不補貼文，只從現在開始
    (state.completedProjects || []).forEach((c) => { s.done[keyOf(c)] = 1; }); Object.values(((state.showbiz || {}).rel) || {}).forEach((r) => { if (r.power != null) s.rel[r.id] = 1; }); (state.awardHistory || []).forEach((a) => { if (a) s.aw[awKey(a)] = 1; });
    s.marks = FAN_MARKS.filter(([n]) => s.fans >= n).length;
  }
  const R = Math.random, fill = (t, d) => String(t).replace(/\{(\w+)\}/g, (m, k) => (k === "me" ? state.heroName : k in d ? d[k] : m));
  const fmt = (n) => (n >= 100000 ? `${Math.round(n / 10000)} 萬` : n >= 10000 ? `${(n / 10000).toFixed(1).replace(/\.0$/, "")} 萬` : Math.round(n).toLocaleString());
  const metAny = (k) => (state.metCharacters || []).includes(k) || (window.Celebs && Celebs.C().met.includes(k));
  const cn = (k) => (ACTS[k] || {}).name || (CHARACTERS_META[k] || {}).name || k;
  function fresh(key, list) { const s = _s(), u = s.used[key] = s.used[key] || []; let p = list.map((_, i) => i).filter((i) => !u.includes(i)); if (!p.length) { const last = u[u.length - 1]; u.length = 0; p = list.map((_, i) => i).filter((i) => i !== last || list.length === 1); } const i = p[Math.floor(R() * p.length)]; u.push(i); return list[i]; }
  function comments(texts, d, friends = []) {
    const names = FAN_NAMES.slice().sort(() => R() - 0.5), out = texts.filter(Boolean).map((t, i) => ({ n: names[i % names.length], t: fill(t, d) }));
    friends.forEach(([k, t]) => out.splice(Math.floor(R() * (out.length + 1)), 0, { n: cn(k), k, t: fill(t, d) })); return out;
  }
  function post(p) { const s = _s(); s.posts.unshift({ id: ++s.n, w: state.week, likes: Math.max(12, Math.round((p.base || s.fans) * (0.05 + R() * 0.09))), ...p, base: undefined }); s.posts.length = Math.min(s.posts.length, 60); if (!p.mine) s.unread += 1; }
  function friendCm(kind) {
    const L = Object.entries(FRIEND_CM).filter(([k, v]) => metAny(k) && (v[kind] || v.any)).sort(() => R() - 0.5).slice(0, R() < 0.6 ? 1 : 2);
    return L.map(([k, v]) => [k, fresh(`f_${k}_${kind}`, [...(v[kind] || []), ...(v.any || [])])]);
  }
  const grow = (pct) => { const s = _s(); s.fans = Math.max(100, Math.round(s.fans * (1 + pct / 100))); };
  function onWrap(c) {
    const p = getProject(c.id); if (!p || p.repeatable) return; const kind = p.roleTag === "host" ? "host" : p.jobType, t = titleOf(c), d = { t };
    const J = COMBINED_JOBS_CATALOG.find((j) => j.id === c.id), ev = J && J.specialEvent && (state.resolvedJobEvents || []).includes(J.specialEvent.id) && !c.renew ? J.specialEvent.title.split("：")[0] : "";
    if (!POST_WRAP[kind]) return;
    post({ kind: "wrap", text: fill(fresh("w_" + kind, POST_WRAP[kind]), d), cm: comments([fresh("c_" + kind, CM_WRAP[kind]), c.renew ? fresh("renew", CM_RENEW) : c.grade ? fresh("g_" + c.grade, CM_GRADE[c.grade] || CM_GRADE.B) : "", ev ? fresh("ev", CM_EVENT) : fresh("c_" + kind, CM_WRAP[kind])], { t, e: ev }, friendCm(kind)) });
    grow({ S: 3, A: 2, B: 1 }[c.grade] || 1);
  }
  /* 其他角色的貼文：每週 1～3 則，最近發過的人先休息；認識的人才看得到（競爭對手一直都在） */
  const isCel = (k) => Boolean(window.Celebs && Celebs.CELEBS[k]), npcAff = (k) => (isCel(k) ? Celebs.C().aff[k] : (state.affection || {})[k]) || 0;
  const npcLove = (k) => (isCel(k) ? Celebs.C().partner === k : k === "shenYao" || k === "guTingYu" ? getRelationshipStage(state, k) === "dating" : false);
  const npcAll = (k) => [...(NPC_POSTS[k] || []).map((t) => ({ t })), ...(NPC_MORE[k] || [])];
  const known = (f) => metAny(f) || (ACTS[f] || {}).rival, thread = (th) => th.map(([k, t], i) => ({ n: cn(k), k, t: fill(t, {}), ...(i ? { to: 1 } : {}) }));   // 角色們在留言區的一來一往
  function npcPost(w, skip = []) {
    const s = _s(), last = s.npcAt = s.npcAt || {}, ks = Object.keys(NPC_POSTS).filter((k) => !skip.includes(k) && ((ACTS[k] || {}).rival || metAny(k))).sort(() => R() - 0.5).sort((a, b) => (last[a] || 0) - (last[b] || 0)); if (!ks.length) return null;
    const k = ks[Math.floor(R() * Math.max(1, Math.ceil(ks.length / 2)))], L = npcAll(k), u = s.used["n_" + k] = s.used["n_" + k] || [], love = npcLove(k), fits = (x) => (!x.near || npcAff(k) >= 40) && (!x.love || love);
    let P = L.map((x, i) => i).filter((i) => fits(L[i]) && !u.includes(i)); if (!P.length) { u.splice(0, u.length - Math.floor(L.filter(fits).length / 2)); P = L.map((x, i) => i).filter((i) => fits(L[i]) && !u.includes(i)); }
    const sp = P.filter((i) => L[i].love || L[i].near), Q = sp.length && R() < 0.4 ? sp : P, i = Q[Math.floor(R() * Q.length)], x = L[i]; u.push(i); last[k] = s.n + 1;
    const pop = ((ACTS[k] || {}).pop || [])[yearOf(w) - 1] || NPC_POP[k] || 50, cm = [fresh("nf_" + k, NPC_FAN[k]), x.love ? fresh("nl", NPC_FAN_LOVE) : fresh("nf_" + k, NPC_FAN[k])];
    post({ kind: "npc", who: k, text: fill(x.t, {}), base: Math.round(700 * Math.exp(pop / 15)), cm: [...(x.th && x.th.every(([f]) => known(f)) ? thread(x.th) : []), ...comments(cm, {}, (x.r || []).filter(([f]) => known(f)))] }); return k;
  }
  function weekly() {   // 每週結束時更新
    const s = _s(), w = state.week - 1;
    (state.completedProjects || []).forEach((c) => { const k = keyOf(c); if (s.done[k]) return; if (window.starAwardHold && window.starAwardHold(c.id)) return; s.done[k] = 1; onWrap(c); });
    Object.values(((state.showbiz || {}).rel) || {}).forEach((r) => { if (s.rel[r.id] || r.power == null || !r.wk) return; s.rel[r.id] = 1; const d = { t: r.title, n: r.best }, k = r.best === 1 ? "one" : r.best <= KIND[r.kind].top ? "on" : "off";
      post({ kind: "rel", text: fill(POST_REL[r.kind][0], d), cm: comments([fresh("r_" + r.kind, CM_REL[r.kind]), fresh("k_" + k, CM_RANK[k]), fresh("r_" + r.kind, CM_REL[r.kind])], d) }); grow(k === "one" ? 6 : k === "on" ? 3 : 1); });
    (state.awardHistory || []).forEach((a) => { if (!a || s.aw[awKey(a)]) return; s.aw[awKey(a)] = 1; const won = (a.results || []).filter((r) => r.won); if (!won.length) return; const t = won[0].name || a.name || "大獎"; post({ kind: "award", text: fresh("aw", POST_AWARD), t, base: s.fans * 2.5, cm: window.awardComments(t) }); grow(8); });
    const who = [], people = Object.keys(NPC_POSTS).filter(known).length, times = (people >= 6 ? 2 : 1) + (R() < 0.4 ? 1 : 0); for (let i = 0; i < times; i++) { const k = npcPost(w, who); if (k) who.push(k); }   // 認識的人越多，社群越熱鬧
    const gap = fanBase() - s.fans; s.fans += gap > 0 ? Math.round(gap * 0.12) : Math.round(gap * 0.02);
    if (s.bounce > 0) { s.bounce -= 1; grow(1.4); }
    badge();
  }
  function milestone(done) {
    const s = _s(), n = FAN_MARKS.filter(([v]) => s.fans >= v).length; if (n <= s.marks) { done(); return; }
    s.marks = n; const L = [{ speaker: "📱 社群", text: `追蹤人數突破 ${FAN_MARKS[n - 1][1]}人！留言區被小小的卡士達布丁洗版了。` }, { speaker: "粉絲來信", text: FAN_LETTERS[n - 1] }, { speaker: "{heroName}", text: "……我會一直記得，有你們在看。" }];
    if (window.playSfx) window.playSfx("news"); applyEffects({ stress: -5 }, {}); showDialogue(L, null, done, { hideFx: true });
  }
  const pendingRel = () => Object.values(((state.showbiz || {}).rel) || {}).filter((r) => r.power == null).sort((a, b) => a.start - b.start)[0];
  function myPost(type) {
    const s = _s(), M = MY_POST[type]; if (!M || s.myWeek === state.week || state.ended) return;
    const ap = (state.activeProjects || []).map((a) => getProject(a.id)).filter((p) => p && !p.repeatable && p.id !== "proj_star_unfinished")[0], rel = pendingRel(); if (type === "promo" && !rel) return;
    const t = type === "promo" ? rel.title : ap ? titleOf(ap.completion && ap.completion.masterpiece ? ap.completion : ap) : "", pool = type === "work" && !t ? M.none : M.text, key = `my_${type}${pool === M.none ? "0" : ""}`;
    s.myWeek = state.week; s.mine = (s.mine || 0) + 1;
    const cms = [0, 1, 2].map(() => fresh("mc_" + type, M.cm)); const text = fill(fresh(key, pool), { t }), th = mineThread(type, pool, text, t); post({ kind: "mine", mine: true, text, cm: [...th, ...comments(cms, { t }, mineFriends(type, pool, text, t, th.map((c) => c.k)))] });
    grow({ work: 1.5, promo: 1, life: 1, food: 1, night: 1, thanks: 2 }[type]); if (["life", "food", "night"].includes(type)) applyEffects({ stress: -2 }, {}); if (type === "promo") { const b = S(); b.buzz = Math.max(b.buzz || 0, 2); }
    if (window.playSfx) window.playSfx("msg"); renderTopBar(); saveGame(false); draw(); byId("so-body").scrollTop = 0;
  }
  /* 留言互動：在角色的貼文留言、回覆角色在自己貼文下的留言；每則一次，不影響好感 */
  const two = (a) => a.map((x) => x.split("|")), TALK_WEEKS = 4, npcList = (k) => npcAll(k).map((x) => fill(x.t, {}));
  const talkable = (p) => !state.ended && state.week - p.w <= TALK_WEEKS;
  function talkOpts(p) { if (p.kind !== "npc" || p.said || !talkable(p) || !SO_TALK[p.who]) return null; const a = SO_TALK[p.who][npcList(p.who).indexOf(p.text)]; return a ? two(a).map((x) => x.map((y) => fill(y, {}))) : null; }
  const MINE_BY = {}; for (const T of Object.values(SO_MINE)) for (const P of T) for (const [k, c, ...o] of P) MINE_BY[k + c] = o;
  function replyOpts(p, i) {
    const c = p.cm[i]; if (!c || !c.k || c.re || c.to || c.me || !talkable(p) || !["mine", "wrap", "award", "own"].includes(p.kind)) return null;
    const m = (c.t + p.text).match(/《([^》]+)》/), t = p.t || (m ? m[1] : ""), hit = (tpl) => fill(tpl, { t }) === c.t;
    const a = Object.entries(SO_WRAP).find(([x]) => hit(x)), b = a ? a[1] : (Object.entries(MINE_BY).find(([x]) => x.startsWith(c.k) && hit(x.slice(c.k.length))) || [])[1]; return b ? two(b).map((x) => x.map((y) => fill(y, { t }))) : null;
  }
  let asking = null, typing = null;   // asking＝正在選留言的地方 [貼文, 第幾則留言（-1＝貼文本身）]；typing＝角色正在輸入
  function say(id, i, n) {
    const p = _s().posts.find((x) => x.id === id); if (!p) return; const o = (i < 0 ? talkOpts(p) : replyOpts(p, i) || [])?.[n]; if (!o) return;
    const k = i < 0 ? p.who : p.cm[i].k, at = i < 0 ? p.cm.length : i + 1, add = [{ n: state.heroName, me: 1, t: fill(o[0], {}) }, { n: cn(k), k, to: 1, t: fill(o[1], {}) }];
    if (i < 0) p.said = 1; else p.cm[i].re = 1; if (R() < 0.6) add.push({ n: FAN_NAMES[Math.floor(R() * FAN_NAMES.length)], to: 1, t: fresh("seen", SO_SEEN) });
    p.cm.splice(at, 0, ...add); asking = null; openCm.add(id); const T = typing = { id, from: at + 1, n: add.length - 1, k }; draw(); saveGame(false); if (window.playSfx) window.playSfx("msg");
    setTimeout(() => { if (typing === T) { typing = null; if (!byId("so-modal").hidden) draw(); } }, 1100);
  }
  const askBox = (p, i, O) => `<div class="so-ask">${O.map((o, n) => `<button onclick="Social.say(${p.id},${i},${n})">${esc(fill(o[0], {}))}</button>`).join("")}<button class="so-more" onclick="Social.ask(${p.id},${i})">先不留言</button></div>`;
  const row = (p, c, i) => {
    if (typing && typing.id === p.id && i >= typing.from && i < typing.from + typing.n) return i === typing.from ? `<li class="sub typing">${esc(cn(typing.k))} 正在輸入…</li>` : "";
    const O = replyOpts(p, i), on = asking && asking[0] === p.id && asking[1] === i;
    return `<li class="${c.me ? "me" : c.k ? "vip" : ""}${c.to || (c.me && p.kind !== "npc") ? " sub" : ""}"><b>${esc(c.n)}${c.k ? " ✓" : ""}</b> ${esc(c.t)}${O && !on ? ` <button class="so-re" onclick="Social.ask(${p.id},${i})">回覆</button>` : ""}${O && on ? askBox(p, i, O) : ""}</li>`;
  };
  /* 自己的貼文：認識的角色也會來留言（林茉莉、阿寶、沈曜……看當天誰有空） */
  const mineKey = (type, pool) => (type === "work" && pool === MY_POST.work.none ? "work0" : type);
  function mineThread(type, pool, text, t) { const i = pool.findIndex((x) => fill(x, { t }) === text), th = (MINE_TH[mineKey(type, pool)] || {})[i]; return th && th.every(([k]) => known(k)) ? thread(th) : []; }
  const LEADS = ["shenYao", "guTingYu", "luChengQian", "jiangYiChen"];
  function mineFriends(type, pool, text, t, inTh) {
    const i = pool.findIndex((x) => fill(x, { t }) === text), P = (SO_MINE[mineKey(type, pool)] || [])[i] || [];
    const all = P.filter(([k]) => known(k)), L = all.filter(([k]) => !inTh.includes(k)); const X = (L.length ? L : all).sort(() => R() - 0.5), lead = X.filter(([k]) => LEADS.includes(k)), rest = X.filter(([k]) => !LEADS.includes(k));
    // 認識的男主優先：一定有一位，多半再來一位男主；其他朋友偶爾一起來
    const out = lead.length ? [lead[0], ...(lead[1] && R() < 0.65 ? [lead[1]] : []), ...(rest[0] && R() < (lead[1] ? 0.35 : 0.6) ? [rest[0]] : [])] : rest.slice(0, R() < 0.5 ? 1 : 2);
    return out.map(([k, c]) => [k, c]);
  }
  /* 畫面 */
  let writing = false; const openCm = new Set();
  const TALL = ["luChengQian", "jiangYiChen", "yeZhiXia", "suWanQing", "heYuTong"];   // 細長立繪：頭像從最上方裁
  const face = (k) => (k ? `<img ${TALL.includes(k) ? 'class="tall" ' : k === "shenYao" || k === "guTingYu" ? `class="${k}" ` : ""}src="${esc((ASSETS.characters || {})[k] || "")}" alt="" onerror="this.remove()">` : "");
  function card(p) {
    const s = _s(), mine = p.kind !== "npc" && p.kind !== "news" && p.kind !== "sight", name = p.kind === "news" ? "星週刊" : p.kind === "sight" ? "路人甲的相機" : p.kind === "npc" ? cn(p.who) : state.heroName, open = openCm.has(p.id), ri = p.cm.findIndex((c, i) => replyOpts(p, i)), top = p.cm.findIndex((c, i) => i && !c.to), cm = p.cm.map((c, i) => [c, i]).filter(([c, i]) => open || (top > 1 && !p.cm[0].me ? i < top || i === ri : ri > 1 ? i === 0 || i === ri : i < 2)), T = talkOpts(p), on = asking && asking[0] === p.id && asking[1] === -1, ago = state.week - p.w;
    return `<article><div class="so-top"><span class="so-av">${mine ? `<img src="${esc(heroPortraitSrc())}" alt="">` : p.kind === "npc" && (ASSETS.characters || {})[p.who] ? face(p.who) : `<b>${p.kind === "news" ? "📰" : p.kind === "sight" ? "📷" : esc(name[0])}</b>`}</span><div><b>${esc(name)}</b><small>${ago <= 0 ? "本週" : ago + " 週前"}</small></div></div>
      <p>${esc(p.text)}</p><div class="so-act"><button onclick="Social.like(${p.id})" class="${p.liked ? "on" : ""}" aria-label="按讚">${p.liked ? "❤️" : "🤍"} ${fmt(p.likes + (p.liked ? 1 : 0))}</button>${p.cm.length ? `<span>💬 ${p.cm.length}</span>` : ""}${T && !on ? `<button class="so-say" onclick="Social.ask(${p.id},-1)">✏️ 留言給${esc(cn(p.who))}</button>` : ""}</div>${T && on ? askBox(p, -1, T) : ""}
      ${p.cm.length ? `<ul>${cm.map(([c, i]) => row(p, c, i)).join("")}</ul>${(open ? p.cm.length > 2 : cm.length < p.cm.length) ? `<button class="so-more" onclick="Social.more(${p.id})">${open ? "收起留言" : `看全部 ${p.cm.length} 則留言`}</button>` : ""}` : ""}</article>`;
  }
  function draw() {
    const s = _s(), can = s.myWeek !== state.week && !state.ended, rel = pendingRel();
    byId("so-body").innerHTML = `<button class="x" onclick="Social.close()" aria-label="關閉">✕</button><header><span class="so-av big"><img src="${esc(heroPortraitSrc())}" alt=""></span><div><h2>${esc(state.heroName)}</h2><p><b>${fmt(s.fans)}</b> 位粉絲</p></div></header>
      ${writing && can ? `<div class="so-write"><h3>這週想分享什麼？</h3>${Object.entries(MY_POST).map(([k, m]) => { const off = k === "promo" && !rel; return `<button ${off ? "disabled" : ""} onclick="Social.post('${k}')"><b>${m.label}</b><small>${off ? "目前沒有等待推出的作品" : m.tip}</small></button>`; }).join("")}<button class="so-more" onclick="Social.write()">先不發</button></div>` : `<button class="so-new" ${can ? "" : "disabled"} onclick="Social.write()">${can ? "✏️ 發一則貼文" : "這週已經發過貼文了"}</button>`}
      ${s.posts.length ? s.posts.map(card).join("") : `<p class="so-empty">還沒有貼文。<br>發第一則，跟大家打聲招呼吧！</p>`}`;
  }
  const badge = () => { const i = document.querySelector("#social-btn i"); if (!i) return; const n = state.social ? state.social.unread : 0; i.hidden = !n; i.textContent = n > 9 ? "9+" : n; };
  window.Social = { npcPost, npcAll, s: _s, post, comments, grow, fresh, fill, weekly, fmt, metAny, fanBase, card,
    open() { if (runnerState.running || activeDialogueQueue) return; writing = false; asking = typing = null; openCm.clear(); draw(); byId("so-modal").hidden = false; byId("so-body").scrollTop = 0; _s().unread = 0; badge(); },
    close() { byId("so-modal").hidden = true; if (!runnerState.running && !activeDialogueQueue) saveGame(false); }, write() { writing = !writing; draw(); }, post2: post, more(id) { openCm.has(id) ? openCm.delete(id) : openCm.add(id); draw(); },
    like(id) { const p = _s().posts.find((x) => x.id === id); if (!p) return; p.liked = !p.liked; if (p.liked && p.kind === "npc" && !p.rolled && talkable(p)) { p.rolled = 1; if (window.Celebs && Celebs.likeMsg) Celebs.likeMsg(p.who); } draw(); },
    say, ask(id, i) { asking = asking && asking[0] === id && asking[1] === i ? null : [id, i]; if (asking) openCm.add(id); draw(); }, talkOpts, replyOpts };
  Object.assign(window, { MINE_TH, MY_POST, SO_TALK, SO_MINE, SO_WRAP, FRIEND_CM }); Social.add = post; Social.post = (t) => { writing = false; myPost(t); };
  const modal = document.createElement("div"); modal.id = "so-modal"; modal.className = "modal-backdrop"; modal.hidden = true; modal.innerHTML = `<div id="so-body" role="dialog" aria-label="社群"></div>`; modal.addEventListener("click", (e) => { if (e.target === modal) Social.close(); }); document.body.appendChild(modal);
  { const b = document.createElement("button"), c = byId("cal-btn"); b.className = "hud-icon"; b.id = "social-btn"; b.title = "社群"; b.innerHTML = "📱<i hidden></i>"; b.onclick = () => Social.open(); c.parentNode.insertBefore(b, c); }
  const _top = window.renderTopBar; window.renderTopBar = function () { const r = _top.apply(this, arguments); try { badge(); } catch (e) {} return r; };
  const _aw = window.afterWeekSequence;
  window.afterWeekSequence = function (cgs, encs, dates, done) {
    return _aw.call(this, cgs, encs, dates, () => { if (state.ended) { done(); return; } try { weekly(); } catch (e) { console.error(e); }
      const go = () => milestone(() => { renderTopBar(); done(); }); const x = window.scandalReady && window.scandalReady(); if (x) window.playScandal(x, go); else go(); });
  };
  const st = document.createElement("style"); st.textContent = `
#social-btn{position:relative}#social-btn i{position:absolute;top:-3px;right:-3px;font-style:normal;background:#d6455d;color:#fff;border-radius:10px;font-size:11px;line-height:17px;min-width:17px;padding:0 3px;text-align:center}
#so-modal{z-index:45;padding:14px}#so-body{position:relative;background:#fffaf3;border:3px solid #f3c6c9;border-radius:28px;width:100%;max-width:400px;height:86dvh;overflow-y:auto;padding:18px 14px 20px;color:#6b4a3a;box-shadow:0 12px 30px rgba(90,50,40,.35)}
#so-body button{background:none;border:0;box-shadow:none;color:inherit;margin:0;transform:none;min-height:0;font-family:inherit}#so-body .x{position:absolute;top:14px;right:14px;width:34px;height:34px;padding:0;border-radius:50%;background:#fde8e8;font-size:14px}
#so-body header{display:flex;align-items:center;gap:12px;margin-bottom:12px}#so-body h2{margin:0;font-size:20px;line-height:1.3}#so-body header p{margin:0;font-size:14px}#so-body header p b{font-size:19px;color:#d0656f}
.so-av{flex:none;width:38px;height:38px;border-radius:50%;overflow:hidden;background:#fdeedd;display:grid;place-items:center;border:2px solid #f3c6c9}.so-av.big{width:60px;height:60px}.so-av img{width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:scale(2.3);transform-origin:50% 12%}.so-av img.tall{transform:scale(2.1);transform-origin:50% 0}.so-av img.shenYao{transform:scale(3);transform-origin:85.4% 11%}.so-av img.guTingYu{transform:scale(4.2);transform-origin:49.5% 0}
#so-body .so-new{width:100%;padding:12px;border-radius:16px;background:#ee8f98;color:#fff;font-size:15px;font-weight:800;margin-bottom:12px}#so-body .so-new:disabled{background:#f3e3d6;color:#94705d;opacity:1}
.so-write{background:#fff;border-radius:18px;padding:12px;margin-bottom:12px}.so-write h3{margin:0 0 8px;font-size:15px;color:#d0656f}#so-body .so-write button:not(.so-more){display:block;width:100%;text-align:left;padding:10px 12px;border-radius:14px;background:#fdeedd;margin-bottom:6px}#so-body .so-write button:disabled{opacity:.5}.so-write b{display:block;font-size:14.5px}.so-write small{font-size:12.5px;color:#94705d}
#so-body article{background:#fff;border-radius:18px;padding:12px 14px;margin-bottom:10px}.so-top{display:flex;align-items:center;gap:10px}.so-top b{font-size:14.5px}.so-top small{display:block;font-size:12px;color:#94705d}#so-body article>p{margin:8px 0;font-size:15px;line-height:1.6;overflow-wrap:anywhere}
.so-act{display:flex;gap:16px;align-items:center;font-size:13.5px}#so-body .so-act button{padding:6px 8px 6px 0;font-size:13.5px}#so-body article ul{list-style:none;margin:4px 0 0;padding:8px 0 0;border-top:1px solid #f6e6da}#so-body article li{font-size:13.5px;line-height:1.5;padding:3px 0;overflow-wrap:anywhere}#so-body li.vip b{color:#d0656f}
#so-body .so-more{padding:8px 0 2px;font-size:13px;color:#94705d}.so-act .so-say{margin-left:auto;color:#d0656f;font-weight:800}#so-body li.me b{color:#b0713a}#so-body li.sub{margin-left:12px;padding-left:9px;border-left:2px solid #f3c6c9}#so-body li.typing{color:#94705d}#so-body .so-re{padding:5px 8px;color:#d0656f;font-size:13px;font-weight:800}.so-ask{margin:4px 0 8px}#so-body .so-ask button:not(.so-more){display:block;width:100%;text-align:left;padding:10px 12px;border-radius:14px;background:#fdeedd;margin-bottom:6px;font-size:14px;line-height:1.5}.so-empty{text-align:center;padding:40px 0;line-height:1.8}`;
  document.head.appendChild(st); try { badge(); } catch (e) {}
}
/* ---------- 緋聞：近期跟同一位常約會，或交往中，就可能被週刊拍到 ---------- */
{
  const RO = ["shenYao", "guTingYu", "luChengQian", "jiangYiChen"], isC = (k) => k === "luChengQian" || k === "jiangYiChen", N = (k) => CHARACTERS_META[k] ? CHARACTERS_META[k].name : ACTS[k].name;
  const sc = () => (state.scandal = state.scandal || { last: 0, log: [], pub: null, sight: 0 });
  const dating = (k) => (isC(k) ? Celebs.C().partner === k : getRelationshipStage(state, k) === "dating");
  const recent = (k, w, span) => (state.diary || []).filter((e) => e.k === "date" && e.id === k && e.a >= (w - span) * 7 && e.a < w * 7);   // w=剛結束的那一週
  window.scandalReady = function (force) {
    const w = state.week - 1, c = sc(); if ((state.stats.fame || 0) < 40 && !force) return null;
    const hit = RO.filter((k) => recent(k, w, 1).length && (dating(k) || recent(k, w, 8).length >= 2)); if (!hit.length) return null;
    const k = hit.find(dating) || hit[0], v = recent(k, w, 1).pop().v || "";
    if (c.pub === k) { if (w - c.sight >= 8) { c.sight = w; Social.add({ kind: "sight", text: `今天遇到 ${state.heroName} 和${N(k)}${v ? `在${v}` : ""}，沒有打擾，只拍了背影。真的很可愛。`, cm: Social.comments([0, 1].map(() => Social.fresh("sight", SIGHT_CM)), { n: N(k) }) }); } return null; }
    if (c.last && w - c.last < 16 && !force) return null;
    return force || Math.random() < (dating(k) ? 0.4 : 0.3) ? { k, v, w } : null;
  };
  window.playScandal = function ({ k, v, w }, done) {
    const c = sc(), d = dating(k), n = N(k), ab = Social.metAny("aBao"), L = [], first = !c.log.length; c.last = w;
    const bg = k === "guTingYu" || !locState.open ? "office" : null; if (!locState.open) enterScene(bg || "office", null, "scene", null);
    if (ab) L.push({ speaker: "阿寶", text: first ? "不好了不好了！隔壁《星週刊》拍到妳了，明天就要上架！" : "又來了！《星週刊》那群人，這次躲在樹上！" }, { speaker: "阿寶", text: `照片裡是妳跟${n}${v ? `，在${v}` : ""}。……先說好，不是我拍的！我一看到就跑來了！` });
    else L.push({ speaker: "系統", text: `手機震個不停。明天要上架的《星週刊》封面，是妳和${n}${v ? `在${v}` : ""}的照片。` });
    L.push({ speaker: "星週刊", text: `【獨家】${state.heroName}與${n}${d ? "深夜並肩同行" : "一個月內多次同遊"}，兩人有說有笑！` });
    if (k === "luChengQian" && !d && !c.log.some((x) => x.k === k)) L.push({ speaker: "星週刊", text: "花心影帝，又有新對象？" }, { speaker: "💬 韓瑞俊", text: "「又」是什麼意思。上一個是誰，我也想知道。" });
    if (k === "guTingYu") L.push({ speaker: "顧廷宇", text: "照片裡的人是我。照公司的立場，我應該馬上發聲明。" }, { speaker: "顧廷宇", text: "可是這件事，我想先問妳的意思。" });
    else L.push({ speaker: "顧廷宇", text: first ? "封面我看到了。不用緊張，這代表已經有人願意花錢買妳的新聞。" : "封面我看到了。公司的聲明隨時可以發。" }, { speaker: "顧廷宇", text: "要怎麼說，由妳決定。不管哪一種，公司都會站在妳這邊。" });
    const OPT = d ? [["deny", "否認，先保護彼此"], ["admit", "自己公開：我們在交往"], ["silent", "不回應，照常工作"]] : [["work", "發聲明：是工作上的夥伴"], ["friend", "大方說：是聊得來的朋友"], ["quiet", "不回應，把作品做好"]];
    const FX = { work: [0.5, { stress: 1 }, 0], friend: [2, { stress: -1 }, 0], quiet: [-1, { stress: 2 }, 0], deny: [1, { stress: 4 }, -1], admit: [-6, { stress: -3, fame: 1 }, 1], silent: [-1, { stress: 2 }, 0] };
    const SP = { N: n, H: "{heroName}", S: "系統" };
    showDialogue(L, OPT.map(([id, text]) => ({ text, effects: {}, affection: {}, after: SCN[k][id].map(([s, t]) => ({ speaker: SP[s], text: t })), onPick: () => {
      const [pct, fx, a] = FX[id]; c.log.push({ w, k, id }); applyEffects(fx, {}); if (typeof enforceStatCaps === "function") enforceStatCaps(state);
      if (a) { if (isC(k)) { const A = Celebs.C().aff; A[k] = Math.max(0, Math.min(100, (A[k] || 0) + a)); } else state.affection[k] = Math.max(0, Math.min(100, (state.affection[k] || 0) + a)); }
      if (id === "admit") { c.pub = k; c.sight = w; Social.s().bounce = 8; }   // 公開後先掉粉，之後慢慢回來
      Social.grow(pct);
      Social.add({ kind: "news", text: `【獨家】${state.heroName}與${n}同遊！${id === "admit" ? "本人大方承認戀情。" : id === "quiet" || id === "silent" ? "本人至今沒有回應。" : "本人親自回應了。"}`, cm: Social.comments([0, 1].map(() => Social.fresh("sc_" + id, SCN_CM[id])), {}) });
      if (SCN_POST[id]) Social.add({ kind: "own", text: SCN_POST[id], cm: Social.comments([0, 1].map(() => Social.fresh("sc_" + id, SCN_CM[id])), {}) });
      return ""; } })), () => { if (locState.open) locLeave(); renderTopBar(); done(); }, { hideFx: true });
  };
}
/* ---------- 得獎後的祝賀：有聯絡方式的人當天傳訊息；得獎貼文下面大家來留言 ----------
 * AWARD_MSG[角色]：[關係, 訊息, [[女主回, 角色回]×2]]（0=一般，love=交往中）；AWARD_CM[角色]：[留言, "女主回|角色回", "女主回|角色回"]；{t}＝獎項名稱 */
const AWARD_MSG = {
  shenYao: [
    [0, "看到了。{t}。……恭喜。", [["就這樣？", "嗯。講太多妳會驕傲。……拿得很漂亮。"], ["謝謝，都是你平常嚴格。", "是妳自己撐過來的。我只負責念妳。"]]],
    [0, "{t}的致詞，我聽了。聲音有點抖，不過沒有走音。恭喜。", [["你連這個都在聽！", "職業病。……今天不扣分。"], ["我真的好緊張。", "看得出來。但是妳有好好說完。"]]],
    [0, "恭喜拿到{t}。獎盃放穩一點，別摔了。", [["我抱著它睡覺可以嗎？", "會壓到臉。放床頭就好。"], ["我會好好收著的。", "嗯。旁邊留個位置，下次還會用到。"]]],
    [0, "{t}，恭喜。今天放妳一天假，明天再練。", [["得獎的人不能多放一天嗎？", "……那就兩天。不能再多了。"], ["明天我會準時到！", "不用太早。睡飽再來。"]]],
    ["love", "我看了轉播。唸到妳名字的時候，我比妳還早站起來。", [["真的嗎？好想看！", "沒有錄影。妳自己想像。……恭喜，我很高興。"], ["我在台上就好想見你。", "嗯。我也是。回來的路上慢慢走，我等妳。"]]],
    ["love", "V|0:09|……恭喜。今天的妳，很好看。這句只說一次，自己存起來。", [["我已經存了！", "……動作真快。"], ["可以再說一次嗎？", "回來再說。當面說。"]]]],
  guTingYu: [
    [0, "恭喜妳拿下{t}。這是妳應得的，請好好享受今晚。", [["謝謝你一直相信我。", "我只是比別人早一點看見。以後，大家都會看見的。"], ["我還有點不敢相信。", "沒關係，慢慢來。明天醒來，獎盃還會在。"]]],
    [0, "恭喜妳拿下{t}。公司的電話從剛才就沒有停過，我請他們都明天再打。今天是妳的時間。", [["這樣沒關係嗎？", "沒關係。值得合作的人，願意多等一天。"], ["你想得好周到。", "妳專心開心就好，其他的交給我。"]]],
    [0, "恭喜妳得到{t}。妳致詞的那一段，我看了兩次。", [["有哪裡說不好嗎？", "沒有。第二次，只是單純想再看一次。"], ["看兩次也太多了！", "其實是三次。我少說了一次。"]]],
    [0, "恭喜妳。大廳的展示櫃空出了一格，如果妳願意，我們想把{t}的獎盃照片放在那裡。", [["當然願意！", "謝謝。那是整個大廳，光線最好的位置。"], ["會不會太招搖？", "不會。讓大家知道努力有結果，是件好事。"]]],
    ["love", "恭喜妳。今天在別人面前，我只能鼓掌。其實，我很想過去抱妳。", [["那等一下補給我。", "好。車已經在門口了，我在裡面等妳。"], ["我有看到你在鼓掌。", "那就好。我怕自己拍得太用力了。"]]],
    ["love", "家裡的櫃子我整理好了，給獎盃留了位置。旁邊，也留了一點空間。", [["旁邊要放什麼？", "放我們的合照。今天拍一張，好嗎？"], ["你怎麼知道我會得獎？", "不知道。不管有沒有，今天都值得紀念。"]]]],
  luChengQian: [
    [0, "恭喜。{t}，很重的一座獎。", [["真的很重，我手好痠。", "我說的是意思。……手痠的話，熱敷一下。"], ["謝謝前輩！", "嗯。妳拿得起。"]]],
    [0, "看到{t}的新聞了。照片拍得不錯，獎盃沒有拿反。", [["怎麼可能拿反！", "我拿反過一次。別告訴別人。"], ["你怎麼會注意這個？", "經驗。"]]],
    [0, "恭喜拿到{t}。第一天會睡不著，喝點熱的，別一直看手機。", [["你怎麼知道我睡不著？", "我也是這樣過來的。"], ["好，我放下手機了。", "……妳還在回我。快去睡。"]]],
    [0, "{t}，恭喜。我以前拿獎的時候，沒有人可以說。妳今天有嗎？", [["有啊，我正在跟你說。", "……嗯。那就好。"], ["那我以後都陪你說。", "好。先說妳的，今天是妳的日子。"]]],
    ["love", "恭喜。我把電視音量開到最大，怕漏掉妳說的話。", [["你有聽清楚嗎？", "每一句。最後那句謝謝，我也收到了。"], ["鄰居沒有抗議嗎？", "有。我跟他道歉，然後又開大了一點。"]]],
    ["love", "湯在爐子上，熱的。獎盃帶回來給我看。", [["你只想看獎盃嗎？", "順便看妳。……說反了。"], ["我馬上回去！", "不急。路上小心，我等妳。"]]]],
  jiangYiChen: [
    [0, "啊啊啊啊啊恭喜！！！{t}！！！我在保母車上叫太大聲，司機差點停車！", [["幫我跟司機說對不起！", "他說沒關係！他也有鼓掌！"], ["你冷靜一點啦！", "我冷靜不了！是妳耶！是我認識的妳耶！"]]],
    [0, "{t}耶！妳今天超帥！我把妳致詞的影片傳到以前團員的群組，叫他們學習一下！", [["不要啦，很丟臉！", "來不及了！隊長說妳講得比他好！"], ["他們說什麼？", "他們問我，為什麼是我在哭。"]]],
    [0, "P|一個歪歪的蛋糕，上面用巧克力寫著「恭喜」，但是「喜」字寫到掉下去了", [["這是你做的嗎！", "對！字寫太大了，寫到桌子上去了！味道是好的！我保證！"], ["好可愛，謝謝你！", "妳喜歡就好！下次我會先量好再寫！"]]],
    [0, "恭喜妳拿到{t}！！欸，獎盃重不重？可以借我摸一下嗎？就一下！我會先洗手！", [["可以啊，下次帶去給你看！", "真的嗎！那我現在就去洗手！先預備！"], ["要排隊喔。", "我排第一個！我現在就站好了！"]]],
    ["love", "恭喜！！我現在好想昭告全世界！……可是不行，所以我對著枕頭喊了十分鐘。", [["枕頭還好嗎？", "它已經知道妳有多厲害了！它記住了！"], ["那你見面再對我喊。", "好！我會喊得很小聲！只給妳聽的那種！"]]],
    ["love", "V|0:14|恭喜！……我本來準備了好多話，可是一看到妳在台上笑，全部忘光了。我好喜歡今天的妳。昨天的也是。", [["那明天的呢？", "明天的也先喜歡起來放！"], ["我聽了三次。", "那我再錄一個！不對，我直接去找妳！"]]]],
  yeZhiXia: [
    [0, "恭喜妳，{t}。今天的妳，連走上台階的樣子都很好看。", [["我差點踩到裙子！", "我看見了。妳接得很自然，沒有人會發現。"], ["被妳稱讚，好開心。", "我很少稱讚人的。妳可以多開心一點。"]]],
    [0, "恭喜妳拿到{t}。明天開始，跟妳說好話的人會變多。今天先聽我這一句：妳做得很好。", [["我會記得這一句的。", "嗯。以後聽到不好聽的話，就拿出來用。"], ["妳以前也是這樣嗎？", "是啊。所以才想先告訴妳。"]]],
    [0, "{t}，恭喜妳。卸妝要仔細，睡前喝一杯水。明天的照片，會比今天還多。", [["好專業的提醒！", "拿獎的隔天腫著臉上新聞，我試過一次就夠了。"], ["我好想直接睡喔。", "不行。起來，先卸妝。我陪妳聊到卸完。"]]],
    [0, "恭喜妳拿到{t}。花明天會送到，是我自己挑的，不是助理。", [["是什麼花？", "白色的。跟妳今天的樣子很配，到了就知道。"], ["謝謝妳，我會好好插的！", "記得剪斜口。……算了，我下次去教妳。"]]]],
  linMoLi: [
    [0, "{t}！！！妳真的拿到了！！我哭到假睫毛都掉了！恭喜恭喜恭喜！！", [["睫毛找到了嗎？", "找到了！黏在我的手機上！"], ["妳害我也想哭了！", "一起哭！今天哭都是開心的，不會水腫！"]]],
    [0, "我跟全部的人說，拿到{t}的是我好朋友！連便利商店的店員都知道了！", [["妳也太誇張了！", "店員說恭喜，還送我一張貼紙！我貼給妳！"], ["有妳真好。", "我也是！所以宵夜妳請！得獎的人請客！"]]],
    [0, "{t}耶！我們說好要一起變厲害的，妳跑好快喔！等等我！", [["我會等妳的。", "不用真的停下來啦！我會追上去的！妳看著！"], ["下一個就是妳了。", "好！那下次換我在台上喊妳的名字！"]]],
    [0, "V|0:06|（尖叫聲）……對不起，太大聲了。我只是想說，恭喜妳！我好驕傲！", [["我的耳朵！", "對不起對不起！我傳一個小聲版的！"], ["這個我要存起來。", "可是都是尖叫耶……好啦，妳開心就好！"]]]],
  aBao: [
    [0, "恭喜！！{t}的頭條我已經寫好了！標題就叫「她終於站上去了」！", [["寫好一點喔！", "放心！我改了七次，總編說我從來沒有這麼認真過！"], ["不要寫太誇張啦。", "我已經很克制了！原本的標題有十二個驚嘆號！"]]],
    [0, "恭喜妳拿到{t}！我在記者區，按快門的手一直抖。整整六十張，五十張是糊的。", [["剩下十張呢？", "超好看！最好的那張，我洗出來送妳！"], ["糊的也傳給我吧。", "妳要糊的幹嘛！……好啦，那是我最激動的證據。"]]],
    [0, "恭喜妳拿到{t}！第一次見到妳的時候，根本沒有人在拍妳。現在我連位置都搶不到了。", [["我記得，你還幫我拍照。", "對啊！所以我是第一個！以後要記得幫我留位置！"], ["以後我都先看你的鏡頭。", "說好了喔！我會舉高高的！"]]],
    [0, "我媽看到妳拿到{t}，叫我跟妳說恭喜，還叫我問妳有沒有吃飯。", [["跟阿姨說謝謝！", "她說不用謝，她燉了雞湯，叫我拿去給妳！"], ["得獎了，可是還沒吃飯。", "我就知道！等我，十分鐘！滷肉飯加蛋！"]]]]
};
const AWARD_CM = {
  shenYao: [["恭喜。唱歌的、演戲的，都別忘了喝水。", "謝謝沈老師！我正在喝！|嗯。慢慢喝。", "這是祝賀嗎？|是。我的版本。"],
    ["不意外。", "你早就知道了嗎？|看妳練習就知道了。", "這三個字我要裱起來！|隨妳。"],
    ["獎拿了，明天的進度還是一樣。……恭喜。", "可以先讓我開心一天嗎？|可以。一天。", "收到，明天見！|帶獎盃來。看一下。"]],
  guTingYu: [["恭喜。公司全體同仁，都為妳感到驕傲。", "謝謝顧總，謝謝大家！|辛苦了。今天請好好休息。", "同事們還在加班嗎？|沒有。大家看完轉播，就準時下班了。"],
    ["實至名歸。這一路的努力，我們都看在眼裡。", "謝謝公司一直支持我！|是妳先證明了自己。", "我會繼續加油的！|不急。先慶祝，再出發。"],
    ["{t}，恭喜。慶功的蛋糕，已經請人準備了。", "有草莓的嗎？|有。也有卡士達的。", "可以邀請大家一起吃嗎？|當然。訂的是最大的那一種。"]],
  luChengQian: [["恭喜。", "謝謝前輩！|嗯。", "好簡短！|重要的事，兩個字就夠了。"],
    ["作品說話了。恭喜。", "聽前輩這麼說，好感動。|是實話。", "我還會繼續努力的！|我知道。期待下一部。"],
    ["{t}。以後，要改叫妳前輩了。", "千萬不要！！|開玩笑的。難得一次。", "那學弟，請多指教。|……是。請多指教。"]],
  jiangYiChen: [["恭喜！！！我按讚按到手機當掉了！！", "手機還好嗎！|重開機了！我又回來按了！", "一次就夠了啦！|不夠！這個獎值得一百個讚！"],
    ["{t}！！！我宣布今天是國定假日！！", "你沒有這個權力吧！|我在我們團裡有！大家都放假了！", "那我要放三天！|准了！！"],
    ["好帥好帥好帥！我也要更努力才行！", "一起加油！|好！！下次頒獎典禮見！", "你已經很厲害了！|妳這樣說，我今天要多練兩個小時！"]],
  yeZhiXia: [["恭喜。禮服很美，笑容更美。", "謝謝知夏姐！|下次紅毯，我們一起走。", "妳的稱讚我收下了！|好好收著，我很少給的。"],
    ["這座獎，選對人了。", "聽到妳這麼說，好想哭。|別哭。妝花了可惜。", "我會努力配得上它的！|妳已經配得上了。"],
    ["{t}，恭喜妳。今晚的鏡頭，都是妳的。", "我還是很不習慣鏡頭。|看不出來。那就是最好的狀態。", "下次換妳了！|好啊。那妳要來幫我鼓掌。"]],
  linMoLi: [["那是我朋友！！大家看到了嗎！！那是我朋友！！！", "大家都看到了啦！|不夠！我要再說一次！那是我朋友！！", "妳的驚嘆號好多！|因為開心都裝不下了！"],
    ["恭喜恭喜！獎盃借我抱一下嘛～", "來啊，兩個人一起抱！|好！！順便拍一百張照片！", "要先請我吃蛋糕。|成交！我現在就去買！"],
    ["我剛剛把這則念給我媽聽，念到一半就哭了", "不要哭啦！|是開心的哭！我媽也哭了！", "幫我跟阿姨問好！|她說妳好漂亮！叫妳多吃一點！"]],
  aBao: [["獨家！本記者證實：她真的超級努力！", "這算新聞嗎？|當然算！而且是頭條！", "謝謝記者大人！|不客氣！照片等一下傳給妳！"],
    ["現場最大聲的歡呼就是我！喉嚨已經沒有聲音了！", "我有聽到！|真的嗎！那喉嚨壞掉也值得了！", "快去喝蜂蜜水！|正在喝！打字不用喉嚨，我還可以再喊！恭喜！！"],
    ["{t}！！底片都用光了！（我用的是數位相機，但是心情上用光了！）", "你好好笑！|我是認真的！記憶卡真的滿了！", "記得傳照片給我！|沒問題！有三百張，妳慢慢選！"]],
  suWanQing: [["恭喜妳。這一次我輸得很服氣。下一次，我會更努力。", "妳的歌我每天都在聽！|……那我更不能輸了。", "下一屆再一起加油！|好。說定了。"],
    ["{t}，恭喜。能和妳站在同一個時代，很幸運。", "我也這麼覺得！|那，請繼續往前走。我會跟上的。", "這句話好美。|本來想寫成歌的，先送給妳。"]],
  heYuTong: [["恭喜。我把妳的作品又看了一遍，做了四頁筆記。", "筆記可以借我看嗎？|可以。有兩頁是在稱讚妳。", "四頁！也太認真了！|要贏妳，當然要認真。"],
    ["恭喜得獎。下次入圍名單，我會排在妳旁邊。", "我等妳！|好。我不會讓妳等太久。", "那我也不能鬆懈了。|請務必不要鬆懈。贏得太輕鬆，沒有意思。"]]
};
const AWARD_FAN = ["唸到名字的那一秒，我尖叫到樓上來敲門", "我家的狗被我嚇到了，但是牠也很開心", "從第一支廣告就開始追，今天真的值得了", "【{t}】！！！明天要穿最好看的衣服去上班", "致詞那段我已經看二十遍了", "剛剛在捷運上看到新聞，直接哭出來，旁邊阿姨遞衛生紙給我", "得獎的人是妳，請客的人是我！今天全班喝飲料！", "妳的努力，我們都知道", "媽媽問我為什麼在哭，我說我們家的孩子得獎了", "今晚的星星有名字了", "這是我今年聽過最好的消息", "獎盃好亮，可是妳更亮（我是認真的）"];
// 拿到最大獎「年度星光天后獎」：每個人第一次都有專屬的祝賀（接在各自清單最後面）
for (const [k, [t, r]] of Object.entries({"shenYao": ["星光天后。……以前叫妳多練十次，妳每次都練到三十次。這個獎，我不意外。", [["你都有在數？", "有。每一次。"], ["以後可以少練一點嗎？", "可以。今天少練。明天照舊。"]]], "guTingYu": ["恭喜妳，星光天后。從今天開始，大家都會這樣介紹妳。我有一點驕傲，希望妳不介意。", [["當然不介意！", "謝謝。那我就不客氣地驕傲一個晚上。"], ["是你一直相信我。", "路是妳自己走的。我只是一直在看。"]]], "luChengQian": ["星光天后。……剛才自己唸了一次，很適合妳。", [["再唸一次嘛。", "……見面的時候，再唸。"], ["我還沒有習慣耶。", "慢慢來。我先幫妳習慣。"]]], "jiangYiChen": ["星光天后！！！天后耶！！那我以後要怎麼叫妳？天后大人？導航天后？", [["叫我的名字就好。", "好！……嗯，果然還是妳的名字最好聽！"], ["天后大人不錯耶。", "遵命！天后大人，蛋糕要草莓的還是巧克力的？"]]], "yeZhiXia": ["恭喜妳，星光天后。我第一次覺得，坐在台下鼓掌，比自己領獎還開心。", [["真的嗎？", "真的。這句話，我沒有對別人說過。"], ["下次換我幫妳鼓掌。", "好。那妳要坐近一點，我才看得到。"]]], "linMoLi": ["天后！！！我的好朋友是星光天后！！！我剛剛對著鏡子唸了十次！", [["唸這個做什麼啦！", "練習啊！以後別人問我，我才能很帥地說出來！"], ["妳永遠是我的好朋友。", "嗚……不要現在講這個！我才剛補好妝！"]]], "aBao": ["星光天后！！我翻到剛認識的時候拍的照片，妳那時候還找不到鏡頭在哪裡！", [["快點刪掉！", "不行！這張以後是歷史文件！"], ["幫我好好留著。", "早就備份三份了！"]]]})) AWARD_MSG[k].push(["queen", t, r]);
// 舊版祝賀沒寫是哪一座獎：舊存檔裡的訊息打開時換成新版
const AWARD_OLD = {"致詞的時候聲音有點抖。不過沒有走音。恭喜。": "{t}的致詞，我聽了。聲音有點抖，不過沒有走音。恭喜。", "獎盃放穩一點，別摔了。恭喜妳。": "恭喜拿到{t}。獎盃放穩一點，別摔了。", "今天放妳一天假。明天再練。": "{t}，恭喜。今天放妳一天假，明天再練。", "公司的電話從剛才就沒有停過。我請他們都明天再打，今天是妳的時間。": "恭喜妳拿下{t}。公司的電話從剛才就沒有停過，我請他們都明天再打。今天是妳的時間。", "恭喜。我把妳致詞的那一段，看了兩次。": "恭喜妳得到{t}。妳致詞的那一段，我看了兩次。", "大廳的展示櫃空出了一格。如果妳願意，我們想把獎盃的照片放在那裡。": "恭喜妳。大廳的展示櫃空出了一格，如果妳願意，我們想把{t}的獎盃照片放在那裡。", "看到新聞了。照片拍得不錯，獎盃沒有拿反。": "看到{t}的新聞了。照片拍得不錯，獎盃沒有拿反。", "第一天會睡不著。喝點熱的，別一直看手機。恭喜。": "恭喜拿到{t}。第一天會睡不著，喝點熱的，別一直看手機。", "我以前拿獎的時候，沒有人可以說。妳今天有嗎？": "{t}，恭喜。我以前拿獎的時候，沒有人可以說。妳今天有嗎？", "妳今天超帥！我把妳致詞的影片傳給全團看，叫他們學習一下！": "{t}耶！妳今天超帥！我把妳致詞的影片傳到以前團員的群組，叫他們學習一下！", "欸，獎盃重不重？可以借我摸一下嗎？就一下！我會先洗手！": "恭喜妳拿到{t}！！欸，獎盃重不重？可以借我摸一下嗎？就一下！我會先洗手！", "明天開始，跟妳說好話的人會變多。今天先聽我這一句：妳做得很好。": "恭喜妳拿到{t}。明天開始，跟妳說好話的人會變多。今天先聽我這一句：妳做得很好。", "卸妝要仔細，睡前喝一杯水。明天的照片，會比今天還多。恭喜。": "{t}，恭喜妳。卸妝要仔細，睡前喝一杯水。明天的照片，會比今天還多。", "花明天會送到。是我自己挑的，不是助理。": "恭喜妳拿到{t}。花明天會送到，是我自己挑的，不是助理。", "妳得獎了！！！我哭到假睫毛都掉了！恭喜恭喜恭喜！！": "{t}！！！妳真的拿到了！！我哭到假睫毛都掉了！恭喜恭喜恭喜！！", "我跟全部的人說，那是我好朋友！連便利商店的店員都知道了！": "我跟全部的人說，拿到{t}的是我好朋友！連便利商店的店員都知道了！", "恭喜！！頭條我已經寫好了！標題就叫「她終於站上去了」！": "恭喜！！{t}的頭條我已經寫好了！標題就叫「她終於站上去了」！", "我剛剛在記者區，按快門的手一直抖。整整六十張，五十張是糊的。": "恭喜妳拿到{t}！我在記者區，按快門的手一直抖。整整六十張，五十張是糊的。", "還記得第一次見到妳的時候，根本沒有人在拍妳。現在我連位置都搶不到了。": "恭喜妳拿到{t}！第一次見到妳的時候，根本沒有人在拍妳。現在我連位置都搶不到了。", "我媽叫我跟妳說恭喜，還叫我問妳有沒有吃飯。": "我媽看到妳拿到{t}，叫我跟妳說恭喜，還叫我問妳有沒有吃飯。"};
{
  const MEN = ["shenYao", "guTingYu", "luChengQian", "jiangYiChen"], QUEEN = "年度星光天后獎", nick = (t) => (t === "最佳戲劇／電影獎" ? "秋影戲劇獎" : t === QUEEN ? "星光天后" : t), fillT = (x, t) => x.replace(/\{t\}/g, nick(t));
  window.renewAwardMsg = (L) => (L || []).forEach((m) => {
    if (m.from !== "them" || typeof m.t !== "string") return; const n = AWARD_OLD[m.t];
    if (n) { const h = (state.awardHistory || []).flatMap((r) => (r && Array.isArray(r.results) && Math.abs(r.week - m.w) <= 1 ? r.results.filter((x) => x.won) : []))[0]; if (h) m.t = fillT(n, h.name); }
    m.t = m.t.replace("報告女朋友，我到家了", "報告導航，我到家了").replace("手機螢幕的截圖，桌布換成了今天的合照", "牆上的月曆，今天這一格被畫滿了星星").replace("收到女朋友的能量補給", "收到妳的能量補給").replace("那妳要負責！妳是我女朋友！", "那妳要負責！都是妳害的！");   // 亞特少叫「女朋友」以後的新版
    m.t = m.t.replace("最佳戲劇／電影獎", "秋影戲劇獎").replace(QUEEN, "星光天后"); if (m.t === "跨年那天我有活動……可是倒數之前，我一定會打給妳！手機不要離手喔！") m.t = FEST_ASK.jiangYiChen.nye; });
  const dating = (k) => (window.Celebs && Celebs.CELEBS[k] ? Celebs.C().partner === k : MEN.includes(k) && getRelationshipStage(state, k) === "dating");
  // 交往後不再叫「顧總」「沈老師」：公開貼文本來就保持客氣，所以只換訊息，不換留言
  let who = [];
  window.awardCheer = (name) => {   // 得獎當天：有聯絡方式的人都傳訊息來；先回祝賀，之前沒回的訊息接著還能回（會標出是在回哪一句）
    if (!window.Celebs || state.ended) return; who = [];
    for (const k of Object.keys(AWARD_MSG)) { if (!Celebs.hasContact(k)) continue; const L = AWARD_MSG[k], love = dating(k), P = L.filter((m) => m[0] !== "queen" && (m[0] === "love") === love), q = name === QUEEN && L.find((m) => m[0] === "queen"), seen = Celebs.C().seen, first = q && !seen.includes(k + "_queen"), m = first ? q : Social.fresh(`am_${k}${love ? "_l" : ""}`, P), i = L.indexOf(m);
      if (first) seen.push(k + "_queen");
      Celebs.pushMsg(k, "them", fillT(m[1], name), { reply: "award", ai: i }); who.push(k); }
  };
  window.awardCheerToast = () => { if (!who.length) return; const n = who.map((k) => CHARACTERS_META[k].name); who = []; if (window.celebToast) celebToast(`💬 ${n.slice(0, 3).join("、")}${n.length > 3 ? ` 等 ${n.length} 人` : ""} 傳來了祝賀訊息`); if (window.playSfx) window.playSfx("msg"); };
  // 得獎貼文的留言：認識的人全部都來，競爭對手也會來，前後夾著粉絲
  window.awardComments = (t) => { t = nick(t);
    const F = Object.keys(AWARD_CM).filter((k) => Social.metAny(k) || (ACTS[k] || {}).rival).sort(() => Math.random() - 0.5).map((k) => { const c = Social.fresh("ac_" + k, AWARD_CM[k]); return [k, c[0]]; });
    const fans = Social.comments([0, 1, 2, 3, 4].map(() => Social.fresh("af", AWARD_FAN)).concat(Social.fresh("caw", CM_AWARD)), { t }), vip = F.flatMap((f) => Social.comments([], { t }, [f])), out = [];
    while (vip.length || fans.length) { if (vip.length) out.push(vip.shift()); if (vip.length && Math.random() < 0.5) out.push(vip.shift()); if (fans.length) out.push(fans.shift()); } return out;
  };
  for (const L of Object.values(AWARD_CM)) for (const [c, ...o] of L) SO_WRAP[c] = o;
  Object.assign(window, { AWARD_MSG, AWARD_CM });
}
/* ---------- 節日、生日、頒獎典禮：當天就演，行程表也看得到 ----------
 * 行程跑到那一天，當天的工作結束後立刻播放（和一般約會相同），不再等到週末；沒演到的（舊存檔）週末仍會補上 */
{
  const nm = (k) => (CHARACTERS_META[k] || {}).name || "", dayOf = (w, i) => (w - 1) * 7 + i;
  // 某週某天的安排：[圖示, 說明, 當天要演的劇情]
  function dayPlans(w, i) {
    if (!state || !window.Birthdays) return [];
    const a = dayOf(w, i), out = [], B = state.bdayPlans || [], hero = B.find((p) => p.a === a && p.t === "hero");
    if (Birthdays.heroDay(w) === i) out.push(["🎂", hero ? `你的生日・和${nm(hero.k)}一起過` : "你的生日", (d) => Birthdays.playHero(w, d)]);
    B.filter((p) => p.a === a && p.t === "self").forEach((p) => out.push(["🎂", `陪${nm(p.k)}過生日`, (d) => Birthdays.playBirthday(p.k, w, d)]));
    (state.festPlans || []).filter((p) => p.a === a && (w < state.week || Festivals.live(p))).forEach((p) => { const D = Festivals.DAY[p.t]; out.push([D.icon, p.t === "nye" ? `和${nm(p.k)}跨年` : `和${nm(p.k)}過${D.name}`, (d) => { if (Festivals.scenes(w).some((x) => x[2] === p)) Festivals.play(p.k, p.t, w, d); else d(); }]); });
    return out;
  }
  window.dayPlans = dayPlans;
  window.dayPlanHtml = (w, i, rest) => dayPlans(w, i).slice(rest ? 1 : 0).map(([ic, t]) => `<small class="eve">${ic} 晚上：${esc(t)}</small>`).join("");
  const _ex = window.executeDay;
  window.executeDay = function (idx) {
    const w = state.week, L = runnerState.running ? dayPlans(w, idx) : [], r = _ex.apply(this, arguments);
    if (!L.length || state.ended) return r;
    runnerState.dateScenes = runnerState.dateScenes || [];
    L.forEach(([ic, t, f]) => { runnerState.dateScenes.push({ __day: f }); runnerState.logs.push(`${DAYS[idx]}（晚間）${ic} ${t}`); });
    return { ...r, desc: `${r.desc || ""}\n${L.map(([ic, t]) => `${ic} 晚上：${t}`).join("\n")}` };
  };
  const _pd = window.playDates;
  window.playDates = function (list, done) {
    const days = (list || []).filter((p) => p.__day), rest = (list || []).filter((p) => !p.__day);
    if (!days.length) return _pd.apply(this, arguments);
    const step = () => { const p = days.shift(); if (!p) { done(); return; } if (locState.open) locLeave(); p.__day(step); };
    return rest.length ? _pd(rest, step) : step();
  };
}
/* ---------- 小劇場：跟主線、感情線無關的日常短篇。H=女主角 S=旁白 G=顧廷宇 Y=沈曜 M=林茉莉 B=阿寶 R=韓瑞俊 A=亞特 Z=葉知夏 ---------- */
const THEATER = [
  { id: "pudding", icon: "🍮", t: "冰箱裡的布丁", sub: "公司裡，有人偷吃了老闆的布丁", bg: "office", cast: ["guTingYu", "linMoLi", "aBao", "shenYao"], l: [
    ["S", "星期一早上九點，卡士達娛樂召開了成立以來最嚴肅的一場會議。"], ["G", "冰箱第二層，寫著我名字的布丁，不見了。"], ["M", "不是我！我只吃了旁邊那個！"], ["G", "旁邊那個，也是我的。"], ["M", "……"],
    ["B", "交給我！我昨天剛好在茶水間拍到兇手！"], ["H", "你怎麼會在茶水間拍照？"], ["B", "不要在意這個！大家看，證據就在這張照片……啊，手指擋到鏡頭了。"], ["S", "照片上是一根非常清楚的大拇指。"],
    ["G", "沈曜，你一直沒有說話。"], ["Y", "我不吃甜的。"], ["H", "沈曜，你的嘴角有焦糖。"], ["S", "會議室安靜了三秒鐘。沈曜面無表情地抽了一張衛生紙。"], ["Y", "……證據不足。"], ["M", "人贓俱獲啦！！"],
    ["Y", "凌晨四點，錄音室沒有別的東西。湯匙也是在旁邊找到的。"], ["G", "湯匙也是我的。"], ["S", "最後的判決是：沈曜負責買一整個月的布丁。"], ["S", "隔天，冰箱裡整整齊齊地排了三十個布丁，每一個上面都貼著標籤：『公用』。"], ["G", "……其實，這樣也不錯。"]] },
  { id: "cleaning", icon: "🧹", t: "年終大掃除", sub: "儲藏室裡，藏著每個人的黑歷史", bg: "office", cast: ["guTingYu", "linMoLi", "aBao", "shenYao"], l: [
    ["G", "今天的目標很簡單，把儲藏室清空。預計兩個小時完成。"], ["S", "四個小時過去了，儲藏室比早上更亂。"], ["B", "哇！這是什麼！沈曜國中的畢業紀念冊！"], ["Y", "放下。"], ["B", "『我的志願：成為全世界最酷的人。』"], ["Y", "……我說，放下。"],
    ["M", "這張照片裡，他的瀏海蓋住了整張臉耶！哪一個是眼睛？"], ["H", "其實，跟現在差不多吧？"], ["Y", "妳也是。"], ["S", "下一個箱子裡，掉出了一件亮晶晶的紫色西裝外套。"], ["M", "好閃！這是誰的演出服？"], ["G", "……應該是，之前的廠商留下來的。"],
    ["B", "可是裡面繡了名字耶。顧、廷、宇。"], ["S", "所有人慢慢地轉過頭。顧廷宇推了推袖口，看向窗外。"], ["G", "大學的時候，參加過一次歌唱比賽。"], ["H", "結果呢？"], ["G", "……評審說，西裝很亮。"],
    ["M", "穿給我們看！拜託拜託！"], ["G", "大掃除還沒有結束，請各位專心。"], ["S", "那天晚上，那件外套沒有進垃圾車。它被掛回衣架上，還套上了新的防塵套。"], ["Y", "志願那頁，還我。"], ["B", "我已經護貝了！"]] },
  { id: "party", icon: "🎁", t: "尾牙抽獎", sub: "老闆今晚的手氣，好得很不妙", bg: "banquet", cast: ["guTingYu", "linMoLi", "aBao", "shenYao"], l: [
    ["G", "感謝各位這一年的努力。今晚的獎品，都是我親自挑選的。"], ["M", "我要抽到大獎！我連睡衣都換成紅色的了！"], ["B", "我去廟裡拜過了！三間！"], ["S", "主持人是 {heroName}，抽籤的，是老闆本人。"], ["H", "第三獎，豪華按摩椅！得獎的是……顧廷宇？"], ["G", "……抱歉，重抽。"],
    ["H", "好的，重新抽一張。得獎的是……顧廷宇。"], ["Y", "箱子裡有幾張他的名字？"], ["G", "只有一張。我放進去的時候確認過。"], ["H", "第二獎，雙人溫泉旅行……顧廷宇。"], ["M", "老闆！你是不是作弊！"], ["G", "沒有人會為了自己買的獎品作弊。"],
    ["S", "他把自己的籤拿出來，交給了阿寶保管。全場終於鬆了一口氣。"], ["H", "那麼，今晚的最大獎！得獎的是……咦？"], ["H", "這張寫著『再來一張』。"], ["B", "啊，那是我剛剛吃冰棒的籤。怎麼會在裡面？"],
    ["S", "最後，按摩椅放進了休息室，溫泉旅行變成了全公司的員工旅遊。"], ["M", "早知道是這樣，就不用穿紅色睡衣來了嘛。"], ["Y", "妳現在穿的，就是那件？"], ["M", "對啊，很可愛吧！"], ["G", "……明年，直接發紅包。"]] },
  { id: "typhoon", icon: "🌀", t: "颱風天困在公司", sub: "停電、泡麵，還有不太恐怖的鬼故事", bg: "office", cast: ["guTingYu", "linMoLi", "aBao", "shenYao"], l: [
    ["S", "晚上八點，風雨大到招牌都在唱歌。五個人，被困在公司裡。"], ["G", "已經確認過了，路都封了。今晚請大家在這裡過夜，照加班計算。"], ["B", "耶！公司露營！"], ["S", "啪。燈全部熄滅了。"], ["M", "呀啊啊啊！誰拉我的手！"], ["Y", "是妳在拉我。"],
    ["S", "手電筒立在桌子中央，五碗泡麵冒著熱氣。"], ["B", "這種時候，當然要講鬼故事！從前，有一個攝影師……"], ["M", "嗚……然後呢？"], ["B", "他回家打開相機，發現裡面所有的照片……"], ["B", "全部，都沒有存檔。"], ["S", "沉默。只有顧廷宇的筷子停在半空中。"], ["G", "……很恐怖。"],
    ["M", "換我！有一個女生，半夜聽到廚房有聲音，走過去一看……冰箱是空的！"], ["Y", "這是妳昨天的事。"], ["H", "那，沈曜講一個。"], ["Y", "錄音室的走廊，每天凌晨三點，都會有腳步聲。"], ["S", "大家同時吞了吞口水。"], ["Y", "後來裝了監視器。是我。"], ["H", "……你去走廊幹嘛？"], ["Y", "買飲料。"],
    ["S", "笑聲蓋過了風聲。後來燈亮了，卻沒有一個人說要去關掉手電筒。"], ["G", "早餐我訂好了。八點，誰都不准賴床。"], ["S", "隔天早上，睡過頭的，是老闆。"]] },
  { id: "lines", icon: "🎭", t: "誰幫亞特對台詞", sub: "韓瑞俊今天，要演女主角", bg: "training", cast: ["jiangYiChen", "luChengQian"], l: [
    ["A", "救命！我明天要試鏡，是愛情戲！誰可以陪我對台詞！"], ["H", "我等一下要去上課，只有十分鐘。啊，有一個更專業的人。"], ["S", "韓瑞俊坐在角落看劇本，慢慢地把書舉高，擋住了臉。"], ["A", "韓老師！！"], ["R", "我不在。"],
    ["S", "三分鐘後，影帝手上多了一份女主角的台詞。"], ["R", "『你為什麼現在才來？我等了你一整個夏天。』"], ["S", "他只說了一句話。練習室的空氣，忽然下起了雨。"], ["A", "……嗚，對不起，我不該遲到的。"], ["R", "這不是你的台詞。"], ["A", "我知道，可是我真的很想道歉！"],
    ["H", "亞特，你怎麼哭了？"], ["A", "她等了一整個夏天耶！"], ["R", "再來一次。看著我的眼睛。"], ["A", "好。『其實我……我喜歡……』不行！你的眼神太厲害了，我會忘記自己是誰！"], ["R", "那我閉上眼睛。"], ["A", "更不行！更像在等我了！"],
    ["S", "最後，韓瑞俊把台詞貼在一顆籃球上，請亞特對著籃球告白。"], ["A", "『我喜歡妳！』"], ["R", "很好。這次是真的。"], ["H", "他對籃球，比對誰都真誠呢。"], ["S", "隔天，亞特通過了試鏡。導演的評語是：『眼神很專一，像看著心愛的東西。』"], ["R", "……不用謝我。謝籃球。"]] },
  { id: "cake", icon: "🎂", t: "葉知夏學做蛋糕", sub: "國民女神，對上一顆雞蛋", bg: "v_baking", cast: ["yeZhiXia", "linMoLi", "aBao"], l: [
    ["Z", "今天就麻煩妳們了。我想學做蛋糕。"], ["M", "包在我身上！知夏姐，先打一顆蛋！"], ["S", "葉知夏拿起雞蛋，姿勢優雅得像在拍珠寶廣告。然後，輕輕一敲。"], ["S", "蛋殼進了碗裡，蛋，流到了桌上。"], ["Z", "……它反了。"], ["H", "沒關係，我們再來一顆。"],
    ["S", "第七顆蛋成功的時候，大家一起鼓了掌。"], ["B", "我來拍紀念照！知夏姐，看這邊！"], ["Z", "不可以拍。我臉上有麵粉。"], ["B", "那更要拍啊！一定很好看！"], ["S", "她遲疑了一下，沒有伸手去擦。"], ["M", "接下來是攪拌！要輕輕的喔……知夏姐，那是最高速！"],
    ["S", "轟的一聲。一陣白色的大霧過後，廚房裡站著四個雪人。"], ["B", "……我的鏡頭。"], ["M", "我的頭髮！"], ["H", "妳還好嗎？"], ["S", "葉知夏眨了眨沾滿麵粉的睫毛，忽然笑了出來。不是雜誌封面上的那種笑，是笑到蹲在地上的那一種。"],
    ["S", "蛋糕最後扁扁的，歪向一邊，上面用奶油寫了『謝謝』。"], ["Z", "不太好看。"], ["H", "可是很好吃喔。"], ["Z", "嗯。……下禮拜，我們可以做餅乾嗎？"], ["M", "可以！不過，攪拌機由我來拿！"], ["S", "阿寶拍到的那張照片，後來被她設成了手機桌布。"]] }
];
/* ---------- 每月小目標：每月三個，完成一個得一顆星星；沒完成不處罰
 *   累積星星 → 每 5 顆開一篇小劇場（換獎勵不會倒扣進度）；手上的星星 → 換獎勵 ---------- */
{
  const mOf = (w) => getCurrentMonthIndex(w), wraps = (g) => (state.completedProjects || []).filter((c) => (c.week || 0) >= g.w0), jobOf = (c) => getProject(c.id) || {}, dd = (g, k) => (state.diary || []).filter((e) => e.k === k && e.a >= (g.w0 - 1) * 7).length;
  const met = () => (state.metCharacters || []).length + (window.Celebs ? Celebs.C().met.length : 0), canA = () => wrapsRecentA() || (state.activeProjects || []).some((a) => { const r = gradeJob(getProject(a.id) || {}, a.acceptedWeek || state.week); return r && r.key !== "B"; });
  const wrapsRecentA = () => (state.completedProjects || []).some((c) => (c.grade === "A" || c.grade === "S") && state.week - (c.week || 0) <= 12);
  // [名稱, 需要數, 目前進度, 能不能出現, 類別]
  const POOL = {
    work: ["拍攝通告 6 天", 6, (g) => dd(g, "work"), () => true, "job"],
    ad: ["完成一則廣告或主持", 1, (g) => wraps(g).filter((c) => jobOf(c).jobType === "ad").length, () => true, "job"],
    gradeA: ["殺青評價拿到 A 以上", 1, (g) => wraps(g).filter((c) => c.grade === "A" || c.grade === "S").length, canA, "job"],
    train: ["上課訓練 5 天", 5, (g) => g.c.train, () => true, "self"],
    rest: ["好好休息 4 天", 4, (g) => g.c.rest, () => true, "care"],
    calm: ["月底時壓力在 40 以下", 1, (g, end) => (end && (state.stats.stress || 0) <= 40 ? 1 : 0), () => state.week > 4, "care"],
    singing: ["歌唱提升 8 點", 8, (g) => (state.stats.singing || 0) - g.s.singing, () => true, "self"],
    acting: ["演技提升 8 點", 8, (g) => (state.stats.acting || 0) - g.s.acting, () => true, "self"],
    charm: ["魅力提升 8 點", 8, (g) => (state.stats.charm || 0) - g.s.charm, () => true, "self"],
    date: ["跟朋友出去一次", 1, (g) => dd(g, "date"), () => met() >= 2, "life"],
    gift: ["送出一份禮物", 1, (g) => (state.giftHistory || []).length - g.s.gift, () => met() >= 2, "life"],
    post: ["在社群發 2 則貼文", 2, (g) => (Social.s().mine || 0) - g.s.post, () => true, "life"]
  };
  const MARKS = THEATER.map((_, i) => (i + 1) * 5);
  const REWARD = {
    pudding: { icon: "🍮", t: "老闆特製布丁", cost: 2, d: "壓力少一點，心情好很多", line: "這次，是我親手做的。……賣相不好，但有照著食譜。", run: () => applyEffects({ stress: -15 }, {}) },
    leave: { icon: "🛌", t: "老闆批准的假單", cost: 4, d: "壓力大幅降低，疲勞也會消除", line: "假單我簽好了。今天，公司沒有任何事情比妳睡飽更重要。", run: () => { applyEffects({ stress: -35 }, {}); state.hidden = state.hidden || {}; state.hidden.fatigue = 0; } },
    pick: { icon: "📋", t: "指定通告", cost: 3, d: "挑一則想接的通告，這個月就會出現" }
  };
  const fresh = (stars, total, prev) => ({ m: mOf(state.week), w0: state.week, c: { train: 0, rest: 0 }, s: { singing: state.stats.singing || 0, acting: state.stats.acting || 0, charm: state.stats.charm || 0, gift: (state.giftHistory || []).length, post: (state.social && state.social.mine) || 0 }, done: [], list: draw3(prev), stars, total });
  function draw3(prev = []) {
    if (state.week <= 4) return ["ad", "train", "post"];
    const ks = Object.keys(POOL).filter((k) => POOL[k][3]()).sort(() => Math.random() - 0.5).sort((a, b) => prev.includes(a) - prev.includes(b)), out = [];
    for (const k of ks) if (out.length < 3 && !out.some((x) => POOL[x][4] === POOL[k][4])) out.push(k); return out;
  }
  const G = () => { if (!state.goals || !state.goals.list) state.goals = { ...fresh(0, 0), seen: [], told: 0, news: 1 }; return state.goals; };
  const prog = (k, end) => { const g = G(); return g.done.includes(k) ? POOL[k][1] : Math.max(0, Math.min(POOL[k][1], Math.floor(POOL[k][2](g, end)))); };
  function settle(end) { const g = G(), got = g.list.filter((k) => !g.done.includes(k) && prog(k, end) >= POOL[k][1]); got.forEach((k) => { g.done.push(k); g.stars += 1; g.total += 1; }); return got; }
  const metC = (k) => (state.metCharacters || []).includes(k) || k === "guTingYu" || (window.Celebs && Celebs.C().met.includes(k));
  const openT = (i) => G().total >= MARKS[i] && THEATER[i].cast.every(metC), unmet = (i) => THEATER[i].cast.filter((k) => !metC(k));
  const _ex = window.executeDay;
  window.executeDay = function (idx) { const t = String(state.weekPlan[idx]), g = G(), r = _ex.apply(this, arguments); if (SCHEDULES_DATA.training.some((x) => x.id === t)) g.c.train += 1; else if (SCHEDULES_DATA.rest.some((x) => x.id === t)) g.c.rest += 1; return r; };
  const _mj = window.monthlyJobsAt;
  window.monthlyJobsAt = function (loc) { const L = _mj.apply(this, arguments), p = state.goals && state.goals.pin; if (p && p.m === mOf(state.week)) { const j = getProject(p.id); if (j && j.location === loc && !L.includes(j) && !(state.completedProjects || []).some((c) => c.id === j.id)) L.unshift(j); } return L; };
  const pickable = () => { const done = new Set((state.completedProjects || []).map((c) => c.id)); return PROJECTS_DATA.filter((p) => p.combined && !p.retired && !p.repeatable && !done.has(p.id) && !getActive(p.id) && !(p.fromWeek > state.week) && Object.entries(p.req || {}).every(([k, v]) => typeof v !== "number" || k === "maxStress" || (state.stats[k] || 0) >= v) && !monthlyJobsAt(p.location).includes(p)); };
  // 每週結算
  const _aw = window.afterWeekSequence;
  window.afterWeekSequence = function (cgs, encs, dates, done) {
    G();
    return _aw.call(this, cgs, encs, dates, () => {
      if (state.ended) { done(); return; }
      const g = G(), before = THEATER.map((_, i) => openT(i)), turn = mOf(state.week) !== g.m, got = settle(turn), L = [];
      if (got.length) {
        L.push({ speaker: "⭐ 本月小目標", text: `完成「${got.map((k) => POOL[k][0]).join("」「")}」！得到 ${got.length} 顆星星。` });
        if (!g.told) { g.told = 1; L.push({ speaker: "顧廷宇", text: "這是公司新的制度。每個月三個小目標，做到了就有一顆星星，做不到也沒有關係。" }, { speaker: "顧廷宇", text: "星星可以來找我換東西。……還有，聽說集滿五顆，可以看到公司裡的一些小故事。我沒有同意，但是林茉莉已經印好了。" }); }
        else if (g.done.length === 3) L.push({ speaker: "顧廷宇", text: Social.fresh("goal3", ["三個都完成了。這個月，妳做得比我預期的還好。", "全部達成。需要我把這張表裱框嗎？……開玩笑的。", "很好。下個月的目標，我會記得手下留情。"]) });
      }
      const nu = THEATER.filter((_, i) => openT(i) && !g.seen.includes(THEATER[i].id) && !(g.ann || []).includes(THEATER[i].id));
      nu.forEach((x) => { (g.ann = g.ann || []).push(x.id); }); if (nu.length) L.push({ speaker: "🎭 小劇場", text: `新的小劇場開放了：${nu.map((x) => `〈${x.t}〉`).join("、")}！可以從上方的 ⭐ 進去觀看。` });
      if (turn) { const n = fresh(g.stars, g.total, g.list); Object.assign(g, n, { news: 1 }); }
      badge(); if (!L.length) { done(); return; }
      if (window.playSfx) window.playSfx("news"); showDialogue(L, null, done, { hideFx: true });
    });
  };
  /* 畫面 */
  let tab = "goal", ptype = null; const TABS = [["goal", "本月目標"], ["shop", "換獎勵"], ["play", "小劇場"]], TYPES = [["movie", "電影"], ["drama", "戲劇"], ["host", "主持"], ["ad", "廣告"], ["music", "音樂"]];
  const kind = (p) => (p.roleTag === "host" ? "host" : p.jobType);
  function draw() {
    settle(false); const g = G(); let h = "";
    if (tab === "goal") h = g.list.map((k) => { const P = POOL[k], n = prog(k), ok = g.done.includes(k); return `<div class="gl-card ${ok ? "ok" : ""}"><i>${ok ? "⭐" : "☆"}</i><div><b>${P[0]}</b>${k === "calm" ? `<small>${ok ? "完成" : "月底結算時看結果"}</small>` : `<span class="gl-bar"><em style="width:${Math.round(n / P[1] * 100)}%"></em></span><small>${ok ? "完成" : `${n} / ${P[1]}`}</small>`}</div></div>`; }).join("") + `<p class="gl-tip">每月更新，沒完成也不會扣分。</p>`;
    else if (tab === "shop") {
      const pinned = g.pin && g.pin.m === mOf(state.week) ? getProject(g.pin.id) : null;
      if (ptype) { const L = pickable().filter((p) => kind(p) === ptype); h = `<div class="gl-types">${TYPES.map(([k, l]) => `<button class="${k === ptype ? "on" : ""}" onclick="Goals.type('${k}')">${l}</button>`).join("")}</div>${L.length ? L.map((p) => `<button class="gl-row" onclick="Goals.pin('${p.id}')"><span><b>${esc(p.name)}</b><small>${esc(p.desc)}</small></span><em>${p.starred ? "★" : ""}</em></button>`).join("") : `<p class="gl-tip">這一類目前沒有其他能接的通告。</p>`}<button class="gl-back" onclick="Goals.type('')">← 先不選</button>`; }
      else h = Object.entries(REWARD).map(([k, r]) => { const off = g.stars < r.cost || state.ended || (k === "pick" && pinned); return `<div class="gl-card"><i>${r.icon}</i><div><b>${r.t}</b><small>${k === "pick" && pinned ? `本月已指定：${esc(pinned.name)}` : r.d}</small></div><button ${off ? "disabled" : ""} onclick="Goals.buy('${k}')">⭐ ${r.cost}</button></div>`; }).join("") + `<p class="gl-tip">換獎勵不會影響小劇場的進度。</p>`;
    } else h = THEATER.map((x, i) => { const need = MARKS[i] - g.total, un = unmet(i), ok = openT(i); return `<div class="gl-card ${ok ? "" : "off"}"><i>${ok ? x.icon : "🔒"}</i><div><b>${x.t}</b><small>${ok ? x.sub : need > 0 ? `再 ${need} 顆星星開放` : "還有登場的人沒認識"}</small></div>${ok ? `<button onclick="Goals.play(${i})">${g.seen.includes(x.id) ? "重看" : "觀看"}</button>` : ""}</div>`; }).join("");
    byId("gl-body").innerHTML = `<button class="x" onclick="Goals.close()" aria-label="關閉">✕</button><h2>⭐ ${g.stars}<small>累積 ${g.total} 顆</small></h2><nav>${TABS.map(([k, l]) => `<button class="${k === tab ? "on" : ""}" onclick="Goals.tab('${k}')">${l}</button>`).join("")}</nav>${h}`;
  }
  const badge = () => { const i = document.querySelector("#goal-btn i"); if (!i) return; const g = state.goals; i.hidden = !(g && (g.news || THEATER.some((x, k) => (g.ann || []).includes(x.id) && !g.seen.includes(x.id)))); };
  const SP = { H: "{heroName}", S: "旁白", G: "顧廷宇", Y: "沈曜", M: "林茉莉", B: "阿寶", R: "韓瑞俊", A: "亞特", Z: "葉知夏" };
  window.Goals = { G, POOL, REWARD, THEATER, settle, openT, pickable, prog,
    open() { if (runnerState.running || activeDialogueQueue) return; tab = "goal"; ptype = null; draw(); G().news = 0; byId("gl-modal").hidden = false; badge(); },
    close() { byId("gl-modal").hidden = true; badge(); if (!runnerState.running && !activeDialogueQueue) saveGame(false); }, tab(t) { tab = t; ptype = null; draw(); byId("gl-body").scrollTop = 0; }, type(t) { ptype = t || null; draw(); },
    buy(k) { const g = G(), r = REWARD[k]; if (!r || g.stars < r.cost || state.ended || activeDialogueQueue) return; if (k === "pick") { if (g.pin && g.pin.m === mOf(state.week)) return; ptype = "movie"; draw(); return; } g.stars -= r.cost; r.run(); if (typeof enforceStatCaps === "function") enforceStatCaps(state); renderTopBar(); saveGame(false); Goals.close(); showDialogue([{ speaker: "顧廷宇", text: r.line }], null, () => saveGame(false), { hideFx: true }); },
    pin(id) { const g = G(), p = pickable().find((x) => x.id === id); if (!p || g.stars < REWARD.pick.cost || (g.pin && g.pin.m === mOf(state.week))) return; g.stars -= REWARD.pick.cost; g.pin = { id, m: mOf(state.week) }; ptype = null; saveGame(false); Goals.close(); const where = (MAP_LOCATIONS.find((l) => l.key === p.location) || {}).label || "大地圖"; showDialogue([{ speaker: "顧廷宇", text: `${p.name}，我已經談好了。這個月去「${where}」就能簽約。` }], null, null, { hideFx: true }); },
    play(i) { const x = THEATER[i], g = G(); if (!x || !openT(i) || activeDialogueQueue || runnerState.running) return; byId("gl-modal").hidden = true; if (locState.open) return; enterScene(x.bg, x.cast[0], "scene", null); byId("loc-title").innerHTML = `<span>🎭 ${x.t}</span><small>小劇場</small>`;
      showDialogue([{ speaker: "🎭 小劇場", text: `〈${x.t}〉` }, ...x.l.map(([s, t]) => ({ speaker: SP[s], text: t })), { speaker: "🎭 小劇場", text: "— 完 —" }], null, () => { if (!g.seen.includes(x.id)) g.seen.push(x.id); locLeave(); renderTopBar(); saveGame(false); tab = "play"; draw(); byId("gl-modal").hidden = false; badge(); }, { hideFx: true }); } };
  const modal = document.createElement("div"); modal.id = "gl-modal"; modal.className = "modal-backdrop"; modal.hidden = true; modal.innerHTML = `<div id="gl-body" role="dialog" aria-label="小目標"></div>`; modal.addEventListener("click", (e) => { if (e.target === modal) Goals.close(); }); document.body.appendChild(modal);
  { const b = document.createElement("button"), c = byId("cal-btn"); b.className = "hud-icon"; b.id = "goal-btn"; b.title = "小目標與小劇場"; b.innerHTML = "⭐<i hidden></i>"; b.onclick = () => Goals.open(); c.parentNode.appendChild(b); }
  const _top = window.renderTopBar; window.renderTopBar = function () { const r = _top.apply(this, arguments); try { badge(); } catch (e) {} return r; };
  const st = document.createElement("style"); st.textContent = `
#goal-btn{position:relative}#goal-btn i{position:absolute;top:0;right:0;width:10px;height:10px;border-radius:50%;background:#eb4d47;border:2px solid #fff}
#gl-modal{z-index:45;padding:14px}#gl-body{position:relative;background:#fffaf3;border:3px solid #f3d9a0;border-radius:28px;width:100%;max-width:400px;max-height:86dvh;overflow-y:auto;padding:18px 14px 18px;color:#6b4a3a;box-shadow:0 12px 30px rgba(90,50,40,.35)}
#gl-body button{background:none;border:0;box-shadow:none;color:inherit;margin:0;transform:none;min-height:0;font-family:inherit}#gl-body .x{position:absolute;top:14px;right:14px;width:34px;height:34px;padding:0;border-radius:50%;background:#fdeedd;font-size:14px}
#gl-body h2{margin:0 0 12px;font-size:24px;line-height:34px}#gl-body h2 small{font-size:13px;font-weight:600;color:#94705d;margin-left:10px}#gl-body nav{display:flex;gap:6px;margin-bottom:12px}#gl-body nav button{flex:1;padding:10px 0;border-radius:14px;background:#fdeedd;font-size:14px;font-weight:700}#gl-body nav button.on,#gl-body .gl-types button.on{background:#e3a82f;color:#3d2508}
.gl-card{display:flex;align-items:center;gap:12px;background:#fff;border-radius:18px;padding:13px 14px;margin-bottom:8px}.gl-card>i{font-style:normal;font-size:24px;flex:none}.gl-card>div{flex:1;min-width:0}.gl-card b{display:block;font-size:15px}.gl-card small{font-size:12.5px;color:#94705d}.gl-card.ok{background:#fff4d6}.gl-card.off b{color:#94705d}#gl-body .gl-card>button{flex:none;padding:9px 13px;border-radius:13px;background:#e3a82f;color:#3d2508;font-size:14px;font-weight:800}#gl-body button:disabled{opacity:.4}
.gl-bar{display:block;height:8px;border-radius:5px;background:#f6e6da;margin:6px 0 3px;overflow:hidden}.gl-bar em{display:block;height:100%;background:#e3a82f;border-radius:5px}.gl-tip{text-align:center;font-size:13px;color:#94705d;margin:10px 0 0}
.gl-types{display:flex;gap:5px;margin-bottom:10px}#gl-body .gl-types button{flex:1;padding:8px 0;border-radius:12px;background:#fdeedd;font-size:13.5px;font-weight:700}#gl-body .gl-row{display:flex;width:100%;text-align:left;gap:8px;background:#fff;border-radius:16px;padding:11px 13px;margin-bottom:7px}.gl-row span{flex:1;min-width:0}.gl-row b{display:block;font-size:14.5px}.gl-row small{font-size:12.5px;color:#94705d;font-weight:500}.gl-row em{font-style:normal;color:#c98a12}#gl-body .gl-back{display:block;margin:8px auto 0;padding:8px 14px;font-size:14px}`;
  document.head.appendChild(st); try { badge(); } catch (e) {}
}

/* ---------- 回憶錄：戀愛、生日、節日 ----------
 * 直接讀 bdayLog／festLog（舊存檔也有），所以不用另外記錄；補了新圖會自動換成封面
 * 只重播台詞和圖：不加減數值、不寫紀錄、不影響約會圖的出現頻率。節日同一位角色只列第一次的完整版 */
{ const B = window.Birthdays, F = window.Festivals, CB = window.CalendarV1.BIRTHDAYS, nm = (k) => CHARACTERS_META[k === "boss" ? "guTingYu" : k].name;
  const cover = (key, k) => { const d = DAY_CG[key]; return d ? [`assets/${[].concat(d.src)[0]}.jpg`, "pic"] : [ASSETS.characters[k === "boss" ? "guTingYu" : k], "who"]; };
  const SELF = { first: "第一次一起過", close: "又一起過了一年", love: "交往以後", again: "每年的約定", again2: "每年的約定" }, HERO = { friend: "一起慶生", flirt: "曖昧的時候", first: "公司的小蛋糕", love: "交往以後", again: "每年的約定", again2: "每年的約定" };
  const line = (k, l, fit) => l.map(([s, text, face, sceneBg]) => ({ speaker: s === "H" ? "{heroName}" : s === "S" || (s === "N" && k[0] === "b") ? "系統" : s === "T" || s === "N" ? nm(k.slice(2)) : s, text, ...(face ? { face } : {}), ...(sceneBg ? { sceneBg } : {}), ...(fit ? { fit } : {}) }));   // b:生日（N 旁白、T 角色）、f:節日（N 角色、S 旁白）
  const btn = document.createElement("button"); btn.id = "daymem-quit"; btn.className = "ghost"; btn.textContent = "✕ 結束回憶"; btn.hidden = true; document.body.appendChild(btn);
  function replay(tag, k, key, scenes, back, title, when) {
    const sess = state.sessions && JSON.parse(JSON.stringify(state.sessions)); window.MEMOIR_ON = true; btn.hidden = false; let over = false;
    const end = () => { if (over) return; over = true; if (window.ReadSkip) ReadSkip.stop(); activeDialogueQueue = null; renderDialogueStep(); if (cgState.open) closeCg(); if (locState.open) locLeave(); btn.hidden = true; window.MEMOIR_ON = false; if (sess) state.sessions = sess; else delete state.sessions; back(); };
    btn.onclick = end; const who = k === "boss" ? "guTingYu" : k, id = tag + k;
    const step = (i) => { if (over) return; const e = scenes[i]; if (!e) { end(); return; }
      if (e.page) { e.page(() => step(i + 1)); return; }   // 社群、報紙這類整頁畫面
      enterScene(e.bg, who, "scene", null); byId("loc-title").innerHTML = `<span>📖 ${title}</span><small>${(ASSETS.backgrounds[e.bg] || {}).label || ""}</small>`; byId("loc-chips").innerHTML = `<span>📅 ${when}</span>`; const [pic, picP] = e.raw ? [] : i === scenes.length - 1 ? dayCg(key, e.bg) : [(l) => l, (l) => l], opt = { npc: who, hideFx: true };
      if (e.raw) { const r = e.raw(); showDialogue(r.lines, r.choices && r.choices.length ? r.choices.map((c) => ({ text: c.text, effects: {}, affection: {}, after: c.after || null, onPick: () => c.end || "" })) : null, () => step(i + 1), opt); return; }
      showDialogue(pic(line(id, e.l, e.fit)), e.p ? e.p.map(([text, r], n) => ({ text, effects: {}, affection: {}, after: picP(line(id, r, e.fit), n), onPick: () => "" })) : null, () => step(i + 1), opt); };
    step(0);
  }
  window.memoirReplay = replay;   // 其他劇情的回憶也用同一套重播
  function bdays() {
    const L = Array.isArray(state.bdayLog) ? state.bdayLog : [], out = [], has = new Set(); let y = 0;
    L.forEach((x) => { const m = /_y(\d+)$/.exec(x); if (m) { if (!/^(r|hero|heroask)_/.test(x)) y = +m[1]; return; }
      const h = /^hero_(\w+?)_(\w+)$/.exec(x), g = h || /^(\w+?)_(\w+)$/.exec(x); if (!g || has.has(x)) return; const [, k, v] = g, D = h ? (k === "boss" ? B.BD_BOSS : (B.BD2[k] || {}).hero) : B.BDAY[k], e = D && D[v]; if (!e || !e.l || !(k === "boss" || CB[k])) return;
      const key = `${h ? "hero" : "self"}_${k}_${v}`; if (/^again/.test(v) && !DAY_CG[key]) return;   // 每年的短劇情沒有圖就不列
      has.add(x); const [src, kind] = cover(key, k), md = h ? [state.birthMonth, state.birthDay] : CB[k];
      const yr = `${y ? `第 ${y} 年 ` : ""}${md.join("/")}`; out.push({ id: key, src, kind, title: h ? `我的生日・${nm(k)}` : `${nm(k)}的生日`, sub: `${(h ? HERO : SELF)[v] || ""}${y ? `・第 ${y} 年` : ""} ${md.join("/")}`, play: (back) => replay("b:", k, key, h && D.pre && v === "love" ? [D.pre, e] : [e], back, h ? `我的生日・${nm(k)}` : `${nm(k)}的生日`, yr) }); });
    return out;
  }
  function fests() {
    const has = new Set(), out = []; (Array.isArray(state.festLog) ? state.festLog : []).forEach((x) => { const m = /^(\w+)_(val|xmas|nye)(_g)?_y(\d+)$/.exec(x); if (!m || m[1] === "ask") return; const [, k, t, g = "", y] = m, e = ((g ? F.FEST_FLIRT : F.FESTIVALS)[k] || {})[t], key = `${t}_${k}${g}`; if (!e || has.has(key)) return; has.add(key);
      const [src, kind] = cover(key, k); out.push({ id: key, src, kind, title: `${F.DAY[t].icon} ${F.DAY[t].name}・${nm(k)}`, sub: `${e.t}・第 ${y} 年 ${F.DAY[t].md}`, play: (back) => replay("f:", k, key, [e], back, `${F.DAY[t].name}・${nm(k)}`, `第 ${y} 年 ${F.DAY[t].md}`) }); });
    return out;
  }
  /* 戀愛：心動、告白、交往後的事件，以及曖昧以後有圖的約會；讀的都是原本就有的紀錄 */
  function loves() {
    const out = [], seen = state.seenEvents || [], trig = state.triggeredRomanceEvents || [], rw = state.romanceEventWeek || {}, S = window.SY_DEBUG, R = window.romanceKit, c = Celebs.C(), slog = state.syStageLog || {};
    const add = (k, id, src, title, sub, bg, raw) => out.push({ id: `love_${id}`, group: `💕 ${nm(k)}`, src: src || ASSETS.characters[k], kind: src ? "pic" : "who", title, sub, play: (back) => replay("l:", k, "", [{ bg, raw }], back, `${nm(k)}・${title}`, sub) });
    const spot = (bg) => { const l = (ASSETS.backgrounds[bg] || {}).label; return l ? "・" + l : ""; };
    const wk = (w, t) => (w ? `第 ${w} 週` : t), when = (id) => (id[0] === "p" || id === "s2" ? "交往後" : "曖昧的時候");
    const rom = (k, gs = ["tension", "confession"]) => gs.forEach((g) => ROMANCE_THRESHOLD_EVENTS.filter((e) => e.character === k && e.stage === g && (trig.includes(e.id) || seen.includes(e.id))).forEach((e) => add(k, e.id, (ROMANCE_EVENT_CG[e.id] || {}).src, g === "tension" ? "心動" : "告白", wk(rw[e.id], "重要的那一天"), R.bg[e.id] || "street", () => ({ lines: romanceCgLines(e.id, R.text(e.dialogue)), choices: e.choices.map((x) => ({ text: R.one(x.label), after: x.after ? romanceCgAfter(e.id, R.text(x.after)) : null, end: R.one(x.resultText || "") })) }))));
    const syEv = (L, t) => L.filter((e) => seen.includes(e.id)).forEach((e) => add("shenYao", e.id, (e.cgAt || ((e.choices || []).find((x) => x.cgAt) || {}).cgAt || {}).src, e.title, t, e.bg, () => ({ lines: S.cgFrom(e.cgAt, S.syMap(e.lines), (e.cgAt || {}).bg || e.bg), choices: (e.choices || []).map((x) => ({ text: S.heroText(x.text), after: S.cgFrom(x.cgAt, S.syMap(x.after), e.bg) })) })));
    const PL = { shopping_street: ["商店街", "street"], amusement_park: ["遊樂園"], zoo: ["動物園", "v_zoo"], botanic: ["植物園", "v_botanic"], gallery: ["美術館", "v_gallery"], street: ["商店街"], park: ["公園"], spa: ["SPA 館"], cinema: ["電影院"], movie: ["電影院", "cinema"], fun: ["遊樂園", "amusement_park"], dinner: ["夜晚餐廳", "v_dinner"], cafe: ["甜點咖啡廳", "v_cafe"], trattoria: ["巷弄小餐館", "v_trattoria"], aquarium: ["水族館", "v_aquarium"], bowling: ["保齡球館", "v_bowling"], board: ["桌遊店", "v_board"], arcade: ["遊戲中心", "v_arcade"], nightmkt: ["夜市", "v_nightmkt"], stars: ["天文館", "v_stars"] };
    const dates = (k, L) => { const cnt = {}; L.sort((a, b) => (when(a.id) === "交往後") - (when(b.id) === "交往後")).forEach((x) => { const [name, bg] = PL[x.v] || ["兩個人的"], n = (cnt[x.v] = (cnt[x.v] || 0) + 1); add(k, `${k}_${x.v}_${x.id}`, x.src, `${name}約會${n > 1 ? ` ${n}` : ""}`, when(x.id), bg || x.v, x.raw); }); };
    const lead = (k, D) => dates(k, Object.keys(slog).map((key) => { const m = /^(gt_)?(\w+)_([gp]\d)$/.exec(key), s = m && Boolean(m[1]) === (k === "guTingYu") && D[m[2]] && D[m[2]].s[m[3]]; if (!s || !s.cg) return null;
      return { v: m[2], id: m[3], src: "assets/" + s.cg[0], raw: () => { const e = syStageEvent({ character: k, choices: s.c.map(() => ({ onPick: () => "" })) }, m[2], m[3]); return { lines: e.lines, choices: e.choices }; } }; }).filter(Boolean));
    syEv(S.SY_FLIRT_EVENTS, "曖昧的時候"); rom("shenYao"); syEv(S.SY_LOVE_EVENTS, "交往後"); lead("shenYao", SY_STAGE_DATES);
    rom("guTingYu", ["tension"]); GU_FLIRT_EVENTS.filter((e) => seen.includes(e.id)).forEach((e) => add("guTingYu", e.id, e.cgAt.src, e.title, "曖昧的時候" + spot(e.bg), e.bg, () => ({ lines: S.cgFrom(e.cgAt, guFlirtLines(e.l), e.bg), choices: e.p.map((x) => ({ text: x.text, after: guFlirtLines(x.l) })) }))); rom("guTingYu", ["confession"]); GU_LOVE_EVENTS.filter((e) => seen.includes(e.id)).forEach((e) => add("guTingYu", e.id, (e.cgAt || {}).src, e.title, "交往後", e.bg, () => ({ lines: S.cgFrom(e.cgAt, R.text(e.l.map(([speaker, text]) => ({ speaker, text }))), e.bg) }))); lead("guTingYu", GT_STAGE_DATES);
    for (const k of Object.keys(Celebs.ROUTES)) {
      Celebs.ROUTES[k].forEach((e, i) => { const w = (c.route[k] || {})[i + 1]; if (!w) return; add(k, `${k}_r${i + 1}`, (e.cg || {}).src, { 0: "第一次見面", 4: "心動・一", 5: "心動・二", 6: "告白", 7: "第一次約會" }[i] || "慢慢靠近的日子", wk(w, "") + spot(e.bg), e.bg, () => ({ lines: [...Celebs.routeLines(k, e), ...(e.p ? [] : Celebs.L(k, e.end || []))], choices: (e.p || []).map(([text, , r]) => ({ text, after: Celebs.L(k, [...r, ...(e.end || [])]) })) }));
        if (i === 4) Celebs.EXTRA[k].forEach((x) => { const xw = Celebs.extraOf(k)[x.id]; if (xw) add(k, `${k}_x_${x.id}`, (x.cg || {}).src, x.t, "曖昧的時候" + spot(x.bg), x.bg, () => ({ lines: Celebs.routeLines(k, x), choices: x.p.map(([text, , r]) => ({ text, after: Celebs.L(k, r) })) })); }); });
      Celebs.ROUTE_DAILY[k].forEach((e, i) => { if (c.seen.includes(`${k}_d${i}`)) add(k, `${k}_d${i}`, null, "交往後的日常", "交往後" + spot(e.bg), e.bg, () => ({ lines: Celebs.L(k, e.l) })); });
      Celebs.ROUTE_DAYS[k].forEach(([d, e]) => { if (c.seen.includes(`${k}_day${d}`)) add(k, `${k}_day${d}`, null, "交往紀念日", `交往第 ${d} 週`, e.bg, () => ({ lines: Celebs.L(k, e.l) })); });
      dates(k, Object.entries(c.dateLog || {}).flatMap(([key, g]) => { if (!key.startsWith(k + "_") || key === k + "_bit") return []; const v = key.slice(k.length + 1), fr = (Celebs.FRIEND_OK[k] || {})[v] || []; return Object.keys(g.n || {}).filter((id) => /^(g|p|s[12])/.test(id) || !(/^[fs]/.test(id) || fr.includes(id))).map((id) => ({ v, id, src: Celebs.dateCgSrc(k, v, id), raw: () => Celebs.celebDateScript(k, v, id, true) })).filter((x) => x.src); }));
    }
    return out;
  }
  StarMemoir.pages.push({ id: "love", name: "💕 戀愛", list: loves, empty: "還沒有回憶。心動、告白，還有兩個人的約會，會收在這裡。" }, { id: "bday", name: "🎂 生日", list: bdays, empty: "還沒有回憶。和大家一起過的生日，會收在這裡。" }, { id: "fest", name: "🎉 節日", list: fests, empty: "還沒有回憶。一起過的情人節、聖誕節和跨年，會收在這裡。" });
  StarMemoir.pages.push({ id: "fame", name: "💡 成長", empty: "還沒有回憶。舞台之外，慢慢被大家認識的日子，會收在這裡。", list: () => { const seen = state.seenEvents || []; return FAME_STORY.filter((e) => seen.includes(e.id) || (e.before && seen.includes(e.before))).map((e) => { const b = ASSETS.backgrounds[e.bg] || {}, sub = `第 ${e.id[1]} 年・${b.label || ""}`; return { id: `fame_${e.id}`, src: b.src || "", kind: "pic", title: e.title, sub, play: (back) => replay("g:", null, "", [{ bg: e.bg, raw: () => fameScript(e) }], back, e.title, `第 ${e.id[1]} 年`) }; }).concat(Celebs.GROUP_EVENTS.filter((e) => e.cg && Celebs.C().seen.includes(e.id)).map((e) => ({ id: `fame_${e.id}`, src: e.cg[0], kind: "pic", title: e.title, sub: "四個人的火鍋", play: (back) => replay("g:", e.need[0], "", [{ bg: e.bg, raw: () => ({ lines: Celebs.L(e.need[0], e.lines), choices: e.pick.map(([t, , r]) => ({ text: t, after: Celebs.groupAfter(e, r) })) }) }], back, e.title, "頒獎典禮之後") }))); } });
  const st = document.createElement("style"); st.textContent = `#daymem-quit{position:fixed;top:calc(10px + env(safe-area-inset-top));right:10px;z-index:9999;background:rgba(255,250,240,.95);font-size:12px;padding:4px 10px}#daymem-quit[hidden],body:has(#cg-stage.full) #daymem-quit{display:none}body:has(#cg-stage:not([hidden])) #daymem-quit{right:auto;left:10px}`; document.head.appendChild(st);
}
/* ---------- 等圖出現再繼續：CG、殺青照、得獎照還沒載好時，按鈕先鎖住；圖出現就能按，最多等 10 秒，斷網也不會卡死 ---------- */
{
  const FIRST = 150, MAX_WAIT = 10000, WAIT_TEXT = "圖片載入中…"; let timer = null;
  const loading = (img) => Boolean(img && img.getAttribute("src") !== "" && img.style.display !== "none" && !img.hidden && !(img.complete && img.naturalWidth));
  const cgWaiting = () => cgState.open && activeDialogueQueue && !(window.ReadSkip && ReadSkip.isOn()) && (window.starCgLoading() || (!cgState.starCur && loading(byId("cg-img")) && Boolean(byId("cg-img").getAttribute("src"))));
  const wrapWaiting = () => !byId("wrap-cg").hidden && loading(byId("wrap-img").querySelector("img"));
  const buttons = () => [...document.querySelectorAll("#cg-dlg-choices button,#cg-dlg-footer button:not(.ff-btn),#wrap-btn")];
  const lock = (b) => { if (b.dataset.wait) return; b.dataset.wait = "1"; b.disabled = true; b.dataset.label = b.textContent; if (!b.closest("#cg-dlg-choices")) b.textContent = WAIT_TEXT; };
  const unlock = () => buttons().forEach((b) => { if (!b.dataset.wait) return; b.disabled = false; if (b.textContent === WAIT_TEXT) b.textContent = b.dataset.label; delete b.dataset.wait; delete b.dataset.label; });
  function watch(waiting) {   // 0.15 秒內就載好的（平常幾乎都是）完全不會看到鎖住
    clearTimeout(timer); unlock(); if (!waiting()) return;
    const t0 = Date.now(), tick = () => { if (!waiting() || Date.now() - t0 > MAX_WAIT) { unlock(); return; } buttons().filter((b) => (b.id === "wrap-btn") === (waiting === wrapWaiting)).forEach(lock); timer = setTimeout(tick, 80); };
    timer = setTimeout(tick, FIRST);
  }
  const _step = window.renderDialogueStep, _wrap = window.wrapNext;
  window.renderDialogueStep = function () { const r = _step.apply(this, arguments); if (cgState.open) watch(cgWaiting); return r; };
  window.wrapNext = function () { clearTimeout(timer); unlock(); const r = _wrap.apply(this, arguments); if (!byId("wrap-cg").hidden) watch(wrapWaiting); return r; };
}
})();
