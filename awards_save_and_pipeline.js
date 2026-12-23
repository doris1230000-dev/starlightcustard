// ===== 《星光卡士達》頒獎典禮、存檔相容、多日通告與結算閉環模組 =====
// 註：好感度與內部數值皆在背景判定，UI 不顯示具體好感數字

const STAT_CAPS = {
  // 六項能力沒有上限；知名度、壓力、好感維持各自的範圍
  acting: Infinity,
  singing: Infinity,
  charm: Infinity,
  etiquette: Infinity,
  eloquence: Infinity,
  wisdom: Infinity,
  beauty: 100,
  stamina: 100,
  fame: 200,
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
  const wrapped = contracts.filter((c) => c.status === "wrapped" && !c.renew);   // 續約不算新作品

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

  const again = (state?.completedProjects || []).filter((c) => c && c.renew).length;   // 續約只有廣告類
  const jc = state?.jobCounts || {}, counts = { ...jc, ad: Math.max(0, (jc.ad || 0) - again), total: Math.max(0, (jc.total || 0) - again) };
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
  const SKIP_TAG = new Set(["req", "requirement", "affection", "effects", "internalEffects", "reward", "stats", "lines", "introLines", "dayLines", "dayEffects", "completion", "pay"]);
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
          status: ap.completedDays ? "filming" : "negotiated", ...(ap.renew ? { renew: ap.renew } : {}) });
    }
    for (const cp of s.completedProjects) {               // 舊存檔：殺青紀錄補上 wrapped 合約（代表作名稱）
      const p = getProject(cp.id); if (!p) continue;
      if (!s.activeContracts.some((c) => c.jobId === cp.id && c.status === "wrapped" && c.wrappedWeek === cp.week))
        s.activeContracts.push({ contractId: `ct_${cp.id}_w${cp.week}`, jobId: cp.id, name: cp.masterpiece || workTitle(p), jobType: p.jobType,
          totalDays: p.totalDays, remainingDays: 0, rewardMoney: 0, effects: {}, status: "wrapped", wrappedWeek: cp.week, ...(cp.renew ? { renew: cp.renew } : {}) });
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
    #award-box .aw-actions{position:sticky;bottom:-16px;margin:10px -16px -16px;padding:10px 16px 14px;background:linear-gradient(rgba(251,242,223,0),#fbf2df 30%)}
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
    .memo-year input{width:100%;box-sizing:border-box;font-size:16px;letter-spacing:-.5px;padding:6px 2px;border:2px solid #d8bd8f;border-radius:8px;text-align:center}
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
      const deep = typeof window.isBestieDeep === "function" ? window.isBestieDeep(state, ch) : Boolean(flags[f]);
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
    return `<div class="aw-sec">🎬 結局</div>${card("🌟 星途評價", r.careerDetail, true)}${r.starDetail ? card("🎼 星光後記", r.starDetail) : ""}${r.romanceDetail ? card("💞 感情結局", r.romanceDetail) : ""}${r.bestieDetails.map((d) => card("🤝 摯友結局", d)).join("")}`;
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
    state = normalizeGameState(state); saveGame(false); renderAll(); checkAndTriggerEvent();
  };
  window.resetGame = function () {
    const ev = window.checkAndTriggerEvent; window.checkAndTriggerEvent = () => false;
    try { _resetGame(); } finally { window.checkAndTriggerEvent = ev; }
    state = normalizeGameState(state); saveGame(false); renderAll(); checkAndTriggerEvent();
  };

  window.acceptProject = function (id) {
    if (runnerState.running || activeDialogueQueue || state.ended) return;
    const p = getProject(id); if (!p) return;
    locClearNpc();
    const st = checkGigRequirement(p);
    if (!st.ok) { showDialogue([{ speaker: "系統", text: `尚未達到「${p.name}」的條件：${st.missing.join("、")}。` }]); return; }
    if (getActive(id)) return;
    const renew = jobTerms(p, null).renew;
    if (!p.repeatable && !renew && (state.completedProjects || []).some((c) => c.id === id)) return;   // 已殺青又還不能續約
    if ((state.activeProjects || []).some((a) => getProject(a.id).location === p.location)) {
      showDialogue([{ speaker: "系統", text: "這個區域已經有進行中的通告，殺青後才能接下一個。" }]); return;
    }
    const n = locState.pick[id] ?? p.daysPerWeek.default;
    if (weeklyDaysTotal() + n > 7) { showDialogue([{ speaker: "系統", text: "每週排程已滿（合計不能超過 7 天），請先調降其他通告的每週天數。" }]); return; }
    // 酬勞與殺青效果仍由主程式逐日結算，合約只記錄進度（rewardMoney 0、effects 空）以免重複發放
    const r = acceptJobContract(state, { id, name: workTitle(p), jobType: p.jobType, durationDays: p.totalDays, rewardMoney: 0, effects: {} });
    if (!r.ok) { showDialogue([{ speaker: "系統", text: r.reason }]); return; }
    if (renew) r.contract.renew = renew;
    state.activeProjects.push({ id, completedDays: 0, daysPerWeek: n, acceptedWeek: state.week, ...(renew ? { renew } : {}) });
    delete locState.pick[id];
    autoScheduleProjects(); saveGame(false); renderTopBar();
    showDialogue([{ speaker: "簽約", text: fmtText(p.desc) },
      { speaker: "系統", text: `${renew ? "已續約" : "已接下"}「${p.name}」！總需求 ${p.totalDays} 天、每週 ${n} 天，預估 ${Math.ceil(p.totalDays / n)} 週殺青。已自動排入本週行程，可在「排程」中調整。` }]);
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
    if (!(state.ended && state.week > state.maxWeeks)) return;
    // 先演完結局對話與 CG，再跳出最終結算，避免結算卡先劇透
    const q = activeDialogueQueue, show = () => showMilestone(CFG.finalSummaryWeek);
    if (!q) return show();
    const cb = q.onClose;
    q.onClose = () => { if (typeof cb === "function") cb(); show(); };
  };


  /* =====================================================================
   * 《明星日報》頒獎系統（取代舊的週末頒獎）
   *   - 每年 4 場典禮，用實際日期（月/日）設定，可在「製作人備忘」修改
   *   - 典禮前 3 週發《明星日報》入圍電子報；入圍後典禮日自動鎖進行程
   *   - 典禮當天：後台劇情 → 揭曉 → 得獎號外／典禮紀實電子報
   *   - 入圍容易、得獎中等，兩者都要經營作品；知名度高很容易得獎
   *   - UI 不顯示好感數字與得獎機率
   * ===================================================================== */

  // ---------- 1. 可自行修改的文字與設定 ----------
  const NEWS_TEXT = {
    paperName: "明星日報",
    sectionNomination: "影視娛樂・特刊",
    sectionWinner: "號外・得獎快報",
    sectionRecap: "影視娛樂・典禮紀實",
    worksBadge: "作品名稱",
    notNominatedNote: "本屆{heroName}未能入圍，繼續累積作品與人氣，下一屆再挑戰！"
  };

  // 四大獎：日期（月/日）為預設值；入圍／得獎條件都在這裡調整
  //   statKey：看哪一項屬性（queen 取演技・歌唱・魅力平均）
  //   works：看哪一類殺青作品（ad／music／screen=戲劇＋電影／total=全部）
  //   作品只算典禮前一年內（52 週）殺青的新作；廣告獎另外把續約拍攝算進當年表現
  //   nomWorks、nomStat、nomFame：入圍＝作品數達標，且（屬性或知名度其中一項達標）
  //   winWorks：得獎最低作品數（未達標不會得獎）
  //   topWorks：近一年有這麼多件 S 級作品時，得獎機會明顯提高
  //   winStat：評審期待的能力，依 [第 1 年, 第 2 年, 第 3 年] 逐年提高；達標時得獎機會提高
  //   fameBoost／fameSure：能力達標且知名度高時比較容易得獎；能力沒跟上，光靠知名度幫助有限
  const AWARDS_V2 = [
    { id: "award_best_ad", slot: 1, date: "3/14", ceremony: "春季星光大賞", name: "最佳廣告代言獎",
      headline2: "最佳廣告代言獎入圍揭曉", bannerTitle: "星光大賞入圍名單揭曉", bannerSub: "春季盛典震撼登場",
      statKey: "charm", works: "ad", nomWorks: 1, nomStat: 35, nomFame: 60, winWorks: 3, topWorks: 1, winStat: [75, 180, 320], fameBoost: 150, fameSure: 185 },
    { id: "award_best_music", slot: 2, date: "6/20", ceremony: "夏日音樂盛典", name: "最佳音樂獎",
      headline2: "年度最佳單曲入圍揭曉", bannerTitle: "音樂盛典入圍揭曉", bannerSub: "夏日聲浪席捲全城",
      statKey: "singing", works: "music", nomWorks: 1, nomStat: 35, nomFame: 60, winWorks: 2, topWorks: 1, winStat: [75, 180, 320], fameBoost: 150, fameSure: 185 },
    { id: "award_best_acting", slot: 3, date: "9/19", ceremony: "秋影戲劇獎", name: "最佳戲劇／電影獎",
      headline2: "最佳女主角入圍揭曉", bannerTitle: "戲劇獎項入圍揭曉", bannerSub: "秋影交鋒演技對決",
      statKey: "acting", works: "screen", nomWorks: 1, nomStat: 35, nomFame: 70, winWorks: 2, topWorks: 1, winStat: [75, 180, 320], fameBoost: 160, fameSure: 190 },
    { id: "award_starlight_queen", slot: 4, date: "12/20", ceremony: "年度星光天后典禮", name: "年度星光天后獎",
      headline2: "年度天后候選名單揭曉", bannerTitle: "天后典禮入圍揭曉", bannerSub: "歲末星光終極加冕",
      statKey: "allround", works: "total", nomWorks: 3, nomStat: 45, nomFame: 90, winWorks: 6, topWorks: 3, winStat: [75, 180, 320], fameBoost: 170, fameSure: 195 }
  ];
  const WIN_CHANCE = { base: 0.1, statOk: 0.35, fameBoost: 0.45, fameSure: 0.5, fameOnly: 0.15, fameOnlySure: 0.25, topWork: 0.25 };   // 背景判定，不顯示
  const winStatFor = (a) => (Array.isArray(a.winStat) ? a.winStat[Math.max(0, Math.min(a.winStat.length, a.year || 1) - 1)] : a.winStat);
  const AWARD_STAT_TEXT = { charm: "魅力", singing: "歌唱", acting: "演技", allround: "演技、歌唱、魅力的平均" };

  // 陪榜（競爭對手）：portrait 填圖片路徑即可換成立繪；沒有圖時顯示名字首字
  const RIVALS = {
    linMoLi: { name: "林茉莉", age: 18, zoom: 2.6, portrait: () => (ASSETS.characters || {}).linMoLi || null },
    suWanQing: { name: "蘇晚晴", age: 20, zoom: 2.3, portrait: () => (ASSETS.characters || {}).suWanQing || null },
    heYuTong: { name: "何語彤", age: 23, zoom: 2.3, portrait: () => (ASSETS.characters || {}).heYuTong || null }
  };
  const RIVAL_LINEUP = {
    award_best_ad: [["linMoLi", "《蜜糖氣泡飲》"], ["suWanQing", "《晨光保養系列》"]],
    award_best_music: [["linMoLi", "《蜜糖星河》"], ["suWanQing", "《雨季鋼琴》"]],
    award_best_acting: [["heYuTong", "《長夜微光》"], ["suWanQing", "《雨後的告白》"]],
    award_starlight_queen: [["linMoLi", "《蜜糖星河》"], ["heYuTong", "《長夜微光》"]]
  };
  const HERO_BASE_AGE = 19;
  const HERO_PORTRAIT_ZOOM = 1.6;   // 立繪在報紙方框裡的放大倍率

  // ---------- 2. 日期 ↔ 週次（本作日曆：第 1 週從 1/1 開始，每週 7 天、一年 52 週） ----------
  const MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function parseMD(str) {
    const m = String(str || "").trim().match(/^(\d{1,2})\s*[\/\-月.]\s*(\d{1,2})\s*日?$/);
    if (!m) return null;
    const mo = +m[1], d = +m[2];
    if (mo < 1 || mo > 12 || d < 1 || d > MONTH_DAYS[mo - 1]) return null;
    const doy = MONTH_START[mo - 1] + d - 1;
    if (doy > 363) return null;   // 一年 52 週＝364 天（12/31 不在行程表內）
    return { month: mo, day: d, doy, label: `${mo}/${d}` };
  }
  function ceremonyDatesFor(s, year) {
    const c = s.ceremonyDates && s.ceremonyDates[year];
    return AWARDS_V2.map((a, i) => (Array.isArray(c) && parseMD(c[i]) ? c[i] : a.date));
  }
  function ceremonyInstances(s) {
    const out = [];
    for (let y = 1; y <= 3; y++) {
      const dates = ceremonyDatesFor(s, y);
      AWARDS_V2.forEach((a, i) => {
        const md = parseMD(dates[i]) || parseMD(a.date);
        out.push({ ...a, instanceId: `y${y}_${a.id}`, year: y, dateLabel: md.label,
          week: (y - 1) * 52 + Math.floor(md.doy / 7) + 1, day: md.doy % 7 });
      });
    }
    return out;
  }
  window.ceremonyInstances = ceremonyInstances;   // 月曆要用
  const instById = (s, id) => ceremonyInstances(s).find((x) => x.instanceId === id);

  // ---------- 3. 存檔欄位 ----------
  function ensureAwardsV2(s) {
    s.ceremonyDates = s.ceremonyDates || {};
    s.awardsV2 = s.awardsV2 || { announced: {}, resolved: {} };
    s.awardsV2.announced = s.awardsV2.announced || {};
    s.awardsV2.resolved = s.awardsV2.resolved || {};
    s.awardHistory = Array.isArray(s.awardHistory) ? s.awardHistory : [];
    s.awardWinCounts = s.awardWinCounts || {};
    s.earnedAwards = Array.isArray(s.earnedAwards) ? s.earnedAwards : [];
    return s;
  }
  // 舊存檔：同一年同一場已在舊系統頒過，就不再重辦
  const heldBefore = (s, inst) => s.awardHistory.some((r) => r && (r.instanceId === inst.instanceId || (!r.instanceId && r.year === inst.year && r.slot === inst.slot)));

  // ---------- 4. 判定 ----------
  function statFor(s, a) {
    const st = s.stats || {};
    // 全方位：每項最多以當年標準的 4/3 計，避免只練一項就把平均拉到達標
    const cap = Math.round(winStatFor(a) * 4 / 3);
    if (a.statKey === "allround") return Math.round(["acting", "singing", "charm"].reduce((t, k) => t + Math.min(cap, st[k] || 0), 0) / 3);
    return st[a.statKey] || 0;
  }
  const worksFor = (w, a) => recentWorks(a).length;   // 作品數＝近一年真正殺青的作品數
  // 只看典禮前一年內「真正殺青」的作品（completedProjects），不看合約狀態
  const pubWeekOf = (cp) => cp.pubWeek || cp.week || 0;   // pubWeek：《未完成的星光》以結案公開那一週為準
  function recentWorks(a) {
    const types = a.works === "total" ? null : a.works === "screen" ? ["drama", "movie"] : [a.works];
    const end = a.week || state.week;
    return (state.completedProjects || []).filter((cp) => {
      if (pubWeekOf(cp) <= end - 52 || (cp.renew && a.works !== "ad")) return false;
      const p = PROJECTS_DATA.find((x) => x.id === cp.id);
      return p && !p.repeatable && !(window.starAwardHold && window.starAwardHold(cp.id)) && (!types || types.includes(p.jobType));   // 重複接的通告（如街頭試唱）不算作品
    });
  }
  const titleOf = (cp) => cp.masterpiece || String(cp.name || "").replace(/^【.*?】/, "");
  const titlesFor = (w, a) => [...new Set(recentWorks(a).map(titleOf).filter(Boolean))];
  const topCount = (a) => recentWorks(a).filter((cp) => cp.grade === "S").length;
  const categoryCount = (a) => new Set(recentWorks(a).map((cp) => (getProject(cp.id) || {}).jobType)).size;
  function isNominated(s, a) {
    const w = getWrappedWorksSummary(s), fame = (s.stats || {}).fame || 0;
    return worksFor(w, a) >= a.nomWorks && (statFor(s, a) >= a.nomStat || fame >= a.nomFame);
  }
  function rollWin(s, a, rng = Math.random) {
    const w = getWrappedWorksSummary(s), fame = (s.stats || {}).fame || 0;
    if (worksFor(w, a) < a.winWorks) return false;   // 作品數不夠：不會得獎
    if (a.id === "award_starlight_queen" && categoryCount(a) < 2) return false;
    const able = statFor(s, a) >= winStatFor(a), C = WIN_CHANCE;
    const p = (fame >= a.fameSure ? (able ? C.fameSure : C.fameOnlySure) : fame >= a.fameBoost ? (able ? C.fameBoost : C.fameOnly) : able ? C.statOk : C.base)
      + (able && topCount(a) >= a.topWorks ? C.topWork : 0);
    return rng() < p;
  }
  function heroWorkFor(s, a) {
    // 代表作：近一年評價最好的一件，同評價取較新的（舊存檔沒有評價時取最新的）
    const rank = (cp) => "BAS".indexOf(cp.grade || "B");
    const best = recentWorks(a).filter(titleOf).sort((x, y) => rank(y) - rank(x) || pubWeekOf(y) - pubWeekOf(x))[0];
    return best ? titleOf(best) : "（代表作）";
  }

  // ---------- 5. 《明星日報》電子報 ----------
  const fill = (t) => String(t || "").replace(/\{heroName\}/g, state.heroName || "夏雨澄").replace(/夏雨澄/g, state.heroName || "夏雨澄");
  const heroPortrait = () => (ASSETS.hero && (ASSETS.hero.happy || ASSETS.hero.idle)) || "";
  function heroNominee(s, inst) {
    return { name: s.heroName, age: HERO_BASE_AGE + inst.year - 1, work: heroWorkFor(s, inst), portrait: heroPortrait(), zoom: HERO_PORTRAIT_ZOOM, isHero: true };
  }
  function rivalNominees(inst) {
    return (RIVAL_LINEUP[inst.id] || []).map(([k, work]) => {
      const r = RIVALS[k]; const p = typeof r.portrait === "function" ? r.portrait() : r.portrait;
      return { name: r.name, age: r.age + inst.year - 1, work, portrait: p, zoom: r.zoom, isHero: false };
    });
  }
  function paperCard(n) {
    const t = String(n.work).replace(/^《|》$/g, "");
    const pic = n.portrait ? `<img src="${esc(n.portrait)}" alt="${esc(n.name)}" style="--z:${n.zoom || 1.5}">` : `<span class="sp-initial">${esc(n.name.slice(0, 1))}</span>`;
    return `<div class="sp-card ${n.isHero ? "hero" : ""} ${n.winner ? "winner" : ""}"><div class="sp-pic">${pic}</div>
      <div class="sp-info"><div class="sp-name">${esc(n.name)}${n.winner ? ' <span class="sp-crown">🏆</span>' : ""}</div><div class="sp-age">${esc(n.age)}歲</div>
      <span class="sp-badge">${esc(NEWS_TEXT.worksBadge)}</span><div class="sp-work">${/《/.test(t) ? esc(t) : "《" + esc(t) + "》"}</div></div></div>`;
  }
  // 直排：逐字排列（不依賴字型的直排資料，手機與電腦顯示一致）
  const vchars = (t) => [...String(t || "")].map((c) => `<i>${esc(c === "！" ? "︕" : c === "，" ? "︐" : c === "。" ? "︒" : c === "「" ? "﹁" : c === "」" ? "﹂" : c === "《" ? "︽" : c === "》" ? "︾" : c === "・" ? "・" : c === "（" ? "︵" : c === "）" ? "︶" : c)}</i>`).join("");
  // edition: { section, headline1, headline2, bannerTitle, bannerSub, article, nominees, note }
  function renderNewspaper(ed) {
    return `<article class="sp-paper">
      <header class="sp-mast"><div class="sp-brand">${esc(NEWS_TEXT.paperName)}</div><div class="sp-section">${esc(ed.section)}</div></header>
      <div class="sp-head1">${esc(ed.headline1)}</div><div class="sp-head2">${esc(ed.headline2)}</div>
      <div class="sp-body"><div class="sp-col">${ed.nominees.map(paperCard).join("")}</div>
        <div class="sp-article" style="grid-template-rows:repeat(${Math.max(24, Math.ceil([...String(ed.article || "")].length / 4))},13px)">${vchars(ed.article)}</div>
        <aside class="sp-banner"><div class="sp-banner-main">${vchars(ed.bannerTitle)}</div><div class="sp-banner-sub">${vchars(ed.bannerSub)}</div></aside></div>
      ${ed.note ? `<div class="sp-note">${esc(ed.note)}</div>` : ""}</article>`;
  }
  // 入圍後的提醒：只說還能加強什麼，不顯示得獎機率
  function nomHint(s, inst) {
    if (recentWorks(inst).length < inst.winWorks) return `\n💡 近一年的${TYPE_WORD[inst.id]}作品還不多，典禮前再完成幾件會更有希望。`;
    if (statFor(s, inst) < winStatFor(inst)) return `\n💡 評審今年更看重實力：${AWARD_STAT_TEXT[inst.statKey]}達到 ${winStatFor(inst)} 左右會更有把握。`;
    return topCount(inst) < inst.topWorks ? "\n💡 近一年拿到 S 級評價的作品越多，得獎越有把握。" : "";
  }
  function nominationEdition(s, inst, nominated) {
    const noms = (nominated ? [heroNominee(s, inst)] : []).concat(rivalNominees(inst));
    return {
      section: NEWS_TEXT.sectionNomination,
      headline1: `第 ${inst.year} 年${inst.ceremony}入圍名單揭曉`, headline2: inst.headline2,
      bannerTitle: inst.bannerTitle, bannerSub: inst.bannerSub,
      article: `本屆「${inst.ceremony}」將於 ${inst.dateLabel} 登場，${inst.name}入圍名單今日正式公布。` +
        (nominated ? `新生代藝人${s.heroName}以《${String(heroWorkFor(s, inst)).replace(/^《|》$/g, "")}》入圍，與前輩們同台競逐，成為本屆最受矚目的焦點之一。` : "各家經紀公司摩拳擦掌，業界都在關注這座獎最後花落誰家。") +
        "評審團表示，近一年的作品、殺青評價與觀眾聲勢都會列入考量。",
      nominees: noms,
      note: nominated ? `🗓️ 典禮日 ${inst.dateLabel}（第 ${inst.week} 週${DAYS[inst.day]}）已自動排入行程。` + nomHint(s, inst)
        : (recentWorks(inst).length ? "" : `近一年還沒有新的${TYPE_WORD[inst.id]}作品。`) + fill(NEWS_TEXT.notNominatedNote)
    };
  }
  function resultEdition(s, inst, won, winnerIdx, firstWin) {
    const hero = { ...heroNominee(s, inst), winner: won };
    const rivals = rivalNominees(inst).map((r, i) => ({ ...r, winner: !won && i === winnerIdx }));
    const winnerName = won ? s.heroName : rivals[winnerIdx].name;
    return {
      section: won ? NEWS_TEXT.sectionWinner : NEWS_TEXT.sectionRecap,
      headline1: `第 ${inst.year} 年${inst.ceremony}得獎揭曉`,
      headline2: won ? `${s.heroName}${firstWin ? "勇奪" : "再度拿下"}${inst.name}！` : `${inst.name}由${winnerName}奪下`,
      bannerTitle: won ? (firstWin ? "號外！新星封后" : "號外！再度封后") : "典禮紀實特刊",
      bannerSub: won ? `${s.heroName}奪冠` : "星光續航・期待下一屆",
      article: won
        ? `${s.heroName}在台上哽咽致詞：「謝謝評審與觀眾對《${String(hero.work).replace(/^《|》$/g, "")}》的肯定，這座獎我會好好珍惜，也會繼續努力！」全場掌聲久久不散。`
        : `雖然這次與獎座擦肩而過，${s.heroName}仍大方為得主${winnerName}鼓掌：「能站上這個舞台已經很幸福，下一屆再見！」`,
      nominees: won ? [hero, ...rivals] : [rivals[winnerIdx], hero, ...rivals.filter((_, i) => i !== winnerIdx)]
    };
  }

  // ---------- 6. 入圍公告（典禮前 3 週）與行程鎖定 ----------
  const ANNOUNCE_LEAD = 3;
  function announceDue(s, completedWeek, logs) {
    ensureAwardsV2(s);
    for (const inst of ceremonyInstances(s)) {
      if (s.awardsV2.announced[inst.instanceId] || heldBefore(s, inst)) continue;
      if (completedWeek < inst.week - ANNOUNCE_LEAD || completedWeek >= inst.week) continue;
      const nominated = isNominated(s, inst);
      s.awardsV2.announced[inst.instanceId] = { nominated, week: completedWeek, work: nominated ? heroWorkFor(s, inst) : null };
      logs.push(`📰 ${inst.ceremony}入圍名單揭曉：${nominated ? `入圍「${inst.name}」！典禮 ${inst.dateLabel}（第 ${inst.week} 週${DAYS[inst.day]}）已排入行程` : "這次沒有入圍"}`);
      if (!nominated) s.awardHistory.push({ instanceId: inst.instanceId, year: inst.year, week: inst.week, slot: inst.slot, label: inst.ceremony, results: [], worksSummary: getWrappedWorksSummary(s) });
      pushPopup(renderNewspaper(nominationEdition(s, inst, nominated)));
    }
  }
  const lockedCeremonies = (s) => ensureAwardsV2(s) && ceremonyInstances(s).filter((i) => (s.awardsV2.announced[i.instanceId] || {}).nominated && !s.awardsV2.resolved[i.instanceId]);
  function applyCeremonyLocks() {
    if (!state || !Array.isArray(state.weekPlan)) return;
    ensureAwardsV2(state);
    const vw = (typeof viewWeek === "function" ? viewWeek() : state.week);
    const mine = lockedCeremonies(state).filter((i) => i.week === vw);
    state.weekPlan = state.weekPlan.map((t, d) => {
      const hit = mine.find((i) => i.day === d);
      if (hit) return "cer:" + hit.instanceId;
      return String(t).startsWith("cer:") ? "rest_home" : t;   // 複製課表帶進來的舊典禮格 → 休息
    });
  }
  const ceremonyOn = (w, d) => lockedCeremonies(state).find((i) => i.week === w && i.day === d);

  // ---------- 7. 典禮當天：劇情 → 揭曉 → 電子報 ----------
  function companionLine(s, inst) {
    const rel = s.relationships || {};
    if ((rel.shenYao || {}).status === "dating") return { ch: "shenYao", line: { speaker: "沈曜", text: "領帶跟麥克風都確認好了。上台別緊張，把每一句話都穩穩說完就夠了。" } };
    if ((rel.guTingYu || {}).status === "dating") return { ch: "guTingYu", line: { speaker: "顧廷宇", text: "今晚的鎂光燈只是陪襯。無論結果如何，我都在台下等你。" } };
    const lmlNominee = inst && (RIVAL_LINEUP[inst.id] || []).some(([k]) => k === "linMoLi" || (RIVALS[k] || {}).name === "林茉莉");
    if (lmlNominee && (s.metCharacters || []).includes("linMoLi")) return { ch: "linMoLi", line: { speaker: "林茉莉", text: "{heroName}，今天我們是對手喔！不過不管誰拿獎，散場後都要一起去吃宵夜！" } };
    if ((s.metCharacters || []).includes("linMoLi")) return { ch: "linMoLi", line: { speaker: "林茉莉", text: "{heroName}！不管今天誰拿獎，你在我心裡已經是最閃亮的那一個了！" } };
    return { ch: null, line: { speaker: "經紀人", text: "深呼吸，你已經走到這裡了。剩下的，就交給舞台吧。" } };
  }
  function resolveCeremony(s, inst, rng = Math.random) {
    ensureAwardsV2(s);
    if (s.awardsV2.resolved[inst.instanceId]) return s.awardsV2.resolved[inst.instanceId];
    const won = rollWin(s, inst, rng);
    const firstWin = !(s.awardWinCounts[inst.id] > 0);
    const winnerIdx = Math.floor(rng() * (RIVAL_LINEUP[inst.id] || [1]).length);
    const crit = MAJOR_AWARDS_CRITERIA.find((a) => a.id === inst.id);
    const reward = crit ? crit.reward : { fame: 5 };
    if (won) {
      if (!s.earnedAwards.includes(inst.id)) s.earnedAwards.push(inst.id);
      s.awardWinCounts[inst.id] = (s.awardWinCounts[inst.id] || 0) + 1;
      const { money = 0, ...rest } = reward;
      applyEffects({ ...rest, money });
    }
    const works = getWrappedWorksSummary(s);
    s.awardHistory.push({ instanceId: inst.instanceId, year: inst.year, week: inst.week, slot: inst.slot, label: inst.ceremony, worksSummary: works,
      results: [{ awardId: inst.id, name: inst.name, slot: inst.slot, nominated: true, won, alreadyWon: !firstWin, representativeWorks: titlesFor(works, inst) }] });
    const r = { won, firstWin, winnerIdx, reward: won ? reward : null };
    s.awardsV2.resolved[inst.instanceId] = r;
    return r;
  }
  function rewardHtml(reward) {
    if (!reward) return "";
    const { money = 0, ...rest } = reward;
    return `<div class="aw-card won"><div class="aw-row"><span>🎁 得獎獎勵</span></div><div class="aw-works">${esc(formatEffectsText(rest, money))}</div></div>`;
  }
  function playCeremony(inst, done) {
    const s = state, comp = companionLine(s, inst);
    const work = String(heroWorkFor(s, inst)).replace(/^《|》$/g, "");
    enterScene("stage", comp.ch, "scene", null);
    locState.bgKey = "award_backstage"; locApplyBg(); locRender();   // 後台場景
    const backstage = [
      { speaker: "系統", text: `${inst.dateLabel}，${inst.ceremony}會場外擠滿了媒體與粉絲。{heroName}換上禮服，準備走上紅毯。` },
      comp.line
    ];
    const choices = [
      { text: "深呼吸調整狀態，自信走上紅毯", effects: { stress: -4, charm: 1 }, affection: {}, resultText: "閃光燈此起彼落，{heroName}穩穩地揮手微笑。" },
      { text: "向工作人員與夥伴一一道謝後登台", effects: { stress: -2, fame: 1 }, affection: {}, resultText: "後台的大家都笑著替{heroName}加油。" }
    ];
    showDialogue(backstage, choices, () => {
      const r = resolveCeremony(s, inst);
      const rivals = rivalNominees(inst);
      const wrap = (t) => /《/.test(String(t)) ? String(t) : `《${t}》`;
      const winner = r.won ? `${wrap(String(work).replace(/^《|》$/g, ""))}，${s.heroName}` : `${wrap(rivals[r.winnerIdx].work)}，${rivals[r.winnerIdx].name}`;
      locState.bgKey = "award_hall"; locApplyBg(); locRender();   // 頒獎時切到典禮會場
      const reveal = [
        { speaker: "主持人", text: `接下來要頒發本屆的「${inst.name}」。入圍的有——${[s.heroName, ...rivals.map((x) => x.name)].join("、")}。` },
        { speaker: "主持人", text: `得獎的是……${winner}！` },
        r.won ? { speaker: "{heroName}", text: r.firstWin ? "我、我真的拿到了嗎……謝謝評審，謝謝一路陪著我的每一個人！" : "能再次站上這裡，謝謝大家一直以來的支持，我會繼續努力！" }
              : { speaker: "{heroName}", text: "（用力鼓掌）……沒關係，下一次，我一定會站上那個位置。" }
      ];
      showDialogue(reveal, null, () => {
        const afterReveal = () => {
          locLeave(); renderTopBar(); saveGame(false);
          pushPopup(renderNewspaper(resultEdition(s, inst, r.won, r.winnerIdx, r.firstWin)) + rewardHtml(r.reward));
          whenPopupsClosed(done);
        };
        // 得獎：先播得獎紀念 CG（主角捧獎特寫），關閉後才出現號外
        if (r.won && typeof showWrapCgQueue === "function") {
          showWrapCgQueue([{ album: true, rwText: `🏆 ${inst.ceremony || "頒獎典禮"}・${inst.name}`, job: {
            jobType: "award", name: `第 ${inst.year} 年${inst.ceremony || "頒獎典禮"}`,
            wrapCg: "assets/cg_award_win.jpg", wrapCgTitle: `榮獲「${inst.name}」！`,
            wrapCgCaption: "聚光燈打下來的那一刻，{heroName} 握著獎座，眼眶泛紅卻笑得很燦爛。" } }], afterReveal);
        } else afterReveal();
      }, { npc: comp.ch, hideFx: true });
    }, { npc: comp.ch, hideFx: true });
  }
  const popupWaiters = [];
  function whenPopupsClosed(cb) { if (byId("award-modal").hidden && !queue.length) cb(); else popupWaiters.push(cb); }
  const _awardNext = window.awardNext;
  window.awardNext = function () { _awardNext(); if (byId("award-modal").hidden) popupWaiters.splice(0).forEach((f) => f()); };

  // ---------- 8. 接進主流程 ----------
  // 週末：發入圍電子報；年終結算照舊（不再於週末直接頒獎）
  window.checkAwardsAtWeekEnd = function (s, week, totalWeeks, logs) {
    ensureAwardsV2(s);
    // 防呆：入圍但典禮日沒有執行到（舊存檔等），週末補頒
    const playing = new Set(runnerState.ceremonies || []);   // 本週典禮日有執行到的 → 稍後播放典禮劇情
    for (const inst of lockedCeremonies(s).filter((i) => i.week <= week && !playing.has(i.instanceId))) {
      const r = resolveCeremony(s, inst);
      logs.push(`🏆 ${inst.ceremony}：${r.won ? "榮獲" + inst.name : "入圍" + inst.name}`);
      pushPopup(renderNewspaper(resultEdition(s, inst, r.won, r.winnerIdx, r.firstWin)) + rewardHtml(r.reward));
    }
    announceDue(s, week, logs);
    if (MILESTONE_WEEKS.includes(week)) showMilestone(week);
  };
  // 年終結算不再呼叫舊判定頒獎
  configForWeek = function () { return { ...CFG, yearSlots: [] }; };

  // 行程格「cer:<典禮>」
  const _findTaskById = window.findTaskById;
  window.findTaskById = function (taskId) {
    if (typeof taskId === "string" && taskId.startsWith("cer:")) {
      const inst = instById(state, taskId.slice(4));
      if (inst && lockedCeremonies(state).some((i) => i.instanceId === inst.instanceId))
        return { id: taskId, isCeremony: true, instanceId: inst.instanceId, category: "ceremony", name: `頒獎典禮：${inst.ceremony}`, icon: "🏆", thumb: null,
          bg: "stage", mood: "happy", effects: {}, affection: {}, rewardMoney: 0, costMoney: 0, desc: `${inst.dateLabel}「${inst.ceremony}」，入圍${inst.name}。` };
      return { ...SCHEDULES_DATA.rest[0], category: "rest" };
    }
    return _findTaskById(taskId);
  };
  const _execDayCer = window.executeDay;
  window.executeDay = function (idx) {
    const task = findTaskById(state.weekPlan[idx]);
    if (!task.isCeremony) return _execDayCer(idx);
    runnerState.ceremonies = runnerState.ceremonies || [];
    runnerState.ceremonies.push(task.instanceId);
    const dayName = DAYS[idx];
    runnerState.logs.push(`${dayName}【${task.name}】${task.desc}`);
    state.bg = "stage"; state.mood = "happy";
    return { idx, dayName, shown: task, deltaStr: "", desc: task.desc };
  };
  const _runWeekCer = window.runWeek;
  window.runWeek = function () { runnerState.ceremonies = []; applyCeremonyLocks(); return _runWeekCer.apply(this, arguments); };
  const _afterWeekCer = window.afterWeekSequence;
  window.afterWeekSequence = function (cgs, encs, dates, done) {
    const list = (runnerState.ceremonies || []).splice(0).map((id) => instById(state, id)).filter((i) => i && !state.awardsV2.resolved[i.instanceId]);
    const next = () => { const inst = list.shift(); if (!inst) { _afterWeekCer(cgs, encs, dates, done); return; } playCeremony(inst, next); };
    next();
  };

  // 典禮日鎖定：任何行程變動後重新套用；不能把其他行程排到典禮日
  const _renderPlannerCer = window.renderPlanner;
  window.renderPlanner = function () { applyCeremonyLocks(); return _renderPlannerCer.apply(this, arguments); };
  const _autoScheduleCer = window.autoScheduleProjects;
  window.autoScheduleProjects = function () {
    applyCeremonyLocks();
    const saved = state.weekPlan.map((t) => (String(t).startsWith("cer:") ? t : null));
    // 通告不排進典禮日：先把典禮格當成約會格保留
    const fakeDates = [];
    saved.forEach((t, d) => { if (t) fakeDates.push({ id: "__cer" + d, targetWeek: state.week, targetDayIndex: d, completed: false, characterId: "linMoLi", venueName: "", __cer: true }); });
    state.scheduledDates = (state.scheduledDates || []).concat(fakeDates);
    try { return _autoScheduleCer.apply(this, arguments); }
    finally {
      state.scheduledDates = state.scheduledDates.filter((p) => !p.__cer);
      state.weekPlan = state.weekPlan.map((t, d) => saved[d] || t);
      if (typeof renderPlanner === "function") renderPlanner();
    }
  };
  const _assignCer = window.assignTaskToSelectedDay;
  window.assignTaskToSelectedDay = function (taskId) {
    if (String(state.weekPlan[state.selectedDay]).startsWith("cer:")) {
      plannerMsg = "這一天是頒獎典禮，行程已鎖定。"; renderPlanner(); return;
    }
    return _assignCer.apply(this, arguments);
  };
  // 約會不排在典禮日：自動挪到同週其他空日
  const _scheduleDatePlanCer = window.scheduleDatePlan;
  window.scheduleDatePlan = function (s, opts) {
    const o = { ...opts };
    const w = o.targetWeek ?? s.week + 1, d = o.targetDayIndex ?? 5;
    if (ceremonyOn(w, d)) {
      const alt = [5, 6, 4, 3, 2, 1, 0].find((i) => i !== d && !ceremonyOn(w, i));
      if (alt !== undefined) o.targetDayIndex = alt;
    }
    return _scheduleDatePlanCer(s, o);
  };
  const _checkConflictCer = window.checkDateScheduleConflict;
  window.checkDateScheduleConflict = function (s, w, d) {
    const inst = ceremonyOn(w, d);
    if (inst) return { hasConflict: true, label: `頒獎典禮：${inst.ceremony}`, options: [{ id: "postpone", label: "約會改到同週其他天" }] };
    return _checkConflictCer.apply(this, arguments);
  };
  const _applyDateCer = window.applyDateWithConflictResolution;
  window.applyDateWithConflictResolution = function (s, input, res) {
    if (ceremonyOn(input.targetWeek, input.targetDayIndex)) return window.scheduleDatePlan(s, input);   // 典禮日 → 自動改到同週其他天
    return _applyDateCer.apply(this, arguments);
  };

  // ---------- 9. 製作人備忘：改成以日期設定典禮 ----------
  renderMemo = function (msg = "") {
    const head = `<div class="memo-head"><span></span>${AWARDS_V2.map((a) => `<span>${esc(a.ceremony)}</span>`).join("")}</div>`;
    const years = [1, 2, 3].map((y) => `<div class="memo-year"><b>第 ${y} 年</b>${ceremonyDatesFor(state, y).map((v, i) =>
      `<input type="text" inputmode="numeric" id="cs-${y}-${i}" value="${esc(v)}" placeholder="${esc(AWARDS_V2[i].date)}" aria-label="第 ${y} 年 ${esc(AWARDS_V2[i].ceremony)} 日期">`).join("")}</div>`).join("");
    const upcoming = ceremonyInstances(state).filter((i) => i.week >= state.week).slice(0, 4)
      .map((i) => `<div class="aw-works">🏆 第 ${i.year} 年 ${esc(i.dateLabel)}（第 ${i.week} 週${DAYS[i.day]}）${esc(i.ceremony)}・${esc(i.name)}</div>`).join("");
    const slots = [1, 2, 3].map((n) => { const info = slotInfo(n);
      return `<div class="aw-card slot-row"><b>槽位 ${n}</b><span>${info ? esc(info) : "（空）"}</span><span style="display:flex;gap:6px">
        <button onclick="memoSaveSlot(${n})">💾 存入</button><button ${info ? "" : "disabled"} onclick="memoLoadSlot(${n})">📂 讀取</button>
        <button class="ghost" ${info ? "" : "disabled"} onclick="memoClearSlot(${n})">✕</button></span></div>`; }).join("");
    byId("memo-box").innerHTML = `<h3>📝 製作人備忘</h3><div class="aw-sub">設定・頒獎典禮日期・存檔工具</div><div class="memo-msg" id="memo-msg">${esc(msg)}</div>
      <div class="aw-sec">🏆 每年 4 場頒獎典禮日期（月/日，例如 3/14）</div>${head}${years}
      <div class="aw-card">${upcoming || '<div class="aw-works">之後沒有典禮了。</div>'}<div class="aw-works">入圍名單會在典禮前 3 週公布，入圍後典禮日自動排入行程。</div></div>
      <div class="aw-actions"><button class="ghost" onclick="memoResetSlots()">恢復預設</button><button onclick="memoSaveCeremony()">儲存典禮日期</button></div>
      <div class="aw-sec">🗂️ 3 槽位存檔</div>${slots}
      <div class="aw-sec">📤 JSON 匯出／匯入（測試用）</div>
      <textarea id="memo-json" placeholder="按「匯出」產生目前進度的 JSON；或貼上 JSON 後按「匯入」。"></textarea>
      <div class="aw-actions"><button class="ghost" onclick="memoExport()">匯出</button><button class="ghost" onclick="memoCopy()">複製</button>
        <button class="ghost" onclick="memoDownload()">下載 .json</button>
        <label class="ghost" style="cursor:pointer;padding:6px 10px;border:2px solid #d8bd8f;border-radius:10px">選擇檔案<input type="file" accept=".json,application/json" hidden onchange="memoFile(this)"></label>
        <button onclick="memoImport()">匯入</button></div>
      <div class="aw-actions"><button onclick="closeMemo()">關閉</button></div>`;
  };
  window.memoSaveCeremony = function () {
    ensureAwardsV2(state);
    const next = {};
    for (const y of [1, 2, 3]) {
      const v = [0, 1, 2, 3].map((i) => parseMD(byId(`cs-${y}-${i}`).value));
      const bad = v.findIndex((x) => !x);
      if (bad >= 0) { memoMsg(`第 ${y} 年「${AWARDS_V2[bad].ceremony}」的日期格式不正確（請填 月/日，例如 3/14；12/31 不可用）。`); return; }
      if (new Set(v.map((x) => x.doy)).size !== 4) { memoMsg(`第 ${y} 年的 4 場典禮日期不能重複。`); return; }
      next[y] = v.map((x) => x.label);
    }
    // 已公布入圍的典禮不改期
    const fixed = ceremonyInstances(state).filter((i) => state.awardsV2.announced[i.instanceId] || heldBefore(state, i));
    for (const i of fixed) next[i.year][i.slot - 1] = i.dateLabel;
    state.ceremonyDates = next;
    saveGame(false); renderPlanner(); renderMemo(fixed.length ? "已儲存典禮日期。已公布入圍或已舉辦的典禮維持原日期。" : "已儲存典禮日期。");
  };
  window.memoResetSlots = function () {
    ensureAwardsV2(state);
    const fixed = ceremonyInstances(state).filter((i) => state.awardsV2.announced[i.instanceId] || heldBefore(state, i));
    state.ceremonyDates = {};
    for (const i of fixed) { state.ceremonyDates[i.year] = state.ceremonyDates[i.year] || AWARDS_V2.map((a) => a.date); state.ceremonyDates[i.year][i.slot - 1] = i.dateLabel; }
    saveGame(false); renderPlanner(); renderMemo("已恢復預設日期。");
  };

  // ---------- 10. 電子報樣式（版面參考《明星日報》範本） ----------
  const paperCss = document.createElement("style");
  paperCss.textContent = `
    .sp-paper{--sp-ink:#2b2129;--sp-plum:#5c3f5a;--sp-lav:#b9a3c4;--sp-paper:#f3ece0;background:var(--sp-paper);color:var(--sp-ink);border:3px solid var(--sp-ink);padding:10px;font-family:"Noto Serif TC","PingFang TC","Microsoft JhengHei",serif;box-shadow:0 10px 26px rgba(0,0,0,.3)}
    .sp-mast{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:stretch;gap:8px;border-bottom:4px double var(--sp-ink);padding-bottom:6px;position:relative}
    .sp-mast::before{content:"";position:absolute;left:0;right:42%;top:50%;height:10px;transform:translateY(-50%);background:var(--sp-lav);opacity:.55;z-index:0}
    .sp-brand{position:relative;z-index:1;justify-self:center;background:var(--sp-paper);padding:0 10px;font-size:clamp(22px,7vw,36px);font-weight:900;letter-spacing:4px;white-space:nowrap;color:var(--sp-plum)}
    .sp-section{align-self:center;background:var(--sp-lav);color:#fff;font-weight:800;font-size:clamp(11px,3.4vw,15px);padding:4px 10px;letter-spacing:2px;white-space:nowrap}
    .sp-head1,.sp-head2{font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;font-weight:900;text-align:center;line-height:1.25;letter-spacing:1px}
    .sp-head1{font-size:clamp(15px,4.7vw,24px);margin-top:8px}
    .sp-head2{font-size:clamp(17px,5.6vw,28px);padding-bottom:6px;border-bottom:2px solid var(--sp-ink)}
    .sp-body{display:grid;grid-template-columns:minmax(0,1fr) 65px 56px;gap:7px;margin-top:8px}
    .sp-col{display:flex;flex-direction:column;gap:8px}
    .sp-card{display:flex;gap:10px;align-items:center;background:#f7f1e8;border:1.5px solid #8f7f8e;padding:7px}
    .sp-card.hero{background:#f6ecf6}.sp-card.winner{background:#fff2cf;border-color:#b07a1a;box-shadow:0 0 0 2px #e6c36c}
    .sp-pic{width:clamp(60px,18vw,96px);aspect-ratio:1;flex-shrink:0;background:linear-gradient(160deg,#d9c8e3,#bca6cb);border:1px solid #8f7f8e;overflow:hidden;display:flex;align-items:center;justify-content:center}
    .sp-pic img{width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:scale(var(--z,1.5));transform-origin:50% 6%}
    .sp-initial{font-size:34px;font-weight:900;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.35)}
    .sp-info{min-width:0}
    .sp-name{font-size:clamp(17px,5.2vw,26px);white-space:nowrap;font-weight:900;line-height:1.1}
    .sp-crown{font-size:.8em}
    .sp-age{font-size:13px;font-weight:700;margin:2px 0 4px}
    .sp-badge{display:inline-block;background:var(--sp-lav);color:#fff;font-size:11px;font-weight:800;padding:1px 8px;border-radius:999px;white-space:nowrap}
    .sp-work{font-size:clamp(13px,4vw,17px);font-weight:800;margin-top:3px;word-break:break-word}
    .sp-article{display:grid;grid-template-rows:repeat(24,13px);grid-auto-flow:column;grid-auto-columns:13px;direction:rtl;justify-content:start;gap:0 2px;font-size:11px;line-height:13px;color:#4a3d48;border-left:1px solid #8f7f8e;border-right:1px solid #8f7f8e;padding:4px 2px;overflow:hidden}
    @media (max-width:480px){.sp-paper .sp-body{grid-template-columns:minmax(0,1fr) 65px 57px;gap:5px}.sp-paper .sp-card{gap:6px;padding:6px 5px}.sp-paper .sp-pic{width:50px;height:56px;flex:none}.sp-paper .sp-name{font-size:17px}.sp-paper .sp-work{font-size:13px}.sp-paper .sp-badge{font-size:10px;padding:1px 6px}}
    .sp-article i,.sp-banner i{font-style:normal;text-align:center}
    .sp-banner{background:var(--sp-plum);color:#f6e9f3;border:2px solid var(--sp-ink);outline:2px solid var(--sp-lav);outline-offset:-6px;display:flex;flex-direction:row-reverse;align-items:center;justify-content:center;gap:4px;padding:14px 4px;font-weight:900}
    .sp-banner > div{display:flex;flex-direction:column;align-items:center}
    .sp-banner-main{font-size:24px;line-height:1.12}
    .sp-banner-sub{font-size:15px;line-height:1.15;opacity:.9;margin-top:24px}
    .sp-note{white-space:pre-line;margin-top:8px;font-size:13px;font-weight:700;text-align:center;border-top:1px dashed #8f7f8e;padding-top:6px}
    .aw-box .sp-paper + .aw-card{margin-top:10px}`;
  document.head.appendChild(paperCss);

  window.StarNews = { rollWin: (inst, rng) => rollWin(state, inst, rng), NEWS_TEXT, AWARDS_V2, WIN_CHANCE, RIVALS, RIVAL_LINEUP, ceremonyInstances: () => ceremonyInstances(state), renderNewspaper, nominationEdition: (id, nom) => nominationEdition(state, instById(state, id), nom), resultEdition: (id, won, wi, first) => resultEdition(state, instById(state, id), won, wi ?? 0, first ?? true), isNominated: (id) => isNominated(state, instById(state, id)), parseMD };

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
