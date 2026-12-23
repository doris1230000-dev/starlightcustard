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
  suWanQing: { name: "蘇晚晴", rival: true, tag: "創作歌手", pop: [50, 66, 82],
    music: { power: [58, 71, 84], every: 16, at: 5, titles: ["雨季鋼琴", "沒有署名的信", "半格月光", "失眠的人", "晴天備忘錄", "慢板", "第十三樓", "冬眠練習", "留白", "再見之後"] } },
  heYuTong: { name: "何語彤", rival: true, tag: "學院派演員", pop: [54, 68, 82],
    movie: { power: [56, 70, 83], every: 21, at: 9, titles: ["長夜微光", "無人月台", "她的證詞", "白晝來信", "最後一場雨", "對岸", "無聲合約", "盛夏之前"] },
    drama: { power: [57, 69, 81], every: 27, at: 18, titles: ["雨後的告白", "第七名證人", "夜班律師", "繁花巷", "離線戀人", "暗房"] } },
  linMoLi: { name: "林茉莉", friend: true, tag: "甜心歌手", pop: [42, 56, 68], img: "linMoLi",
    music: { power: [46, 58, 70], every: 18, at: 11, titles: ["蜜糖星河", "汽水心事", "草莓警報", "下課後見", "糖霜天氣", "跟我一起跳", "小小的願望", "粉紅色備份", "閃亮亮"] } },
  jiangYiChen: { name: "江以辰", tag: "人氣偶像", pop: [76, 82, 88], img: "jiangYiChen",
    music: { power: [67, 77, 87], every: 17, at: 2, titles: ["Runway", "心跳倒數", "Neon Boy", "逆風", "All Night", "零點直播", "Replay", "夏日失重", "Hello, You", "最後一站"] } },
  luChengQian: { name: "陸承謙", tag: "影帝", pop: [80, 84, 88], img: "luChengQian",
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
const FACE = { linMoLi: [.06, .976, .529, .27], luChengQian: [.001, .998, .45, .165], jiangYiChen: [.003, .997, .51, .18], yeZhiXia: [.001, .996, .499, .19], hero: [.02, .99, .5, .25] };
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
 * 每段只演一次，兩段之間至少隔 3 週；沒有立繪的對手只顯示名字 */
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
    lines: [[N, "試片會散場，一位妝容俐落的女演員朝你走來，先伸出了手。"], ["何語彤", "你好，我是何語彤。剛才那場哭戲，是一次過的嗎？"], [H, "其實拍了四次。"], ["何語彤", "四次還留得住情緒，不容易。"], [N, "她笑得很得體，握手的力道卻比想像中重。"], ["何語彤", "先跟你說一聲，下一部戲的角色，我也投了試鏡。"]],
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
  const li = (e, date) => { const p = fromAbs(e.a); return `<li onclick="calPick(${e.a})"><i>${ICON[e.k]}</i><b>${esc(e.title)}</b><small>${date ? `${p.m}/${p.d}` : esc(e.note)}</small></li>`; };
  function draw() {
    const map = eventMap(), t0 = todayAbs(), first = (MS[vm - 1] % 7 + 1) % 7, of = (a) => (map[a] || []).filter(big); let cells = "<span></span>".repeat(first);
    for (let d = 1; d <= MD[vm - 1]; d++) {
      const ok = inPlan(vm, d), a = ok ? abs(vy, vm, d) : -1, ev = of(a), own = !ok && state.birthMonth === vm && state.birthDay === d, ic = own ? "🎂" : ev.length ? ICON[ev[0].k] : "";
      cells += `<button class="${[ic ? "has" : "", a === t0 ? "today" : "", ok && picked && a === sel ? "sel" : ""].join(" ").trim()}" ${ok ? `onclick="calPick(${a})"` : "disabled"} aria-label="${vm}月${d}日"><b>${d}</b><i>${ic}</i></button>`;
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
      love: { bg: "training", l: [["N", "沈曜按下播放鍵。前奏很輕，像有人在清晨慢慢走近。"], ["T", "這首沒有要發行。"], ["H", "那是寫給誰的？"], ["T", "明知故問。"], ["N", "譜的最上方，他用鉛筆寫了今天的日期，和你的名字。"]],
        p: [["握住他放在譜上的手", [["N", "他沒有抽開，只是把臉轉向另一邊。"], ["T", "……生日快樂。以後每一年，我都寫一首。"]]], ["我來幫它填詞，好不好？", [["T", "就等妳這句。"], ["T", "不急。我們有很多時間。生日快樂。"]]]] },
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
      again: { bg: "cinema", l: [["N", "陸承謙遞給你一張電影票，日期是今天，片名那一欄是空白的。"], ["H", "沒有片名？"], ["T", "等妳最喜歡的那部作品上映，再填上去。"], ["T", "第一張票，先留給妳。生日快樂。"]] },
      again2: { bg: "cinema", l: [["N", "他把一本筆記本放到你手裡，第一頁已經寫了一行字。"], ["H", "「今天的她，笑了七次。」……這是什麼？"], ["T", "表演筆記。觀察來的。"], ["T", "後面的，換妳自己寫。生日快樂。"]] } },
    self2: { bg: "cinema", l: [["N", "陸承謙把蛋糕上唯一的一支蠟燭轉了方向，朝著你。"], ["T", "今年換妳吹。"], ["H", "可是今天是你生日。"], ["T", "我想要的，已經有了。"]] } },
  jiangYiChen: {
    ask: { first: "{day}我在電視台過生日！妳一定要來！不來我會哭！", close: "{day}直播結束以後……妳可以過來一下嗎？", again: "{day}好話大賽開始報名！第一位參賽者就是妳！" }, yes: "太好了！！我現在就開始倒數！", no: "這樣啊……沒關係！工作加油！",
    wish: ["生日快樂！祝妳今天開開心心！", "生日快樂！！我剛剛對著窗外大喊了一次，妳有聽到嗎！", "生日快樂！！我錄了一首生日歌給妳，高音破掉的地方，是因為太開心！"],
    inv: { friend: "{day}妳生日對不對！我記得！遊樂園，出發！", love: "{day}只准跟我過！……拜託？", again: "{day}來電視台！我有東西要給妳，藏得好辛苦！" },
    hero: {
      friend: { bg: "amusement_park", l: [["N", "江以辰拿著兩個壽星頭箍跑過來，一個套在你頭上，一個戴到自己頭上。"], ["H", "你也戴？今天又不是你生日。"], ["T", "這樣大家就不會只盯著妳看，妳才能放心玩啊！"], ["H", "……"], ["T", "怎麼了？不好看嗎？"]],
        p: [["很好看。走，先坐雲霄飛車！", [["T", "等、等等，先從旋轉木馬開始好不好？"], ["N", "最後，你們坐了五次旋轉木馬。"]]], ["謝謝你，想得這麼仔細。", [["N", "他抓了抓頭，頭箍歪到一邊。"], ["T", "嘿嘿。生日快樂！今天妳說了算！"]]]] },
      love: { bg: "amusement_park", l: [["N", "摩天輪前面，江以辰難得安靜了下來。"], ["T", "我練習了一整個禮拜，要怎麼說生日快樂才帥。"], ["H", "結果呢？"], ["T", "結果一看到妳，全部忘光了。"]],
        p: [["那就說不帥的版本。", [["T", "……生日快樂。我真的，好喜歡妳。"], ["N", "他說完就把臉埋進外套領子裡，只露出紅紅的耳朵。"]]], ["牽起他的手，走向售票口", [["N", "他看著牽在一起的手，又看看你，笑得比太陽還亮。"], ["T", "生日快樂！等一下到最高的地方，我再說一次！"]]]] },
      again: { bg: "stage", l: [["T", "登登！生日快樂！"], ["N", "他拉開布幕，是一張比人還高的生日卡片，整個攝影棚的工作人員都簽了名。"], ["H", "這要怎麼帶回家？"], ["T", "……啊。我沒有想到這件事。"]] },
      again2: { bg: "stage", l: [["N", "江以辰把一疊明信片交給你，每一張都來自不同的城市。"], ["T", "我每次去外地表演都會寫一張給妳，可是一直不好意思寄。"], ["H", "所以存到今天？"], ["T", "對！生日一次送達，郵資全免！"]] } },
    self2: { bg: "stage", l: [["N", "江以辰神祕兮兮地拿出一個本子，裡面寫滿了別人對他說過的好話。"], ["T", "心情不好的時候我就會翻。妳看，妳說的都用螢光筆畫起來了！"], ["H", "為什麼用螢光筆？"], ["T", "這樣才能最快找到啊！"]] } },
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
      first: { bg: "training", l: [[N, "錄音室的燈還亮著。沈曜坐在控制台前，手邊是一杯冷掉的黑咖啡。"], [H, "今天是你生日，你怎麼還在工作？"], [T, "……誰跟妳說的。"], [H, "月曆說的。"], [T, "那本月曆話太多。"]],
        p: [["把小蛋糕放到他面前", [[T, "蠟燭別點，會觸發灑水器。"], [N, "他嘴上這麼說，還是把蛋糕切成兩半，把有草莓的那半推給了你。"]]], ["那我唱一首生日快樂歌，免費的。", [[T, "等等。"], [N, "他按下錄音鍵，才朝你抬了抬下巴。"], [T, "唱吧。走音我會留著，明年放給妳聽。"]]]] },
      close: { bg: "training", l: [[N, "沈曜把一副耳機遞過來，自己戴上另一副。"], [T, "聽。"], [N, "是一段沒有歌詞的鋼琴，很短，只有四十秒。"], [H, "這是什麼？"], [T, "每年生日我都會寫一小段。寫給自己的，沒給別人聽過。"], [H, "那今年為什麼給我聽？"], [T, "……今年寫得比較好。"]],
        p: [["因為今年你比較開心吧。", [[T, "少分析我。"], [N, "他把音量調大了一點，沒有否認。"]]], ["可以再聽一次嗎？", [[T, "可以。"], [N, "那四十秒，你們聽了七遍。"]]]], love: "明年那段，我想寫兩個人的。" },
      again: { bg: "training", l: [[N, "你把咖啡放在控制台旁邊，杯子上貼著一張「生日快樂」。"], [T, "……又是月曆說的？"], [H, "這次是我自己記得的。"], [T, "嗯。謝了。"]] } },
    guTingYu: {
      gift: "今年收到的禮物裡，這一份我會自己拆。",
      first: { bg: "office", l: [[N, "快下班了，顧廷宇還坐在辦公桌前。桌上堆著好幾個包裝精緻的禮盒，一個都沒拆。"], [H, "生日快樂。這些你不拆嗎？"], [T, "大多是合作廠商送的。誰送的比送什麼重要，我都記下來了。"], [H, "那你今天有吃蛋糕嗎？"], [T, "……被妳這麼一問，好像沒有。"]],
        p: [["從背後拿出一個巴掌大的蛋糕", [[T, "很小。"], [H, "因為是我自己買的，薪水有限。"], [T, "那這個，我會吃完。"]]], ["樓下就有便利商店，現在去買吧。", [[N, "他看了看錶，拿起外套。"], [T, "走吧。今天的行程裡，總算有一件我想做的事。"]]]] },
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
      first: { bg: "cinema", l: [[N, "收工後，劇組推出了蛋糕。陸承謙吹完蠟燭，沒多久就不見人影。你在安靜的角落找到他。"], [T, "外面太熱鬧了。"], [H, "那我也先走，不吵你。"], [T, "妳不算在「外面」裡。"]],
        p: [["在他旁邊坐下", [[N, "你們聽著遠處的笑聲，安靜地坐了一會兒。"], [T, "這樣就很好。"]]], ["生日快樂。就這一句，說完了。", [[T, "今天聽了很多句。"], [T, "這句，我會記得。"]]]] },
      close: { bg: "cinema", l: [[N, "陸承謙把一本翻舊的劇本遞給你，封面的日期是出道那一年。"], [T, "我的第一部戲。那天也是我生日，沒有人知道。"], [H, "你沒有說？"], [T, "我只有一句台詞。怕說了，別人以為我想多要一句。"], [N, "他指著用鉛筆圈了好幾圈的那一行。"]],
        p: [["那句台詞，可以演給我看嗎？", [[T, "「路上小心，早點回來。」"], [N, "明明只有八個字，你卻聽得鼻子發酸。"]]], ["那今年，換我知道了。", [[T, "嗯。有一個人知道，就夠了。"]]]], love: "明年的今天，也留給我。" },
      again: { bg: "cinema", l: [[T, "今年我沒有躲起來。"], [H, "因為劇組沒準備蛋糕？"], [T, "因為知道妳會來。"]] } },
    jiangYiChen: {
      gift: "生日禮物！今天的開心直接破表！",
      first: { bg: "stage", l: [[N, "電視台後台貼滿了氣球，江以辰頂著一頂歪掉的紙皇冠朝你跑來。"], [T, "妳來了！壽星規定，今天見到我的人都要說一句好話！"], [H, "一定要嗎？"], [T, "一定！我已經收集四十七句了！"]],
        p: [["你今天的皇冠，歪得很帥。", [[T, "第四十八句！等等，歪掉也算稱讚嗎？……算！"]]], ["你每次上台，都讓人覺得明天會更好。", [[N, "他愣了一下，伸手把皇冠拉低，遮住了耳朵。"], [T, "……犯規。這句我要放第一名。"]]]] },
      close: { bg: "stage", l: [[N, "生日直播結束，江以辰關掉鏡頭，整個人趴在桌上。"], [T, "我小時候以為，長大以後過生日會比較不寂寞。"], [H, "今天有好多人陪你過耶。"], [T, "對啊，所以我很開心，真的！……只是鏡頭一關，房間就變得好大。"]],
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

  function playScene(k, e, open, love, done) {
    const who = k !== "boss" ? k : known("guTingYu") ? "guTingYu" : null; enterScene(e.bg, who, "scene", null);
    const tail = () => { const fx = { stress: e.p ? -5 : -3 }; applyEffects(fx, {}); return [...(love ? [{ speaker: nm(k), text: love }] : []), { speaker: "系統", text: `（${formatEffectsText(fx, 0, {})}）` }]; };
    const end = () => { if (locState.open) locLeave(); renderTopBar(); done(); }, opt = { npc: who, hideFx: true }, L = [...open, ...lines(k, e.l)];
    if (!e.p) { showDialogue([...L, ...tail()], null, end, opt); return; }
    showDialogue(L, e.p.map(([text, r]) => { const c = { text, effects: {}, affection: {}, after: [] }; c.onPick = () => { c.after = [...lines(k, r), ...tail()]; return ""; }; return c; }), end, opt);
  }
  function playBirthday(k, w, done) {   // 角色的生日（女主角已答應邀約）
    const L = log(), y = yearOfW(w); if (L.includes(`${k}_y${y}`)) { done(); return; }
    const v = selfVer(k); L.push(`${k}_y${y}`, `${k}_${v}`);
    playScene(k, BDAY[k][v], [{ speaker: "🎂 生日", text: `${B[k][0]} 月 ${B[k][1]} 日，${nm(k)}的生日。` }], v === "close" && dating(k) ? BDAY[k].close.love : "", done);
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
    showDialogue(open, null, () => playScene(host, (host === "boss" ? BD_BOSS : BD2[host].hero)[v], [], "", done), { hideFx: true });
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
      const w = state.week - 1, q = [], fin = () => weekStart(state.week, () => { renderTopBar(); done(); });
      if (!state.ended) { if (heroDay(w) >= 0) q.push((d) => playHero(w, d)); plans().filter((p) => p.w === w && p.t === "self").forEach((p) => q.push((d) => playBirthday(p.k, w, d))); }
      const step = () => { const f = q.shift(); if (f) f(step); else fin(); }; step();
    });
  };
  window.birthdayGiftLine = (k) => BDAY[k] && inWeek(...B[k], state.week) >= 0 ? BDAY[k].gift : "";
  const _gift = window.applyGiftReaction;
  window.applyGiftReaction = function (s, ss, ch) { const r = _gift.apply(this, arguments), x = window.birthdayGiftLine(ch); return x && r && r.line ? { ...r, line: r.line + x } : r; };
  window.Birthdays = { BDAY, BD2, BD_BOSS, playBirthday, playHero, ofWeek, weekStart, heroHost, wishOf, selfVer, heroVer };
}
})();
