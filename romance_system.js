(function () {
// ===== 《星光卡士達》好感度門檻式感情事件模組（不綁年份／週次） =====
// 註：好感度與內部數值皆在背景判定，UI 不顯示具體好感數字與加減幅度

const ROMANCE_THRESHOLD_EVENTS = [
  // ================= 沈曜 =================
  {
    id: "sy_tension_studio",
    character: "shenYao",
    stage: "tension",
    minAffection: 35,
    cg: "images/cg_sy_rom_y2_ktv.jpg",
    dialogue: [
      { speaker: "系統", text: "練完歌的包廂只剩沈曜還沒走，他看著螢幕上的伴奏發呆，耳機掛在頸間沒戴上。" },
      { speaker: "沈曜", text: "以前我總覺得，只要離舞台和過去遠一點，就不會再搞砸。……直到你出現，我才發現自己根本躲不掉。" }
    ],
    choices: [
      {
        label: "走近一步輕聲問他：那你現在，還想躲嗎？",
        internalEffects: { affection: { shenYao: 10 }, stress: -5 },
        resultText: "沈曜喉結動了一下，沒有回答，卻伸手替夏雨澄撥開耳邊碎髮。"
      },
      {
        label: "笑著遞過水瓶：別想太多，今天先當我的專屬聽眾就好。",
        internalEffects: { affection: { shenYao: 7 }, stress: -7 },
        resultText: "沈曜接過水瓶，低聲咕噥了一句『拿你沒辦法』。"
      }
    ]
  },
  {
    id: "sy_confession_ferris",
    character: "shenYao",
    stage: "confession",
    minAffection: 65,
    lockFlag: "shenYao_locked",
    cg: "images/cg_sy_rom_y3_ferris.jpg",
    dialogue: [
      { speaker: "系統", text: "摩天輪停在最高點片刻，晚風與燈火把兩人包圍。" },
      { speaker: "沈曜", text: "夏雨澄，合約我可以不看、獎座也可以讓給別人，但這一次，我不想再當只會在背後看你發光的人了。" }
    ],
    choices: [
      {
        label: "牽住他的手：那以後的每一場演出，都要你在台下或身邊。",
        internalEffects: { affection: { shenYao: 15 }, romanceFlag: "shenYao_locked" },
        resultText: "沈曜緊緊回握住夏雨澄的手，眼神再也沒有一絲猶豫。"
      },
      {
        label: "紅著臉調侃：沈老師終於肯承認自己偏心了？",
        internalEffects: { affection: { shenYao: 11 }, stress: -6 },
        resultText: "沈曜低笑出聲，湊近輕聲說『只對你偏心』。"
      }
    ]
  },

  // ================= 顧廷宇 =================
  {
    id: "gt_tension_office",
    character: "guTingYu",
    stage: "tension",
    minAffection: 35,
    cg: "images/cg_gt_rom_y2_office.jpg",
    dialogue: [
      { speaker: "顧廷宇", text: "（把一份修改過的保密條款推到你面前）這份條款對公司最有利，唯獨對我最不划算。夏雨澄，你什麼時候才願意相信，我留你不是為了算計？" },
      { speaker: "夏雨澄", text: "那你呢？如果有一天我不需要任何保護了，你還會留下嗎？" }
    ],
    choices: [
      {
        label: "直視他：那我今天就信你一次，但你要把真心也算進去。",
        internalEffects: { affection: { guTingYu: 10 }, stress: -4 },
        resultText: "顧廷宇神情微動，眼底的克制悄悄鬆開。"
      },
      {
        label: "輕笑：顧先生很少為別人破例吧？",
        internalEffects: { affection: { guTingYu: 7 } },
        resultText: "他低聲說：『你是第一個。』"
      }
    ]
  },
  {
    id: "gt_confession_park",
    character: "guTingYu",
    stage: "confession",
    minAffection: 65,
    lockFlag: "guTingYu_locked",
    cg: "images/cg_gt_rom_y3_park.jpg",
    dialogue: [
      { speaker: "系統", text: "散場後的燈光漸暗，顧廷宇解下西裝外套披在夏雨澄肩上。" },
      { speaker: "顧廷宇", text: "我擅長權衡利弊，唯獨面對夏雨澄的時候，連退路都算不出來了。願意給我一個名正言順陪在你身邊的身分嗎？" }
    ],
    choices: [
      {
        label: "微笑答應：好，以後換我來當你最不想失去的那個人。",
        internalEffects: { affection: { guTingYu: 15 }, romanceFlag: "guTingYu_locked" },
        resultText: "顧廷宇輕輕撫過夏雨澄的髮頂，承諾會替她守住所有風雨。"
      },
      {
        label: "先拉住他的衣角：等這場風波落幕，我們再好好算算總帳。",
        internalEffects: { affection: { guTingYu: 11 } },
        resultText: "顧廷宇低聲應好，眼底滿是寵溺與默契。"
      }
    ]
  },

  // ================= 林茉莉 =================
  {
    id: "lml_tension_dressing",
    character: "linMoLi",
    stage: "tension",
    minAffection: 35,
    cg: "images/cg_lml_tension_room.jpg",
    dialogue: [
      { speaker: "系統", text: "活動結束後的休息室安靜下來，林茉莉卸掉妝容，卻還坐在鏡子前沒動。" },
      { speaker: "林茉莉", text: "以前我以為只要夠甜、夠聽話，就不會被拋下。直到遇見你，我才敢承認自己其實也會怕。" }
    ],
    choices: [
      {
        label: "走過去抱住她：不用一直笑，在我面前你可以當個普通人。",
        internalEffects: { affection: { linMoLi: 10 }, stress: -6 },
        resultText: "林茉莉靠在夏雨澄肩上，輕輕呼出一口長氣。"
      },
      {
        label: "替她披上外套：走吧，今天換我請你吃宵夜。",
        internalEffects: { affection: { linMoLi: 7 }, stress: -5 },
        resultText: "她笑著點頭，眼底亮得像星星。"
      }
    ]
  },
  {
    id: "lml_confession_rooftop",
    character: "linMoLi",
    stage: "confession",
    minAffection: 65,
    lockFlag: "linMoLi_locked",
    cg: "images/cg_lml_confession_night.jpg",
    dialogue: [
      { speaker: "系統", text: "頂樓的風吹起髮絲，林茉莉把一盒親手做的點心遞到夏雨澄手裡。" },
      { speaker: "林茉莉", text: "不管聚光燈照向哪裡，我最想走向的永遠都是你。夏雨澄，我們在一起好不好？" }
    ],
    choices: [
      {
        label: "收下點心並牽起她的手：好，以後一起走下去。",
        internalEffects: { affection: { linMoLi: 15 }, romanceFlag: "linMoLi_locked" },
        resultText: "林茉莉笑出了淚光，緊緊扣住夏雨澄的手。"
      },
      {
        label: "笑著捏捏她的臉：那你以後可不准再偷藏心事了。",
        internalEffects: { affection: { linMoLi: 11 }, stress: -5 },
        resultText: "她紅著臉保證，每天都要第一個告訴夏雨澄。"
      }
    ]
  },

  // ================= 阿寶 =================
  {
    id: "ab_tension_photo",
    character: "aBao",
    stage: "tension",
    minAffection: 35,
    cg: "images/cg_ab_tension_photo.jpg",
    dialogue: [
      { speaker: "系統", text: "洗照片的暗房裡只剩微光，阿寶把一張沒公開的底片遞給夏雨澄。" },
      { speaker: "阿寶", text: "我拍過很多人最狼狽的樣子，只有你，讓我每次按下快門前都先猶豫。" }
    ],
    choices: [
      {
        label: "接過照片輕聲問：那這張，算不算獨家？",
        internalEffects: { affection: { aBao: 10 }, stress: -5 },
        resultText: "阿寶耳根微紅，把底片塞進她手心：『只給你看。』"
      },
      {
        label: "拍拍他的肩：謝謝你一直站在我這邊。",
        internalEffects: { affection: { aBao: 7 }, stress: -6 },
        resultText: "他咧嘴笑了笑，語氣比平常輕了許多。"
      }
    ]
  },
  {
    id: "ab_confession_nightwalk",
    character: "aBao",
    stage: "confession",
    minAffection: 65,
    lockFlag: "aBao_locked",
    cg: "images/cg_ab_confession_street.jpg",
    dialogue: [
      { speaker: "系統", text: "收工後的街角只剩路燈亮著，阿寶把相機背帶調短，第一次沒用玩笑開場。" },
      { speaker: "阿寶", text: "夏雨澄，我不想只當你的線報跟班了。讓我當你真正能靠的那個人，行不行？" }
    ],
    choices: [
      {
        label: "點頭答應：行，但以後拍照要先徵求我同意。",
        internalEffects: { affection: { aBao: 15 }, romanceFlag: "aBao_locked" },
        resultText: "阿寶笑得像拿到頭條一樣燦爛，伸手牽住了她。"
      },
      {
        label: "笑著回他：那你可要記得準時交出每天的陪伴額度。",
        internalEffects: { affection: { aBao: 11 }, stress: -5 },
        resultText: "他立刻敬禮：『保證全勤！』"
      }
    ]
  }
];

/**
 * 依內部好感度找出可觸發的感情事件（不限第幾年／第幾週）
 */
function getEligibleRomanceEvents(state, charId = null) {
  const affection = state?.affection || {};
  const seen = new Set(Array.isArray(state?.triggeredRomanceEvents) ? state.triggeredRomanceEvents : []);

  return ROMANCE_THRESHOLD_EVENTS.filter((ev) => {
    if (charId && ev.character !== charId) return false;
    if (seen.has(ev.id)) return false;
    return (affection[ev.character] ?? 0) >= ev.minAffection;
  });
}

/**
 * 套用感情事件選項（含內部好感、數值封頂與路線鎖定旗標）
 */
function resolveRomanceThresholdChoice(state, eventId, choiceIndex) {
  const ev = ROMANCE_THRESHOLD_EVENTS.find((item) => item.id === eventId);
  const choice = ev?.choices?.[choiceIndex];
  if (!ev || !choice) return { ok: false };

  state.triggeredRomanceEvents = Array.isArray(state.triggeredRomanceEvents)
    ? state.triggeredRomanceEvents
    : [];
  if (!state.triggeredRomanceEvents.includes(ev.id)) {
    state.triggeredRomanceEvents.push(ev.id);
  }

  state.stats = state.stats || {};
  state.affection = state.affection || {};
  state.romanceFlags = state.romanceFlags || {};

  const fx = choice.internalEffects || {};
  for (const [k, v] of Object.entries(fx)) {
    if (k === "affection" || k === "romanceFlag") continue;
    state.stats[k] = Math.max(0, Math.min(120, (state.stats[k] || 0) + v));
  }

  if (fx.affection) {
    for (const [charId, delta] of Object.entries(fx.affection)) {
      state.affection[charId] = Math.max(0, Math.min(100, (state.affection[charId] || 0) + delta));
    }
  }

  if (fx.romanceFlag) {
    state.romanceFlags[fx.romanceFlag] = true;
  }

  return { ok: true, resultText: choice.resultText, event: ev };
}
// ===== 《星光卡士達》主線感情狀態機、四大地點對齊與結局結算 =====
// 沈曜、顧廷宇：可走戀愛線與鎖定（*_locked）
// 林茉莉、阿寶：摯友線（不走戀愛、不進告白池，僅解鎖摯友／友情結局）
// 註：好感度與內部數值皆在背景判定，UI 不顯示具體好感數字與加減幅度

const ROUTE_CONFIG = {
  shenYao: { name: "沈曜", type: "romance", lockFlag: "shenYao_locked", endingTitle: "未完星光的合奏戀人" },
  guTingYu: { name: "顧廷宇", type: "romance", lockFlag: "guTingYu_locked", endingTitle: "棋局之外的唯一籌碼" },
  linMoLi: { name: "林茉莉", type: "bestie", lockFlag: "linMoLi_bestie_locked", endingTitle: "糖霜卸下後的摯友" },
  aBao: { name: "阿寶", type: "bestie", lockFlag: "aBao_bestie_locked", endingTitle: "快門背後的翻案搭檔" }
};

const DATE_VENUES_SYNC = {
  shopping_street: "商店街",
  park: "公園",
  spa: "SPA 館",
  cinema: "電影院"
};

function ensureMainRelationshipState(state) {
  state.affection = state.affection || { shenYao: 0, guTingYu: 0, linMoLi: 0, aBao: 0 };
  state.romanceFlags = state.romanceFlags || {};
  state.bestieFlags = state.bestieFlags || {};
  state.triggeredRomanceEvents = Array.isArray(state.triggeredRomanceEvents) ? state.triggeredRomanceEvents : [];
  state.dateHistory = Array.isArray(state.dateHistory) ? state.dateHistory : [];
  state.romanceGuards = state.romanceGuards || {
    lastDateCharId: null,
    consecutiveDates: 0,
    rejectedWeeks: { shenYao: -99, guTingYu: -99 },
    reconciled: { shenYao: false, guTingYu: false }
  };

  // 防呆：林茉莉、阿寶絕不允許殘留戀愛鎖定旗標
  delete state.romanceFlags.linMoLi_locked;
  delete state.romanceFlags.aBao_locked;
  return state;
}

/**
 * 取得可觸發的主線事件（不限年份；林茉莉／阿寶只回傳摯友向事件，不進戀愛告白）
 */
function getEligibleMainEvents(state, charId = null) {
  ensureMainRelationshipState(state);
  const pool = typeof ROMANCE_THRESHOLD_EVENTS !== "undefined" ? ROMANCE_THRESHOLD_EVENTS : [];
  const seen = new Set(state.triggeredRomanceEvents);

  return pool.filter((ev) => {
    if (charId && ev.character !== charId) return false;
    if (seen.has(ev.id)) return false;

    const cfg = ROUTE_CONFIG[ev.character];
    if (!cfg) return false;

    // 摯友線角色排除戀愛告白階段（confession）
    if (cfg.type === "bestie" && ev.stage === "confession") return false;

    const aff = state.affection[ev.character] ?? 0;
    return aff >= (ev.minAffection ?? 35);
  });
}

/**
 * 對齊 EXCLUSIVE_DATE_SCRIPTS 與主線狀態機：
 * - 回傳四大地點專屬對話與選項
 * - 同步檢查是否有可順帶解鎖的門檻事件（僅供劇情提示，不強制覆蓋日常約會）
 */
function buildAlignedDateSession(state, charId, venueId) {
  ensureMainRelationshipState(state);
  const cfg = ROUTE_CONFIG[charId];
  if (!cfg) return null;

  const venueKey = DATE_VENUES_SYNC[venueId] ? venueId : "park";
  const baseSession =
    typeof buildExclusiveDateSession === "function"
      ? buildExclusiveDateSession(state, charId, venueKey)
      : null;

  const eligibleEvents = getEligibleMainEvents(state, charId);
  const milestoneEvent = eligibleEvents[0] || null;

  return {
    ...(baseSession || {
      charId,
      characterName: cfg.name,
      venueId: venueKey,
      venueName: DATE_VENUES_SYNC[venueKey],
      stressDelta: -6,
      showCG: false,
      cgPath: null,
      lines: [],
      choices: [],
      closing: ""
    }),
    routeType: cfg.type,
    milestoneEventId: milestoneEvent ? milestoneEvent.id : null,
    milestoneStage: milestoneEvent ? milestoneEvent.stage : null
  };
}

/**
 * 主線事件結算（含鎖定互斥防呆：雙男主擇一鎖定，摯友線僅寫入 bestieFlags）
 */
function resolveMainRelationshipEvent(state, eventId, choiceIndex) {
  ensureMainRelationshipState(state);
  const pool = typeof ROMANCE_THRESHOLD_EVENTS !== "undefined" ? ROMANCE_THRESHOLD_EVENTS : [];
  const ev = pool.find((item) => item.id === eventId);
  const choice = ev?.choices?.[choiceIndex];
  if (!ev || !choice) return { ok: false, reason: "invalid_event_or_choice" };

  const cfg = ROUTE_CONFIG[ev.character];
  if (!cfg) return { ok: false, reason: "unknown_character" };

  if (!state.triggeredRomanceEvents.includes(ev.id)) {
    state.triggeredRomanceEvents.push(ev.id);
  }

  const fx = choice.internalEffects || {};
  state.stats = state.stats || {};
  for (const [k, v] of Object.entries(fx)) {
    if (k === "affection" || k === "romanceFlag") continue;
    state.stats[k] = Math.max(0, Math.min(120, (state.stats[k] || 0) + v));
  }

  if (fx.affection) {
    for (const [targetId, delta] of Object.entries(fx.affection)) {
      state.affection[targetId] = Math.max(
        0,
        Math.min(100, (state.affection[targetId] || 0) + delta)
      );
    }
  }

  if (cfg.type === "romance") {
    if (fx.romanceFlag === "shenYao_locked" || fx.romanceFlag === "guTingYu_locked") {
      // 鎖定單一戀愛路線，清除另一位男主鎖定避免雙鎖衝突
      state.romanceFlags.shenYao_locked = fx.romanceFlag === "shenYao_locked";
      state.romanceFlags.guTingYu_locked = fx.romanceFlag === "guTingYu_locked";
    }
  } else {
    // 摯友線：不寫入 romanceFlags，改寫入 bestieFlags
    if ((state.affection[ev.character] ?? 0) >= 60) {
      state.bestieFlags[cfg.lockFlag] = true;
    }
  }

  return {
    ok: true,
    routeType: cfg.type,
    eventId: ev.id,
    resultText: choice.resultText
  };
}

/**
 * 156 週／結局結算：整合戀愛鎖定、摯友結局、獎項與代表作
 */
function evaluateFinalRelationshipAndEnding(state, milestoneSummary = null) {
  ensureMainRelationshipState(state);

  let romanceEnding = null;
  if (state.romanceFlags.shenYao_locked) {
    romanceEnding = { charId: "shenYao", ...ROUTE_CONFIG.shenYao, locked: true };
  } else if (state.romanceFlags.guTingYu_locked) {
    romanceEnding = { charId: "guTingYu", ...ROUTE_CONFIG.guTingYu, locked: true };
  } else {
    const sy = state.affection.shenYao ?? 0;
    const gt = state.affection.guTingYu ?? 0;
    if (Math.max(sy, gt) >= 65) {
      const winner = sy >= gt ? "shenYao" : "guTingYu";
      romanceEnding = { charId: winner, ...ROUTE_CONFIG[winner], locked: false };
    }
  }

  const bestieEndings = ["linMoLi", "aBao"]
    .filter((charId) => {
      const cfg = ROUTE_CONFIG[charId];
      return Boolean(state.bestieFlags[cfg.lockFlag]) || (state.affection[charId] ?? 0) >= 55;
    })
    .map((charId) => ({ charId, ...ROUTE_CONFIG[charId] }));

  const careerTier =
    (milestoneSummary?.earnedAwards?.length || 0) >= 3
      ? "星光天后傳奇"
      : (milestoneSummary?.worksSummary?.total || 0) >= 12
        ? "實力派代表作路線"
        : "穩健成長路線";

  return {
    careerTier,
    romanceEnding, // null 代表走事業／單身或摯友收尾
    bestieEndings, // 林茉莉、阿寶以摯友身分並列收尾
    worksSummary: milestoneSummary?.worksSummary || null,
    earnedAwards: milestoneSummary?.earnedAwards || []
  };
}
// ===== 《星光卡士達》156 週結局說明文字表 =====
const ENDING_DESCRIPTIONS = {
  romance: {
    shenYao_locked_true: {
      title: "未完星光的合奏戀人",
      subtitle: "沈曜・戀愛結局",
      description: "錄音室的紅燈熄滅後，沈曜沒有再戴上冷冰冰的監聽耳機，而是牽著夏雨澄走向共同的舞台。"
    },
    shenYao_locked: {
      title: "毒舌製作人的偏愛",
      subtitle: "沈曜・戀愛結局",
      description: "他依舊會在排練時挑剔換氣，卻總在收工後替夏雨澄留一盞燈與溫熱的茶。"
    },
    guTingYu_locked_true: {
      title: "棋局之外的唯一籌碼",
      subtitle: "顧廷宇・戀愛結局",
      description: "顧廷宇收起所有風控算計，把最不划算的餘生條款留給夏雨澄，在燈亮前始終守在門外。"
    },
    guTingYu_locked: {
      title: "顧問席上的低調誓約",
      subtitle: "顧廷宇・戀愛結局",
      description: "合約之外，他學會用不強求的溫柔陪著夏雨澄走過每一場風浪。"
    },
    undecided: {
      title: "未完的餘韻",
      subtitle: "好感已近門檻，尚未寫下最終答案",
      description:
        "你們之間仍有未說出口的默契與牽掛。獎座與掌聲已然到手，但那份關係還差最後一步確認——留待下一段故事繼續書寫。"
    }
  },
  bestie: {
    linMoLi_bestie_locked: {
      title: "糖霜卸下後的摯友",
      subtitle: "林茉莉・摯友結局",
      description: "卸下偶像包袱後，她們在沒有鎂光燈的午後聊著夢想與點心，友誼比獎座更長久。"
    },
    aBao_bestie_locked: {
      title: "快門背後的翻案搭檔",
      subtitle: "阿寶・摯友結局",
      description: "舊案塵埃落定，阿寶把相機調成最溫柔的焦段，永遠站在夏雨澄最信任的側邊。"
    }
  },
  career: {
    legend: {
      title: "星光天后傳奇",
      subtitle: "獎項與代表作雙收的巔峰時刻",
      description:
        "夏雨澄以作品與實力站上巔峰，四大獎項與代表作寫進產業史。無論身旁是否有伴侶同行，這座舞台都已徹底屬於你。"
    },
    acclaimed: {
      title: "實力派代表作路線",
      subtitle: "以作品說話的長青之路",
      description:
        "你沒有靠炒作登頂，而是靠一場場戲、一首首歌與一次次臨場救場累積出口碑。三年走完，你已成為業界最值得信賴的名字。"
    },
    steady: {
      title: "穩健成長路線",
      subtitle: "守住初衷的三年里程碑",
      description:
        "156 週的練習、通告與抉擇劃下句點，你保住了初衷與呼吸的空間。下一趟旅程才正要開始，未來的每一頁都由你自己決定。"
    }
  }
};

function enrichFinalEndingSummary(endingResult, state = {}) {
  const romKey = state?.romanceFlags?.shenYao_locked
    ? "shenYao_locked"
    : state?.romanceFlags?.guTingYu_locked
      ? "guTingYu_locked"
      : endingResult?.romanceEnding
        ? "undecided"
        : null;
  // 戀人結局依好感分兩種文案（75 以上為較深的版本）；判定邏輯不變
  const romKeyFinal = romKey === "shenYao_locked" && (state?.affection?.shenYao ?? 0) >= 75 ? "shenYao_locked_true"
    : romKey === "guTingYu_locked" && (state?.affection?.guTingYu ?? 0) >= 75 ? "guTingYu_locked_true"
      : romKey;

  const careerKey =
    endingResult?.careerTier === "星光天后傳奇"
      ? "legend"
      : endingResult?.careerTier === "實力派代表作路線"
        ? "acclaimed"
        : "steady";

  const bestieCards = (endingResult?.bestieEndings || [])
    .map((b) => ENDING_DESCRIPTIONS.bestie[b.lockFlag])
    .filter(Boolean);

  return {
    ...endingResult,
    careerDetail: ENDING_DESCRIPTIONS.career[careerKey],
    romanceDetail: romKeyFinal ? ENDING_DESCRIPTIONS.romance[romKeyFinal] : null,
    bestieDetails: bestieCards
  };
}

/* =====================================================================
 * 【整合接線】感情門檻事件 × 主線感情狀態機 × 結局結算
 *   - 感情事件不綁年份／週次：每週結算後，用 getEligibleRomanceEvents 撈出已達門檻、
 *     尚未觸發的事件，再依路線規則過濾（摯友線不進告白、雙男主擇一鎖定）
 *   - 選項結算走 resolveMainRelationshipEvent（含 shenYao_locked／guTingYu_locked 互斥）
 *   - 舊的「告白排約會」流程停用，改由門檻告白事件取代；舊存檔已排好的告白約會仍可完成
 *   - 約會改走 buildAlignedDateSession（由 dating_system_exclusive.js 呼叫）
 *   - 結局彈窗與第 156 週最終結算讀 evaluateFinalRelationshipAndEnding
 *   - UI 不顯示好感數字
 * ===================================================================== */
const ROMANCE_EVENT_BG = {
  sy_tension_studio: "ktv", sy_confession_ferris: "amusement_park",
  gt_tension_office: "cinema", gt_confession_park: "park",
  lml_tension_dressing: "stage", ab_tension_photo: "street"
};
const LEADS = ["shenYao", "guTingYu"];
const heroText2 = (t) => String(t || "").replace(/夏雨澄/g, "{heroName}").replace(/雨澄/g, "{heroName}");
// 摯友線（阿寶）的心動事件語氣調整為搭檔情誼，避免與摯友路線矛盾
(function () {
  const ab = ROMANCE_THRESHOLD_EVENTS.find((e) => e.id === "ab_tension_photo");
  if (ab) {
    ab.dialogue[1].text = "我拍過很多人最狼狽的樣子，只有你，讓我每次按下快門前都先想想：這張會不會讓你受傷。";
    ab.choices[0].resultText = "阿寶咧嘴一笑，把底片塞進她手心：『只給你看，算是搭檔福利。』";
  }
})();
// 顧廷宇心動事件改在電影院：開場敘述配合場景
(function () {
  const gt = ROMANCE_THRESHOLD_EVENTS.find((e) => e.id === "gt_tension_office");
  if (gt) gt.dialogue[0].text = "散場後的影廳只剩片尾字幕還在跑，顧廷宇從外套內袋拿出一份修改過的保密條款，輕輕放到夏雨澄手邊。";
})();
const lockedLead = () => LEADS.find((c) => state.romanceFlags && state.romanceFlags[c + "_locked"]) || null;

// 鎖定旗標 → 主程式的交往狀態（聊天語氣、牽手擁抱、送回家等沿用原系統）
function syncRelationshipStatus() {
  ensureMainRelationshipState(state);
  const lock = lockedLead();
  for (const ch of LEADS) {
    const rel = relRec(ch);
    if (ch === lock) { if (rel.status !== "dating") { rel.status = "dating"; rel.partnerSinceWeek = state.week; } }
    else if (rel.status === "dating") rel.status = "none";
  }
}

// 時間＋互動門檻：好感夠了還要相處夠久、約會夠多，才會進入心動／告白
const ROMANCE_GATES = {
  lead:   { tension: { minWeek: 40, minDates: 3 }, confession: { minWeek: 105, minDates: 8, weeksAfterTension: 16 } },
  bestie: { tension: { minWeek: 26, minDates: 2 }, confession: { minWeek: 999, minDates: 99 } }
};
function leadDateCount(ch) { return (state.dateCounts && state.dateCounts[ch]) || 0; }
function romanceGateOk(ev) {
  // 顧廷宇：未完成第 1 年好朋友里程碑前，心動／告白一律跳過；地點守衛
  if (ev.character === "guTingYu" && typeof window.canTriggerGuTingYuConfession === "function"
    && !window.canTriggerGuTingYuConfession(state, { location: ROMANCE_EVENT_BG[ev.id] })) return false;
  // 顧廷宇心動事件（深夜修改保密條款）屬於第 2 年劇情：第 1 年結束前不觸發
  if (ev.character === "guTingYu" && ev.stage === "tension" && state.week < 53) return false;
  // 挽回後重新開啟的告白：至少再等 6 週
  if (ev.character === "guTingYu" && ev.stage === "confession" && state.guExtra && state.guExtra.reopenWeek && state.week - state.guExtra.reopenWeek < 6) return false;
  const g = ROMANCE_GATES[LEADS.includes(ev.character) ? "lead" : "bestie"][ev.stage];
  if (!g) return true;
  if (state.week < g.minWeek || leadDateCount(ev.character) < g.minDates) return false;
  if (g.weeksAfterTension) {
    const t = ROMANCE_THRESHOLD_EVENTS.find((e) => e.character === ev.character && e.stage === "tension");
    if (!t || !(state.triggeredRomanceEvents || []).includes(t.id)) return false;   // 要先經過心動事件
    const tw = state.romanceEventWeek && state.romanceEventWeek[t.id];   // 舊存檔沒有紀錄週數 → 不再等待
    if (tw && state.week - tw < g.weeksAfterTension) return false;
  }
  return true;
}
// 約會次數（所有地點都算，含角色邀約的約會）
const _playDatesCount = window.playDates;
window.playDates = function (list, done) {
  state.dateCounts = state.dateCounts || {};
  for (const p of list || []) state.dateCounts[p.characterId] = (state.dateCounts[p.characterId] || 0) + 1;
  return _playDatesCount(list, done);
};

// 可觸發的感情事件：門檻達標＋路線過濾＋單一鎖定
function eligibleRomanceEventsNow() {
  ensureMainRelationshipState(state);
  const mainIds = new Set(getEligibleMainEvents(state).map((e) => e.id));
  const lock = lockedLead();
  return getEligibleRomanceEvents(state).filter((ev) => {
    if (!mainIds.has(ev.id)) return false;
    if (window.canInteractWithCharacter && !window.canInteractWithCharacter(state, ev.character).allowed) return false;   // 未認識前不觸發
    if (ev.stage === "confession" && lock) return false;   // 已鎖定一位男主：不再出現告白事件
    return romanceGateOk(ev);
  });
}

function afterRomanceResolve() {
  if (typeof enforceStatCaps === "function") enforceStatCaps(state);
  syncRelationshipStatus();
  renderTopBar(); renderStage(); saveGame(false);
}

function playRomanceThresholdEvent(ev, done) {
  const ch = ev.character, bg = ROMANCE_EVENT_BG[ev.id] || "street";
  const cg = typeof window.dateCgImage === "function" ? window.dateCgImage(ch, ev.cg) : null;
  const story = {
    id: ev.id, character: ch, title: ev.id, cg, bg, mood: "happy", endFx: null, unlockClue: null,
    lines: ev.dialogue.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText2(l.text) })),
    choices: ev.choices.map((c, i) => ({ text: heroText2(c.label), effects: {}, affection: {},
      onPick: () => { const r = resolveMainRelationshipEvent(state, ev.id, i); afterRomanceResolve(); return heroText2(r.resultText); } }))
  };
  playStoryEvent(story, bg, () => { if (locState.open) locLeave(); done(); });
}

