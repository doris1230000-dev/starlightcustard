// ===== 《星光卡士達》頒獎典禮、存檔相容、多日通告與結算閉環模組 =====
// 註：好感度與內部數值皆在背景判定，UI 不顯示具體好感數字

const STAT_CAPS = {
  acting: 100,
  singing: 100,
  charm: 100,
  beauty: 100,
  stamina: 100,
  fame: 120,
  stress: 100,
  affection: 100
};

// 每年 4 個頒獎典禮週次設定（以 52 週／年推算，支援自訂）
const ANNUAL_AWARD_CEREMONY_CONFIG = {
  weeksPerYear: 52,
  yearSlots: [
    { slot: 1, weekInYear: 12, label: "春季星光大賞", category: "ad" },
    { slot: 2, weekInYear: 24, label: "夏日音樂盛典", category: "music" },
    { slot: 3, weekInYear: 36, label: "秋影戲劇獎", category: "drama" },
    { slot: 4, weekInYear: 48, label: "年度星光天后典禮", category: "all_around" }
  ],
  finalSummaryWeek: 156
};

// ===== 作品／代表作彙整（供入圍、得獎與頒獎彈窗顯示） =====
function getWrappedWorksSummary(state) {
  const contracts = Array.isArray(state?.activeContracts) ? state.activeContracts : [];
  const wrapped = contracts.filter((c) => c.status === "wrapped");

  const byType = { ad: 0, music: 0, drama: 0, movie: 0 };
  const titlesByType = { ad: [], music: [], drama: [], movie: [], screen: [], all: [] };
  let bigJobsWrapped = 0;

  for (const c of wrapped) {
    const jt = c.jobType || "ad";
    if (jt in byType) byType[jt] += 1;
    if (c.name) {
      if (titlesByType[jt]) titlesByType[jt].push(c.name);
      if (jt === "drama" || jt === "movie") titlesByType.screen.push(c.name);
      titlesByType.all.push(c.name);
    }
    if (String(c.jobId || "").startsWith("big_job_")) bigJobsWrapped += 1;
  }

  const counts = state?.jobCounts || {};
  const ad = Math.max(byType.ad, counts.ad || 0);
  const music = Math.max(byType.music, counts.music || 0);
  const drama = Math.max(byType.drama, counts.drama || 0);
  const movie = Math.max(byType.movie, counts.movie || 0);
  const screen = Math.max(drama + movie, (counts.drama || 0) + (counts.movie || 0));
  const total = Math.max(wrapped.length, counts.total || 0);

  const distinctCategories = ["ad", "music", "drama", "movie"].filter(
    (k) => (byType[k] || 0) > 0 || (counts[k] || 0) > 0
  ).length;

  return {
    ad,
    music,
    drama,
    movie,
    screen,
    total,
    bigJobsWrapped,
    distinctCategories,
    wrappedTitles: [...new Set(titlesByType.all)],
    titlesByType: {
      ad: [...new Set(titlesByType.ad)],
      music: [...new Set(titlesByType.music)],
      drama: [...new Set(titlesByType.drama)],
      movie: [...new Set(titlesByType.movie)],
      screen: [...new Set(titlesByType.screen)]
    }
  };
}

// 四大獎項：區分「入圍條件（nominationCheck）」與「得獎條件（winCheck）」並附帶代表作清單
const MAJOR_AWARDS_CRITERIA = [
  {
    id: "award_best_ad",
    name: "最佳廣告代言獎",
    slot: 1,
    nominationCheck: (state, works) => {
      const s = state.stats || {};
      return (s.charm || 0) >= 20 && (s.fame || 0) >= 15 && works.ad >= 2;
    },
    winCheck: (state, works) => {
      const s = state.stats || {};
      return (
        (s.charm || 0) >= 35 &&
        (s.fame || 0) >= 30 &&
        works.ad >= 4 &&
        (s.stress || 0) <= 80
      );
    },
    getWorks: (works) => works.titlesByType.ad,
    reward: { charm: 3, fame: 6, money: 3500 }
  },
  {
    id: "award_best_music",
    name: "最佳音樂／唱片獎",
    slot: 2,
    nominationCheck: (state, works) => {
      const s = state.stats || {};
      return (s.singing || 0) >= 30 && works.music >= 2;
    },
    winCheck: (state, works) => {
      const s = state.stats || {};
      return (s.singing || 0) >= 48 && (s.fame || 0) >= 35 && works.music >= 4;
    },
    getWorks: (works) => works.titlesByType.music,
    reward: { singing: 4, fame: 7, money: 4500 }
  },
  {
    id: "award_best_acting",
    name: "最佳戲劇／電影獎",
    slot: 3,
    nominationCheck: (state, works) => {
      const s = state.stats || {};
      return (s.acting || 0) >= 30 && works.screen >= 2;
    },
    winCheck: (state, works) => {
      const s = state.stats || {};
      return (
        (s.acting || 0) >= 48 &&
        (s.charm || 0) >= 35 &&
        works.screen >= 4
      );
    },
    getWorks: (works) => works.titlesByType.screen,
    reward: { acting: 4, charm: 2, fame: 8, money: 6000 }
  },
  {
    id: "award_starlight_queen",
    name: "年度星光天后獎",
    slot: 4,
    nominationCheck: (state, works) => {
      const s = state.stats || {};
      return (s.fame || 0) >= 55 && works.total >= 8 && works.distinctCategories >= 2;
    },
    winCheck: (state, works) => {
      const s = state.stats || {};
      return (
        (s.fame || 0) >= 75 &&
        (s.acting || 0) >= 40 &&
        (s.singing || 0) >= 40 &&
        (s.charm || 0) >= 40 &&
        (s.stress || 0) <= 75 &&
        works.total >= 12 &&
        works.distinctCategories >= 3
      );
    },
    getWorks: (works) => works.wrappedTitles,
    reward: { fame: 10, money: 9000 }
  }
];

// ===== 1. 數值封頂守衛 =====
function clampValue(val, min, max) {
  const num = Number.isFinite(val) ? val : min;
  return Math.max(min, Math.min(max, num));
}

