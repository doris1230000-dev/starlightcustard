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
    cg: null,
    dialogue: [
      { speaker: "系統", text: "晚上，沈曜傳訊息給妳，說有一段新寫的旋律想讓妳聽聽。\n妳到錄音室時，發現裡面沒有其他工作人員。" },
      { speaker: "沈曜", text: "來了？" },
      { speaker: "沈曜", text: "這段還沒整理完，先聽聽看。" },
      { speaker: "系統", text: "他彈出一段柔和的旋律。" }
    ],
    choices: [
      {
        label: "這首歌有名字嗎？",
        internalEffects: { affection: { shenYao: 10 }, stress: -5 },
        resultText: "",
        after: [
          { speaker: "沈曜", text: "還沒有。" },
          { speaker: "夏雨澄", text: "那是寫給誰的？" },
          { speaker: "沈曜", text: "現在還不能告訴妳。" },
          { speaker: "夏雨澄", text: "這麼神祕？" },
          { speaker: "沈曜", text: "等完成再說。" },
          { speaker: "系統", text: "他將樂譜翻到下一頁。" },
          { speaker: "沈曜", text: "不過，我想讓妳先聽。" }
        ]
      },
      {
        label: "我覺得有點像一個人想說什麼，卻一直沒有說出口。",
        internalEffects: { affection: { shenYao: 7 }, stress: -7 },
        resultText: "",
        after: [
          { speaker: "系統", text: "沈曜停下手上的動作。" },
          { speaker: "沈曜", text: "妳聽出來了？" },
          { speaker: "夏雨澄", text: "是這個意思嗎？" },
          { speaker: "沈曜", text: "差不多。" },
          { speaker: "系統", text: "他重新彈了一次最後幾個音。" },
          { speaker: "沈曜", text: "有時候不說，也不代表沒有。" }
        ]
      }
    ]
  },
  {
    id: "sy_confession_ferris",
    character: "shenYao",
    stage: "confession",
    minAffection: 65,
    lockFlag: "shenYao_locked",
    cg: null,
    dialogue: [
      { speaker: "系統", text: "今天的行程結束後，妳和沈曜一起走在回程的路上。\n一路上，他比平常安靜。\n走到路口時，他忽然停下腳步。" },
      { speaker: "沈曜", text: "雨澄。" },
      { speaker: "夏雨澄", text: "嗯？" },
      { speaker: "沈曜", text: "我有件事想跟妳說。" },
      { speaker: "系統", text: "他似乎猶豫了一下，最後還是看向妳。" },
      { speaker: "沈曜", text: "其實，我最近常常在想一件事。" },
      { speaker: "沈曜", text: "以前找妳，是因為工作上有事情要確認。" },
      { speaker: "沈曜", text: "後來沒事也會想找妳，看到好吃的東西會想問妳要不要一起去，聽到喜歡的歌，也會想知道妳聽了會有什麼反應。" },
      { speaker: "系統", text: "他低頭笑了一下。" },
      { speaker: "沈曜", text: "我原本以為只是習慣了。" },
      { speaker: "沈曜", text: "但好像不是。" },
      { speaker: "系統", text: "他重新看向妳。" },
      { speaker: "沈曜", text: "我喜歡妳，雨澄。" },
      { speaker: "沈曜", text: "不是因為我們一起工作，也不是因為我覺得妳需要有人照顧。" },
      { speaker: "沈曜", text: "是我自己想靠近妳。" },
      { speaker: "沈曜", text: "如果妳也有一樣的想法，我想試著跟妳交往。" },
      { speaker: "沈曜", text: "這次不是以製作人的身分。" },
      { speaker: "沈曜", text: "是以一個喜歡妳的男人。" }
    ],
    choices: [
      {
        label: "其實，我也喜歡你。",
        internalEffects: { affection: { shenYao: 15 }, romanceFlag: "shenYao_locked" },
        resultText: "",
        after: [
          { speaker: "系統", text: "沈曜明顯愣了一下。" },
          { speaker: "沈曜", text: "……真的？" },
          { speaker: "夏雨澄", text: "不然你以為我為什麼一直答應跟你出來？" },
          { speaker: "系統", text: "沈曜忍不住笑了。" },
          { speaker: "沈曜", text: "也是。" },
          { speaker: "系統", text: "他伸出手，輕輕握住妳的手。" },
          { speaker: "沈曜", text: "那我們就正式交往吧。" },
          { speaker: "沈曜", text: "以後有什麼事情，直接跟我說，不要自己悶著。" }
        ]
      },
      {
        label: "你知道嗎？我其實等你這句話很久了。",
        internalEffects: { affection: { shenYao: 15 }, romanceFlag: "shenYao_locked" },
        resultText: "",
        after: [
          { speaker: "沈曜", text: "是嗎？" },
          { speaker: "夏雨澄", text: "你一直都沒有說，我還以為只有我這麼想。" },
          { speaker: "沈曜", text: "那看來我們兩個都不太坦率。" },
          { speaker: "系統", text: "他牽起妳的手。" },
          { speaker: "沈曜", text: "以後不用猜了。" },
          { speaker: "沈曜", text: "我會直接告訴妳。" }
        ]
      },
      {
        label: "我很珍惜你，但我想再想清楚一點。",
        internalEffects: { affection: { shenYao: 8 } },
        resultText: "",
        after: [
          { speaker: "系統", text: "沈曜點點頭。" },
          { speaker: "沈曜", text: "好，我不想讓妳因為一時的氣氛就答應我。" },
          { speaker: "沈曜", text: "妳不用急著給我答案。" },
          { speaker: "系統", text: "他笑了笑。" },
          { speaker: "沈曜", text: "我們還是可以像平常一樣相處。" }
        ]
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
      { speaker: "系統", text: "夜已經深了，辦公室只剩下幾盞燈還亮著。\n妳原本只是來拿遺忘的東西，卻發現顧廷宇還坐在辦公桌前。\n桌上的文件已經整理完畢，他卻沒有立刻離開。" },
      { speaker: "夏雨澄", text: "你還沒下班？" },
      { speaker: "顧廷宇", text: "剛處理完事情。" },
      { speaker: "系統", text: "他將桌上的文件收好，抬頭看著妳。" },
      { speaker: "顧廷宇", text: "最近妳好像總是把自己排得很滿。" },
      { speaker: "夏雨澄", text: "工作嘛，趁現在有機會，當然想多試試看。" },
      { speaker: "顧廷宇", text: "我知道妳很珍惜每個機會。" },
      { speaker: "顧廷宇", text: "只是有時候，我會覺得妳好像不太願意讓自己停下來。" },
      { speaker: "夏雨澄", text: "你是在擔心我嗎？" },
      { speaker: "系統", text: "顧廷宇沉默了片刻。" },
      { speaker: "顧廷宇", text: "如果我說是呢？" }
    ],
    choices: [
      {
        label: "那我是不是可以理解成，你已經不只是把我當成公司的藝人了？",
        internalEffects: { affection: { guTingYu: 10 }, stress: -4 },
        resultText: "顧廷宇看著妳，沒有立刻回答。\n過了一會兒，他才輕聲說：\n「妳其實一直都知道，不是嗎？」"
      },
      {
        label: "你對公司的其他藝人，也都這麼關心嗎？",
        internalEffects: { affection: { guTingYu: 7 } },
        resultText: "顧廷宇：「工作上的關心，當然一樣。」\n他停頓了一下。\n「但妳問的，應該不是這個。」\n他看向妳，語氣依舊平靜。\n「妳想聽的答案，我可以找個時間認真告訴妳。」"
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
      { speaker: "系統", text: "傍晚，兩人並肩走在公園裡。\n顧廷宇今天沒有談工作，也沒有帶任何文件。\n走了一段路後，他忽然停下腳步。" },
      { speaker: "顧廷宇", text: "雨澄，我有件事想跟妳說。" },
      { speaker: "系統", text: "他看著妳，神情比平時認真一些。" },
      { speaker: "顧廷宇", text: "認識妳之後，我發現自己開始期待一些原本不會期待的事。" },
      { speaker: "顧廷宇", text: "像是下班後能不能見到妳，或者妳今天過得好不好。" },
      { speaker: "系統", text: "他輕輕笑了一下。" },
      { speaker: "顧廷宇", text: "我想了很久，還是覺得應該親口告訴妳。" },
      { speaker: "顧廷宇", text: "我喜歡妳。" },
      { speaker: "顧廷宇", text: "不是因為妳是公司的藝人，也不是因為我習慣照顧妳。" },
      { speaker: "顧廷宇", text: "只是因為妳是夏雨澄。" },
      { speaker: "顧廷宇", text: "如果妳願意，我想正式以男朋友的身分陪在妳身邊。" }
    ],
    choices: [
      {
        label: "其實，我也等你說這句話很久了。",
        internalEffects: { affection: { guTingYu: 15 }, romanceFlag: "guTingYu_locked" },
        resultText: "顧廷宇明顯愣了一下，隨即露出少見的笑容。\n「是嗎？」\n「那看來，我確實應該早一點說。」",
        after: [
          { speaker: "系統", text: "顧廷宇明顯愣了一下，隨即露出少見的笑容。" },
          { speaker: "顧廷宇", text: "是嗎？" },
          { speaker: "顧廷宇", text: "那看來，我確實應該早一點說。" }
        ]
      },
      {
        label: "對不起，我現在還沒有辦法給你同樣的答案。",
        internalEffects: { affection: { guTingYu: 11 } },
        resultText: "顧廷宇沉默片刻，點了點頭。\n「沒關係。」\n「我不希望妳因為顧慮我的感受，就勉強自己做決定。」\n「我們先照原本的步調相處就好。」",
        after: [
          { speaker: "系統", text: "顧廷宇沉默片刻，點了點頭。" },
          { speaker: "顧廷宇", text: "沒關係。" },
          { speaker: "顧廷宇", text: "我不希望妳因為顧慮我的感受，就勉強自己做決定。" },
          { speaker: "顧廷宇", text: "我們先照原本的步調相處就好。" }
        ]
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
    state.stats[k] = Math.max(0, Math.min(k === "fame" ? 200 : k === "stress" ? 100 : Infinity, (state.stats[k] || 0) + v));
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
    state.stats[k] = Math.max(0, Math.min(k === "fame" ? 200 : k === "stress" ? 100 : Infinity, (state.stats[k] || 0) + v));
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
    .filter((charId) => isBestieDeep(state, charId))
    .map((charId) => ({ charId, ...ROUTE_CONFIG[charId] }));

  return {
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
        "你們之間仍有未說出口的默契與牽掛。三年的舞台走完了，那份關係還差最後一步確認——留待下一段故事繼續書寫。"
    }
  },
  bestie: {
    dual: {
      title: "雙生星光與守夜人",
      subtitle: "林茉莉＆阿寶・摯友結局",
      description: "鏡頭前有茉莉的笑聲兜底，鏡頭後有阿寶的快門護航，三人守住了不被收編的默契。"
    },
    linMoLi_bestie_locked: {
      title: "糖霜卸下後的摯友",
      subtitle: "林茉莉・摯友結局",
      description: "卸下偶像包袱後，她們在沒有鎂光燈的午後聊著夢想與點心，友誼比獎座更長久。"
    },
    aBao_bestie_locked: {
      title: "快門背後的翻案搭檔",
      subtitle: "阿寶・摯友結局",
      description: "風聲平息之後，阿寶把相機調成最溫柔的焦段，永遠站在夏雨澄最信任的側邊。"
    }
  }
};

// ===== 15 種藝能結局（依 priority 由高到低，第一個符合者成立）=====
// 三年下來能力值幾乎都會練滿，所以主要看「真正殺青的作品、得獎、主要發展領域」；能力值只當基本門檻。
// ctx.primary：主要發展領域 music／screen（戲劇＋電影）／ad（廣告＋主持），由該領域的得獎與作品數決定
const CAREER_ENDINGS = [
  { id: "legend_queen", priority: 100, title: "星光天后傳奇", subtitle: "四大獎項全數到手的巔峰時刻",
    description: "廣告、音樂、戲劇、年度天后，四座獎盃一起抱在懷裡，沉得差點拿不動。往後的新人談起目標，第一個說出口的名字，就是夏雨澄。",
    match: (c) => c.distinctAwards >= 4 && c.wins.queen >= 2 && c.totalWins >= 8 && c.fame >= 150 },
  { id: "triple_threat_goddess", priority: 95, title: "三棲國民女神", subtitle: "歌唱、戲劇、廣告全面開花",
    description: "早上的廣告是她，通勤時耳機裡的歌是她，晚上追的劇也是她。夏雨澄沒有只選一條路，而是把每一條都走成了自己的樣子。",
    match: (c) => Math.min(c.singing, c.acting, c.charm) >= 75 && c.works.music >= 3 && c.works.screen >= 3 && c.works.ad >= 3 && c.totalWins >= 3 && c.fame >= 100 },
  { id: "golden_song_diva", priority: 90, title: "金曲歌后・聲動時代", subtitle: "兩度以上奪下最佳音樂獎",
    description: "前奏才響起兩拍，全場已經開始合唱。夏雨澄的聲音陪許多人走過了最難熬的那幾年，也成了這個時代的記號。",
    match: (c) => c.primary === "music" && c.singing >= 85 && c.wins.music >= 2 },
  { id: "cinema_powerhouse", priority: 89, title: "影后級實力派", subtitle: "兩度以上奪下最佳戲劇／電影獎",
    description: "導演喊卡之後，現場安靜了好幾秒。夏雨澄演過的那些人，都像真的在某個地方活過；劇本，開始為她而寫。",
    match: (c) => c.primary === "screen" && c.acting >= 85 && c.wins.screen >= 2 },
  { id: "red_carpet_muse", priority: 88, title: "時尚謬思・紅毯女王", subtitle: "兩度以上奪下最佳廣告代言獎",
    description: "只要夏雨澄踏上紅毯，隔天的版面就已經決定了。品牌找她，不只因為她好看，更因為她讓人相信那份喜歡是真的。",
    match: (c) => c.primary === "ad" && c.charm >= 85 && c.wins.ad >= 2 },
  { id: "truth_singer", priority: 85, title: "真相歌者・星光歸位", subtitle: "讓那首歌回到原本的名字之下",
    description: "《未完成的星光》的創作者欄位，終於補上了該有的名字。每次唱到尾段的清唱，夏雨澄都會閉上眼睛——那是兩代人一起完成的歌。",
    match: (c) => c.primary === "music" && c.creditRestored && c.singing >= 70 && c.works.music >= 3 },
  { id: "twin_stage_partner", priority: 82, title: "雙生舞台・傳奇搭檔", subtitle: "與林茉莉並肩的歌影雙棲之路",
    description: "一個人站在台上很耀眼，兩個人站在一起，卻是另一種光。夏雨澄和林茉莉的名字常被寫在同一行，誰也沒有蓋過誰。",
    match: (c) => c.bestie.linMoLi && c.works.music >= 3 && c.works.screen >= 3 && c.totalWins >= 1 && c.fame >= 100 },
  { id: "custard_ace", priority: 78, title: "卡士達金牌王牌", subtitle: "公司最可靠的招牌藝人",
    description: "白板上的行程，有一半寫著夏雨澄的名字。卡士達娛樂從一間小公司走到今天，每個人都知道，最忙的那幾年是誰撐起來的。",
    match: (c) => c.totalWins >= 3 && c.works.total >= 12 && c.money >= 30000 },
  { id: "indie_songwriter", priority: 74, title: "獨立唱作人・自由之聲", subtitle: "不追排行榜的音樂之路",
    description: "場地不大，燈光也不多，但每個人都是為了聽歌而來。夏雨澄寫自己想寫的，唱自己相信的，這樣就很好。",
    match: (c) => c.primary === "music" && c.focused && c.singing >= 65 && c.works.music >= 2 && c.fame < 150 },
  { id: "auteur_darling", priority: 72, title: "劇場與藝術電影寵兒", subtitle: "導演指名的那張臉",
    description: "片子不一定賣座，但影評總會特別提到她。夏雨澄挑劇本的標準很簡單：這個角色，值不值得花三個月去理解。",
    match: (c) => c.primary === "screen" && c.focused && c.acting >= 70 && c.works.screen >= 3 && c.wins.screen >= 1 && c.fame < 150 },
  { id: "variety_headline_queen", priority: 70, title: "綜藝與話題女王", subtitle: "螢光幕前的人氣保證",
    description: "只要她在，節目就不會冷場。獎座或許不多，可是打開電視、滑開手機，總會看見夏雨澄笑著接住下一個梗。",
    match: (c) => c.primary === "ad" && c.focused && c.charm >= 60 && c.works.ad >= 4 && c.fame >= 80 && c.totalWins <= 1 },
  { id: "steady_pro", priority: 60, title: "穩健實力派藝人", subtitle: "以作品說話的長青之路",
    description: "沒有一夜爆紅，也沒有大起大落。夏雨澄靠著一件件作品累積口碑，成了業界提到「找她就放心」時，會想起的那個人。",
    match: (c) => Math.max(c.singing, c.acting, c.charm) >= 50 && (c.works.total >= 6 || (c.works.total >= 3 && c.totalWins >= 1)) },
  { id: "behind_the_scenes_producer", priority: 50, title: "幕後製作／企劃推手", subtitle: "從鏡頭前走到鏡頭後",
    description: "追查舊企劃的那段日子，讓夏雨澄發現自己更喜歡把故事拼湊完整。她把麥克風交給新人，自己坐進了控制室。",
    match: (c) => c.works.total >= 2 && c.clues >= 5 },
  { id: "quiet_healing_drifter", priority: 40, title: "低調療癒・生活旅人", subtitle: "把日子過成喜歡的樣子",
    description: "她沒有把行程塞滿，也不急著證明什麼。咖啡座的老位子、傍晚的公園、一把吉他——夏雨澄過得很好，這就是答案。",
    match: (c) => c.avgStress <= 35 },
  { id: "fresh_start", priority: 10, title: "未完待續・重新出發", subtitle: "下一次，會更知道方向",
    description: "三年很長，也很短。有些事還沒做到，但夏雨澄已經不是當初那個站在白板前發呆的新人了。背起吉他，再走一次吧。",
    match: () => true }
].sort((a, b) => b.priority - a.priority);

// 壓力過高、未滿三年就停下腳步
const BURNOUT_ENDING = { id: "burnout", title: "過度燃燒・暫別舞台", subtitle: "先把自己照顧好",
  description: "身體比她更早喊了停。夏雨澄放下行程表，回到有陽光的房間，吉他還靠在床邊——舞台會等她準備好。" };

// 已有圖片的藝能結局；沒列在這裡的只顯示文字
const ENDING_CG = {
  legend_queen: "assets/cg_end_legend_queen.jpg",
  triple_threat_goddess: "assets/cg_end_triple_threat_goddess.jpg"
};

const NO_ROMANCE_ENDING = { title: "獨自發光的星軌", subtitle: "單身／專注自我・感情結局",
  description: "沒有依附任何人的名字，夏雨澄以最完整的自己，走到了三年的終點。" };

const STAR_AFTERWORD = {
  original: { title: "那首歌的後來", subtitle: "《未完成的星光》・恢復署名", description: "唱片內頁的創作者欄位，寫著一個遲了很多年的名字。那首歌，終於被好好地唱完了。" },
  steady: { title: "那首歌的後來", subtitle: "《未完成的星光》・妥善保管", description: "Demo、筆記和文件都收在安全的地方。等到想說的那一天，夏雨澄會親口告訴大家，這首歌是誰寫的。" }
};

// 摯友情誼是否夠深：摯友事件已鎖定，或相處夠久（年終卡片與最終結局共用同一標準）
function isBestieDeep(state, charId) {
  const flags = state?.bestieFlags || {};
  return Boolean(flags[charId + "_bestie_locked"]) || (state?.affection?.[charId] ?? 0) >= 60;
}

function buildEndingContext(state = {}) {
  const st = state.stats || {}, w = { music: 0, screen: 0, ad: 0, total: 0 };
  for (const c of state.completedProjects || []) {
    const p = typeof getProject === "function" ? getProject(c.id) : null;
    if (!p || p.repeatable || c.renew) continue;               // 街頭試唱、廣告續約不算新作品
    const k = p.jobType === "drama" || p.jobType === "movie" ? "screen" : p.jobType;
    if (!(k in w)) continue;
    w[k] += 1; w.total += 1;
  }
  const counts = state.awardWinCounts || {}, earned = state.earnedAwards || [];
  const win = (id) => Math.max(counts[id] || 0, earned.includes(id) ? 1 : 0);
  const wins = { ad: win("award_best_ad"), music: win("award_best_music"), screen: win("award_best_acting"), queen: win("award_starlight_queen") };
  const all = Object.values(wins), score = (k) => wins[k] * 10 + w[k];
  const top = ["music", "screen", "ad"].reduce((a, b) => (score(b) > score(a) ? b : a));
  const flags = (state.star && state.star.flags) || {}, tr = state.stressTrack;
  return {
    singing: st.singing || 0, acting: st.acting || 0, charm: st.charm || 0, fame: st.fame || 0,
    money: state.money || 0, clues: (state.clues || []).length,
    avgStress: tr && tr.n ? tr.sum / tr.n : st.stress || 0,    // 舊存檔沒有紀錄時用目前壓力
    works: w, wins, totalWins: all.reduce((a, b) => a + b, 0), distinctAwards: all.filter((n) => n > 0).length,
    primary: w[top] > 0 ? top : null,
    focused: w[top] > 0 && w[top] * 2 > w.total,               // 該領域作品過半，才算專攻
    truth: Boolean(flags.star_truth_revealed), creditRestored: Boolean(flags.star_ending_original), storyKept: Boolean(flags.star_ending_steady),
    bestie: { linMoLi: isBestieDeep(state, "linMoLi"), aBao: isBestieDeep(state, "aBao") },
    early: (state.week || 1) <= (state.maxWeeks || 156)
  };
}
function resolveCareerEnding(ctx) {
  return ctx.early ? BURNOUT_ENDING : CAREER_ENDINGS.find((e) => e.match(ctx));
}

function enrichFinalEndingSummary(endingResult, state = {}) {
  const ctx = buildEndingContext(state), D = ENDING_DESCRIPTIONS, f = state.romanceFlags || {}, aff = state.affection || {};
  let romanceDetail = null;
  // 沈曜的深度結局連著《未完成的星光》，真相揭開後才成立
  if (f.shenYao_locked) romanceDetail = (aff.shenYao ?? 0) >= 75 && ctx.truth ? D.romance.shenYao_locked_true : D.romance.shenYao_locked;
  else if (f.guTingYu_locked) romanceDetail = (aff.guTingYu ?? 0) >= 75 ? D.romance.guTingYu_locked_true : D.romance.guTingYu_locked;
  else if (!ctx.early) romanceDetail = endingResult?.romanceEnding ? D.romance.undecided : NO_ROMANCE_ENDING;   // 提早結束時不替感情下定論
  const b = ctx.bestie;
  const bestieDetails = b.linMoLi && b.aBao ? [D.bestie.dual] : b.linMoLi ? [D.bestie.linMoLi_bestie_locked] : b.aBao ? [D.bestie.aBao_bestie_locked] : [];
  const career = resolveCareerEnding(ctx);
  // 「真相歌者」本身已經寫到這首歌，不再重複
  const starDetail = career.id === "truth_singer" ? null : ctx.creditRestored ? STAR_AFTERWORD.original : ctx.storyKept ? STAR_AFTERWORD.steady : null;
  return { ...endingResult, careerId: career.id, careerDetail: career, romanceDetail, bestieDetails, starDetail };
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
  sy_tension_studio: "training", sy_confession_ferris: "street",
  gt_tension_office: "office", gt_confession_park: "park",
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
  lead:   { tension: { minWeek: 40, minDates: 3 }, confession: { minWeek: 70, minDates: 8, weeksAfterTension: 16 } },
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
      after: c.after ? c.after.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText2(l.text) })) : null,
      onPick: () => { const r = resolveMainRelationshipEvent(state, ev.id, i); afterRomanceResolve(); return heroText2(r.resultText); } }))
  };
  playStoryEvent(story, bg, () => { if (locState.open) locLeave(); done(); });
}

