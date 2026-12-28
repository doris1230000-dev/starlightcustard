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
 * 補圖時照格式加一行即可。這些圖不受約會圖的頻率限制，每次演都有 */
const DAY_CG = {
  hero_shenYao_friend: { src: "cg_day_sy_herobday", at: "控制台上擺著", p: ["他把沾著", false] },
  hero_shenYao_love: { src: "cg_day_sy_herobday_love", at: "你把手輕輕", p: ["他把臉", true] },
  self_shenYao_first: { src: "cg_day_sy_bday", at: "他嘴上這麼說", p: [true, "他按下錄音鍵"] },
  val_shenYao: { src: "cg_day_sy_val", at: "妳打開盒子", p: [true, "沈曜接過禮物"] },
  hero_guTingYu_friend: { src: "cg_day_gt_herobday", at: "顧廷宇的辦公桌上", p: [true, true] },
  hero_boss_first: { src: "cg_day_gt_herobday", at: "下一個會議在", p: [true, false] },
  hero_guTingYu_love: { src: "cg_day_gt_herobday_love", at: "他把車停在", p: [false, true] },
  self_guTingYu_first: { src: "cg_day_gt_bday", at: "你從身後端出", p: [true, true] },
  val_guTingYu: { src: "cg_day_gt_val", at: "妳打開信封", p: [true, "他把空信封"] },
  xmas_guTingYu: { src: "cg_day_gt_xmas", at: "服務人員送上", p: [true, true] },
  nye_guTingYu: { src: "cg_day_gt_nye", at: "午夜鐘聲響起", p: [true, "他伸手牽住"] },
};
function dayCg(key, bg) {   // 回傳 [正文加圖, 回應加圖]
  const d = DAY_CG[key]; if (!d) return [(l) => l, (l) => l];
  const src = `assets/${d.src}.jpg`, on = (l) => ({ ...l, endCg: src, endCgBg: bg }); new Image().src = src;
  return [(ls) => { const i = ls.findIndex((l) => l.text.startsWith(d.at)); return i < 0 ? ls : ls.map((l, n) => (n >= i ? on(l) : l)); },
    (ls, c) => { const k = d.p[c], e = k === true ? ls.length : k ? ls.findIndex((l) => l.text.startsWith(k)) : 0; return ls.map((l, n) => (n < e ? on(l) : l)); }];
}
window.DAY_CG = DAY_CG;
/* ---------- 生日邀約與女主角慶生：文字資料 ----------
 * ask：角色自己的生日約女主角（first／close／again）｜yes／no：答應、婉拒後的回覆
 * wish：女主角生日的祝福，依好感度三段｜inv：約女主角慶生（friend／love／again）
 * hero：慶生劇情 friend 朋友、love 交往中、again／again2 之後每年｜self2：角色自己生日的第三段
 * {day} 會換成「週五」等；H 女主角、N 旁白、T 角色 */