function enforceStatCaps(state) {
  if (!state.stats) state.stats = {};
  for (const [key, max] of Object.entries(STAT_CAPS)) {
    if (key === "affection") continue;
    if (typeof state.stats[key] === "number") {
      state.stats[key] = clampValue(state.stats[key], 0, max);
    }
  }
  if (state.affection && typeof state.affection === "object") {
    for (const [charId, val] of Object.entries(state.affection)) {
      state.affection[charId] = clampValue(val, 0, STAT_CAPS.affection);
    }
  }
}

// ===== 2. 存檔相容與多槽位／JSON 匯出匯入 =====
function normalizeState(rawState = {}) {
  const state = { ...rawState };
  state.week = clampValue(state.week || 1, 1, 999);
  state.money = Number.isFinite(state.money) ? state.money : 5000;
  state.stats = {
    acting: 0,
    singing: 0,
    charm: 0,
    beauty: 0,
    stamina: 0,
    fame: 0,
    stress: 0,
    ...(state.stats || {})
  };
  state.affection = {
    shenYao: 0,
    guTingYu: 0,
    linMoLi: 0,
    aBao: 0,
    ...(state.affection || {})
  };
  state.home = {
    bag: {},
    wardrobe: ["outfit_daily_sweet"],
    equippedOutfitId: "outfit_daily_sweet",
    ...(state.home || {})
  };
  state.mallWeeklyLimits = {
    week: state.week,
    boughtGiftCount: 0,
    boughtOutfitCount: 0,
    ...(state.mallWeeklyLimits || {})
  };
  state.romanceGuards = {
    lastDateCharId: null,
    consecutiveDates: 0,
    rejectedWeeks: { shenYao: -99, guTingYu: -99 },
    reconciled: { shenYao: false, guTingYu: false },
    ...(state.romanceGuards || {})
  };
  state.jobCounts = {
    ad: 0,
    music: 0,
    drama: 0,
    movie: 0,
    total: 0,
    ...(state.jobCounts || {})
  };
  state.activeContracts = Array.isArray(state.activeContracts) ? state.activeContracts : [];
  state.unlockedAchievements = Array.isArray(state.unlockedAchievements) ? state.unlockedAchievements : [];
  state.earnedAwards = Array.isArray(state.earnedAwards) ? state.earnedAwards : [];
  state.awardHistory = Array.isArray(state.awardHistory) ? state.awardHistory : [];
  state.clues = Array.isArray(state.clues) ? state.clues : [];
  state.weeklySchedule =
    Array.isArray(state.weeklySchedule) && state.weeklySchedule.length === 7
      ? state.weeklySchedule
      : Array(7).fill(null);

  enforceStatCaps(state);
  return state;
}

const SAVE_SLOT_PREFIX = "starlight_custard_slot_";

function saveToSlot(slotIndex, state) {
  const normalized = normalizeState(state);
  localStorage.setItem(`${SAVE_SLOT_PREFIX}${slotIndex}`, JSON.stringify(normalized));
  return { ok: true, slot: slotIndex, savedAt: new Date().toISOString() };
}

function loadFromSlot(slotIndex) {
  const raw = localStorage.getItem(`${SAVE_SLOT_PREFIX}${slotIndex}`);
  if (!raw) return null;
  try {
    return normalizeState(JSON.parse(raw));
  } catch {
    return null;
  }
}

function exportSaveJSON(state) {
  return JSON.stringify(normalizeState(state), null, 2);
}

function importSaveJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  return normalizeState(parsed);
}

// ===== 3. 多日／連續通告狀態機（已接洽 → 拍攝中 → 殺青結算） =====
function acceptJobContract(state, job) {
  normalizeState(state);
  const exists = state.activeContracts.find(
    (c) => c.jobId === job.id && c.status !== "wrapped"
  );
  if (exists) return { ok: false, reason: "該通告已在合約清單中。" };

  const contract = {
    contractId: `ct_${job.id}_${Date.now()}`,
    jobId: job.id,
    name: job.name,
    jobType: job.jobType || "ad",
    totalDays: job.durationDays || 1,
    remainingDays: job.durationDays || 1,
    rewardMoney: job.rewardMoney || 0,
    effects: job.effects || {},
    status: "negotiated" // negotiated | filming | wrapped
  };
  state.activeContracts.push(contract);
  return { ok: true, contract };
}

function tickActiveContractsOnDay(state, scheduledItem, logs = []) {
  normalizeState(state);
  if (!scheduledItem || scheduledItem.category !== "jobs") return;

  const contract = state.activeContracts.find(
    (c) => c.jobId === scheduledItem.id && c.status !== "wrapped"
  );
  if (!contract) return;

  contract.status = "filming";
  contract.remainingDays = Math.max(0, contract.remainingDays - 1);

  if (contract.remainingDays === 0) {
    contract.status = "wrapped";
    state.money += contract.rewardMoney;
    for (const [k, v] of Object.entries(contract.effects || {})) {
      if (k === "affection") continue;
      state.stats[k] = (state.stats[k] || 0) + v;
    }
    enforceStatCaps(state);

    // 【整合修改】jobCounts 由主程式殺青結算（recordCompletedJob）累加，這裡不重複計算
    contract.wrappedWeek = state.week;
    logs.push(`🎬 通告【${contract.name}】殺青結算完成！`);
  }
}