// 取代舊的 romanceTick：每週最多播一個門檻事件
// 感情門檻事件（心動＋告白）：好感達門檻後，由角色「主動邀約」排入約會，赴約當天才播
const ROMANCE_INVITE_LINES = {
  sy_tension_studio: ["今晚有空嗎？", "有一段新寫的旋律，想讓妳先聽聽。"],
  sy_confession_ferris: ["這週工作結束後，一起走一段路吧。", "有件事，我想當面跟妳說。"],
  gt_tension_office: ["這週找個晚上，來辦公室一趟吧。", "等工作都收尾了，我有些話想跟妳說。"],
  gt_confession_park: ["這週找一天，陪我去公園走走吧。", "有些話，我想在不是工作的地方，好好跟你說。"],
  lml_tension_dressing: ["這週來後台找我！", "我有東西要給你看，不准說不喔。"],
  ab_tension_photo: ["這週陪我去街上拍一輪？", "搭檔專屬外拍，不收錢。"]
};
const ROMANCE_VENUE_LABEL = { training: "錄音室", ktv: "KTV 包廂", amusement_park: "有摩天輪的遊樂園", park: "公園", cinema: "電影院", office: "公司辦公室", stage: "後台化妝間", street: "街角" };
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
      after: c.after ? c.after.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText2(l.text) })) : null,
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