const BD2 = {
  shenYao: {
    ask: { first: "{day}收工後來錄音室一趟。……幫我聽個混音。", close: "{day}有空嗎？有一段東西，想讓妳聽。", again: "{day}來錄音室。老樣子。" }, yes: "嗯。別遲到。", no: "……知道了。忙完早點睡。",
    wish: ["生日快樂。嗓子保養好。", "生日快樂。今天不准練唱，嗓子也要放假。", "生日快樂。……本來想當面說的。今天過得好一點。"],
    inv: { friend: "{day}來錄音室。妳生日，總不能還在練唱。", love: "{day}空出來。……別問為什麼，妳自己知道。", again: "{day}，錄音室。妳生日，我記得。" },
    hero: {
      friend: { bg: "training", l: [["N", "控制台上擺著一個小蛋糕，旁邊是一個包好的盒子。拆開來，是全新的麥克風防噴罩。"], ["T", "妳那個舊的，聲音悶得我受不了。"], ["N", "包裝紙的邊角摺得很整齊，看得出來重包過好幾次。"]],
        p: [["你包的？摺得好漂亮。", [["T", "店員包的。"], ["N", "他把沾著膠帶的手指收到了身後。"], ["T", "……生日快樂。"]]], ["當場換上，唱一句給他聽", [["N", "他閉著眼聽完。"], ["T", "嗯。這才是妳的聲音。生日快樂。"]]]] },
      pre: { bg: "v_dinner", l: [["H", "你今天怎麼訂了這麼好的餐廳？"], ["T", "生日一年一次。"], ["H", "你平常不是不喜歡太多儀式感？"], ["T", "是不喜歡麻煩。"], ["H", "那今天呢？"], ["T", "今天不一樣。"], ["N", "吃完飯後，他拿出一個小禮物。"], ["T", "生日快樂。"], ["H", "你準備了多久？"], ["T", "沒有很久。"], ["H", "真的？"], ["T", "好吧，比妳想的久一點。"], ["N", "他看著妳笑了笑。"], ["T", "希望妳今年也過得開心。"], ["N", "走出餐廳，他沒有往回家的方向走，而是牽著妳回到錄音室。"], ["T", "還有一樣。不在盒子裡。"]] },   // 交往後第一次一起過生日：先吃飯，再接錄音室那一段
      love: { bg: "training", l: [["N", "沈曜按下播放鍵。前奏很輕，像有人在清晨慢慢走近。"], ["T", "這首沒有要發行。"], ["H", "那是寫給誰的？"], ["T", "明知故問。"], ["N", "譜的最上方，他用鉛筆寫了今天的日期，和你的名字。"], ["N", "你把手輕輕放在他的手背上。他沒有抽開。"], ["H", "我好喜歡。這是我收過最好的禮物。"]],
        p: [["那明年還有嗎？", [["T", "有。以後每一年，我都寫一首。"], ["T", "……生日快樂。"], ["N", "他把臉轉向另一邊，耳朵卻紅了。"]]], ["我來幫它填詞，好不好？", [["T", "就等妳這句。"], ["T", "不急。我們有很多時間。生日快樂。"]]]] },
      again: { bg: "training", l: [["N", "控制台上擺著一個小得可憐的蛋糕，上面插著一支鉛筆。"], ["H", "蠟燭呢？"], ["T", "會觸發灑水器。"], ["H", "所以是鉛筆？"], ["T", "許願的功能一樣。快許。"]] },
      again2: { bg: "training", l: [["N", "沈曜遞給你一個隨身碟，上面貼著你的名字。"], ["T", "妳每一次錄音的第一個音，我剪在一起了。"], ["H", "每一次？"], ["T", "聽聽看，妳走了多遠。生日快樂。"]] } },
    self2: { bg: "training", l: [["N", "控制台的螢幕上開著一個新檔案，檔名是今天的日期。"], ["T", "幫個忙。妳隨便哼一段，我來編。"], ["H", "這算什麼忙？"], ["T", "生日禮物。我自己點的。"], ["N", "那天的成品有點亂，他卻存了三份備份。"]] } },
  guTingYu: {
    ask: { first: "{day}下班前，方便來我辦公室一趟嗎？不是公事。", close: "{day}下午，願意陪我走一段嗎？不談工作。", again: "{day}來辦公室坐坐吧。茶已經替妳備好了。" }, yes: "好。我等妳。", no: "沒關係，工作要緊。別太累。",
    wish: ["生日快樂。祝新的一歲，一切順利。", "生日快樂。今天的會議我替妳往後排了，好好過。", "生日快樂。今天有任何人找妳談工作，就說是我不准。"],
    inv: { friend: "{day}下午，請把時間留給我。不是開會，是妳生日。", love: "{day}的妳，我可以預約嗎？", again: "{day}來辦公室一趟，有樣東西要給妳。放心，不是合約。" },
    hero: {
      friend: { bg: "office", l: [["N", "顧廷宇的辦公桌上沒有文件，只有一個小蛋糕和兩只茶杯。"], ["T", "坐。今天這張桌子不談合約。"], ["H", "那談什麼？"], ["T", "談妳。最近有沒有哪一天特別累，卻沒有告訴任何人？"]],
        p: [["有。不過說出來，好像沒那麼累了。", [["T", "那就好。下次不用等到生日才說。"], ["T", "生日快樂。"]]], ["今天想先吃蛋糕。", [["N", "他笑了一下，把切蛋糕的刀遞給你。"], ["T", "是我失禮了。壽星先請。生日快樂。"]]]] },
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
      friend: { bg: "street", l: [["N", "林茉莉用雙手遮住你的眼睛，一路把你帶到甜點店門口。"], ["T", "好了，睜開！"], ["N", "桌上排著一圈杯子蛋糕，每一個都用糖霜寫了一個字：「祝最好的妳生日快樂」。"], ["T", "本來想寫「全世界最好的妳」，可是糖霜用完了。"]],
        p: [["先吃掉「最」和「好」", [["T", "啊！那現在變成「祝的妳生日快樂」了！"], ["N", "你們笑到旁邊的客人都轉過頭來。"]]], ["這些字，我一個都捨不得吃。", [["T", "不行！要吃掉才會成真！來，啊——"]]]] },
      again: { bg: "street", l: [["T", "生日快樂！今年的禮物是這個！"], ["N", "她攤開手掌，是一對小小的草莓髮夾，一人一個。"], ["H", "妳也有份？"], ["T", "當然！朋友的生日，也是我的節日嘛！"]] },
      again2: { bg: "park", l: [["N", "林茉莉拿出一本手作的小冊子，封面寫著「{heroName}笑的時候」。"], ["T", "我偷偷收集的！每次妳笑，我就畫一張！"], ["H", "有這麼多嗎？"], ["T", "有喔！今天生日，至少要再補三張！"]] } },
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
    ask: { first: "{day}收工後，如果妳剛好在附近。……來坐一下。", close: "{day}收工後，有東西想給妳看。", again: "{day}，電影中心。我等妳。" }, yes: "好。路上小心。", no: "嗯。沒關係。",
    wish: ["生日快樂。願妳今天順心。", "生日快樂。今天不用當誰，當妳自己就好。", "生日快樂。今天的月亮不錯，記得抬頭看看。"],
    inv: { friend: "{day}妳生日。收工後，留半小時給我。", love: "{day}我沒有排戲。整天都是妳的。", again: "{day}，我在電影中心等妳。不急，慢慢來。" },
    hero: {
      friend: { bg: "cinema", l: [["N", "電影中心的大廳沒有別人，牆上的螢幕原本輪播著新片預告。"], ["T", "跟經理借了三分鐘。"], ["N", "畫面一換，出現的是你剛出道時的訪問，緊張得一直眨眼。"], ["H", "這是從哪裡找來的！"], ["T", "妳說「我會努力」的時候，沒有眨眼。我記得。"]],
        p: [["我現在還是會緊張。", [["T", "我也是。這麼多年了，每次開拍前都會。"], ["T", "會緊張，是因為在乎。生日快樂。"]]], ["可以再放一次嗎？", [["T", "可以。"], ["T", "這次，我陪妳一起看。生日快樂。"]]]] },
      love: { bg: "park", l: [["N", "他什麼都沒安排，只帶了一壺熱茶，和一條摺得很整齊的毯子。"], ["T", "想過很多台詞，都不夠好。"], ["H", "影帝也會想不到台詞？"], ["T", "對著妳，我不想用別人寫的。"]],
        p: [["那就不要說，坐過來一點。", [["N", "他坐近了一些，肩膀剛好讓你靠著。"], ["T", "……生日快樂。這句是我自己的。"]]], ["我想聽你說說看。", [["N", "他想了很久。"], ["T", "有妳在的日子，我不用演。生日快樂。"]]]] },
      again: { bg: "cinema", l: [["N", "韓瑞俊遞給你一張電影票，日期是今天，片名那一欄是空白的。"], ["H", "沒有片名？"], ["T", "等妳最喜歡的那部作品上映，再填上去。"], ["T", "第一張票，先留給妳。生日快樂。"]] },
      again2: { bg: "cinema", l: [["N", "他把一本筆記本放到你手裡，第一頁已經寫了一行字。"], ["H", "「今天的她，笑了七次。」……這是什麼？"], ["T", "表演筆記。觀察來的。"], ["T", "後面的，換妳自己寫。生日快樂。"]] } },
    self2: { bg: "cinema", l: [["N", "韓瑞俊把蛋糕上唯一的一支蠟燭轉了方向，朝著你。"], ["T", "今年換妳吹。"], ["H", "可是今天是你生日。"], ["T", "我想要的，已經有了。"]] } },
  jiangYiChen: {
    ask: { first: "{day}我在電視台過生日！妳一定要來！不來我會哭！", close: "{day}直播結束以後……妳可以過來一下嗎？", again: "{day}好話大賽開始報名！第一位參賽者就是妳！" }, yes: "太好了！！我現在就開始倒數！", no: "這樣啊……沒關係！工作加油！",
    wish: ["生日快樂！祝妳今天開開心心！", "生日快樂！！我剛剛對著窗外大喊了一次，妳有聽到嗎！", "生日快樂！！我錄了一首生日歌給妳，高音破掉的地方，是因為太開心！"],
    inv: { friend: "{day}妳生日對不對！我記得！遊樂園，出發！", love: "{day}只准跟我過！……拜託？", again: "{day}來電視台！我有東西要給妳，藏得好辛苦！" },
    hero: {
      friend: { bg: "amusement_park", l: [["N", "亞特拿著兩個壽星頭箍跑過來，一個套在你頭上，一個戴到自己頭上。"], ["H", "你也戴？今天又不是你生日。"], ["T", "這樣大家就不會只盯著妳看，妳才能放心玩啊！"], ["H", "……"], ["T", "怎麼了？不好看嗎？"]],
        p: [["很好看。走，先坐雲霄飛車！", [["T", "等、等等，先從旋轉木馬開始好不好？"], ["N", "最後，你們坐了五次旋轉木馬。"]]], ["謝謝你，想得這麼仔細。", [["N", "他抓了抓頭，頭箍歪到一邊。"], ["T", "嘿嘿。生日快樂！今天妳說了算！"]]]] },
      love: { bg: "amusement_park", l: [["N", "摩天輪前面，亞特難得安靜了下來。"], ["T", "我練習了一整個禮拜，要怎麼說生日快樂才帥。"], ["H", "結果呢？"], ["T", "結果一看到妳，全部忘光了。"]],
        p: [["那就說不帥的版本。", [["T", "……生日快樂。我真的，好喜歡妳。"], ["N", "他說完就把臉埋進外套領子裡，只露出紅紅的耳朵。"]]], ["牽起他的手，走向售票口", [["N", "他看著牽在一起的手，又看看你，笑得比太陽還亮。"], ["T", "生日快樂！等一下到最高的地方，我再說一次！"]]]] },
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
 * 角色生日：first＝普通熟、close＝很親近、love＝正在交往時多一句、again／self2＝之後每年
 * 女主角生日：交往對象或關係最好的人來約，其他認識的人依好感度給不同祝福；沒有熟的人就由老闆顧廷宇慶生 */
{
  const B = window.CalendarV1.BIRTHDAYS, H = "H", N = "N", T = "T";   // H 女主角、N 旁白、T 壽星
  const BDAY = {
    shenYao: {
      gift: "還有……謝謝妳記得我的生日。",
      first: { bg: "training", l: [[N, "錄音室的燈還亮著。沈曜坐在控制台前，手邊是一杯冷掉的咖啡。"], [H, "今天是你生日，你怎麼還在工作？"], [T, "……誰跟妳說的。"], [H, "月曆說的。"], [T, "那本月曆話太多。"], [N, "你把兩塊小蛋糕放到桌上，一塊草莓，一塊巧克力。"], [H, "壽星先選！要不要點蠟燭？"], [T, "別點，會觸發灑水器。"], [N, "他嘴上這麼說，還是放下工作，把草莓的那塊端給了你。"], [H, "今天是你生日耶，怎麼先給我？"], [T, "妳剛才一直在看這塊。"]],
        p: [["我哪有一直看！", [[T, "有。三次。"], [H, "你還數喔！"], [T, "快吃。……謝謝妳的蛋糕。"]]], ["那我唱一首生日快樂歌，免費的。", [[T, "等等。"], [N, "他按下錄音鍵，才朝你抬了抬下巴。"], [T, "唱吧。走音我會留著，明年放給妳聽。"]]]] },
      close: { bg: "training", l: [[N, "沈曜把一副耳機遞過來，自己戴上另一副。"], [T, "聽。"], [N, "是一段沒有歌詞的鋼琴，很短，只有四十秒。"], [H, "這是什麼？"], [T, "每年生日我都會寫一小段。寫給自己的，沒給別人聽過。"], [H, "那今年為什麼給我聽？"], [T, "……今年寫得比較好。"]],
        p: [["因為今年你比較開心吧。", [[T, "少分析我。"], [N, "他把音量調大了一點，沒有否認。"]]], ["可以再聽一次嗎？", [[T, "可以。"], [N, "那四十秒，你們聽了七遍。"]]]], love: "明年那段，我想寫兩個人的。" },
      again: { bg: "training", l: [[N, "你把咖啡放在控制台旁邊，杯子上貼著一張「生日快樂」。"], [T, "……又是月曆說的？"], [H, "這次是我自己記得的。"], [T, "嗯。謝了。"]] } },
    guTingYu: {
      gift: "今年收到的禮物裡，這一份我會自己拆。",
      first: { bg: "office", l: [[N, "快下班了，顧廷宇還坐在辦公桌前。桌上堆著好幾個包裝精緻的禮盒，一個都沒拆。"], [H, "生日快樂。這些你不拆嗎？"], [T, "大多是合作廠商送的。誰送的比送什麼重要，我都記下來了。"], [H, "那你今天有吃蛋糕嗎？"], [T, "……被妳這麼一問，好像沒有。"], [N, "你從身後端出一小塊蛋糕，上面點著一支蠟燭。"], [H, "那現在有了！快許願！"]],
        p: [["有點小，是我自己買的。", [[T, "大小剛好。"], [H, "你不用安慰我啦。"], [T, "不是安慰。這一塊，我會吃完。"]]], ["快點，蠟燭要滴下來了！", [[N, "他閉上眼睛，過了一會兒，才把蠟燭吹熄。"], [H, "你許了什麼願？"], [T, "說出來就不靈了。……不過，跟妳有一點關係。"]]]] },
      close: { bg: "street", l: [[N, "冬天難得放晴。顧廷宇站在街角等你，身邊沒有司機，也沒有助理。"], [T, "下午的行程，我都推掉了。"], [H, "包括慶生的飯局嗎？主角不去可以嗎？"], [T, "他們想見的是公司老闆。今天，我想只當顧廷宇。"], [H, "那顧廷宇今天想做什麼？"], [T, "散步。走到想停下來為止。"]],
        p: [["那先把手機關靜音。", [[N, "他看了看螢幕，真的按下了靜音。"], [T, "上一次這麼做，我已經不記得是什麼時候了。"]]], ["那我們走慢一點。", [[T, "好。今天不趕時間。"]]]], love: "以後每年的今天，我都先留給妳。" },
      again: { bg: "office", l: [[N, "你把一張手寫卡片夾進他的行程表。"], [T, "「生日快樂，今天請準時下班。」……這是命令？"], [H, "是祝福。"], [T, "那我照辦。"]] } },
    linMoLi: {
      gift: "這是生日禮物對不對！我今天要抱著它睡覺！",
      first: { bg: "street", l: [[T, "{heroName}！妳來了！快坐，我點了三種蛋糕！"], [H, "三種？"], [T, "一年才過一次生日，只能選一種太為難人了嘛！"], [N, "她把叉子塞到你手裡，眼睛亮亮的。"], [T, "第一口給妳吃，這樣願望會加倍！"]],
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
      first: { bg: "cinema", l: [[N, "收工後，劇組推出了蛋糕。韓瑞俊吹完蠟燭，沒多久就不見人影。你在安靜的角落找到他。"], [T, "外面太熱鬧了。"], [H, "那我也先走，不吵你。"], [T, "妳不算在「外面」裡。"]],
        p: [["在他旁邊坐下", [[N, "你們聽著遠處的笑聲，安靜地坐了一會兒。"], [T, "這樣就很好。"]]], ["生日快樂。就這一句，說完了。", [[T, "今天聽了很多句。"], [T, "這句，我會記得。"]]]] },
      close: { bg: "cinema", l: [[N, "韓瑞俊把一本翻舊的劇本遞給你，封面的日期是出道那一年。"], [T, "我的第一部戲。那天也是我生日，沒有人知道。"], [H, "你沒有說？"], [T, "我只有一句台詞。怕說了，別人以為我想多要一句。"], [N, "他指著用鉛筆圈了好幾圈的那一行。"]],
        p: [["那句台詞，可以演給我看嗎？", [[T, "「路上小心，早點回來。」"], [N, "明明只有八個字，你卻聽得鼻子發酸。"]]], ["那今年，換我知道了。", [[T, "嗯。有一個人知道，就夠了。"]]]], love: "明年的今天，也留給我。" },
      again: { bg: "cinema", l: [[T, "今年我沒有躲起來。"], [H, "因為劇組沒準備蛋糕？"], [T, "因為知道妳會來。"]] } },
    jiangYiChen: {
      gift: "生日禮物！今天的開心直接破表！",
      first: { bg: "stage", l: [[N, "電視台後台貼滿了氣球，亞特頂著一頂歪掉的紙皇冠朝你跑來。"], [T, "妳來了！壽星規定，今天見到我的人都要說一句好話！"], [H, "一定要嗎？"], [T, "一定！我已經收集四十七句了！"]],
        p: [["你今天的皇冠，歪得很帥。", [[T, "第四十八句！等等，歪掉也算稱讚嗎？……算！"]]], ["你每次上台，都讓人覺得明天會更好。", [[N, "他愣了一下，伸手把皇冠拉低，遮住了耳朵。"], [T, "……犯規。這句我要放第一名。"]]]] },
      close: { bg: "stage", l: [[N, "生日直播結束，亞特關掉鏡頭，整個人趴在桌上。"], [T, "我小時候以為，長大以後過生日會比較不寂寞。"], [H, "今天有好多人陪你過耶。"], [T, "對啊，所以我很開心，真的！……只是鏡頭一關，房間就變得好大。"]],
        p: [["把剩下的蛋糕端過來，坐到他對面", [[T, "那現在，房間剛剛好。"]]], ["那就再唱一次，這次只唱給自己聽。", [[N, "他小聲地唱完整首歌。最後一句，你也跟著唱了。"], [T, "這次不算表演。"]]]], love: "以後關掉鏡頭，第一個就看到妳，好不好？" },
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
  const lines = (k, l) => l.map(([s, text]) => ({ speaker: s === H ? "{heroName}" : s === N ? "系統" : nm(k), text }));
  const planOf = (w, t, k) => plans().find((p) => p.w === w && p.t === t && (!k || p.k === k));
  const selfVer = (k) => { const L = log(), h = (v) => L.includes(`${k}_${v}`); return close(k) && !h("close") ? "close" : !h("first") && !h("close") ? "first" : !h("again") ? "again" : "again2"; };
  const heroVer = (k) => { const L = log(), h = (v) => L.includes(`hero_${k}_${v}`), D = k === "boss" ? BD_BOSS : BD2[k].hero; return k === "boss" ? (!known("guTingYu") ? "card" : !h("first") ? "first" : !h("again") ? "again" : "again2") : D.love && dating(k) && !h("love") ? "love" : !h("friend") && !h("love") ? "friend" : !h("again") ? "again" : "again2"; };
  // 誰來約女主角：交往對象優先，其次是關係最好的人
  const heroHost = () => { const l = everyone().filter(near).sort((a, b) => (dating(b) - dating(a)) || val(b) - val(a)); return l[0] || null; };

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
    showDialogue([{ speaker: who, text: say }], [["好，我會去。", D.yes, true], ["那天可能沒辦法。", D.no, false]].map(([text, r, ok]) => { const c = { text, effects: {}, affection: {}, after: [] }; c.onPick = () => { rec("me", text); rec("them", r); if (ok) plans().push({ w, a: (w - 1) * 7 + inWeek(...md, w), k, t }); c.after = [{ speaker: who, text: r }, ...(ok ? [{ speaker: "📅 月曆", text: "已經記到月曆上了。生日之約不會佔用當天的行程。" }] : [])]; return ""; }; return c; }), done, { hideFx: true });
  }
  function weekStart(w, done) {
    const L = log(), y = yearOfW(w), out = [], asks = []; if (state.ended || w > state.maxWeeks) { done(); return; }
    let host = null;
    if (heroDay(w) >= 0 && !L.includes(`hero_y${y}`)) {
      L.push(`hero_y${y}`); host = heroHost(); const md = [state.birthMonth, state.birthDay]; out.push(`${dayText(...md, w) === "跨年夜" ? "跨年夜" : "這" + dayText(...md, w)}（${md.join("/")}）是你的生日！`);
      if (host) { L.push(`heroask_y${y}`); asks.push([host, "hero", md]); }
    }
    ofWeek(w).forEach((k) => { const key = `r_${k}_y${y}`; if (L.includes(key)) return; L.push(key); out.push(`這${dayText(...B[k], w)}（${B[k].join("/")}）是${nm(k)}的生日！`); if (near(k) && k !== host) asks.push([k, "self", B[k]]); });
    if (!out.length) { done(); return; }
    renderTopBar(); if (window.playSfx) window.playSfx("msg");
    const step = () => { const a = asks.shift(); if (a) ask(a[0], w, a[1], a[2], step); else { renderTopBar(); done(); } };
    showDialogue([{ speaker: "📅 月曆", text: out.join("\n") }], null, step, { hideFx: true });
  }
  const _aw = window.afterWeekSequence;
  window.afterWeekSequence = function (cgs, encs, dates, done) {
    return _aw.call(this, cgs, encs, dates, () => {
      const w = state.week - 1, q = [], fin = () => weekStart(state.week, () => Festivals.weekStart(state.week, () => { renderTopBar(); done(); }));
      if (!state.ended) { const base = (w - 1) * 7; if (heroDay(w) >= 0) q.push([base + heroDay(w), (d) => playHero(w, d)]); plans().filter((p) => p.w === w && p.t === "self").forEach((p) => q.push([p.a, (d) => playBirthday(p.k, w, d)])); q.push(...Festivals.scenes(w)); q.sort((x, y) => x[0] - y[0]); }
      const step = () => { const f = q.shift(); if (f) f[1](step); else fin(); }; step();
    });
  };
  window.birthdayGiftLine = (k) => BDAY[k] && inWeek(...B[k], state.week) >= 0 ? BDAY[k].gift : "";
  const _gift = window.applyGiftReaction;
  window.applyGiftReaction = function (s, ss, ch) { const r = _gift.apply(this, arguments), x = window.birthdayGiftLine(ch); return x && r && r.line ? { ...r, line: r.line + x } : r; };
  window.Birthdays = { known, dating, BDAY, BD2, BD_BOSS, playBirthday, playHero, ofWeek, weekStart, heroHost, wishOf, selfVer, heroVer };
}
/* =====================================================================
 * 節日限定事件（使用者文本）：情人節 2/14、聖誕節 12/25、跨年 12/31
 *   [說話者, 台詞, 表情]：N 角色、H 女主角、S 旁白；l 正文、p 兩個聊天選項
 *   FEST_AGAIN：同一位角色第二、三次一起過節時的短篇（補寫，避免每年演同一段）
 * ===================================================================== */
const FESTIVALS = {
  luChengQian: {
    val: { id: "hrj_valentine_chocolate", t: "親手準備的巧克力", bg: "f_home",
      l: [["H", "你今天怎麼這麼早就叫我過來？"], ["N", "有東西想給妳。"], ["S", "他從廚房拿出一個包裝精緻的小盒子。"], ["H", "這是什麼？"], ["N", "巧克力。"], ["H", "你買的？"], ["N", "自己做的。", "shy"], ["S", "妳有些驚訝地打開盒子。"], ["H", "你還會做這個？"], ["N", "試了幾次，最後總算有能看的成品。"], ["H", "所以前幾天你說有事情要忙，就是在準備這個？"], ["N", "嗯。"], ["S", "他看著妳。"], ["N", "情人節快樂。希望妳會喜歡。"]],
      p: [["我可以現在就吃嗎？", [["N", "當然。"], ["H", "那我先挑一個。"], ["N", "慢慢挑，都是妳的。", "happy"], ["H", "那你呢？"], ["N", "我負責看妳吃。", "shy"]]], ["下次我們一起做。", [["N", "好。"], ["H", "不過我可能會把廚房弄得很亂。"], ["N", "沒關係。"], ["H", "你不怕？"], ["N", "比起自己做，兩個人一起做應該更有趣。", "happy"]]]] },
    xmas: { id: "hrj_christmas_evening", t: "留給兩個人的晚上", bg: "f_home",
      l: [["S", "客廳裡亮著聖誕樹的小燈，餐桌上擺著準備好的晚餐。"], ["H", "你連聖誕樹都準備好了？"], ["N", "前幾天買的。"], ["H", "我還以為你不太在意這些節日。"], ["N", "以前確實沒有特別安排。"], ["H", "那今年怎麼突然這麼有氣氛？"], ["N", "因為今年有人可以一起過。", "shy"], ["S", "他替妳拉開椅子。"], ["N", "先吃飯吧，菜涼了就不好吃了。"]],
      p: [["你以前怎麼過聖誕節？", [["N", "大多數時候都在工作。"], ["H", "都沒有和朋友出去？"], ["N", "偶爾有，但不會特別安排。"], ["H", "那今年呢？"], ["N", "今年有好好留時間。"], ["H", "明年也要喔。"], ["N", "好，我會記得。"]]], ["我們來拍張照片吧。", [["N", "現在？"], ["H", "對啊，留下紀念。"], ["S", "他走到妳身旁，配合妳調整手機角度。"], ["S", "拍完後，韓瑞俊看了一眼照片。"], ["N", "拍得不錯。"], ["H", "你喜歡嗎？"], ["N", "喜歡。", "happy"], ["S", "他將照片傳到自己的手機。"], ["N", "我也留一份。"]]]] },
    nye: { id: "hrj_new_year_countdown", t: "新年的第一個約定", bg: "f_view",
      l: [["S", "遠處的城市燈光逐漸亮起，人群開始等待跨年倒數。"], ["H", "今年過得好快。"], ["N", "嗯，發生了不少事。"], ["H", "你今年有沒有完成什麼原本想做的事？"], ["N", "有幾件，也有幾件還沒完成。"], ["H", "那明年繼續努力。"], ["N", "妳也是。"], ["S", "倒數聲逐漸響起。"], ["眾人", "十、九、八……"], ["S", "新年的煙火在夜空中綻放。"], ["S", "韓瑞俊牽住妳的手。"], ["N", "新年快樂。"], ["H", "新年快樂。"], ["N", "明年也一起過吧。", "shy"]],
      p: [["明年想和你去旅行。", [["N", "有想去的地方嗎？"], ["H", "還沒有，想跟你一起決定。"], ["N", "那就慢慢找。"], ["H", "你會安排時間嗎？"], ["N", "會。這次換我負責規劃。", "happy"]]], ["希望明年也能一直這樣。", [["N", "哪樣？"], ["H", "一起吃飯、聊天，偶爾出來走走。"], ["N", "這些聽起來都不難。"], ["S", "他握緊妳的手。"], ["N", "只要妳還願意，我就陪妳。", "shy"]]]] },
  },
  jiangYiChen: {
    val: { id: "at_valentine_surprise", t: "男朋友的專屬巧克力", bg: "f_lounge",
      l: [["S", "手機突然收到亞特的訊息。"], ["N", "下班後不要跑！"], ["H", "怎麼了？"], ["N", "有東西要給妳！", "happy"], ["S", "下班後，妳走進休息室，看見桌上放著一盒巧克力和一束花。"], ["H", "這是你準備的？"], ["N", "對啊！怎麼樣？有沒有很厲害？"], ["H", "很漂亮。"], ["N", "巧克力也是我挑的！我還特地問了好幾個人。"], ["H", "所以你問了誰？"], ["N", "這個嘛……不能全部告訴妳。"], ["H", "為什麼？"], ["N", "因為我想讓妳覺得，我很懂妳啊！", "shy"]],
      p: [["那你最喜歡哪一種巧克力？", [["N", "妳送的都喜歡！"], ["H", "我還沒送你耶。"], ["N", "那我先預約！"], ["H", "你也太會想了吧。"], ["N", "情人節嘛，當然要積極一點！"]]], ["謝謝你，今天很開心。", [["N", "真的嗎？", "shy"], ["H", "真的。"], ["S", "亞特笑得很開心。"], ["N", "那我今天的任務就成功了！", "happy"], ["H", "什麼任務？"], ["N", "讓女朋友開心啊！", "happy"]]]] },
    xmas: { id: "at_christmas_santa", t: "聖誕老人來敲門", bg: "home",
      l: [["S", "門鈴響起。"], ["S", "妳打開門，亞特戴著一頂聖誕帽，手裡拿著大袋禮物。"], ["H", "你這是什麼打扮？"], ["N", "聖誕老人！", "happy"], ["H", "聖誕老人不是穿紅色的嗎？"], ["N", "我今天是特別版！"], ["S", "妳忍不住笑了。"], ["N", "先收禮物！我準備了很久耶！"], ["H", "怎麼這麼多？"], ["N", "有些是送妳的，有些是我們等一下要一起玩的！"], ["S", "他從袋子裡拿出一副小型桌遊。"], ["N", "今晚不准無聊！", "happy"]],
      p: [["你小時候相信聖誕老人嗎？", [["N", "相信啊！"], ["H", "真的？"], ["N", "小時候還會偷偷等到半夜，想看看聖誕老人到底什麼時候來。"], ["H", "那有等到嗎？"], ["N", "沒有，最後都睡著了。"], ["H", "哈哈哈！"], ["N", "所以今年我要自己當聖誕老人！", "happy"]]], ["今天我們交換禮物吧。", [["N", "好啊！妳先選！"], ["H", "為什麼是我先？"], ["N", "因為我想看妳拆禮物的表情。", "shy"], ["H", "那你也要拆我的。"], ["N", "當然！"], ["S", "他接過妳的禮物，笑得像個期待驚喜的小孩。"]]]] },
    nye: { id: "at_new_year_call", t: "倒數前的電話", bg: "f_call",
      l: [["S", "手機響起，亞特打來視訊。"], ["N", "{heroName}！妳在哪裡？"], ["H", "在家，怎麼了？"], ["N", "我剛結束活動！等等要去看煙火。"], ["H", "你不是很忙嗎？"], ["N", "所以我才要趁現在找妳！"], ["H", "你那邊好熱鬧。"], ["N", "對啊！不過我還是想先跟妳說新年快樂。"], ["H", "還沒跨年呢。"], ["N", "我怕等等太多人，訊號不好嘛！"], ["S", "倒數開始。"], ["N", "五、四、三、二、一！"], ["S", "煙火升起。"], ["N", "新年快樂！{heroName}！", "happy"]],
      p: [["明年也要一起創造回憶。", [["N", "好！", "happy"], ["H", "你答應得也太快。"], ["N", "這種事情不用考慮啊！"], ["H", "那明年要去哪裡？"], ["N", "先把時間留給妳，地點我們再慢慢決定！"]]], ["新年第一個願望是你要好好休息。", [["N", "欸，怎麼是這個？", "frown"], ["H", "你最近真的太忙了。"], ["N", "好啦，我答應妳。"], ["H", "不能只是嘴上說說。"], ["N", "知道了！我會努力！"], ["S", "他笑著補了一句。"], ["N", "不過，我的另一個願望是每天都能見到妳。", "shy"]]]] },
  },
  shenYao: {
    val: { id: "sy_valentine_chocolate", t: "不太甜的巧克力", bg: "f_home2",
      l: [["N", "妳來了？"], ["H", "嗯。你今天怎麼這麼早下班？"], ["N", "把工作提前處理完了。"], ["S", "桌上放著一盒包裝簡單的巧克力。"], ["H", "這是給我的？"], ["N", "不然妳覺得我買來自己吃？", "shy"], ["H", "你也喜歡巧克力？"], ["N", "還可以。這盒是挑給妳的。"], ["S", "妳打開盒子，拿起其中一顆愛心形狀的。"], ["H", "這顆是愛心耶！"], ["N", "……店員配的。", "shy"], ["H", "那怎麼幾乎都是黑巧克力？"], ["N", "妳不是說過不喜歡太甜的？"], ["H", "你還記得喔。"], ["N", "這種事情又不難記。", "shy"]],
      p: [["那你有沒有收到別人的巧克力？", [["N", "有。"], ["H", "很多嗎？"], ["N", "還好。"], ["H", "你怎麼回答得這麼平靜？"], ["N", "不然要怎麼回答？"], ["H", "我還以為你會很得意。"], ["N", "我比較在意妳手上那盒吃不吃得完。"]]], ["我也準備了禮物給你。", [["N", "給我的？"], ["H", "對啊，情人節快樂。"], ["S", "沈曜接過禮物，仔細看了看。"], ["N", "謝謝。"], ["H", "你不拆開嗎？"], ["N", "等一下。"], ["S", "他將禮物放在桌上。"], ["N", "我想晚點再慢慢看。", "shy"]]]] },
    xmas: { id: "sy_christmas_tree", t: "一起挑聖誕樹", bg: "f_store",
      l: [["H", "這棵好可愛！"], ["N", "太大了。", "frown"], ["H", "那這棵呢？"], ["N", "顏色太亮。", "frown"], ["H", "你怎麼每一棵都有意見？"], ["N", "妳不是叫我一起挑？"], ["H", "好，那你選。"], ["S", "沈曜看了一圈，最後拿起一棵小巧的聖誕樹。"], ["N", "這個。"], ["H", "這麼小？"], ["N", "放家裡剛好，不會佔太多空間。"], ["H", "那裝飾呢？"], ["N", "妳挑。"], ["H", "你不參與？"], ["N", "我負責付錢，這樣分工可以嗎？"], ["H", "不可以！"], ["S", "沈曜笑了一聲。"], ["N", "好，妳挑，我陪妳。", "happy"]],
      p: [["你喜歡過聖誕節嗎？", [["N", "沒有特別喜歡或不喜歡。"], ["H", "那今年呢？"], ["N", "今年還不錯。", "happy"], ["H", "因為有聖誕樹？"], ["N", "因為有人堅持要買。", "shy"]]], ["今年聖誕節想收到什麼？", [["N", "沒有特別想要的。"], ["H", "真的沒有？"], ["N", "如果一定要說……"], ["S", "他看向妳。"], ["N", "希望妳不要每次都買一堆用不到的東西。"], ["H", "這算什麼願望啦！"], ["N", "那就當作提醒。"]]]] },
    nye: { id: "sy_new_year_song", t: "一起聽完最後一首歌", bg: "f_studio",
      l: [["H", "你怎麼還在工作室？"], ["N", "有一首歌想在今年結束前完成。"], ["H", "今天還要工作？"], ["N", "快好了。"], ["S", "他播放一段剛完成的旋律。"], ["H", "很好聽。"], ["N", "還有一點地方想調整。"], ["H", "你不是說快好了嗎？"], ["N", "對妳來說是好了，對我來說還差一點。"], ["H", "那我陪你等到完成。"], ["S", "沈曜看了妳一眼。"], ["N", "好。"], ["S", "午夜鐘聲響起時，最後一段音樂剛好結束。"], ["N", "新年快樂。", "happy"], ["H", "新年快樂。"], ["N", "今年辛苦了。"]],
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
    nye: [[["S", "倒數前十分鐘，手機準時響起。"], ["N", "今年我找到訊號最好的位置了！"], ["H", "你又站在哪裡？"], ["N", "妳家樓下！", "happy"], ["S", "妳推開窗。路燈下有個人舉著手機，拚命朝妳揮手。"], ["N", "快下來！還有九分鐘，今年我們可以一起倒數！"]]] },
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
  jiangYiChen: { val: "情人節那天下班後不准跑！有驚喜！……啊，我是不是說出來了？", xmas: "聖誕節在家等我！會有人去敲門喔！先說好，不是快遞！", nye: "跨年那天我有活動……可是倒數之前，我一定會打給妳！手機不要離手喔！", yes: "耶！我已經開始倒數了！", no: "好吧……那妳要記得想我一下下！" },
  shenYao: { val: "情人節那天我會提早收工。妳有空的話，過來。", xmas: "妳上次說想買聖誕樹。聖誕節那天，我陪妳去挑。", nye: "跨年那晚我在工作室。……妳要來的話，門沒鎖。", yes: "嗯。別遲到。", no: "嗯。那就改天。" },
  guTingYu: { val: "情人節的晚餐，我訂好了位子。只差妳點頭。", xmas: "聖誕節那天，我把晚上空下來了。想請妳吃頓飯。", nye: "跨年那晚，想找妳到河岸走走。那裡安靜，也看得到煙火。", yes: "謝謝。那天，我會去接妳。", no: "我明白。那天也祝妳愉快。" },
  linMoLi: { val: "情人節！女生限定的巧克力派對！妳一定要來！", xmas: "聖誕市集開了！我們去交換禮物，好不好？", nye: "跨年我會先去占位子！妳只要負責出現就好！", yes: "太好了！我現在就開始準備！", no: "好～那妳要拍照給我看喔！" },
  aBao: { val: "情人節有空嗎？我有一個超有深度的專題，需要妳幫忙！", xmas: "聖誕節來交換禮物吧！我的已經準備好了，妳絕對猜不到！", nye: "跨年要不要一起做年度回顧？我保證，妳的部分不外流！", yes: "收到！不見不散！", no: "了解！那我幫妳把好玩的拍下來！" }
};
/* ---------- 節日限定事件 ----------
 * 情人節、跨年在當週一開始邀約；聖誕節和跨年同一週，所以聖誕節提前一週約
 * 男主角只有正在交往時會約；林茉莉、阿寶認識並交換過聯絡方式就會約。每個節日每年只赴一個約，不加好感、不設新門檻 */
{
  const B = window.Birthdays, YE = 363;   // 12/31 不在行程表內，併到當年最後一天
  const DAY = { val: { name: "情人節", md: "2/14", icon: "🍫", doy: 44, ask: 0 }, xmas: { name: "聖誕節", md: "12/25", icon: "🎄", doy: 358, ask: 1 }, nye: { name: "跨年夜", md: "12/31", icon: "🎆", doy: YE, ask: 0 } };
  const LOVERS = ["shenYao", "guTingYu", "luChengQian", "jiangYiChen"], PALS = ["linMoLi", "aBao"];
  const bg = (k, label, src, fx) => { ASSETS.backgrounds[k] = { label, src: `assets/${src}.jpg`, fx: fx || "" }; };
  bg("f_home", "韓瑞俊的家", "bg_home", "soft"); bg("f_home2", "沈曜的住處", "bg_home", "soft"); bg("f_studio", "沈曜的工作室", "bg_training"); bg("f_dinner", "景觀餐廳", "scene_dinner"); bg("f_lounge", "公司休息室", "bg_office"); bg("f_store", "家居用品店", "bg_mall"); bg("f_market", "百貨公司聖誕市集", "bg_mall"); bg("f_market2", "聖誕市集", "bg_street", "night");
  bg("f_view", "高樓觀景台", "bg_street", "night"); bg("f_call", "手機視訊", "bg_home", "night"); bg("f_river", "河岸步道", "bg_park", "night"); bg("f_square", "跨年活動廣場", "scene_amusement_park", "night");
  const weekOf = (t, y) => (y - 1) * 52 + Math.floor(DAY[t].doy / 7) + 1, yearOfW = (w) => Math.ceil(w / 52), nm = (k) => CHARACTERS_META[k].name;
  const log = () => (state.festLog = Array.isArray(state.festLog) ? state.festLog : []), plans = () => (state.festPlans = Array.isArray(state.festPlans) ? state.festPlans : []);
  const times = (k, t) => log().filter((x) => x.startsWith(`${k}_${t}_y`)).length;
  const hosts = () => [...LOVERS.filter((k) => B.dating(k)).slice(0, 1), ...PALS.filter((k) => B.known(k) && Celebs.hasContact(k))];
  const lines = (k, l) => l.map(([s, text, face]) => ({ speaker: s === "H" ? "{heroName}" : s === "N" ? nm(k) : s === "S" ? "系統" : s, text, ...(face ? { face } : {}) }));

  function play(k, t, w, done) {
    const E = FESTIVALS[k][t], D = DAY[t], n = times(k, t), again = (FEST_AGAIN[k] || {})[t] || [], short = n > 0 && again.length ? again[Math.min(n, again.length) - 1] : null;
    log().push(`${k}_${t}_y${yearOfW(w)}`); state.seenEvents = state.seenEvents || []; if (!state.seenEvents.includes(E.id)) state.seenEvents.push(E.id);
    enterScene(E.bg, k, "scene", null);
    byId("loc-title").innerHTML = `<span>${D.icon} ${D.name}・${nm(k)}</span><small>${ASSETS.backgrounds[E.bg].label}</small>`;
    byId("loc-chips").innerHTML = `<span>📅 第 ${yearOfW(w)} 年 ${D.md}</span>`;
    const tail = () => { const fx = { stress: -5 }; applyEffects(fx, {}); return [{ speaker: "系統", text: `（${formatEffectsText(fx, 0, {})}）` }]; };
    const end = () => { if (locState.open) locLeave(); renderTopBar(); saveGame(false); done(); }, opt = { npc: k, hideFx: true }, [pic, picP] = dayCg(`${t}_${k}`, E.bg);
    if (short) { showDialogue([...lines(k, short), ...tail()], null, end, opt); return; }
    showDialogue(pic(lines(k, E.l)), E.p.map(([text, r], i) => { const c = { text, effects: {}, affection: {}, after: [] }; c.onPick = () => { c.after = [...picP(lines(k, r), i), ...tail()]; return ""; }; return c; }), end, opt);
  }
  function ask(t, y, done) {
    const D = DAY[t], w = weekOf(t, y), key = `ask_${t}_y${y}`, who = hosts();
    if (log().includes(key) || !who.length) { done(); return; } log().push(key);
    const when = t === "nye" ? "這週末" : (D.ask ? "下" : "這") + DAYS[D.doy % 7];
    who.forEach((k) => { if (Celebs.hasContact(k)) Celebs.pushMsg(k, "them", FEST_ASK[k][t], { unread: false }); });
    const pick = (k) => { const c = { text: k ? `${D.icon} 和${nm(k)}一起過` : "今年想自己過", effects: {}, affection: {}, after: [] };
      c.onPick = () => { if (k) plans().push({ w, a: (y - 1) * 364 + D.doy, k, t }); who.forEach((x) => { if (Celebs.hasContact(x)) { Celebs.pushMsg(x, "me", x === k ? "好，那天見！" : "那天可能沒辦法，下次再約！", { unread: false }); Celebs.pushMsg(x, "them", FEST_ASK[x][x === k ? "yes" : "no"], { unread: false }); } });
        c.after = [...who.filter((x) => x === k), ...who.filter((x) => x !== k)].map((x) => ({ speaker: `💬 ${nm(x)}`, text: FEST_ASK[x][x === k ? "yes" : "no"] })).concat(k ? [{ speaker: "📅 月曆", text: `已記下：${D.md}${D.name}，和${nm(k)}一起過。` }] : []); return ""; }; return c; };
    if (window.playSfx) window.playSfx("msg");
    showDialogue([{ speaker: "📅 月曆", text: `${D.icon} ${when}（${D.md}）是${D.name}！` }, ...who.map((k) => ({ speaker: `💬 ${nm(k)}`, text: FEST_ASK[k][t] }))], [...who.map(pick), pick(null)], () => { renderTopBar(); saveGame(false); done(); }, { hideFx: true });
  }
  // 給生日模組共用的「每週開始／每週結束」流程
  function weekStart(w, done) {
    if (state.ended || w > state.maxWeeks) { done(); return; }
    const q = Object.keys(DAY).filter((t) => w + DAY[t].ask === weekOf(t, yearOfW(w))), step = () => { const t = q.shift(); if (t) ask(t, yearOfW(w), step); else done(); }; step();
  }
  const scenes = (w) => plans().filter((p) => p.w === w && !log().includes(`${p.k}_${p.t}_y${yearOfW(w)}`) && (PALS.includes(p.k) || B.dating(p.k))).map((p) => [p.a, (d) => play(p.k, p.t, w, d)]);
  window.Festivals = { DAY, FESTIVALS, FEST_AGAIN, FEST_ASK, hosts, play, ask, weekStart, scenes, weekOf };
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
  window.addEventListener("pagehide", flush);
  window.ReadSkip = { count: () => read.size, isOn: () => on, stop, flush, clear() { read.clear(); flush(); } };
  const st = document.createElement("style"); st.textContent = `.dlg-footer .ff-btn{order:-1;margin-right:auto}`; document.head.appendChild(st);
}
/* ---------- 存檔點：選單的「存檔」「讀檔」共用同一個視窗，共 6 格 ----------
 * 平常的進度仍會自動存檔（STORAGE_KEY）；這 6 格是玩家自己留的存檔點，內容就是整份 state，另外記下 _savedAt
 * 1～3 格沿用原本「製作人備忘」的槽位，舊存檔直接看得到 */
{
  const MAX = 6, KEY = (n) => `starlight_custard_slot_${n}`;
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
    byId("save-box").innerHTML = `<h3>${mode === "save" ? "💾 存檔" : "📂 讀檔"}</h3><div class="sv-tip" role="status">${esc(tip)}</div>
      <div class="sv-list">${Array.from({ length: MAX }, (_, i) => card(i + 1)).join("")}</div>
      <div style="display:flex;justify-content:flex-end;margin-top:12px"><button onclick="closeSaves()">關閉</button></div>`;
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
    openSaves(m) { mode = m; ask = null; msg = ""; draw(); byId("save-modal").hidden = false; },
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
  st.textContent = `#save-modal{z-index:60}.sv-tip{font-size:13px;color:var(--muted);margin:-4px 0 10px;min-height:1.4em}.sv-list{display:grid;gap:8px}
    .sv-slot{position:relative;background:#fdf5e4;border:2px solid #dcc394;border-radius:14px;overflow:hidden}.sv-slot.sv-wait{border-color:var(--br)}
    .sv-slot .sv-main{display:flex;align-items:center;gap:10px;width:100%;min-height:68px;padding:7px 44px 7px 10px;background:none;border:0;border-radius:0;box-shadow:none;text-align:left;color:inherit;font-weight:400}
    .sv-slot .sv-main:disabled{opacity:.5}.sv-no{font-style:normal;font-weight:700;color:var(--br);width:14px;text-align:center}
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
  ad: ["《{t}》拍攝完成！猜猜看一個微笑拍了幾次？", "《{t}》收工～很快就會在街上看到囉。", "今天拍了《{t}》，偷偷說，道具真的很好吃（或很好用）。"]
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
const CM_RENEW = ["《{t}》續約了！代表大家都喜歡", "又看到《{t}》，像見到老朋友"];
const FRIEND_CM = {   // 認識的人會來留言
  linMoLi: { any: ["辛苦了！！晚上宵夜我請，《{t}》要第一個講給我聽 💕", "我家 {me} 最棒！《{t}》我要看三遍！"], music: ["《{t}》的和聲我可以去唱嗎！不收錢！"] },
  aBao: { any: ["《{t}》的獨家照片在我這裡！（沒有要賣！）", "我那天路過《{t}》現場，被保全請出來了 😭"] },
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
  work: { label: "📸 工作花絮", tip: "讓大家看看工作時的樣子", text: ["正在忙《{t}》！先放一張背影，其他的還不能說。", "《{t}》休息時間，跟工作人員猜拳輸了，去買飲料。", "今天的《{t}》：台詞本已經被翻到捲起來了。"], none: ["今天練習到教室關燈。鏡子裡的人，好像比昨天穩一點了。", "聲樂課、演技課、體能課。便當是這三堂課的救星。"], cm: ["背影都好看，太不公平了", "工作要記得喝水！", "認真的樣子最好看", "工作人員好幸福，我也想去買飲料", "台詞本可以簽名送我嗎"] },
  promo: { label: "📣 宣傳新作", tip: "替快要推出的作品暖身", text: ["倒數中！《{t}》就快要跟大家見面了。", "《{t}》的預告你們看了嗎？第十二秒有彩蛋。", "幫我把《{t}》告訴一個你喜歡的人，好嗎？"], cm: ["第十二秒！！我看到了！！", "已經轉給全班同學，《{t}》等你", "《{t}》我請好假了", "倒數開始，誰都不要吵我"] },
  life: { label: "🍮 生活日常", tip: "放鬆一下，壓力會少一點", text: ["買到最後一個卡士達泡芙，今天的運氣大概用完了。", "陽台的植物長出新葉子了。它比我還努力。", "煮了湯，鹽放成糖。……甜湯也不錯。", "午睡醒來，窗外是粉紅色的。先不說了，我要看完。", "把鞋櫃整理好了，找到三雙忘記買過的鞋。"], cm: ["今天也被妳療癒了", "泡芙分我一口", "我也常常把鹽放成糖，不孤單", "請多發這種，我愛看", "妳過得好我就放心了", "同一片天空！我也拍到了"] },
  thanks: { label: "💌 感謝粉絲", tip: "跟一直陪著的人說說話", text: ["今天收到一封信，寫了五頁。每一個字我都看了，謝謝你。", "有人問我累不累。會累，但是看到你們的留言，又可以再走一段。", "不管你是昨天才認識我，還是從第一天就在，謝謝你在這裡。", "今晚不宣傳，只想說：辛苦了，早點睡。"], cm: ["那封信是我寫的！！我哭了", "是我們要謝謝妳才對", "看完這則就可以去睡了，晚安", "從第一天就在，舉手 🙋", "明天要考試，被妳加油到了"] }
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
    admit: [["S", "記者會上，韓瑞俊不等主持人說完，就走到了妳的身邊。"], ["N", "各位，不用猜了。"], ["N", "我這輩子演過很多人的戀人。只有這一次，沒有劇本。"], ["S", "閃光燈亮成一片。他在桌子底下，穩穩地握住了妳的手。"]],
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
    { t: "藝人不是商品。這句話我每年會重說一次，今年是今天。", r: [["yeZhiXia", "記得每年都說。"], ["linMoLi", "嗚嗚老闆 😭"]] },
    { t: "把領帶放進公事包，走路回家。偶爾這樣也不錯。" },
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
    { t: "相機包裡找到一顆不知道哪一年的糖。吃了。目前還活著。" },
    { t: "家裡的貓把我的採訪稿抓成拼圖。拼好了，少一塊，剛好是重點。" },
    { t: "今天沒帶相機，跟朋友吃了一頓飯。原來不用找角度的晚餐，這麼好吃。", near: 1 },
    { t: "有人問我，認識明星是什麼感覺。我說不知道耶，我只認識一個叫 {me} 的朋友，她吃麵會加很多辣。", near: 1, r: [["linMoLi", "這個爆料我可以作證！"]] }],
  linMoLi: [
    { t: "新買的假睫毛掉進泡麵裡了。撈起來的那一刻，我覺得自己長大了。", r: [["aBao", "這張一定要給我拍！！"]] },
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
    { t: "把角色的鞋子穿回家，走了一圈，終於知道她為什麼走得那麼快。" },
    { t: "今天對手戲的前輩，等我等了五分鐘，一句話都沒有催。我會記得。", r: [["luChengQian", "慢慢來，比較快。"]] },
    { t: "劇本第四十二頁，畫滿了線。快要看不到字了。" },
    { t: "看了 {me} 最近的工作花絮。不想輸，所以又多練了一個小時。" }]
};
const NPC_FAN = {   // 粉絲在各角色貼文下的留言
  shenYao: ["老師又在熬夜了對不對", "一個字都沒多說，可是我看了五遍", "每天都在等你發文", "字好少，好喜歡", "翻譯：他今天心情不錯", "敲碗新歌，敲到碗破了"],
  guTingYu: ["請問貴公司還缺人嗎，我會泡咖啡", "這是老闆還是偶像劇男主角", "我把這則轉給我們老闆看了", "顧總也要記得休息", "每次看完都想把工作做好", "求出語錄本"],
  aBao: ["阿寶你還好嗎哈哈哈哈", "全台灣最善良的狗仔", "他說他是記者！！", "先吃飯啦", "每天就靠你這則活下去", "今天也辛苦了，喝口水"],
  linMoLi: ["茉莉今天也好可愛 💗", "笑到被老師點名", "妳是我的草莓牛奶", "再笑一個給我看！", "請永遠這麼快樂", "我也做過一模一樣的事"],
  jiangYiChen: ["亞特你認真的嗎哈哈哈", "看到你就有電了 ⚡", "經紀人辛苦了", "好好睡覺！這是命令！", "全世界最可愛的頂流", "拜託不要再迷路了"],
  luChengQian: ["惜字如金，每個字都是金", "影帝發文了！通知有開！", "已截圖收藏", "好像在看一部短片", "短短一句，看了很久", "前輩請多發文 🙏"],
  yeZhiXia: ["女神講話都像詩", "看完心就靜下來了", "今天也想好好過了", "好想住進妳的照片裡", "抄進筆記本了", "今天也被溫柔到"],
  suWanQing: ["這句可以直接寫成歌", "凌晨看到這則，剛剛好", "等妳的新歌", "妳的歌陪我走過很多晚上"],
  heYuTong: ["好認真，好喜歡", "舞台劇求加場", "妳值得更多人看見", "下一部什麼時候上"]
};
const NPC_FAN_LOVE = ["等一下，這則是什麼意思", "我聞到戀愛的味道了", "不管是誰，謝謝你讓他這麼開心", "我先不說話，我先笑", "好的，我今天會失眠", "請幸福，然後繼續發文"];
const NPC_POP = { shenYao: 58, guTingYu: 46, aBao: 32 };   // 沒有上榜資料的角色：粉絲量級（只影響按讚數）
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
  /* 其他角色的貼文：每週 1～2 則，最近發過的人先休息；認識的人才看得到（競爭對手一直都在） */
  const isCel = (k) => Boolean(window.Celebs && Celebs.CELEBS[k]), npcAff = (k) => (isCel(k) ? Celebs.C().aff[k] : (state.affection || {})[k]) || 0;
  const npcLove = (k) => (isCel(k) ? Celebs.C().partner === k : k === "shenYao" || k === "guTingYu" ? getRelationshipStage(state, k) === "dating" : false);
  const npcAll = (k) => [...(NPC_POSTS[k] || []).map((t) => ({ t })), ...(NPC_MORE[k] || [])];
  function npcPost(w, skip) {
    const s = _s(), last = s.npcAt = s.npcAt || {}, ks = Object.keys(NPC_POSTS).filter((k) => k !== skip && ((ACTS[k] || {}).rival || metAny(k))).sort(() => R() - 0.5).sort((a, b) => (last[a] || 0) - (last[b] || 0)); if (!ks.length) return null;
    const k = ks[Math.floor(R() * Math.max(1, Math.ceil(ks.length / 2)))], L = npcAll(k), u = s.used["n_" + k] = s.used["n_" + k] || [], love = npcLove(k), fits = (x) => (!x.near || npcAff(k) >= 40) && (!x.love || love);
    let P = L.map((x, i) => i).filter((i) => fits(L[i]) && !u.includes(i)); if (!P.length) { u.splice(0, u.length - Math.floor(L.filter(fits).length / 2)); P = L.map((x, i) => i).filter((i) => fits(L[i]) && !u.includes(i)); }
    const sp = P.filter((i) => L[i].love || L[i].near), Q = sp.length && R() < 0.4 ? sp : P, i = Q[Math.floor(R() * Q.length)], x = L[i]; u.push(i); last[k] = s.n + 1;
    const pop = ((ACTS[k] || {}).pop || [])[yearOf(w) - 1] || NPC_POP[k] || 50, cm = [fresh("nf_" + k, NPC_FAN[k]), x.love ? fresh("nl", NPC_FAN_LOVE) : fresh("nf_" + k, NPC_FAN[k])];
    post({ kind: "npc", who: k, text: fill(x.t, {}), base: Math.round(700 * Math.exp(pop / 15)), cm: comments(cm, {}, (x.r || []).filter(([f]) => metAny(f) || (ACTS[f] || {}).rival)) }); return k;
  }
  function weekly() {   // 每週結束時更新
    const s = _s(), w = state.week - 1;
    (state.completedProjects || []).forEach((c) => { const k = keyOf(c); if (s.done[k]) return; if (window.starAwardHold && window.starAwardHold(c.id)) return; s.done[k] = 1; onWrap(c); });
    Object.values(((state.showbiz || {}).rel) || {}).forEach((r) => { if (s.rel[r.id] || r.power == null || !r.wk) return; s.rel[r.id] = 1; const d = { t: r.title, n: r.best }, k = r.best === 1 ? "one" : r.best <= KIND[r.kind].top ? "on" : "off";
      post({ kind: "rel", text: fill(POST_REL[r.kind][0], d), cm: comments([fresh("r_" + r.kind, CM_REL[r.kind]), fresh("k_" + k, CM_RANK[k]), fresh("r_" + r.kind, CM_REL[r.kind])], d) }); grow(k === "one" ? 6 : k === "on" ? 3 : 1); });
    (state.awardHistory || []).forEach((a) => { if (!a || s.aw[awKey(a)]) return; s.aw[awKey(a)] = 1; const won = (a.results || []).filter((r) => r.won); if (!won.length) return; const t = won[0].name || a.name || "大獎"; post({ kind: "award", text: fresh("aw", POST_AWARD), cm: comments([fresh("caw", CM_AWARD), fresh("caw", CM_AWARD), fresh("caw", CM_AWARD)], { t }) }); grow(8); });
    const k1 = npcPost(w); if (k1 && R() < 0.4) npcPost(w, k1);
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
    const cms = [0, 1, 2].map(() => fresh("mc_" + type, M.cm)); post({ kind: "mine", mine: true, text: fill(fresh(key, pool), { t }), cm: comments(cms, { t }) });
    grow({ work: 1.5, promo: 1, life: 1, thanks: 2 }[type]); if (type === "life") applyEffects({ stress: -2 }, {}); if (type === "promo") { const b = S(); b.buzz = Math.max(b.buzz || 0, 2); }
    if (window.playSfx) window.playSfx("msg"); renderTopBar(); saveGame(false); draw(); byId("so-body").scrollTop = 0;
  }
  /* 畫面 */
  let writing = false; const openCm = new Set();
  const TALL = ["luChengQian", "jiangYiChen", "yeZhiXia", "suWanQing", "heYuTong"];   // 細長立繪：頭像從最上方裁
  const face = (k) => (k ? `<img ${TALL.includes(k) ? 'class="tall" ' : k === "shenYao" || k === "guTingYu" ? `class="${k}" ` : ""}src="${esc((ASSETS.characters || {})[k] || "")}" alt="" onerror="this.remove()">` : "");
  function card(p) {
    const s = _s(), mine = p.kind !== "npc" && p.kind !== "news" && p.kind !== "sight", name = p.kind === "news" ? "星週刊" : p.kind === "sight" ? "路人甲的相機" : p.kind === "npc" ? cn(p.who) : state.heroName, open = openCm.has(p.id), cm = open ? p.cm : p.cm.slice(0, 2), ago = state.week - p.w;
    return `<article><div class="so-top"><span class="so-av">${mine ? `<img src="${esc(heroPortraitSrc())}" alt="">` : p.kind === "npc" && (ASSETS.characters || {})[p.who] ? face(p.who) : `<b>${p.kind === "news" ? "📰" : p.kind === "sight" ? "📷" : esc(name[0])}</b>`}</span><div><b>${esc(name)}</b><small>${ago <= 0 ? "本週" : ago + " 週前"}</small></div></div>
      <p>${esc(p.text)}</p><div class="so-act"><button onclick="Social.like(${p.id})" class="${p.liked ? "on" : ""}" aria-label="按讚">${p.liked ? "❤️" : "🤍"} ${fmt(p.likes + (p.liked ? 1 : 0))}</button>${p.cm.length ? `<span>💬 ${p.cm.length}</span>` : ""}</div>
      ${p.cm.length ? `<ul>${cm.map((c) => `<li class="${c.k ? "vip" : ""}"><b>${esc(c.n)}${c.k ? " ✓" : ""}</b> ${esc(c.t)}</li>`).join("")}</ul>${p.cm.length > 2 ? `<button class="so-more" onclick="Social.more(${p.id})">${open ? "收起留言" : `看全部 ${p.cm.length} 則留言`}</button>` : ""}` : ""}</article>`;
  }
  function draw() {
    const s = _s(), can = s.myWeek !== state.week && !state.ended, rel = pendingRel();
    byId("so-body").innerHTML = `<button class="x" onclick="Social.close()" aria-label="關閉">✕</button><header><span class="so-av big"><img src="${esc(heroPortraitSrc())}" alt=""></span><div><h2>${esc(state.heroName)}</h2><p><b>${fmt(s.fans)}</b> 位粉絲</p></div></header>
      ${writing && can ? `<div class="so-write"><h3>這週想分享什麼？</h3>${Object.entries(MY_POST).map(([k, m]) => { const off = k === "promo" && !rel; return `<button ${off ? "disabled" : ""} onclick="Social.post('${k}')"><b>${m.label}</b><small>${off ? "目前沒有等待推出的作品" : m.tip}</small></button>`; }).join("")}<button class="so-more" onclick="Social.write()">先不發</button></div>` : `<button class="so-new" ${can ? "" : "disabled"} onclick="Social.write()">${can ? "✏️ 發一則貼文" : "這週已經發過貼文了"}</button>`}
      ${s.posts.length ? s.posts.map(card).join("") : `<p class="so-empty">還沒有貼文。<br>發第一則，跟大家打聲招呼吧！</p>`}`;
  }
  const badge = () => { const i = document.querySelector("#social-btn i"); if (!i) return; const n = state.social ? state.social.unread : 0; i.hidden = !n; i.textContent = n > 9 ? "9+" : n; };
  window.Social = { npcPost, npcAll, s: _s, post, comments, grow, fresh, fill, weekly, fmt, metAny, fanBase, card,
    open() { if (runnerState.running || activeDialogueQueue) return; writing = false; openCm.clear(); draw(); byId("so-modal").hidden = false; byId("so-body").scrollTop = 0; _s().unread = 0; badge(); },
    close() { byId("so-modal").hidden = true; if (!runnerState.running && !activeDialogueQueue) saveGame(false); }, write() { writing = !writing; draw(); }, post2: post, more(id) { openCm.has(id) ? openCm.delete(id) : openCm.add(id); draw(); },
    like(id) { const p = _s().posts.find((x) => x.id === id); if (p) { p.liked = !p.liked; draw(); } } };
  Social.add = post; Social.post = (t) => { writing = false; myPost(t); };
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
#so-body .so-more{padding:8px 0 2px;font-size:13px;color:#94705d}.so-empty{text-align:center;padding:40px 0;line-height:1.8}`;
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
  { id: "party", icon: "🎁", t: "尾牙抽獎", sub: "老闆今晚的手氣，好得很不妙", bg: "v_dinner", cast: ["guTingYu", "linMoLi", "aBao", "shenYao"], l: [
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