// 取代舊的 romanceTick：每週最多播一個門檻事件
// 感情門檻事件（心動＋告白）：好感達門檻後，由角色「主動邀約」排入約會，赴約當天才播
const ROMANCE_INVITE_LINES = {
  sy_tension_studio: ["……這週有空嗎？KTV 包廂我訂好了。", "就當作是練歌。別想太多。"],
  sy_confession_ferris: ["這週空一天給我。……遊樂園的票，我已經買好了。", "別問為什麼。來就是了。"],
  gt_tension_office: ["這週找個晚上，陪我看場電影吧。", "片子你挑。散場後，有件事想跟你聊。"],
  gt_confession_park: ["這週找一天，陪我去公園走走吧。", "有些話，我想在不是工作的地方，好好跟你說。"],
  lml_tension_dressing: ["這週來後台找我！", "我有東西要給你看，不准說不喔。"],
  ab_tension_photo: ["這週陪我去街上拍一輪？", "搭檔專屬外拍，不收錢。"]
};
const ROMANCE_VENUE_LABEL = { ktv: "KTV 包廂", amusement_park: "有摩天輪的遊樂園", park: "公園", cinema: "電影院", office: "公司辦公室", stage: "後台化妝間", street: "街角" };
const pendingConfessionPlan = (id) => (state.scheduledDates || []).find((p) => !p.completed && p.romanceEventId === id);
const hasRomancePlan = (ch) => (state.scheduledDates || []).some((p) => !p.completed && p.romanceEventId && p.characterId === ch);
window.hasRomanceInvitePending = hasRomancePlan;
function inviteForConfession(ev, done) {
  const ch = ev.character, vid = ROMANCE_EVENT_BG[ev.id] || "park";
  const venue = { id: vid, label: ROMANCE_VENUE_LABEL[vid] || vid, bg: vid };
  // 同一週已排的其他約會（同一角色）取消，避免一週約兩次
  const dup = (state.scheduledDates || []).filter((p) => !p.completed && p.characterId === ch && p.targetWeek === state.week && !p.romanceEventId);
  if (dup.length) {
    const ids = new Set(dup.map((p) => "date:" + p.id));
    state.scheduledDates = state.scheduledDates.filter((p) => !dup.includes(p));
    state.weekPlan = state.weekPlan.map((t) => (ids.has(t) ? "rest_home" : t));
  }
  const taken = (state.scheduledDates || []).filter((p) => !p.completed && p.targetWeek === state.week).map((p) => p.targetDayIndex);
  const day = [5, 6, 4, 3, 2, 1, 0].find((i) => !taken.includes(i));
  if (day === undefined) { done(); return; }
  const plan = scheduleDatePlan(state, { characterId: ch, venueId: venue.id, venueName: venue.label, venueBg: venue.bg, targetWeek: state.week, targetDayIndex: day });
  if (!plan || !plan.id) { done(); return; }
  plan.isConfession = true; plan.romanceEventId = ev.id;
  saveGame(false); renderPlanner(); renderStage();
  const m = CHARACTERS_META[ch], lines = (ROMANCE_INVITE_LINES[ev.id] || ["這週，陪我出去一趟吧。"]).map((t) => ({ speaker: m.name, text: t }));
  enterScene("office", ch, "scene", null);
  showDialogue([...lines, { speaker: "系統", text: `${m.name} 約你本週${DAYS[day]}（${dayDateLabel(state.week, day)}）在「${venue.label}」見面。` }], null, () => { locLeave(); done(); }, { npc: ch, hideFx: true });
}
const _confessionEvent = window.confessionEvent;
window.confessionEvent = function (ch, plan) {
  const ev = plan && plan.romanceEventId && ROMANCE_THRESHOLD_EVENTS.find((e) => e.id === plan.romanceEventId);
  if (!ev) return _confessionEvent(ch, plan);
  if (!eligibleRomanceEventsNow().some((e) => e.id === ev.id)) {   // 赴約前條件已失效（例如已與另一位鎖定）→ 一般約會
    return { id: "date_soft_" + plan.id, character: ch, title: "", bg: plan.venueBg, mood: "happy", unlockClue: null, choices: [], endFx: { stress: -6 },
      lines: [{ speaker: "系統", text: `{heroName} 與 ${CHARACTERS_META[ch].name} 在「${plan.venueName}」度過了安靜的一天。` }] };
  }
  return {
    id: ev.id, character: ch, title: ev.id, cg: typeof window.dateCgImage === "function" ? window.dateCgImage(ch, ev.cg) : null,
    bg: plan.venueBg, mood: "happy", endFx: null, unlockClue: null,
    lines: ev.dialogue.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText2(l.text) })),
    choices: ev.choices.map((c, i) => ({ text: heroText2(c.label), effects: {}, affection: {},
      onPick: () => { state.romanceEventWeek = state.romanceEventWeek || {}; state.romanceEventWeek[ev.id] = state.week;
        const r = withAffectionSource("romance", () => resolveMainRelationshipEvent(state, ev.id, i)); afterRomanceResolve(); return heroText2(r.resultText); } }))
  };
};
window.romanceTick = function (done) {
  syncRelationshipStatus();
  if (state.ended) { done(); return; }
  const list = eligibleRomanceEventsNow();
  // 同一週已播過顧廷宇的補充／暗線事件：他的心動／告白邀約順延到下週，避免同週疊兩段
  const guBusy = (e) => e.character === "guTingYu" && state.guExtra && state.guExtra.lastWeek === state.week;
  const ev = list.find((e) => !pendingConfessionPlan(e.id) && !hasRomancePlan(e.character) && !guBusy(e));
  if (!ev) { done(); return; }
  inviteForConfession(ev, done);
};