// 結局對話：藝能結局＋感情／摯友結局＋《未完成的星光》後記（不顯示好感數字）
function finalEndingDetail() {
  return enrichFinalEndingSummary(evaluateFinalRelationshipAndEnding(state), state);
}
function relationshipEndingLines() {
  const res = finalEndingDetail();
  const card = (icon, d) => ({ speaker: `${icon} ${d.title}`, text: heroText2(`【${d.subtitle}】\n${d.description}`) });
  const lines = [{ ...card("🌟", res.careerDetail), endCg: ENDING_CG[res.careerId] || null }];
  if (res.starDetail) lines.push(card("🎼", res.starDetail));
  if (res.romanceDetail) lines.push(card("💞", res.romanceDetail));
  lines.push(...res.bestieDetails.map((d) => card("🤝", d)));
  return { lines, res };
}
// 結局 CG：唸到藝能結局那一句時展開，下一句收起
let endingCgOpen = false;
const _renderStepEnding = window.renderDialogueStep;
window.renderDialogueStep = function () {
  const q = activeDialogueQueue, cg = (q && q.lines[q.index] && q.lines[q.index].endCg) || null;
  if (cg && !endingCgOpen) {
    endingCgOpen = true;
    openCg({ cg, bg: "stage" });
    const img = byId("cg-img"); img.onerror = () => { img.style.display = "none"; };
  } else if (!cg && endingCgOpen) { endingCgOpen = false; closeCg(); }
  return _renderStepEnding.apply(this, arguments);
};
// 結局後重新開啟遊戲：再播一次結局，不重新結算
window.replayEnding = function () {
  const o = state.week > state.maxWeeks ? ENDING_OPENING.final : ENDING_OPENING.early;
  showDialogue([{ speaker: o.title, text: fmtText(o.text) }, ...relationshipEndingLines().lines, { speaker: "系統", text: ENDING_AFTER_TEXT }]);
};
const _checkEnding = window.checkEndingOrContinue;
window.checkEndingOrContinue = function () {
  const wasEnded = state.ended;
  // 每週記一次壓力，結局用三年平均判斷「過得從不從容」
  const tr = state.stressTrack || (state.stressTrack = { week: 0, sum: 0, n: 0 });
  if (tr.week !== state.week) { tr.week = state.week; tr.sum += state.stats.stress || 0; tr.n += 1; }
  _checkEnding();
  if (!wasEnded && state.ended && activeDialogueQueue) {
    const { lines, res } = relationshipEndingLines();
    state.finalRelationshipResult = { career: res.careerId, romance: res.romanceEnding ? res.romanceEnding.charId : null, besties: res.bestieEndings.map((b) => b.charId) };
    activeDialogueQueue.lines.splice(1, 0, ...lines.map((l) => ({ ...l, text: fmtText(l.text) })));
    renderDialogueStep();
    saveGame(false);
  }
};

Object.assign(window, {
  ROMANCE_THRESHOLD_EVENTS, ROUTE_CONFIG, getEligibleRomanceEvents, resolveRomanceThresholdChoice, getEligibleMainEvents,
  buildAlignedDateSession, resolveMainRelationshipEvent, ENDING_DESCRIPTIONS, enrichFinalEndingSummary, finalEndingDetail, evaluateFinalRelationshipAndEnding, ensureMainRelationshipState,
  eligibleRomanceEventsNow, relationshipEndingLines, isBestieDeep, buildEndingContext, resolveCareerEnding, CAREER_ENDINGS
});
})();