// 【整合修改】本作課表是 state.weekPlan（每格為行程 id："proj:<通告>"、"date:<約會>" 或課程 id），
// 規則不變：不複製約會、不複製已殺青的通告；另外補排進行中合約不足的天數。
function safeCopyPreviousWeekSchedule(state) {
  if (!Array.isArray(state.lastWeekSchedule) || state.lastWeekSchedule.length !== 7) return { ok: false, reason: "尚無上週課表。" };
  const activeJobIds = new Set(
    (state.activeContracts || [])
      .filter((c) => c.status !== "wrapped" && c.remainingDays > 0)
      .map((c) => c.jobId)
  );
  const isDate = (t) => String(t).startsWith("date:");
  const isJob = (t) => String(t).startsWith("proj:");
  const plan = state.lastWeekSchedule.map((item, i) => {
    const cur = state.weekPlan[i];
    if (isDate(cur)) return cur;                                   // 本週已約好的約會不覆蓋
    if (!item || isDate(item)) return isJob(cur) && activeJobIds.has(cur.slice(5)) ? cur : "rest_home";
    if (isJob(item) && !activeJobIds.has(item.slice(5))) return "rest_home";
    return item;
  });
  for (const c of state.activeContracts || []) {
    if (c.status === "wrapped") continue;
    const ap = (state.activeProjects || []).find((a) => a.id === c.jobId);
    if (!ap) continue;
    const need = Math.min(ap.daysPerWeek, c.remainingDays);
    let have = plan.filter((t) => t === "proj:" + c.jobId).length;
    for (let i = 0; i < 7 && have < need; i++) if (!isDate(plan[i]) && !isJob(plan[i])) { plan[i] = "proj:" + c.jobId; have++; }
  }
  state.weekPlan = plan;
  state.weeklySchedule = [...plan];
  return { ok: true, schedule: plan };
}

// ===== 4. 每年四場四大獎項頒獎典禮判定 =====
function getCeremonyForWeek(week, config = ANNUAL_AWARD_CEREMONY_CONFIG) {
  const { weeksPerYear, yearSlots } = config;
  const year = Math.ceil(week / weeksPerYear);
  const weekInYear = ((week - 1) % weeksPerYear) + 1;
  const slotConfig = yearSlots.find((s) => s.weekInYear === weekInYear);
  if (!slotConfig) return null;
  return { year, week, weekInYear, ...slotConfig };
}

function evaluateAwardCeremony(state, week, config = ANNUAL_AWARD_CEREMONY_CONFIG) {
  normalizeState(state);
  const ceremony = getCeremonyForWeek(week, config);
  if (!ceremony) return null;
  // 【整合修改】同一週只舉辦一次（年終結算也會呼叫本函式）
  const held = state.awardHistory.find((r) => r && r.week === week && Array.isArray(r.results));
  if (held) return held;

  const works = getWrappedWorksSummary(state);
  const results = [];

  // 【整合修改】每場典禮只頒對應主題的獎（award.slot 對應 yearSlots 的 slot）
  for (const award of MAJOR_AWARDS_CRITERIA.filter((a) => a.slot === ceremony.slot)) {
    const nominated = award.nominationCheck(state, works);
    const alreadyWon = state.earnedAwards.includes(award.id);
    // 【整合修改】獎項可重複獲得：每場典禮只要符合 winCheck 就得獎並發放獎勵
    const won = nominated && award.winCheck(state, works);
    const representativeWorks = typeof award.getWorks === "function" ? award.getWorks(works) : [];

    if (won) {
      if (!alreadyWon) state.earnedAwards.push(award.id);
      state.awardWinCounts = state.awardWinCounts || {};
      state.awardWinCounts[award.id] = (state.awardWinCounts[award.id] || 0) + 1;
      state.money += award.reward.money || 0;
      for (const [k, v] of Object.entries(award.reward)) {
        if (k === "money") continue;
        state.stats[k] = (state.stats[k] || 0) + v;
      }
      enforceStatCaps(state);
    }

    if (nominated || won) {
      results.push({
        awardId: award.id,
        name: award.name,
        slot: award.slot,
        nominated,
        won,
        alreadyWon,
        representativeWorks
      });
    }
  }

  const record = { ...ceremony, results, worksSummary: works };
  state.awardHistory.push(record);
  return record;
}

// ===== 5. 年終／第 156 週結局完整結算彙整 =====
function buildMilestoneSummary(state, week, config = ANNUAL_AWARD_CEREMONY_CONFIG) {   // 【整合修改】可傳入自訂週次
  normalizeState(state);
  const isFinal = week >= ANNUAL_AWARD_CEREMONY_CONFIG.finalSummaryWeek;
  const ceremony = evaluateAwardCeremony(state, week, config);
  const works = getWrappedWorksSummary(state);

  const romanceStatus = {
    shenYaoLocked: Boolean(state.romanceFlags?.shenYao_locked),
    guTingYuLocked: Boolean(state.romanceFlags?.guTingYu_locked),
    cooldownRemaining: {
      shenYao: Math.max(0, 6 - (week - (state.romanceGuards?.rejectedWeeks?.shenYao ?? -99))),
      guTingYu: Math.max(0, 6 - (week - (state.romanceGuards?.rejectedWeeks?.guTingYu ?? -99)))
    }
  };

  return {
    week,
    isFinal,
    ceremony,
    earnedAwards: [...state.earnedAwards],
    worksSummary: works,
    clueCount: state.clues.length,
    romanceStatus
  };
}

// ===== 6. 全檔清理：移除訓練／通告／自動巧遇的沈曜好感 =====
function sanitizeShenYaoAffectionSources(collections = []) {
  let cleanedCount = 0;
  const visit = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    const isBlockedSource =
      ["training", "jobs", "big_jobs", "encounter_auto"].includes(node.category) ||
      ["training", "jobs", "big_jobs", "encounter_auto"].includes(node.sourceType);

    if (isBlockedSource && node.affection && "shenYao" in node.affection) {
      delete node.affection.shenYao;
      cleanedCount += 1;
    }
    if (
      isBlockedSource &&
      node.internalEffects?.affection &&
      "shenYao" in node.internalEffects.affection
    ) {
      delete node.internalEffects.affection.shenYao;
      cleanedCount += 1;
    }
    for (const val of Object.values(node)) visit(val);
  };

  collections.forEach(visit);
  return cleanedCount;
}