// 舊存檔已排好的告白約會：答應時同步鎖定，並視同已觸發門檻告白
const _resolveConfession = window.resolveConfession;
window.resolveConfession = function (s, ch, accepted) {
  const r = _resolveConfession(s, ch, accepted);
  ensureMainRelationshipState(s);
  const conf = ROMANCE_THRESHOLD_EVENTS.find((e) => e.character === ch && e.stage === "confession");
  if (conf && !s.triggeredRomanceEvents.includes(conf.id)) s.triggeredRomanceEvents.push(conf.id);
  if (accepted) { s.romanceFlags.shenYao_locked = ch === "shenYao"; s.romanceFlags.guTingYu_locked = ch === "guTingYu"; syncRelationshipStatus(); }
  return r;
};

// 結局對話：職涯結局＋感情／摯友結局（文字取自 ENDING_DESCRIPTIONS，不顯示好感數字）
const NO_ROMANCE = { title: "獨自發光的星軌", subtitle: "單身／專注自我・感情結局", description: "沒有依附任何人的名字，夏雨澄以最完整的自己站上第 156 週的終點。" };
function finalEndingDetail(summary) {
  return enrichFinalEndingSummary(evaluateFinalRelationshipAndEnding(state, summary), state);
}
function relationshipEndingLines() {
  let summary = null;
  try { summary = typeof buildMilestoneSummary === "function" ? buildMilestoneSummary(state, Math.max(state.maxWeeks, state.week - 1)) : null; } catch (e) { summary = null; }
  const res = finalEndingDetail(summary);
  const card = (icon, d) => ({ speaker: `${icon} ${d.title}`, text: heroText2(`【${d.subtitle}】\n${d.description}`) });
  const lines = [card("🌟", res.careerDetail), card("💞", res.romanceDetail || NO_ROMANCE), ...res.bestieDetails.map((d) => card("🤝", d))];
  return { lines, res };
}
const _checkEnding = window.checkEndingOrContinue;
window.checkEndingOrContinue = function () {
  const wasEnded = state.ended;
  _checkEnding();
  if (!wasEnded && state.ended && activeDialogueQueue) {
    const { lines, res } = relationshipEndingLines();
    state.finalRelationshipResult = { careerTier: res.careerTier, romance: res.romanceEnding ? res.romanceEnding.charId : null, besties: res.bestieEndings.map((b) => b.charId) };
    activeDialogueQueue.lines.splice(1, 0, ...lines.map((l) => ({ ...l, text: fmtText(l.text) })));
    renderDialogueStep();
    saveGame(false);
  }
};

Object.assign(window, {
  ROMANCE_THRESHOLD_EVENTS, ROUTE_CONFIG, getEligibleRomanceEvents, resolveRomanceThresholdChoice, getEligibleMainEvents,
  buildAlignedDateSession, resolveMainRelationshipEvent, ENDING_DESCRIPTIONS, enrichFinalEndingSummary, finalEndingDetail, evaluateFinalRelationshipAndEnding, ensureMainRelationshipState,
  eligibleRomanceEventsNow, relationshipEndingLines
});
})();
