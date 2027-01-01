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
      { speaker: "系統", text: "他坐在鋼琴前，彈出一段柔和的旋律。\n妳不知不覺靠了過去，手輕輕搭在琴邊。" },
      { speaker: "夏雨澄", text: "好好聽……" },
      { speaker: "系統", text: "沈曜沒有停下來，只是抬起頭看向妳，像是在等妳說下去。" }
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
          { speaker: "系統", text: "他看了一眼譜架上還沒寫完的樂譜，手指沒有離開琴鍵。" },
          { speaker: "沈曜", text: "不過，我想讓妳先聽。" }
        ]
      },
      {
        label: "我覺得有點像一個人想說什麼，卻一直沒有說出口。",
        internalEffects: { affection: { shenYao: 7 }, stress: -7 },
        resultText: "",
        after: [
          { speaker: "系統", text: "沈曜的手指在琴鍵上停了一下。" },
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
      { speaker: "系統", text: "他朝妳伸出手，卻在快要碰到的地方停了下來。" },
      { speaker: "沈曜", text: "如果妳也有一樣的想法，我想試著跟妳交往。" },
      { speaker: "沈曜", text: "這次不是以製作人的身分。" },
      { speaker: "沈曜", text: "只是一個喜歡妳的男人，想問妳願不願意。" }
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
          { speaker: "系統", text: "停在半空中的那隻手，終於輕輕握住了妳的手。" },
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
          { speaker: "系統", text: "沈曜慢慢收回手，點點頭。" },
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
    cg: null,
    dialogue: [
      { speaker: "系統", text: "夜已經深了，辦公室只剩下幾盞燈還亮著。\n妳原本只是來拿遺忘的東西，卻發現顧廷宇還沒離開。\n他的西裝外套掛在椅背上，領帶鬆開了一點，桌上的文件已經整理完畢。" },
      { speaker: "夏雨澄", text: "你還沒下班？" },
      { speaker: "顧廷宇", text: "剛處理完事情。" },
      { speaker: "系統", text: "他靠坐在辦公桌邊，沒有起身，只是抬頭看著妳。\n從這個角度看過去，他的眉頭一直沒有鬆開。" },
      { speaker: "顧廷宇", text: "最近妳好像總是把自己排得很滿。" },
      { speaker: "夏雨澄", text: "工作嘛，趁現在有機會，當然想多試試看。" },
      { speaker: "顧廷宇", text: "我知道妳很珍惜每個機會。" },
      { speaker: "顧廷宇", text: "只是有時候，我會覺得妳好像不太願意讓自己停下來。" },
      { speaker: "夏雨澄", text: "你是在擔心我嗎？" },
      { speaker: "系統", text: "顧廷宇沉默了片刻，視線卻沒有移開。" },
      { speaker: "顧廷宇", text: "如果我說是呢？" }
    ],
    choices: [
      {
        label: "那我是不是可以理解成，你已經不只是把我當成公司的藝人了？",
        internalEffects: { affection: { guTingYu: 10 }, stress: -4 },
        resultText: "",
        after: [
          { speaker: "系統", text: "顧廷宇看著妳，沒有立刻回答。\n辦公室安靜得只剩下窗外的車聲。" },
          { speaker: "顧廷宇", text: "妳其實一直都知道，不是嗎？" },
          { speaker: "夏雨澄", text: "……我以為是我想太多了。" },
          { speaker: "顧廷宇", text: "沒有。是我說得太少。" }
        ]
      },
      {
        label: "你對公司的其他藝人，也都這麼關心嗎？",
        internalEffects: { affection: { guTingYu: 7 } },
        resultText: "",
        after: [
          { speaker: "顧廷宇", text: "工作上的關心，當然一樣。" },
          { speaker: "系統", text: "他停頓了一下。" },
          { speaker: "顧廷宇", text: "但妳問的，應該不是這個。" },
          { speaker: "夏雨澄", text: "那……是什麼？" },
          { speaker: "系統", text: "他仍然看著妳，語氣依舊平靜。" },
          { speaker: "顧廷宇", text: "妳想聽的答案，我可以找個時間認真告訴妳。" }
        ]
      }
    ]
  },
  {
    id: "gt_confession_park",
    character: "guTingYu",
    stage: "confession",
    minAffection: 65,
    lockFlag: "guTingYu_locked",
    cg: null,
    dialogue: [
      { speaker: "系統", text: "傍晚，兩人並肩走在湖邊的公園裡。\n顧廷宇今天沒有穿西裝，沒有談工作，也沒有帶任何文件。\n路燈剛亮起來的時候，他忽然停下腳步。" },
      { speaker: "顧廷宇", text: "雨澄，我有件事想跟妳說。" },
      { speaker: "系統", text: "他看著妳，神情比平時認真一些。" },
      { speaker: "顧廷宇", text: "認識妳之後，我發現自己開始期待一些原本不會期待的事。" },
      { speaker: "顧廷宇", text: "像是下班後能不能見到妳，或者妳今天過得好不好。" },
      { speaker: "系統", text: "他低頭看著妳，輕輕笑了一下，耳朵卻有點紅。\n妳的雙手不自覺地握在胸前。" },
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
      { speaker: "林茉莉", text: "以前我以為，只要夠甜、夠聽話，就不會被拋下。" },
      { speaker: "夏雨澄", text: "妳今天在台上，其實很累吧？" },
      { speaker: "林茉莉", text: "……嗯。跟妳當朋友以後，我才敢說，其實我也會怕。" },
      { speaker: "夏雨澄", text: "怕什麼？" },
      { speaker: "林茉莉", text: "怕有一天我不笑了，大家就不喜歡我了。" },
      { speaker: "夏雨澄", text: "我認識的茉莉，又不是只有笑的時候。" }
    ],
    choices: [
      {
        label: "輕輕抱住她：不用一直笑，在我面前妳可以當個普通人。",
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
  aBao: { name: "阿寶", type: "bestie", lockFlag: "aBao_bestie_locked", endingTitle: "快門背後的守望者" }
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
      scene: "love_shenYao_true", title: "未完星光的合奏戀人",
      subtitle: "沈曜・戀愛結局",
      description: "錄音室的紅燈熄滅後，沈曜沒有再戴上冷冰冰的監聽耳機，而是牽著夏雨澄走向共同的舞台。"
    },
    shenYao_locked: {
      scene: "love_shenYao", title: "毒舌製作人的偏愛",
      subtitle: "沈曜・戀愛結局",
      description: "他依舊會在排練時挑剔換氣，卻總在收工後替夏雨澄留一盞燈與溫熱的茶。"
    },
    guTingYu_locked_true: {
      scene: "love_guTingYu_true", title: "棋局之外的唯一籌碼",
      subtitle: "顧廷宇・戀愛結局",
      description: "顧廷宇收起所有風控算計，把最不划算的餘生條款留給夏雨澄，在燈亮前始終守在門外。"
    },
    guTingYu_locked: {
      scene: "love_guTingYu", title: "顧問席上的低調誓約",
      subtitle: "顧廷宇・戀愛結局",
      description: "合約之外，他學會用不強求的溫柔陪著夏雨澄走過每一場風浪。"
    },
    undecided: {
      scene: "undecided", title: "未完的餘韻",
      subtitle: "好感已近門檻，尚未寫下最終答案",
      description:
        "你們之間仍有未說出口的默契與牽掛。三年的舞台走完了，那份關係還差最後一步確認——留待下一段故事繼續書寫。"
    }
  },
  bestie: {
    dual: {
      scene: "bestie_dual", title: "雙生星光與守夜人",
      subtitle: "林茉莉＆阿寶・摯友結局",
      description: "鏡頭前有茉莉的笑聲兜底，鏡頭後有阿寶的快門護航，三人守住了不被收編的默契。"
    },
    linMoLi_bestie_locked: {
      scene: "bestie_linMoLi", title: "糖霜卸下後的摯友",
      subtitle: "林茉莉・摯友結局",
      description: "卸下偶像包袱後，她們在沒有鎂光燈的午後聊著夢想與點心，友誼比獎座更長久。"
    },
    aBao_bestie_locked: {
      scene: "bestie_aBao", title: "快門背後的守望者",
      subtitle: "阿寶・摯友結局",
      description: "阿寶把相機調成最溫柔的焦段，永遠站在夏雨澄最信任的側邊。"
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
  triple_threat_goddess: "assets/cg_end_triple_threat_goddess.jpg",
  golden_song_diva: "assets/cg_end_golden_song_diva.jpg",
  twin_stage_partner: "assets/cg_end_twin_stage_partner.jpg",
  indie_songwriter: "assets/cg_end_indie_songwriter.jpg",
  auteur_darling: "assets/cg_end_auteur_darling.jpg",
  variety_headline_queen: "assets/cg_end_variety_headline_queen.jpg",
  steady_pro: "assets/cg_end_steady_pro.jpg",
  behind_the_scenes_producer: "assets/cg_end_behind_the_scenes_producer.jpg",
  quiet_healing_drifter: "assets/cg_end_quiet_healing_drifter.jpg",
  fresh_start: "assets/cg_end_fresh_start.jpg",
  burnout: "assets/cg_end_burnout.jpg",
  cinema_powerhouse: "assets/cg_end_cinema_powerhouse.jpg",
  red_carpet_muse: "assets/cg_end_red_carpet_muse.jpg",
  truth_singer: "assets/cg_end_truth_singer.jpg",
  custard_ace: "assets/cg_end_custard_ace.jpg",
  partner_luChengQian: "assets/cg_end_partner_rj_moon.jpg",
  partner_jiangYiChen: "assets/cg_end_partner_at_stars.jpg",
  love_guTingYu: "assets/cg_end_love_gt.jpg",
  love_guTingYu_true: "assets/cg_end_love_gt_true.jpg",
  love_shenYao: "assets/cg_end_love_sy.jpg",
  love_shenYao_true: "assets/cg_end_love_sy_true.jpg"
};

// 劇情演到哪幾句先出圖 [從第幾句, 到第幾句]（0 起算）；標題卡一定會再出現一次
const ENDING_CG_AT = {
  legend_queen: [3, 3], triple_threat_goddess: [2, 2], golden_song_diva: [2, 2], cinema_powerhouse: [0, 1], red_carpet_muse: [0, 2], truth_singer: [5, 6],
  twin_stage_partner: [0, 0], custard_ace: [2, 4], indie_songwriter: [1, 1], auteur_darling: [5, 5], variety_headline_queen: [7, 7], steady_pro: [2, 3],
  behind_the_scenes_producer: [2, 2], quiet_healing_drifter: [2, 2], fresh_start: [5, 7], burnout: [2, 3],
  love_shenYao: [14, 17], love_shenYao_true: [12, 12], love_guTingYu: [15, 22], love_guTingYu_true: [14, 19]
};

const NO_ROMANCE_ENDING = { scene: "single", title: "獨自發光的星軌", subtitle: "單身／專注自我・感情結局",
  description: "沒有依附任何人的名字，夏雨澄以最完整的自己，走到了三年的終點。" };

const STAR_AFTERWORD = {
  original: { scene: "star_original", title: "那首歌的後來", subtitle: "《未完成的星光》・恢復署名", description: "唱片內頁的創作者欄位，寫著一個遲了很多年的名字。那首歌，終於被好好地唱完了。" },
  steady: { scene: "star_steady", title: "那首歌的後來", subtitle: "《未完成的星光》・妥善保管", description: "Demo、筆記和文件都收在安全的地方。等到想說的那一天，夏雨澄會親口告訴大家，這首歌是誰寫的。" }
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
 * 結局場景（使用者文本）：[說話者, 台詞]，S 旁白、H 女主角、其他寫角色名；bg 場景
 *   沒有寫在這裡的結局，先用原本的短文字；標題卡放在場景最後
 *   alt：依實際成績換掉的句子（沒有得過獎時，不提獎座）
 * ===================================================================== */
const ENDING_SCENES = {
  steady_pro: { bg: (c) => (c.totalWins > 0 ? "award_backstage" : "office"), l: [
    ["S", "娛樂圈從來不缺一夜爆紅的明星。"], ["S", "但真正能留下來的人，往往不是最耀眼的那一個，而是願意一步一步走下去的人。"], ["S", "這幾年，{heroName} 接下不同類型的工作，從歌唱、戲劇到各種公開活動。她沒有每次都成為焦點，卻逐漸累積了屬於自己的實力。"], ["S", "有人開始記得她的名字，也有人期待她下一次的作品。"],
    ["S", "頒獎典禮結束後，她望著手中的獎座，忽然覺得一路走來的辛苦都值得了。", (c) => c.totalWins > 0 ? null : "最後一份通告收工後，她望著牆上一張張作品海報，忽然覺得一路走來的辛苦都值得了。"],
    ["H", "原來不用跑得最快，也能走到這裡。"], ["S", "她或許還不是娛樂圈最耀眼的明星，但已經成為一位值得信任、值得期待的藝人。"], ["S", "未來還有很多可能，而她的故事，才正要開始。"]] },
  custard_ace: { bg: "banquet", l: [
    ["S", "從最初那個還不熟悉鏡頭的新面孔，到如今各大製作公司爭相邀約的名字，{heroName} 已經成為卡士達娛樂最重要的王牌。"], ["S", "她的作品接連推出，合作邀約不斷，累積的成績也讓公司成為業界矚目的焦點。"], ["S", "公司年度慶功宴上，所有同事都為她舉起酒杯。"],
    ["同事", "這次真的多虧了妳！我們公司今年可是大豐收！"], ["H", "不是我一個人的功勞，是大家一起努力的結果。"], ["S", "她看著眼前熟悉的夥伴，想起一路上經歷的挫折與選擇。"], ["S", "這一路，她不只是替自己爭取舞台，也替整個團隊創造了更多可能。"], ["S", "卡士達娛樂的金牌王牌，這個稱號，她當之無愧。"]] },
  fresh_start: { bg: "street", l: [
    ["S", "三年的時間，轉眼就過去了。"], ["S", "回頭看，{heroName} 並沒有成為所有人期待中的巨星。"], ["S", "有些機會擦肩而過，有些作品沒有得到理想的成績，也有一些夢想，還停留在等待實現的地方。"], ["S", "年末的最後一天，她獨自走在街上。城市依舊熱鬧，巨大的廣告看板播放著其他明星的身影。"], ["H", "好像還有好多事情，沒有完成呢。"],
    ["S", "她拿出手機，翻看這些年留下的照片。"], ["S", "第一次進攝影棚、第一次站上舞台、第一次被觀眾記住名字。"], ["S", "那些曾經以為微不足道的瞬間，如今都成了珍貴的回憶。"], ["H", "沒關係，至少我還沒有放棄。"], ["S", "故事沒有迎來完美的句點。但人生本來就不是只有一種結局。"], ["S", "只要還願意往前走，就永遠有重新開始的機會。"]] },
  partner_luChengQian: { bg: "end_car", l: [
    ["S", "對外界而言，韓瑞俊始終是那個冷靜、成熟、幾乎沒有失誤的影帝。"], ["S", "但只有 {heroName} 知道，在鏡頭之外，他也會疲憊，也會不安，也會有不想被任何人看見的一面。"], ["S", "某個電影拍攝結束的夜晚，他們並肩坐在車裡。車停在路邊，他卻連安全帶都忘了解開。"], ["韓瑞俊", "今天的戲拍完了。"], ["H", "辛苦了，韓影帝。"], ["韓瑞俊", "在妳面前，可以不要這樣叫我嗎？", "shy"], ["H", "那要叫什麼？"], ["韓瑞俊", "瑞俊。"],
    ["S", "他伸手握住她的手，語氣比平時柔和許多。", { cg: "rj" }], ["韓瑞俊", "我以前以為，演好每一個角色就夠了。"], ["韓瑞俊", "但現在，我更想好好經營一段不需要演出的感情。"], ["H", "那你現在演得好嗎？"], ["韓瑞俊", "不知道。"], ["S", "他輕輕笑了，臉頰有一點紅。"], ["韓瑞俊", "但我是真的愛妳。", "shy"],
    ["H", "……那這枚戒指呢？是戲裡的道具嗎？"], ["韓瑞俊", "戲裡的，已經還了。這個，是我自己買的。"], ["韓瑞俊", "還有一個，在我這裡。等妳想戴的時候，再跟我說。", "shy"],
    ["S", "後來，他去國外拍了三個月的戲。回來的那天晚上，下著雨。{heroName}撐著傘在廣場上等，一看到他，就跑了過去。", { bg: "end_rain", cg: "rj_rain" }],
    ["韓瑞俊", "……傘掉了。"], ["H", "不管它！"], ["韓瑞俊", "會感冒。"], ["H", "那你先放手啊。"], ["S", "他沒有回答，只是把她抱得更緊了一點。"], ["韓瑞俊", "……再一分鐘。"],
    ["S", "那年冬天，他們常常在收工以後，一起走路回家。", { bg: "end_snow", cg: "rj_snow" }],
    ["S", "他還是話不多。可是每一次，他都會把傘往她那邊多移一點。"], ["H", "瑞俊，你的肩膀都是雪。"], ["韓瑞俊", "沒關係。"], ["S", "以前，他一個人走這條路，只想快點走完。現在，他希望這條路可以再長一點。"],
    ["S", "又一部電影殺青了。大家都離開以後，{heroName}穿著銀灰色的禮服走進攝影棚，在他面前伸出左手。", { bg: "end_moon", cg: null }],
    ["H", "瑞俊，我想戴了。"], ["S", "他愣了一下，從口袋裡拿出那枚戒指，很慢、很小心地，替她戴上。"],
    ["S", "然後，他打開了最後一個開關。一顆很大的月亮，在兩個人身後亮了起來。", { cg: "rj_moon" }], ["韓瑞俊", "可以……請妳跳一支舞嗎？", "shy"], ["H", "沒有音樂耶。"], ["韓瑞俊", "嗯。也沒有攝影機。"], ["H", "月亮也是假的。"], ["韓瑞俊", "只有月亮是假的。"],
    ["S", "那個總能在鏡頭前完美詮釋愛情的人，終於在現實生活中，找到了真正想珍惜的人。"]] },
  partner_jiangYiChen: { bg: "end_stage", l: [
    ["S", "亞特習慣了舞台上的歡呼，也習慣了無數粉絲的喜愛。"], ["S", "但在遇見 {heroName} 以後，他開始發現，有些快樂不需要掌聲，也不需要聚光燈。"], ["S", "演唱會結束後，他沒有立刻離開，而是偷偷帶著 {heroName}，回到已經散場的舞台上。"], ["亞特", "今天的演唱會，妳有看到嗎？"], ["H", "當然！你今天超帥的。"], ["亞特", "只有超帥嗎？", "frown"], ["H", "不然呢？"], ["亞特", "我今天唱到副歌的時候，一直在找妳。"],
    ["H", "台下那麼多人，你找得到我嗎？"], ["亞特", "找不到也沒關係。"], ["S", "兩人在舞台邊緣坐了下來。他把外套披在 {heroName} 肩上，笑著牽起她的手。", { cg: "at" }], ["亞特", "因為我知道，演唱會結束以後，妳會在這裡等我。", "shy"],
    ["S", "{heroName}把盤起來的頭髮放了下來。兩個人往後一躺，就躺在滿地的紙花中間。", { cg: "at_floor" }], ["H", "原來從這裡看，燈這麼漂亮！"], ["亞特", "嗯，好漂亮。"], ["H", "你又沒有在看燈。"], ["亞特", "我沒有說我在看燈啊。"],
    ["H", "如果有一天你不再是頂流偶像呢？"], ["亞特", "那我就當妳一個人的亞特啊。", "serious"],
    ["S", "後來，他開了一場又一場的演唱會。每一次唱完最後一首歌，他都用跑的離開舞台。", { bg: "end_hall", cg: "at_run" }],
    ["H", "跑慢一點！地上很滑！"], ["亞特", "不行！我今天有三個小時沒有跟妳說話了！"], ["H", "你在台上不是一直對我揮手嗎？"], ["亞特", "那個不算！"], ["S", "歡呼聲還在他的身後。他朝她伸出手，一次也沒有回頭。"],
    ["S", "巡演結束以後，他們放了一個很長的假。沒有行程，也沒有地圖。某天晚上，他們走到了一座映滿星星的湖邊。", { bg: "end_lake", cg: "at_stars" }],
    ["亞特", "導航，我們現在在哪裡？"], ["H", "不知道！"], ["亞特", "那接下來要去哪裡？"], ["H", "那裡！最亮的那一顆！"], ["亞特", "好。有妳在，我就不會迷路。"],
    ["S", "他曾經努力成為全世界都喜歡的偶像。如今，他只希望有一個人，能一直喜歡最真實的自己。"], ["亞特", "專屬導航，明天也要陪我吃飯喔！", "happy"]] },
  friend_yeZhiXia: { bg: "v_cafe", l: [
    ["S", "葉知夏一直是眾人眼中優雅又耀眼的存在。"], ["S", "但 {heroName} 知道，她也有疲憊、脆弱，甚至不想說話的時候。"], ["S", "某次工作結束後，兩人約在熟悉的咖啡廳見面。"], ["葉知夏", "最近過得怎麼樣？"], ["H", "還不錯，妳呢？"], ["葉知夏", "也還好。只是偶爾覺得，這個圈子裡能真正說話的人不多。", "worry"], ["H", "所以妳可以找我啊。"], ["S", "葉知夏看著她，露出難得輕鬆的笑容。"],
    ["葉知夏", "妳知道嗎？我很喜歡我們現在的關係。", "happy"], ["H", "為什麼？"], ["葉知夏", "因為不用比較，也不用競爭。我們可以真心替彼此開心。"], ["S", "她們依然各自忙碌，在不同的舞台上努力。但無論走得多遠，總有人能在另一端給予支持。"], ["葉知夏", "下次有空，我們再一起去旅行吧。", "happy"], ["H", "說好了！"], ["S", "在這個充滿競爭的世界裡，她們找到了一份難得的友情。"], ["S", "有時候，最美的風景不是站在最高處，而是有人願意陪妳一起走。"]] }
};
const ENDING_WHEN = { steady_pro: "三年後", custard_ace: "三年後", fresh_start: "三年後", burnout: "提早落幕" };   // 其餘結局是「多年後」
function endingScene(key, ctx, who) {
  const s = ENDING_SCENES[key]; if (!s) return [];
  let bg = typeof s.bg === "function" ? s.bg(ctx) : s.bg, cg = null;
  return s.l.map(([w, t, x]) => {
    const o = typeof x === "string" ? { face: x } : x && typeof x === "object" ? x : {}; if (o.bg) bg = o.bg; if ("cg" in o) { cg = o.cg && `assets/cg_end_partner_${o.cg}.jpg`; if (cg) new Image().src = cg; }
    return { speaker: w === "S" ? "旁白" : w === "H" ? "{heroName}" : w.replace("{who}", who || ""), text: ((typeof x === "function" && x(ctx)) || t).replace(/\{who\}/g, who || ""), endBg: bg, endSeg: `${key}:${bg}`, endWhen: ENDING_WHEN[key] || "多年後", ...(cg ? { endCg: cg, endCgBg: bg } : {}), ...(o.face ? { face: o.face } : {}) };
  });
}
// 看完後期個人故事，摯友結局多一句
const BESTIE_ENDING_EXTRA = { linMoLi: ["lml_y3_own_contract", "每個月的那一天，紅豆餅店的老闆娘都會多留一個給她們。"], aBao: ["ab_y3_first_visitor", "展間入口的第一面牆上，那張叫「朋友」的照片，一直沒有拿下來。"] };
/* =====================================================================
 * 結局場景 26 段（使用者《全結局補完》原文）
 *   l：[說話者, 台詞, { bg 換場景, face 表情, cg 圖（一直留到下一張；null 收起） }]，S 旁白、H 女主角、{who} 曖昧對象；end：最後收尾文字，和標題卡一起出現
 *   判定條件都在 endings_user.js／romance_wiring.js，這裡只有文字
 * ===================================================================== */
Object.assign(ENDING_SCENES, {
  legend_queen: { l: [
    ["S", "多年後，{heroName}出席年度娛樂盛典。她已經在廣告、音樂、戲劇領域都取得代表性成就，並且不只一次獲得年度天后獎項。", { bg: "e_gala" }],
    ["S", "典禮當晚，她再次站上舞台。主持人逐一宣布她過去的代表作品與獲獎紀錄。台下掌聲不斷。"],
    ["主持人", "從出道至今，{heroName}用不同作品留下了屬於自己的時代。今天，她再次獲得年度天后。"],
    ["S", "{heroName}走上舞台，接過獎盃。她看著台下熟悉的工作夥伴，想起那些曾經忙到深夜的日子。"],
    ["S", "頒獎典禮結束後，後台有幾位剛出道的新人前來向她打招呼。", { bg: "e_back" }],
    ["新人", "{heroName}前輩，我一直很喜歡妳的作品。"],
    ["H", "謝謝。你們也要好好享受現在正在做的事情。"],
    ["新人", "我希望有一天，也能像妳一樣站上那個舞台。"],
    ["S", "{heroName}笑了笑。"],
    ["H", "那就一步一步走吧。不要只想著抵達終點，也要記得自己為什麼開始。"]],
    end: ["廣告、音樂、戲劇，還有一次又一次的年度天后。", "{heroName}將四個領域的榮耀都收入囊中。", "那些獎盃見證了她走過的歲月，而往後的新人談起目標，第一個說出口的名字，就是{heroName}。"] },
  triple_threat_goddess: { l: [
    ["S", "清晨，城市的戶外看板播放著{heroName}最新的品牌廣告。上班族經過時，有人停下腳步多看了一眼。", { bg: "e_city" }],
    ["S", "通勤列車裡，耳機播放著她的新歌。傍晚，便利商店電視正在播放她主演的戲劇預告。"],
    ["S", "不同的人，在不同的時間，以不同的方式接觸到她的作品。"],
    ["S", "{heroName}正在公司準備下一個工作。", { bg: "office" }],
    ["同事", "妳知道嗎？今天從早到晚都能看到妳。"],
    ["H", "真的假的？"],
    ["同事", "廣告、歌曲、戲劇，全部都有。"],
    ["S", "{heroName}笑了。"],
    ["H", "感覺好像有點不可思議。"],
    ["同事", "妳現在已經是很多人生活裡的一部分了。"],
    ["S", "{heroName}看著窗外的城市。她並沒有只選擇一個領域，也沒有因為跨足不同領域而失去自己的方向。"]],
    end: ["早上的廣告是她，通勤時耳機裡的歌是她，晚上追的劇也是她。", "{heroName}沒有只選一條路，而是把每一條都走成了自己的樣子。"] },
  golden_song_diva: { l: [
    ["S", "{heroName}舉辦個人大型演唱會。舞台燈光逐漸暗下來，前奏響起。才過了兩拍，台下便傳來整齊的合唱聲。", { bg: "e_concert" }],
    ["S", "那首歌已經陪伴許多人走過不同的人生階段。{heroName}站在舞台中央，聽著台下的聲音。"],
    ["S", "她沒有急著唱出下一句，而是把麥克風稍微轉向觀眾。全場接著唱了下去。"],
    ["S", "演唱會結束後，工作人員在後台向她道賀。", { bg: "e_back2" }],
    ["工作人員", "剛剛那首歌，大家真的唱得好大聲。"],
    ["H", "我有聽見。"],
    ["工作人員", "妳都不用唱了，大家就能幫妳唱完。"],
    ["H", "那也很好啊。代表這首歌已經不只是我的了。"],
    ["S", "她看著舞台方向，輕輕笑了。"]],
    end: ["前奏才響起兩拍，全場已經開始合唱。", "{heroName}的聲音陪許多人走過最難熬的那些年，也成了這個時代的記號。"] },
  cinema_powerhouse: { l: [
    ["S", "{heroName}完成一場重要的電影戲份。這場戲沒有太多台詞，角色只需要透過表情與動作，表現出長年壓抑的情緒。", { bg: "e_set" }],
    ["S", "導演喊卡後，現場安靜了幾秒。"],
    ["導演", "很好，這場保留。"],
    ["S", "攝影師放下攝影機。"],
    ["工作人員", "剛才那一段真的很有感染力。"],
    ["H", "謝謝，這個角色我準備了很久。"],
    ["S", "電影上映後，她再次憑藉作品獲得重要戲劇獎項。頒獎台上，主持人提到她曾經飾演過的不同角色。{heroName}接過獎座。", { bg: "award_hall" }],
    ["H", "每次演戲，我都會試著理解這個角色為什麼這樣生活、為什麼做出那些選擇。謝謝所有願意相信我能演好她們的人。"],
    ["S", "典禮結束後，她收到新的劇本。封面上寫著一個專門為她打造的角色。", { bg: "home" }]],
    end: ["導演喊卡之後，現場安靜了好幾秒。", "{heroName}演過的那些人，都像真的在某個地方活過。", "她不再只是等待適合自己的劇本，而是有更多故事，開始為她而寫。"] },
  red_carpet_muse: { l: [
    ["S", "{heroName}受邀出席國際品牌的重要活動。她走上紅毯時，攝影燈光接連亮起。", { bg: "e_brand" }],
    ["記者", "{heroName}，今天的服裝是特別為妳設計的嗎？"],
    ["H", "是的，我很喜歡這次的設計，也很期待大家看到完整的作品。"],
    ["S", "活動隔天，各大媒體都刊登了她的紅毯照片。時尚評論不只討論她的服裝，也提到她與品牌之間長期建立的合作關係。", { bg: "e_show" }],
    ["品牌代表", "我們一直很喜歡妳對作品的理解，不只是穿上衣服，而是真的知道它想表達什麼。"],
    ["H", "謝謝，我也很珍惜每次合作。"],
    ["S", "她走進下一場拍攝現場。這一次，她已經成為品牌主動邀請的代表人物。", { bg: "e_shoot" }]],
    end: ["只要{heroName}踏上紅毯，隔天的版面就已經決定了。", "品牌找她，不只因為她好看，更因為她讓人相信那份喜歡是真的。"] },
  truth_singer: { l: [
    ["S", "舊案真相已經揭開，{heroName}選擇恢復母親原本應有的創作者署名。《未完成的星光》重新發行。", { bg: "e_press" }],
    ["S", "這一次，創作者欄位終於有了母親的名字。發行記者會上，主持人詢問{heroName}對這首歌的感受。"],
    ["H", "以前我總覺得，這是一首還沒完成的歌。"],
    ["主持人", "現在呢？"],
    ["H", "現在我覺得，它終於可以用原本的樣子，被大家聽見了。"],
    ["S", "之後，{heroName}在重要演唱會上再次演唱這首歌。唱到尾段時，伴奏逐漸淡去，只剩下她的清唱。她閉上眼睛。", { bg: "e_concert2" }],
    ["S", "那一刻，她想起母親，也想起這首歌一路走來的故事。演唱結束後，全場安靜片刻，隨後響起掌聲。"]],
    end: ["《未完成的星光》的創作者欄位，終於補上了該有的名字。", "每次唱到尾段的清唱，{heroName}都會閉上眼睛。", "那是兩代人一起完成的歌，也是終於回到原位的星光。"] },
  twin_stage_partner: { l: [
    ["S", "{heroName}與林茉莉共同出席一場大型演藝活動。兩人不只在戲劇作品中合作，也曾共同參與音樂企劃。", { bg: "e_duo" }],
    ["活動主持人", "大家都知道，兩位合作過很多次。私底下也一直是很好的朋友嗎？"],
    ["林茉莉", "當然啊！不過工作上我還是會嫌她太認真。", { face: "happy" }],
    ["H", "妳明明自己也很認真。"],
    ["林茉莉", "我那叫天分。", { face: "happy" }],
    ["S", "{heroName}忍不住笑出來。"],
    ["主持人", "那未來還會有更多合作嗎？"],
    ["林茉莉", "當然，希望大家不要看膩我們。"],
    ["H", "如果有好的作品，我們都會很樂意。"],
    ["S", "活動結束後，兩人一起坐在休息室裡看著當天的照片。", { bg: "e_rest" }],
    ["林茉莉", "妳看，這張我們拍得很好看。"],
    ["H", "妳每張都說好看。"],
    ["林茉莉", "因為是真的啊。", { face: "happy" }],
    ["S", "兩人笑著繼續挑照片。"]],
    end: ["一個人站在台上很耀眼，兩個人站在一起，卻是另一種光。", "{heroName}和林茉莉的名字常被寫在同一行，誰也沒有蓋過誰。"] },
  indie_songwriter: { l: [
    ["S", "{heroName}沒有選擇一直追逐大型舞台。她成立自己的音樂創作空間，持續寫歌、錄音，也不定期舉辦小型演出。", { bg: "e_studio2" }],
    ["S", "某個晚上，她在一間小型音樂場地演出。舞台沒有華麗的燈光，觀眾席也不大。但台下每個人都專心聽著她的歌。", { bg: "e_live" }],
    ["S", "演出結束後，有位聽眾走過來。"],
    ["聽眾", "我很喜歡妳剛才那首歌。"],
    ["H", "謝謝，這首歌是我最近寫的。"],
    ["聽眾", "可以問問妳寫這首歌的時候在想什麼嗎？"],
    ["H", "只是想把最近的一些感受留下來而已。"],
    ["聽眾", "希望以後還能聽到妳的新歌。"],
    ["H", "我會繼續寫的。"],
    ["S", "她回到自己的工作室，打開筆記本。新的一首歌，才剛開始。", { bg: "e_studio2" }]],
    end: ["場地不大，燈光也不多，但每個人都是為了聽歌而來。", "{heroName}寫自己想寫的，唱自己相信的。", "這樣就很好。"] },
  auteur_darling: { l: [
    ["S", "{heroName}參與一部小成本藝術電影的首映活動。電影沒有大量宣傳，也沒有追求商業市場，但獲得不少影展肯定。", { bg: "e_film" }],
    ["S", "映後座談中，主持人詢問她為什麼選擇這個角色。"],
    ["H", "我覺得這個角色有很多沒有說出口的事情。"],
    ["主持人", "這也是妳喜歡她的原因嗎？"],
    ["H", "是。她不是一個容易理解的人，但我很想知道她為什麼會變成現在這個樣子。"],
    ["S", "影展結束後，她再次獲得演技獎項。媒體報導她時，提到的不是票房，而是她在作品中的表現。", { bg: "award_hall" }],
    ["S", "{heroName}回到家，桌上又放著幾本新的劇本。她一頁一頁翻閱，最後在其中一本停了下來。", { bg: "e_home" }]],
    end: ["片子不一定賣座，但影評總會特別提到她。", "{heroName}挑劇本的標準很簡單：", "這個角色，值不值得花三個月去理解。"] },
  variety_headline_queen: { l: [
    ["S", "{heroName}已經成為許多綜藝節目的固定邀請嘉賓。", { bg: "e_variety" }],
    ["S", "她不一定是最會講笑話的人，但很懂得接住別人的話，也能讓現場氣氛自然熱絡。"],
    ["節目主持人", "今天有{heroName}在，我們應該不用擔心冷場了吧？"],
    ["H", "你們不要把所有責任都交給我。"],
    ["S", "全場笑了起來。節目進入遊戲環節。主持人故意設計了一個難題。"],
    ["主持人", "這題妳一定答不出來。"],
    ["H", "你先說完，我再決定要不要答。"],
    ["S", "她自然地接住主持人的玩笑，現場氣氛更加熱絡。"],
    ["S", "節目播出後，片段在網路上被大量轉傳。", { bg: "office" }],
    ["粉絲留言", "她反應真的好快！"],
    ["粉絲留言", "每次有她的節目都很好看。"],
    ["粉絲留言", "希望她多上幾個綜藝！"]],
    end: ["只要她在，節目就不會冷場。", "獎座或許不多，可是打開電視、滑開手機，總會看見{heroName}笑著接住下一個梗。"] },
  behind_the_scenes_producer: { l: [
    ["S", "多年後，{heroName}逐漸將重心轉向幕後製作與企劃工作。", { bg: "e_control" }],
    ["S", "她不再以站上舞台為主要目標，而是開始負責完整企劃、音樂製作與節目內容統籌。"],
    ["S", "某天，她正在控制室裡檢查新人的錄音成果。"],
    ["新人", "{heroName}前輩，這段真的可以嗎？"],
    ["H", "可以，不過第二段的情緒還能再自然一點。"],
    ["新人", "我再試一次。"],
    ["H", "不用急，先聽聽看剛才那一版，找出你自己最喜歡的地方。"],
    ["S", "錄音結束後，工作人員詢問她。"],
    ["工作人員", "妳會不會懷念以前站在鏡頭前的日子？"],
    ["H", "偶爾會。不過現在看著一個想法慢慢變成完整的作品，我也很喜歡。"],
    ["工作人員", "妳現在好像比以前更忙了。"],
    ["H", "只是忙的事情不太一樣。"],
    ["S", "她看著螢幕裡正在錄音的新人。"]],
    end: ["追查舊企劃的那段日子，讓{heroName}發現自己更喜歡把故事拼湊完整。", "她把麥克風交給新人，自己坐進了控制室。"] },
  quiet_healing_drifter: { l: [
    ["S", "{heroName}沒有把所有時間都放在工作上。她保留了自己的生活節奏。", { bg: "v_cafe" }],
    ["S", "早上去熟悉的咖啡廳，下午到公園散步，偶爾旅行，偶爾在家裡寫歌。"],
    ["S", "某個傍晚，她坐在公園長椅上，手邊放著一把吉他。她彈了一段旋律，沒有打算把它變成作品。", { bg: "e_dusk" }],
    ["S", "手機響起，是朋友傳來的訊息。"],
    ["💬 朋友", "最近過得怎麼樣？"],
    ["H", "很好，今天去了以前常去的咖啡廳。"],
    ["💬 朋友", "最近工作不忙嗎？"],
    ["H", "有工作就做，沒有就好好休息。"],
    ["💬 朋友", "聽起來很不錯。"],
    ["S", "{heroName}看著夕陽，回了一個微笑的表情。她沒有急著安排明天。"]],
    end: ["她沒有把行程塞滿，也不急著證明什麼。", "咖啡座的老位子、傍晚的公園、一把吉他。", "{heroName}過得很好，這就是答案。"] },
  love_shenYao: { l: [
    ["S", "多年後，沈曜依舊在音樂製作領域工作。{heroName}也持續參與音樂與演藝相關工作。", { bg: "e_rec" }],
    ["S", "兩人有時會一起工作，有時只是各自忙碌，直到深夜才有時間見面。"],
    ["S", "某天，{heroName}完成最後一段錄音。沈曜坐在控制台前，重新播放剛才的錄音。"],
    ["沈曜", "第三句換氣還是太急了。", { face: "frown" }],
    ["H", "你今天已經說過三次了。"],
    ["沈曜", "因為妳第三次還是沒有改好。", { face: "frown" }],
    ["H", "那你要不要自己唱？"],
    ["S", "沈曜抬起頭看她。"],
    ["沈曜", "妳確定要聽？"],
    ["H", "……算了。"],
    ["S", "沈曜笑了一下，把錄音存檔。"],
    ["沈曜", "今天先到這裡。"],
    ["H", "終於可以走了？"],
    ["沈曜", "嗯。茶還是熱的，先喝完再走。", { face: "happy" }],
    ["S", "沈曜拿起桌邊那杯溫熱的茶，遞到{heroName}手裡。"],
    ["沈曜", "妳剛才一直清喉嚨，回去記得早點休息。", { face: "worry" }],
    ["H", "你不是只會挑剔嗎？"],
    ["沈曜", "工作歸工作，女朋友歸女朋友。", { face: "shy" }],
    ["S", "{heroName}忍不住笑了。兩人一起關掉錄音室的燈，離開公司。"]],
    end: ["他依舊會在排練時挑剔換氣，卻總在收工後替{heroName}留一盞燈與溫熱的茶。", "沈曜的偏愛從來不需要說得太大聲。", "他只是一直記得她，也一直在她身邊。"] },
  love_shenYao_true: { l: [
    ["S", "舊案真相已經揭開，{heroName}也已經知道《未完成的星光》背後完整的故事。沈曜陪著她重新整理這首歌的編曲。", { bg: "e_studio" }],
    ["S", "兩人花了很長時間，才完成這個版本。"],
    ["S", "正式演出當天，舞台上只有簡單的燈光與樂器。沈曜坐在鋼琴前。{heroName}站在麥克風前。前奏響起。", { bg: "e_joint" }],
    ["S", "這次，沈曜沒有只是坐在控制室裡聽她唱，而是親自陪她完成整首歌。"],
    ["S", "演出結束，觀眾散去之後，兩人還留在舞台上，鋼琴旁的燈還沒有關。"],
    ["H", "剛才那段，你有沒有覺得哪裡還能再改？"],
    ["沈曜", "有。"],
    ["H", "你真的不能讓我高興一下嗎？"],
    ["沈曜", "我只是想說，下一次還可以唱得更好。", { face: "happy" }],
    ["H", "那你要一直陪我練嗎？"],
    ["S", "沈曜看著她。"],
    ["沈曜", "如果妳願意，我可以陪妳很久。", { face: "shy" }],
    ["S", "{heroName}笑著伸出雙手，握住他的手。沈曜低頭看著她，沒有再說話，只是握得更緊。"]],
    end: ["錄音室的紅燈熄滅後，沈曜沒有再戴上冷冰冰的監聽耳機。", "他牽著{heroName}走向共同的舞台。", "那首曾經未完成的歌，終於有了兩個人一起演奏的未來。"] },
  love_guTingYu: { l: [
    ["S", "多年後，顧廷宇仍然維持著理性、沉穩的工作方式。{heroName}也有自己的事業與生活。", { bg: "e_office" }],
    ["S", "某天晚上，{heroName}結束工作後來到顧廷宇的辦公室。"],
    ["顧廷宇", "今天怎麼這麼晚？", { face: "worry" }],
    ["H", "臨時多了一場會議，剛結束。"],
    ["顧廷宇", "吃飯了嗎？"],
    ["H", "還沒。"],
    ["S", "顧廷宇看了一眼時間。"],
    ["顧廷宇", "我訂了晚餐，應該快到了。"],
    ["H", "你怎麼知道我還沒吃？"],
    ["顧廷宇", "妳上次說今天會忙，我猜得到。"],
    ["S", "{heroName}在他的桌邊坐了下來。"],
    ["H", "你今天也很忙吧？"],
    ["顧廷宇", "差不多。"],
    ["H", "那你怎麼還不回家？"],
    ["顧廷宇", "等妳。", { face: "happy" }],
    ["S", "晚餐很快就送來了。顧廷宇捲起袖子，把餐點一樣一樣擺好。{heroName}托著臉頰看著他，笑了。"],
    ["H", "你以前可不會這樣說。"],
    ["顧廷宇", "以前我總覺得，把事情安排妥當就夠了。"],
    ["H", "現在呢？"],
    ["顧廷宇", "現在知道，有些事情不是安排好就行。"],
    ["S", "他把那杯熱茶輕輕放到她手邊。"],
    ["顧廷宇", "我還是希望妳能照自己的步調走，不必為了配合我改變什麼。", { face: "happy" }],
    ["H", "我知道。"]],
    end: ["合約之外，他學會用不強求的溫柔陪著{heroName}走過每一場風浪。", "顧廷宇仍然理性，仍然擅長安排一切。", "只是這一次，他也願意把自己的未來留一個位置給她。"] },
  love_guTingYu_true: { l: [
    ["S", "多年後，{heroName}完成一場重要的公開活動。活動結束時已經很晚。她走出場館，發現顧廷宇站在外面等她。", { bg: "e_out" }],
    ["H", "你等很久了嗎？"],
    ["顧廷宇", "沒有很久。"],
    ["H", "你明明可以先回去。"],
    ["顧廷宇", "我知道。"],
    ["H", "那為什麼還在這裡？"],
    ["顧廷宇", "因為我想等妳一起走。", { face: "happy" }],
    ["S", "{heroName}笑了，把肩上的披肩攏緊一點。兩人走向停在路邊的車。"],
    ["H", "你今天不是還有重要會議嗎？"],
    ["顧廷宇", "已經處理完了。"],
    ["H", "工作真的沒有影響到你嗎？"],
    ["顧廷宇", "有些事情可以計算成本，有些事情不需要。"],
    ["H", "你是在說我嗎？"],
    ["顧廷宇", "妳應該知道答案。", { face: "happy" }],
    ["S", "走到車旁，他沒有急著開車門，而是先牽起了她的手。"],
    ["H", "顧廷宇。"],
    ["顧廷宇", "嗯？"],
    ["H", "以後也要這樣等我喔。"],
    ["顧廷宇", "好。", { face: "happy" }],
    ["S", "他沒有多說什麼，只是把她的手握得更緊了一點。"]],
    end: ["顧廷宇收起所有風控算計，把最不划算的餘生條款留給{heroName}。", "在每一場燈光熄滅之後，他始終守在她能看見的地方。"] },
  bestie_linMoLi: { l: [
    ["S", "多年後，{heroName}與林茉莉仍然維持著非常好的友誼。兩人各自有工作，也有不同的生活節奏，但總會找時間見面。", { bg: "v_cafe" }],
    ["S", "某個午後，林茉莉約{heroName}到新開的甜點店。"],
    ["林茉莉", "我跟妳說，這家店的草莓蛋糕真的很好吃。", { face: "happy" }],
    ["H", "妳上次也是這樣推薦另一家。"],
    ["林茉莉", "那家也很好吃啊！", { face: "angry" }],
    ["H", "所以今天是要吃幾塊？"],
    ["林茉莉", "至少兩塊。"],
    ["H", "妳自己吃兩塊？"],
    ["林茉莉", "妳陪我啊！", { face: "happy" }],
    ["S", "兩人笑了起來。她們聊起最近的工作，也聊起以前發生的趣事。"],
    ["林茉莉", "有時候覺得很奇妙，我們明明認識這麼久了，還是有講不完的話。"],
    ["H", "因為妳每天都有新的事情可以講。"],
    ["林茉莉", "這叫生活豐富。", { face: "happy" }],
    ["H", "好，妳說得都對。"],
    ["S", "林茉莉拿起手機，替兩人拍了一張照片。沒有刻意打扮，也沒有安排拍攝。只是兩個人坐在午後陽光裡，笑得很自然。"]],
    end: ["卸下偶像包袱後，她們在沒有鎂光燈的午後聊著夢想與點心。", "舞台上的光芒會改變，友誼卻比獎座更長久。"] },
  bestie_aBao: { l: [
    ["S", "多年後，阿寶仍然是{heroName}最信任的朋友之一。", { bg: "park" }],
    ["S", "阿寶持續從事攝影相關工作，偶爾替{heroName}拍攝工作照片，也會在私人時間記錄她生活中的樣子。"],
    ["S", "某天，阿寶拿著相機來找{heroName}。"],
    ["阿寶", "站那邊一下。", { face: "serious" }],
    ["H", "又要拍照？"],
    ["阿寶", "對啊，今天光線很好。", { face: "happy" }],
    ["H", "你不是說今天休假？"],
    ["阿寶", "休假也可以拍照。"],
    ["H", "你真的很難休息。"],
    ["阿寶", "這是職業習慣。"],
    ["S", "阿寶透過鏡頭看著{heroName}。"],
    ["阿寶", "好了，笑一下。", { face: "serious" }],
    ["H", "我現在不是已經在笑了嗎？"],
    ["阿寶", "那就保持這個表情。"],
    ["S", "快門聲響起。阿寶把照片拿給{heroName}看。照片裡的她沒有站在舞台中央，也沒有刻意擺出宣傳照的姿勢。只是很自然地笑著。"],
    ["H", "這張很好看。"],
    ["阿寶", "當然，我拍的。", { face: "happy" }],
    ["H", "你還是這麼有自信。"],
    ["阿寶", "那當然。", { face: "happy" }],
    ["S", "兩人一起看著照片，笑了起來。"]],
    end: ["阿寶把鏡頭調成最溫柔的焦段，記錄{heroName}最自然的模樣。", "他不一定站在最顯眼的位置，卻始終是{heroName}最信任的朋友之一。", "無論鏡頭對著哪個方向，他都會在身邊。"] },
  bestie_dual: { l: [
    ["S", "多年後，{heroName}、林茉莉與阿寶仍然維持著三人之間的深厚友誼。", { bg: "office" }],
    ["S", "某次難得的休假，三人決定一起出門旅行。林茉莉負責安排吃喝玩樂，阿寶負責拍照，{heroName}則負責確認交通與時間。"],
    ["S", "出發當天。", { bg: "e_trip" }],
    ["林茉莉", "我已經找到一家超好吃的甜點店了！", { face: "happy" }],
    ["阿寶", "妳不是昨天才說要減糖？"],
    ["林茉莉", "旅行不算。", { face: "happy" }],
    ["H", "這是什麼規則？"],
    ["林茉莉", "我剛剛訂的。"],
    ["S", "阿寶拿起相機。"],
    ["阿寶", "妳們兩個站過去，我要拍照。"],
    ["林茉莉", "等一下，我頭髮還沒整理好。", { face: "shock" }],
    ["H", "妳剛剛不是已經拍了十張？"],
    ["林茉莉", "那是不同角度。", { face: "angry" }],
    ["阿寶", "好了，妳們不要再動了。", { face: "serious" }],
    ["S", "三人終於站在一起。快門聲響起。照片裡沒有華麗的舞台，也沒有正式的服裝。只有三個人很自然地笑著。"],
    ["S", "旅行結束後，她們把照片整理成一本相冊。", { bg: "home" }],
    ["林茉莉", "以後我們還要一起去更多地方。", { face: "happy" }],
    ["阿寶", "我負責拍照。", { face: "happy" }],
    ["H", "那我負責把你們兩個帶回家。"],
    ["林茉莉", "我哪有那麼難照顧！", { face: "angry" }],
    ["阿寶", "這句話我不認同。", { face: "serious" }],
    ["S", "三人笑成一團。"]],
    end: ["鏡頭前有茉莉的笑聲兜底，鏡頭後有阿寶的快門護航。", "三個人各自走在不同的人生道路上，卻始終保留著不需要解釋的默契。", "有些關係，不需要被誰定義，也不會因為時間而散場。"] },
  burnout: { l: [
    ["S", "{heroName}長期把工作排得太滿，沒有適當休息。", { bg: "e_back5" }],
    ["S", "某次重要工作結束後，她終於承認自己的身體與精神都需要休息。"],
    ["S", "她暫停部分工作，取消原定行程，回到家中休養。她看著桌上尚未完成的企劃資料，沒有再急著打開電腦。", { bg: "home" }],
    ["S", "她知道自己還有很多想完成的事情，但現在必須先照顧自己。"]],
    end: ["她曾經以為，只要再努力一點，就能把所有事情都做好。", "直到身體終於替她喊停。", "{heroName}暫別舞台，將時間留給自己。這一次，她不急著追上任何人。"] },
  friend_luChengQian: { l: [
    ["S", "多年後，韓瑞俊仍然是{heroName}非常信任的朋友。兩人偶爾會在工作場合碰面，也會在忙碌之餘約出來喝杯咖啡。", { bg: "e_cinema" }],
    ["S", "某次電影活動結束後，韓瑞俊在場館外遇見{heroName}。"],
    ["韓瑞俊", "今天辛苦了。"],
    ["H", "你也是，剛才那場訪問很順利。"],
    ["韓瑞俊", "還好，妳呢？"],
    ["H", "終於可以休息了。"],
    ["韓瑞俊", "那就好好休息。", { face: "happy" }],
    ["S", "兩人聊了一會兒最近的工作與生活。韓瑞俊沒有刻意打探她的私人事情，也不會過度介入她的選擇。"],
    ["S", "離開前，他提醒她帶走放在座位上的東西。"],
    ["H", "你真的很會注意這種小事。"],
    ["韓瑞俊", "只是剛好看見。"],
    ["S", "兩人相視一笑。"]],
    end: ["聚光燈下，他是備受矚目的演員；鏡頭之外，他是{heroName}能自在相處的朋友。", "不必刻意聯繫，也不需要時時陪伴。", "他們知道，彼此始終保留著一份信任。"] },
  friend_jiangYiChen: { l: [
    ["S", "多年後，亞特依然活躍在舞台上。他與{heroName}保持著輕鬆自然的朋友關係。", { bg: "office" }],
    ["S", "某天，亞特傳訊息約她吃飯。"],
    ["💬 亞特", "妳今天有空嗎？"],
    ["H", "怎麼了？"],
    ["💬 亞特", "我發現一家很好吃的店，想找人一起去。"],
    ["H", "你不是每天都有人找你吃飯嗎？"],
    ["💬 亞特", "那不一樣啊！這家店我想很久了。"],
    ["S", "兩人見面後，亞特點了不少餐點。", { bg: "e_eat" }],
    ["H", "你確定吃得完？"],
    ["亞特", "當然！", { face: "happy" }],
    ["S", "最後還是有幾道菜沒吃完。"],
    ["H", "我就知道。"],
    ["亞特", "下次我會改進！", { face: "serious" }],
    ["H", "你上次也是這樣說。"],
    ["亞特", "那下次再給我一次機會！", { face: "happy" }],
    ["S", "兩人笑著離開餐廳。"]],
    end: ["舞台上的亞特總是耀眼又充滿活力，但在{heroName}面前，他可以不用一直當那個完美的偶像。", "他們能聊天、吃飯、互相吐槽。", "這份不帶壓力的友誼，成了彼此生活裡輕鬆自在的存在。"] },
  single: { l: [
    ["S", "多年後，{heroName}仍然持續自己的工作與生活。她沒有選擇進入戀愛關係，也沒有因為單身而覺得缺少什麼。", { bg: "office" }],
    ["S", "她有自己的工作目標、朋友、興趣，也能獨自安排想做的事情。"],
    ["S", "某個晚上，她結束工作後走在回家的路上。手機裡有朋友傳來的聚會邀請。", { bg: "e_walk" }],
    ["S", "她回覆：「下次一定去，這週想好好休息。」"],
    ["S", "她抬頭看著夜空。"]],
    end: ["{heroName}沒有把人生停在等待誰出現的那一刻。", "她有自己的方向，也有想完成的事情。", "一個人走，也能走出自己的星軌。"] },
  undecided: { l: [
    ["S", "多年後，{heroName}與{who}仍然維持著一段沒有正式確認的關係。兩人之間有過靠近，也有過心照不宣的時刻。", { bg: "e_door" }],
    ["S", "但始終沒有真正跨出那一步。"],
    ["S", "某次見面結束後，{who}送她到門口。"],
    ["{who}", "今天很開心。", { face: "happy" }],
    ["H", "我也是。"],
    ["{who}", "下次再約？", { face: "shy" }],
    ["H", "好啊。"],
    ["S", "兩人短暫對視。有些話似乎就在嘴邊，但最後誰也沒有說出口。{heroName}轉身離開。"],
    ["S", "手機很快收到一則訊息：「到家記得說一聲。」"],
    ["S", "她看著訊息，嘴角微微上揚。"]],
    end: ["有些關係沒有明確的開始，也沒有真正的結束。", "他們曾經靠近，也曾經猶豫。", "那段沒有說出口的心意，成了{heroName}生命裡一段未完的餘韻。"] },
  star_original: { l: [
    ["S", "《未完成的星光》恢復原本的創作者署名後，重新被大眾認識。{heroName}將這首歌的完整資料與相關紀錄整理保存。", { bg: "e_song" }],
    ["S", "某天，她重新聽見歌曲的原始錄音。她沒有急著重新編曲，而是先完整聽完。歌曲結束後，她將檔案妥善保存。"],
    ["S", "她知道，這首歌已經不再只是未完成的作品。"]],
    end: ["《未完成的星光》終於恢復了原本應有的署名。", "有些名字不該被遺忘，有些作品也不該失去原本的歸屬。", "{heroName}讓這首歌重新回到它應有的位置。"] },
  star_steady: { l: [
    ["S", "{heroName}沒有選擇公開所有舊案資料。她將《未完成的星光》相關資料整理、保存，並確保原始紀錄不再遭到任意更動。", { bg: "home" }],
    ["S", "某天，她在整理物品時再次看見那份舊企劃資料。她將它放進資料盒，仔細標記日期與內容。"],
    ["S", "這次，她沒有急著把它拿出來。她知道，有些事情已經有了自己的答案，而有些資料需要被完整保存。"]],
    end: ["《未完成的星光》沒有再次成為熱門話題。", "但相關資料已經被妥善整理與保存，不再輕易消失。", "{heroName}沒有讓這段過去被遺忘，也沒有讓它繼續決定自己的未來。"] }
});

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

window.romanceKit = { bg: ROMANCE_EVENT_BG, text: (l) => l.map((x) => ({ speaker: x.speaker === "夏雨澄" ? "{heroName}" : x.speaker, text: heroText2(x.text) })), one: heroText2 };   // 回憶錄用
function playRomanceThresholdEvent(ev, done) {
  const ch = ev.character, bg = ROMANCE_EVENT_BG[ev.id] || "street";
  const cg = typeof window.dateCgImage === "function" ? window.dateCgImage(ch, ev.cg) : null;
  const story = {
    id: ev.id, character: ch, title: ev.id, cg, bg, mood: "happy", endFx: null, unlockClue: null,
    lines: romanceCgLines(ev.id, ev.dialogue.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText2(l.text) }))),
    choices: ev.choices.map((c, i) => ({ text: heroText2(c.label), effects: {}, affection: {},
      after: c.after ? romanceCgAfter(ev.id, c.after.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText2(l.text) }))) : null,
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
  gt_confession_park: ["這週找一天，陪我去公園走走吧。", "有些話，我想在不是工作的地方，好好跟妳說。"],
  lml_tension_dressing: ["這週來後台找我！", "我有東西要給你看，不准說不喔。"],
  ab_tension_photo: ["這週陪我去街上拍一輪？", "搭檔專屬外拍，不收錢。"]
};
const ROMANCE_VENUE_LABEL = { training: "錄音室", ktv: "KTV 包廂", amusement_park: "有摩天輪的遊樂園", park: "公園", cinema: "電影院", office: "公司辦公室", stage: "後台化妝間", street: "街角" };
// 女主可以答應或改天：[答應, 對方回應, 婉拒, 對方回應]；婉拒不影響關係，過幾週會再來約一次
const ROMANCE_INVITE_PICK = {
  sy_tension_studio: ["好，我想聽。", "嗯。我等妳。", "今晚有點累，改天好嗎？", "好。那段旋律不會跑掉，妳先休息。"],
  sy_confession_ferris: ["好啊，去哪裡都可以。", "……嗯。那到時候見。", "這週可能不太行，下次好嗎？", "沒關係。等妳有空，我再跟妳說。"],
  gt_tension_office: ["好，我會過去。", "嗯。我等妳。", "這週有點忙，改天可以嗎？", "可以。不急，妳先忙妳的。"],
  gt_confession_park: ["好，我們去走走。", "那就說好了。", "這週可能不方便，下次好嗎？", "好。等妳方便的時候，我再約妳。"],
  lml_tension_dressing: ["好，我一定去！", "太好了！我等妳喔！", "這週不行耶，下次好不好？", "好吧……那下次一定要來喔！"],
  ab_tension_photo: ["好啊，把我拍漂亮一點！", "收到！保證拍得超好看！", "這週不行，下次再拍吧。", "沒問題！底片我先幫妳留著！"]
};
const ROMANCE_INVITE_REST = 3;
const pendingConfessionPlan = (id) => (state.scheduledDates || []).find((p) => !p.completed && p.romanceEventId === id);
const hasRomancePlan = (ch) => (state.scheduledDates || []).some((p) => !p.completed && p.romanceEventId && p.characterId === ch);
window.hasRomanceInvitePending = hasRomancePlan;
function inviteForConfession(ev, done) {
  const ch = ev.character, vid = ROMANCE_EVENT_BG[ev.id] || "park";
  const venue = { id: vid, label: ROMANCE_VENUE_LABEL[vid] || vid, bg: vid };
  const free = [5, 6, 4, 3, 2, 1, 0].filter((i) => !(state.scheduledDates || []).some((p) => !p.completed && p.targetWeek === state.week && p.targetDayIndex === i && p.characterId !== ch));
  if (!free.length) { done(); return; }
  const m = CHARACTERS_META[ch], K = ROMANCE_INVITE_PICK[ev.id] || ["好，我會去。", "那就說好了。", "這週可能不行，下次好嗎？", "好，那下次再約。"], end = () => { locLeave(); done(); };
  const lines = (ROMANCE_INVITE_LINES[ev.id] || ["這週，陪我出去一趟吧。"]).map((t) => ({ speaker: m.name, text: t }));
  enterScene("office", ch, "scene", null);
  const yes = [{ speaker: m.name, text: K[1] }];
  showDialogue(lines, [
    { text: K[0], effects: {}, affection: {}, after: yes, onPick: () => { const t = bookRomance(ev, ch, venue); if (t) yes.push({ speaker: "系統", text: t }); return ""; } },
    { text: K[2], effects: {}, affection: {}, after: [{ speaker: m.name, text: K[3] }], onPick: () => { (state.romanceInviteRest = state.romanceInviteRest || {})[ev.id] = state.week; saveGame(false); return ""; } }
  ], end, { npc: ch, hideFx: true });
}
function bookRomance(ev, ch, venue) {   // 答應之後才排進行程
  // 同一週已排的其他約會（同一角色）取消，避免一週約兩次
  const dup = (state.scheduledDates || []).filter((p) => !p.completed && p.characterId === ch && p.targetWeek === state.week && !p.romanceEventId);
  if (dup.length) {
    const ids = new Set(dup.map((p) => "date:" + p.id));
    state.scheduledDates = state.scheduledDates.filter((p) => !dup.includes(p));
    state.weekPlan = state.weekPlan.map((t) => (ids.has(t) ? "rest_home" : t));
  }
  const taken = (state.scheduledDates || []).filter((p) => !p.completed && p.targetWeek === state.week).map((p) => p.targetDayIndex);
  const day = [5, 6, 4, 3, 2, 1, 0].find((i) => !taken.includes(i));
  if (day === undefined) return "";
  const plan = scheduleDatePlan(state, { characterId: ch, venueId: venue.id, venueName: venue.label, venueBg: venue.bg, targetWeek: state.week, targetDayIndex: day });
  if (!plan || !plan.id) return "";
  plan.isConfession = true; plan.romanceEventId = ev.id;
  saveGame(false); renderPlanner(); renderStage();
  return `和 ${CHARACTERS_META[ch].name} 約好了：本週${DAYS[day]}（${dayDateLabel(state.week, day)}）在「${venue.label}」見面。到了那天會自動赴約。`;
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
    lines: romanceCgLines(ev.id, ev.dialogue.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText2(l.text) }))),
    choices: ev.choices.map((c, i) => ({ text: heroText2(c.label), effects: {}, affection: {},
      after: c.after ? romanceCgAfter(ev.id, c.after.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText2(l.text) }))) : null,
      onPick: () => { state.romanceEventWeek = state.romanceEventWeek || {}; state.romanceEventWeek[ev.id] = state.week;
        const r = withAffectionSource("romance", () => resolveMainRelationshipEvent(state, ev.id, i)); afterRomanceResolve(); return heroText2(r.resultText); } }))
  };
};
// 心動事件全部演完才會來約告白；被婉拒過、或時間快到了就不再等
function heartsLeft(e) {
  if (e.stage !== "confession" || state.week >= (window.HEART_LAST_WEEK || 140) || ((state.relationships || {})[e.character] || {}).confessionRejectedAtWeek > 0) return false;
  const seen = state.seenEvents || [], L = e.character === "shenYao" ? window.SY_DEBUG.SY_FLIRT_EVENTS : e.character === "guTingYu" ? window.GU_FLIRT_EVENTS : [];
  return L.some((x) => !seen.includes(x.id));
}
window.romanceTick = function (done) {
  syncRelationshipStatus();
  if (state.ended) { done(); return; }
  const list = eligibleRomanceEventsNow();
  // 同一週已播過顧廷宇的補充／暗線事件：他的心動／告白邀約順延到下週，避免同週疊兩段
  const guBusy = (e) => e.character === "guTingYu" && state.guExtra && state.guExtra.lastWeek === state.week;
  const ev = list.find((e) => !heartsLeft(e) && !pendingConfessionPlan(e.id) && !hasRomancePlan(e.character) && !guBusy(e) && !(state.week - ((state.romanceInviteRest || {})[e.id] ?? -99) < ROMANCE_INVITE_REST));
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
  const r = enrichFinalEndingSummary(evaluateFinalRelationshipAndEnding(state), state);
  // 和韓瑞俊／亞特交往時，感情結局就是他：不再判成單身或「未完的餘韻」
  const k = window.Celebs && Celebs.C().partner, c = k && Celebs.CELEBS[k];
  if (c && c.endPartner) {
    r.romanceEnding = { charId: k, locked: true };
    r.romanceDetail = state.week > state.maxWeeks ? { title: c.endTitle, subtitle: `${c.name}・戀愛結局`, description: c.endPartner } : null;
  }
  return r;
}
for (const [k, label, src, fx] of [["end_car", "夜晚的車內", "bg_street", "night"], ["end_stage", "散場後的舞台", "bg_stage", "dim"],
  ["end_rain", "雨夜的廣場", "bg_street", "night"], ["end_snow", "下雪的夜晚", "bg_street", "night"], ["end_moon", "收工後的攝影棚", "bg_tv", "dim"], ["end_hall", "演唱會後台通道", "bg_award_backstage"], ["end_lake", "星空下的湖邊", "scene_river_night"],
  ["e_gala", "年度娛樂盛典", "bg_award_hall"], ["e_back", "盛典後台", "bg_award_backstage"], ["e_city", "城市的清晨", "bg_street"], ["e_concert", "大型演唱會", "bg_stage"], ["e_back2", "演唱會後台", "bg_award_backstage"],
  ["e_set", "電影拍攝現場", "bg_tv"], ["e_brand", "國際品牌活動", "bg_award_hall"], ["e_show", "品牌展示廳", "scene_gallery"], ["e_shoot", "拍攝現場", "bg_tv"], ["e_press", "歌曲發行記者會", "bg_tv"], ["e_concert2", "演唱會舞台", "bg_stage"],
  ["e_duo", "大型演藝活動", "bg_stage"], ["e_rest", "休息室", "bg_award_backstage"], ["e_studio2", "自己的音樂空間", "bg_training", "late"], ["e_live", "小型音樂現場", "scene_ktv", "dim"], ["e_film", "藝術電影放映會", "bg_cinema"], ["e_home", "主角家", "bg_home", "late"],
  ["e_variety", "綜藝節目錄影現場", "bg_tv"], ["e_control", "製作控制室", "bg_training"], ["e_dusk", "傍晚的公園", "bg_park", "dusk"], ["e_rec", "深夜錄音室", "bg_training", "late"], ["e_studio", "沈曜的工作室", "bg_training"], ["e_joint", "共同演出的舞台", "bg_stage"], ["e_back3", "演出後台", "bg_award_backstage"],
  ["e_office", "深夜的辦公室", "bg_office", "late"], ["e_out", "活動場館外", "bg_street", "night"], ["e_trip", "三人的旅行", "scene_amusement_park"], ["e_back5", "後台", "bg_award_backstage"], ["e_cinema", "電影場館外", "bg_cinema"], ["e_eat", "亞特推薦的餐廳", "scene_trattoria"],
  ["e_walk", "回家的路上", "bg_street", "night"], ["e_door", "夜晚的門口", "bg_street", "night"], ["e_song", "錄音室", "bg_training"]]) ASSETS.backgrounds[k] = { label, src: `assets/${src}.jpg`, fx: fx || "" };
{ const st = document.createElement("style"); st.textContent = "#loc-screen[data-venue=late] #loc-bg{filter:blur(2.5px) brightness(.55) saturate(.85) hue-rotate(6deg);transform:scale(1.03)}#loc-screen[data-venue=dusk] #loc-bg{filter:sepia(.5) saturate(1.5) hue-rotate(-14deg) brightness(.86)}"; document.head.appendChild(st); }
// 播放順序：藝能結局 → 戀人 → 摯友／友情 → 那首歌的後來 → 通關畫面；先演場景，最後出標題卡＋收尾文字
//   more：標題卡之前多說的旁白；who：曖昧對象的名字
function endingBlock(key, icon, d, extra = {}, { who = "", more = [] } = {}) {
  key = key || d.scene || "";
  const sc = endingScene(key, buildEndingContext(state), who), end = (ENDING_SCENES[key] || {}).end, last = sc[sc.length - 1], at = last ? { endBg: last.endBg, endSeg: last.endSeg, endWhen: last.endWhen } : {};
  if (extra.endCg) { new Image().src = extra.endCg; const [f, t] = ENDING_CG_AT[key] || [0, -1]; sc.forEach((l, i) => { if (i >= f && i <= t) l.endCg = extra.endCg; }); }   // 劇情重點先出圖
  const body = [end ? end.join("\n") : sc.length ? "" : d.description, ...(last ? [] : more)].filter(Boolean).join("\n");
  return [...sc, ...(last ? more.map((text) => ({ speaker: "旁白", text, ...at })) : []), { speaker: `${icon} ${d.title}`, text: `【${d.subtitle}】${body ? "\n" + body : ""}`, endCard: true, ...at, ...extra }].map((l) => ({ ...l, text: heroText2(l.text) }));
}
function bestieMore(d) {   // 看完後期個人故事，摯友結局多一句
  const D = ENDING_DESCRIPTIONS.bestie, who = d === D.dual ? ["linMoLi", "aBao"] : d === D.linMoLi_bestie_locked ? ["linMoLi"] : ["aBao"];
  return who.map((k) => BESTIE_ENDING_EXTRA[k]).filter(([id]) => (state.seenEvents || []).includes(id)).map((x) => x[1]);
}
function relationshipEndingLines() {
  const res = finalEndingDetail(), partner = window.Celebs && Celebs.C().partner;
  const lines = endingBlock(res.careerId, "🌟", res.careerDetail, { endCg: ENDING_CG[res.careerId] || null });
  if (res.romanceDetail) lines.push(...endingBlock(partner ? "partner_" + partner : "", "💞", res.romanceDetail, { endCg: ENDING_CG[partner ? "partner_" + partner : res.romanceDetail.scene] || null }, { who: res.romanceEnding ? CHARACTERS_META[res.romanceEnding.charId].name : "" }));
  lines.push(...res.bestieDetails.flatMap((d) => endingBlock("", "🤝", d, {}, { more: bestieMore(d) })));
  if (res.starDetail) { const b = endingBlock("", "🎼", res.starDetail); b[0].endStar = true; lines.push(...b); }   // endStar：友情結局插在這之前
  return { lines, res };
}
// 結局 CG 與結局場景：唸到有 endCg／endBg 的句子時展開，離開後收起；sceneBg＝劇情中途換場景
let endingCgOpen = false, endingSegNow = null;
const _renderStepEnding = window.renderDialogueStep;
window.renderDialogueStep = function () {
  const q = activeDialogueQueue, line = (q && q.lines[q.index]) || {}, cg = line.endCg || null, bg = line.endBg || null, seg = bg ? line.endSeg || bg : null;
  if (cg && endingCgOpen !== cg) {   // 記住目前是哪一張，同一段換圖時會跟著換
    endingCgOpen = cg;
    openCg({ cg, bg: line.endCgBg || "stage" });
    const img = byId("cg-img"); imgRetry(img, () => { img.style.display = "none"; });
  } else if (!cg && endingCgOpen) { endingCgOpen = false; closeCg(); }
  if (seg !== endingSegNow) {   // 換一段結局或換場景時重新進場，立繪也一起清掉
    const was = endingSegNow; endingSegNow = seg;
    if (bg) { enterScene(bg, null, "scene", null); byId("loc-title").innerHTML = `<span>🌟 ${line.endWhen || "多年後"}</span><small>${ASSETS.backgrounds[bg].label}</small>`; byId("loc-chips").innerHTML = ""; } else if (was && locState.open) locLeave();
  }
  if (line.sceneBg && locState.open && locState.bgKey !== line.sceneBg) {
    const b = ASSETS.backgrounds[line.sceneBg]; locState.bgKey = line.sceneBg; locApplyBg(); byId("loc-screen").dataset.venue = b.fx || "";
    if (locState.mode === "scene" && !locState.npc) byId("loc-title").innerHTML = `<span>📍 ${b.label}</span>`;
    else { const sm = byId("loc-title").querySelector("small"); if (sm) sm.textContent = b.label; }
  }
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
  buildAlignedDateSession, resolveMainRelationshipEvent, ENDING_DESCRIPTIONS, enrichFinalEndingSummary, finalEndingDetail, evaluateFinalRelationshipAndEnding, ensureMainRelationshipState, endingBlock, ENDING_SCENES, BESTIE_ENDING_EXTRA, BURNOUT_ENDING, NO_ROMANCE_ENDING, STAR_AFTERWORD, ENDING_CG, ENDING_CG_AT,
  eligibleRomanceEventsNow, relationshipEndingLines, isBestieDeep, buildEndingContext, resolveCareerEnding, CAREER_ENDINGS
});
})();