/* =====================================================================
 * 主流程接線（《星光卡士達》index.html 專用）
 * 本檔需在主程式之後載入；以下把模組函式接進遊戲：
 *   讀檔／新局／匯入 → normalizeGameState（內含 normalizeState + enforceStatCaps）
 *   接通告 → acceptJobContract；每日結算 → tickActiveContractsOnDay
 *   複製上週 → safeCopyPreviousWeekSchedule
 *   週末 → evaluateAwardCeremony；第 52／104／156 週 → buildMilestoneSummary
 *   啟動與載入 → sanitizeShenYaoAffectionSources
 * ===================================================================== */
(function () {
  "use strict";
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CFG = ANNUAL_AWARD_CEREMONY_CONFIG;
  const MILESTONE_WEEKS = [52, 104, 156];   // 一年 52 週：每年年終（第 156 週即最終結算）
  const yearOfWeek = (w) => Math.ceil(w / CFG.weeksPerYear);

  /* ---------- 資料表對應：本作實際的資料名稱 ---------- */
  window.BIG_JOBS_DATA = PROJECTS_DATA.filter((p) => String(p.id).startsWith("proj_"));   // 長期大通告
  window.MAP_JOBS_DATA = typeof COMBINED_JOBS_CATALOG !== "undefined" ? COMBINED_JOBS_CATALOG : EXTRA_20_JOBS_DATA;   // 大地圖每月通告（jobs_combined_pack.js）
  window.EVENTS_DATA = SCHEDULE_ENCOUNTER_RULES;                                            // 行程自動巧遇

  // 本作資料沒有 category 欄位，先標上來源（不動通告的入場門檻 req）
  const SKIP_TAG = new Set(["req", "requirement", "affection", "effects", "internalEffects", "reward", "stats", "lines", "introLines", "dayLines"]);
  function tagSource(node, type, depth = 0) {
    if (!node || typeof node !== "object" || depth > 6) return;
    if (Array.isArray(node)) { node.forEach((n) => tagSource(n, type, depth + 1)); return; }
    node.sourceType = type;
    // 不進入數值表本身（affection／effects 等），避免把標記寫成角色或數值
    for (const [k, v] of Object.entries(node)) if (!SKIP_TAG.has(k) && v && typeof v === "object") tagSource(v, type, depth + 1);
  }
  function sanitizeAll() {
    tagSource(SCHEDULES_DATA.training, "training");
    tagSource(SCHEDULES_DATA.jobs, "jobs");
    tagSource(BIG_JOBS_DATA, "big_jobs");
    tagSource(MAP_JOBS_DATA, "jobs");
    tagSource(PROJECTS_DATA.filter((p) => !String(p.id).startsWith("proj_")), "jobs");
    tagSource(EVENTS_DATA, "encounter_auto");
    return sanitizeShenYaoAffectionSources([SCHEDULES_DATA, BIG_JOBS_DATA, MAP_JOBS_DATA, EVENTS_DATA, PROJECTS_DATA]);
  }

  /* ---------- 存檔正規化（模組 normalizeState ＋本作欄位） ---------- */
  const workTitle = (p) => (p.completion && p.completion.masterpiece) || String(p.name).replace(/^【.*?】/, "");
  function migrateContracts(s) {
    for (const ap of s.activeProjects) {                  // 舊存檔：進行中的通告補上合約
      const p = getProject(ap.id); if (!p) continue;
      if (!s.activeContracts.some((c) => c.jobId === ap.id && c.status !== "wrapped"))
        s.activeContracts.push({ contractId: `ct_${ap.id}_m${ap.acceptedWeek || 0}`, jobId: ap.id, name: workTitle(p), jobType: p.jobType,
          totalDays: p.totalDays, remainingDays: Math.max(0, p.totalDays - (ap.completedDays || 0)), rewardMoney: 0, effects: {},
          status: ap.completedDays ? "filming" : "negotiated" });
    }
    for (const cp of s.completedProjects) {               // 舊存檔：殺青紀錄補上 wrapped 合約（代表作名稱）
      const p = getProject(cp.id); if (!p) continue;
      if (!s.activeContracts.some((c) => c.jobId === cp.id && c.status === "wrapped" && c.wrappedWeek === cp.week))
        s.activeContracts.push({ contractId: `ct_${cp.id}_w${cp.week}`, jobId: cp.id, name: cp.masterpiece || workTitle(p), jobType: p.jobType,
          totalDays: p.totalDays, remainingDays: 0, rewardMoney: 0, effects: {}, status: "wrapped", wrappedWeek: cp.week });
    }
  }
  function normalizeGameState(raw) {
    const base = createInitialState(raw && raw.heroName, raw && raw.birthMonth, raw && raw.birthDay);
    const s = normalizeState({ ...base, ...(raw || {}), stats: { ...base.stats, ...((raw && raw.stats) || {}) } });
    for (const k of ["seenEvents", "scheduledDates", "activeProjects", "completedProjects", "metCharacters", "giftHistory", "unlockedWrapCgs", "milestonesShown"])
      if (!Array.isArray(s[k])) s[k] = [];
    if (!Array.isArray(s.weekPlan) || s.weekPlan.length !== 7) s.weekPlan = Array(7).fill("rest_home");
    for (const k of ["giftInventory", "futurePlans", "planHistory", "relationships", "ceremonySlots", "hidden"]) s[k] = s[k] || {};
    s.maxWeeks = s.maxWeeks || CFG.finalSummaryWeek;
    s.awardHistory = s.awardHistory.filter((r) => r && Array.isArray(r.results));   // 舊格式紀錄不再使用
    normalizeProgressState(s);
    migrateContracts(s);
    enforceStatCaps(s);
    return s;
  }

  /* ---------- 典禮週次（每年 4 場，可自訂） ---------- */
  function slotWeeksFor(s, year) {
    const c = s.ceremonySlots && s.ceremonySlots[year];
    return Array.isArray(c) && c.length === 4 ? c : CFG.yearSlots.map((x) => x.weekInYear);
  }
  function configForWeek(s, week) {
    const weeks = slotWeeksFor(s, yearOfWeek(week));
    return { ...CFG, yearSlots: CFG.yearSlots.map((x, i) => ({ ...x, weekInYear: weeks[i] })) };
  }

  /* ---------- 樣式與彈窗 ---------- */
  const css = document.createElement("style");
  css.textContent = `
    .aw-modal:not([hidden]){position:fixed;inset:0;z-index:130;background:rgba(20,10,5,.78);display:flex;align-items:center;justify-content:center;padding:12px}
    .aw-box{width:min(560px,100%);max-height:94dvh;overflow-y:auto;background:#fbf2df;border:4px solid #9a6a3c;border-radius:20px;padding:16px;box-shadow:0 12px 34px rgba(0,0,0,.5)}
    .aw-box h3{margin:0 0 4px;text-align:center;font-size:22px}
    .aw-sub{text-align:center;color:var(--muted);font-size:14px;margin-bottom:12px}
    .aw-card{background:#fffaf0;border:2px solid #d8bd8f;border-radius:14px;padding:10px 12px;margin-bottom:8px}
    .aw-card.won{border-color:var(--gold);background:#fff4d2;box-shadow:0 0 0 2px var(--gold-soft)}
    .aw-card.miss{opacity:.75}
    .aw-row{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:800}
    .aw-tag{font-size:12px;padding:2px 8px;border-radius:999px;background:#efe0c4;white-space:nowrap}
    .aw-card.won .aw-tag{background:var(--gold);color:#fff}
    .aw-works{font-size:13px;margin-top:4px}
    .aw-sec{font-weight:900;margin:12px 0 6px}
    .aw-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
    .aw-num{background:#fffaf0;border:2px solid #d8bd8f;border-radius:12px;padding:8px;text-align:center}
    .aw-num b{display:block;font-size:22px}.aw-num small{color:var(--muted)}
    .aw-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:12px;flex-wrap:wrap}
    .memo-year{display:grid;grid-template-columns:64px repeat(4,minmax(0,1fr));gap:6px;align-items:center;margin-bottom:6px}
    .memo-year input{width:100%;font-size:16px;padding:6px;border:2px solid #d8bd8f;border-radius:8px;text-align:center}
    .memo-head{display:grid;grid-template-columns:64px repeat(4,minmax(0,1fr));gap:6px;font-size:11px;color:var(--muted);text-align:center}
    .slot-row{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
    .slot-row span{font-size:13px;color:var(--muted)}
    #memo-json{width:100%;min-height:110px;font-size:12px;font-family:monospace;border:2px solid #d8bd8f;border-radius:8px;padding:6px}
    .memo-msg{font-size:13px;color:var(--ok);min-height:1em;text-align:center}`;
  document.head.appendChild(css);
  const host = document.createElement("div");
  host.innerHTML = `<div class="aw-modal" id="award-modal" hidden><div class="aw-box" id="award-box"></div></div>
    <div class="aw-modal" id="memo-modal" hidden><div class="aw-box" id="memo-box"></div></div>`;
  document.body.appendChild(host);

  const queue = [];
  function pushPopup(html) { queue.push(html); if (byId("award-modal").hidden) nextPopup(); }
  function nextPopup() {
    const html = queue.shift();
    if (!html) { byId("award-modal").hidden = true; return; }
    byId("award-box").innerHTML = html + `<div class="aw-actions"><button onclick="awardNext()">${queue.length ? "下一頁 ▶" : "關閉"}</button></div>`;
    byId("award-modal").hidden = false; byId("award-box").scrollTop = 0;
  }
  window.awardNext = nextPopup;

  const TYPE_WORD = { award_best_ad: "廣告", award_best_music: "音樂", award_best_acting: "戲劇／電影", award_starlight_queen: "" };
  function worksLine(r, works) {
    const list = r.representativeWorks || [];
    if (list.length) return `<div class="aw-works">🎞️ 代表作：${list.slice(-4).map((t) => `《${esc(t)}》`).join("、")}</div>`;
    const n = { award_best_ad: works.ad, award_best_music: works.music, award_best_acting: works.screen, award_starlight_queen: works.total }[r.awardId] || 0;
    return `<div class="aw-works">🎞️ 代表作：已完成 ${n} 部${TYPE_WORD[r.awardId] || ""}作品（舊存檔未記錄作品名稱）</div>`;
  }
  function ceremonyHtml(c) {
    const crit = Object.fromEntries(MAJOR_AWARDS_CRITERIA.map((a) => [a.id, a]));
    const cards = c.results.length ? c.results.map((r) => {
      const reward = r.won ? `<div class="aw-works">🎁 ${esc((({ money = 0, ...rest }) => formatEffectsText(rest, money))(crit[r.awardId].reward))}</div>` : "";
      return `<div class="aw-card ${r.won ? "won" : ""}"><div class="aw-row"><span>${esc(r.name)}</span><span class="aw-tag">${r.won ? (r.alreadyWon ? "🏆 再度得獎" : "🏆 得獎") : "✨ 入圍"}</span></div>${worksLine(r, c.worksSummary)}${reward}</div>`;
    }).join("") : `<div class="aw-card miss">本場頒發「${esc((MAJOR_AWARDS_CRITERIA.find((a) => a.slot === c.slot) || {}).name || "")}」，這次沒有入圍。多累積殺青作品與實力，明年再挑戰！</div>`;
    return `<h3>🏆 ${esc(c.label)}</h3><div class="aw-sub">第 ${c.year} 年・第 ${c.slot} 場頒獎典禮（第 ${c.week} 週）</div>${cards}`;
  }

  // 戀愛狀態：只顯示鎖定與冷卻，不顯示好感
  function deriveRomanceFlags(s) {
    s.romanceFlags = s.romanceFlags || {};
    for (const ch of ["shenYao", "guTingYu"]) s.romanceFlags[ch + "_locked"] = ((s.relationships || {})[ch] || {}).status === "dating";
    const g = s.romanceGuards || {}; g.rejectedWeeks = g.rejectedWeeks || {};
    for (const ch of ["shenYao", "guTingYu"]) {
      const r = (s.relationships || {})[ch];
      if (r && typeof r.confessionRejectedAtWeek === "number") g.rejectedWeeks[ch] = Math.max(g.rejectedWeeks[ch] ?? -99, r.confessionRejectedAtWeek);
    }
  }
  function romanceRows(m) {
    const rs = m.romanceStatus, anyLocked = rs.shenYaoLocked || rs.guTingYuLocked;
    return [["shenYao", rs.shenYaoLocked], ["guTingYu", rs.guTingYuLocked]].map(([ch, locked]) => {
      const cd = rs.cooldownRemaining[ch];
      const zh = window.formatUiStatusText || ((k, x) => x);
      const text = locked ? "💞 " + zh("locked", "交往中") : anyLocked ? "🔒 " + zh("locked", "其他路線") : cd > 0 ? "⏳ " + zh("cooldown", `還要 ${cd} 週`) : "🌙 " + zh("romance", "關係尚未確定");
      return `<div class="aw-card"><div class="aw-row"><span>${esc(CHARACTERS_META[ch].name)}</span><span class="aw-tag">${text}</span></div></div>`;
    }).join("");
  }
  function milestoneHtml(m) {
    const year = Math.min(3, yearOfWeek(m.week));
    const recs = state.awardHistory.filter((r) => Array.isArray(r.results) && (m.isFinal || r.year === year));
    const flat = recs.flatMap((r) => r.results.map((x) => ({ ...x, label: r.label, week: r.week, worksSummary: r.worksSummary })));
    const wins = flat.filter((x) => x.won), noms = flat.filter((x) => !x.won);
    const card = (x) => `<div class="aw-card ${x.won ? "won" : ""}"><div class="aw-row"><span>${esc(x.name)}</span><span class="aw-tag">${esc(x.label)}・第 ${x.week} 週</span></div>${worksLine(x, x.worksSummary)}</div>`;
    const w = m.worksSummary, clueTotal = typeof CLUES_DATA !== "undefined" ? CLUES_DATA.length : 0;
    return `<h3>📜 ${m.isFinal ? "三年星途・最終結算" : `第 ${year} 年・年終結算`}</h3><div class="aw-sub">第 ${m.week} 週・${esc(state.heroName)}</div>
      <div class="aw-grid"><div class="aw-num"><b>${wins.length}</b><small>得獎</small></div><div class="aw-num"><b>${noms.length}</b><small>入圍</small></div><div class="aw-num"><b>${m.clueCount}/${clueTotal}</b><small>線索</small></div></div>
      <div class="aw-sec">🏆 得獎名單</div>${wins.length ? wins.map(card).join("") : `<div class="aw-card miss">這段期間沒有得獎。</div>`}
      <div class="aw-sec">✨ 入圍名單</div>${noms.length ? noms.map(card).join("") : `<div class="aw-card miss">沒有其他入圍紀錄。</div>`}
      <div class="aw-sec">🎬 殺青作品（共 ${w.total} 部）</div>
      <div class="aw-card"><div class="aw-works">廣告 ${w.ad}・音樂 ${w.music}・戲劇／電影 ${w.screen}・大通告 ${w.bigJobsWrapped}</div>
        ${w.wrappedTitles.length ? `<div class="aw-works">${w.wrappedTitles.slice(-6).map((t) => `《${esc(t)}》`).join("、")}</div>` : ""}</div>
      <div class="aw-sec">💞 戀愛狀態</div>${romanceRows(m)}
      <div class="aw-sec">🤝 摯友情誼</div>${bestieRows()}${m.isFinal ? finalEndingHtml(m) : ""}`;
  }
  // 摯友線（林茉莉、阿寶）：只顯示文字狀態，不顯示好感數字
  function bestieRows() {
    const flags = state.bestieFlags || {};
    return [["linMoLi", "linMoLi_bestie_locked"], ["aBao", "aBao_bestie_locked"]].map(([ch, f]) => {
      const deep = flags[f] || (state.affection[ch] || 0) >= 55;
      const zh = window.formatUiStatusText || ((k, x) => x);
      return `<div class="aw-card"><div class="aw-row"><span>${esc(CHARACTERS_META[ch].name)}</span><span class="aw-tag">${deep ? "🤝 " + zh("bestie", "情誼深厚") : "🌱 " + zh("bestie", "持續累積中")}</span></div></div>`;
    }).join("");
  }
  // 第 156 週最終結算：讀 evaluateFinalRelationshipAndEnding
  function finalEndingHtml(m) {
    if (typeof window.finalEndingDetail !== "function") return "";
    const r = window.finalEndingDetail(m);
    const hero = (t) => esc(String(t).replace(/夏雨澄/g, state.heroName));
    const card = (label, d, won) => `<div class="aw-card ${won ? "won" : ""}"><div class="aw-row"><span>${label}</span><span class="aw-tag">${hero(d.title)}</span></div>
      <div class="aw-works"><b>${hero(d.subtitle)}</b></div><div class="aw-works">${hero(d.description)}</div></div>`;
    const none = { title: "專注舞台", subtitle: "把心思留給了星光", description: "這三年，夏雨澄把心思都留給了舞台。愛情或許還在下一個轉角等著。" };
    return `<div class="aw-sec">🎬 結局</div>${card("🌟 星途評價", r.careerDetail, true)}${card("💞 感情結局", r.romanceDetail || none)}${r.bestieDetails.map((d) => card("🤝 摯友結局", d)).join("")}`;
  }
  function showMilestone(week) {
    if (state.milestonesShown.includes(week)) return;
    state.milestonesShown.push(week);
    deriveRomanceFlags(state);
    pushPopup(milestoneHtml(buildMilestoneSummary(state, week, configForWeek(state, week))));
  }

  /* ---------- 製作人備忘：典禮週次、3 槽位存檔、JSON 匯出入 ---------- */
  function slotInfo(n) {
    try { const raw = localStorage.getItem(`${SAVE_SLOT_PREFIX}${n}`); if (!raw) return null; const s = JSON.parse(raw); return `${s.heroName || "?"}・第 ${s.week || 1} 週・$${(s.money || 0).toLocaleString()}`; }
    catch (e) { return null; }
  }
  function renderMemo(msg = "") {
    const head = `<div class="memo-head"><span></span>${CFG.yearSlots.map((x) => `<span>${esc(x.label)}</span>`).join("")}</div>`;
    const years = [1, 2, 3].map((y) => `<div class="memo-year"><b>第 ${y} 年</b>${slotWeeksFor(state, y).map((v, i) =>
      `<input type="number" min="1" max="${CFG.weeksPerYear}" id="cs-${y}-${i}" value="${v}" aria-label="第 ${y} 年 ${esc(CFG.yearSlots[i].label)} 週次">`).join("")}</div>`).join("");
    const slots = [1, 2, 3].map((n) => { const info = slotInfo(n);
      return `<div class="aw-card slot-row"><b>槽位 ${n}</b><span>${info ? esc(info) : "（空）"}</span><span style="display:flex;gap:6px">
        <button onclick="memoSaveSlot(${n})">💾 存入</button><button ${info ? "" : "disabled"} onclick="memoLoadSlot(${n})">📂 讀取</button>
        <button class="ghost" ${info ? "" : "disabled"} onclick="memoClearSlot(${n})">✕</button></span></div>`; }).join("");
    byId("memo-box").innerHTML = `<h3>📝 製作人備忘</h3><div class="aw-sub">設定・頒獎典禮週次・存檔工具</div><div class="memo-msg" id="memo-msg">${esc(msg)}</div>
      <div class="aw-sec">🏆 每年 4 場頒獎典禮（年內第幾週，1–${CFG.weeksPerYear}）</div>${head}${years}
      <div class="aw-actions"><button class="ghost" onclick="memoResetSlots()">恢復預設</button><button onclick="memoSaveCeremony()">儲存典禮週次</button></div>
      <div class="aw-sec">🗂️ 3 槽位存檔</div>${slots}
      <div class="aw-sec">📤 JSON 匯出／匯入（測試用）</div>
      <textarea id="memo-json" placeholder="按「匯出」產生目前進度的 JSON；或貼上 JSON 後按「匯入」。"></textarea>
      <div class="aw-actions"><button class="ghost" onclick="memoExport()">匯出</button><button class="ghost" onclick="memoCopy()">複製</button>
        <button class="ghost" onclick="memoDownload()">下載 .json</button>
        <label class="ghost" style="cursor:pointer;padding:6px 10px;border:2px solid #d8bd8f;border-radius:10px">選擇檔案<input type="file" accept=".json,application/json" hidden onchange="memoFile(this)"></label>
        <button onclick="memoImport()">匯入</button></div>
      <div class="aw-actions"><button onclick="closeMemo()">關閉</button></div>`;
  }
  const memoMsg = (t) => { const el = byId("memo-msg"); if (el) el.textContent = t; };
  Object.assign(window, {
    openMemo() { renderMemo(); byId("memo-modal").hidden = false; },
    closeMemo() { byId("memo-modal").hidden = true; },
    memoSaveCeremony() {
      for (const y of [1, 2, 3]) {
        const v = [0, 1, 2, 3].map((i) => Math.max(1, Math.min(CFG.weeksPerYear, Math.round(Number(byId(`cs-${y}-${i}`).value) || 1))));
        if (new Set(v).size !== 4) { memoMsg(`第 ${y} 年的 4 場典禮週次不能重複。`); return; }
        state.ceremonySlots[y] = v;
      }
      saveGame(false); renderMemo("已儲存典禮週次。已舉辦過的典禮不會重辦。");
    },
    memoResetSlots() { state.ceremonySlots = {}; saveGame(false); renderMemo("已恢復預設週次。"); },
    memoSaveSlot(n) { try { saveToSlot(n, state); renderMemo(`已存入槽位 ${n}。`); } catch (e) { memoMsg("存檔失敗：瀏覽器不允許寫入本機儲存空間。"); } },
    memoLoadSlot(n) { let s = null; try { s = loadFromSlot(n); } catch (e) {} if (s) applyLoadedState(s, `讀取槽位 ${n}`); else memoMsg("槽位資料損毀，無法讀取。"); },
    memoClearSlot(n) { try { localStorage.removeItem(`${SAVE_SLOT_PREFIX}${n}`); } catch (e) {} renderMemo(`已清除槽位 ${n}。`); },
    memoExport() { byId("memo-json").value = exportSaveJSON(state); memoMsg("已匯出目前進度。"); },
    async memoCopy() {
      if (!byId("memo-json").value) memoExport();
      try { await navigator.clipboard.writeText(byId("memo-json").value); memoMsg("已複製到剪貼簿。"); }
      catch (e) { byId("memo-json").select(); memoMsg("無法自動複製，請手動全選文字框後複製。"); }
    },
    memoDownload() {
      if (!byId("memo-json").value) memoExport();
      try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([byId("memo-json").value], { type: "application/json" }));
        a.download = `starlight_custard_week${state.week}.json`; a.click(); memoMsg("已開始下載（若沒有反應，請改用「複製」）。"); }
      catch (e) { memoMsg("這個環境不允許下載，請改用「複製」。"); }
    },
    memoFile(input) { const f = input.files && input.files[0]; if (f) f.text().then((t) => { byId("memo-json").value = t; memoMsg("已讀入檔案，按「匯入」套用。"); }); },
    memoImport() {
      let s = null; try { s = importSaveJSON(byId("memo-json").value); } catch (e) { memoMsg("JSON 格式錯誤，無法匯入。"); return; }
      if (!s || !s.heroName) { memoMsg("這份資料不是《星光卡士達》的存檔。"); return; }
      applyLoadedState(s, "匯入 JSON");
    }
  });
  function applyLoadedState(obj, label) {
    clearRunnerTimer(); runnerState.running = false; byId("daily-runner").hidden = true;
    state = normalizeGameState(obj);
    sanitizeAll();
    if (state._curPlan || state.viewWeek) stashPlan();
    activeDialogueQueue = null; byId("dlg").hidden = true;
    locReset(); renderAll(); saveGame(false);
    renderMemo(`已${label}：${state.heroName}・第 ${state.week} 週。`);
  }
  const actions = document.querySelector("#menu-modal .top-actions");
  if (actions) { const b = document.createElement("button"); b.className = "ghost"; b.textContent = "📝 製作人備忘"; b.onclick = () => { closeMenu(); openMemo(); }; actions.appendChild(b); }

  /* ---------- 覆寫主流程 ---------- */
  const _loadGame = window.loadGame, _startNewGame = window.startNewGame, _resetGame = window.resetGame;
  window.loadGame = function (notify = true) { _loadGame(notify); state = normalizeGameState(state); sanitizeAll(); renderAll(); };
  window.startNewGame = function () {
    const ev = window.checkAndTriggerEvent; window.checkAndTriggerEvent = () => false;
    try { _startNewGame(); } finally { window.checkAndTriggerEvent = ev; }
    state = normalizeGameState(state); renderAll(); checkAndTriggerEvent();
  };
  window.resetGame = function () { _resetGame(); state = normalizeGameState(state); renderAll(); };

  window.acceptProject = function (id) {
    if (runnerState.running || activeDialogueQueue || state.ended) return;
    const p = getProject(id); if (!p) return;
    locClearNpc();
    const st = checkGigRequirement(p);
    if (!st.ok) { showDialogue([{ speaker: "系統", text: `尚未達到「${p.name}」的條件：${st.missing.join("、")}。` }]); return; }
    if (getActive(id)) return;
    if ((state.activeProjects || []).some((a) => getProject(a.id).location === p.location)) {
      showDialogue([{ speaker: "系統", text: "這個區域已經有進行中的通告，殺青後才能接下一個。" }]); return;
    }
    const n = locState.pick[id] ?? p.daysPerWeek.default;
    if (weeklyDaysTotal() + n > 7) { showDialogue([{ speaker: "系統", text: "每週排程已滿（合計不能超過 7 天），請先調降其他通告的每週天數。" }]); return; }
    // 酬勞與殺青效果仍由主程式逐日結算，合約只記錄進度（rewardMoney 0、effects 空）以免重複發放
    const r = acceptJobContract(state, { id, name: workTitle(p), jobType: p.jobType, durationDays: p.totalDays, rewardMoney: 0, effects: {} });
    if (!r.ok) { showDialogue([{ speaker: "系統", text: r.reason }]); return; }
    state.activeProjects.push({ id, completedDays: 0, daysPerWeek: n, acceptedWeek: state.week });
    delete locState.pick[id];
    autoScheduleProjects(); saveGame(false); renderTopBar();
    showDialogue([{ speaker: "簽約", text: fmtText(p.desc) },
      { speaker: "系統", text: `已接下「${p.name}」！總需求 ${p.totalDays} 天、每週 ${n} 天，預估 ${Math.ceil(p.totalDays / n)} 週殺青。已自動排入本週行程，可在「排程」中調整。` }]);
  };

  // 每日結算：通告實際推進一天（非 NG、非超量）才 tick 合約
  const _executeDay = window.executeDay;
  window.executeDay = function (idx) {
    const id = String(state.weekPlan[idx] || "");
    const pid = id.startsWith("proj:") ? id.slice(5) : null;
    const before = pid ? ((getActive(pid) || {}).completedDays ?? null) : null;
    const wrapsBefore = state.completedProjects.length;
    const r = _executeDay(idx);
    if (pid && before !== null) {
      const after = getActive(pid);
      const progressed = after ? after.completedDays > before : state.completedProjects.length > wrapsBefore;
      if (progressed) tickActiveContractsOnDay(state, { category: "jobs", id: pid }, runnerState.wraps || []);
      if (!after) {   // 已殺青：以主程式的代表作名稱為準
        const c = [...state.activeContracts].reverse().find((x) => x.jobId === pid);
        const cp = state.completedProjects[state.completedProjects.length - 1];
        if (c) { c.status = "wrapped"; c.remainingDays = 0; c.wrappedWeek = runnerState.completedWeek || state.week; if (cp && cp.id === pid && cp.masterpiece) c.name = cp.masterpiece; }
      }
    }
    enforceStatCaps(state);
    return r;
  };

  window.copyPreviousWeekSchedule = function () {
    if (runnerState.running) return;
    const r = safeCopyPreviousWeekSchedule(state);
    plannerMsg = r.ok ? "" : "尚無上週課表可複製。";
    renderPlanner(); renderStage(); saveGame(false);
  };

  // 週末：頒獎典禮與年終結算（取代舊的年度頒獎）
  window.checkAwardsAtWeekEnd = function (s, week, totalWeeks, logs) {
    const c = evaluateAwardCeremony(s, week, configForWeek(s, week));
    if (c) {
      const wins = c.results.filter((r) => r.won).map((r) => r.name), noms = c.results.filter((r) => !r.won).map((r) => r.name);
      logs.push(`🏆 ${c.label}：${wins.length ? "榮獲" + wins.join("、") : noms.length ? "入圍" + noms.join("、") : "這次沒有入圍"}`);
      pushPopup(ceremonyHtml(c));
    }
    if (MILESTONE_WEEKS.includes(week)) showMilestone(week);
  };
  const _checkEnding = window.checkEndingOrContinue;
  window.checkEndingOrContinue = function () {
    _checkEnding();
    if (state.ended && state.week > state.maxWeeks) showMilestone(CFG.finalSummaryWeek);
  };

  window.normalizeGameState = normalizeGameState;
  // 任何數值變動後立即套用上限（避免殺青、事件等加成超過上限）
  ["applyEffects", "applyInternalEffects"].forEach((fn) => {
    const orig = window[fn]; if (typeof orig !== "function") return;
    window[fn] = function () { const r = orig.apply(this, arguments); enforceStatCaps(state); return r; };
  });
  // 啟動：清理資料並正規化目前存檔
  sanitizeAll();
  state = normalizeGameState(state);
  renderAll();
})();
