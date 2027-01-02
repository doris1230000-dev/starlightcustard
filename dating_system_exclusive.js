(function () {
// ===== 《星光卡士達》約會、邀約、CG 節流、前端防呆與數值中文化（完整整合版） =====
// 角色：夏雨澄（主角） × 沈曜、顧廷宇（戀愛線 + 鎖定）、林茉莉、阿寶（摯友線 + 友情鎖定）
// 林茉莉預設已認識女主角（禁止再觸發初見／新認識事件）
// 角色互動（隨機碰面）：每週最多 1 次、同角冷卻 2–4 週（預設 3 週）
// CG 節流：單角冷卻 5–7 週（預設 6 週）、每年上限 3–7 張、全體間隔 2 週、優先未看過
// 註：好感度與內部數值皆在背景判定，UI 絕對不顯示具體好感數字與加減幅度

// ===== 0. 數值與欄位名稱中文化映射 =====
const STAT_LABEL_ZH = {
  singing: "歌唱", vocal: "歌唱", acting: "演技", charm: "魅力", fame: "知名度", popularity: "知名度",
  etiquette: "儀態", eloquence: "口才", wisdom: "智慧",
  stress: "壓力", fatigue: "疲勞", stamina: "體力", money: "資金", funds: "資金",
  shenYao: "沈曜", guTingYu: "顧廷宇", linMoLi: "林茉莉", aBao: "阿寶", heroName: "夏雨澄",
  shopping_street: "商店街", park: "公園", spa: "SPA 館", cinema: "電影院",
  romance: "戀愛線", bestie: "摯友線", locked: "已鎖定", unlocked: "已解鎖", cooldown: "冷卻中",
  accepted: "已答應", rejected: "已婉拒"
};
const STAT_KEY_ALIASES = { vocal: "singing", popularity: "fame", funds: "money" };

function getStatLabelZh(key, fallback = "屬性") {
  if (!key) return fallback;
  const canonical = STAT_KEY_ALIASES[key] || key;
  return STAT_LABEL_ZH[canonical] || STAT_LABEL_ZH[key] || fallback;
}
function normalizeStatsToZhKeys(stats = {}) {
  const normalized = {};
  for (const [key, val] of Object.entries(stats || {})) {
    const canonical = STAT_KEY_ALIASES[key] || key;
    normalized[canonical] = val;
  }
  return normalized;
}
function formatUiStatusText(tagKey, extra = "") {
  const zh = getStatLabelZh(tagKey, "");
  if (!zh) return extra;
  return extra ? `${zh}・${extra}` : zh;
}

// ===== 1. 角色、地點白名單與節流設定 =====
const CHARACTER_PROFILES = {
  shenYao: { id: "shenYao", name: "沈曜", routeType: "romance", lockFlag: "shenYao_locked", role: "音樂製作人" },
  guTingYu: { id: "guTingYu", name: "顧廷宇", routeType: "romance", lockFlag: "guTingYu_locked", role: "娛樂公司老闆" },
  linMoLi: { id: "linMoLi", name: "林茉莉", routeType: "bestie", lockFlag: "linMoLi_bestie_locked", role: "偶像摯友" },
  aBao: { id: "aBao", name: "阿寶", routeType: "bestie", lockFlag: "aBao_bestie_locked", role: "線報摯友" }
};
const INITIAL_KNOWN_CHARACTERS = []; // 四位角色開局皆未認識，需先完成初見事件（character_intro_gate）

const ALLOWED_DATE_VENUE_WHITELIST = [
  { id: "shopping_street", label: "商店街", stressDelta: -5 },
  { id: "park", label: "公園", stressDelta: -8 },
  { id: "spa", label: "SPA 館", stressDelta: -12 },
  { id: "cinema", label: "電影院", stressDelta: -6 }
];
const DATE_VENUES = {
  shopping_street: { id: "shopping_street", name: "商店街", stressDelta: -5 },
  park: { id: "park", name: "公園", stressDelta: -8 },
  spa: { id: "spa", name: "SPA 館", stressDelta: -12 },
  cinema: { id: "cinema", name: "電影院", stressDelta: -6 }
};

const RANDOM_ENCOUNTER_CONFIG = {
  maxPerWeek: 1,               // 每週最多 1 次隨機碰面
  minCharCooldownWeeks: 2,     // 同角冷卻下限：2 週（好感 50 以上）
  maxCharCooldownWeeks: 4,     // 同角冷卻上限：4 週
  defaultCharCooldownWeeks: 3, // 同角一般冷卻：3 週
  highAffectionThreshold: 50,  // 好感大於此值（背景判定，不顯示）
  highAffectionCooldownWeeks: 2, // 好感 50 以上：2 週
  chancePerWeek: 0.25
};

// CG 節流可調範圍（超出會自動夾回）
const CG_THROTTLE_LIMITS = {
  cgCooldownWeeks: { min: 5, max: 7 },
  maxCgPerCharPerYear: { min: 3, max: 7 },
  minCgPerCharPerYear: { min: 3, max: 7 },
  globalCgCooldownWeeks: { min: 0, max: 7 }
};
const CG_THROTTLE_CONFIG = {
  cgCooldownWeeks: 6,          // 單角冷卻：5–7 週（預設 6）
  globalCgCooldownWeeks: 2,    // 全體防連發間隔：2 週
  minCgPerCharPerYear: 3,      // 每角每年目標下限：3 張
  maxCgPerCharPerYear: 7,      // 每角每年上限：7 張（3–7 可調）
  weeksPerYear: 52,
  defaultCgMinAffection: 20
};
const DATE_RULES = {
  minInviteAffection: 12,
  inviteAcceptThreshold: 16,
  preferredVenueBonus: 6,
  rejectCooldownWeeks: 6,
  proactiveMinAffection: 28,
  proactiveChancePerWeek: 0.25,
  ...CG_THROTTLE_CONFIG
};

// ===== 2. 四位角色專屬邀約詢問、答應／拒絕、主動約會台詞 =====
const EXCLUSIVE_INVITE_SCRIPTS = {
  shenYao: {
    inviteAsk: (hero, venueName) =>
      `${hero}：「沈老師，這週末有空嗎？我想約你去${venueName}走走。」`,
    accept: (hero, venueName) =>
      `沈曜：「……${venueName}？行吧，反正我剛好也要透氣。別遲到，我只等十分鐘。」`,
    reject: (hero, venueName) =>
      `沈曜：「免了，我手邊還有混音要修。${venueName}那種地方，改天再說。」`,
    proactiveAsk: (hero, venueName) =>
      `沈曜：「喂，${hero}，下週排程沒塞死吧？剛好經過${venueName}附近……要一起去嗎？」`,
    proactiveAcceptReply: (hero, venueName) =>
      `${hero}：「好啊！難得沈老師主動開口，我一定準時到。」`,
    proactiveDeclineReply: (hero, venueName) =>
      `${hero}：「對不起啊沈老師，我這陣子剛好有點忙，下次再約可以嗎？」`
  },
  guTingYu: {
    inviteAsk: (hero, venueName) =>
      `${hero}：「廷宇，週末要不要一起去${venueName}放鬆一下？」`,
    accept: (hero, venueName) =>
      `顧廷宇：「${venueName}是個不錯的提議。把行程先放一旁，我來接你。」`,
    reject: (hero, venueName) =>
      `顧廷宇：「很遺憾，這週有幾份合約要審。等忙完這陣子，我再陪你去${venueName}。」`,
    proactiveAsk: (hero, venueName) =>
      `顧廷宇：「${hero}，${venueName}最近開了個安靜的角落。如果你不介意，想聽聽你這陣子的想法。」`,
    proactiveAcceptReply: (hero, venueName) =>
      `${hero}：「我很樂意，能跟廷宇一起喘口氣太棒了。」`,
    proactiveDeclineReply: (hero, venueName) =>
      `${hero}：「謝謝你想到我，不過這週我怕分身乏術，改天再約好嗎？」`
  },
  linMoLi: {
    inviteAsk: (hero, venueName) =>
      `${hero}：「茉莉！週末要不要一起去${venueName}逛逛、偷得浮生半日閒？」`,
    accept: (hero, venueName) =>
      `林茉莉：「哇～${venueName}！我早就想去那裡了，我們戴好帽子口罩就出發！」`,
    reject: (hero, venueName) =>
      `林茉莉：「嗚……經紀人剛排了定裝跟量體重，${venueName}只能先欠著了，下次一定！」`,
    proactiveAsk: (hero, venueName) =>
      `林茉莉：「${hero}～我發現${venueName}超好玩的！你週末有空嗎？想拉你一起去！」`,
    proactiveAcceptReply: (hero, venueName) =>
      `${hero}：「走吧！剛好我也想跟茉莉好好聊聊天。」`,
    proactiveDeclineReply: (hero, venueName) =>
      `${hero}：「啊好可惜，我這週剛好卡了通告，下次換我請你喝飲料！」`
  },
  aBao: {
    inviteAsk: (hero, venueName) =>
      `${hero}：「阿寶，週末去${venueName}晃晃？順便當作放風。」`,
    accept: (hero, venueName) =>
      `阿寶：「走啊！${venueName}我熟得很，哪家好吃、哪裡不會被堵，我罩你！」`,
    reject: (hero, venueName) =>
      `阿寶：「哎呀，我這趟在蹲一條大料，抽不開身啦！等收工再約${venueName}。」`,
    proactiveAsk: (hero, venueName) =>
      `阿寶：「${hero}，${venueName}那邊最近有點意思，下週要不要一起去晃一圈？」`,
    proactiveAcceptReply: (hero, venueName) =>
      `${hero}：「聽起來很讚耶，那我們就去${venueName}會合吧！」`,
    proactiveDeclineReply: (hero, venueName) =>
      `${hero}：「我這陣子有點趕，先pass一次，等我空下來再找你。」`
  }
};

// ===== 3. 四位角色 × 四大地點專屬約會腳本 =====
const EXCLUSIVE_DATE_SCRIPTS = {
  shenYao: {
    shopping_street: {
      preferred: false,
      cgMinAffection: 26,
      cg: "images/cg_sy_shopping_street.jpg",
      lines: [
        { speaker: "沈曜", text: "商店街人擠得像罐頭，妳挑這地方是想考驗我的耐心？" },
        { speaker: "夏雨澄", text: "可是沈老師，那家樂器行櫥窗裡的撥片超好看，你剛剛也停下來看了吧。" },
        { speaker: "沈曜", text: "……只是看它材質合不合手。別站在路中間擋道，過來挑。" }
      ],
      choices: [
        {
          label: "順手挑了一組深色撥片送他當作練團小禮物",
          internalEffects: { stress: -5, affection: { shenYao: 6 } },
          reply: "沈曜接過撥片轉了兩圈，低聲說算妳有眼光，下次錄音順便用。"
        },
        {
          label: "拉他去巷口買杯熱美式，讓他先坐下喘口氣",
          internalEffects: { stress: -7, affection: { shenYao: 5 } },
          reply: "沈曜喝了一口，眉頭鬆開些許：『總算沒白走這一趟。』"
        }
      ],
      closing: "夜市的霓虹映在沈曜側臉上，他嘴上嫌吵，卻一路走在靠馬路的那一側。"
    },
    park: {
      preferred: true,
      cgMinAffection: 20,
      cg: "images/cg_sy_park_bench.jpg",
      lines: [
        { speaker: "沈曜", text: "總算有點像人待的地方。樹影夠深，至少不會有人拿著手機衝過來。" },
        { speaker: "夏雨澄", text: "以前我心情不好，也會一個人來這裡哼歌，哼到連鴿子都飛走了！" },
        { speaker: "沈曜", text: "現在牠們應該會留下來。副歌的呼吸，聽起來比以前穩多了。" }
      ],
      choices: [
        {
          label: "小聲哼出他寫的 Demo 片段，看他反應",
          internalEffects: { singing: 3, stress: -7, affection: { shenYao: 7 } },
          reply: "沈曜側過頭看妳，眼神難得柔和：『拍子還差一點，但感情沒跑掉。』"
        },
        {
          label: "安靜靠在長椅背上，說謝謝他一直沒放棄自己",
          internalEffects: { stress: -8, affection: { shenYao: 6 } },
          reply: "沈曜沉默片刻，輕輕嗯了一聲，像是把這句話收進心底。"
        }
      ],
      closing: "晚風吹過草地，兩人並肩坐到路燈亮起，沒有多餘的催促。"
    },
    spa: {
      preferred: false,
      cgMinAffection: 32,
      cg: "images/cg_sy_spa_room.jpg",
      lines: [
        { speaker: "沈曜", text: "精油味道太重了……不過肩膀確實硬得像石頭。" },
        { speaker: "夏雨澄", text: "沈老師平常熬夜改譜，早就該來鬆一下了。" },
        { speaker: "沈曜", text: "按輕一點，別按到我拿不出筆的程度。" }
      ],
      choices: [
        {
          label: "請芳療師加強肩頸與手腕放鬆",
          internalEffects: { stress: -12, affection: { shenYao: 5 } },
          reply: "結束時沈曜活動了一下手指，難得沒再碎念。"
        },
        {
          label: "趁休息時間替他遞上溫水與毛巾",
          internalEffects: { stress: -10, affection: { shenYao: 6 } },
          reply: "沈曜接過水杯，低聲說：『下次要來，先挑無香的。』"
        }
      ],
      closing: "離開 SPA 館時，沈曜的步伐比進門時輕快了許多。"
    },
    cinema: {
      preferred: true,
      cgMinAffection: 24,
      cg: "images/cg_sy_cinema_dark.jpg",
      lines: [
        { speaker: "沈曜", text: "爆米花買這麼大桶，妳是打算當晚餐吃？" },
        { speaker: "夏雨澄", text: "分你一半嘛！反正電影要兩個小時。" },
        { speaker: "沈曜", text: "配樂倒是挺敢用留白的……等一下轉折別嚇到把整桶打翻。" }
      ],
      choices: [
        {
          label: "散場後跟他熱烈討論剛剛那段長鏡頭與配樂",
          internalEffects: { acting: 2, singing: 2, stress: -6, affection: { shenYao: 7 } },
          reply: "沈曜難得講了一長串分析，連走去搭車都沒停下。"
        },
        {
          label: "笑著把最後一顆焦糖爆米花塞給他",
          internalEffects: { stress: -6, affection: { shenYao: 6 } },
          reply: "沈曜挑了挑眉，還是吃了下去。"
        }
      ],
      closing: "影廳外的走廊安靜下來，沈曜把外套拉好才陪妳往出口走。"
    }
  },

  guTingYu: {
    shopping_street: {
      preferred: false,
      cgMinAffection: 28,
      cg: "images/cg_gty_shopping_street.jpg",
      lines: [{ speaker: "顧廷宇", text: "很少看妳這麼專心挑東西。" }, { speaker: "夏雨澄", text: "因為平常的衣服，都是造型師幫我選的嘛。" }, { speaker: "顧廷宇", text: "那今天，就照妳的喜好來。" }, { speaker: "夏雨澄", text: "那你要有耐心喔，我會逛很久。" }],
      choices: [
        { label: "請他幫我選一件配件", internalEffects: { charm: 3, stress: -5, affection: { guTingYu: 6 } },
          after: [{ speaker: "系統", text: "顧廷宇看了一圈，拿起一條最簡單的銀色手鍊。" }, { speaker: "顧廷宇", text: "這條。不會太搶眼，但是看得到。" }, { speaker: "夏雨澄", text: "你選東西好快！" }] },
        { label: "買兩份點心，坐著邊聊邊吃", internalEffects: { stress: -6, affection: { guTingYu: 5 } },
          after: [{ speaker: "夏雨澄", text: "小心燙！" }, { speaker: "顧廷宇", text: "比公司下午茶的點心好吃。" }, { speaker: "夏雨澄", text: "你該不會想把老闆挖角過來吧？" }, { speaker: "顧廷宇", text: "有想過。" }] }
      ],
      closing: "離開商店街時，人潮很多，顧廷宇走在外側，替她擋開擦身而過的人。"
    },
    park: {
      preferred: true,
      cgMinAffection: 20,
      cg: "images/cg_gty_park_walk.jpg",
      lines: [{ speaker: "顧廷宇", text: "這裡沒有報表，也沒有急著要回的訊息。" }, { speaker: "夏雨澄", text: "有時候我會怕，如果停下來，大家就會忘記我。" }, { speaker: "顧廷宇", text: "休息幾天，不會有人忘記妳。" }, { speaker: "顧廷宇", text: "妳的作品都還在。" }],
      choices: [
        { label: "說出最近對選角的猶豫", internalEffects: { acting: 2, stress: -8, affection: { guTingYu: 7 } },
          after: [{ speaker: "夏雨澄", text: "有一個角色我很想演，可是怕自己演不好。" }, { speaker: "顧廷宇", text: "會怕，表示妳很在意。" }, { speaker: "顧廷宇", text: "先去試鏡，有結果了再來擔心。" }] },
        { label: "問他小時候喜歡什麼季節", internalEffects: { stress: -9, affection: { guTingYu: 6 } },
          after: [{ speaker: "顧廷宇", text: "夏天。可以放長假。" }, { speaker: "夏雨澄", text: "原來你也喜歡放假！" }, { speaker: "顧廷宇", text: "現在也喜歡，只是比較少。" }] }
      ],
      closing: "天色暗了下來，顧廷宇陪她走到路口，確認她上車了才離開。"
    },
    spa: {
      preferred: true,
      cgMinAffection: 24,
      cg: "images/cg_gty_spa_lounge.jpg",
      lines: [{ speaker: "顧廷宇", text: "妳最近一直皺著眉頭，今天先好好休息。" }, { speaker: "夏雨澄", text: "顧總平常也會來 SPA 館嗎？" }, { speaker: "顧廷宇", text: "很少。剛才櫃檯問我要哪一種精油，我想了五分鐘。" }, { speaker: "夏雨澄", text: "那你最後選了什麼？" }, { speaker: "顧廷宇", text: "菜單上的第一種。" }],
      choices: [
        { label: "一起喝茶，安靜放空", internalEffects: { stress: -12, affection: { guTingYu: 7 } },
          after: [{ speaker: "系統", text: "兩人捧著茶杯，誰也沒有說話。" }, { speaker: "顧廷宇", text: "這樣也不錯。" }, { speaker: "夏雨澄", text: "嗯，什麼都不用想。" }] },
        { label: "問他要不要在公司也開一間", internalEffects: { charm: 2, stress: -10, affection: { guTingYu: 5 } },
          after: [{ speaker: "顧廷宇", text: "開了以後，妳會來公司嗎？" }, { speaker: "夏雨澄", text: "會！我每天都來！" }, { speaker: "顧廷宇", text: "那先不開。妳會沒有時間錄音。" }] }
      ],
      closing: "走出 SPA 館時，{heroName} 覺得連肩膀都輕了。"
    },
    cinema: {
      preferred: false,
      cgMinAffection: 30,
      cg: "images/cg_gty_cinema_seat.jpg",
      lines: [{ speaker: "顧廷宇", text: "我選了最後一排，靠走道的位置。" }, { speaker: "夏雨澄", text: "為什麼選那裡？" }, { speaker: "顧廷宇", text: "比較不會有人認出妳，散場也好離開。" }, { speaker: "夏雨澄", text: "你連這個都想到了！" }],
      choices: [
        { label: "散場後，問他喜歡哪一段", internalEffects: { acting: 3, stress: -6, affection: { guTingYu: 6 } },
          after: [{ speaker: "顧廷宇", text: "最後她一個人走回家那一段。" }, { speaker: "夏雨澄", text: "我也是！她都沒哭，我卻哭了。" }, { speaker: "顧廷宇", text: "我有看到。面紙在妳左邊的口袋。" }] },
        { label: "謝謝他陪我來看", internalEffects: { stress: -7, affection: { guTingYu: 6 } },
          after: [{ speaker: "夏雨澄", text: "這部片好像沒什麼人看，謝謝你陪我來。" }, { speaker: "顧廷宇", text: "我覺得很好看。" }, { speaker: "顧廷宇", text: "人少，也比較安靜。" }] }
      ],
      closing: "電影散場後，兩人在街角又聊了幾句才各自回家。"
    }
  },

  linMoLi: {
    shopping_street: {
      preferred: true,
      cgMinAffection: 20,
      cg: "images/cg_lml_shopping_street.jpg",
      lines: [
        { speaker: "林茉莉", text: "雨澄！你看那個髮夾，是不是超適合你？" },
        { speaker: "夏雨澄", text: "你戴起來才更可愛吧，甜度直接超標！" },
        { speaker: "林茉莉", text: "哎呀，在鏡頭前要裝甜很累，但跟你一起逛街是真的開心。" }
      ],
      choices: [
        {
          label: "跟她挑同款不同色的髮夾當閨蜜紀念",
          internalEffects: { charm: 3, stress: -6, affection: { linMoLi: 7 } },
          reply: "林茉莉開心到差點跳起來，立刻說下次活動要偷偷戴。"
        },
        {
          label: "陪她去買兩杯減糖果茶，聊最近的煩惱",
          internalEffects: { stress: -7, affection: { linMoLi: 6 } },
          reply: "林茉莉吐了吐舌頭：『終於有人懂我不是只會笑的洋娃娃。』"
        }
      ],
      closing: "商店街的燈火亮著，兩人的笑聲一路延續到公車站。"
    },
    park: {
      preferred: false,
      cgMinAffection: 28,
      cg: "images/cg_lml_park_swing_v2.jpg",
      lines: [
        { speaker: "林茉莉", text: "公園的鞦韆好久沒坐了，會不會太幼稚啊？" },
        { speaker: "夏雨澄", text: "沒人看的時候，幼稚一點也沒關係。" },
        { speaker: "林茉莉", text: "那你陪我一起晃，不要太高喔～" }
      ],
      choices: [
        {
          label: "輕輕晃著鞦韆，陪她聊出道前的夢想",
          internalEffects: { stress: -8, affection: { linMoLi: 6 } },
          reply: "林茉莉轉過頭，笑著說：『有你在真好。』"
        },
        {
          label: "坐在旁邊分享零食，聽她吐槽經紀人",
          internalEffects: { stress: -7, affection: { linMoLi: 5 } },
          reply: "她抱怨完立刻擦擦嘴：『好啦，我還是很愛工作的。』"
        }
      ],
      closing: "微風吹過樹梢，林茉莉拍了張天空照傳給你。"
    },
    spa: {
      preferred: true,
      cgMinAffection: 22,
      cg: "images/cg_lml_spa_relax.jpg",
      lines: [
        { speaker: "林茉莉", text: "敷完臉之後，我終於覺得自己的臉不是石膏做的了！" },
        { speaker: "夏雨澄", text: "你平常連卸妝都要算時間，今天好好躺著吧。" },
        { speaker: "林茉莉", text: "嗯……雨澄，如果有一天我唱不動了，你還會跟我當朋友嗎？" }
      ],
      choices: [
        {
          label: "認真握住她的手，說不管怎樣都會在",
          internalEffects: { stress: -12, affection: { linMoLi: 8 } },
          reply: "林茉莉眼眶微紅，小聲說：『你最犯規了。』"
        },
        {
          label: "用輕鬆語氣開玩笑說可以一起開甜點店",
          internalEffects: { stress: -10, affection: { linMoLi: 6 } },
          reply: "她噗嗤笑出聲：『那招牌一定要寫卡士達！』"
        }
      ],
      closing: "走出 SPA 館時，兩人都像換了一個人一樣神采奕奕。"
    },
    cinema: {
      preferred: false,
      cgMinAffection: 30,
      cg: "images/cg_lml_cinema_popcorn.jpg",
      lines: [
        { speaker: "林茉莉", text: "這部愛情片好催淚喔……我衛生紙快用完了！" },
        { speaker: "夏雨澄", text: "我包包裡還有，先擦擦鼻子。" },
        { speaker: "林茉莉", text: "謝謝你，每次難過的時候你都在。" }
      ],
      choices: [
        {
          label: "散場後陪她去便利商店買冰棒降溫眼睛",
          internalEffects: { charm: 2, stress: -7, affection: { linMoLi: 6 } },
          reply: "林茉莉笑著碰了碰你的冰棒：『乾杯！』"
        },
        {
          label: "跟她討論女主角的造型與演技",
          internalEffects: { acting: 2, stress: -6, affection: { linMoLi: 5 } },
          reply: "她說下次想挑戰看看不同戲路。"
        }
      ],
      closing: "夜色溫柔，林茉莉揮手道別時還回頭看了好幾眼。"
    }
  },

  aBao: {
    shopping_street: {
      preferred: true,
      cgMinAffection: 22,
      cg: "images/cg_ab_shopping_street.jpg",
      lines: [
        { speaker: "阿寶", text: "這條街的情報網比新聞台還靈，你看那攤滷味排多長。" },
        { speaker: "夏雨澄", text: "你到底是來約會還是來踩點做田調的？" },
        { speaker: "阿寶", text: "雙贏啊！先餵飽你，再順便聽聽圈內風聲。" }
      ],
      choices: [
        {
          label: "請他吃一份綜合拼盤，順便問最近哪個劇組最缺人",
          internalEffects: { fame: 2, stress: -6, affection: { aBao: 7 } },
          reply: "阿寶立刻壓低聲音給了你一條超實用的通告風向。"
        },
        {
          label: "叮嚀他別只顧著拍別人，也要記得吃飯",
          internalEffects: { stress: -7, affection: { aBao: 6 } },
          reply: "阿寶摸了摸後腦勺：『難得有人管我吃飯，有點爽。』"
        }
      ],
      closing: "離開商店街前，阿寶替你拍了一張沒修圖卻超自然的側影。"
    },
    park: {
      preferred: false,
      cgMinAffection: 30,
      cg: "images/cg_ab_park_camera.jpg",
      lines: [
        { speaker: "阿寶", text: "難得看你坐得住，平常不是趕課就是趕棚。" },
        { speaker: "夏雨澄", text: "偶爾想聽聽沒有剪輯過的聲音。" },
        { speaker: "阿寶", text: "那我就不聊八卦了，說說你最近最想演什麼？" }
      ],
      choices: [
        {
          label: "老實說想挑戰能拿獎的深刻角色",
          internalEffects: { acting: 2, stress: -7, affection: { aBao: 6 } },
          reply: "阿寶點點頭：『我看好你，別被眼前的行程磨平了。』"
        },
        {
          label: "反問他什麼時候才要放下相機休息",
          internalEffects: { stress: -8, affection: { aBao: 6 } },
          reply: "阿寶笑了笑：『等看你站上頒獎台那天吧。』"
        }
      ],
      closing: "公園的風吹散了白天的疲憊，兩人道別時默契十足。"
    },
    spa: {
      preferred: false,
      cgMinAffection: 32,
      cg: "images/cg_ab_spa_awkward.jpg",
      lines: [
        { speaker: "阿寶", text: "我這輩子沒躺過這麼軟的床，總覺得下一秒要被叫起來交稿。" },
        { speaker: "夏雨澄", text: "放心，今天沒有截稿日，只有睡覺。" },
        { speaker: "阿寶", text: "……好吧，那我就奢侈這一次。" }
      ],
      choices: [
        {
          label: "陪他安靜按完肩頸，讓他真正睡一覺",
          internalEffects: { stress: -11, affection: { aBao: 6 } },
          reply: "醒來後阿寶難得沒講幹話，語氣柔和許多。"
        },
        {
          label: "出門後買罐運動飲料給他醒腦",
          internalEffects: { stress: -9, affection: { aBao: 5 } },
          reply: "阿寶接過飲料：『謝啦，夠義氣。』"
        }
      ],
      closing: "阿寶伸了個大懶腰，說自己又能再撐好幾週。"
    },
    cinema: {
      preferred: true,
      cgMinAffection: 20,
      cg: "images/cg_ab_cinema_review.jpg",
      lines: [
        { speaker: "阿寶", text: "這部片剪輯節奏很敢，我剛剛差點職業病發作想寫影評。" },
        { speaker: "夏雨澄", text: "那你覺得女主角哪裡演得最好？" },
        { speaker: "阿寶", text: "眼神夠硬，不像有些只會靠濾鏡撐場面的。" }
      ],
      choices: [
        {
          label: "跟他一起整理剛剛學到的鏡頭語言",
          internalEffects: { acting: 3, fame: 2, stress: -6, affection: { aBao: 7 } },
          reply: "阿寶邊走邊筆記，說這趟約會比上課還值回票價。"
        },
        {
          label: "開玩笑說下次要讓他當自己的御用攝影師",
          internalEffects: { stress: -6, affection: { aBao: 6 } },
          reply: "阿寶咧嘴一笑：『成交，記得算我友情價。』"
        }
      ],
      closing: "影廳散場的燈光下，兩人笑著約定下次再一起看首映。"
    }
  }
};

// ===== 4. 狀態正規化與防呆（含林茉莉預設已認識） =====
function ensureMainRelationshipState(state) {
  state.stats = normalizeStatsToZhKeys(state.stats || {});
  state.affection = state.affection || { shenYao: 0, guTingYu: 0, linMoLi: 0, aBao: 0 };
  state.romanceFlags = state.romanceFlags || {};
  state.bestieFlags = state.bestieFlags || {};
  state.triggeredRomanceEvents = Array.isArray(state.triggeredRomanceEvents) ? state.triggeredRomanceEvents : [];
  state.dateHistory = Array.isArray(state.dateHistory) ? state.dateHistory : [];
  state.metCharacters = Array.isArray(state.metCharacters) ? state.metCharacters : [];
  state.seenEncounterIds = Array.isArray(state.seenEncounterIds) ? state.seenEncounterIds : [];

  // 開局預設已認識名單（目前為空：四位角色都要先完成初見）
  for (const charId of INITIAL_KNOWN_CHARACTERS) {
    if (!state.metCharacters.includes(charId)) state.metCharacters.push(charId);
  }

  state.romanceGuards = state.romanceGuards || {
    lastDateCharId: null,
    consecutiveDates: 0,
    rejectedWeeks: { shenYao: -99, guTingYu: -99, linMoLi: -99, aBao: -99 },
    reconciled: { shenYao: false, guTingYu: false }
  };
  state.romanceGuards.rejectedWeeks = state.romanceGuards.rejectedWeeks || {};
  state.dateCgHistory = state.dateCgHistory || { _globalLastWeek: -99, _seen: [] };
  if (typeof state.dateCgHistory._globalLastWeek !== "number") state.dateCgHistory._globalLastWeek = -99;
  state.dateCgHistory._seen = Array.isArray(state.dateCgHistory._seen) ? state.dateCgHistory._seen : [];
  state.encounterGuard = state.encounterGuard || { lastWeek: -99, weeklyCount: 0, perCharLastWeek: {} };
  state.encounterGuard.perCharLastWeek = state.encounterGuard.perCharLastWeek || {};

  // 摯友線絕不允許殘留戀愛鎖定旗標
  delete state.romanceFlags.linMoLi_locked;
  delete state.romanceFlags.aBao_locked;
  return state;
}

// ===== 5. 邀約、主動約會與 CG 節流 =====
function canInviteCharacter(state, charId) {
  ensureMainRelationshipState(state);
  const week = state.week ?? 1;
  const aff = state.affection[charId] ?? 0;
  const lastRejected = state.romanceGuards.rejectedWeeks[charId] ?? -99;
  if (week - lastRejected < DATE_RULES.rejectCooldownWeeks) {
    return { allowed: false, reason: "cooldown", message: "最近好像還沒抓到合適的時機，再過幾週再邀約吧。" };
  }
  if (aff < DATE_RULES.minInviteAffection) {
    return { allowed: false, reason: "affection_too_low", message: "彼此還不算太熟，先多聊聊或送份合適的禮物再邀約吧。" };
  }
  return { allowed: true, reason: "ok", message: "可以發出約會邀請。" };
}

function startInviteDialogue(state, charId, venueId) {
  ensureMainRelationshipState(state);
  const hero = state.heroName || "夏雨澄";
  const profile = CHARACTER_PROFILES[charId];
  const venue = DATE_VENUES[venueId] || DATE_VENUES.park;
  const scripts = EXCLUSIVE_INVITE_SCRIPTS[charId];
  const gate = canInviteCharacter(state, charId);
  if (!profile || !scripts) return { ok: false, reason: "invalid_character" };
  if (!gate.allowed) return { ok: false, reason: gate.reason, message: gate.message, gate };
  return { ok: true, charId, venueId: venue.id, venueName: venue.name, askLine: scripts.inviteAsk(hero, venue.name) };
}

function resolveInviteResponse(state, charId, venueId) {
  ensureMainRelationshipState(state);
  const hero = state.heroName || "夏雨澄";
  const venue = DATE_VENUES[venueId] || DATE_VENUES.park;
  const scripts = EXCLUSIVE_INVITE_SCRIPTS[charId];
  const script = EXCLUSIVE_DATE_SCRIPTS[charId]?.[venue.id];
  const aff = state.affection[charId] ?? 0;
  const bonus = script?.preferred ? DATE_RULES.preferredVenueBonus : 0;
  const accepted = aff + bonus >= DATE_RULES.inviteAcceptThreshold;
  if (!accepted) {
    state.romanceGuards.rejectedWeeks[charId] = state.week ?? 1;
    return { accepted: false, reason: "rejected", replyLine: scripts.reject(hero, venue.name) };
  }
  return { accepted: true, reason: "accepted", replyLine: scripts.accept(hero, venue.name) };
}

function rollProactiveInvite(state, rng = Math.random) {
  ensureMainRelationshipState(state);
  const week = state.week ?? 1;
  if (state.lastProactiveInviteWeek === week) return null;
  const candidates = Object.keys(CHARACTER_PROFILES).filter((charId) => {
    const aff = state.affection[charId] ?? 0;
    if (aff < DATE_RULES.proactiveMinAffection) return false;
    const lastRejected = state.romanceGuards.rejectedWeeks[charId] ?? -99;
    if (week - lastRejected < DATE_RULES.rejectCooldownWeeks) return false;
    // 同一角色主動邀約冷卻：一般 3 週，好感達高好感門檻後 2 週
    const lastInv = (state.proactiveInviteByChar || {})[charId] ?? -99;
    const cd = aff >= RANDOM_ENCOUNTER_CONFIG.highAffectionThreshold ? RANDOM_ENCOUNTER_CONFIG.highAffectionCooldownWeeks : RANDOM_ENCOUNTER_CONFIG.defaultCharCooldownWeeks;
    return week - lastInv >= cd;
  });
  if (!candidates.length || rng() > DATE_RULES.proactiveChancePerWeek) return null;

  const charId = candidates[Math.floor(rng() * candidates.length)];
  const venueIds = ALLOWED_DATE_VENUE_WHITELIST.map((v) => v.id).concat(addedVenues(charId).map((v) => v.id));
  const venueId = venueIds[Math.floor(rng() * venueIds.length)];
  const venue = DATE_VENUES[venueId];
  const hero = state.heroName || "夏雨澄";
  const scripts = EXCLUSIVE_INVITE_SCRIPTS[charId];
  state.lastProactiveInviteWeek = week;
  state.proactiveInviteByChar = state.proactiveInviteByChar || {};
  state.proactiveInviteByChar[charId] = week;
  return {
    charId,
    characterName: CHARACTER_PROFILES[charId].name,
    venueId,
    venueName: venue.name,
    askLine: scripts.proactiveAsk(hero, venue.name),
    // 【修正】阿寶的回覆會用到地點名稱，這裡一併傳入
    acceptReply: scripts.proactiveAcceptReply(hero, venue.name),
    declineReply: scripts.proactiveDeclineReply(hero, venue.name)
  };
}

// ----- CG 節流（單角 5–7 週、每年 3–7 張、全體 2 週、優先未看過；已看過的需該角色全部解鎖後才重播） -----
// 規則：
//   1. 單角冷卻：同一角色兩次 CG 至少間隔 cgCooldownWeeks（5～7 週，預設 6）
//   2. 每年上限：同一角色每年最多 maxCgPerCharPerYear 張（3～7，預設 7，可調）
//   3. 全體防連發：任何角色的 CG 之間至少間隔 globalCgCooldownWeeks（預設 2 週）
//   4. 優先未解鎖：約會地點的 CG 尚未解鎖就優先顯示；已解鎖的 CG 只有在該角色
//      所有 CG 都解鎖後才會重播，避免重播佔掉每年名額
//   5. 年度下限：若某角色今年張數低於 minCgPerCharPerYear，且剩餘週數不夠用原冷卻
//      補足，冷卻會暫時降到下限 5 週（仍受全體間隔與年度上限限制）

function clampCgSetting(key, value) {
  const lim = CG_THROTTLE_LIMITS[key];
  const num = Number(value);
  if (!lim || !Number.isFinite(num)) return value;
  return Math.max(lim.min, Math.min(lim.max, Math.round(num)));
}

// 取得夾在合法範圍內的設定（config 可傳入部分欄位覆寫）
function resolveCgThrottleConfig(config = CG_THROTTLE_CONFIG) {
  const merged = { ...CG_THROTTLE_CONFIG, ...(config || {}) };
  for (const key of Object.keys(CG_THROTTLE_LIMITS)) {
    merged[key] = clampCgSetting(key, merged[key]);
  }
  if (merged.minCgPerCharPerYear > merged.maxCgPerCharPerYear) {
    merged.minCgPerCharPerYear = merged.maxCgPerCharPerYear;
  }
  merged.weeksPerYear = merged.weeksPerYear || 52;
  return merged;
}

// 調整 CG 節流設定（例：setCgThrottleConfig({ maxCgPerCharPerYear: 5, cgCooldownWeeks: 7 })）
function setCgThrottleConfig(patch = {}) {
  const next = resolveCgThrottleConfig({ ...CG_THROTTLE_CONFIG, ...patch });
  Object.assign(CG_THROTTLE_CONFIG, next);
  Object.assign(DATE_RULES, next);
  return { ...CG_THROTTLE_CONFIG };
}

function getCgYear(week, cfg) {
  return Math.floor((Math.max(1, week) - 1) / (cfg.weeksPerYear || 52)) + 1;
}

// 節流檢查（不含好感與解鎖判定）
function checkCgThrottle(state, charId, config = CG_THROTTLE_CONFIG) {
  ensureMainRelationshipState(state);
  const cfg = resolveCgThrottleConfig(config);
  const week = state.week ?? 1;

  const lastGlobalWeek = state.dateCgHistory._globalLastWeek ?? -99;
  if (cfg.globalCgCooldownWeeks > 0 && week - lastGlobalWeek < cfg.globalCgCooldownWeeks) {
    return { ok: false, reason: "global_cooldown" };
  }

  const hist = state.dateCgHistory[charId] || { lastWeek: -99, yearCounts: {} };
  const year = getCgYear(week, cfg);
  const countThisYear = hist.yearCounts?.[year] || 0;
  if (countThisYear >= cfg.maxCgPerCharPerYear) {
    return { ok: false, reason: "year_cap" };
  }

  let cooldown = cfg.cgCooldownWeeks;
  const weekInYear = week - (year - 1) * cfg.weeksPerYear;
  const weeksLeft = cfg.weeksPerYear - weekInYear + 1;
  const shortfall = cfg.minCgPerCharPerYear - countThisYear;
  if (shortfall > 0 && weeksLeft < shortfall * cooldown) {
    cooldown = CG_THROTTLE_LIMITS.cgCooldownWeeks.min;
  }
  if (week - hist.lastWeek < cooldown) {
    return { ok: false, reason: "char_cooldown" };
  }
  return { ok: true, reason: "ok" };
}

// 該角色目前好感已達門檻的 CG 清單
function getEligibleCgPaths(state, charId) {
  const aff = state.affection?.[charId] ?? 0;
  return Object.values(EXCLUSIVE_DATE_SCRIPTS[charId] || {})
    .filter((s) => s?.cg && aff >= (s.cgMinAffection ?? CG_THROTTLE_CONFIG.defaultCgMinAffection))
    .map((s) => s.cg);
}

// 為這次約會挑選 CG：回傳 cgPath 或 null（優先未解鎖）
function pickExclusiveCG(state, charId, venueScript, config = CG_THROTTLE_CONFIG) {
  ensureMainRelationshipState(state);
  if (!venueScript?.cg) return null;

  const cfg = resolveCgThrottleConfig(config);
  const aff = state.affection[charId] ?? 0;
  const minAff = venueScript.cgMinAffection ?? cfg.defaultCgMinAffection;
  if (aff < minAff) return null;
  if (!checkCgThrottle(state, charId, cfg).ok) return null;

  const seen = state.dateCgHistory._seen;
  if (!seen.includes(venueScript.cg)) return venueScript.cg;   // 尚未解鎖 → 優先顯示

  // 已解鎖：只有該角色所有 CG 都解鎖後才重播
  const allCgs = Object.values(EXCLUSIVE_DATE_SCRIPTS[charId] || {}).map((s) => s?.cg).filter(Boolean);
  if (allCgs.every((p) => seen.includes(p))) return venueScript.cg;
  return null;
}

// 相容舊介面：回傳是否會顯示 CG
function shouldShowExclusiveCG(state, charId, venueScript, config = CG_THROTTLE_CONFIG) {
  return Boolean(pickExclusiveCG(state, charId, venueScript, config));
}

// 記錄 CG 已顯示：cgPath 必須傳入 session.cgPath
function markExclusiveCGShown(state, charId, cgPath, config = CG_THROTTLE_CONFIG) {
  ensureMainRelationshipState(state);
  if (!cgPath) {
    console.warn("markExclusiveCGShown：缺少 cgPath，請傳入 session.cgPath。");
    return false;
  }
  const cfg = resolveCgThrottleConfig(config);
  const week = state.week ?? 1;
  const year = getCgYear(week, cfg);
  const prev = state.dateCgHistory[charId] || { lastWeek: -99, yearCounts: {} };

  state.dateCgHistory._globalLastWeek = week;
  if (!state.dateCgHistory._seen.includes(cgPath)) {
    state.dateCgHistory._seen.push(cgPath);
  }

  state.dateCgHistory[charId] = {
    lastWeek: week,
    yearCounts: {
      ...prev.yearCounts,
      [year]: (prev.yearCounts?.[year] || 0) + 1
    }
  };
  return true;
}

function buildAlignedDateSession(state, charId, venueId) {
  ensureMainRelationshipState(state);
  const profile = CHARACTER_PROFILES[charId];
  if (!profile) return null;

  const venueKey = DATE_VENUES[venueId] ? venueId : "park";
  const venue = DATE_VENUES[venueKey];
  const script = EXCLUSIVE_DATE_SCRIPTS[charId]?.[venueKey];
  const cgPath = script ? pickExclusiveCG(state, charId, script) : null;   // 優先未看過
  const session = {
    charId,
    characterName: profile.name,
    routeType: profile.routeType,
    venueId: venueKey,
    venueName: venue.name,
    stressDelta: venue.stressDelta,
    showCG: Boolean(cgPath),
    cgPath,
    cgIsNew: Boolean(cgPath) && !state.dateCgHistory._seen.includes(cgPath),
    lines: script?.lines || [
      { speaker: profile.name, text: `難得一起來${venue.name}，今天先不想工作了吧。` },
      { speaker: state.heroName || "夏雨澄", text: "嗯，能跟你一起透透氣真的很開心。" }
    ],
    choices: script?.choices || [],
    closing: script?.closing || "這趟約會平安結束了。"
  };
  if (session.showCG) markExclusiveCGShown(state, charId, session.cgPath);   // 傳入 session.cgPath
  return session;
}

// ===== 6. 前端防呆補丁（選單淨化、刪相遇按鈕、隨機碰面節流、已認識守衛） =====
function renderDateVenueSelect(selectEl) {
  if (!selectEl) return;
  selectEl.innerHTML = ALLOWED_DATE_VENUE_WHITELIST.map((v) => `<option value="${v.id}">${v.label}</option>`).join("");
}

function removeEncounterButtons(root = document) {
  root.querySelectorAll("button, [role='button'], a").forEach((el) => {
    const text = (el.textContent || "").trim();
    const action = el.dataset?.action || "";
    if (action === "encounter" || text.includes("相遇角色")) el.remove();
  });
}

function canTriggerRandomCharacterAppearance(state, charId, rng = Math.random, config = RANDOM_ENCOUNTER_CONFIG) {
  const guard = ensureMainRelationshipState(state).encounterGuard;
  const week = state.week ?? 1;
  if (guard.lastWeek !== week) guard.weeklyCount = 0;   // 跨週重設
  if (guard.weeklyCount >= (config.maxPerWeek ?? 1)) return false;
  const highAff = (state.affection[charId] ?? 0) >= (config.highAffectionThreshold ?? 50);
  // 一般 3～4 週（每次碰面後隨機決定）；好感 50 以上 2 週
  const rolled = config.defaultCharCooldownWeeks ?? 3;   // 一般 3 週（不再隨機 3～4 週）
  const base = highAff ? (config.highAffectionCooldownWeeks ?? 2) : rolled;
  const cooldown = Math.max(config.minCharCooldownWeeks ?? 2, Math.min(config.maxCharCooldownWeeks ?? 4, base));
  const charLast = guard.perCharLastWeek[charId] ?? -99;
  if (week - charLast < cooldown) return false;
  return rng() < (config.chancePerWeek ?? 0.25);
}

function markRandomCharacterAppearance(state, charId) {
  const guard = ensureMainRelationshipState(state).encounterGuard;
  const week = state.week ?? 1;
  if (guard.lastWeek !== week) guard.weeklyCount = 0;
  guard.lastWeek = week;
  guard.weeklyCount += 1;
  guard.perCharLastWeek[charId] = week;
  guard.perCharCooldown = guard.perCharCooldown || {};
  guard.perCharCooldown[charId] = RANDOM_ENCOUNTER_CONFIG.defaultCharCooldownWeeks;
}

function filterEncounterEventsForKnownCharacters(state, events = []) {
  ensureMainRelationshipState(state);
  const met = new Set(state.metCharacters);
  const seen = new Set(state.seenEncounterIds);
  return events.filter((ev) => {
    if (!ev || seen.has(ev.id)) return false;
    const isIntro = Boolean(ev.isIntro) || /初見|新認識|第一次見面/.test(ev.title || "");
    if (isIntro && met.has(ev.character)) return false;
    return true;
  });
}

async function executeInviteAndDateFlow(state, charId, venueId, uiHandlers) {
  const safeVenueId = DATE_VENUES[venueId] ? venueId : "park";
  const ask = startInviteDialogue(state, charId, safeVenueId);
  if (!ask.ok) {
    uiHandlers?.showMessage?.(ask.message || "目前無法發出邀約。");
    return { ok: false, reason: ask.reason };
  }
  const confirmed = await uiHandlers?.confirmInvite?.(ask.askLine);
  if (!confirmed) return { ok: false, reason: "cancelled" };
  const response = resolveInviteResponse(state, charId, safeVenueId);
  uiHandlers?.showMessage?.(response.replyLine);
  if (!response.accepted) return { ok: false, reason: "rejected" };
  const session = buildAlignedDateSession(state, charId, safeVenueId);
  uiHandlers?.openDateModal?.(session);
  return { ok: true, session };
}

/* =====================================================================
 * 【整合接線】把專屬約會模組接進《星光卡士達》主程式
 *   - 模組包在 IIFE 內，避免與主程式的 DATE_VENUES 等名稱衝突
 *   - 約會地點只留白名單四地點：商店街／公園／SPA 館／電影院
 *   - 約定專屬地點時走邀約對話（答應／拒絕，拒絕後冷卻）
 *   - 赴約時播放角色專屬腳本；CG 依節流規則顯示（缺圖時以角色立繪代替）
 *   - 每週結算後可能收到角色主動邀約
 *   - 好感與數值都走主程式 applyEffects（含沈曜好感守衛與數值上限），UI 不顯示數字
 * ===================================================================== */
const EXCLUSIVE_VENUE_BG = { shopping_street: "street", park: "park", spa: "spa", cinema: "cinema" };
const EXCLUSIVE_VENUE_LABEL = { shopping_street: "商店街", park: "公園", spa: "SPA 館", cinema: "電影院" };

// 模組使用的狀態欄位對應到主程式存檔（邀約拒絕冷卻與告白冷卻分開記錄）
function datingShim() {
  state.dateInviteRejects = state.dateInviteRejects || {};
  state.dateCgHistory = state.dateCgHistory || { _globalLastWeek: -99, _seen: [] };
  state.dateHistory = Array.isArray(state.dateHistory) ? state.dateHistory : [];
  return {
    get week() { return state.week; },
    get heroName() { return state.heroName; },
    affection: state.affection,
    romanceGuards: { rejectedWeeks: state.dateInviteRejects },
    dateCgHistory: state.dateCgHistory,
    dateHistory: state.dateHistory,
    metCharacters: [], encounterGuard: { lastWeek: -99, weeklyCount: 0, perCharLastWeek: {} },
    get lastProactiveInviteWeek() { return state.lastProactiveInviteWeek; },
    set lastProactiveInviteWeek(v) { state.lastProactiveInviteWeek = v; }
  };
}
const heroText = (t) => String(t || "").replace(/夏雨澄/g, "{heroName}").replace(/雨澄/g, "{heroName}");   // 女主角可改名：「雨澄」暱稱也換成玩家取的名字
const cgAsset = (p) => (p ? "assets/" + String(p).split("/").pop() : null);
// 已放進 assets/ 的約會 CG 檔名；不在清單內的先用角色立繪暫代（避免讀取不存在的圖）
// 補圖後把檔名加進來即可，例如 "cg_ab_cinema_review.jpg"
const DATE_CG_READY = new Set(["cg_sy_shopping_street.jpg", "cg_sy_park_bench.jpg", "cg_sy_spa_room.jpg", "cg_sy_cinema_dark.jpg", "cg_gty_shopping_street.jpg", "cg_gty_park_walk.jpg", "cg_gty_spa_lounge.jpg", "cg_gty_cinema_seat.jpg",
  "cg_lml_shopping_street.jpg", "cg_lml_park_swing_v2.jpg", "cg_lml_park_grass.jpg", "cg_lml_spa_relax.jpg", "cg_lml_cinema_popcorn.jpg"]);
const DATE_CG_VARIANTS = { "cg_lml_shopping_street.jpg": 3, "cg_lml_spa_relax.jpg": 3, "cg_lml_cinema_popcorn.jpg": 3 };
function dateCgImage(ch, cgPath) {
  if (!cgPath) return null;
  const file = String(cgPath).split("/").pop();
  if (DATE_CG_READY.has(file)) {
    const n = DATE_CG_VARIANTS[file] || 1, k = Math.floor(Math.random() * n);   // 有多個版本時隨機挑一張
    return k ? cgAsset(file.replace(/\.jpg$/, `_v${k + 1}.jpg`)) : cgAsset(cgPath);
  }
  return (ASSETS.characters && ASSETS.characters[ch]) || null;
}
const hasExclusive = (ch, vid) => Boolean(EXCLUSIVE_DATE_SCRIPTS[ch] && EXCLUSIVE_DATE_SCRIPTS[ch][vid]);

// 1) 約會地點選單：白名單四地點 + KTV、遊樂園（角色事件可在約會中播放）
const EXTRA_DATE_VENUES = [
  { id: "ktv", label: "KTV 包廂", bg: "ktv" },
  { id: "amusement_park", label: "有摩天輪的遊樂園", bg: "amusement_park" }
];
const EXTRA_VENUE_FALLBACK_BY_CHAR = {
  shenYao: {
    ktv: ["包廂裡，沈曜靠在沙發上不肯開口，只在 {heroName} 唱錯拍時淡淡吐槽一句「慢了半拍」。", "直到最後一首，他才拿起麥克風，低低地和了一段副歌——{heroName} 聽得忘了接下一句。", "沈曜：「別看我。……今天只是剛好嗓子狀態不錯而已。」"],
    amusement_park: ["沈曜一路板著臉，說遊樂園吵得讓人頭痛，卻默默替 {heroName} 排完了所有長長的隊伍。", "坐完雲霄飛車，他別過頭整理被吹亂的瀏海，耳根卻有點紅。", "沈曜：「……下次換個安靜點的地方。不過，如果是妳想來，也不是不行。」"]
  },
  guTingYu: {
    ktv: ["顧廷宇點了一首老派情歌，唱得四平八穩，像在開一場有條不紊的簡報。", "{heroName} 忍不住笑出聲，他也跟著無奈地彎起嘴角，替她把下一首歌排進清單。", "顧廷宇：「唱歌我不擅長，聽妳唱倒是很享受。」"],
    amusement_park: ["顧廷宇事先查好了每個設施的排隊時間，連休息的長椅都規劃在路線裡。", "傍晚，他把一支冰淇淋遞給 {heroName}，自己則安靜地看著摩天輪慢慢亮起燈。", "顧廷宇：「行程表上寫的是『放鬆』。看來今天，我們都有確實執行。」"]
  },
  linMoLi: {
    ktv: ["林茉莉一進包廂就霸佔麥克風，從偶像團體的歌一路唱到動漫主題曲，還硬拉 {heroName} 一起跳。", "唱到最後兩個人都笑倒在沙發上，嗓子啞了也停不下來。", "林茉莉：「下次我們練一首合唱歌，在粉絲見面會上偷偷唱給大家聽！」"],
    amusement_park: ["林茉莉拉著 {heroName} 衝向每一台刺激設施，尖叫聲比誰都大。", "最後兩人戴著同款髮箍，在旋轉木馬前拍了一整排的自拍。", "林茉莉：「今天是我們的閨蜜紀念日！照片我要設成手機桌布！」"]
  },
  aBao: {
    ktv: ["阿寶一邊唱一邊把手機架在桌上錄影，說要剪成「{heroName} 私下超真實」的花絮。", "{heroName} 搶過麥克風反擊，他就笑著把鏡頭轉向自己，唱得五音不全。", "阿寶：「放心，這段只留在我的私人收藏。……大概啦。」"],
    amusement_park: ["阿寶帶著相機，在遊樂園裡四處找角度，替 {heroName} 拍下好幾張自然的笑臉。", "排隊時，他還順手教她怎麼在鏡頭前找到最舒服的姿勢。", "阿寶：「這幾張拿去當社群照片，絕對比棚拍還有感覺。」"]
  }
};
const EXTRA_VENUE_FALLBACK = {
  ktv: (n, ch) => (EXTRA_VENUE_FALLBACK_BY_CHAR[ch] || {}).ktv || [`{heroName} 和 ${n} 在包廂裡輪流點歌，從抒情唱到快歌，笑聲沒停過。`, `離開時，${n} 說下次要挑一首兩個人都會唱的。`],
  amusement_park: (n, ch) => (EXTRA_VENUE_FALLBACK_BY_CHAR[ch] || {}).amusement_park || [`{heroName} 和 ${n} 從旋轉木馬玩到雲霄飛車，最後在摩天輪下買了兩支冰淇淋。`, `夕陽落下時，${n} 說今天過得比想像中還要快。`]
};
window.dateVenuesFor = function (ch) {
  return ALLOWED_DATE_VENUE_WHITELIST.filter((v) => hasExclusive(ch, v.id) || !EXCLUSIVE_DATE_SCRIPTS[ch])
    .map((v) => ({ id: v.id, label: v.label, bg: EXCLUSIVE_VENUE_BG[v.id], exclusive: true }))
    .concat(EXTRA_DATE_VENUES.map((v) => ({ id: v.id, label: v.label, bg: v.bg })));
};

// 2) 約定專屬地點 → 邀約對話（答應才排入行程）
const _confirmDatePlan = window.confirmDatePlan;
window.confirmDatePlan = function () {
  const ch = state.selectedChar, vid = byId("dp-venue") && byId("dp-venue").value;
  if (!hasExclusive(ch, vid)) return _confirmDatePlan();
  const s = datingShim();
  const start = startInviteDialogue(s, ch, vid);
  if (!start.ok) {
    closeInteractModal();
    showDialogue([{ speaker: "系統", text: start.message || "現在還不是邀約的好時機。" }], null, null, { npc: ch, hideFx: true });
    return;
  }
  const res = resolveInviteResponse(s, ch, vid);
  const lines = [{ speaker: state.heroName, text: heroText(start.askLine) }, { speaker: CHARACTERS_META[ch].name, text: heroText(res.replyLine) }];
  if (!res.accepted) {
    closeInteractModal(); saveGame(false);
    showDialogue([...lines, { speaker: "系統", text: "這次邀約沒有成功，過一陣子再試試吧。" }], null, null, { npc: ch, hideFx: true });
    return;
  }
  // 答應：沿用原本的排程與行程衝突處理
  const w = +byId("dp-week").value, d = +byId("dp-day").value, bg = EXCLUSIVE_VENUE_BG[vid], label = EXCLUSIVE_VENUE_LABEL[vid];
  const input = { characterId: ch, venueId: vid, venueName: label, venueBg: bg, targetWeek: w, targetDayIndex: d };
  const book = (res) => {
    applyDateWithConflictResolution(state, input, res);
    saveGame(false); renderPlanner(); renderStage();
    return `已和 ${CHARACTERS_META[ch].name} 約好第 ${w} 週${DAYS[d]}去「${label}」。到了那天會自動赴約。`;
  };
  closeInteractModal();
  showDialogue(lines, null, () => {
    const cf = checkDateScheduleConflict(state, w, d);
    if (!cf.hasConflict) { showDialogue([{ speaker: "系統", text: book("overwrite") }], null, null, { npc: ch, hideFx: true }); return; }
    showDialogue([{ speaker: "系統", text: `那一天已經有「${cf.label}」的安排了，要怎麼處理？` }],
      cf.options.map((o) => ({ text: o.label, effects: {}, affection: {}, onPick: () => book(o.id) })), null, { npc: ch, hideFx: true });
  }, { npc: ch, hideFx: true });
};

// 3) 赴約：專屬地點改播角色專屬腳本（含 CG 節流）
const _pickCharEvent = window.pickCharEvent;
window.pickCharEvent = function (ch, ctx = {}) {
  if (ctx.venue && EXTRA_VENUE_FALLBACK[ctx.venue]) {
    const ev = _pickCharEvent(ch, ctx);
    if (ev || !ctx.dateFallback) return ev;
    const n = (CHARACTERS_META[ch] || {}).name || "";
    return normEvent({ id: `date_${ctx.venue}_${ch}_${state.week}`, character: ch, bg: ctx.venue, mood: "happy",
      lines: EXTRA_VENUE_FALLBACK[ctx.venue](n, ch).map((t) => { const m = t.match(/^(\S{2,4})：「([\s\S]*)」$/); return m ? { speaker: m[1], text: m[2] } : { speaker: "系統", text: t }; }), internalEffects: { stress: -8, affection: { [ch]: 3 } } });
  }
  if (!ctx.venue || !hasExclusive(ch, ctx.venue)) return _pickCharEvent(ch, ctx);
  const s = datingShim();
  // 約會走 buildAlignedDateSession（CG 節流＋以 session.cgPath 記錄）
  const session = buildAlignedDateSession(state, ch, ctx.venue);
  if (!session) return _pickCharEvent(ch, ctx);
  const venue = DATE_VENUES[session.venueId];
  return {
    id: "xdate_" + ch + "_" + session.venueId + "_" + state.week,
    character: ch,
    title: `${session.characterName}・${session.venueName}`,
    lines: session.lines.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText(l.text) })),
    choices: session.choices.map((c, i) => {
      const fx = splitFx(c.internalEffects || {});
      return { text: heroText(c.label), effects: fx.effects, affection: fx.affection,
        after: c.after ? c.after.concat(session.closing ? [{ speaker: "系統", text: session.closing }] : []).map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText(l.text) })) : null,
        onPick: () => {
          state.dateHistory.push({ week: state.week, charId: ch, venueId: session.venueId, showedCG: session.showCG, cgPath: session.cgPath, choice: i });
          return (c.reply ? heroText(c.reply) + "\n\n" : "") + heroText(session.closing);
        } };
    }),
    cg: dateCgImage(ch, session.cgPath),
    bg: EXCLUSIVE_VENUE_BG[session.venueId],
    mood: "happy", venue: session.venueId, location: null, matchTag: null, minAff: 0, unlockClue: null,
    endFx: venue && venue.stressDelta ? { stress: venue.stressDelta } : null
  };
};

// 4) 每週結算後：角色主動邀約（答應 → 排在下週六）
function playProactiveInvite(done) {
  if (state.ended || state.week > state.maxWeeks) { done(); return; }
  const s = datingShim();
  const inv = rollProactiveInvite(s);
  if (!inv || !CHARACTERS_META[inv.charId]) { done(); return; }
  const ch = inv.charId, bg = EXCLUSIVE_VENUE_BG[inv.venueId];
  enterScene(bg, ch, "scene", null);
  showDialogue([{ speaker: inv.characterName, text: heroText(String(inv.askLine).replace(/^[^：「]{1,6}：「([\s\S]*)」$/, "$1")) }], [
    { text: "答應邀約", effects: {}, affection: {}, onPick: () => {
        const w = Math.min(state.maxWeeks, state.week + 1);  // 週末結算後邀約 → 排下週
        scheduleDatePlan(state, { characterId: ch, venueId: inv.venueId, venueName: inv.venueName, venueBg: bg, targetWeek: w, targetDayIndex: 5 });
        return heroText(inv.acceptReply) + `\n（已約好第 ${w} 週${DAYS[5]}（${dayDateLabel(w, 5)}）在「${inv.venueName}」見面）`;
      } },
    { text: "婉拒", effects: {}, affection: {}, onPick: () => heroText(inv.declineReply) }
  ], () => { locLeave(); renderPlanner(); saveGame(false); done(); }, { npc: ch, hideFx: true });
}
const _afterWeekSequence = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  return _afterWeekSequence(cgs, encs, dates, () => playProactiveInvite(done));
};

window.dateCgImage = dateCgImage;
// 5) 林茉莉預設已認識、移除「相遇角色」按鈕
const _renderAll = window.renderAll;
window.renderAll = function () {
  ensureMainRelationshipState(state);
  const r = _renderAll.apply(this, arguments);
  removeEncounterButtons();
  return r;
};

// 6) 角色隨機碰面節流：每週最多 1 次、同角冷卻 3 週（2–4 可調），跨週重設
//    主程式原有的出現機率照舊，這裡只負責節流（因此判定時不再額外擲骰）
const noRoll = () => 0;
const _playEncounters = window.playEncounters;
window.playEncounters = function (list, done) {
  const kept = [];
  for (const it of list || []) {
    const ch = it && it.cand && it.cand.character;
    if (ch && canTriggerRandomCharacterAppearance(state, ch, noRoll)) { markRandomCharacterAppearance(state, ch); kept.push(it); }
  }
  return _playEncounters(kept, done);
};
let inLocActivity = false;
Object.values(ENCOUNTER_CONFIG.pools || {}).forEach((pool) => {
  const all = pool.candidates;
  Object.defineProperty(pool, "candidates", { configurable: true,
    get() { return inLocActivity ? all.filter((c) => canTriggerRandomCharacterAppearance(state, c.character, noRoll)) : all; } });
});
const _locActivity = window.locActivity;
window.locActivity = function () { inLocActivity = true; try { return _locActivity.apply(this, arguments); } finally { inLocActivity = false; } };
const _startEncounter = window.startEncounter;
window.startEncounter = function (ch) { if (inLocActivity) markRandomCharacterAppearance(state, ch); return _startEncounter.apply(this, arguments); };

// 7) 已認識角色不再觸發初見／新認識事件
const _allCharEvents = window.allCharEvents;
window.allCharEvents = function () { return filterEncounterEventsForKnownCharacters(state, _allCharEvents.apply(this, arguments)); };

// 8) 數值與狀態中文化：提供給主程式與其他模組使用
window.getStatLabelZh = getStatLabelZh;
window.formatUiStatusText = formatUiStatusText;
// 其他檔案加入角色專屬的外出地點（ready：目前是否開放）
const ADDED_VENUES = {};
function addVenue(ch, id, name, bg, ready) {
  DATE_VENUES[id] = { id, name, stressDelta: 0 }; EXCLUSIVE_VENUE_BG[id] = bg; EXCLUSIVE_VENUE_LABEL[id] = name;
  EXCLUSIVE_DATE_SCRIPTS[ch][id] = { preferred: false, cg: null, lines: [], choices: [], closing: "" };
  (ADDED_VENUES[ch] = ADDED_VENUES[ch] || []).push({ id, name, bg, ready });
}
const addedVenues = (ch) => (ADDED_VENUES[ch] || []).filter((v) => v.ready());
window.dateVenuesLocked = (ch) => (ADDED_VENUES[ch] || []).filter((v) => !v.ready()).map((v) => v.name);   // 還不能約的地點：選單裡列出來說明
const _venuesFor = window.dateVenuesFor;
window.dateVenuesFor = function (ch) { return _venuesFor(ch).concat(addedVenues(ch).map((v) => ({ id: v.id, label: v.name, bg: v.bg, exclusive: true }))); };
window.DatingExclusive = { addVenue, DATE_CG_READY, RANDOM_ENCOUNTER_CONFIG, ALLOWED_DATE_VENUE_WHITELIST, canTriggerRandomCharacterAppearance, filterEncounterEventsForKnownCharacters, executeInviteAndDateFlow, renderDateVenueSelect, setCgThrottleConfig, resolveCgThrottleConfig, checkCgThrottle, pickExclusiveCG, canInviteCharacter, rollProactiveInvite, getConfig: () => ({ ...CG_THROTTLE_CONFIG }) };
// ===== 《星光卡士達》四位角色「初見＋自我介紹」解鎖門檻模組 =====
// 規則：四位角色開局皆為未認識，觸發各自初見事件並自我介紹後，才開放角色互動與約會
// 註：好感度與內部數值皆在背景判定，UI 不顯示具體好感數字與加減幅度

const CHARACTER_INTRO_EVENTS = {
  shenYao: {
    id: "intro_shenYao",
    character: "shenYao",
    title: "初見：錄音室裡的沈老師",
    location: "training",
    isIntro: true,
    dialogue: [
      { speaker: "系統", text: "推開練唱室的門，一個戴著耳機、眉頭微皺的男人正對著譜架做記號。" },
      { speaker: "沈曜", text: "……你就是卡士達這屆的新人？我叫沈曜，負責你的音樂指導。先說好，我只看實力不講情面。" },
      { speaker: "夏雨澄", text: "沈老師你好！我是夏雨澄，接下來請多多指教。" }
    ],
    choices: [
      {
        label: "認真點頭：我會把每個拍子都練穩的。",
        internalEffects: { affection: { shenYao: 4 }, singing: 1 },
        resultText: "沈曜嗯了一聲，語氣依舊冷淡，但沒有再趕你出去。"
      },
      {
        label: "深吸一口氣笑著說：老師嚴格一點沒關係，我撐得住！",
        internalEffects: { affection: { shenYao: 3 }, stress: -2 },
        resultText: "沈曜挑了挑眉，把耳機掛回頸間。"
      }
    ]
  },

  guTingYu: {
    id: "intro_guTingYu",
    character: "guTingYu",
    title: "初見：老闆與新人",
    location: "meeting_room",
    isIntro: true,
    dialogue: [
        { speaker: "系統", text: "會議結束後，其他人陸續離開會議室。\n妳被留了下來，坐在桌角旁的位子上，雙手不自覺地放得很端正。\n坐在主位的男人翻著手中的資料夾，確認最後一頁後，才抬起頭看向妳。" },
        { speaker: "顧廷宇", text: "我是顧廷宇，也是這間公司的負責人。" },
        { speaker: "顧廷宇", text: "妳的合約我看過了。有幾個地方，我想親自跟妳確認。" },
        { speaker: "夏雨澄", text: "好的，顧總。" }
      ],
    choices: [
        {
          label: "我想先確認一下，關於肖像授權和工作檔期的部分，之後如果有調整，會再另外協議嗎？",
          internalEffects: { affection: { guTingYu: 4 }, charm: 1 },
          resultText: "顧廷宇：「會。這些都會以雙方確認過的內容為準。」\n「剛進這個圈子，有不清楚的地方就直接問，不需要不好意思。」"
        },
        {
          label: "我想知道，公司對新人的培訓和工作安排，大概會怎麼規劃？",
          internalEffects: { affection: { guTingYu: 3 }, acting: 1 },
          resultText: "顧廷宇：「前期會先安排適合妳的工作，不會一開始就把所有機會都塞給妳。」\n「先把基礎打好，比急著增加曝光更重要。」"
        }
      ]
  },

  linMoLi: {
    id: "intro_linMoLi",
    character: "linMoLi",
    title: "初見：休息室裡的甜美前輩",
    location: "office",
    isIntro: true,
    dialogue: [
      { speaker: "系統", text: "在走廊休息區整理資料時，一個抱著兩杯飲料的女孩笑盈盈地走過來。" },
      { speaker: "林茉莉", text: "嗨～你就是新來的雨澄對吧？我叫林茉莉，算是比你早一點進圈子的前輩。請你喝飲料，以後就是朋友囉！" },
      { speaker: "夏雨澄", text: "茉莉前輩你好！我是夏雨澄，謝謝你的飲料，能認識你太好了！" }
    ],
    choices: [
      {
        label: "開心接過飲料，跟她聊聊最近適應公司的心得",
        internalEffects: { affection: { linMoLi: 4 }, stress: -3 },
        resultText: "林茉莉笑得很燦爛，立刻拉你加了聯絡方式。"
      },
      {
        label: "道謝並說之後有機會一定要一起交流舞台經驗",
        internalEffects: { affection: { linMoLi: 3 }, charm: 1 },
        resultText: "她爽快點頭，約好有空一起去商店街放鬆。"
      }
    ]
  },

  aBao: {
    id: "intro_aBao",
    character: "aBao",
    title: "初見：牆角冒出的相機與阿寶",
    location: "street",
    isIntro: true,
    dialogue: [
      { speaker: "系統", text: "剛走出大樓準備買點心，轉角突然晃出一台單眼相機，嚇了夏雨澄一跳。" },
      { speaker: "阿寶", text: "別緊張別緊張，我不是壞人！我叫阿寶，跑娛樂線的記者。看你這麼拼，以後圈內有什麼風吹草動，我勉強通風報信給你吧！" },
      { speaker: "夏雨澄", text: "你、你剛才差點嚇死我了……我是夏雨澄，只要不偷拍我吃東西就好。" }
    ],
    choices: [
      {
        label: "半開玩笑：那先說好，消息要準確喔！",
        internalEffects: { affection: { aBao: 4 }, fame: 1 },
        resultText: "阿寶比了個 OK 手勢，看起來相當好相處。"
      },
      {
        label: "禮貌保持一點距離，但記下他的聯絡方式",
        internalEffects: { affection: { aBao: 3 }, stress: -1 },
        resultText: "阿寶笑說自己很懂分寸，揮揮手就先走了。"
      }
    ]
  }
};

function ensureIntroGateState(state) {
  state.metCharacters = Array.isArray(state.metCharacters) ? state.metCharacters : [];
  state.seenIntroIds = Array.isArray(state.seenIntroIds) ? state.seenIntroIds : [];
  state.affection = state.affection || { shenYao: 0, guTingYu: 0, linMoLi: 0, aBao: 0 };
  return state;
}

function hasMetCharacter(state, charId) {
  ensureIntroGateState(state);
  return state.metCharacters.includes(charId);
}

/**
 * 檢查是否允許一般互動（約會、邀約、送禮、隨機碰面）
 * 未初見前一律回傳 false，並指引先觸發初見事件
 */
function canInteractWithCharacter(state, charId) {
  ensureIntroGateState(state);
  if (!CHARACTER_INTRO_EVENTS[charId]) return { allowed: false, reason: "invalid_character" };
  if (!state.metCharacters.includes(charId)) {
    return {
      allowed: false,
      reason: "not_met_yet",
      introEventId: CHARACTER_INTRO_EVENTS[charId].id
    };
  }
  return { allowed: true, reason: "ok" };
}

/**
 * 取得該角色尚未觸發的初見事件
 */
function getPendingIntroEvent(state, charId) {
  ensureIntroGateState(state);
  const ev = CHARACTER_INTRO_EVENTS[charId];
  if (!ev) return null;
  if (state.metCharacters.includes(charId) || state.seenIntroIds.includes(ev.id)) return null;
  return ev;
}

/**
 * 完成初見與自我介紹，正式寫入 metCharacters 並解鎖後續互動
 */
function completeCharacterIntro(state, charId, choiceIndex = 0) {
  ensureIntroGateState(state);
  const ev = CHARACTER_INTRO_EVENTS[charId];
  if (!ev) return { ok: false, reason: "invalid_character" };

  if (!state.metCharacters.includes(charId)) state.metCharacters.push(charId);
  if (!state.seenIntroIds.includes(ev.id)) state.seenIntroIds.push(ev.id);

  const choice = ev.choices?.[choiceIndex];
  if (choice?.internalEffects) {
    state.stats = state.stats || {};
    for (const [k, v] of Object.entries(choice.internalEffects)) {
      if (k === "affection") continue;
      state.stats[k] = Math.max(0, Math.min(k === "fame" ? 200 : k === "stress" ? 100 : Infinity, (state.stats[k] || 0) + v));
    }
    if (choice.internalEffects.affection) {
      for (const [id, delta] of Object.entries(choice.internalEffects.affection)) {
        state.affection[id] = Math.max(0, Math.min(100, (state.affection[id] || 0) + delta));
      }
    }
  }

  return { ok: true, charId, eventId: ev.id, resultText: choice?.resultText || "" };
}

/* =====================================================================
 * 【整合接線】四位角色初見門檻（character_intro_gate）
 *   - 開局 metCharacters = []，四位角色都要先觸發初見自我介紹
 *   - 碰面（行程遇角、地點探索）遇到未認識的角色 → 播放 getPendingIntroEvent 的初見事件
 *     選擇後呼叫 completeCharacterIntro 寫入 metCharacters（數值與好感走主程式 applyEffects）
 *   - 約會、邀約、送禮、聊天、主動邀約、戀愛門檻事件前都先檢查 canInteractWithCharacter
 *   - UI 不顯示好感數字
 * ===================================================================== */
const INTRO_BG = { training: "training", meeting_room: "office", elevator: "office", office: "office", street: "street" };
const notMetLine = (ch) => ({ speaker: "系統", text: `你和 ${CHARACTERS_META[ch] ? CHARACTERS_META[ch].name : "對方"} 還沒有正式認識，先在外出時碰到對方、互相自我介紹吧。` });
const canTalkTo = (ch) => canInteractWithCharacter(state, ch).allowed;

// 播放初見事件；回傳 false 表示該角色已認識（沒有初見可播）
const INTRO_CG = { intro_guTingYu: "assets/cg_gt_y1_meeting_room.jpg" };
function playCharacterIntro(ch, fallbackBg, done) {
  const ev = getPendingIntroEvent(state, ch);
  if (!ev) { if (done) done(); return false; }
  // completeCharacterIntro 只用來寫入認識紀錄；數值改由主程式套用（含沈曜好感守衛、數值上限）
  const mark = (i) => completeCharacterIntro({ metCharacters: state.metCharacters, seenIntroIds: state.seenIntroIds, affection: {}, stats: {} }, ch, i);
  playStoryEvent({
    id: ev.id, character: ch, cg: INTRO_CG[ev.id] || null, bg: INTRO_BG[ev.location] || fallbackBg || "office",
    lines: ev.dialogue.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText(l.text) })),
    choices: ev.choices.map((c, i) => {
      const fx = splitFx(c.internalEffects || {});
      return { text: heroText(c.label), effects: fx.effects, affection: fx.affection,
        onPick: () => { mark(i); return heroText(c.resultText); } };
    })
  }, fallbackBg, () => {
    ensureIntroGateState(state);
    if (!hasMetCharacter(state, ch)) mark(0);   // 防呆：對話被中斷也視為完成初見
    if (done) done();
  });
  return true;
}

// 互動入口一律先檢查是否已認識
function gateInteraction(name, getCh) {
  const orig = window[name];
  if (typeof orig !== "function") return;
  window[name] = function () {
    const ch = getCh.apply(this, arguments);
    if (ch && !canTalkTo(ch)) {
      if (typeof closeInteractModal === "function") closeInteractModal();
      showDialogue([notMetLine(ch)], null, null, { hideFx: true });
      return;
    }
    return orig.apply(this, arguments);
  };
}
gateInteraction("sendGift", (ch) => ch);
gateInteraction("startChat", (ch) => ch);
gateInteraction("confirmDatePlan", () => state.selectedChar);
gateInteraction("locInteract", () => locState.npc);

// 主動邀約：只從已認識的角色裡挑
const _rollProactiveInvite = rollProactiveInvite;
rollProactiveInvite = function (s, rng) {
  const met = Object.fromEntries(Object.entries(state.affection || {}).filter(([k]) => canTalkTo(k) && !(window.hasRomanceInvitePending && window.hasRomanceInvitePending(k))));
  s.affection = met;   // datingShim 每次都是新物件，只換掉好感清單
  return _rollProactiveInvite(s, rng);
};

// 存檔欄位
const _renderAllIntro = window.renderAll;
window.renderAll = function () { ensureIntroGateState(state); return _renderAllIntro.apply(this, arguments); };

window.playCharacterIntro = playCharacterIntro;
window.canInteractWithCharacter = canInteractWithCharacter;
window.getPendingIntroEvent = getPendingIntroEvent;
window.completeCharacterIntro = completeCharacterIntro;
window.CHARACTER_INTRO_EVENTS = CHARACTER_INTRO_EVENTS;

// 第 1 年固定劇情 × 初見門檻
//   - 「電梯停電」「林茉莉請喝飲料」本身就是初見：若已透過初見事件認識就不重播，未認識則以劇情代替初見
//   - 其他劇情若有尚未認識的角色出場，先播該角色的初見自我介紹，再播劇情
//   - 給未出場、也未認識角色的好感不套用
const STORY_INTRO_EQUIV = { y1_m1_w4_elevator_gu: "guTingYu", y1_m3_w10_moli_encounter: "linMoLi" };
const SPEAKER_ID = { 沈曜: "shenYao", 顧廷宇: "guTingYu", 林茉莉: "linMoLi", 阿寶: "aBao" };
function nextStoryEvent() {
  if (typeof EVENTS_DATA === "undefined" || !Array.isArray(EVENTS_DATA)) return null;
  const t = getTimeInfo(state.week);
  return EVENTS_DATA.find((e) => {
    if ((state.triggeredEvents || []).includes(e.id)) return false;
    if (typeof e.exactWeek === "number") return state.week === e.exactWeek;
    if (Array.isArray(e.monthRange)) return t.month >= e.monthRange[0] && t.month <= e.monthRange[1] && t.year === 1;
    return false;
  }) || null;
}
const markMet = (ch) => completeCharacterIntro({ metCharacters: state.metCharacters, seenIntroIds: state.seenIntroIds, affection: {}, stats: {} }, ch, 0);
const _checkStory = window.checkAndTriggerEvent;
window.checkAndTriggerEvent = function () {
  ensureIntroGateState(state);
  const ev = nextStoryEvent();
  if (!ev) return _checkStory.apply(this, arguments);
  const eq = STORY_INTRO_EQUIV[ev.id];
  if (eq) {
    if (hasMetCharacter(state, eq)) { state.triggeredEvents.push(ev.id); return window.checkAndTriggerEvent(); }   // 已認識：不重播同一段相遇
    markMet(eq);
    return _checkStory.apply(this, arguments);
  }
  const need = [...new Set((ev.dialogue || []).map((l) => SPEAKER_ID[l.speaker]).filter(Boolean))].filter((ch) => !hasMetCharacter(state, ch));
  (ev.choices || []).forEach((c) => {
    if (c.affection) for (const k of Object.keys(c.affection)) if (!hasMetCharacter(state, k) && !need.includes(k)) delete c.affection[k];
  });
  if (!need.length) return _checkStory.apply(this, arguments);
  const chain = () => {
    const ch = need.shift();
    if (!ch) { _checkStory(); return; }
    playCharacterIntro(ch, ev.bg, () => { if (locState.open) locLeave(); chain(); });
  };
  chain();
  return true;
};

// 購物中心 KTV／遊樂園：角色事件隨機觸發（6 段，每段一次；顧廷宇那兩段是約好才去的，只在約會時演）
//   - 只會遇到已認識的角色；與其他隨機碰面共用「每週 1 次、同角冷卻」節流
//   - 觸發後角色留在現場，可接著聊天、送禮或約時間
const VENUE_EVENT_CHANCE = 0.4;
const VENUE_EVENT_IDS = ["sy_ev_ktv_duet", "sy_ev_ferris_wheel", "lm_ev_amusement_cotton_candy", "lm_ev_ktv_encore", "ab_ev_amusement_scoop", "ab_ev_ktv_hype"];
(function () {   // 沈曜摩天輪原台詞像是事先約好，改成巧遇的語氣
  const ev = CHARACTER_AND_HERO_EVENTS.find((e) => e.id === "sy_ev_ferris_wheel");
  if (ev && ev.lines[1]) ev.lines[1].text = "……排隊的人太多，只好跟你擠同一個座艙。別往下看，會暈。既然碰上了，我就陪你坐完這一圈。";
})();
function pickVenueEvent(venue, rng = Math.random) {
  state.seenEvents = state.seenEvents || [];
  const list = CHARACTER_AND_HERO_EVENTS.filter((e) => VENUE_EVENT_IDS.includes(e.id) && e.venue === venue && !state.seenEvents.includes(e.id)
    && canInteractWithCharacter(state, e.target).allowed && canTriggerRandomCharacterAppearance(state, e.target, () => 0));
  if (!list.length || rng() >= VENUE_EVENT_CHANCE) return null;
  return list[Math.floor(rng() * list.length)];
}
function playVenueEvent(ev) {
  const ch = ev.target, venue = ev.venue;
  markRandomCharacterAppearance(state, ch);
  playStoryEvent({ id: ev.id, character: ch, cg: null, bg: venue, mood: ev.mood, endFx: ev.internalEffects || null,
    lines: [{ speaker: "系統", text: `【${ev.title}】` }, ...ev.lines], choices: [] }, venue, () => {
    state.selectedChar = ch; startEncounter(ch, venue); locState.npc = ch;
    renderTopBar(); saveGame(false); locRender();
  });
}
const _locSubAction = window.locSubAction;
window.locSubAction = function () {
  const venue = locState.sub, money0 = state.money;
  const r = _locSubAction.apply(this, arguments);
  if (state.money < money0 && (venue === "ktv" || venue === "amusement_park") && activeDialogueQueue) {
    const ev = pickVenueEvent(venue);
    if (ev) activeDialogueQueue.onClose = () => playVenueEvent(ev);
  }
  return r;
};
window.VenueEvents = { VENUE_EVENT_IDS, pickVenueEvent: (v, rng) => pickVenueEvent(v, rng) };

// ===== 《星光卡士達》第 2 年（第 53～104 週）事業、角色線與 4×4 約會腳本 =====
// 地點白名單：shopping_street（商店街）、park（公園）、spa（SPA 館）、cinema（電影院）
// 規則：先完成初見才可觸發；沈曜/顧廷宇曖昧升溫；林茉莉/阿寶摯友線；UI 不顯示數值

const YEAR2_STORY_AND_OTHER_EVENTS = [
  {
    id: "y2_career_live_monitor_cut",
    category: "career",
    weekRange: [62, 72],
    title: "直播耳機斷訊救場",
    dialogue: [
      { speaker: "系統", text: "現場演出進行到一半，耳機突然斷訊，全場只剩伴奏與呼吸聲。" },
      { speaker: "夏雨澄", text: "聽不見也沒關係，拍子在我心裡。" }
    ],
    choices: [
      {
        label: "眼神帶笑走向台前，用清亮副歌穩住全場",
        internalEffects: { singing: 5, fame: 3, stress: 2 },
        resultText: "這段臨場救場被剪成精華，口碑大幅攀升。"
      },
      {
        label: "簡短示意樂手降半階，平穩收尾",
        internalEffects: { charm: 3, stress: -3 },
        resultText: "雖然少了一點爆發力，但零失誤完成演出。"
      }
    ]
  },
  {
    id: "y2_career_fitting_crisis",
    category: "career",
    weekRange: [86, 96],
    title: "跨界代言定裝風波",
    dialogue: [
      { speaker: "系統", text: "拍攝前十分鐘，主視覺禮服拉鍊卡死，造型師急得滿頭大汗。" },
      { speaker: "夏雨澄", text: "別慌，把備用披肩與腰封調整一下，一樣能拍出氣場。" }
    ],
    choices: [
      {
        label: "親自搭配飾品並主導鏡頭角度",
        internalEffects: { charm: 5, acting: 2, stress: -2 },
        resultText: "成片意外更有高級感，品牌方非常滿意。"
      },
      {
        label: "先拍特寫與半身鏡頭，爭取時間修復",
        internalEffects: { acting: 4, stress: 1 },
        resultText: "順利交差，沒有延誤收工時間。"
      }
    ]
  }
];

const YEAR2_DATE_SCRIPTS = {
  shenYao: {
    shopping_street: {
      title: "夜市的護嗓與挑撥片",
      lines: [
        { speaker: "沈曜", text: "這條街比去年更吵了，但你沒再躲在帽子後面。" },
        { speaker: "夏雨澄", text: "因為有沈老師在，我不用怕被人認出來就慌。" }
      ],
      choices: [
        { label: "挑了一組刻有音符的撥片給他", internalEffects: { affection: { shenYao: 7 }, stress: -6 } },
        { label: "請他吃熱湯麵暖胃", internalEffects: { affection: { shenYao: 6 }, singing: 2, stress: -7 } }
      ]
    },
    park: {
      title: "長椅上的未完副歌",
      lines: [
        { speaker: "沈曜", text: "以前我總怕你唱得太用力會傷到自己，現在怕的是你太逞強。" },
        { speaker: "夏雨澄", text: "那你教我怎麼剛剛好，好不好？" }
      ],
      choices: [
        { label: "輕聲哼出新寫的尾音給他聽", internalEffects: { affection: { shenYao: 8 }, singing: 3, stress: -7 } },
        { label: "靠在椅背上安靜聽風", internalEffects: { affection: { shenYao: 6 }, stress: -8 } }
      ]
    },
    spa: {
      title: "肩頸鬆綁後的低語",
      lines: [
        { speaker: "沈曜", text: "你這一年背的帳比我還重，偶爾也該輪到別人替你撐著。" },
        { speaker: "夏雨澄", text: "聽起來很像沈老師會說的台詞……但我不討厭。" }
      ],
      choices: [
        { label: "叮嚀他也一起做肩頸放鬆", internalEffects: { affection: { shenYao: 7 }, stress: -11 } },
        { label: "遞上溫毛巾笑著道謝", internalEffects: { affection: { shenYao: 6 }, stress: -9 } }
      ]
    },
    cinema: {
      title: "散場後的留白討論",
      lines: [
        { speaker: "沈曜", text: "結尾那段長鏡頭沒配樂，反而最揪心。你演得出來嗎？" },
        { speaker: "夏雨澄", text: "如果是對著你演，應該會比平常更容易入戲。" }
      ],
      choices: [
        { label: "跟他聊角色動機與呼吸節奏", internalEffects: { affection: { shenYao: 7 }, acting: 3, stress: -6 } },
        { label: "分他一半爆米花並笑說別太嚴格", internalEffects: { affection: { shenYao: 6 }, stress: -7 } }
      ]
    }
  },
  guTingYu: {
    shopping_street: {
      title: "櫥窗前的從容選物",
      lines: [
        { speaker: "顧廷宇", text: "第二年的你，看東西不再只問價格，而是先問適不適合自己。" },
        { speaker: "夏雨澄", text: "都是顧先生平常幫我把關，我才學得會。" }
      ],
      choices: [
        { label: "請他挑一款典禮用袖扣／胸針眼光", internalEffects: { affection: { guTingYu: 7 }, charm: 3, stress: -5 } },
        { label: "買兩份點心在騎樓邊歇腳", internalEffects: { affection: { guTingYu: 6 }, stress: -6 } }
      ]
    },
    park: {
      title: "湖畔的坦白與退路",
      lines: [
        { speaker: "顧廷宇", text: "如果有一天風向變了，你願意讓我站在你這邊，而不是只當顧問？" },
        { speaker: "夏雨澄", text: "只要你不是為了算計，我就敢。" }
      ],
      choices: [
        { label: "直視他：我信你這一次。", internalEffects: { affection: { guTingYu: 9 }, stress: -7 } },
        { label: "笑著反問：那算不算違規？", internalEffects: { affection: { guTingYu: 7 }, stress: -8 } }
      ]
    },
    spa: {
      title: "茶香裡的卸防",
      lines: [
        { speaker: "顧廷宇", text: "今天沒有會議紀錄，也沒有投資報酬率，只談夏雨澄。" },
        { speaker: "夏雨澄", text: "這樣的顧廷宇，比西裝筆挺時更讓人心跳快一點。" }
      ],
      choices: [
        { label: "陪他喝完草本茶，安靜休息", internalEffects: { affection: { guTingYu: 8 }, stress: -12 } },
        { label: "問他最近最想放假去哪裡", internalEffects: { affection: { guTingYu: 6 }, stress: -10 } }
      ]
    },
    cinema: {
      title: "最後排的安靜陪伴",
      lines: [
        { speaker: "顧廷宇", text: "片子裡那句『留下的才是選擇』，我記得很清楚。" },
        { speaker: "夏雨澄", text: "那你現在的選擇呢？" }
      ],
      choices: [
        { label: "散場後與他討論劇本張力", internalEffects: { affection: { guTingYu: 7 }, acting: 3, stress: -6 } },
        { label: "小聲說謝謝他今晚的陪伴", internalEffects: { affection: { guTingYu: 7 }, stress: -7 } }
      ]
    }
  },
  linMoLi: {
    shopping_street: {
      title: "閨蜜的減糖約定",
      lines: [
        { speaker: "林茉莉", text: "雨澄，我們今年一定要把黑眼圈一起消掉！" },
        { speaker: "夏雨澄", text: "好，先從不熬夜滑評論開始。" }
      ],
      choices: [
        { label: "挑同款髮飾當第二年紀念", internalEffects: { affection: { linMoLi: 8 }, charm: 3, stress: -6 } },
        { label: "買兩杯特調飲料互相打氣", internalEffects: { affection: { linMoLi: 6 }, stress: -7 } }
      ]
    },
    park: {
      title: "草地上的真心話",
      lines: [
        { speaker: "林茉莉", text: "不管榜單怎麼變，你永遠是我最想分享好消息的人。" },
        { speaker: "夏雨澄", text: "我也是，有你在我就不會孤單。" }
      ],
      choices: [
        { label: "聽她聊對未來戲路的期待", internalEffects: { affection: { linMoLi: 7 }, stress: -8 } },
        { label: "拍一張合照存進私密相簿", internalEffects: { affection: { linMoLi: 6 }, stress: -7 } }
      ]
    },
    spa: {
      title: "卸妝後的糖霜假期",
      lines: [
        { speaker: "林茉莉", text: "敷完面膜感覺整個人又活過來了！" },
        { speaker: "夏雨澄", text: "下次收工累了就找我，別自己硬扛。" }
      ],
      choices: [
        { label: "陪她做完完整保養流程", internalEffects: { affection: { linMoLi: 8 }, stress: -12 } },
        { label: "聊以後想一起開的甜點店", internalEffects: { affection: { linMoLi: 6 }, stress: -10 } }
      ]
    },
    cinema: {
      title: "催淚片後的擊掌",
      lines: [
        { speaker: "林茉莉", text: "明明知道會哭還是要看，這就是友情吧？" },
        { speaker: "夏雨澄", text: "對，哭完再一起去吃宵夜。" }
      ],
      choices: [
        { label: "跟她討論女主角的成長線", internalEffects: { affection: { linMoLi: 7 }, acting: 2, stress: -6 } },
        { label: "買冰棒替她降溫眼睛", internalEffects: { affection: { linMoLi: 6 }, stress: -7 } }
      ]
    }
  },
  aBao: {
    shopping_street: {
      title: "線報與滷味攤",
      lines: [
        { speaker: "阿寶", text: "這條街的風聲我幫你盯緊了，沒人敢亂寫你。" },
        { speaker: "夏雨澄", text: "謝啦阿寶，今天這攤算我的。" }
      ],
      choices: [
        { label: "請他吃拼盤並聊聊最近的圈內八卦", internalEffects: { affection: { aBao: 8 }, fame: 3, stress: -6 } },
        { label: "提醒他別只顧著拍別人忘了吃飯", internalEffects: { affection: { aBao: 6 }, stress: -7 } }
      ]
    },
    park: {
      title: "長椅上的翻案筆記",
      lines: [
        { speaker: "阿寶", text: "你現在的眼神跟第一年不一樣了，有底氣多了。" },
        { speaker: "夏雨澄", text: "因為我知道自己想保護什麼。" }
      ],
      choices: [
        { label: "跟他分享下一個想挑戰的角色", internalEffects: { affection: { aBao: 7 }, acting: 2, stress: -7 } },
        { label: "勸他偶爾也放下相機休息", internalEffects: { affection: { aBao: 6 }, stress: -8 } }
      ]
    },
    spa: {
      title: "狗仔的難得放風",
      lines: [
        { speaker: "阿寶", text: "這地方太安靜，我都懷疑自己是不是誤入片場休息室。" },
        { speaker: "夏雨澄", text: "今天就當作休刊日吧。" }
      ],
      choices: [
        { label: "讓他好好睡一覺再離開", internalEffects: { affection: { aBao: 7 }, stress: -11 } },
        { label: "買運動飲料替他補水", internalEffects: { affection: { aBao: 6 }, stress: -9 } }
      ]
    },
    cinema: {
      title: "影廳外的鏡頭拆解",
      lines: [
        { speaker: "阿寶", text: "這部片的剪輯節奏很敢，你以後接戲可以參考。" },
        { speaker: "夏雨澄", text: "那你幫我當免費顧問？" }
      ],
      choices: [
        { label: "跟他整理運鏡與情緒轉折", internalEffects: { affection: { aBao: 8 }, acting: 3, fame: 2, stress: -6 } },
        { label: "開玩笑約定下次首映再一起", internalEffects: { affection: { aBao: 6 }, stress: -6 } }
      ]
    }
  }
};

// ===== 《星光卡士達》第 2 年（第 53～104 週）4×4 約會腳本（含選項 resultText 與 closing） =====
// 規則：每個 choice 都附帶 resultText；UI 仍不顯示好感數字與加減幅度

const YEAR2_DATE_SCRIPTS_COMPLETE = {
  shenYao: {
    shopping_street: {
      title: "夜市的護嗓與挑撥片",
      lines: [
        { speaker: "沈曜", text: "這條街比去年更吵了，但你沒再躲在帽子後面。" },
        { speaker: "夏雨澄", text: "因為有沈老師在，我不用怕被人認出來就慌。" }
      ],
      choices: [
        {
          label: "挑了一組刻有音符的撥片給他",
          internalEffects: { affection: { shenYao: 7 }, stress: -6 },
          resultText: "沈曜把撥片捏在指尖轉了兩圈，低聲說：『算你有眼光，下次錄音順便用。』"
        },
        {
          label: "請他吃熱湯麵暖胃",
          internalEffects: { affection: { shenYao: 6 }, singing: 2, stress: -7 },
          resultText: "沈曜吹了吹湯匙才喝，眉頭鬆開些許：『總算沒白走這一趟，喉嚨確實舒服多了。』"
        }
      ],
      closing: "夜市燈火映在沈曜側臉上，他嘴上嫌吵，卻一路走在靠馬路的那一側。"
    },
    park: {
      title: "長椅上的未完副歌",
      lines: [
        { speaker: "沈曜", text: "以前我總怕你唱得太用力會傷到自己，現在怕的是你太逞強。" },
        { speaker: "夏雨澄", text: "那你教我怎麼剛剛好，好不好？" }
      ],
      choices: [
        {
          label: "輕聲哼出新寫的尾音給他聽",
          internalEffects: { affection: { shenYao: 8 }, singing: 3, stress: -7 },
          resultText: "沈曜側頭聽完，眼神難得柔和：『尾音收得不錯，看來你真的聽進去了。』"
        },
        {
          label: "靠在椅背上安靜聽風",
          internalEffects: { affection: { shenYao: 6 }, stress: -8 },
          resultText: "沈曜沒有催促你開口，只是把外套往你這邊拉了拉：『累了就靠著，別硬撐。』"
        }
      ],
      closing: "晚風吹過草坪，兩人並肩坐到路燈亮起，沒有多餘的催促。"
    },
    spa: {
      title: "肩頸鬆綁後的低語",
      lines: [
        { speaker: "沈曜", text: "你這一年背的帳比我還重，偶爾也該輪到別人替你撐著。" },
        { speaker: "夏雨澄", text: "聽起來很像沈老師會說的台詞……但我不討厭。" }
      ],
      choices: [
        {
          label: "叮嚀他也一起做肩頸放鬆",
          internalEffects: { affection: { shenYao: 7 }, stress: -11 },
          resultText: "沈曜活動了一下肩膀，哼道：『行，下次換你盯我準時收工。』"
        },
        {
          label: "遞上溫毛巾笑著道謝",
          internalEffects: { affection: { shenYao: 6 }, stress: -9 },
          resultText: "沈曜接過毛巾擦了擦手，語氣放得很輕：『謝了，回去早點睡。』"
        }
      ],
      closing: "走出 SPA 館時，沈曜的步伐比進門時輕快了許多。"
    },
    cinema: {
      title: "散場後的留白討論",
      lines: [
        { speaker: "沈曜", text: "結尾那段長鏡頭沒配樂，反而最揪心。你演得出來嗎？" },
        { speaker: "夏雨澄", text: "如果是對著你演，應該會比平常更容易入戲。" }
      ],
      choices: [
        {
          label: "跟他聊角色動機與呼吸節奏",
          internalEffects: { affection: { shenYao: 7 }, acting: 3, stress: -6 },
          resultText: "沈曜難得講了一長串分析，連走去搭車都沒停下：『算你還有點悟性。』"
        },
        {
          label: "分他一半爆米花並笑說別太嚴格",
          internalEffects: { affection: { shenYao: 6 }, stress: -7 },
          resultText: "沈曜拿了幾顆焦糖口味，嘴角微勾：『看在今天氣氛不錯，先放過你。』"
        }
      ],
      closing: "影廳外的走廊安靜下來，沈曜確認你搭上車後才轉身離開。"
    }
  },
  guTingYu: {
    shopping_street: {
      title: "項鍊",
      lines: [{ speaker: "顧廷宇", text: "這條怎麼樣？" }, { speaker: "系統", text: "顧廷宇拿起一條項鍊，遞到 {heroName} 面前。燈光下，墜子輕輕晃了一下。" }, { speaker: "夏雨澄", text: "哇，好漂亮！你什麼時候看到的？" }, { speaker: "顧廷宇", text: "剛進門的時候。" }, { speaker: "夏雨澄", text: "那你怎麼現在才說？" }, { speaker: "顧廷宇", text: "想先看看，妳自己會不會發現。" }],
      choices: [
        { label: "請他幫我戴戴看", internalEffects: { affection: { guTingYu: 7 }, charm: 3, stress: -5 },
          after: [{ speaker: "系統", text: "顧廷宇繞到她身後，動作很慢，深怕扯到她的頭髮。" }, { speaker: "夏雨澄", text: "好了嗎？" }, { speaker: "顧廷宇", text: "好了。……很適合妳。" }] },
        { label: "看了價錢，趕快放回去", internalEffects: { affection: { guTingYu: 6 }, stress: -6 },
          after: [{ speaker: "夏雨澄", text: "太貴了啦！我看看就好。" }, { speaker: "顧廷宇", text: "好，那先記下來。" }, { speaker: "夏雨澄", text: "我不用記啦，我又不買。" }, { speaker: "顧廷宇", text: "不是妳記，是我記。" }] }
      ],
      closing: "離開商店街時，人潮很多，顧廷宇一直走在她的外側。"
    },
    park: {
      title: "週末的理由",
      lines: [{ speaker: "顧廷宇", text: "最近有人問我，為什麼週末都不加班了。" }, { speaker: "夏雨澄", text: "那你怎麼回答？" }, { speaker: "顧廷宇", text: "我說，有更重要的事。" }, { speaker: "夏雨澄", text: "什麼事啊？" }, { speaker: "顧廷宇", text: "散步。" }, { speaker: "夏雨澄", text: "就只是散步？" }, { speaker: "顧廷宇", text: "要看是跟誰一起。" }],
      choices: [
        { label: "那我以後週末都來找你", internalEffects: { affection: { guTingYu: 9 }, stress: -7 },
          after: [{ speaker: "顧廷宇", text: "好，我把時間留著。" }, { speaker: "夏雨澄", text: "你不怕工作做不完嗎？" }, { speaker: "顧廷宇", text: "平日做完就好。" }] },
        { label: "問他：那以前週末都在做什麼？", internalEffects: { affection: { guTingYu: 7 }, stress: -8 },
          after: [{ speaker: "顧廷宇", text: "上班。" }, { speaker: "夏雨澄", text: "每個週末都上班？" }, { speaker: "顧廷宇", text: "嗯。以前沒有人找我散步。" }] }
      ],
      closing: "天色暗了下來，兩個人走得很慢，誰也沒有先說要回去。"
    },
    spa: {
      title: "不談工作",
      lines: [{ speaker: "顧廷宇", text: "今天不談工作。" }, { speaker: "夏雨澄", text: "真的？一個字都不談？" }, { speaker: "顧廷宇", text: "真的。妳可以考我。" }, { speaker: "夏雨澄", text: "那……下禮拜的會議是幾點？" }, { speaker: "顧廷宇", text: "忘了。" }, { speaker: "夏雨澄", text: "騙人！你才不會忘記！" }, { speaker: "顧廷宇", text: "被妳發現了。可是今天，我不想記得。" }],
      choices: [
        { label: "陪他把茶喝完", internalEffects: { affection: { guTingYu: 8 }, stress: -12 },
          after: [{ speaker: "系統", text: "茶喝完了，兩個人都沒有站起來。" }, { speaker: "夏雨澄", text: "還要坐嗎？" }, { speaker: "顧廷宇", text: "再坐一下。" }] },
        { label: "問他放假想去哪裡", internalEffects: { affection: { guTingYu: 6 }, stress: -10 },
          after: [{ speaker: "顧廷宇", text: "還沒有想過。" }, { speaker: "夏雨澄", text: "那你現在想！" }, { speaker: "顧廷宇", text: "妳想去哪裡？" }, { speaker: "夏雨澄", text: "我是在問你耶。" }, { speaker: "顧廷宇", text: "我知道。我想去妳想去的地方。" }] }
      ],
      closing: "走出 SPA 館時，顧廷宇的腳步，比來的時候慢了很多。"
    },
    cinema: {
      title: "不敢看的那一段",
      lines: [{ speaker: "夏雨澄", text: "這一段好緊張，我不敢看！" }, { speaker: "系統", text: "顧廷宇靠過來，在她耳邊小聲地說。" }, { speaker: "顧廷宇", text: "沒事，他等一下會回來。" }, { speaker: "夏雨澄", text: "你怎麼可以先說！" }, { speaker: "顧廷宇", text: "妳不是不敢看嗎？" }, { speaker: "夏雨澄", text: "可是你靠這麼近，我更緊張了。" }],
      choices: [
        { label: "小聲說：你可以先不用坐回去", internalEffects: { affection: { guTingYu: 7 }, acting: 3, stress: -6 },
          after: [{ speaker: "系統", text: "顧廷宇停了一下。" }, { speaker: "顧廷宇", text: "好。" }, { speaker: "系統", text: "電影演完以前，他都沒有坐回去。" }] },
        { label: "遞爆米花給他", internalEffects: { affection: { guTingYu: 7 }, stress: -7 },
          after: [{ speaker: "系統", text: "顧廷宇接了過去，眼睛卻還看著她。" }, { speaker: "顧廷宇", text: "現在還緊張嗎？" }, { speaker: "夏雨澄", text: "……不是因為電影。" }] }
      ],
      closing: "電影散場後，兩人在街角又站了一會兒，才說再見。"
    }
  },
  linMoLi: {
    shopping_street: {
      title: "閨蜜的減糖約定",
      lines: [
        { speaker: "林茉莉", text: "雨澄，我們今年一定要把黑眼圈一起消掉！" },
        { speaker: "夏雨澄", text: "好，先從不熬夜滑評論開始。" }
      ],
      choices: [
        {
          label: "挑同款髮飾當第二年紀念",
          internalEffects: { affection: { linMoLi: 8 }, charm: 3, stress: -6 },
          resultText: "林茉莉開心到差點跳起來：『太犯規了，下次活動我要偷偷戴！』"
        },
        {
          label: "買兩杯特調飲料互相打氣",
          internalEffects: { affection: { linMoLi: 6 }, stress: -7 },
          resultText: "林茉莉吸了一口飲料：『有你陪我，連減糖都變甜了。』"
        }
      ],
      closing: "商店街的燈火亮著，兩人的笑聲一路延續到公車站。"
    },
    park: {
      title: "草地上的真心話",
      lines: [
        { speaker: "林茉莉", text: "不管榜單怎麼變，你永遠是我最想分享好消息的人。" },
        { speaker: "夏雨澄", text: "我也是，有你在我就不會孤單。" }
      ],
      choices: [
        {
          label: "聽她聊對未來戲路的期待",
          internalEffects: { affection: { linMoLi: 7 }, stress: -8 },
          resultText: "林茉莉眼睛亮晶晶的：『等我演到想演的角色，第一個請你吃飯！』"
        },
        {
          label: "拍一張合照存進私密相簿",
          internalEffects: { affection: { linMoLi: 6 }, stress: -7 },
          resultText: "林茉莉湊過來檢查照片：『這張超自然，一定要存好！』"
        }
      ],
      closing: "微風吹過樹梢，林茉莉揮手道別時還回頭看了好幾眼。"
    },
    spa: {
      title: "卸妝後的糖霜假期",
      lines: [
        { speaker: "林茉莉", text: "敷完面膜感覺整個人又活過來了！" },
        { speaker: "夏雨澄", text: "下次收工累了就找我，別自己硬扛。" }
      ],
      choices: [
        {
          label: "陪她做完完整保養流程",
          internalEffects: { affection: { linMoLi: 8 }, stress: -12 },
          resultText: "林茉莉抱著你撒嬌：『雨澄最靠譜了，這比放年假還治癒。』"
        },
        {
          label: "聊以後想一起開的甜點店",
          internalEffects: { affection: { linMoLi: 6 }, stress: -10 },
          resultText: "林茉莉笑著拍手：『招牌就叫卡士達小舖，成交！』"
        }
      ],
      closing: "走出 SPA 館時，兩人都像換了一個人一樣神采奕奕。"
    },
    cinema: {
      title: "催淚片後的擊掌",
      lines: [
        { speaker: "林茉莉", text: "明明知道會哭還是要看，這就是友情吧？" },
        { speaker: "夏雨澄", text: "對，哭完再一起去吃宵夜。" }
      ],
      choices: [
        {
          label: "跟她討論女主角的成長線",
          internalEffects: { affection: { linMoLi: 7 }, acting: 2, stress: -6 },
          resultText: "林茉莉用力點頭：『她撐過來的那段，我超有共鳴。』"
        },
        {
          label: "買冰棒替她降溫眼睛",
          internalEffects: { affection: { linMoLi: 6 }, stress: -7 },
          resultText: "林茉莉碰了碰你的冰棒：『乾杯！下個月再約！』"
        }
      ],
      closing: "夜色溫柔，兩人互道晚安後才各自搭車返家。"
    }
  },
  aBao: {
    shopping_street: {
      title: "線報與滷味攤",
      lines: [
        { speaker: "阿寶", text: "這條街的風聲我幫你盯緊了，沒人敢亂寫你。" },
        { speaker: "夏雨澄", text: "謝啦阿寶，今天這攤算我的。" }
      ],
      choices: [
        {
          label: "請他吃拼盤並聊聊最近的圈內八卦",
          internalEffects: { affection: { aBao: 8 }, fame: 3, stress: -6 },
          resultText: "阿寶壓低聲音補了一句：『放心，有風吹草動我第一個通知你。』"
        },
        {
          label: "提醒他別只顧著拍別人忘了吃飯",
          internalEffects: { affection: { aBao: 6 }, stress: -7 },
          resultText: "阿寶摸了摸後腦勺：『難得有人管我吃飯，有點爽。』"
        }
      ],
      closing: "離開商店街前，阿寶替你拍了一張沒修圖卻超自然的側影。"
    },
    park: {
      title: "長椅上的翻案筆記",
      lines: [
        { speaker: "阿寶", text: "你現在的眼神跟第一年不一樣了，有底氣多了。" },
        { speaker: "夏雨澄", text: "因為我知道自己想保護什麼。" }
      ],
      choices: [
        {
          label: "跟他分享下一個想挑戰的角色",
          internalEffects: { affection: { aBao: 7 }, acting: 2, stress: -7 },
          resultText: "阿寶比了個讚：『我看好你，到時候首映別忘了留票。』"
        },
        {
          label: "勸他偶爾也放下相機休息",
          internalEffects: { affection: { aBao: 6 }, stress: -8 },
          resultText: "阿寶笑了笑：『等看你站上頒獎台那天再放假吧。』"
        }
      ],
      closing: "公園的風吹散了白天的疲憊，兩人道別時默契十足。"
    },
    spa: {
      title: "狗仔的難得放風",
      lines: [
        { speaker: "阿寶", text: "這地方太安靜，我都懷疑自己是不是誤入片場休息室。" },
        { speaker: "夏雨澄", text: "今天就當作休刊日吧。" }
      ],
      choices: [
        {
          label: "讓他好好睡一覺再離開",
          internalEffects: { affection: { aBao: 7 }, stress: -11 },
          resultText: "阿寶伸了個大懶腰：『謝啦，這覺睡得比蹲點還香。』"
        },
        {
          label: "買運動飲料替他補水",
          internalEffects: { affection: { aBao: 6 }, stress: -9 },
          resultText: "阿寶接過飲料：『夠義氣，下回換我請你喝好料。』"
        }
      ],
      closing: "阿寶說自己又能再撐好幾週，揮手往捷運站走去。"
    },
    cinema: {
      title: "影廳外的鏡頭拆解",
      lines: [
        { speaker: "阿寶", text: "這部片的剪輯節奏很敢，你以後接戲可以參考。" },
        { speaker: "夏雨澄", text: "那你幫我當免費顧問？" }
      ],
      choices: [
        {
          label: "跟他整理運鏡與情緒轉折",
          internalEffects: { affection: { aBao: 8 }, acting: 3, fame: 2, stress: -6 },
          resultText: "阿寶邊走邊筆記：『這趟約會比上課還值回票價。』"
        },
        {
          label: "開玩笑約定下次首映再一起",
          internalEffects: { affection: { aBao: 6 }, stress: -6 },
          resultText: "阿寶咧嘴一笑：『成交，記得算我友情價。』"
        }
      ],
      closing: "影廳散場的燈光下，兩人笑著約定下次再一起看首映。"
    }
  }
};

function resolveYear2DateChoice(charId, venueId, choiceIndex = 0) {
  const script = YEAR2_DATE_SCRIPTS_COMPLETE[charId]?.[venueId];
  const fallbackClosing = "這趟約會平安結束了。";
  if (!script) {
    return { resultText: "", closing: fallbackClosing, effects: {} };
  }
  const choice = script.choices?.[choiceIndex] || script.choices?.[0];
  return {
    resultText: choice?.resultText || "",
    closing: script.closing || fallbackClosing,
    effects: choice?.internalEffects || {}
  };
}

/* =====================================================================
 * 【整合接線】第 2 年（第 53～104 週）
 *   - 事業事件：每週結算後最多 1 則，依 weekRange 觸發
 *   - 觸發前檢查初見：提到未認識角色的選項不顯示；給未認識角色的好感不套用
 *   - 第 2 年約會改用 YEAR2_DATE_SCRIPTS（四大地點白名單），CG 節流沿用原規則
 *   - 約會只增加好感，不寫入任何戀愛／摯友鎖定旗標；UI 不顯示數值
 * ===================================================================== */
const YEAR2_RANGE = [53, 104];
const inYear2 = (w) => w >= YEAR2_RANGE[0] && w <= YEAR2_RANGE[1];
const Y2_BG = { career: "stage" };
const Y2_EVENT_BG = { y2_career_fitting_crisis: "ad" };
const CHAR_NAME_TO_ID = { 沈曜: "shenYao", 顧廷宇: "guTingYu", 林茉莉: "linMoLi", 阿寶: "aBao" };
const isMet = (ch) => canInteractWithCharacter(state, ch).allowed;

// 選項是否提到未認識的角色；好感只留給已認識的角色
function y2Choice(c) {
  const named = Object.entries(CHAR_NAME_TO_ID).filter(([n]) => String(c.label).includes(n)).map(([, id]) => id);
  if (named.some((id) => !isMet(id))) return null;
  const fx = splitFx(c.internalEffects || {});
  const aff = Object.fromEntries(Object.entries(fx.affection).filter(([id]) => isMet(id)));
  return { text: heroText(c.label), effects: fx.effects, affection: aff, resultText: heroText(c.resultText || "") };
}
function pickYear2Event(week) {
  state.seenEvents = state.seenEvents || [];
  const ok = (ev) => {
    if (state.seenEvents.includes(ev.id)) return false;
    if (week < ev.weekRange[0] || week > ev.weekRange[1]) return false;
    const speakers = ev.dialogue.map((l) => CHAR_NAME_TO_ID[l.speaker]).filter(Boolean);
    if (speakers.some((id) => !isMet(id))) return false;   // 觸發前檢查初見
    return ev.choices.some((c) => y2Choice(c));
  };
  return YEAR2_STORY_AND_OTHER_EVENTS.find(ok) || null;
}
function playYear2Event(done) {
  const week = state.week - 1;   // 結算完成的那一週
  if (state.ended || !inYear2(week)) { done(); return; }
  const ev = pickYear2Event(week);
  if (!ev) { done(); return; }
  const bg = Y2_EVENT_BG[ev.id] || Y2_BG[ev.category] || "home";
  playStoryEvent({
    id: ev.id, character: null, cg: null, bg, unlockClue: ev.unlockClue || null,
    lines: [...ev.dialogue.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText(l.text) }))],
    choices: ev.choices.map(y2Choice).filter(Boolean)
  }, bg, () => {
    if (locState.open) locLeave(); renderTopBar(); renderPlanner(); saveGame(false); done();
  });
}
const _afterWeekY2 = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  return _afterWeekY2(cgs, encs, dates, () => playYear2Event(done));
};

// 第 2 年約會：同地點改用 YEAR2_DATE_SCRIPTS（CG 依原地點腳本與節流規則）
const _buildAlignedY1 = buildAlignedDateSession;
buildAlignedDateSession = function (s, charId, venueId) {
  const session = _buildAlignedY1(s, charId, venueId);
  if (!session || !inYear2(s.week ?? 1)) return session;
  // 完整版（含 resultText 與 closing）優先，沒有時退回 YEAR2_DATE_SCRIPTS
  const y2 = (YEAR2_DATE_SCRIPTS_COMPLETE[charId] || {})[session.venueId] || (YEAR2_DATE_SCRIPTS[charId] || {})[session.venueId];
  if (!y2) return session;
  return { ...session, title: y2.title, lines: y2.lines,
    closing: resolveYear2DateChoice(charId, session.venueId).closing,
    choices: y2.choices.map((c, i) => ({ label: c.label, internalEffects: c.internalEffects, reply: resolveYear2DateChoice(charId, session.venueId, i).resultText || c.resultText || "", after: c.after || null })) };
};

window.Year2Pack = { YEAR2_STORY_AND_OTHER_EVENTS, YEAR2_DATE_SCRIPTS, YEAR2_DATE_SCRIPTS_COMPLETE, resolveYear2DateChoice, pickYear2Event: (w) => pickYear2Event(w ?? state.week) };
// ===== 《星光卡士達》顧廷宇第 1 年（第 1～52 週）過渡事件腳本 =====
// 目標：修正「第一年就出現老熟人／曖昧對話」的跳 tone 問題
// 規則：需先完成初見（metCharacters.guTingYu）；UI 不顯示數值與加減幅度

const GU_TING_YU_Y1_TRANSITION_EVENTS = [
  {
    id: "gt_y1_w04_intro_compliance",
    character: "guTingYu",
    yearRange: [1, 1],
    weekRange: [1, 16],
    stage: "acquaintance",
    location: "meeting_room",
    isIntro: true,
    prereqEvents: [],
    title: "初見：老闆與新人",
    dialogue: [
      { speaker: "系統", text: "會議結束後，其他人陸續離開會議室。\n妳被留了下來，坐在桌角旁的位子上，雙手不自覺地放得很端正。\n坐在主位的男人翻著手中的資料夾，確認最後一頁後，才抬起頭看向妳。" },
      { speaker: "顧廷宇", text: "我是顧廷宇，也是這間公司的負責人。" },
      { speaker: "顧廷宇", text: "妳的合約我看過了。有幾個地方，我想親自跟妳確認。" },
      { speaker: "夏雨澄", text: "好的，顧總。" }
    ],
    choices: [
      {
        label: "我想先確認一下，關於肖像授權和工作檔期的部分，之後如果有調整，會再另外協議嗎？",
        internalEffects: { affection: { guTingYu: 4 }, charm: 1 },
        resultText: "顧廷宇：「會。這些都會以雙方確認過的內容為準。」\n「剛進這個圈子，有不清楚的地方就直接問，不需要不好意思。」"
      },
      {
        label: "我想知道，公司對新人的培訓和工作安排，大概會怎麼規劃？",
        internalEffects: { affection: { guTingYu: 3 }, acting: 1 },
        resultText: "顧廷宇：「前期會先安排適合妳的工作，不會一開始就把所有機會都塞給妳。」\n「先把基礎打好，比急著增加曝光更重要。」"
      }
    ]
  },
  {
    id: "gt_y1_w18_contract_handoff",
    character: "guTingYu",
    yearRange: [1, 1],
    weekRange: [14, 28],
    stage: "acquaintance",
    location: "office",
    requireMet: true,
    prereqEvents: ["gt_y1_w04_intro_compliance"],
    title: "補件與提醒",
    dialogue: [
      { speaker: "系統", text: "顧廷宇把整理好的文件放到妳桌上，幾個需要補充的地方都貼了彩色標籤。\n他站在妳身旁，彎下身，指著其中一行。" },
      { speaker: "顧廷宇", text: "這幾份是需要補簽的附件，我把需要注意的地方標出來了。" },
      { speaker: "顧廷宇", text: "妳先看過，有不懂的地方再問我，不用急著簽。" },
      { speaker: "夏雨澄", text: "謝謝顧總，麻煩你了。" }
    ],
    choices: [
      {
        label: "最近幾個通告裡，有沒有哪個是公司比較希望我優先準備的？",
        internalEffects: { affection: { guTingYu: 5 }, charm: 2 },
        resultText: "顧廷宇：「目前是這兩個。」\n「不過不用為了趕進度，把其他事情都擠掉。妳現在最重要的是把自己的狀態維持好。」"
      },
      {
        label: "我回去會再仔細看過，有問題再向你請教。",
        internalEffects: { affection: { guTingYu: 4 }, stress: -2 },
        resultText: "顧廷宇：「好。慢慢看，不急。」\n他看了一眼妳握著筆、還在逐行確認的樣子。\n「工作上的事，弄清楚再答應，這點很好。」"
      }
    ]
  },
  {
    id: "gt_y1_w33_risk_briefing",
    character: "guTingYu",
    yearRange: [1, 1],
    weekRange: [29, 44],
    stage: "friend",
    location: "meeting_room",
    requireMet: true,
    prereqEvents: ["gt_y1_w18_contract_handoff"],
    title: "風聲剛起時的對帳",
    dialogue: [
      { speaker: "顧廷宇", text: "外頭有幾則關於新人行程的耳語，目前還構不成爆料，但公關口徑要一致。" },
      { speaker: "夏雨澄", text: "我需要配合做什麼說明嗎？" }
    ],
    choices: [
      {
        label: "把實際經過完整交代，交由他評估風險",
        internalEffects: { affection: { guTingYu: 6 }, acting: 2, stress: -3 },
        resultText: "顧廷宇記下重點：『事實清楚就好，剩下的交給專業處理。』"
      },
      {
        label: "先穩住通告節奏，問他最壞情況會怎樣",
        internalEffects: { affection: { guTingYu: 5 }, fame: 1 },
        resultText: "他替你推演了備案，語氣沉穩得像定心丸。"
      }
    ]
  },
  {
    id: "gt_y1_w49_year_end_review",
    character: "guTingYu",
    yearRange: [1, 1],
    weekRange: [43, 52],
    stage: "friend",
    location: "office",
    requireMet: true,
    prereqEvents: ["gt_y1_w33_risk_briefing"],
    title: "第一年的結算",
    dialogue: [
      { speaker: "系統", text: "年末，辦公室裡的工作逐漸告一段落。\n顧廷宇看著桌上的年度報告，翻到最後一頁後，將資料闔上。" },
      { speaker: "顧廷宇", text: "今年的工作總算告一段落了。" },
      { speaker: "顧廷宇", text: "老實說，妳比我一開始預期的還要適應得快。" },
      { speaker: "夏雨澄", text: "這一年真的受到公司很多照顧，也謝謝你一直幫我處理那些事情。" }
    ],
    choices: [
      {
        label: "明年我想試試看不同類型的作品，不想一直停留在同一種角色。",
        internalEffects: { affection: { guTingYu: 6 }, stress: -5 },
        resultText: "顧廷宇：「有想法是好事。」\n「妳可以先整理幾個方向，年後我們再一起討論。」\n他停了一下，又補了一句。\n「不過，休假期間就先別想工作了。」"
      },
      {
        label: "那我就不打擾你了，明年開工再討論接下來的安排。",
        internalEffects: { affection: { guTingYu: 5 }, charm: 2 },
        resultText: "顧廷宇：「好，回去好好休息。」\n「新年快樂，{heroName}。」"
      }
    ]
  }
];

function canTriggerGuTingYuY1Event(state, ev) {
  const week = state?.week ?? 1;
  const year = Math.ceil(week / 52);
  if (year !== 1) return false;
  if (week < ev.weekRange[0] || week > ev.weekRange[1]) return false;

  const history = state?.eventHistory || {};
  if (history[ev.id]) return false;

  const met = Boolean(state?.metCharacters?.guTingYu);
  if (ev.requireMet && !met) return false;

  const prereqs = ev.prereqEvents || [];
  return prereqs.every((pid) => Boolean(history[pid]));
}

/* =====================================================================
 * 【整合接線】顧廷宇第 1 年過渡事件 × 關係門檻守衛
 *   - 每週結算後最多播 1 段過渡事件；依 canTriggerGuTingYuY1Event 檢查週次、初見、前置事件
 *   - 錯過週次視窗的事件會在之後補播（照前置順序），避免卡住整條顧廷宇線
 *   - 完成 gt_y1_w49_year_end_review（好朋友里程碑）之前：
 *     不出現顧廷宇的心動／告白、私下出遊事件（KTV／遊樂園）、主動邀約
 *   - home／home_dropoff 地點：未鎖定戀愛前不觸發
 *   - UI 不顯示好感數字
 * ===================================================================== */
const GU_FRIEND_MILESTONE = "gt_y1_w49_year_end_review";
const GU_Y1_BG = { meeting_room: "office", office: "office", street: "street", shopping_street: "street", night_market: "street", studio: "stage", archive: "office" };
// 人設：卡士達娛樂負責人＋法律顧問。初見已改為會議室裡的「老闆與法務席核對」，
// 因此 gt_y1_w04_intro_compliance 視同初見本身：認識後直接記為已完成，不再重播
const GU_Y1_TEXT = {
  // w18／w49 已改用 gu_y1_user.js 的新版對話，不再覆蓋
  gt_y1_w33_risk_briefing: {
    dialogue: [
      { speaker: "顧廷宇", text: "外面開始有人拿新人的行程做文章。目前只是耳語，但公關口徑要提前對齊。" },
      { speaker: "夏雨澄", text: "需要我配合什麼說明，還是先照原行程走？" }
    ],
    choices: [
      { label: "把你知道的細節完整交代，交由公司評估", resultText: "顧廷宇記下筆記：『事實清楚就好，應對方式我來定。』" },
      { label: "先穩住手邊工作，問他最需要留意哪一環", resultText: "他替你列出避險清單，語氣沉穩。" }
    ]
  }
};
for (const [id, t] of Object.entries(GU_Y1_TEXT)) {
  const ev = GU_TING_YU_Y1_TRANSITION_EVENTS.find((e) => e.id === id);
  if (!ev) continue;
  ev.dialogue = t.dialogue;
  ev.choices = ev.choices.map((c, i) => ({ ...c, ...(t.choices[i] || {}) }));   // 數值沿用原設定
}
const GU_INTRO_ID = "gt_y1_w04_intro_compliance";
{ const ev = GU_TING_YU_Y1_TRANSITION_EVENTS.find((e) => e.id === GU_INTRO_ID); if (ev) ev.requireMet = true; }   // 不單獨播出，認識後直接記為完成
function guSyncIntro() {
  state.seenEvents = state.seenEvents || [];
  if (canTalkTo("guTingYu") && !state.seenEvents.includes(GU_INTRO_ID)) state.seenEvents.push(GU_INTRO_ID);
}

const guSeen = (id) => (state.seenEvents || []).includes(id);
function guFriendMilestoneDone(s = state) { return (s.seenEvents || []).includes(GU_FRIEND_MILESTONE); }
function guIsDevoted(s = state) { return Boolean(s.romanceFlags && s.romanceFlags.guTingYu_locked); }

// 出沒地點守衛：未鎖定戀愛前，不在家／送到家門口觸發
function canTriggerGuTingYuEvent(s, eventDef) {
  const loc = eventDef && (eventDef.location || eventDef.bg || eventDef.venue);
  if ((loc === "home" || loc === "home_dropoff") && !guIsDevoted(s)) return false;
  return true;
}
// 告白／心動守衛（內部好感與約會次數由感情模組另外檢查）
function canTriggerGuTingYuConfession(s, ev) {
  if (!guFriendMilestoneDone(s)) return false;
  return canTriggerGuTingYuEvent(s, ev || {});
}

function guY1Shim(ev) {
  const history = Object.fromEntries((state.seenEvents || []).map((id) => [id, true]));
  // 錯過視窗：以視窗內最後一週檢查，讓事件可以補播
  const week = Math.max(1, Math.min(state.week - 1, ev.weekRange[1]));
  return { week, eventHistory: history, metCharacters: { guTingYu: canTalkTo("guTingYu") } };
}
const GU_Y1_CG = { gt_y1_w04_intro_compliance: "assets/cg_gt_y1_meeting_room.jpg", gt_y1_w18_contract_handoff: "assets/cg_gt_y1_contract_office.jpg", gt_y1_w33_risk_briefing: "assets/cg_gt_y1_risk_briefing.jpg", gt_y1_w49_year_end_review: "assets/cg_gt_y1_year_end.jpg" };
function pickGuY1Event() {
  guSyncIntro();
  const done = state.week - 1;
  return GU_TING_YU_Y1_TRANSITION_EVENTS.find((ev) => ev.id !== GU_INTRO_ID && done >= ev.weekRange[0] && canTriggerGuTingYuY1Event(guY1Shim(ev), ev) && canTriggerGuTingYuEvent(state, ev)) || null;
}
function playGuY1Event(done) {
  if (state.ended) { done(); return; }
  const ev = pickGuY1Event();
  if (!ev) { done(); return; }
  const bg = GU_Y1_BG[ev.location] || "office";
  playStoryEvent({
    id: ev.id, character: ev.character || "guTingYu", cg: GU_Y1_CG[ev.id] || null, bg, unlockClue: null,
    lines: [...ev.dialogue.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText(l.text) }))],
    choices: ev.choices.map((c) => { const fx = splitFx(c.internalEffects || {}); return { text: heroText(c.label), effects: fx.effects, affection: fx.affection, resultText: heroText(c.resultText || "") }; })
  }, bg, () => { if (locState.open) locLeave(); renderTopBar(); saveGame(false); done(); });
}
const _afterWeekGu = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  return _afterWeekGu(cgs, encs, dates, () => (window.hurtDue && hurtDue() ? done() : playGuY1Event(done)));   // 拍戲受傷那一週，其他小故事順延
};

// 好朋友里程碑前：第 2 年由顧廷宇開口的事件延後（補播完里程碑後再出現）
const _pickYear2Gu = pickYear2Event;
pickYear2Event = function (week) {
  const ev = _pickYear2Gu(week);
  if (ev && !guFriendMilestoneDone() && ev.dialogue.some((l) => l.speaker === "顧廷宇")) return null;
  return ev;
};
// 里程碑前：KTV／遊樂園的顧廷宇私下事件不進候選池
const _pickVenueGu = pickVenueEvent;
pickVenueEvent = function (venue, rng) {
  const ev = _pickVenueGu(venue, rng);
  return ev && ev.target === "guTingYu" && !guFriendMilestoneDone() ? null : ev;
};
const _pickCharGu = window.pickCharEvent;
window.pickCharEvent = function (ch, ctx = {}) {
  if (ch === "guTingYu" && !guFriendMilestoneDone() && ctx.venue && EXTRA_VENUE_FALLBACK[ctx.venue]) {
    // 里程碑前在 KTV／遊樂園約他：只走一般約會，不播私交事件
    if (!ctx.dateFallback) return null;
    const n = CHARACTERS_META.guTingYu.name;
    return normEvent({ id: `date_${ctx.venue}_guTingYu_${state.week}`, character: "guTingYu", bg: ctx.venue, mood: "idle",
      lines: [{ speaker: "系統", text: `{heroName} 和 ${n} 依約來到「${ctx.venue === "ktv" ? "KTV 包廂" : "遊樂園"}」。他客氣地陪著，話不多，但始終保持著恰當的距離。` }],
      internalEffects: { stress: -6, affection: { guTingYu: 2 } } });
  }
  return _pickCharGu(ch, ctx);
};
// 里程碑前：顧廷宇不主動邀約
const _rollInviteGu = rollProactiveInvite;
rollProactiveInvite = function (s, rng) {
  const inv = _rollInviteGu(s, rng);
  return inv && inv.charId === "guTingYu" && !guFriendMilestoneDone() ? null : inv;
};

Object.assign(window, { GU_TING_YU_Y1_TRANSITION_EVENTS, canTriggerGuTingYuY1Event, canTriggerGuTingYuEvent, canTriggerGuTingYuConfession, guFriendMilestoneDone });
/* =====================================================================
 * 【整合接線】顧廷宇補充事件（取自 GU_TING_YU_COMPLETE_EVENTS）
 *   - 心動／告白沿用感情模組原本的 gt_tension_office／gt_confession_park 與門檻（不重複新增）
 *   - gt_elevator_familiar_check：完成「補件與冷靜提醒」後的熟識電梯事件
 *   - gt_friend_office_tea：完成「風聲剛起時的對帳」後的好朋友茶敘
 *   - gt_reconcile_after_reject：告白時選了「再等等」且未交往，滿 6 週後挽回（只一次）；接受後再等 6 週可重新告白
 *   - gt_devoted_home_dropoff：與顧廷宇交往後，約會當週 25% 機率送回家（每 8 週最多一次）
 *   - 顧廷宇事件之間至少間隔 3 週；不顯示好感數字；不加系統旁白
 * ===================================================================== */
const GU_EXTRA_GAP = 3, GU_RECONCILE_WEEKS = 6, GU_DROPOFF_CHANCE = 0.25, GU_DROPOFF_GAP = 8;
const GU_EXTRA_EVENTS = [
  {
    id: "gt_elevator_familiar_check", prereq: "gt_y1_w18_contract_handoff", bg: "office", cg: "assets/cg_gt_y1_elevator.jpg",
    dialogue: [
      { speaker: "系統", text: "傍晚，妳和顧廷宇剛好搭上同一部電梯。\n電梯才往下移動幾層，燈光突然閃了兩下，整部電梯停了下來。\n妳愣了一下，試著講了個冷笑話緩和氣氛。" },
      { speaker: "系統", text: "他剛拿出手機，聽完後動作停了一下，轉頭看著笑得比他還開心的妳，也忍不住笑了一聲。" },
      { speaker: "顧廷宇", text: "妳這個笑話……還真是出乎意料。" },
      { speaker: "顧廷宇", text: "不過不用擔心，緊急通話應該還能使用。我先聯絡管理室。" },
      { speaker: "夏雨澄", text: "你連這種時候都這麼冷靜嗎？" },
      { speaker: "顧廷宇", text: "總不能兩個人一起慌吧。" }
    ],
    choices: [
      {
        label: "你剛才是不是還有事情沒處理完？",
        internalEffects: { affection: { guTingYu: 5 }, charm: 2 },
        resultText: "顧廷宇：「嗯，原本想回去再看一份文件。」\n「不過現在看來，今天應該可以提早結束工作了。」"
      },
      {
        label: "我懷疑你是不是連電梯停電，都已經安排好應變計畫了。",
        internalEffects: { affection: { guTingYu: 4 }, stress: -4 },
        resultText: "顧廷宇：「沒有這麼誇張。」\n他看了妳一眼，嘴角帶著笑意。\n「但如果妳再講幾個剛才那種笑話，我可能真的需要一點心理準備。」"
      }
    ]
  },
  {
    id: "gt_friend_office_tea", prereq: "gt_y1_w33_risk_briefing", bg: "office", cg: "assets/cg_gt_office_tea.jpg",
    dialogue: [
      { speaker: "系統", text: "妳拿著修正後的文件來找顧廷宇。\n他看完最後幾處修改，將文件放到一旁，起身替妳倒了杯茶，遞到妳手上。桌上還多了一小盤點心。" },
      { speaker: "顧廷宇", text: "這次的內容沒問題，可以了。" },
      { speaker: "顧廷宇", text: "最近幾個工作表現得不錯，之前那個大家都不太看好的通告，最後反而有不錯的反響。" },
      { speaker: "夏雨澄", text: "我自己也沒想到會這麼順利。" },
      { speaker: "顧廷宇", text: "所以，有時候不用太早替自己下結論。" },
      { speaker: "顧廷宇", text: "對了，最近是不是很忙？看妳這幾天好像都沒什麼休息。" }
    ],
    choices: [
      {
        label: "聽說公司最近在評估一部新戲，你看過劇本了嗎？",
        internalEffects: { affection: { guTingYu: 6 }, acting: 2 },
        resultText: "顧廷宇：「看過初版了。」\n「如果妳有興趣，我可以讓企劃部把資料整理給妳。不過角色適不適合，還是要妳自己看過才知道。」"
      },
      {
        label: "其實還好，只是最近事情比較多。你呢？感覺你每天都比我們晚下班。",
        internalEffects: { affection: { guTingYu: 5 }, stress: -5 },
        resultText: "顧廷宇：「習慣了。」\n他把點心往妳面前推近一點，停了一下。\n「不過妳倒是提醒我了，最近確實很久沒準時下班。」"
      }
    ]
  },
  {
    id: "gt_reconcile_after_reject", bg: "office", cg: "assets/cg_gt_office_tea.jpg",
    dialogue: [
      { speaker: "系統", text: "午後，兩人聊完工作，顧廷宇起身倒了一杯熱茶，遞到妳面前。\n他沒有像往常一樣立刻結束話題。" },
      { speaker: "顧廷宇", text: "上次的事，我一直記得。" },
      { speaker: "顧廷宇", text: "我沒有想催妳，也不希望妳因為那件事感到有壓力。" },
      { speaker: "系統", text: "他看著妳，語氣平和。" },
      { speaker: "顧廷宇", text: "只是如果現在的妳，已經有了不一樣的想法，我想再問一次。" },
      { speaker: "顧廷宇", text: "我們有沒有可能，重新試著往前走？" }
    ],
    choices: [
      {
        label: "接過熱茶，給彼此一次重新靠近的機會",
        internalEffects: { affection: { guTingYu: 8 }, stress: -4 }, reopen: true,
        resultText: "妳接過熱茶，指尖感覺到杯子的溫度。\n顧廷宇：「謝謝妳願意再給我一次機會。」\n他沒有多說什麼，只是替妳把茶杯扶穩。"
      },
      {
        label: "謝謝他的茶，先把心思放在工作上",
        internalEffects: { stress: -3 },
        resultText: "顧廷宇點點頭，沒有再追問。\n「好。那就照原本的步調來，不急。」\n他把茶杯輕輕放到妳手邊。"
      }
    ]
  }
];
const GU_DROPOFF_EVENT = {
  id: "gt_devoted_home_dropoff", bg: "home", cg: null,
  dialogue: [
      { speaker: "系統", text: "車子停在住處樓下。\n顧廷宇替妳拿出放在後座的東西，陪妳走到門口。\n看著妳拿出鑰匙，他才稍稍放下心。" },
      { speaker: "顧廷宇", text: "今天累壞了吧？" },
      { speaker: "顧廷宇", text: "進去早點休息，明天不用特別早起。" },
      { speaker: "夏雨澄", text: "你每次都要看著我進門才肯走，明明自己明天還有早會。" },
      { speaker: "顧廷宇", text: "這兩件事沒有衝突。" },
      { speaker: "系統", text: "他笑了笑。" },
      { speaker: "顧廷宇", text: "而且，我想確定妳安全到家。" }
    ],
  choices: [
      {
        label: "這樣可以了吧？晚安。",
        internalEffects: { affection: { guTingYu: 6 }, stress: -8 },
        resultText: "顧廷宇低頭親了親妳的額頭。\n「嗯，晚安。」\n「明天見。」"
      },
      {
        label: "今天謝謝你陪我。",
        internalEffects: { affection: { guTingYu: 5 }, stress: -7 },
        resultText: "顧廷宇伸手將妳攬進懷裡。\n「跟我不用這麼客氣。」\n他輕輕拍了拍妳的背。\n「好了，快進去吧。到了裡面再跟我說一聲。」"
      }
    ]
};
const GU_CONFESSION_ID = "gt_confession_park";
function guLastWeek() { return (state.guExtra && state.guExtra.lastWeek) || -99; }
function guMark(id) {
  state.guExtra = state.guExtra || {};
  state.guExtra.lastWeek = state.week;
  state.seenEvents = state.seenEvents || [];
  if (!state.seenEvents.includes(id)) state.seenEvents.push(id);
}
function guReconcileReady() {
  const fl = state.romanceFlags || {};
  if (fl.guTingYu_locked || fl.shenYao_locked) return false;
  if (!(state.triggeredRomanceEvents || []).includes(GU_CONFESSION_ID)) return false;
  const w = state.romanceEventWeek && state.romanceEventWeek[GU_CONFESSION_ID];
  return typeof w === "number" && state.week - w >= GU_RECONCILE_WEEKS;
}
function pickGuExtraEvent() {
  if (!canTalkTo("guTingYu") || state.week - guLastWeek() < GU_EXTRA_GAP) return null;
  // 本週已排了他的心動／告白約會：補充事件順延，避免同週疊兩段
  if ((state.scheduledDates || []).some((p) => !p.completed && p.characterId === "guTingYu" && p.romanceEventId && p.targetWeek === state.week)) return null;
  const seen = state.seenEvents || [];
  return GU_EXTRA_EVENTS.find((ev) => {
    if (ev.id === "gt_reconcile_after_reject") return !(state.guExtra && state.guExtra.reconciled) && guReconcileReady();   // 只挽回一次
    return !seen.includes(ev.id) && seen.includes(ev.prereq);
  }) || null;
}
function guDropoffEvent() {
  if (!guIsDevoted()) return null;
  const last = (state.guExtra && state.guExtra.dropoffWeek) || -99;
  if (state.week - last < GU_DROPOFF_GAP) return null;
  if (state.week - guLastWeek() < GU_EXTRA_GAP) return null;
  const dated = state.guExtra && state.guExtra.lastDateWeek === state.week - 1;   // 剛結算的那一週有和他約會
  if (!dated || Math.random() > GU_DROPOFF_CHANCE) return null;
  return GU_DROPOFF_EVENT;
}
function playGuExtra(ev, done) {
  playStoryEvent({
    id: ev.id, character: "guTingYu", cg: ev.cg, bg: ev.bg, unlockClue: null,
    lines: ev.dialogue.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText(l.text) })),
    choices: ev.choices.map((c) => { const fx = splitFx(c.internalEffects || {}); return { text: heroText(c.label), effects: fx.effects, affection: fx.affection, resultText: heroText(c.resultText || ""),
      onPick: c.reopen ? () => {   // 重新開啟告白：允許感情模組再次邀約
        state.triggeredRomanceEvents = (state.triggeredRomanceEvents || []).filter((id) => id !== GU_CONFESSION_ID);
        state.guExtra = state.guExtra || {}; state.guExtra.reopenWeek = state.week;   // 重新開啟後再等 6 週才會再告白
        return heroText(c.resultText || "");
      } : undefined }; })
  }, ev.bg, () => {
    if (ev.id === GU_DROPOFF_EVENT.id) { state.guExtra = state.guExtra || {}; state.guExtra.dropoffWeek = state.week; state.guExtra.lastWeek = state.week; }
    else if (ev.id === "gt_reconcile_after_reject") { state.guExtra = state.guExtra || {}; state.guExtra.reconciled = true; state.guExtra.lastWeek = state.week; }
    else guMark(ev.id);
    if (locState.open) locLeave(); renderTopBar(); saveGame(false); done();
  });
}
// 記錄和顧廷宇約會的週數（已赴約的約會在結算時會被移除）
const _playDatesGu = window.playDates;
window.playDates = function (list, done) {
  if ((list || []).some((p) => p.characterId === "guTingYu")) { state.guExtra = state.guExtra || {}; state.guExtra.lastDateWeek = state.week; }
  return _playDatesGu(list, done);
};
// 第 1 年過渡事件播出時也記錄週數，讓補充事件與它錯開
const _playGuY1Mark = playGuY1Event;
playGuY1Event = function (done) {
  const ev = state.ended ? null : pickGuY1Event();
  if (ev) { state.guExtra = state.guExtra || {}; state.guExtra.lastWeek = state.week; return _playGuY1Mark(done); }
  if (state.ended) { done(); return; }
  const extra = guDropoffEvent() || pickGuExtraEvent();
  if (!extra) { done(); return; }
  playGuExtra(extra, done);
};
Object.assign(window, { CHARACTER_INTRO_EVENTS, GU_EXTRA_EVENTS, GU_DROPOFF_EVENT });
/* =====================================================================
 * 顧廷宇交往後的獨立事件（使用者文本）：只看既有的交往狀態，不加好感、不設門檻
 *   gap＝與上一段戀愛事件至少隔幾週；紀念日依交往週數（一週年，時間不夠則半年或百日）
 * ===================================================================== */
const GU_G = "顧廷宇", GU_H = "夏雨澄", GU_N = "系統";
const GU_LOVE_EVENTS = [
  { id: "gty_love_01_cooking", title: "一起準備晚餐", bg: "home", gap: 2, cgAt: { src: "assets/cg_gt_love_cooking.jpg", from: "妳站在水槽旁" }, l: [
    [GU_H, "你平常真的會自己煮飯？"], [GU_G, "偶爾。今天想試著做幾道簡單的菜。"], [GU_H, "需要我幫忙嗎？"], [GU_G, "如果妳願意，可以幫我洗菜。"], [GU_N, "妳站在水槽旁洗著生菜，他繫著圍裙，在妳身邊把番茄切成一片一片。"], [GU_G, "妳臉上有泡沫。"], [GU_H, "咦，哪邊？"], [GU_G, "先留著。很可愛。"],
    [GU_H, "感覺這樣還滿有生活感的。"], [GU_G, "我也這麼覺得。"], [GU_H, "平常好像很少有機會這樣慢慢做一件事。"], [GU_G, "所以今天不必急。"], [GU_N, "他放下手裡的刀，替妳擦掉了臉上的泡沫。"], [GU_G, "慢慢來就好。"]] },
  { id: "gty_love_02_sick_care", title: "身體不舒服", bg: "home", gap: 7, l: [
    [GU_G, "今天沒有去工作？"], [GU_H, "有點不舒服，所以請假了。"], [GU_G, "有去看醫生嗎？"], [GU_H, "還沒有，想先休息看看。"], [GU_G, "我替妳準備了一點清淡的食物，放在桌上了。"], [GU_H, "你怎麼知道我今天不舒服？"],
    [GU_G, "早上傳訊息時，妳的語氣和平常不太一樣。"], [GU_H, "這樣也聽得出來？"], [GU_G, "相處久了，自然會注意。"], [GU_N, "他把溫水放在妳手邊。"], [GU_G, "今天先照顧好自己，其他事情明天再說。"]] },
  { id: "gty_love_03_work_balance", title: "工作與陪伴", bg: "office", gap: 7, l: [
    [GU_H, "你最近是不是特別忙？"], [GU_G, "有幾件事情需要處理。"], [GU_H, "那我們是不是很久沒有好好見面了？"], [GU_G, "確實有一段時間了。"], [GU_H, "我不是要抱怨，只是有點想你。"], [GU_N, "顧廷宇看著妳，語氣放柔。"], [GU_G, "我明白。"],
    [GU_H, "你不會覺得我很任性吧？"], [GU_G, "不會。想念一個人並不是任性。"], [GU_N, "他停頓片刻。"], [GU_G, "我也應該替我們留出時間，而不是總讓妳配合我的行程。"]] },
  { id: "gty_love_04_missed_date", title: "一次不愉快的約定", bg: "street", gap: 7, l: [
    [GU_N, "餐廳門口的燈亮了又暗，顧廷宇才匆匆趕到。"], [GU_H, "我等了你很久。"], [GU_G, "抱歉，臨時有事情需要處理，沒有及時通知妳。"], [GU_H, "我知道你工作忙，但至少可以先告訴我。"], [GU_G, "妳說得對。"], [GU_H, "我不希望每次都只能等你有空。"],
    [GU_N, "顧廷宇沉默了一會兒。"], [GU_G, "這次是我沒有安排妥當。"], [GU_N, "他看著妳。"], [GU_G, "我不希望妳覺得自己只能排在工作之後。"]] },
  { id: "gty_love_05_make_up_date", title: "補上的約會", bg: "v_riverside", gap: 1, l: [
    [GU_N, "幾天後，河岸邊的餐廳。"], [GU_G, "今天的時間，我特別留了下來。"], [GU_H, "你不用特地補償我。"], [GU_G, "不是補償。"], [GU_N, "他替妳拉開椅子。"], [GU_G, "只是想好好和妳吃一頓飯。"], [GU_H, "那今天不談工作？"], [GU_G, "可以。"],
    [GU_H, "也不接電話？"], [GU_G, "重要的事情除外。"], [GU_H, "你還是很理性。"], [GU_N, "顧廷宇笑了笑。"], [GU_G, "這一點恐怕很難改變。"]] },
  { id: "gty_love_06_anniversary", title: "紀念日的約定", bg: "v_riverside", day: true, cgAt: { src: "assets/cg_gt_love_anniv.jpg", from: "他拿出一個繫著" }, l: [
    [GU_N, "河岸邊的餐廳，窗外是城市的夜景。燭光亮著，顧廷宇難得穿了一身黑襯衫。"], [GU_G, "我想送妳一份禮物。"], [GU_H, "今天是什麼特別的日子嗎？"], [GU_G, "我們在一起的日子。"], [GU_H, "你竟然記得這麼清楚。"], [GU_G, "我記得。"], [GU_N, "他拿出一個繫著深藍色緞帶的長盒子，遞到妳手上。"], [GU_H, "謝謝你。"], [GU_G, "我不太擅長安排驚喜。"], [GU_H, "但我很喜歡。"], [GU_G, "那就好。"],
    [GU_N, "他看著妳。"], [GU_G, "我希望未來每一年，都能和妳一起記得這一天。"]] }
];
function guLoveStart() {
  const g = state.guExtra = state.guExtra || {}, r = (state.relationships || {}).guTingYu || {};
  if (g.loveStart == null) g.loveStart = r.partnerSinceWeek || state.week;
  return g.loveStart;
}
function pickGuLove() {
  if (!guIsDevoted() || !canTalkTo("guTingYu")) return null;
  const s = guLoveStart(), seen = state.seenEvents || [], end = state.maxWeeks || 156, last = state.guExtra.loveWeek == null ? s : state.guExtra.loveWeek;
  if ((state.scheduledDates || []).some((p) => !p.completed && p.characterId === "guTingYu" && p.romanceEventId && p.targetWeek === state.week)) return null;
  const day = GU_LOVE_EVENTS.find((e) => e.day && !seen.includes(e.id)), at = [52, 26, 14].find((d) => s + d <= end - 4);
  if (day && at && state.week >= s + at) return day;
  const ev = GU_LOVE_EVENTS.find((e) => !e.day && !seen.includes(e.id));
  if (!ev || state.week - last < ev.gap || (ev.gap > 1 && state.week - guLastWeek() < GU_EXTRA_GAP)) return null;
  return ev;
}
function playGuLove(ev, done) {
  playStoryEvent({ id: ev.id, title: ev.title, character: "guTingYu", cg: null, bg: ev.bg, unlockClue: null, endFx: { stress: -6 }, choices: [],
    lines: cgFromLine(ev.cgAt, ev.l.map(([s, t]) => ({ speaker: s === GU_H ? "{heroName}" : s, text: heroText(t) })), ev.bg) }, ev.bg, () => {
    guMark(ev.id); if (!ev.day) state.guExtra.loveWeek = state.week;
    if (locState.open) locLeave(); renderTopBar(); saveGame(false); done();
  });
}
const _playGuLoveBase = playGuY1Event;
playGuY1Event = function (done) {
  const ev = state.ended ? null : pickGuLove();
  if (ev) { playGuLove(ev, done); return; }
  return _playGuLoveBase(done);
};
Object.assign(window, { GU_LOVE_EVENTS, pickGuLove, playGuLove });
/* ---------- 曖昧時的心動事件：「深夜的辦公室」之後、告白之前，依序播放 ----------
 *   只在正和他曖昧時出現；告白後還沒看過的，週末會問要不要補看（不影響好感） */
ASSETS.backgrounds.x_corridor_dusk = { label: "公司走廊", src: "assets/scene_corridor_dusk.jpg" };
const GU_FLIRT_EVENTS = [
  { id: "gt_flirt_painting", title: "他留下來的那幅畫", bg: "x_corridor_dusk", cgAt: { src: "assets/cg_gt_x_painting.jpg", from: "因為妳經過的時候，會停下來。" },
    l: [[GU_N, "傍晚，妳抱著資料經過公司走廊，在一幅畫前面停了下來。"], [GU_N, "畫裡是一片灰藍色的海，天空壓得很低。"], [GU_G, "又在看它？"], [GU_N, "顧廷宇剛開完會，手裡拿著文件夾，走到妳旁邊。"], [GU_H, "顧總！我每次經過，都會忍不住看一下。"], [GU_G, "我知道。"], [GU_H, "這幅畫是你選的吧？"], [GU_G, "嗯。掛了三年，大家都說看不懂。"], [GU_H, "會嗎？我覺得很好懂啊。"], [GU_G, "妳說過，它像下雨前的海。"], [GU_H, "我說過嗎？我自己都忘了。"], [GU_G, "妳說完，還在這裡站了很久。"], [GU_N, "妳湊近看，畫框旁邊的牆上，留著一小截沒撕乾淨的膠帶。"], [GU_H, "這裡怎麼有膠帶？"], [GU_G, "上個月走廊要重新布置，原本打算把它換掉。"], [GU_H, "那怎麼還在？"], [GU_G, "我請他們留下來了。"], [GU_H, "因為你很喜歡這幅畫？"], [GU_N, "顧廷宇看著畫，過了一會兒，才轉過頭看妳。"], [GU_G, "因為妳經過的時候，會停下來。"]],
    p: [
      { text: "你的記性真的很好", l: [[GU_H, "連我隨口說的話，你都記得。"], [GU_G, "也不是每件事都記得。"], [GU_H, "那怎麼記得這一句？"], [GU_G, "妳說的話，我比較容易記住。"], [GU_N, "他說完，低頭翻開文件夾，翻了兩頁，又闔上。"], [GU_H, "顧總，那兩頁是空白的喔。"], [GU_G, "……謝謝。"]] },
      { text: "那我以後要多停一下", l: [[GU_H, "不然他們又要把它換掉了。"], [GU_G, "不用勉強。妳有空再看就好。"], [GU_H, "那你呢？你也常常來看嗎？"], [GU_G, "最近比較常。"], [GU_H, "最近也喜歡上看海了？"], [GU_G, "算是。這裡的風景，比以前好。", "happy"]] }] },
  { id: "gt_flirt_tea", title: "今天換我提醒你", bg: "x_tvlounge", cgAt: { src: "assets/cg_gt_x_tea.jpg", from: "……原來被人惦記著，是這種感覺。" },
    l: [[GU_N, "錄影結束後，妳回到休息室拿包包。"], [GU_N, "顧廷宇坐在沙發上看文件，桌上的那杯茶，一口都沒動。"], [GU_H, "顧總？你怎麼在這裡？"], [GU_G, "和製作單位開會，借這裡把合約看完。"], [GU_G, "錄影還順利嗎？"], [GU_H, "很順利！你呢？看多久了？"], [GU_G, "沒有很久。"], [GU_H, "可是你的茶都涼了。"], [GU_N, "顧廷宇看了一眼杯子，像是現在才想起它。"], [GU_G, "……看來是有一點久。"], [GU_N, "妳把涼掉的茶端走，重新倒了一杯熱的，放到他手邊。"], [GU_H, "先喝茶，文件等一下再看。"], [GU_G, "還剩三頁。"], [GU_H, "你上次也這樣跟我說。後來呢？"], [GU_G, "後來，多看了一份。"], [GU_H, "所以現在就要休息！"], [GU_N, "顧廷宇闔上文件，拿起茶杯。妳在他旁邊坐下，看著他喝。"], [GU_G, "平常都是我提醒別人。"], [GU_H, "那今天換我提醒你。"], [GU_G, "……原來被人惦記著，是這種感覺。"]],
    p: [
      { text: "是什麼感覺？", l: [[GU_G, "有點不習慣。"], [GU_H, "不喜歡嗎？"], [GU_G, "不是。是怕自己太快習慣。"], [GU_N, "他說得很平靜，低頭又喝了一口茶。"], [GU_H, "習慣也沒關係啊。"], [GU_G, "好。那我就不客氣了。", "happy"]] },
      { text: "那你要休息滿十分鐘喔", l: [[GU_G, "好。從現在開始算？"], [GU_H, "嗯，我幫你看時間。"], [GU_N, "妳看著牆上的時鐘，他看著妳。"], [GU_H, "……你怎麼一直看我？"], [GU_G, "妳請我休息。沒有說，不能看哪裡。"], [GU_H, "還有八分鐘！請你看茶！"]] }] },
  { id: "gt_flirt_coffee", title: "那家店的咖啡", bg: "x_roof", cgAt: { src: "assets/cg_gt_x_coffee.jpg", from: "是真的。只是，我也是真的有一點在意。" },
    l: [[GU_N, "練習結束後，妳到公司頂樓吹風，顧廷宇已經站在欄杆旁邊。"], [GU_H, "顧總！你也上來透氣？"], [GU_G, "嗯。剛開完會，想安靜一下。"], [GU_N, "妳走到他旁邊，手機剛好響了一聲。"], [GU_G, "不用在意我，妳先回。"], [GU_H, "沒關係，不急。是之前一起錄影的前輩，約我喝咖啡。"], [GU_G, "這樣啊。"], [GU_H, "他說車站旁邊有一家店，很有名。"], [GU_G, "那家的咖啡，普通。"], [GU_H, "你去過喔？"], [GU_N, "顧廷宇停了一下，看向遠處的大樓。"], [GU_G, "……沒有。"], [GU_H, "沒去過，怎麼知道普通？"], [GU_G, "妳說得對。是我說得太早了。"], [GU_H, "顧總，你今天有點奇怪喔。"], [GU_G, "妳想去就去，不用顧慮我。多認識一些人，也是好事。"], [GU_H, "你是真的這樣想嗎？"], [GU_N, "顧廷宇轉過頭，看著妳，沒有移開視線。"], [GU_G, "是真的。只是，我也是真的有一點在意。"]],
    p: [
      { text: "你是在吃醋嗎？", l: [[GU_G, "……應該是。"], [GU_H, "你就這樣承認了？"], [GU_G, "剛才已經說錯一次，不想再說第二次。"], [GU_N, "他整理了一下袖口。那裡本來就很整齊。"], [GU_H, "袖口沒有亂喔。"], [GU_G, "我知道。"]] },
      { text: "去不去，我自己會決定喔", l: [[GU_G, "當然。這是妳的自由。"], [GU_G, "我是老闆，這種話更應該說清楚。"], [GU_H, "那你剛才還說在意？"], [GU_G, "那一句，不是用老闆的身分說的。"], [GU_N, "風把妳的頭髮吹亂了。妳轉頭看夕陽，沒有讓他看見妳在笑。"], [GU_H, "……我聽到了。"]] }] }
];
const guFlirtLeft = () => GU_FLIRT_EVENTS.filter((e) => !(state.seenEvents || []).includes(e.id));
function pickGuFlirt() {
  if (!canTalkTo("guTingYu") || leadStage("guTingYu") !== "g" || state.week - Math.max(guLastWeek(), (state.romanceEventWeek || {}).gt_tension_office || 0) < GU_EXTRA_GAP) return null;
  if ((state.scheduledDates || []).some((p) => !p.completed && p.characterId === "guTingYu" && p.romanceEventId && p.targetWeek === state.week)) return null;
  return guFlirtLeft()[0] || null;
}
const guFlirtLines = (l) => l.map(([s, t, face]) => ({ speaker: s === GU_H ? "{heroName}" : s, text: heroText(t), ...(face ? { face } : {}) }));
function playGuFlirt(ev, done, memory) {
  playStoryEvent({ id: ev.id, title: memory ? "💓 心動回憶" : "💓 心動時刻", character: "guTingYu", cg: null, bg: ev.bg, unlockClue: null, lines: cgFromLine(ev.cgAt, guFlirtLines(ev.l), ev.bg),
    choices: ev.p.map((c) => ({ text: c.text, effects: memory ? {} : { stress: -5 }, affection: memory ? {} : { guTingYu: 5 }, resultText: "", after: guFlirtLines(c.l) })) }, ev.bg, () => {
    if (!memory) guMark(ev.id);
    if (locState.open) locLeave(); renderTopBar(); saveGame(false); done();
  });
}
function guMemoryDue() {
  const g = state.guExtra || {}, r = (state.relationships || {}).guTingYu || {};
  return guIsDevoted() && guFlirtLeft().length > 0 && !g.memNo && state.week - (r.partnerSinceWeek || 0) >= 3 && state.week - (g.memAsk == null ? -99 : g.memAsk) >= 4;
}
function guMemoryAsk(done) {
  const g = state.guExtra = state.guExtra || {}; g.memAsk = state.week;
  const ask = (lines, opts, f) => { let v; showDialogue(lines.map((text) => ({ speaker: "系統", text: heroText(text) })), opts.map(([text, x]) => ({ text, effects: {}, affection: {}, after: [{ speaker: "系統", text: x === 1 ? "那段日子，好像就在昨天。" : x ? "好，之後不會再問了。" : "那就下次再慢慢想。" }], onPick: () => { v = x; return ""; } })), () => f(v), { hideFx: true }); };
  const next = () => playGuFlirt(guFlirtLeft()[0], () => { const n = guFlirtLeft().length; if (!n) { done(); return; }
    ask([`還有 ${n} 段和顧廷宇的回憶。`], [["再想一段", 1], ["今天先到這裡", 0]], (v) => { if (v) next(); else done(); }); }, true);
  ask(["睡前，{heroName} 忽然想起和顧廷宇交往前的那段日子。", `有 ${guFlirtLeft().length} 段和顧廷宇的心動回憶還沒有看過。要現在看嗎？（不影響好感與進度）`], [["想起那些日子", 1], ["下次再說", 0], ["不用再問我了", -1]], (v) => { if (v === 1) { next(); return; } if (v === -1) g.memNo = 1; saveGame(false); done(); });
}
const _playGuFlirtBase = playGuY1Event;
playGuY1Event = function (done) {
  const ev = state.ended || pickGuLove() ? null : pickGuFlirt();
  if (ev) { playGuFlirt(ev, done); return; }
  if (!state.ended && !pickGuLove() && guMemoryDue()) { guMemoryAsk(done); return; }
  return _playGuFlirtBase(done);
};
Object.assign(window, { GU_FLIRT_EVENTS, pickGuFlirt, playGuFlirt, guMemoryDue, guFlirtLines });


// ===== 《星光卡士達》林茉莉 & 阿寶 第 1 年（第 1～52 週）完整事件腳本 =====
// 路線：皆為摯友線（不寫入戀愛鎖定、不進告白池）
// 規則：需先完成初見（metCharacters）；UI 不顯示好感數字與加減幅度

const LIN_MOLI_Y1_EVENTS = [
  {
    id: "lml_y1_w08_street_probe",
    character: "linMoLi",
    routeType: "bestie",
    yearRange: [1, 1],
    weekRange: [1, 16],
    stage: "acquaintance",
    location: "street",
    isIntro: true,
    prereqEvents: [],
    unlockClue: "clue_03_moli_secret",
    title: "甜美國民妹妹的親切試探",
    dialogue: [
      { speaker: "系統", text: "陽光灑在街角，林茉莉笑盈盈地遞來一杯飲料，眼神卻在夏雨澄的項鍊與髮夾上停頓了一下。" },
      { speaker: "林茉莉", text: "哈囉～我是林茉莉！第一次來公司嗎？這附近的甜點店我超熟的，改天帶你去！" }
    ],
    choices: [
      {
        label: "笑著接過飲料：我也是剛來不久，很高興認識你！",
        internalEffects: { affection: { linMoLi: 6 }, charm: 2 },
        resultText: "林茉莉眨了眨眼：『太好了，以後有空一起喝飲料吧！』"
      },
      {
        label: "順勢聊起髮夾由來，保留一點分寸",
        internalEffects: { affection: { linMoLi: 5 }, acting: 1 },
        resultText: "她沒有再追問，只是把笑容維持得很甜美。"
      }
    ]
  },
  {
    id: "lml_y1_w20_sneak_out",
    character: "linMoLi",
    routeType: "bestie",
    yearRange: [1, 1],
    weekRange: [15, 28],
    stage: "friend",
    location: "shopping_street",
    requireMet: true,
    prereqEvents: ["lml_y1_w08_street_probe"],
    title: "街區散步與偷偷放風",
    dialogue: [
      { speaker: "林茉莉", text: "噓——把帽子壓低一點！今天趁經紀人去買咖啡溜出來的，終於不用算鏡頭秒數了。" },
      { speaker: "夏雨澄", text: "你這樣偷跑真的沒問題嗎？" }
    ],
    choices: [
      {
        label: "陪她逛一圈小店，提醒她時間到就撤退",
        internalEffects: { affection: { linMoLi: 6 }, stress: -6 },
        resultText: "林茉莉像小貓一樣滿足：『有你陪我放風，安心多了。』"
      },
      {
        label: "幫她拍一張沒修圖的街拍留念",
        internalEffects: { affection: { linMoLi: 5 }, charm: 2 },
        resultText: "她看著照片笑個不停，說這是今年最像自己的畫面。"
      }
    ]
  },
  {
    id: "lml_y1_w34_set_cheer",
    character: "linMoLi",
    routeType: "bestie",
    yearRange: [1, 1],
    weekRange: [29, 42],
    stage: "friend",
    location: "studio",
    requireMet: true,
    prereqEvents: ["lml_y1_w20_sneak_out"],
    title: "片場走廊的元氣打氣",
    dialogue: [
      { speaker: "系統", text: "錄音與拍攝空檔，林茉莉拎著保溫瓶出現在走廊盡頭。" },
      { speaker: "林茉莉", text: "剛才聽見你的副歌了喔！別緊張，這場一定會過！" }
    ],
    choices: [
      {
        label: "跟她擊掌並分享剛才的卡關點",
        internalEffects: { affection: { linMoLi: 6 }, singing: 2, stress: -4 },
        resultText: "林茉莉立刻幫你想了個俏皮的換氣口訣。"
      },
      {
        label: "請她喝一口熱飲，感謝她特地過來",
        internalEffects: { affection: { linMoLi: 5 }, fame: 1 },
        resultText: "兩人短暫充電後，各自回到崗位。"
      }
    ]
  },
  {
    id: "lml_y1_w48_neon_guard",
    character: "linMoLi",
    routeType: "bestie",
    yearRange: [1, 1],
    weekRange: [43, 52],
    stage: "friend",
    location: "street",
    requireMet: true,
    prereqEvents: ["lml_y1_w34_set_cheer"],
    title: "霓虹燈下的真心與防線",
    dialogue: [
      { speaker: "林茉莉", text: "（望著遠處自己的大型廣告看板）越靠近夢想，有時候越怕大家只喜歡看板上的我。" },
      { speaker: "夏雨澄", text: "不管看板怎麼變，我記得的是會喊累、會請我喝飲料的林茉莉。" }
    ],
    choices: [
      {
        label: "握住她的手：明年也一起守住自己的底線吧。",
        internalEffects: { affection: { linMoLi: 8 }, stress: -7 },
        resultText: "林茉莉眼眶微熱，點頭答應與你並肩走進第二年。"
      },
      {
        label: "開玩笑說等拿獎後請她吃最貴的蛋糕",
        internalEffects: { affection: { linMoLi: 6 }, charm: 2, stress: -5 },
        resultText: "氣氛重新亮起來，閨蜜默契更深一層。"
      }
    ]
  }
];

const A_BAO_Y1_EVENTS = [
  {
    id: "ab_y1_w11_window_camera",
    character: "aBao",
    routeType: "bestie",
    yearRange: [1, 1],
    weekRange: [1, 16],
    stage: "acquaintance",
    location: "archive",
    isIntro: true,
    prereqEvents: [],
    title: "窗外的相機與快門聲",
    dialogue: [
      { speaker: "系統", text: "舊資料室窗外晃過一道快門聲，阿寶掛著相機探出頭來。" },
      { speaker: "阿寶", text: "嘿，新人，剛剛那段練習我偷拍到了，放心，沒有要登。我是阿寶，專跑演藝圈的，有空聊聊嗎？" }
    ],
    choices: [
      {
        label: "開門問他到底在拍什麼",
        internalEffects: { affection: { aBao: 6 }, fame: 1 },
        resultText: "阿寶收起一半玩笑：『圈子的水很深，但你既然開門了，我就記你一筆。』"
      },
      {
        label: "先警告他別亂拍，再聽他講重點",
        internalEffects: { affection: { aBao: 5 }, acting: 1 },
        resultText: "阿寶舉雙手投降，反而更欣賞你的膽識。"
      }
    ]
  },
  {
    id: "ab_y1_w24_night_market_chase",
    character: "aBao",
    routeType: "bestie",
    yearRange: [1, 1],
    weekRange: [16, 30],
    stage: "friend",
    location: "night_market",
    requireMet: true,
    prereqEvents: ["ab_y1_w11_window_camera"],
    title: "夜市蹲點與狗仔的爆笑日常",
    dialogue: [
      { speaker: "阿寶", text: "說好只吃不拍吃相喔！你剛剛是不是偷偷舉起手機了？" },
      { speaker: "夏雨澄", text: "誰叫你咬著滷味還一臉防備，太好笑了！" }
    ],
    choices: [
      {
        label: "跟他互虧並分食秘密基地的小吃",
        internalEffects: { affection: { aBao: 6 }, stress: -7 },
        resultText: "兩人在攤位旁笑成一團，防備心徹底卸下。"
      },
      {
        label: "趁機打聽最近媒體對新人的風向",
        internalEffects: { affection: { aBao: 5 }, fame: 2 },
        resultText: "阿寶挑出兩條真假難辨的傳聞替你打底。"
      }
    ]
  },
  {
    id: "ab_y1_w37_set_tipoff",
    character: "aBao",
    routeType: "bestie",
    yearRange: [1, 1],
    weekRange: [30, 43],
    stage: "friend",
    location: "studio",
    requireMet: true,
    prereqEvents: ["ab_y1_w24_night_market_chase"],
    title: "拍攝空檔的花絮與提醒",
    dialogue: [
      { speaker: "阿寶", text: "（壓低聲音靠在器材旁）今天外圍有陌生鏡頭在晃，收工走側門比較省事。" },
      { speaker: "夏雨澄", text: "謝謝你專程來通風報信。" }
    ],
    choices: [
      {
        label: "照他的路線走並請他看剛拍的側影",
        internalEffects: { affection: { aBao: 6 }, acting: 2, stress: -3 },
        resultText: "阿寶比了個讚，替你擋掉不必要的麻煩。"
      },
      {
        label: "問他這組鏡頭是不是衝著新人來的",
        internalEffects: { affection: { aBao: 5 }, fame: 1 },
        resultText: "他眼神閃了一下，說等有確切消息再告訴你。"
      }
    ]
  },
  {
    id: "ab_y1_w50_year_end_pact",
    character: "aBao",
    routeType: "bestie",
    yearRange: [1, 1],
    weekRange: [44, 52],
    stage: "friend",
    location: "street",
    requireMet: true,
    prereqEvents: ["ab_y1_w37_set_tipoff"],
    title: "年終收鏡與翻案前奏",
    dialogue: [
      { speaker: "阿寶", text: "第一年你沒被輿論啃掉，算我沒看走眼。等第二年線索湊齊，我們再算總帳。" },
      { speaker: "夏雨澄", text: "好，到時候別只顧著拍照，記得陪我一起查到底。" }
    ],
    choices: [
      {
        label: "跟他擊掌立下第二年調查約定",
        internalEffects: { affection: { aBao: 8 }, fame: 2, stress: -5 },
        resultText: "阿寶把相機背好，正式成為你最靠譜的情報搭檔。"
      },
      {
        label: "送他一包護眼眼藥水當作年終謝禮",
        internalEffects: { affection: { aBao: 6 }, stress: -6 },
        resultText: "他嘴上嫌囉嗦，卻立刻塞進口袋裡。"
      }
    ]
  }
];

/* =====================================================================
 * 【整合接線】林茉莉／阿寶 第 1 年事件（摯友線）
 *   - 第一段與既有主線事件重疊（林茉莉街角試探＝y1_m3_w10_moli_encounter；
 *     阿寶窗外相機＝y1_m3_w11_climax_melody），以主線事件為準、不重播，播過後即視為完成，後續段落照順序接上
 *   - 不寫入戀愛鎖定、不進告白池；線索仍由主線事件解鎖（林茉莉的秘密留到第 2 年）
 *   - 與顧廷宇過渡事件共用「每週結算後最多 1 段」；錯過視窗會補播
 * ===================================================================== */
const BESTIE_Y1_EQUIV = { lml_y1_w08_street_probe: "y1_m3_w10_moli_encounter", ab_y1_w11_window_camera: "y1_m3_w11_climax_melody" };
const BESTIE_Y1_EVENTS = [...LIN_MOLI_Y1_EVENTS, ...A_BAO_Y1_EVENTS];
function syncBestieEquiv() {
  state.seenEvents = state.seenEvents || [];
  for (const [id, story] of Object.entries(BESTIE_Y1_EQUIV)) if ((state.triggeredEvents || []).concat(state.seenEvents).includes(story) && !state.seenEvents.includes(id)) state.seenEvents.push(id);
}
function canTriggerBestieY1Event(ev) {
  if (BESTIE_Y1_EQUIV[ev.id]) return false;   // 由主線事件代替
  const done = state.week - 1, seen = state.seenEvents || [];
  if (done < ev.weekRange[0] || seen.includes(ev.id)) return false;
  if (ev.requireMet && !canTalkTo(ev.character)) return false;
  return (ev.prereqEvents || []).every((id) => seen.includes(id));
}
const _pickGuOnly = pickGuY1Event;
pickGuY1Event = function () {
  syncBestieEquiv();
  const list = [_pickGuOnly(), ...BESTIE_Y1_EVENTS.filter(canTriggerBestieY1Event)].filter(Boolean);
  // 先播視窗開始得最早的（落後最多的補播優先）
  list.sort((a, b) => a.weekRange[0] - b.weekRange[0]);
  return list[0] || null;
};
Object.assign(window, { LIN_MOLI_Y1_EVENTS, A_BAO_Y1_EVENTS });
/* =====================================================================
 * 林茉莉／阿寶 第 2～3 年個人故事（摯友線）：各三段，接在第 1 年事件之後
 *   林茉莉：不想只當「妹妹」→ 演反派播出 → 自己談的合約；阿寶：不賣的照片 → 籌備攝影展 → 開幕
 *   同一位至少隔 10 週、不同人至少隔 2 週；不碰《未完成的星光》舊案
 * ===================================================================== */
const BL_M = "林茉莉", BL_B = "阿寶", BL_H = "{heroName}", BL_S = "系統", BL_D = "老先生";
const BL_RAIN = [[BL_S, "傍晚，雨停了。照片裡的人一個接一個來了，歌手、女演員、麵店老闆，把小小的展間擠得滿滿的。"], [BL_B, "欸，簽名簿不夠寫了！第一頁我留給妳，快來簽！"], [BL_H, "第一個觀眾，不是你爸爸嗎？"], [BL_B, "他是第二個啦。"], [BL_B, "妳從一開始就在了。", "serious"]];
const BESTIE_LATER_EVENTS = [
  { id: "lml_y2_villain_audition", ch: "linMoLi", week: 62, prereq: "lml_y1_w48_neon_guard", bg: "training", title: "不演妹妹的角色", l: [
    [BL_S, "排練室的燈只開了一半。林茉莉抱著劇本坐在地板上，難得沒有笑。"], [BL_M, "我接到一個試鏡。不是妹妹，也不是鄰家女孩。"], [BL_H, "那是什麼角色？"], [BL_M, "壞人。會笑著騙走別人全部積蓄的那種。"],
    [BL_M, "他們說，觀眾不會想看這樣的我。可是拿到劇本那天，我整個晚上都睡不著。", "worry"], [BL_H, "因為害怕嗎？"], [BL_M, "因為太想演了。"]],
    p: [["現在就來對戲。我當被妳騙的人。", { acting: 2, stress: -5, affection: { linMoLi: 3 } }, [[BL_S, "第一遍，她在最狠的那句台詞笑場了。第二遍，也是。"], [BL_S, "第三遍，她的笑容停在嘴角，眼睛裡卻一點溫度也沒有。"], [BL_H, "……我剛剛真的想把存摺拿給妳。"], [BL_M, "真的嗎？！", "shock"], [BL_M, "妳被嚇到的表情，是我今年收到最棒的禮物！"]]],
      ["妳自己呢？想讓大家看到什麼？", { stress: -6, affection: { linMoLi: 3 } }, [[BL_M, "想讓他們看到，我不是只有一種樣子。"], [BL_M, "會撒嬌的是我，會生氣的是我，想演壞人的也是我。", "frown"], [BL_M, "就算試鏡沒上，我也想先告訴一個人。"], [BL_M, "那個人就是妳。"]]]] },
  { id: "lml_y2_premiere_night", ch: "linMoLi", week: 90, prereq: "lml_y2_villain_audition", bg: "home", title: "播出那天晚上", l: [
    [BL_S, "林茉莉選上了。第一集播出的晚上，她抱著兩盒布丁出現在門口。"], [BL_M, "我不敢一個人看。妳幫我看，我躲在抱枕後面。", "worry"], [BL_S, "螢幕上的她笑得很甜，然後親手替主角關上了最後一扇門。"], [BL_H, "妳好可怕。"], [BL_M, "……是好的那種可怕嗎？", "worry"],
    [BL_S, "手機震個不停。有人說認不出她，有人說，把以前那個妹妹還來。"], [BL_M, "妳看，真的有人生氣了。", "worry"]],
    p: [["陪她一則一則往下看", { stress: -6, affection: { linMoLi: 3 } }, [[BL_S, "第三十七則寫著：「我女兒看完說，原來可愛的人，也可以很厲害。」"], [BL_S, "林茉莉把這句話唸了兩遍。第二遍沒有唸完。"], [BL_M, "我可以哭嗎？布丁會變鹹耶。", "worry"], [BL_H, "兩盒都變鹹也沒關係。"]]],
      ["把手機蓋起來，先看完第一集", { stress: -6, affection: { linMoLi: 3 } }, [[BL_S, "妳把兩支手機疊在一起，塞進抱枕底下。"], [BL_M, "可是我想知道大家怎麼說……", "worry"], [BL_H, "先問妳自己。喜歡今天的自己嗎？"], [BL_S, "她看著片尾名單上自己的名字，看了很久。"], [BL_M, "喜歡。超級喜歡。"]]]] },
  { id: "lml_y3_own_contract", ch: "linMoLi", week: 122, prereq: "lml_y2_premiere_night", bg: "street", title: "備註欄裡的那一天", l: [
    [BL_S, "紅豆餅店的老闆娘照例多給了一個。林茉莉沒有馬上掰開，而是從包包裡拿出一份新合約。"], [BL_M, "我自己談的喔！舊的那份寫著「維持甜美形象」，我請他們刪掉了。"], [BL_H, "他們答應了？"], [BL_M, "談了四次！第三次，我還躲在廁所偷哭。", "worry"], [BL_M, "可是第四次，我沒有笑，也沒有撒嬌，就好好地把話講完了。"],
    [BL_M, "然後他們問我，要不要加什麼新條件。"], [BL_H, "妳加了什麼？"], [BL_M, "每個月放一天假。備註欄寫：跟最好的朋友吃紅豆餅。"]],
    p: [["那我也要去改我的合約。", { stress: -8, affection: { linMoLi: 3 } }, [[BL_M, "真的嗎？妳老闆會不會昏倒！", "shock"], [BL_S, "那天的紅豆餅，一人一半。多出來的那個，也是一人一半。"], [BL_M, "如果有一天，沒有人記得我們的名字了，我們還是來這裡，好不好？"], [BL_H, "老闆娘會記得吧。"], [BL_M, "對耶！那就夠了！"]]],
      ["第四次談合約的妳，我好想看看。", { stress: -8, affection: { linMoLi: 3 } }, [[BL_S, "林茉莉坐直身子，收起笑容，安靜地看著妳。"], [BL_S, "沒有鏡頭，也沒有觀眾。可是那個眼神，不會再有人叫她妹妹。"], [BL_H, "……很帥。"], [BL_M, "嘿嘿。那我現在可以吃紅豆餅了嗎？我憋好久了！"], [BL_M, "下個月的今天，也要來喔。說好了！"]]]] },
  { id: "ab_y2_food_section", ch: "aBao", week: 68, prereq: "ab_y1_w50_year_end_pact", bg: "street", title: "被調去美食版的狗仔", l: [
    [BL_S, "攤販的蒸氣後面，阿寶正對著一碗牛肉麵拍個不停，神情比跑獨家還嚴肅。"], [BL_H, "你改行了？"], [BL_B, "調職啦。美食版，一個月。主編說我最近產量不足。"], [BL_H, "產量不足？"], [BL_B, "他要一張照片，我說沒拍到。他說，有人看見我按了快門。", "worry"],
    [BL_S, "他把鏡頭蓋拿在手上，轉了好幾圈。"], [BL_B, "是妳那天在後台蹲著哭的照片。", "serious"], [BL_H, "……你跟他說沒拍到？"], [BL_B, "本來就沒拍到新聞啊。只拍到一個累壞的朋友。", "serious"]],
    p: [["那張照片，現在在哪裡？", { stress: -5, affection: { aBao: 3 } }, [[BL_S, "阿寶從相機包最裡面，拿出一個信封放到妳手上。"], [BL_B, "只洗了一張，底片也在裡面。要丟掉、要留著，都隨妳。", "serious"], [BL_S, "照片裡的妳蹲在布景後面，旁邊的地上，放著一瓶還沒開的水。"], [BL_H, "這瓶水……是你放的？"], [BL_B, "……記者要保護消息來源。", "worry"]]],
      ["為了我被罰，值得嗎？", { stress: -5, affection: { aBao: 3 } }, [[BL_B, "拜託，美食版耶！餐費可以報帳！"], [BL_B, "而且妳知道嗎，麵店老闆看我拍照，笑得超開心。拍了這麼多年，第一次有人謝謝我拍他。"], [BL_S, "他低頭看著相機裡那張笑臉，看了好一會兒。"], [BL_B, "……原來被拍的人，也會笑啊。", "worry"]]]] },
  { id: "ab_y2_outside_the_lens", ch: "aBao", week: 96, prereq: "ab_y2_food_section", bg: "bl_show", title: "鏡頭外面", l: [
    [BL_S, "小小的展間裡，牆上還空著，照片鋪了滿地。阿寶坐在正中間，頭髮上黏著一張便利貼。"], [BL_B, "攝影展！場地我租好了，錢也付了，反悔來不及了！"], [BL_S, "照片裡沒有緋聞，也沒有獨家。有在車上睡著的歌手，有把高跟鞋提在手裡的女演員，還有一隻很胖的橘貓。"], [BL_H, "這些，你都沒有登過？"],
    [BL_B, "登了就變成新聞了。不登，才是他們自己。", "serious"], [BL_B, "每一張我都問過本人。二十六張，有二十五張說好。"], [BL_H, "剩下那一張呢？"], [BL_B, "貓不接電話。"], [BL_S, "他把最後一張照片翻過來。是妳在後台打呵欠，嘴巴張得大大的那一張。"], [BL_B, "這張，要問妳。"]],
    p: [["可以掛。但是要掛小張一點。", { stress: -6, affection: { aBao: 3 } }, [[BL_B, "收到！我印了最大張！"], [BL_H, "阿寶！"], [BL_B, "開玩笑的啦！……好吧，已經送印了。", "worry"], [BL_S, "後來妳才知道，那張照片掛在入口的第一面牆。標題只有兩個字：「朋友」。"]]],
      ["可以。不過，怎麼沒有你自己的照片？", { stress: -6, affection: { aBao: 3 } }, [[BL_S, "阿寶愣了一下，好像從來沒想過這個問題。"], [BL_B, "……對耶。我一直都在鏡頭後面。", "shock"], [BL_S, "妳拿過他的相機，往後退了兩步。他手忙腳亂地撥頭髮，便利貼掉到了鼻子上。"], [BL_S, "快門聲響起。那是整個展覽裡，唯一一張不是阿寶拍的照片。"]]]] },
  { id: "ab_y3_first_visitor", ch: "aBao", week: 128, prereq: "ab_y2_outside_the_lens", bg: "bl_show", title: "第二個觀眾", l: [
    [BL_S, "攝影展開幕那天，下著大雨。簽名簿翻在第一頁，一個名字也沒有。"], [BL_B, "沒關係啦！下雨天本來就沒有人要出門！我買了三個便當，我們兩個分！"], [BL_S, "他說得很大聲，卻一直看著門口。"], [BL_S, "下午三點，門被推開了。一位老先生收起傘，在每一張照片前面都停了很久。"],
    [BL_S, "最後一張拍得歪歪的，還有手指擋住了鏡頭。老先生看著看著，忽然笑了，笑到肩膀都在抖。"], [BL_B, "……爸？", "shock"], [BL_D, "這張，你還留著啊。"], [BL_B, "你那天笑了一整天，我怎麼可能丟掉。", "worry"]],
    p: [["悄悄退到旁邊，替他們拍一張", { stress: -8, affection: { aBao: 3 } }, [[BL_S, "觀景窗裡，兩個人笑起來的樣子一模一樣。妳按下快門，才發現自己的手指也擋到了一角。"], ...BL_RAIN]],
      ["替老先生倒一杯熱茶", { stress: -8, affection: { aBao: 3 } }, [[BL_D, "妳就是照片裡，那個打呵欠的小姐吧？"], [BL_H, "……對，就是我。"], [BL_D, "他每次打電話回家，都在講妳。說終於有個朋友，看到他的相機不會躲。"], [BL_B, "爸！！那是獨家！不可以講！", "shock"], ...BL_RAIN]]] }
];
ASSETS.backgrounds.oldhome = { label: "老家", src: "assets/bg_oldhome.jpg" };
ASSETS.backgrounds.bl_show = { label: "阿寶的攝影展", src: "assets/scene_gallery.jpg" };
const blLine = ([s, t, f]) => ({ speaker: s, text: t, ...(f ? { face: f } : {}) });
const blStore = () => (state.bestieLater = state.bestieLater || { last: -99, by: {} });
function pickBestieLater() {
  const S = blStore(), seen = state.seenEvents || [];
  if (state.ended || state.week > state.maxWeeks || state.week - S.last < 2 || (state.fameStory || {}).last === state.week) return null;
  return BESTIE_LATER_EVENTS.filter((e) => state.week > e.week && !seen.includes(e.id) && seen.includes(e.prereq) && canTalkTo(e.ch) && state.week - (S.by[e.ch] || -99) >= 10).sort((a, b) => a.week - b.week)[0] || null;
}
function playBestieLater(ev, done) {
  playStoryEvent({ id: ev.id, character: ev.ch, cg: null, bg: ev.bg, unlockClue: null, lines: ev.l.map(blLine),
    choices: ev.p.map(([text, e, after]) => { const fx = splitFx(e); return { text, effects: fx.effects, affection: fx.affection, resultText: "", after: after.map(blLine) }; })
  }, ev.bg, () => { const S = blStore(); S.last = S.by[ev.ch] = state.week; if (locState.open) locLeave(); renderTopBar(); saveGame(false); done(); });
}
const _playBeforeBL = playGuY1Event;
playGuY1Event = function (done) {   // 每週結算後最多一段：原本的事件優先
  const ev = state.ended || pickGuLove() || pickGuY1Event() ? null : pickBestieLater();
  if (ev) { playBestieLater(ev, done); return; }
  return _playBeforeBL(done);
};
Object.assign(window, { BESTIE_LATER_EVENTS, pickBestieLater, playBestieLater });
/* =====================================================================
 * 第 2～3 年主線：開始被看見（使用者文本，配合女主角本身就是藝人調整）
 *   主軸：大家開始認識舞台之外的她——被拍到 → 被採訪 → 被認出 → 站上舞台 → 品牌合作 → 媒體討論 → 業界社交 → 私生活受到關注
 *   依序觸發、每段至少隔幾週；不需要任何角色的好感，不加數值；看過的記在 seenEvents
 *   [說話者, 台詞, 換場景]：H 女主角、S 旁白、F 朋友（林茉莉或阿寶）；tail＝三個選項共用的結尾
 * ===================================================================== */
const FS_BG = { fm_backstage: ["活動後台", "bg_award_backstage"], fm_lounge: ["公司休息區", "bg_office"], fm_studio: ["形象拍攝現場", "bg_ad"], fm_corner: ["街角", "bg_street"], fm_banquet: ["飯店宴會廳", "scene_dinner"], fm_cafe: ["假日咖啡廳", "bg_street"], fm_award: ["幕後人員頒獎典禮", "scene_award_small"], fm_set: ["清晨的攝影棚", "bg_tv"] };
for (const [k, [label, src]] of Object.entries(FS_BG)) ASSETS.backgrounds[k] = { label, src: `assets/${src}.jpg` };
const FAME_STORY = [
  { id: "y2_fame_01_backstage_photo", week: 56, title: "意外成為焦點", bg: "fm_backstage", l: [
    ["S", "公司的大型公開活動，{heroName} 是其中一位演出嘉賓。開場前半小時，負責現場流程的人臨時趕不過來。"], ["S", "後台亂成一團。她放下麥克風，拿起流程表，一個一個確認順序、聯絡來賓，活動總算準時開始。"], ["S", "活動結束後，她還在後台幫忙整理資料。"],
    ["工作人員", "{heroName}，剛才真的多虧妳了，不然現場可能會亂成一團。"], ["H", "還好大家都有配合，最後才沒有耽誤活動。"], ["工作人員", "妳剛剛在台側協調的畫面，好像被攝影記者拍到了。"], ["H", "拍到了？"], ["工作人員", "嗯，剛才有記者問，妳是不是公司的企劃人員。"], ["H", "我今天明明是來演出的……"],
    ["S", "話還沒說完，一名記者便走了過來。"], ["記者", "不好意思，剛才現場臨時出現狀況，是妳協助處理的嗎？"], ["H", "只是配合大家一起處理而已，今天所有人都很辛苦。"], ["記者", "妳很謙虛。我們想在活動報導裡介紹幕後團隊，也想寫寫這件事，方便嗎？"], ["H", "可以，請一定要寫到大家。謝謝。"],
    ["S", "幾天後，公司同事傳來一篇活動報導。除了舞台上的照片，還有一張她在後台拿著流程表的側臉。", "office"], ["同事", "{heroName}，妳上新聞了！"], ["H", "只是活動照片而已吧？"], ["同事", "可是下面的留言，都在討論後台這一張耶。"]],
    p: [["沒想到連這種工作畫面都會被拍下來。", [["同事", "而且拍得很好！妳看，連皺眉頭都很專心。"], ["H", "……下次拿流程表，我要注意表情了。"]]],
      ["希望大家也能看見幕後團隊的努力。", [["同事", "有喔。燈光組的大哥，剛剛把這篇報導傳給他女兒了。"], ["H", "那這一篇，我要好好留著。"]]],
      ["有點不好意思，不過也算是特別的經驗。", [["同事", "先習慣一下吧。我有預感，以後還會有。"], ["H", "別嚇我啦。"]]]],
    tail: [["S", "這是第一次，大家討論的不是她的作品，而是舞台之外的她。"]] },
  { id: "y2_fame_015_lunchbox", week: 66, before: "y2_fame_02_first_interview", title: "便當蓋上的一行字", bg: "fm_backstage", l: [
    ["S", "節目錄影的空檔，後台堆滿了便當。{heroName} 抱著自己的那一盒，和燈光組、音響組的人坐在一起。"], ["燈光大哥", "妳不去休息室吃嗎？那邊有沙發耶。"], ["H", "這邊比較熱鬧。而且，你們的滷蛋看起來比較大顆。"], ["燈光大哥", "哪有，都一樣啦！"], ["S", "大家笑成一團。燈光大哥滑了滑手機，忽然嘆了一口氣。"],
    ["燈光大哥", "我女兒跟全班同學說，爸爸每個禮拜都會上電視。"], ["H", "這樣說也沒有錯呀。"], ["燈光大哥", "可是她從開頭看到最後，都找不到我。昨天還問我，是不是站得不夠前面。"], ["S", "大家又笑了，只是笑得比剛才小聲一點。"], ["音響師", "我媽也是。她到現在還以為，我是在賣喇叭的。"],
    ["H", "你們每天都幾點到啊？"], ["燈光大哥", "六點吧。燈沒有先亮，妳們怎麼彩排？"], ["S", "{heroName} 抬起頭，看著頭上那一排燈。她站在燈光下那麼多次，卻從來沒有想過，是誰先把它打開的。"], ["S", "她把便當蓋翻過來，借了一支筆，寫下一行字。"], ["S", "「燈亮之前，是誰先到的？」"],
    ["主管", "這是妳寫的？"], ["S", "主管不知道什麼時候站到了她身後。"], ["H", "啊，我只是突然想到。應該還有很多人的家人，也在電視上找不到他們。"], ["主管", "想不想把它做成節目？"], ["H", "我嗎？可是我只會演戲和唱歌，沒有做過企劃耶。"], ["主管", "妳知道要拍誰，這就夠了。其他的，有人會教妳。"]],
    p: [["那第一集，我想拍燈光組。", [["S", "燈光大哥的筷子停在半空中。"], ["燈光大哥", "等一下，要拍我？我今天沒有刮鬍子耶！"], ["H", "不是今天啦！"], ["燈光大哥", "那我女兒……這次找得到我了？"], ["H", "嗯。一開頭就找得到。"]]],
      ["我可以先跟大家聊聊天嗎？", [["主管", "當然，企劃就是從聊天開始的。"], ["S", "接下來的日子，她一有空就帶著筆記本，把每一組的人都問了一遍。"], ["音響師", "妳連我早餐吃什麼都要問喔？"], ["H", "很重要啊！天還沒亮就出門的人，早餐吃什麼最重要了。"]]],
      ["我怕做不好，可是我想試試看。", [["主管", "會怕很正常。我第一次寫企劃，被退了十一次。"], ["H", "……十一次？"], ["主管", "所以，妳還有十次可以錯。"], ["S", "{heroName} 忍不住笑了，把便當蓋小心地收進包包裡。"]]]],
    tail: [["S", "幾個禮拜後，《燈亮之前》開拍的第一天。早上六點，棚裡還是暗的。", "fm_set"], ["S", "這一次，{heroName} 沒有站在燈光下，而是站在攝影機的後面。"], ["H", "大家，準備好了嗎？"], ["燈光大哥", "好了！"], ["S", "啪的一聲，燈一盞一盞亮了起來。鏡頭裡，燈光大哥回過頭，有點不好意思地揮了揮手。"]] },
  { id: "y2_fame_02_first_interview", week: 77, title: "第一次接受專訪", bg: "office", l: [
    ["S", "《燈亮之前》播出了，每一集都在介紹舞台背後的工作人員。反應比大家預期的還要好。"], ["主管", "{heroName}，有件事情想問妳。"], ["H", "怎麼了？"], ["主管", "有媒體想採訪《燈亮之前》的企劃團隊，他們特別指定，希望能訪問妳。"], ["H", "我嗎？"], ["主管", "對方看過妳之前的活動報導，也對妳提的想法有興趣。這次不談新作品，就談企劃。"],
    ["H", "平常受訪都是為了宣傳，這種訪問我還沒有遇過，可能需要先準備一下。"], ["主管", "不用太緊張，談談妳實際參與的工作就好。"], ["S", "採訪當天。"], ["記者", "很多人看到企劃完成後的成果，卻不太了解幕後需要做多少準備。"], ["H", "其實一個企劃不只是把內容完成，還要考慮很多人的工作安排，以及最後呈現給觀眾的感受。"], ["記者", "那妳認為，一個好的娛樂企劃，最重要的是什麼？"]],
    p: [["我覺得是讓觀眾記住作品。", [["H", "我希望觀眾看完之後，能真的記住作品帶給自己的感受。"], ["記者", "所以比起收視率，妳更在意有沒有人記得？"], ["H", "嗯。數字會過去，記得的人會留下來。"]]],
      ["是讓每個參與的人都能發揮所長。", [["H", "每個人的專業都很重要，最後才能組合成完整的成果。"], ["記者", "妳剛才一口氣說了七位工作人員的名字。"], ["H", "少說一個，我回去會被唸的。"]]],
      ["是讓原本不可能的想法變成真的。", [["H", "有時候最初只是很小的想法，但大家願意一起嘗試，就有可能變成真正的作品。"], ["記者", "《燈亮之前》也是這樣來的嗎？"], ["H", "嗯。一開始，只是寫在便當蓋上的一行字。"]]]],
    tail: [["S", "採訪結束後。"], ["記者", "謝謝妳今天的分享，我覺得妳對企劃有很清楚的想法。"], ["H", "謝謝，也謝謝你們願意讓幕後工作人員有發聲的機會。"], ["S", "幾天後，專訪正式刊出。"], ["同事", "妳這次的訪問寫得不錯耶，感覺很有自己的想法。"], ["H", "我本來還擔心會講得太生硬。"], ["同事", "不會啊。已經有人因為這一篇，重新認識妳了。"], ["S", "這一次不是意外入鏡。是她的想法，被人好好地聽見了。"]] },
  { id: "y2_fame_03_recognized", week: 83, title: "有人認出我了", bg: "fm_cafe", l: [
    ["S", "難得的假日，{heroName} 和{f}約在咖啡廳見面。兩人聊得正開心，店員忽然走了過來。"], ["店員", "不好意思，請問妳是不是接受過專訪的那位 {heroName}？"], ["H", "咦？妳看過那篇訪問嗎？"], ["店員", "我看了兩遍！沒想到真的遇到妳。"], ["H", "謝謝妳。"], ["店員", "可以跟妳合照嗎？如果不方便也沒關係。"]],
    p: [["答應合照", [["H", "可以啊，謝謝妳喜歡那篇訪問。"], ["S", "店員開心地拿出手機。拍完後，她小聲說，自己晚上也在劇場做幕後，負責搬道具。"], ["H", "那我下次去看戲，要記得找妳。"]]],
      ["婉轉拒絕", [["H", "不好意思，今天是私人時間，可能不太方便拍照，希望妳能理解。"], ["店員", "沒關係！還是很高興遇到妳。"], ["S", "幾分鐘後，桌上多了一小盤餅乾，紙條上寫著：「假日愉快。」"]]],
      ["簡單打招呼", [["H", "謝謝妳認得我，希望妳今天也有愉快的一天。"], ["店員", "會的！妳也是！"], ["S", "她轉身時腳步輕快，差點忘了把托盤帶走。"]]]],
    tail: [["S", "店員離開後，{f}忍不住笑了。"], ["F", "剛剛那個畫面好有趣！不是因為妳的作品，是因為那篇訪問耶。"], ["H", "我也沒想到會在咖啡廳遇到。"], ["F", "以後是不是不能隨便亂穿衣服出門了？"], ["H", "拜託，我還是想穿得舒服一點。"], ["S", "兩人笑了起來。有些事情正在慢慢改變，不過咖啡還是一樣的味道，朋友也還是坐在對面。"]] },
  { id: "y2_fame_04_award_stage", week: 100, title: "站上頒獎典禮的舞台", bg: "fm_award", l: [
    ["S", "一年一度的幕後人員頒獎典禮上，《燈亮之前》入圍了年度企劃獎，公司團隊一起出席。"], ["S", "「得獎的是——《燈亮之前》！」掌聲響起，{heroName} 也跟著用力鼓掌。"], ["主管", "{heroName}，走吧。"], ["H", "我也要上去嗎？"], ["主管", "妳也是這個企劃的重要成員，當然要一起。"], ["H", "可是我沒有準備致詞。"], ["主管", "不用緊張，今天是大家一起分享成果。"],
    ["S", "團隊上台後，主持人邀請代表發表感言。"], ["主管", "這次企劃能完成，真的要感謝整個團隊。從前期構想到執行，每個人都投入了很多心力。"], ["主持人", "聽說 {heroName}小姐也是這次的重要企劃成員，方便分享一下得獎心情嗎？"], ["S", "{heroName} 接過麥克風。"]],
    p: [["這是大家一起完成的成果。", [["H", "我很開心能參與這次企劃。這個獎不是屬於某一個人，而是屬於整個團隊。"], ["S", "台下，燈光組和音響組的人站了起來，用力朝她揮手。"]]],
      ["希望未來能做出更多讓人記住的作品。", [["H", "這次的成果讓我很有成就感，也希望未來能繼續參與更多有意思的企劃。"], ["主持人", "那下一次的首播，我先預約一個位子！"]]],
      ["其實現在還是有點不敢相信。", [["H", "站在這裡的時候，我真的有點緊張。不過能和大家一起分享這份榮耀，是很難忘的經驗。"], ["S", "台下傳來善意的笑聲。她深呼吸，把每一位團隊成員的名字都唸了一遍。"]]]],
    tail: [["S", "典禮結束後，團隊一起拍照。"], ["同事", "{heroName}，剛剛妳在台上表現得很好耶。"], ["H", "我剛剛其實很怕講錯話。"], ["同事", "但妳沒有啊，照片也拍得很好看。"], ["S", "這一晚，她不是以歌手或演員的身分上台。她的名字，和整個團隊寫在同一行。"]] },
  { id: "y3_fame_05_brand_invite", week: 109, title: "品牌合作邀約", bg: "office", l: [
    ["S", "專訪和企劃累積下來的曝光，帶來了一個意想不到的邀約。"], ["同事", "{heroName}，妳有收到今天的合作邀請嗎？"], ["H", "哪一個？"], ["同事", "那個時尚生活品牌的。他們希望妳參與形象拍攝。"], ["H", "這次要演什麼樣的人？"], ["同事", "不用演。他們看過妳之前的專訪，想拍的就是妳本人。"], ["H", "可是我沒有拍過，什麼角色都不是的照片。"], ["同事", "公司會安排專業團隊，不用太擔心。"],
    ["S", "拍攝當天。", "fm_studio"], ["攝影師", "很好，先看鏡頭，放輕鬆一點。"], ["H", "這樣可以嗎？"], ["攝影師", "可以，再自然一點。想像妳正在和朋友聊天。"], ["S", "她忘了要擺姿勢，只是笑了一下。快門聲，剛好在那個時候響起。"], ["品牌企劃", "今天非常順利，妳的表現比我們預期得更好。"], ["H", "謝謝，我一開始還有點緊張。"], ["品牌企劃", "希望未來還有機會合作。"]],
    p: [["很期待之後有機會再次合作。", [["品牌企劃", "那我先透露，下一季的主題是「平常」。我第一個想到的就是妳。"], ["H", "平常？那我很擅長。"]]],
      ["謝謝你們願意給我這次機會。", [["品牌企劃", "該說謝謝的是我們。很多人一站到鏡頭前，就忘了自己是誰。"], ["H", "其實我剛剛也差點忘了。"]]],
      ["今天也讓我學到很多新的東西。", [["攝影師", "例如呢？"], ["H", "原來什麼都不演，才是最難的。"], ["攝影師", "妳已經會了。"]]]],
    tail: [["S", "幾週後，那張照片掛上了街角的看板。沒有角色名，也沒有作品名，只寫著她的名字。", "fm_corner"]] },
  { id: "y3_fame_06_name_in_news", week: 119, title: "新聞裡的名字", bg: "fm_lounge", l: [
    ["S", "{heroName} 最近參與了一位知名藝人的大型合作企劃。消息公開的隔天，休息區的電視正播著娛樂新聞。"], ["同事", "{heroName}，妳看今天的新聞了嗎？"], ["H", "還沒，怎麼了？"], ["同事", "妳的名字又出現了。"], ["S", "她拿起手機。報導介紹了這次的企劃團隊，也特別提到了她。"],
    ["留言", "「原來這次企劃，她也有參與。」"], ["留言", "「之前看過她的訪問，感覺很有想法。」"], ["留言", "「她是不是和某某藝人很熟？」"], ["留言", "「為什麼這種重要企劃都會有她？」"], ["S", "{heroName} 看了一會兒，沒有說話。"], ["同事", "網路上就是這樣，什麼評論都有。"], ["H", "我知道，只是沒想到會有人討論到這麼多。"], ["同事", "至少現在，大家是真的在認識妳了。"]],
    p: [["不太在意留言", [["H", "只要工作本身沒有問題，我就不想讓這些評論影響自己。"], ["同事", "我剛剛看了三百則，結果最在意的人是我。"], ["H", "手機先借我保管，我請你喝咖啡。"]]],
      ["有點在意，但不想被影響", [["H", "說完全不在意是騙人的，不過我還是想把注意力放回工作上。"], ["S", "她把手機翻過來，蓋在桌上。過了三秒，又翻回來看了一眼。"], ["同事", "……真的有一點在意耶。"], ["H", "就一點點。"]]],
      ["希望用作品證明自己", [["H", "比起解釋，我更希望下一次能拿出讓大家信服的成果。"], ["同事", "嗯，這才是最重要的。"], ["H", "所以，等一下的會議提早十分鐘開始吧！"]]]],
    tail: [["S", "受到關注之後，不可能只聽見好聽的話。但哪些話要留在心裡，她可以自己決定。"]] },
  { id: "y3_fame_07_private_dinner", week: 132, title: "受邀出席私人晚宴", bg: "fm_banquet", l: [
    ["S", "飯店宴會廳燈光明亮，來賓三三兩兩地交談。有知名藝人、製作人、導演，也有品牌代表和娛樂公司高層。"], ["S", "這一次，{heroName} 不是跟著公司來的，也不是為了宣傳。邀請函上，只寫了她一個人的名字。"], ["S", "她拿著邀請函，稍微停下腳步。"],
    ["業界人士", "{heroName}小姐，歡迎妳。"], ["H", "您好，謝謝您的邀請。"], ["業界人士", "之前看過妳參與的幾個企劃，這次終於有機會當面聊聊。"], ["H", "您過獎了，我也很高興能來。"], ["業界人士", "最近有不少人提到妳，未來應該還有很多合作機會。"], ["H", "希望能有機會一起做出好的作品。"],
    ["S", "一位品牌代表也加入了談話。"], ["品牌代表", "聽說妳對企劃內容很有自己的想法？"], ["H", "我只是希望每個作品，都能有值得被記住的地方。"], ["品牌代表", "這個想法很好。"]],
    p: [["主動和其他來賓交流", [["S", "{heroName} 主動向附近的來賓打招呼，認識了幾位新的業界人士。"], ["導演", "妳就是《燈亮之前》的那一位？我們場記把那一集看了三遍。"], ["H", "那請替我跟他說，下一集想拍的就是場記。"]]],
      ["先觀察現場氣氛", [["S", "{heroName} 沒有急著加入談話，而是先了解大家的交流方式。她發現，角落有一位導演始終沒有開口。"], ["H", "您今天，是不是也有點緊張？"], ["導演", "……被妳看出來了。這種場合，我比拍片還怕。"]]],
      ["找熟悉的人聊聊", [["S", "{heroName} 先和認識的工作夥伴打招呼，慢慢融入晚宴的氣氛。"], ["製作人", "妳也來了！太好了，我正愁沒有人可以一起吃東西。"], ["H", "那邊的小蛋糕，我已經觀察很久了。"]]]],
    tail: [["S", "離開宴會廳時，{heroName} 才發現，過去只能在新聞上看到的人，剛剛還在跟她聊明天會不會下雨。"]] },
  { id: "y3_fame_08_private_life", week: 143, title: "私人生活也被關注", bg: "office", l: [
    ["同事", "{heroName}，妳今天有看到新聞嗎？"], ["H", "還沒有，怎麼了？"], ["同事", "妳昨天外出的照片被拍到了。"], ["H", "昨天？我只是出去吃飯而已。"], ["同事", "新聞寫得有點曖昧，還問妳是不是有交往對象。"], ["S", "{heroName} 拿起手機查看。"], ["新聞標題", "「{heroName} 私下行程曝光，感情狀態引發討論」"], ["H", "只是吃飯也能寫成這樣嗎？"],
    ["同事", "娛樂新聞嘛，有時候標題會比較吸引人。"], ["H", "公司那邊有收到詢問嗎？"], ["同事", "有，主管說如果媒體再詢問，就先交由公司統一處理。"]],
    p: [["私人生活還是想保留一點空間。", [["H", "我不排斥大家認識我的工作，但私人的事情，我還是希望能保留一些空間。"], ["同事", "我會幫妳轉告公司。……不過，妳昨天吃的那家好吃嗎？"], ["H", "好吃。但是店名，我要保留。"]]],
      ["如果只是正常生活，就不需要特別解釋。", [["H", "我沒有做什麼需要隱瞞的事，也不想因為一篇報導就改變自己的生活。"], ["同事", "所以今天中午……"], ["H", "照常出去吃！"]]],
      ["之後外出可能要更注意了。", [["H", "以後可能要多留意一下周圍，至少不要讓身邊的人也受到影響。"], ["同事", "要不要幫妳買頂帽子？"], ["H", "謝謝，我已經有三頂了。"]]]],
    tail: [["S", "受到更多關注以後，連一頓飯都可能被放大來看。"], ["S", "但那天晚上，她還是走了平常回家的那條路。有些日子，她想照原本的樣子過下去。", "fm_corner"]],
    msg: { shenYao: "看到新聞了。不用解釋。……到家說一聲。", guTingYu: "報導我看過了，公司會處理。妳照平常的生活過就好。晚上有空的話，想聽聽妳的聲音。", luChengQian: "新聞的事，別放在心上。這種標題我看了很多年，只是不想讓妳也習慣。今天早點休息。", jiangYiChen: "我看到新聞了！照片把妳拍得好小一個喔！……妳還好嗎？晚上打給妳？" } }
];
const FAME_GAP = 5;   // 兩段主線至少隔 5 週；舊存檔依序補播
const fsStore = () => (state.fameStory = state.fameStory || { last: -99 });
function pickFameStory() {
  const S = fsStore(), seen = state.seenEvents || [], week = state.week - 1;
  if (state.ended || state.week > state.maxWeeks || state.week - S.last < FAME_GAP) return null;
  const ev = FAME_STORY.find((e) => !seen.includes(e.id) && !(e.before && seen.includes(e.before)));   // before：後來才補的段落，存檔已經演過後面那段就不倒回來播，改在回憶錄看
  if (!ev || week < ev.week || (inYear2(week) && pickYear2Event(week))) return null;   // 同一週已有第 2 年事業事件時順延
  return ev;
}
const fsPartner = () => (window.Celebs && Celebs.C().partner) || ["shenYao", "guTingYu"].find((k) => getRelationshipStage(state, k) === "dating") || null;
function fameScript(ev) {
  const pal = ["linMoLi", "aBao"].filter(isMet).sort((a, b) => (state.affection[b] || 0) - (state.affection[a] || 0))[0], f = pal ? CHARACTERS_META[pal].name : "同事";
  const LN = (l) => l.map(([s, t, bg]) => ({ speaker: s === "H" ? "{heroName}" : s === "S" ? "系統" : s === "F" ? f : s, text: t.replaceAll("{f}", s === "S" && !pal ? "公司同事" : f), ...(bg ? { sceneBg: bg } : {}) }));
  return { lines: LN(ev.l), choices: ev.p.map(([text, r]) => ({ text, after: LN([...r, ...ev.tail]) })) };
}
function playFameStory(ev, done) {
  const X = fameScript(ev);
  playStoryEvent({ id: ev.id, character: null, cg: null, bg: ev.bg, unlockClue: null, lines: X.lines,
    choices: X.choices.map((c) => ({ ...c, effects: {}, affection: {}, resultText: "" }))
  }, ev.bg, () => {
    fsStore().last = state.week; const k = ev.msg && fsPartner();
    if (k && ev.msg[k] && Celebs.hasContact(k)) Celebs.pushMsg(k, "them", ev.msg[k]);   // 交往對象只在事後傳訊息關心，主線裡不出現、也不公開
    if (locState.open) locLeave(); renderTopBar(); renderPlanner(); saveGame(false); done();
  });
}
const _playY2Fame = playYear2Event;
playYear2Event = function (done) { const ev = pickFameStory(); if (ev) { playFameStory(ev, done); return; } return _playY2Fame(done); };
Object.assign(window, { FAME_STORY, fameScript, pickFameStory, playFameStory });
// ===== 《星光卡士達》主懸疑《未完成的星光》事件資料庫（E01～E16）=====
// 規則：UI 不顯示好感數字與加減幅度；CG 一律為獨立檔案，放在 assets/cg/star-project/，缺圖時顯示佔位畫面。
// 時程：每件至少間隔 2 週，一段接一段，中間不設固定週數（E08 以前鎖第 53 週，會空等二十多週，已取消）。
// 事件欄位：id / no / title / bg / minWeek / gap / prereq / needFlags / setFlags / clue / cgs / lines / choices / fx
//   gap      ＝ 與上一個主懸疑事件至少相隔幾週（避免連續播放）
//   lines    ＝ [說話者, 台詞, 切換到的 CG id（可省略）]
//   choices  ＝ [{ text, effects, affection, result, setFlags }]（可省略）
const STAR_PROJECT_ID = "proj_star_unfinished";
const STAR_CG_DIR = "assets/cg/star-project/";
const STAR_CG_RATIO = { scene: "9/16", portrait: "9/16", landscape: "16/9", closeup: "4/3" };
const STAR_CG_TYPE_LABEL = { scene: "場景", portrait: "人物 CG", landscape: "橫式場景", closeup: "物件特寫" };
const STAR_H = "{heroName}";

const STAR_EVENTS = [
  {
    id: "star_e01_notice", no: "E01", title: "未完成的星光", bg: "home", minWeek: 10, gap: 0, prereq: [], needFlags: [], custom: "notice",
    setFlags: ["star_notice_seen"], clue: "star_clue_notice",
    cgs: [
      { id: "star_e01_project_notice", type: "closeup", desc: "場景1：自動出現的未完成星光通告邀約信件畫面" }
    ],
    lines: [
      [STAR_H, "（晚上回到家，打開電腦，信箱裡多了一封新的工作信件。）", "star_e01_project_notice"],
      ["通告信", "寄件者：卡士達娛樂｜製作企劃部。主旨：【工作通告】《未完成的星光》音樂企劃試唱邀請。"],
      ["通告信", "「{heroName}小姐您好：公司目前正在籌備音樂企劃《未完成的星光》，誠摯邀請您參與本次試唱錄音工作。」"],
      ["通告信", "「工作內容：歌曲試唱及錄音、依製作人指示調整演唱方式、配合後續錄音安排。錄音地點：卡士達娛樂錄音室。製作人：沈曜。」"],
      ["通告信", "「詳細錄音時間將於接下通告後另行通知。如有意願，請於系統內回覆確認。」"],
      [STAR_H, "《未完成的星光》……音樂企劃？製作人是沈曜。"],
      [STAR_H, "公司的新企劃，找人試唱。去試一次，應該不吃虧吧？"]
    ],
    choices: [
      { text: "回覆接下通告", action: "accept", result: "你回覆了確認信。錄音日程已排進行程表，每週兩次，預計錄音約 30 天。" },
      { text: "暫時不接", action: "decline", result: "你先把信放著。過幾週，製作企劃部會再來信詢問一次。" }
    ]
  },
  {
    id: "star_e02_familiar_melody", no: "E02", title: "熟悉的旋律", bg: "training", gap: 0, prereq: ["star_e01_notice"],
    needFlags: ["star_project_accepted"], custom: "recording_started",
    setFlags: ["star_project_accepted"], clue: "star_clue_melody",
    cgs: [
      { id: "star_e02_recording_studio_bg", type: "scene", desc: "錄音室場景背景" },
      { id: "star_cg_yucheng_recording", type: "portrait", desc: "雨澄站在麥克風前試唱" },
      { id: "star_hero_sing_cream", type: "portrait", desc: "雨澄戴耳機在錄音室試唱（個人圖）" },
      { id: "star_cg_yucheng_listening", type: "portrait", desc: "雨澄聽見熟悉旋律，手按耳機" },
      { id: "star_cg_shenyao_console", type: "portrait", desc: "沈曜在控制室聽音" }
    ],
    lines: [
      ["旁白", "公司錄音室。《未完成的星光》第一次錄音，沈曜已經坐在控制台前等著。"],
      ["沈曜", "從頭開始，先不用管音準，我要聽妳自然唱出來的樣子。", "star_e02_recording_studio_bg"],
      [STAR_H, "好。", "star_hero_sing_cream"],
      [STAR_H, "（前奏落下，副歌的旋律進來的那一瞬間，我的呼吸頓了一拍。）", "star_cg_yucheng_listening"],
      ["沈曜", "（按下暫停）剛剛那一段，妳是不是有點分心？", "star_cg_shenyao_console"],
      [STAR_H, "沒有，只是覺得這段旋律好像在哪裡聽過。"],
      ["沈曜", "以前聽過？"],
      [STAR_H, "不確定。可能是我想太多了。"],
      ["沈曜", "先不用管。把注意力放回歌曲。"],
      [STAR_H, "好。", "star_cg_yucheng_recording"]
    ],
    fx: { effects: { singing: 1, stress: 2 } }
  },
  {
    id: "star_e02b_recording_done", no: "E02", title: "只是一個階段", bg: "training", gap: 0, prereq: ["star_e02_familiar_melody"],
    needFlags: [], custom: "recording_finished",
    setFlags: ["star_project_accepted", "star_recording_completed", "star_project_pending_rights"],
    cgs: [
      { id: "star_e02_recording_studio_bg", type: "scene", desc: "錄音室場景背景" },
      { id: "star_cg_shenyao_console", type: "portrait", desc: "沈曜在控制室聽音" }
    ],
    lines: [
      ["旁白", "《未完成的星光》最後一天錄音。唱完最後一遍，{heroName}拿下耳機，走出錄音間。"],
      ["沈曜", "今天的錄音先到這裡。", "star_e02_recording_studio_bg"],
      [STAR_H, "這樣就算完成了嗎？", "star_cg_shenyao_console"],
      ["沈曜", "妳的錄音工作，算完成一個階段。"],
      [STAR_H, "一個階段？"],
      ["沈曜", "後面還有修音、混音和母帶處理。這些不是今天就能定案的。"],
      [STAR_H, "所以還會再找我嗎？"],
      ["沈曜", "看製作進度。"],
      ["沈曜", "而且這首歌，有些事情還沒確認。"],
      [STAR_H, "（他說得很平常，卻沒有看我。）"]
    ],
    fx: { effects: { stress: -2 }, affection: { shenYao: 2 } }
  },
  {
    id: "star_e03_harmony", no: "E03", title: "不太對勁的和聲", bg: "training", gap: 2, minDays: 12, prereq: ["star_e02_familiar_melody"],
    needFlags: ["star_project_accepted"], setFlags: ["star_music_anomaly_found"], clue: "star_clue_harmony",
    cgs: [
      { id: "star_cg_shenyao_console", type: "landscape", desc: "沈曜在控制台前聆聽音軌" },
      { id: "star_cg_melody_anomaly", type: "closeup", desc: "螢幕上的音軌特寫" }
    ],
    lines: [
      ["旁白", "錄音進行到一半。{heroName}剛唱完副歌，耳機裡的伴奏突然停了。"],
      ["沈曜", "這裡先停一下。", "star_cg_shenyao_console"],
      [STAR_H, "怎麼了？"],
      ["沈曜", "副歌前面這個和聲。", "star_cg_melody_anomaly"],
      [STAR_H, "有問題嗎？"],
      ["沈曜", "不是不好聽。只是跟後面的旋律接得有點奇怪。"],
      [STAR_H, "所以要重錄？"],
      ["沈曜", "先不用。我想再確認原始資料。"],
      [STAR_H, "這首歌以前有人唱過嗎？"],
      ["沈曜", "我現在還不能確定。"],
      [STAR_H, "好。"],
      ["沈曜", "妳先不用想太多，工作照進度走。", "star_cg_shenyao_console"]
    ],
    fx: { effects: { wisdom: 1 }, affection: { shenYao: 2 } }
  },
  {
    id: "star_e04_bookshelf", no: "E04", title: "書架上的名字", bg: "office", gap: 2, minDays: 20, prereq: ["star_e03_harmony"],
    needFlags: ["star_music_anomaly_found"], setFlags: ["star_old_record_seen"], clue: "star_clue_old_record",
    cgs: [
      { id: "star_e04_old_bookshelf_bg", type: "scene", desc: "公司資料區的舊書架" },
      { id: "star_e04_old_magazine", type: "closeup", desc: "翻開的舊音樂雜誌內頁" },
      { id: "star_e04_yucheng_reading", type: "portrait", desc: "雨澄站在書架前閱讀" },
      { id: "star_hero_reading_magazine", type: "portrait", desc: "雨澄拿著音樂雜誌閱讀（個人圖）" }
    ],
    lines: [
      ["旁白", "公司資料區。{heroName}原本只是來找工作相關資料，無意間看見一本泛黃的舊音樂雜誌。"],
      ["旁白", "封面角落印著《未完成的星光》幾個字，讓她停下了腳步。", "star_hero_reading_magazine"],
      [STAR_H, "（咦……？《未完成的星光》？）"],
      [STAR_H, "（這不是我錄的那首歌嗎？怎麼會出現在這麼舊的雜誌裡？）"],
      [STAR_H, "（……是以前就有過的企劃？我看看。）"],
      ["旁白", "{heroName}翻開雜誌，裡面有一頁當年的企劃介紹。"],
      [STAR_H, "（原定製作計畫……中止？怎麼會突然停掉？）"],
      ["旁白", "她的手指順著製作名單往下滑，停在「詞曲創作」那一欄。"],
      [STAR_H, "（咦？這個名字……？）"],
      [STAR_H, "（……難道？）"],
      ["旁白", "紙張受過潮，字暈開了一點。{heroName}把雜誌拿近，一筆一畫，又看了一次。"],
      [STAR_H, "（是媽媽的名字。）"],
      ["旁白", "{heroName}站在書架前，好一會兒都沒有動。"],
      [STAR_H, "（不會吧。媽媽從來沒有跟我說過，她寫過歌。）"],
      [STAR_H, "（……冷靜一點。也可能只是同名同姓。）"],
      [STAR_H, "（叫這個名字的人，又不是只有她一個。）"],
      ["旁白", "那一頁沒有照片，也沒有其他介紹。只有一個名字，和「中止」兩個字。"],
      [STAR_H, "（可是第一次錄音那天，那段旋律，我明明覺得在哪裡聽過。）"],
      [STAR_H, "（如果真的是她，為什麼從來不告訴我？）"],
      [STAR_H, "（好想直接問她。……可是，已經沒辦法問了。）"],
      [STAR_H, "（媽媽走了以後，是阿姨把我帶大的。她說不定會知道。可是每次說到媽媽，她都會紅了眼眶。）"],
      [STAR_H, "（還是等我查清楚一點，再去問她吧。）"],
      ["旁白", "{heroName}深吸一口氣，把雜誌闔上。"],
      [STAR_H, "（一個人在這裡亂猜也沒有用。這首歌當年到底發生了什麼事，誰會知道呢？）"],
      [STAR_H, "（對了，阿寶跑娛樂新聞，說不定看過以前的報導。問看看阿寶好了。）"],
      [STAR_H, "（不過，名字的事先不要說。也許真的只是巧合。）"],
      ["旁白", "{heroName}把雜誌輕輕放回書架。走到門口，她又回頭看了一眼。"]
    ],
    choices: [],
    fx: { effects: { wisdom: 1 } }
  },
  {
    id: "star_e06_old_street", no: "E06", title: "商店街的舊照片", bg: "street", noHero: "aBao", gap: 2, prereq: ["star_e05c_do_you_want_to_know"],
    needFlags: ["bao_star_chat_1", "bao_star_chat_2", "bao_star_chat_3"], setFlags: ["star_old_photo_obtained", "star_event07_unlocked"],
    clue: "star_clue_photo",
    cgs: [
      { id: "star_e06_old_street_bg", type: "scene", desc: "台中老商店街的街景" },
      { id: "star_e06_old_record_store", type: "landscape", desc: "老唱片行與老照相館的街角" },
      { id: "star_e06_old_photo_closeup", type: "closeup", desc: "舊錄音室側拍照片特寫（鋼琴前坐著一位女性）" },
      { id: "star_e06_old_photo_back", type: "closeup", desc: "舊照片背面的手寫字" },
    ],
    lines: [
      ["旁白", "阿寶約{heroName}在老商店街見面，說有一樣東西想讓她看。"],
      ["阿寶", "這邊。", "star_e06_old_street_bg"],
      [STAR_H, "這條街滿有味道的。", "star_e06_old_record_store"],
      ["阿寶", "老唱片行、老照相館、巷口那攤傳統小吃。我剛開始跑新聞的時候，常在這邊蹲點。"],
      ["阿寶", "（從背包裡拿出一個舊信封）先說好，這張東西，我很少拿給人看。"],
      ["阿寶", "（抽出一張舊照片）", "star_e06_old_photo_closeup"],
      [STAR_H, "（那是一張錄音室的側拍。鋼琴前坐著一位女性，低著頭看著譜架，手還放在琴鍵上。）"],
      [STAR_H, "（臉的地方褪色了，看不清楚是誰。可是她坐在鋼琴前的樣子，讓我一直移不開眼睛。）"],
      [STAR_H, "（照片背面有一行手寫字：「原始錄音留存，試唱結束。」日期，和那個企劃的時間很接近。）", "star_e06_old_photo_back"],
      ["阿寶", "這張照片，是以前一個已經過世的人交給我保管的。", "off"],
      [STAR_H, "你一直留著這張照片？"],
      ["阿寶", "嗯。當初有人交代我，先不要隨便公開。"],
      [STAR_H, "照片裡的人，是當年唱這首歌的人嗎？", "star_e06_old_photo_closeup"],
      ["阿寶", "我只能說，這張照片跟那個企劃有關。"],
      [STAR_H, "那她後來呢？"],
      ["阿寶", "這個我也不敢亂說。年代太久了，很多事情不是一張照片就能講清楚。", "off"],
      [STAR_H, "你為什麼現在才拿給我看？"],
      ["阿寶", "因為我想先確定，妳是真的想知道這首歌的事情，而不是看到一點新聞，就想把所有事情拼在一起。"],
      [STAR_H, "我只是覺得，這首歌好像不應該就這樣沒了。"],
      ["阿寶", "那就先從這張照片開始吧。我等等把掃描檔傳給妳，原檔我自己留著。"],
      ["阿寶", "還有一件事。如果有人問起這首歌，妳先不要急著回答。尤其是還不知道完整事情之前。"],
      [STAR_H, "我知道了。"]
    ],
    fx: { effects: { stress: 2 }, affection: { aBao: 4 } }
  },
  {
    id: "star_e07_photo_crossing", no: "E07", title: "照片裡沒有出現的那個人", bg: "training", gap: 2, prereq: ["star_e06_old_street"],
    needFlags: ["star_event07_unlocked"], needMet: ["shenYao"],
    setFlags: ["star_photo_music_checked"],
    cgs: [
    ],
    lines: [
      ["旁白", "這幾天，{heroName}一直想著阿寶給她的那張舊照片。"],
      [STAR_H, "（第一個發現這首歌不對勁的人，是沈曜。）"],
      [STAR_H, "（照片裡有鋼琴，也有樂譜。我看不出什麼，可是他說不定看得出來。）"],
      [STAR_H, "（阿寶提醒過我，先不要急著跟別人說。但是沈曜，我想應該可以相信。）"],
      ["旁白", "這天忙完，她去了錄音室。"],
      ["旁白", "門半開著。沈曜一個人坐在控制台前，正在整理音軌。"],
      ["沈曜", "這麼晚了，還沒回去？"],
      [STAR_H, "你現在有空嗎？"],
      [STAR_H, "上次你說，想再確認這首歌的原始資料。我好像找到一點東西了。"],
      ["旁白", "沈曜停下手上的工作，把耳機掛回脖子上。"],
      ["沈曜", "拿來我看看。"],
      ["旁白", "{heroName}打開手機，把照片的掃描檔放到他面前。"],
      [STAR_H, "這是當年錄音室的側拍，跟《未完成的星光》那個企劃有關。", "star_e06_old_photo_closeup"],
      ["沈曜", "這張照片哪來的？", "off"],
      [STAR_H, "一位跑新聞的朋友給我的。是以前有人交給他保管的。"],
      ["旁白", "沈曜接過手機，把照片放大，看了很久。"],
      ["沈曜", "妳看這裡。", "star_e06_old_photo_closeup"],
      [STAR_H, "譜架？"],
      ["沈曜", "上面有和聲記號，還有編曲註記。這些不是一般試唱會留下的標記。"],
      [STAR_H, "所以她也有參與編曲？"],
      ["沈曜", "有可能。但光憑這張照片，還不能下結論。"],
      [STAR_H, "那要怎麼確認？"],
      ["沈曜", "找到原始音檔，或當年完整的製作資料。", "off"],
      [STAR_H, "（當年的製作資料……公司的舊檔案，顧廷宇應該會知道。）"],
      ["沈曜", "有消息再告訴我。"],
      [STAR_H, "好，謝謝你。"]
    ],
    fx: { effects: { wisdom: 1 }, affection: { shenYao: 2 } }
  },
  {
    id: "star_e07b_photo_to_gu", no: "E07", title: "傳給顧廷宇的照片", bg: "home", gap: 1, prereq: ["star_e07_photo_crossing"],
    needFlags: ["star_photo_music_checked"], needMet: ["guTingYu"],
    setFlags: ["star_photo_archive_matched", "gu_tingyu_old_archive_investigating"],
    clue: "star_clue_archive",
    cgs: [
    ],
    lines: [
      ["旁白", "過了幾天，晚上。{heroName}坐在房間裡，又把那張舊照片看了一遍。"],
      [STAR_H, "（沈曜說，要找到當年的製作資料才能確認。）"],
      [STAR_H, "（而且這次，不能再只靠猜的了。）"],
      ["旁白", "她把照片傳給顧廷宇，附上一句：「顧總，這張照片可能和公司以前的企劃有關，想請你看看。」"],
      [STAR_H, "（沒多久，就收到了回覆。）", "phone"],
      ["顧廷宇", "這張照片是哪裡來的？", "phone"],
      [STAR_H, "朋友那裡。", "phone"],
      ["顧廷宇", "是阿寶？", "phone"],
      [STAR_H, "你認識他？", "phone"],
      ["顧廷宇", "他跑娛樂新聞，和我舅舅有過往來。照片的原件還在嗎？", "phone"],
      [STAR_H, "在。他說原件他自己留著，傳給我的是掃描檔。", "phone"],
      ["顧廷宇", "請他保管好。掃描檔也不要修圖、不要裁切，背面的文字一起留著。", "phone"],
      [STAR_H, "你認得照片裡的人嗎？", "phone"],
      ["顧廷宇", "我沒有見過當年的企劃團隊，不能只靠照片確認。但我可以幫妳確認，這張照片是否和我舅舅留下的資料有關。他以前負責過公司的音樂企劃。", "phone"],
      [STAR_H, "（過了一陣子，他又傳來訊息。）", "phone"],
      ["顧廷宇", "舅舅留下的清冊裡，有一項紀錄：「企劃側拍原始底片，交由外部記者保管。」上面的日期，和妳這張照片相符。", "phone"],
      [STAR_H, "所以這張照片，和你舅舅留下的資料有關？", "phone"],
      ["顧廷宇", "目前只能確認到這裡。我還不知道照片裡的人是誰，妳也先不要急著下結論。有進一步的消息，我再通知妳。", "phone"],
      [STAR_H, "好，謝謝顧總。", "phone"]
    ],
    fx: { effects: { wisdom: 1 }, affection: { guTingYu: 2 } }
  },
  {
    id: "star_e08_unsent_files", no: "E08", title: "沒有寄出的資料", bg: "office", gap: 2, prereq: ["star_e07b_photo_to_gu"],
    needFlags: ["gu_tingyu_old_archive_investigating"], needMet: ["guTingYu"], setFlags: ["star_archive_discussed"],
    cgs: [
      { id: "star_e08_gu_tingyu_office", type: "portrait", desc: "顧廷宇在辦公室桌前" },
      { id: "star_e08_old_documents", type: "closeup", desc: "桌上的舊資料盒與文件" }
    ],
    lines: [
      ["旁白", "顧廷宇請{heroName}到辦公室一趟，說舊照片的事有了進一步的消息。"],
      ["顧廷宇", "上次那張照片，我請阿寶把原件的日期和背面的字，又核對了一次。", "star_e08_gu_tingyu_office"],
      [STAR_H, "有結果嗎？"],
      ["顧廷宇", "確定是那個企劃的側拍。而且清冊上，還有一整批同一個企劃的資料。", "star_e08_old_documents"],
      [STAR_H, "那些資料，可以讓我看嗎？"],
      ["顧廷宇", "我現在還不能答應妳。裡面涉及歷史上的創作與權利問題，不是我想公開，就能公開的。", "star_e08_gu_tingyu_office"],
      [STAR_H, "我沒有要你全部交給我。"],
      ["顧廷宇", "我知道。所以我只會在確認合理範圍之後，告訴妳其中可以說的部分。"],
      [STAR_H, "這樣就夠了。你舅舅……是怎麼樣的人？"],
      ["顧廷宇", "他以前是公司的企劃製作主管。我小時候，他常帶我進錄音室。"],
      ["顧廷宇", "他過世之後，這些資料才輪到我整理。"],
      [STAR_H, "你很敬重他吧？"],
      ["顧廷宇", "是。所以我更需要看清楚，他留下的到底是什麼。"]
    ],
    choices: [
      { text: "我可以幫忙整理能公開的部分，做成時間表", effects: { wisdom: 2 }, affection: { guTingYu: 3 }, result: "顧廷宇想了一下，點點頭：「好。但是文件不能帶出這間辦公室。」" },
      { text: "我會等你確認完，再問你", effects: { stress: -3 }, affection: { guTingYu: 3 }, result: "顧廷宇看了你一眼：「謝謝。這樣我比較好做事。」" }
    ]
  },
  {
    id: "star_e09_archive_box", no: "E09", title: "保管箱", bg: "office", gap: 2, prereq: ["star_e08_unsent_files"],
    needFlags: ["star_archive_discussed"], needMet: ["guTingYu"], setFlags: ["star_archive_box_opened"], clue: "star_clue_demo",
    cgs: [
      { id: "star_e09_archive_box", type: "landscape", desc: "打開的保管箱，裡面是整齊的資料盒" },
      { id: "star_e09_original_demo", type: "closeup", desc: "標著日期的原始 Demo 載體特寫" },
      { id: "star_e09_document_collection", type: "landscape", desc: "攤在桌上的各式資料" }
    ],
    lines: [
      ["旁白", "顧廷宇約{heroName}到辦公室。桌上放著舅舅留下的保管箱，箱蓋已經打開了。"],
      ["顧廷宇", "舅舅留下的那批資料，都在這裡面。", "star_e09_archive_box"],
      [STAR_H, "裡面有什麼？"],
      ["顧廷宇", "我照著他留下的清冊，重新點過一遍。一共有六類。", "star_e09_document_collection"],
      ["顧廷宇", "原始 Demo、不同版本的編曲資料、試唱紀錄、原始創作資料、部分手寫筆記，還有企劃側拍的紀錄。", "star_e09_original_demo"],
      [STAR_H, "原始 Demo……所以真的有留下來。"],
      ["顧廷宇", "另外有一捲沒有標籤的錄音，清冊上沒有寫。我現在不打算直接播。"],
      [STAR_H, "為什麼？"],
      ["顧廷宇", "先確認每一份資料的來源和日期，再決定能不能聽。沒有程序就聽，可能漏掉前後關係。"],
      [STAR_H, "你很謹慎。"],
      ["顧廷宇", "這是我舅舅教我的。只是……"],
      ["顧廷宇", "（看著整齊的資料盒）他留下的，可能不只是普通的工作紀錄。", "star_e09_archive_box"]
    ],
    choices: [
      { text: "我可以陪你一起核對每一份資料的日期", effects: { wisdom: 2 }, affection: { guTingYu: 3 }, result: "顧廷宇把清冊推到你面前：「好。從第一頁開始。」" },
      { text: "慢慢來，我可以等", effects: { stress: -3 }, affection: { guTingYu: 3 }, result: "顧廷宇輕輕應了一聲，把保管箱的蓋子闔上。" }
    ]
  },
  {
    id: "star_e10_the_project", no: "E10", title: "當年的企劃", bg: "office", gap: 2, prereq: ["star_e09_archive_box"],
    needFlags: ["star_archive_box_opened"], needMet: ["guTingYu", "aBao"], setFlags: ["star_history_confirmed"],
    cgs: [
      { id: "star_e10_old_news_report", type: "closeup", desc: "舊報導剪報" },
      { id: "star_e10_original_credit", type: "closeup", desc: "原始試唱版本的署名頁（創作者欄位）" },
      { id: "star_e10_rearranged_version", type: "closeup", desc: "後來流傳的改編版本署名頁" }
    ],
    lines: [
      ["旁白", "查到現在，資料越來越多。顧廷宇請{heroName}和阿寶一起到辦公室，把手上的東西對一遍。"],
      ["阿寶", "我把能找的舊報導都翻出來了。", "star_e10_old_news_report"],
      ["顧廷宇", "這是企劃書影本。當年《未完成的星光》已經正式立案，連試唱都錄完了。"],
      [STAR_H, "所以是做到一半，才突然被停掉的。"],
      ["顧廷宇", "接下來是兩份署名頁，請看。", "star_e10_original_credit"],
      ["顧廷宇", "原始試唱版本的「原始創作者」欄位，有一個名字。"],
      [STAR_H, "（……和雜誌上的一模一樣。不是印錯，也不是巧合。）"],
      ["顧廷宇", "（換了另一頁）企劃停掉之前，公司另外做過一個改編版。這一頁的署名，換成了另一位新人。", "star_e10_rearranged_version"],
      [STAR_H, "編曲也不一樣嗎？"],
      ["顧廷宇", "不一樣，落差很明顯。而公司這次重新啟動企劃，拿來用的是改編版。"],
      ["阿寶", "我再補一點。之前跟妳提過，當年傳過私人關係的新聞。那篇報導，我找到了。", "star_e10_old_news_report"],
      ["阿寶", "寫的是創作者和一位已婚的音樂監製。"],
      ["顧廷宇", "我先講清楚。報導裡的那位監製，不是我舅舅，是另一個人。"],
      [STAR_H, "那你舅舅在這件事裡的位置是？"],
      ["顧廷宇", "他是當年的企劃決策主管。停掉企劃，是他簽的字。"],
      ["顧廷宇", "還有一件事。檔案裡提到公司曾擬過一份聲明，但是我們手上的版本，簽署頁是空的。", "star_e10_original_credit"]
    ],
    choices: [
      { text: "先把兩個版本的差別，一項一項對清楚", effects: { wisdom: 2 }, affection: { guTingYu: 3 }, result: "顧廷宇點點頭：「好。文件我來對，妳和阿寶補外部的資料。」" },
      { text: "我想先知道，原創者後來怎麼了", effects: { stress: 2 }, affection: { aBao: 3 }, result: "顧廷宇沉默了一下：「目前的資料沒有寫。我們還在查。」" }
    ]
  },
  {
    id: "star_e11_unsigned_statement", no: "E11", title: "不願意簽下的聲明", bg: "office", gap: 2, prereq: ["star_e10_the_project"],
    needFlags: ["star_history_confirmed"], needMet: ["guTingYu", "aBao"], setFlags: ["star_statement_known"], clue: "star_clue_statement",
    cgs: [
      { id: "star_e11_unsigned_statement", type: "closeup", desc: "尾頁沒有簽名的公司聲明" },
      { id: "star_e11_mother_handwriting", type: "closeup", desc: "原創者手寫的筆記一角" }
    ],
    lines: [
      ["旁白", "三個人又聚在顧廷宇的辦公室。上次提到的那份聲明，現在就放在桌上。"],
      ["顧廷宇", "這份是公司當年擬的聲明，一共有三項要求。", "star_e11_unsigned_statement"],
      ["顧廷宇", "第一，承認外面說的「特殊照顧」。第二，自願退出這首歌的創作和後續宣傳。第三，不再對歌曲版本及署名提出異議。"],
      [STAR_H, "這樣簽下去，等於把所有事情都認了。"],
      ["顧廷宇", "所以尾頁是空白的。她沒有簽。"],
      ["阿寶", "我找到一位當年在錄音室當助理的人。他現在已經不在這一行了，答應讓我錄音。你們聽。"],
      ["錄音助理（受訪）", "她沒簽。公司找了她好幾次，她每次都說一樣的話。"],
      ["錄音助理（受訪）", "那陣子外面傳得很難聽。她說，如果簽了，那位監製的太太和孩子，也會被拖進一個根本不存在的故事裡。"],
      ["錄音助理（受訪）", "她說，她可以不要這首歌，但是她不替不屬於她的故事背書。"],
      [STAR_H, "（顧廷宇翻到最後一頁，裡面夾著一張手寫的便條紙。）", "star_e11_mother_handwriting"],
      ["手寫便條", "「我可以讓這首歌不發行。但我不想讓別人以為，我的歌是靠誰的照顧才寫出來的。」"],
      [STAR_H, "（這個字……捺的最後，會輕輕往上勾一下。我好像在哪裡看過。）"],
      [STAR_H, "（原來她不是在爭名利。她是不想讓自己的歌，被包裝成另一個故事。）"],
      ["顧廷宇", "舅舅留下這些資料的時候，大概也明白這份聲明的重量。"]
    ],
    choices: [
      { text: "她其實可以簽，換一條容易的路。可是她沒有。", effects: { stress: 3 }, affection: { guTingYu: 3 }, result: "顧廷宇低聲說：「對。所以這件事，才不能再被當成一則舊八卦。」" },
      { text: "謝謝你們把這些資料讓我看見", effects: { wisdom: 2 }, affection: { aBao: 3 }, result: "阿寶揮揮手：「別客氣，這是我欠這張照片的。」" }
    ]
  },
  {
    id: "star_e12_uncles_recording", no: "E12", title: "舅舅留下的錄音", bg: "office", minWeek: 0, gap: 2, prereq: ["star_e11_unsigned_statement"],
    needFlags: ["star_statement_known"], needMet: ["guTingYu"], setFlags: ["star_uncle_recording_heard"], clue: "star_clue_voice",
    cgs: [
      { id: "star_e12_gu_tingyu_listening", type: "portrait", desc: "顧廷宇坐在桌前，低頭聽錄音" },
      { id: "star_e12_old_voice_recording", type: "closeup", desc: "老式錄音機與錄音帶特寫" }
    ],
    lines: [
      ["旁白", "傍晚，顧廷宇請{heroName}到辦公室。桌上放著保管箱裡那捲沒有標籤的錄音。"],
      ["顧廷宇", "這捲錄音的來源，我確認過了，是舅舅自己錄的。我想，現在可以聽了。", "star_e12_old_voice_recording"],
      ["顧廷宇", "我想請妳一起聽。如果不是妳開始問，這捲錄音可能會一直放在箱子裡。"],
      [STAR_H, "好。"],
      ["舅舅（錄音）", "我以前一直覺得，做製作的人，就是要替作品找到最好的出路。", "star_e12_gu_tingyu_listening"],
      ["舅舅（錄音）", "後來我才知道，有些人不是不願意讓作品被聽見。"],
      ["舅舅（錄音）", "她只是不願意用那種方式，讓自己的歌被留下來。"],
      ["舅舅（錄音）", "我當年以為，只要把事情處理好，時間久了，大家就會忘記。"],
      ["舅舅（錄音）", "可是我忘了，對一個寫歌的人來說，那不是一個企劃。"],
      ["舅舅（錄音）", "那是她花了很多時間，才寫出來的東西。"],
      ["舅舅（錄音）", "資料我都留給廷宇了。我沒有資格說，這樣就能彌補什麼。"],
      ["舅舅（錄音）", "如果有一天有人願意把它找回來，請把原本的聲音，還給它。"],
      [STAR_H, "（錄音停了。辦公室裡很安靜。）"],
      ["顧廷宇", "他以前教過我一句話：「處理事情，不要只看眼前誰對誰錯。你要知道，每一個決定最後會由誰承擔。」"],
      ["顧廷宇", "我一直以為，那是在教我怎麼做生意。"],
      ["顧廷宇", "（很輕地）原來他是在說他自己。"],
      ["顧廷宇", "我現在知道他為什麼留下這些了。剩下的資料，我會一份一份核對完。", "star_e12_gu_tingyu_listening"]
    ],
    fx: { effects: { stress: 3 }, affection: { guTingYu: 4 } }
  },
  {
    id: "star_e13_demo_restoration", no: "E13", title: "被留下的旋律", bg: "training", minWeek: 0, gap: 2, prereq: ["star_e12_uncles_recording"],
    needFlags: ["star_uncle_recording_heard"], needMet: ["shenYao"], setFlags: ["star_demo_restored"],
    cgs: [
      { id: "star_cg_demo_restoration", type: "landscape", desc: "沈曜的工作室與修復設備" },
      { id: "star_cg_demo_restoration", type: "closeup", desc: "音軌修復畫面：兩個版本的波形對照" }
    ],
    lines: [
      ["旁白", "顧廷宇把保管箱裡的原始 Demo 交給沈曜修復。這天，沈曜請{heroName}到錄音室聽結果。"],
      ["沈曜", "原始 Demo，我修了快兩個禮拜。", "star_cg_demo_restoration"],
      [STAR_H, "有什麼發現嗎？"],
      ["沈曜", "兩個版本放在一起對，妳看。", "star_cg_demo_restoration"],
      ["沈曜", "妳之前錄的那個改編版，把一條低音線拿掉了。我說過副歌前面的和聲接得奇怪，原因就在這裡。"],
      [STAR_H, "所以我錄的版本，不是完整的？"],
      ["沈曜", "不是。而且從音樂上聽，這兩個版本不是同一個人編的。"],
      [STAR_H, "……跟顧總找到的署名頁，對得上。還有別的嗎？"],
      ["沈曜", "有。原始 Demo 的尾端，有一段長期沒被使用的清唱。", "star_cg_demo_restoration"],
      ["沈曜", "我確認過了。底噪、鋼琴的殘響，和前面是同一個空間、同一天錄的。這不是後來加上去的。"],
      ["沈曜", "最後那段，我還沒放給妳聽。這件事顧廷宇也該在場，我們約個時間，三個人一起聽。"]
    ],
    fx: { effects: { singing: 2, wisdom: 1 }, affection: { shenYao: 3 } }
  },
  {
    id: "star_e14_last_vocalise", no: "E14", title: "最後一段清唱", bg: "training", gap: 2, prereq: ["star_e13_demo_restoration"],
    needFlags: ["star_demo_restored"], needMet: ["shenYao", "guTingYu"], setFlags: ["star_tail_heard"], clue: "star_clue_tail",
    cgs: [
      { id: "star_cg_familiar_melody", type: "portrait", desc: "雨澄戴著耳機聆聽 Demo 尾段" },
      { id: "star_hero_listen_headphones", type: "portrait", desc: "雨澄雙手扶耳機，專注聆聽（個人圖）" },
      { id: "star_e14_childhood_memory", type: "landscape", desc: "童年夜裡有人坐在床邊哼歌的模糊回憶" }
    ],
    lines: [
      ["旁白", "約好的這天，顧廷宇也到了錄音室。沈曜把耳機遞給{heroName}，自己和顧廷宇用喇叭一起聽。"],
      ["沈曜", "準備好了嗎？", "star_hero_listen_headphones"],
      [STAR_H, "好。"],
      [STAR_H, "（耳機裡先是鋼琴的殘響，然後是一個很輕、很輕的聲音。沒有歌詞，只有旋律。）"],
      [STAR_H, "（我的手指停在耳機上。）", "star_e14_childhood_memory"],
      [STAR_H, "（很小的時候，夜裡。有人坐在床邊，輕輕地哼著這一段。我記得那雙手的溫度，和那段沒有歌詞的哼唱。）"],
      ["沈曜", "妳怎麼了？", "star_cg_familiar_melody"],
      [STAR_H, "這段旋律……我小時候聽過。"],
      ["沈曜", "妳確定？"],
      [STAR_H, "不確定。可是我一直記得，睡著之前，有人這樣哼著。"],
      ["顧廷宇", "先不要下結論。盒子裡還有幾行手寫的附註，我正在確認是誰寫的。"],
      [STAR_H, "（我點點頭。可是心裡有個問題，已經停不下來。）"],
      [STAR_H, "（雜誌上的那個名字。那張褪色的照片。還有床邊的這段哼唱。）"],
      [STAR_H, "（……媽媽，是妳嗎？）"]
    ],
    choices: [
      { text: "請他們給我一點時間，我想先回家一趟", effects: { stress: 3 }, affection: { shenYao: 2 }, result: "沈曜把耳機收好：「去吧。想聽的時候，我隨時在。」" },
      { text: "再聽一次，把這段旋律記起來", effects: { singing: 2, stress: 4 }, affection: { guTingYu: 2 }, result: "沈曜重新播放。這一次，你把每一個轉音都記在心裡。" }
    ]
  },
  {
    id: "star_e15_letter_to_future", no: "E15", title: "寫給未來的妳", bg: "oldhome", gap: 2, prereq: ["star_e14_last_vocalise"],
    needFlags: ["star_tail_heard"], needMet: ["shenYao", "guTingYu"], setFlags: ["star_truth_revealed"], clue: "star_clue_truth",
    cgs: [
      { id: "star_e15_mother_piano", type: "portrait", desc: "年輕的母親坐在鋼琴前彈琴（回憶）" },
      { id: "star_e15_mother_writing_song", type: "portrait", desc: "母親在筆記本上寫歌詞（回憶）" },
      { id: "star_e15_mother_and_baby", type: "portrait", desc: "母親抱著嬰兒（回憶）" },
      { id: "star_hero_notebook_calm", type: "portrait", desc: "雨澄抱著媽媽的筆記本（個人圖）" },
      { id: "star_hero_notebook_tears", type: "portrait", desc: "雨澄抱著筆記本流淚（個人圖）" }
    ],
    lines: [
      ["旁白", "{heroName}回了一趟老家。媽媽很早就過世了，是阿姨，也就是媽媽的妹妹，把她帶大的。", "bg:oldhome"],
      ["旁白", "晚飯後，兩個人一起洗碗。{heroName}不知不覺，哼起了那段沒有歌詞的旋律。"],
      ["旁白", "阿姨手上的盤子，停在水龍頭下面。"],
      ["阿姨", "……這一段，妳還記得啊。"],
      [STAR_H, "阿姨，妳也聽過？"],
      ["阿姨", "怎麼會沒聽過。妳小時候不肯睡，妳媽媽就坐在床邊，哼這個給妳聽。"],
      [STAR_H, "（真的是她。）"],
      [STAR_H, "我在公司錄了一首歌，叫《未完成的星光》。這段旋律，就在當年的錄音裡面。"],
      [STAR_H, "我還看到一本舊雜誌，詞曲創作那一欄，寫著媽媽的名字。"],
      [STAR_H, "阿姨，那首歌……是媽媽寫的嗎？"],
      ["旁白", "阿姨把水關掉，過了很久才開口。"],
      ["阿姨", "是她寫的。她年輕的時候，最想做的事，就是寫歌。"],
      [STAR_H, "那為什麼，妳們都沒有告訴過我？"],
      ["阿姨", "因為那首歌，後來變成了她最難過的事。"],
      ["阿姨", "外面的人說，她是靠關係才拿到機會的。公司要她簽一份聲明，承認這些話。她不肯，歌就被停掉了。"],
      ["阿姨", "從那之後，她再也沒有寫過歌。只有哄妳睡覺的時候，才會哼這一段。"],
      ["旁白", "阿姨擦乾手，走進房間，抱出一個舊餅乾鐵盒。裡面放著一本小小的筆記本。"],
      [STAR_H, "這是媽媽的？我從來沒有看過。"],
      ["阿姨", "是我收起來的。她生病的時候，把這個交給我，要我先不要告訴妳。"],
      ["阿姨", "她說：「不要讓她覺得，媽媽這輩子過得很委屈。等她哪一天自己問起這首歌，再拿給她。」"],
      ["阿姨", "妳進演藝圈那天，我把盒子拿出來，又放了回去。看妳那麼開心，我實在說不出口。"],
      ["阿姨", "對不起，讓妳一個人查了這麼久。"],
      ["旁白", "{heroName}搖搖頭，抱住了阿姨。"],
      [STAR_H, "謝謝妳，幫我們保管了這麼久。"],
      ["阿姨", "還有，最後一頁是摺起來的。她說，要等妳聽過那首歌，再打開。"],
      [STAR_H, "（那天晚上，我坐在小時候的床邊，翻開了筆記本。一頁一頁，都是媽媽寫的旋律。）", "star_e15_mother_writing_song"],
      [STAR_H, "（捺的最後，輕輕往上勾，和那張便條紙上的字一樣。難怪我覺得眼熟。相簿後面，她寫我名字的時候，也是這樣。）"],
      ["筆記本", "「第一次正式唱的時候，我想穿一件簡單的白色洋裝。燈光不要太強，我想看清楚台下的人。」"],
      ["筆記本", "「希望到了副歌，大家可以跟著一起唱。」"],
      [STAR_H, "（這些事，她一件都沒有等到。）"],
      ["筆記本", "「今天又寫到忘了吃飯。妳在肚子裡踢了我一下，好像在說，媽媽，我餓了。」", "star_e15_mother_piano"],
      [STAR_H, "（……原來她寫這首歌的時候，我已經在她的肚子裡了。）"],
      [STAR_H, "（最後一頁，真的摺起來了。上面寫著：「聽完再看。」）"],
      ["旁白", "隔天，{heroName}帶著筆記本來到錄音室。沈曜和顧廷宇都在。", "bg:training"],
      ["顧廷宇", "（把筆記本和 Demo 盒裡的附註放在一起）字跡一樣。這幾行附註，是妳母親寫的。", "off"],
      ["顧廷宇", "之前沒有先告訴妳，是因為我還不能確定。現在，這個應該交給妳。"],
      ["旁白", "{heroName}接過那張泛黃的紙。"],
      ["手寫附註", "「寫給還沒見面的妳：這一段沒有歌詞，因為我還不知道，妳會喜歡什麼樣的字。」"],
      ["手寫附註", "「給還在我肚子裡的小孩。」"],
      ["旁白", "沈曜沒有說話，只是把耳機遞給她，重新播放了最後那段清唱。"],
      [STAR_H, "（這段聲音，我聽過好多次。可是這一次，我知道是誰在唱，也知道她在唱給誰聽。）", "star_hero_notebook_calm"],
      [STAR_H, "（歌聲停了。我打開了最後一頁。）"],
      [STAR_H, "（上面的日期，是我出生後的第三天。）", "star_e15_mother_and_baby"],
      ["筆記本", "「終於見到妳了。妳哭得好大聲，可是我一哼這段旋律，妳就不哭了。」"],
      ["筆記本", "「原來，妳早就聽過了。」"],
      ["筆記本", "「大家都說這首歌沒有完成。可是沒關係，它已經被我最想給的那個人聽見了。」"],
      ["筆記本", "「如果有一天，妳也喜歡唱歌，就用妳喜歡的方式，把它唱完吧。」"],
      [STAR_H, "……媽媽。", "star_hero_notebook_tears"],
      [STAR_H, "我聽見了。"],
      ["沈曜", "今天不用談工作。", "off"],
      ["沈曜", "（把一杯溫水放在桌上）想哭就哭，我不看。"],
      [STAR_H, "（他說到做到，真的轉過身去。）"],
      ["旁白", "過了一陣子，{heroName}慢慢擦乾眼淚。一直站在旁邊的顧廷宇，這才開口。"],
      ["顧廷宇", "當年停掉這首歌，是我舅舅簽的字。他後悔，不代表他沒有責任。"],
      ["顧廷宇", "他說過，每一個決定，最後會由誰承擔。當年承擔的人，不是他。"],
      [STAR_H, "……是我媽媽。"],
      ["顧廷宇", "是。所以接下來的每一步，我都會先問過妳。"],
      ["旁白", "那天晚上，{heroName}打了一通電話回老家。", "bg:home"],
      [STAR_H, "阿姨，我聽到媽媽唱歌了。"],
      ["旁白", "電話那頭，安靜了很久。"],
      ["阿姨", "……好聽嗎？"],
      [STAR_H, "嗯。很好聽。"],
      ["阿姨", "那就好……那就好。"],
      ["旁白", "阿姨的聲音，一下子就啞了。"],
      ["阿姨", "我好久，好久沒有聽到她唱歌了。"],
      [STAR_H, "下次回家，我帶回去，我們一起聽。"],
      ["阿姨", "好……好。"],
      ["旁白", "說到這裡，兩個人都哭了。誰也沒有再說話，也沒有人捨得先掛電話。"],
      ["旁白", "過了很久，電話那頭，阿姨輕輕哼起了那段旋律。{heroName}擦著眼淚，也跟著哼了起來。"]
    ],
    fx: { effects: { stress: 6, singing: 2, wisdom: 2 }, affection: { shenYao: 3, guTingYu: 3 } }
  },
  {
    id: "star_e16_the_choice", no: "E16", title: "未完成的星光", bg: "training", gap: 2, prereq: ["star_e15_letter_to_future"],
    needFlags: ["star_truth_revealed"], needMet: ["shenYao", "guTingYu"], setFlags: [],
    cgs: [
      { id: "star_e16_original_song_cover", type: "portrait", desc: "原始 Demo 的封面" },
      { id: "star_e16_final_ending", type: "portrait", desc: "最終歌曲封面或正式作品視覺" },
      { id: "star_e16_stage_white_dress", type: "portrait", desc: "雨澄穿白色洋裝在舞台上唱歌" }
    ],
    lines: [
      ["旁白", "所有的資料，終於都對上了。{heroName}、顧廷宇和沈曜，在錄音室裡坐了下來。"],
      ["顧廷宇", "現在有兩條路，兩條都合法，也都合理。", "off"],
      ["顧廷宇", "第一條，用原始創作者的身分，把這首歌重新整理、處理權利，讓作品恢復原本的署名。", "star_e16_original_song_cover"],
      ["顧廷宇", "第二條，先把風險和合規的事情處理好，低調承接作品的後續。原始 Demo 和筆記都保留，不急著對外說。"],
      [STAR_H, "公開的話，我媽媽的名字——"],
      ["顧廷宇", "不是單純把所有私人資料公開。是在尊重她的意願，也走完合法程序的前提下，讓署名回到它該在的位置。"],
      ["沈曜", "不管選哪一條，錄音我都會做到最好。這首歌，我不會再讓人改掉。", "off"],
      ["顧廷宇", "這不是對或錯的選擇。妳想怎麼把這首歌留下來，由妳決定。"]
    ],
    choices: [
      { text: "讓原本的聲音被聽見", action: "end_original", effects: { fame: 6, singing: 3, stress: -10 }, affection: { shenYao: 4, guTingYu: 4 },
        result: "你想起媽媽在筆記本裡寫的，希望到了副歌，大家可以一起唱。顧廷宇點頭：「那我們就用最慎重的方式，讓這首歌用它原本的名字被聽見。」" },
      { text: "先把該守住的事情守好", action: "end_steady", effects: { wisdom: 4, charm: 2, stress: -10 }, affection: { shenYao: 4, guTingYu: 4 },
        result: "你把筆記本輕輕闔上。顧廷宇說：「好。Demo 和筆記我會保管好，等到合適的時候再說。」" }
    ]
  }
];

STAR_EVENTS.forEach((e) => { const u = new Set(); e.cgs = e.cgs.filter((c) => !u.has(c.id) && u.add(c.id)); });

const STAR_ENDINGS = {
  star_ending_original: {
    lines: [
      ["顧廷宇", "（過了幾個月，一份新的署名文件放在你面前）原始創作者的欄位，已經補回去了。", "off"],
      ["沈曜", "正式版本我保留了原始編排，只動了必要的混音。尾端那段清唱，也留下來了。"],
      [STAR_H, "（歌發行以後，有人在留言裡說，每天睡前都會聽。也有人說，她把這首歌唱給孩子聽。）", "bg:home"],
      [STAR_H, "（半年後，我辦了一場小小的演唱會。最後一首歌，我換上一件簡單的白色洋裝，走上舞台。）", "star_e16_stage_white_dress"],
      [STAR_H, "（燈光很柔和，我看得清楚台下的每一個人。）"],
      [STAR_H, "（唱到副歌的時候，有人跟著我，一起唱了起來。一個，兩個，然後是所有的人。）"],
      [STAR_H, "（媽媽，妳等的那一天，我替妳看到了。）"],
      [STAR_H, "（妳寫的歌，終於被聽見了。）"]
    ]
  },
  star_ending_steady: {
    lines: [
      ["顧廷宇", "（把一份封存清單推到你面前）Demo、筆記和權利文件都保管好了。需要的時候，隨時可以打開。", "off"],
      ["沈曜", "正式錄音我照原始編排做了。先不對外說明來源，但這首歌的每一個音，都是它原本的樣子。"],
      [STAR_H, "（作品低調地上架了。沒有宣傳，也沒有故事，只有一首歌。）", "bg:home"],
      [STAR_H, "（等我準備好了，我會告訴所有人，這首歌是誰寫的。）"]
    ]
  }
};

const STAR_BAO_CHATS = [
  {
    id: "star_bao_chat_1", flag: "bao_star_chat_1", need: null, req: "star_old_record_seen", sets: ["bao_star_chat_1"],
    topic: "【關於《未完成的星光》】你聽過這首歌嗎？",
    lines: [
      ["{heroName}", "阿寶，你有沒有聽過《未完成的星光》？"],
      ["阿寶", "《未完成的星光》……聽起來有點耳熟。"],
      ["{heroName}", "我最近接了公司的一項試唱通告，唱的就是這首。"],
      ["阿寶", "喔，我好像以前看過相關報導。不過年代很久了，細節我記不太清楚。"],
      ["{heroName}", "是新聞嗎？"],
      ["阿寶", "應該是娛樂版吧。我回去翻翻舊資料，有發現再跟妳說。"],
      ["{heroName}", "麻煩你了。"],
      ["阿寶", "別這麼嚴肅啦，我只是手癢想翻舊報導而已。"],
      ["{heroName}", "（雜誌上的那個名字，到了嘴邊，還是沒有說出口。）"]
    ],
    affectionGain: 3, stressChange: -1
  },
  {
    id: "star_bao_chat_2", flag: "bao_star_chat_2", need: "bao_star_chat_1", req: "star_old_record_seen", sets: ["bao_star_chat_2"],
    topic: "【關於《未完成的星光》】以前的音樂企劃",
    lines: [
      ["阿寶", "我找了一些零碎的報導。"],
      ["{heroName}", "有什麼收穫嗎？"],
      ["阿寶", "當年有個新人創作歌手，參加過一個音樂企劃。後來企劃中途停了，沒有正式發行。"],
      ["{heroName}", "那位創作歌手……報導有寫名字嗎？"],
      ["阿寶", "沒有，只寫了「新人Ａ」。那個年代的娛樂版，最愛用代號。"],
      ["{heroName}", "這樣啊。那企劃為什麼會停？"],
      ["阿寶", "報導沒寫得很清楚。那時候還傳過一些私人關係的新聞，不過……"],
      ["{heroName}", "不過？"],
      ["阿寶", "那種新聞，十則有九則是亂寫的。我不敢說哪一則是真的。"],
      ["{heroName}", "所以你覺得，那不是真的？"],
      ["阿寶", "我只是提醒妳，看到什麼都先別全信。資訊還不完整的時候，最容易自己嚇自己。"]
    ],
    affectionGain: 3, stressChange: 0
  },
  {
    id: "star_bao_chat_3", flag: "bao_star_chat_3", need: "bao_star_chat_2", req: "star_old_record_seen", sets: ["bao_star_chat_3", "star_event06_unlocked"],
    topic: "【關於《未完成的星光》】你真的想知道？",
    lines: [
      ["阿寶", "我問妳一個問題。"],
      ["{heroName}", "什麼問題？"],
      ["阿寶", "妳是真的對這首歌有興趣，還是對當年那個人有興趣？"],
      ["{heroName}", "……兩個都有。我在舊雜誌上，看到了一個很在意的名字。"],
      ["{heroName}", "也許只是巧合。但我想弄清楚，她和這首歌，發生過什麼事。"],
      ["阿寶", "（沉默了一下）……好吧。"],
      ["阿寶", "那就找個時間見面吧。有些東西，我不太想在電話裡講。"],
      ["{heroName}", "約哪裡？"],
      ["阿寶", "商店街。那邊有間老唱片行，我們在那邊碰頭。"]
    ],
    affectionGain: 4, stressChange: 0
  }
];

// E05：阿寶三段訊息聊天，依序自動觸發（E04 → E05-A → E05-B → E05-C → E06），每次相隔 2 週
(function addStarE05() {
  const ids = ["star_e05a_heard_the_song", "star_e05b_old_project", "star_e05c_do_you_want_to_know"];
  const nos = ["E05-A", "E05-B", "E05-C"];
  const prev = ["star_e04_bookshelf"].concat(ids);
  const intro = ["{heroName}撥了通電話給阿寶。", "{heroName}又撥了通電話給阿寶，想問問他後來查到了什麼。", "{heroName}撥通電話給阿寶，想知道他手上到底有些什麼。"];
  const outro = ["{heroName}掛上電話，心裡還想著那首歌，和那個名字。", "通話結束，{heroName}把阿寶說的話一字一句記在心裡。", "電話掛斷後，{heroName}看著手機，她把週末空出來，準備去商店街赴約。"];
  const evs = STAR_BAO_CHATS.map((c, i) => ({
    id: ids[i], no: nos[i], title: c.topic.replace(/^【[^】]*】/, ""), bg: "home", call: true, gap: 2, prereq: [prev[i]],
    needFlags: [], setFlags: c.sets.slice(), cgs: [], choices: [],
    lines: [["旁白", intro[i]]].concat(c.lines, [["旁白", outro[i]]])
  }));
  const at = STAR_EVENTS.findIndex((e) => e.id === "star_e06_old_street");
  STAR_EVENTS.splice(at, 0, ...evs);
})();

// 工作紀錄用的狀態文字（依旗標推算）
const STAR_PROJECT_NOTE = "本企劃涉及歷史創作資料及權利歸屬確認，正式後製與發行暫緩。";
/* =====================================================================
 * 【整合接線】主線懸疑《未完成的星光》
 *   - 通告：W10 起固定放在訓練中心「即將通告」，不會過期；接下後才進「已承接」
 *   - 試唱錄音完成 ≠ 專案結案；企劃權利確認、正式後製與發行是獨立狀態（STAR 狀態紀錄）
 *   - 事件 E01～E16：每週最多 1 個、依旗標與間隔週數依序觸發；與感情線門檻互相獨立
 *   - CG：每個事件獨立檔案（assets/cg/star-project/），缺圖時顯示「事件 CG 預留中」佔位
 *   - 存檔相容：state.star 惰性建立；舊存檔不重置，缺值一律補預設
 * ===================================================================== */
const STAR_CG_INDEX = {};
STAR_EVENTS.forEach((ev) => (ev.cgs || []).forEach((c) => { STAR_CG_INDEX[c.id] = { ...c, eventNo: ev.no, eventTitle: ev.title, ext: ".png" }; }));
Object.values(STAR_ENDINGS); // 結局共用 E16 的 CG 清單

const STAR_PROJECT = {
  id: STAR_PROJECT_ID, jobType: "music", location: "training", short: "星光", icon: "🌟", bg: "training", mood: "idle",
  name: "【音樂企劃】《未完成的星光》試唱與錄音", starred: true, starBadge: "★ 主線懸疑", noGrade: true,   // 企劃尚未公開，不打殺青評價
  wrapCgTitle: "《未完成的星光》錄音完成！", wrapCgCaption: "最後一軌收好了。摘下耳機的那一刻，{heroName} 忽然有點捨不得離開錄音室。",   // 殺青照每支通告都有，這支也不例外
  totalDays: 30, daysPerWeek: { min: 1, max: 2, default: 2 },
  req: {},
  dayMoney: 500, finalMoney: 8000, dayEffects: { stress: 3 },
  milestones: [
    { day: 10, effects: { singing: 2 }, text: "試唱階段完成。沈曜在控制室沒有多說什麼，只是把這一軌存了兩份。" },
    { day: 20, effects: { singing: 2 }, text: "正式錄音進入後半段，沈曜把進度表重新排了一遍。" }
  ],
  completion: { effects: { singing: 4, fame: 3, wisdom: 2 }, affection: {}, masterpiece: "《未完成的星光》試唱與錄音工作（企劃待權利確認）" },
  desc: "公司音樂企劃《未完成的星光》的試唱與錄音工作，製作人是沈曜。",
  dayLines: ["{heroName} 戴上耳機，一遍一遍地唱著那段沒有完成的旋律。", "沈曜在控制室記下每一軌的細節，偶爾停下來看著譜。", "錄音室裡很安靜，只剩下鋼琴聲與呼吸聲。", "沈曜隔著玻璃比了個手勢：『換氣，再早半拍。』", "這一遍的副歌，終於有了一點不一樣的味道。", "沈曜只說了一句：『今天先到這裡。』"]
};
if (!PROJECTS_DATA.some((p) => p.id === STAR_PROJECT_ID)) PROJECTS_DATA.push(STAR_PROJECT);

/* ---------- 狀態（惰性建立，舊存檔安全） ---------- */
function starS(s) {
  const st = s || state;
  if (!st) return { flags: {}, done: [] };
  if (!st.star || typeof st.star !== "object") st.star = {};
  st.star.v = st.star.v || 1;
  if (!st.star.flags || typeof st.star.flags !== "object") st.star.flags = {};
  if (!Array.isArray(st.star.done)) st.star.done = [];
  if (typeof st.star.lastWeek !== "number") st.star.lastWeek = -99;
  if (st.star.flags.gu_tingyu_old_archive_investigating && st.star.done.includes("star_e07_photo_crossing") && !st.star.done.includes("star_e07b_photo_to_gu")) st.star.done.push("star_e07b_photo_to_gu");   // 舊存檔：顧廷宇那段以前併在 E07 裡，已經看過
  return st.star;
}
function starHas(f) { return Boolean(starS().flags[f]); }
function starSetFlag(f) { if (f) starS().flags[f] = true; }
function starHasAll(list) { return (list || []).every(starHas); }
function starProjectDone() { return (state.completedProjects || []).some((c) => c.id === STAR_PROJECT_ID); }
function starAccepted() { return starHas("star_project_accepted") || Boolean(getActive(STAR_PROJECT_ID)) || starProjectDone(); }

// 舊存檔／新存檔共用：確保 star 欄位、清掉已移除的舊線索 id
const _starNormalize = window.normalizeProgressState;
window.normalizeProgressState = function (s) {
  const r = _starNormalize ? _starNormalize(s) : s;
  starS(s);
  if (Array.isArray(s.clues)) { const ok = new Set(CLUES_DATA.map((c) => c.id)); s.clues = s.clues.filter((c) => ok.has(c)); }
  if (getActive && s === state && (s.activeProjects || []).some((a) => a.id === STAR_PROJECT_ID)) starSetFlag("star_project_accepted");
  return r;
};

/* ---------- 通告：固定放在訓練中心「即將通告」 ---------- */
const _starMonthly = window.monthlyJobsAt;
window.monthlyJobsAt = function (loc) {
  return _starMonthly(loc).filter((p) => p.id !== STAR_PROJECT_ID);   // 通告由 E01 信件邀約觸發，不放在訓練中心列表
};

function starDoAccept() {
  const p = getProject(STAR_PROJECT_ID);
  if (getActive(STAR_PROJECT_ID) || starProjectDone()) return { ok: true };
  // 一定接得下：每週排程不夠時，從天數最多的其他通告挪出天數（不低於各通告的最少天數）
  const want = p.daysPerWeek.default;
  let adjusted = false;
  while (7 - weeklyDaysTotal() < want) {
    const cand = (state.activeProjects || []).map((a) => ({ a, min: (getProject(a.id) || { daysPerWeek: { min: 1 } }).daysPerWeek.min || 1 }))
      .filter((x) => x.a.daysPerWeek > x.min).sort((x, y) => y.a.daysPerWeek - x.a.daysPerWeek)[0];
    if (!cand) break;
    cand.a.daysPerWeek -= 1; adjusted = true;
  }
  const n = Math.max(1, Math.min(want, 7 - weeklyDaysTotal()));
  state.activeProjects.push({ id: STAR_PROJECT_ID, completedDays: 0, daysPerWeek: n, acceptedWeek: state.week });
  starSetFlag("star_project_accepted"); starS().acceptedWeek = state.week;
  autoScheduleProjects(); saveGame(false); renderTopBar();
  return { ok: true, note: adjusted ? "（行程較滿，其他通告的每週天數已自動調降，讓錄音排得進去。）" : "" };
}
const _starAccept = window.acceptProject;
window.acceptProject = function (id) {
  _starAccept(id);
  if (id !== STAR_PROJECT_ID || !getActive(STAR_PROJECT_ID)) return;
  starSetFlag("star_project_accepted"); starS().acceptedWeek = starS().acceptedWeek || state.week;
  const q = activeDialogueQueue;
  if (q && q.lines && q.lines.length) { const l = q.lines[q.lines.length - 1]; l.text = String(l.text).replace(/預估 (\d+) 週殺青/, "預估 $1 週完成試唱與錄音"); }
  saveGame(false);
};

/* ---------- 工作紀錄（通告／試唱錄音／Demo 核對／權利／後製／發行分開記） ---------- */
function starStatus() {
  const ap = getActive(STAR_PROJECT_ID), done = starProjectDone(), days = ap ? ap.completedDays : (done ? STAR_PROJECT.totalDays : 0);
  const acc = starAccepted();
  const orig = starHas("star_ending_original"), steady = starHas("star_ending_steady"), ended = orig || steady;
  const rows = [
    ["通告狀態", acc ? "已承接" : "待接通告"],
    ["試唱錄音", days >= 10 ? "已完成" : acc ? "進行中" : "尚未開始"],
    ["正式錄音", done ? "已完成" : acc && days >= 10 ? "進行中" : "尚未開始"],
    ["原始 Demo 核對", starHas("star_demo_restored") ? "已確認" : starHas("star_archive_box_opened") ? "核對中" : "待確認"],
    ["創作者權利", ended ? (orig ? "已處理（恢復原始署名）" : "已妥善保管") : starHas("star_truth_revealed") ? "待決定" : done ? "處理中" : "待確認"],
    ["正式後製", ended ? "已完成" : "暫緩"],
    ["正式發行", orig ? "已發行（原始署名）" : steady ? "低調上架" : "尚未完成"]
  ];
  return { rows, note: ended ? "" : STAR_PROJECT_NOTE };
}
function starStatusHtml() {
  const s = starStatus();
  return `<div class="interact-card"><div class="interact-card-top"><span>🌟 《未完成的星光》工作紀錄</span></div>` +
    s.rows.map(([k, v]) => `<div class="nb-line"><span>${k}</span><b>${v}</b></div>`).join("") +
    (s.note ? `<div class="interact-card-desc">${s.note}</div>` : "") + `</div>`;
}
const _starCard = window.projCardHtml;
window.projCardHtml = function (p) {
  if (!p || p.id !== STAR_PROJECT_ID) return _starCard(p);
  if (starProjectDone()) return starStatusHtml();
  if (getActive(p.id)) return _starCard(p) + starStatusHtml();
  return `<div class="interact-card-desc">📌 待接通告・不會過期，想接的時候隨時可以回來。</div>` + _starCard(p);
};
const _starSummary = window.projSummaryHtml;
window.projSummaryHtml = function () {
  const html = _starSummary();
  if (!starAccepted() || !starProjectDone()) return html;
  return html.replace(/^<div class="interact-card-desc">目前沒有進行中的通告[^<]*<\/div>/, "") + starStatusHtml();
};
const _starNb = window.nbPageHtml;
window.nbPageHtml = function (t) {
  const h = _starNb(t);
  return t === "works" && starAccepted() ? starStatusHtml() + h : h;
};

// 完成錄音只代表「雨澄的工作完成」，不是整個企劃殺青
const _starFinishWeek = window.finishWeekRunner;
window.finishWeekRunner = function () {
  try {
    const rs = runnerState;
    rs.wraps = (rs.wraps || []).map((w) => {
      if (!String(w).includes("未完成的星光")) return w;
      const pay = String(w).split("\n")[1] || "";
      return `🌟《未完成的星光》{heroName}的試唱與錄音工作已完成！\n${pay}\n（企劃本身仍待權利確認，並未結案）`;
    });
  } catch (e) { /* 不影響週結算 */ }
  return _starFinishWeek();
};

// 舊存檔：以前這支沒有殺青照，補進相簿
const _starLoad = window.loadGame;
window.loadGame = function () {
  const r = _starLoad.apply(this, arguments), d = (state.completedProjects || []).find((c) => c.id === STAR_PROJECT_ID);
  if (d && !state.unlockedWrapCgs.some((c) => c.id === d.id)) state.unlockedWrapCgs.push({ id: d.id, type: "music", name: d.name, week: d.week });
  return r;
};

/* ---------- 聊天（阿寶 3 段，依序解鎖） ---------- */
// 阿寶的三段《未完成的星光》聊天已改為事件 E05-A/B/C 自動觸發，不再出現在聊天選項

/* ---------- 顧廷宇專屬聊天：關於舊案（E04 之後解鎖，非主線必要條件） ---------- */
(function addGuOldCaseChat() {
  CHAT_TOPICS_DATA.guTingYu = CHAT_TOPICS_DATA.guTingYu || [];
  if (CHAT_TOPICS_DATA.guTingYu.some((t) => t.id === "star_gu_chat_oldcase")) return;
  const H = "{heroName}", G = "顧廷宇", SY = "系統";
  const lines = [
    [H, "顧總，公司以前是不是也做過一個企劃，叫《未完成的星光》？"],
    [G, "妳從哪裡知道的？"],
    [H, "我在資料區看到一本舊雜誌，上面有介紹。寫說後來中止了。"],
    [SY, "顧廷宇思考了一下。"],
    [G, "那是很久以前的案子了，當時我還沒有接手公司。"],
    [G, "我只在舅舅留下來的清冊上，看過這個企劃的名字。"],
    [H, "所以你也不知道，當年為什麼會停？"],
    [G, "目前知道的並不完整。"],
    [H, "（雜誌上的那個名字，我猶豫了一下，還是沒有說。）"],
    [G, "如果妳之後找到什麼，可以拿來給我看。我也會留意。"],
    [G, "但在確認之前，最好不要只憑一頁舊雜誌，就做出判斷。"]
  ];
  CHAT_TOPICS_DATA.guTingYu.push({
    id: "star_gu_chat_oldcase", minAffection: 0, topic: "【關於《未完成的星光》】公司以前的企劃",
    starReq: "star_old_record_seen", starUntil: "gu_tingyu_old_archive_investigating", starSet: ["gu_star_oldcase_chat"],
    lines: lines.map(([speaker, text]) => ({ speaker, text })), affectionGain: 3, stressChange: 0
  });
})();
window.starChatState = function (t) {
  if (!t || !t.starSet) return "ok";
  if (t.starSet.every(starHas)) return "done";
  if (t.starReq && !starHas(t.starReq)) return "hidden";
  if (t.starUntil && starHas(t.starUntil)) return "hidden";
  if (t.starNeed && !starHas(t.starNeed)) return "hidden";
  return "ok";
};
window.starChatDone = function (t) { if (t && t.starSet) { t.starSet.forEach(starSetFlag); saveGame(false); } };

/* ---------- CG 顯示：獨立檔案＋缺圖佔位 ---------- */
function starCgPlaceholderHtml(def) {
  const r = String(STAR_CG_RATIO[def.type] || "9/16").split("/"), w = Number(r[0]) * 60, h = Number(r[1]) * 60;
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cx = w / 2, fs = Math.max(9, Math.round(Math.min(w, h) / 18));
  const maxc = Math.max(8, Math.floor(w / (fs * 1.15)) - 2), cut = (t) => (t.length > maxc ? t.slice(0, maxc - 1) + "…" : t);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="事件 CG 預留中">
    <defs><linearGradient id="starph" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b2a22"/><stop offset="1" stop-color="#1b120e"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#starph)"/><rect x="8" y="8" width="${w - 16}" height="${h - 16}" fill="none" stroke="#e8c98a" stroke-width="2" stroke-dasharray="10 8" rx="14"/>
    <text x="${cx}" y="${h * 0.34}" text-anchor="middle" font-size="${fs * 2.2}" fill="#e8c98a">🌟</text>
    <text x="${cx}" y="${h * 0.46}" text-anchor="middle" font-size="${fs * 1.5}" fill="#fff4dc" font-weight="bold">事件 CG 預留中</text>
    <text x="${cx}" y="${h * 0.54}" text-anchor="middle" font-size="${fs * 1.1}" fill="#f1dcb0">${esc(cut(def.eventNo + "｜" + def.eventTitle))}</text>
    <text x="${cx}" y="${h * 0.61}" text-anchor="middle" font-size="${fs}" fill="#d9c49a">${esc(cut((STAR_CG_TYPE_LABEL[def.type] || "") + "：" + (def.type === "scene" ? "場景背景" : def.desc)))}</text>
    <text x="${cx}" y="${h * 0.70}" text-anchor="middle" font-size="${fs * 0.85}" fill="#bfa97f">${esc(def.id)}${esc(def.ext)}</text>
  </svg>`;
}
// 收起「全螢幕看圖」時一併離開全螢幕，否則對話框和按鈕都看不到，會卡住
function starZoomHide() {
  const z = byId("cg-zoom"); if (z) z.style.display = "none";
  cgState.full = false; byId("cg-stage").classList.remove("full");
}
const starCgMissing = new Set();   // 確認過沒有圖片的 CG，不再重複嘗試下載
let starImgOn = false;   // 目前是否有 CG 圖片顯示中
function starCgShow(id, speaker) {
  const def = STAR_CG_INDEX[id], img = byId("cg-img"), ph = byId("cg-ph");
  if (!def || !img || !ph) return;
  if (cgState.starCur === id) return;
  cgState.starCur = id; cgState.starFail = null; starImgOn = false;
  const showPh = () => { starImgOn = false; img.style.display = "none"; ph.hidden = true; ph.innerHTML = ""; starZoomHide(); starPortraitFor(speaker); };   // 缺圖：改用說話者立繪
  ph.hidden = true; ph.innerHTML = "";
  const sure = STAR_CG_READY.has(id);
  if (!sure || starCgMissing.has(id)) { cgState.starFail = id; showPh(); return; }   // 還沒有圖檔：直接用立繪，不先試著下載
  const exts = sure ? [".jpg", ".jpg", ".jpg", ".jpg", ".jpg"] : [".jpg", ".png", ".webp"];   // 確定有的圖：載入失敗就重試
  let k = 0;
  const tryNext = () => {
    if (cgState.starCur !== id) return;
    if (k >= exts.length) { if (!sure) starCgMissing.add(id); cgState.starFail = id; showPh(); return; }
    const url = STAR_CG_DIR + id + exts[k++];
    const t = new Image();
    t.onload = () => { if (cgState.starCur !== id) return; starImgOn = true; if (!(activeDialogueQueue || {}).memoir) cgStarShown(); starPortraitHide(); ph.hidden = true; img.style.display = ""; const z = byId("cg-zoom"); if (z) z.style.display = ""; img.src = url; img.style.aspectRatio = ""; starRestartFade(img); };
    t.onerror = () => (sure ? setTimeout(tryNext, 400 * k) : tryNext()); t.src = url;
  };
  tryNext();
}
window.starCgLoading = () => Boolean(cgState.starCur && !starImgOn && cgState.starFail !== cgState.starCur && STAR_CG_READY.has(cgState.starCur));
function starRestartFade(el) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
function starPortraitShow(src, key) {
  const img = byId("cg-img"), ph = byId("cg-ph"), por = byId("cg-portrait");
  if (!img || !por || !src) return;
  cgState.starCur = null; starImgOn = false; img.style.display = "none"; if (ph) ph.hidden = true;
  if (por.getAttribute("data-key") !== key) { por.src = src; por.setAttribute("data-key", key); }
  por.onerror = () => { por.hidden = true; };
  por.hidden = false; starRestartFade(por);
}
function starPortraitHide() {
  const por = byId("cg-portrait"); if (por) por.hidden = true;
}
// 依說話者顯示立繪：阿寶／沈曜／顧廷宇／林茉莉用各自立繪；女主角說話、內心話、旁白都不放女主立繪
function starPortraitFor(speaker) {
  if (((activeDialogueQueue || {}).starEv || {}).call) return starPortraitHide();   // 講電話：兩邊都不放立繪
  const key = SPEAKER_CHAR[speaker];
  if (key) return starPortraitShow(ASSETS.characters[key], key);
  const only = ((activeDialogueQueue || {}).starEv || {}).noHero;   // 這個事件不放女主立繪：她說話時，對方留在畫面上
  if (only) return starPortraitShow(ASSETS.characters[only], only);
  const q = activeDialogueQueue || {}, L = (q.lines || []).map((l) => [l.speaker, l.text, l.cg]);   // 有其他角色的事件都不放女主立繪：她說話或旁白時，剛才說話的人留在畫面上（手機訊息裡的人不算在場）
  if (L.some((l) => SPEAKER_CHAR[l[0]])) { for (let i = Math.min(q.index, L.length - 1); i >= 0; i--) if (SPEAKER_CHAR[L[i][0]] && L[i][2] !== "phone") return starPortraitShow(ASSETS.characters[SPEAKER_CHAR[L[i][0]]], SPEAKER_CHAR[L[i][0]]); return starPortraitHide(); }
  starPortraitHide();
}
function starPhoneHide() { const ph = byId("cg-phone"); if (ph) ph.hidden = true; }
function starPhoneRender(q) {
  const ph = byId("cg-phone"), img = byId("cg-img"); if (!ph) return;
  const msgs = [];
  for (let k = q.index; k >= 0 && q.lines[k] && q.lines[k].cg === "phone"; k--) {
    const l = q.lines[k]; if (/^[（(]/.test(l.text)) continue;
    msgs.unshift({ me: l.speaker === "{heroName}" || l.speaker === state.heroName, who: l.speaker, text: l.text });
  }
  const other = (msgs.find((m) => !m.me) || {}).who || "訊息";
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  ph.innerHTML = `<div class="ph-head">💬 ${esc(other)}</div><div class="ph-list">` +
    msgs.slice(-7).map((m) => `<div class="ph-b ${m.me ? "me" : "them"}">${esc(m.text.replace(/\{heroName\}/g, state.heroName || ""))}</div>`).join("") + `</div>`;
  starPortraitHide(); cgState.starCur = null; starImgOn = false; if (img) img.style.display = "none";
  starZoomHide();
  ph.hidden = false;
}
const _starRender = window.renderDialogueStep;
window.renderDialogueStep = function () {
  try {
    const q = activeDialogueQueue;
    if (q && q.starEv && cgState.open && q.lines && q.lines[q.index]) {
      const line = q.lines[q.index];
      if (line.cg === "phone") starPhoneRender(q);                   // 手機訊息畫面
      else if (line.cg === "off") { starPhoneHide(); cgState.starCur = null; starImgOn = false; byId("cg-img").style.display = "none"; starZoomHide(); starPortraitFor(line.speaker); }   // 收起圖片，回到立繪
      else if (/^bg:/.test(line.cg || "") || (!line.cg && /^bg:/.test((q.lines.slice(0, q.index).reverse().find((l) => l.cg) || {}).cg || ""))) {   // 換場景、不放人物
        const b = ASSETS.backgrounds[(line.cg || q.lines.slice(0, q.index).reverse().find((l) => l.cg).cg).slice(3)]; starPhoneHide(); starPortraitHide(); cgState.starCur = null; starImgOn = false; byId("cg-img").style.display = "none"; starZoomHide();
        if (b) byId("cg-stage").style.backgroundImage = `url(${b.src})`; byId("cg-stage").classList.add("call");
      }
      else if (line.cg) { starPhoneHide(); starPortraitHide(); starCgShow(line.cg, line.speaker); }
      else if (starImgOn) { starPhoneHide(); starPortraitHide(); }                       // 延續目前顯示中的 CG
      else { starPhoneHide(); starPortraitFor(line.speaker); }
    }
  } catch (e) { /* CG 失敗不影響劇情 */ }
  return _starRender();
};

/* ---------- 事件播放與觸發 ---------- */
function starFinishEvent(ev, done) {
  const S = starS();
  (ev.setFlags || []).forEach(starSetFlag);
  if (ev.clue && !state.clues.includes(ev.clue)) state.clues.push(ev.clue);
  if (ev.fx) applyEffects(ev.fx.effects || {}, ev.fx.affection || {});
  S.lastWeek = state.week;
  starCountIfClosed();
  if (ev.id === "star_e01_notice" && !starAccepted()) { S.done = S.done.filter((x) => x !== ev.id); S.noticeRetryWeek = state.week + 4; }
  const end = () => { cgState.starCur = null; { const z = byId("cg-zoom"); if (z) z.style.display = ""; } closeCg(); renderTopBar(); saveGame(false); if (done) done(); };
  const endKey = starHas("star_ending_original") ? "star_ending_original" : starHas("star_ending_steady") ? "star_ending_steady" : null;
  if (ev.id === "star_e16_the_choice" && endKey) {
    showDialogue(STAR_ENDINGS[endKey].lines.map(([speaker, text, cg]) => ({ speaker, text, cg })), null, end, { hideFx: true });
    activeDialogueQueue.starEv = ev; renderDialogueStep();
    return;
  }
  end();
}
const starCall = (t, named) => { for (const [ch, a, b] of [["guTingYu", "顧總", "廷宇"], ["shenYao", "沈老師", "沈曜"]]) if (named.includes(ch)) t = t.split(a).join(b); return t; };   // 交往後改叫名字
function starStage(ev) {
  cgState.open = true; cgState.full = false; cgState.starCur = null; starImgOn = false;
  const bg = ASSETS.backgrounds[ev.bg], stage = byId("cg-stage");
  stage.style.backgroundImage = bg ? `url(${bg.src})` : "";
  stage.classList.toggle("call", Boolean(ev.call)); stage.classList.remove("full"); byId("cg-img").style.display = "none"; { starZoomHide(); } byId("cg-ph").hidden = true; starPhoneHide(); stage.hidden = false;
}
function starPlay(ev, done) {
  const S = starS();
  if (!S.done.includes(ev.id)) S.done.push(ev.id);
  state.seenEvents = state.seenEvents || []; state.seenEvents.push(ev.id);
  const named = ["guTingYu", "shenYao"].filter((c) => getRelationshipStage(state, c) === "dating");
  (S.log = S.log || {})[ev.id] = { w: state.week, n: named };   // 回憶錄用：第幾週、當時怎麼稱呼
  starStage(ev);
  const lines = ev.lines.map(([speaker, text, cg]) => ({ speaker, text: starCall(text, named), cg }));
  const choices = (ev.choices || []).map((c) => ({
    text: c.text, effects: c.effects || {}, affection: c.affection || {}, resultText: c.result,
    onPick: () => {
      if (c.action === "accept") { const r = starDoAccept(); if (!r.ok) return r.msg; if (r.note) return c.result + "\n" + r.note; }
      if (c.action === "end_original") starSetFlag("star_ending_original");
      if (c.action === "end_steady") starSetFlag("star_ending_steady");
      return c.result;
    }
  }));
  showDialogue(lines, choices.length ? choices : null, () => starFinishEvent(ev, done), { hideFx: true });
  activeDialogueQueue.starEv = ev;
  renderDialogueStep();
}
function starReady(ev) {
  const S = starS();
  if (S.done.includes(ev.id)) return false;
  if (state.week < (ev.minWeek || 0)) return false;
  if (!(ev.prereq || []).every((id) => S.done.includes(id))) return false;
  if (!starHasAll(ev.needFlags)) return false;
  if (S.lastWeek > 0 && state.week - S.lastWeek < Math.max(1, ev.gap || 0)) return false;
  if ((ev.needMet || []).some((c) => !isMetCharacter(c))) return false;
  if (ev.id === "star_e01_notice" && starAccepted()) { if (!S.done.includes(ev.id)) S.done.push(ev.id); return false; }   // 舊進度已承接者不再邀約
  if (ev.custom === "notice" && state.week < (S.noticeRetryWeek || 0)) return false;
  if (ev.minDays) { const ap = getActive(STAR_PROJECT_ID), d = starProjectDone() ? STAR_PROJECT.totalDays : (ap ? ap.completedDays : 0); if (d < ev.minDays) return false; }
  if (ev.custom === "recording_started") { const ap = getActive(STAR_PROJECT_ID); if (!(starProjectDone() || (ap && ap.completedDays >= 1))) return false; }
  if (ev.custom === "recording_finished" && !starProjectDone()) return false;
  return true;
}
function starPick() { return STAR_EVENTS.find(starReady) || null; }
function starTick(done) {
  if (state.ended || runnerState.running || activeDialogueQueue) return done();
  const ev = starPick();
  if (!ev) return done();
  starPlay(ev, done);
}
/* ---------- 入圍／得獎：結案前不計入 ---------- */
function starClosed() { return starHas("star_ending_original") || starHas("star_ending_steady"); }
window.starAwardHold = function (id) { return id === STAR_PROJECT_ID && !starClosed(); };
const _starOJC = window.onJobCompleted;
window.onJobCompleted = function (s, job, logs) {
  if (job && job.id === STAR_PROJECT_ID && !starClosed()) { starS().countPending = true; return; }   // 錄音完成但尚未結案：暫不累計作品數／成就
  return _starOJC(s, job, logs);
};
function starCountIfClosed() {
  const S = starS();
  if (S.countPending && starClosed()) {
    const cp = (state.completedProjects || []).find((c) => c.id === STAR_PROJECT_ID); if (cp) cp.pubWeek = state.week;   // 結案公開那一週才開始算獎項年度
    S.countPending = false; _starOJC(state, STAR_PROJECT, []); }
}
const _starAfterWeek = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  return _starAfterWeek(cgs, encs, dates, () => starTick(done));
};
window.STAR_DEBUG = { play: starPlay, setFlag: starSetFlag, starProjectDone, starStatusHtml, starS, starStatus, starPick, starReady, STAR_EVENTS, STAR_CG_INDEX };

/* 講電話的場景：沒有立繪，背景調亮一點，房間才看得清楚 */
{ const st = document.createElement("style"); st.textContent = "#cg-stage.call::before{background:rgba(10,5,3,.28)}"; document.head.appendChild(st); }
{ const f = window.closeCg; window.closeCg = function () { byId("cg-stage").classList.remove("call"); return f.apply(this, arguments); }; }
/* =====================================================================
 * 《未完成的星光》回憶錄：看過的舊案事件可以重看
 *   只重播台詞和圖：不加數值、不動劇情進度、不影響約會圖的出現頻率；當時選的選項照原樣播出
 *   還沒發生的事件不列標題，避免劇透
 * ===================================================================== */
{ const face = (ev) => {   // 封面：這段的第一張圖；沒有圖就用在場的人，電話用阿寶，再沒有就用場景
    const id = ev.lines.map((l) => l[2]).find((c) => STAR_CG_READY.has(c)); if (id) return [STAR_CG_DIR + id + ".jpg", "pic"];
    const k = ev.lines.map((l) => SPEAKER_CHAR[l[0]]).find(Boolean); return k ? [ASSETS.characters[k], "who"] : [(ASSETS.backgrounds[ev.bg] || {}).src || "", "pic"];
  };
  const endKey = () => (starHas("star_ending_original") ? "star_ending_original" : starHas("star_ending_steady") ? "star_ending_steady" : null);
  const list = () => STAR_EVENTS.filter((e) => starS().done.includes(e.id));
  const pickOf = (ev) => (ev.choices || []).find((c) => (c.action === "accept" && starAccepted()) || (c.action === "end_original" && endKey() === "star_ending_original") || (c.action === "end_steady" && endKey() === "star_ending_steady"));
  let box = null, top = 0, tab = "star";   // 分頁：star 舊案；其他分頁由 day_memoir.js 加進 StarMemoir.pages
  const close = () => { if (box) box.hidden = true; };
  function open(back) {
    const m = byId("menu-modal"); if (m) m.hidden = true;
    if (!box) { box = document.createElement("div"); box.id = "memoir-modal"; box.className = "modal-backdrop"; document.body.appendChild(box); }
    const L = list(), log = starS().log || {}, over = Boolean(endKey()), P = window.StarMemoir.pages, full = P.filter((x) => x.list().length);
    if (!back) { top = 0; tab = L.length || !full.length ? "star" : full[0].id; }
    const cur = P.find((x) => x.id === tab), bar = `<div class="mm-tabs">${[{ id: "star", name: "🌟 舊案", n: L.length }, ...P.map((x) => ({ id: x.id, name: x.name, n: x.list().length }))].map((x) => `<button data-tab="${x.id}" class="${x.id === tab ? "on" : ""}">${x.name}${x.n ? ` ${x.n}` : ""}</button>`).join("")}</div>`;
    const item = (id, src, k, title, sub) => `<button class="mm-item" data-id="${id}"><span class="mm-pic ${k}"><img src="${src}" alt="" loading="lazy"></span><span class="mm-txt"><b>${title}</b><small>${sub}</small></span><i>▶</i></button>`;
    box.innerHTML = `<div class="modal-box"><h3>📖 回憶錄</h3>${bar}${cur ? `<p class="mm-tip">${cur.list().length ? "點一下就能重看那天的事，也可以改選另一個回答。重看不會影響遊戲進度。" : cur.empty}</p><div class="mm-list">${cur.list().map((x, i, A) => (x.group && (!i || A[i - 1].group !== x.group) ? `<h4 class="mm-h">${x.group}</h4>` : "") + item(x.id, x.src, x.kind, x.title, x.sub)).join("")}</div>` : `<p class="mm-tip">${L.length ? "點一下就能重看那天的事。重看不會影響遊戲進度。" : "還沒有回憶。接下《未完成的星光》之後，發生過的事會收在這裡。"}</p>
      <div class="mm-list">${L.map((e) => { const [src, k] = face(e), w = log[e.id] && log[e.id].w; return item(e.id, src, k, e.title, `${e.call ? "📞 電話" : e.lines.some((l) => l[2] === "phone") ? "💬 訊息" : "📍 " + ({ training: "錄音室", office: "公司", street: "老商店街", home: "家裡", oldhome: "老家" }[e.bg] || "")}${w ? `・第 ${w} 週` : ""}`); }).join("")}</div>
      ${L.length ? `<p class="mm-tip">${over ? "🌟 這首歌的故事，已經完整了。" : "🔒 後面的故事還沒發生。"}</p>` : ""}`}
      <div class="mm-foot"><button data-x="1">關閉</button></div></div>`;
    box.onclick = (e) => { if (e.target === box || e.target.closest("[data-x]")) return close(); const b = e.target.closest(".mm-item"); if (b) return play(b.dataset.id); const t = e.target.closest("[data-tab]"); if (t) { tab = t.dataset.tab; top = 0; open(true); } };
    box.hidden = false; box.firstElementChild.scrollTop = top;
  }
  const quit = byId("memoir-quit") || document.createElement("button");
  quit.id = "memoir-quit"; quit.className = "ghost"; quit.textContent = "✕ 結束回憶"; quit.hidden = true; byId("cg-stage").appendChild(quit);
  function end() {
    if (window.ReadSkip) ReadSkip.stop(); activeDialogueQueue = null; quit.hidden = true; cgState.starCur = null; const z = byId("cg-zoom"); if (z) z.style.display = "";
    byId("cg-stage").classList.remove("full"); cgState.full = false; closeCg(); renderDialogueStep(); open(true);
  }
  quit.onclick = end;
  function play(id) {
    const day = window.StarMemoir.pages.flatMap((x) => x.list()).find((x) => x.id === id), ev = day || list().find((e) => e.id === id); if (!ev) return;
    if (activeDialogueQueue || cgState.open || runnerState.running || (day && locState.open)) { box.querySelector(".mm-tip").textContent = "先把現在的對話看完，再來重看回憶。"; box.firstElementChild.scrollTop = 0; return; }
    if (box) top = box.firstElementChild.scrollTop; close();
    if (day) { day.play(() => open(true)); return; }
    const named = ((starS().log || {})[id] || {}).n || [], c = pickOf(ev), ek = id === "star_e16_the_choice" ? endKey() : null;
    const src = ev.lines.concat(c ? [["旁白", `當時的選擇：${c.text}`], ["旁白", c.result]] : [], ek ? STAR_ENDINGS[ek].lines : []);
    starStage(ev); quit.hidden = false;
    showDialogue(src.map(([speaker, text, cg]) => ({ speaker, text: starCall(text, named), cg })), null, end, { hideFx: true });
    Object.assign(activeDialogueQueue, { starEv: ev, memoir: true }); renderDialogueStep();
  }
  window.StarMemoir = { open: () => open(), close, play, list, pages: [] };
  const st = document.createElement("style"); st.textContent = `#memoir-modal .mm-tip{font-size:13px;color:var(--muted);margin:4px 0 10px;line-height:1.6}
#memoir-modal .mm-h{margin:8px 0 0;font-size:15px}
#memoir-modal .mm-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#memoir-modal .mm-tabs button{flex:1 1 40%;padding:8px 4px;font-size:14px;background:#f9eed7;color:var(--tx);border:1.5px solid var(--br);border-radius:10px;box-shadow:none;white-space:nowrap}#memoir-modal .mm-tabs button.on{background:#7a5236;color:#fff}
#memoir-modal .mm-list{display:grid;gap:8px}
#memoir-modal .mm-item{display:flex;align-items:center;gap:12px;width:100%;padding:8px;text-align:left;background:#f9eed7;color:var(--tx);border:1.5px solid var(--br);border-radius:12px;box-shadow:none}
#memoir-modal .mm-pic{flex:none;width:64px;height:64px;border-radius:8px;overflow:hidden;background:#e9dcc0}
#memoir-modal .mm-pic img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block}
#memoir-modal .mm-pic.who img{height:260%;object-position:50% 0}
#memoir-modal .mm-txt{flex:1;min-width:0}#memoir-modal .mm-txt b{display:block;font-size:15px;line-height:1.4}#memoir-modal .mm-txt small{font-size:12px;color:var(--muted);font-weight:400}
#memoir-modal .mm-item i{font-style:normal;opacity:.6;padding-right:4px}
#memoir-modal .mm-foot{display:flex;justify-content:flex-end;position:sticky;bottom:-18px;margin:10px -18px -18px;padding:10px 18px 14px;background:var(--card);border-top:1px solid var(--br)}
#memoir-quit{position:absolute;top:calc(10px + env(safe-area-inset-top));left:10px;z-index:4;background:rgba(255,250,240,.95);font-size:12px;padding:4px 10px}#memoir-quit[hidden],#cg-stage.full #memoir-quit{display:none}`; document.head.appendChild(st);
}
// ===== 《星光卡士達》沈曜線：事件與對話更新版 =====
// 範圍：工作與熟識（5）、第 2 年約會（4）、心動曖昧（5，另 1 則併入原心動門檻事件）、告白（沿用原門檻）、交往後專屬（8）
// 規則：UI 不顯示好感數字；沈曜不涉入《未完成的星光》舊案；與顧廷宇線互不觸發
const SY_S = "系統", SY_Y = "沈曜", SY_H = "{heroName}";
const syL = (arr) => arr.map(([speaker, text]) => ({ speaker, text }));

/* ---------- 一、工作與熟識（覆寫原 SHEN_YAO_EVENTS_DATA 對話，好感效果沿用原設定） ---------- */
const SY_FERRIS_CLOSING = [
  [SY_S, "摩天輪慢慢接近地面。"],
  [SY_S, "沈曜看了一眼窗外，又轉向妳。"],
  [SY_Y, "下次還想玩什麼？"],
  [SY_H, "你還願意陪我來？"],
  [SY_Y, "都陪妳坐到這裡了，還差下一次嗎？"],
  [SY_Y, "不過下次先說好，雲霄飛車讓妳自己選位置，我要坐旁邊看妳叫。"]
];
const SY_WORK_REWRITE = {
  sy_cg_01_honey_tea: {
    title: "蜂蜜柚子茶",
    lines: [
      [SY_S, "第一次錄音。沈曜坐在控制台前，聽完妳剛才錄製的副歌。"],
      [SY_Y, "先停一下。"],
      [SY_H, "怎麼了？"],
      [SY_Y, "妳太急著把情緒唱出來，氣息反而亂了。"],
      [SY_Y, "再一次，這次不用刻意把聲音推大，先把旋律唱穩。"],
      [SY_H, "我唱得很差嗎？"],
      [SY_Y, "如果真的很差，我就不會讓妳一直重錄了。"],
      [SY_S, "他重新播放剛才的錄音。"],
      [SY_Y, "妳的聲音有自己的特色，不用急著學別人。先找到適合妳的方式。"],
      [SY_S, "隔天，錄音室。桌上放著一杯還溫熱的蜂蜜柚子茶。"]
    ],
    choices: [
      { text: "捧著茶偷笑", after: [
        [SY_H, "這是誰買的？"],
        [SY_Y, "妳的。"],
        [SY_H, "你買的？"],
        [SY_Y, "昨天看妳錄到後面一直清喉嚨。"],
        [SY_Y, "趁熱喝，等等還要錄音。"],
        [SY_H, "謝謝你。"],
        [SY_Y, "不用特別謝。"],
        [SY_Y, "喝完再來，不要又唱到喉嚨不舒服。"]] },
      { text: "默默記住他的心意", after: [
        [SY_S, "妳拿起蜂蜜柚子茶，沒有多說什麼。"],
        [SY_Y, "今天比較早？"],
        [SY_H, "嗯，想趁開始錄音前多練一下。"],
        [SY_Y, "可以，不過別練過頭。"],
        [SY_Y, "等一下我會過來聽，先照自己的方式唱。"]] }
    ]
  },
  sy_cg_03_rain_piano: {
    title: "雨天琴房",
    lines: [
      [SY_S, "午後突然下起大雨。\n妳站在琴房窗邊，看著外面的雨勢，正煩惱該怎麼回去。\n沈曜拿著一把黑色雨傘走進來。"],
      [SY_Y, "沒帶傘？"],
      [SY_H, "出門的時候還沒下雨。"],
      [SY_Y, "氣象預報沒看？"],
      [SY_H, "看了，但沒想到會下這麼大。"],
      [SY_Y, "雨小一點再走吧。"],
      [SY_S, "他走到鋼琴旁。"],
      [SY_Y, "剛好有時間，把上次那段旋律練順。"]
    ],
    choices: [
      { text: "如果我一直唱不出你想要的樣子，你會不會失望？", after: [
        [SY_Y, "當然會。"],
        [SY_H, "你還真的直接說。"],
        [SY_Y, "我是製作人，當然希望作品能做好。"],
        [SY_S, "他停了一下。"],
        [SY_Y, "但一次唱不好，不代表妳以後都唱不好。"],
        [SY_Y, "別還沒開始，就先替自己想退路。"]] },
      { text: "故意彈錯一個音", after: [
        [SY_S, "妳故意彈錯一個音，接著若無其事地看著他。"],
        [SY_Y, "剛才那個音是故意的吧？"],
        [SY_H, "你怎麼知道？"],
        [SY_Y, "因為妳彈錯之後，笑得太明顯了。"],
        [SY_S, "他伸手輕敲了一下妳的額頭。"],
        [SY_Y, "無聊。"],
        [SY_S, "但他的嘴角也跟著揚起。"],
        [SY_Y, "來，我示範一次。"]] }
    ]
  },
  sy_cg_04_ktv_duet: {
    title: "KTV 合唱",
    lines: [
      [SY_S, "沈曜順路到 KTV 確認設備，經過包廂時，聽見妳正在唱歌。\n他推開門，站在門口聽了一會兒。"],
      [SY_Y, "尾音收得太快了。"],
      [SY_H, "你怎麼到哪裡都在講評？"],
      [SY_Y, "職業習慣。"],
      [SY_Y, "再唱一次，最後一句不要急著收。"]
    ],
    choices: [
      { text: "那你唱給我聽啊。", after: [
        [SY_Y, "我只是來確認設備。"],
        [SY_H, "你該不會不敢吧？"],
        [SY_S, "沈曜看了妳一眼。"],
        [SY_Y, "激將法用得不怎麼高明。"],
        [SY_S, "他拿起另一支麥克風。"],
        [SY_Y, "不過，這首我會。"]] },
      { text: "乖乖重唱一次", after: [
        [SY_S, "妳重新唱了一次。沈曜聽完後點點頭。"],
        [SY_Y, "這次好多了。"],
        [SY_H, "真的？"],
        [SY_Y, "嗯，至少沒有急著把最後一句丟出去。"],
        [SY_Y, "照這個方式練，會越來越穩。"]] }
    ]
  },
  sy_cg_05_ferris_wheel: {
    title: "摩天輪",
    lines: [
      [SY_S, "摩天輪緩緩升起，窗外的遊樂園逐漸變小，遠處的城市燈光也一點一點映入眼簾。"],
      [SY_S, "{heroName}忍不住靠近窗邊，四處張望。"],
      [SY_Y, "第一次坐這麼高？"],
      [SY_H, "不是，只是很久沒坐摩天輪了。"],
      [SY_Y, "看妳剛才玩得挺開心，還以為妳什麼遊樂設施都敢玩。"],
      [SY_H, "我本來就很敢玩啊。"],
      [SY_Y, "是嗎？那剛才是誰在雲霄飛車上叫得最大聲？"],
      [SY_H, "你明明也有叫！"],
      [SY_S, "沈曜笑了一聲。"],
      [SY_Y, "我那是配合氣氛。"]
    ],
    choices: [
      { text: "安靜欣賞夜景", after: [
        [SY_H, "不過，從這裡看出去真的好漂亮。"],
        [SY_S, "沈曜順著妳的視線望向窗外。"],
        [SY_Y, "嗯，還不錯。"],
        [SY_H, "你平常會來這種地方嗎？"],
        [SY_Y, "很少。工作之外，通常也沒特別安排什麼行程。"],
        [SY_H, "那你今天玩得開心嗎？"],
        [SY_Y, "還不錯。"],
        [SY_S, "他轉頭看向妳。"],
        [SY_Y, "尤其有人玩得比我還開心。"],
        [SY_H, "你是在笑我嗎？"],
        [SY_Y, "沒有。"],
        [SY_S, "他嘴角帶著笑意。"],
        [SY_Y, "只是覺得今天這趟約會安排得不錯。"]].concat(SY_FERRIS_CLOSING) },
      { text: "問他為什麼願意陪自己來", after: [
        [SY_H, "我本來以為你會覺得遊樂園很無聊。"],
        [SY_Y, "為什麼？"],
        [SY_H, "感覺你平常比較喜歡安靜的地方。"],
        [SY_Y, "我確實不太喜歡人擠人。"],
        [SY_H, "那你怎麼還是來了？"],
        [SY_S, "沈曜看了妳一眼。"],
        [SY_Y, "因為是妳約的啊。"],
        [SY_H, "就這樣？"],
        [SY_Y, "不然還要什麼理由？"],
        [SY_S, "他笑了笑。"],
        [SY_Y, "而且，偶爾換個地方也不錯。"]].concat(SY_FERRIS_CLOSING) }
    ]
  },
  sy_cg_06_recording_booth: {
    title: "監聽玻璃後",
    lines: [
      [SY_S, "妳正在錄製新作品。\n沈曜站在監聽玻璃後，戴著耳機仔細聽著每一段錄音。"],
      [SY_Y, "（透過對講機）準備好了嗎？"],
      [SY_H, "好了。"],
      [SY_Y, "上次那個轉音再試一次。"],
      [SY_Y, "不用急，照平常練習的方式唱。"]
    ],
    choices: [
      { text: "錄完後隔著玻璃比個 OK", after: [
        [SY_S, "沈曜聽完錄音，按下對講機。"],
        [SY_Y, "這次可以，先留著。"],
        [SY_H, "有進步嗎？"],
        [SY_Y, "有。"],
        [SY_Y, "至少這次沒有跟自己較勁，唱得自然多了。"]] },
      { text: "剛才那個轉音，我還是覺得不太順。", after: [
        [SY_Y, "妳是覺得音準不穩，還是換氣的位置不對？"],
        [SY_H, "應該是換氣。"],
        [SY_Y, "那先不要急著練轉音。"],
        [SY_S, "他走進錄音室，拿起樂譜標記。"],
        [SY_Y, "我們先把換氣的位置調整好，再試一次。"]] }
    ]
  }
};
// 角色事件庫裡的同場景短版（無選項）
const SY_SHORT_REWRITE = {
  sy_ev_ktv_duet: [[SY_S, "沈曜順路到 KTV 確認設備，經過包廂時，聽見 {heroName} 正在唱歌。"], [SY_Y, "尾音收得太快了。再唱一次，最後一句不要急著收。"], [SY_H, "你怎麼到哪裡都在講評？"]],
  sy_ev_ferris_wheel: [[SY_S, "摩天輪緩緩升高，城市逐漸出現在腳下。"], [SY_Y, "怕高嗎？……那就別一直往下看。"], [SY_Y, "平常都在室內工作，很少有機會這樣看城市。"]]
};

/* ---------- 二、第 2 年約會（好感效果沿用原設定） ---------- */
const SY_Y2_DATES = {
  shopping_street: {
    title: "商店街與夜市",
    lines: [
      [SY_S, "兩人沿著商店街散步。沈曜看著比去年更熱鬧的街道。"],
      [SY_Y, "這裡變化還真大。"],
      [SY_H, "你去年也來過？"],
      [SY_Y, "陪某個人來過。"],
      [SY_S, "他轉頭看妳。"],
      [SY_Y, "妳忘了？"],
      [SY_S, "樂器行的櫥窗還亮著。沈曜停下腳步，拿起一枚撥片，對著燈光看了看。"]
    ],
    choices: [
      { label: "送他音符撥片", after: [
        [SY_H, "這個送你。"],
        [SY_Y, "撥片？"],
        [SY_H, "覺得很適合你。"],
        [SY_S, "沈曜拿起來看了一下。"],
        [SY_Y, "算妳有眼光。"],
        [SY_S, "他將撥片收進口袋。"],
        [SY_Y, "下次錄音可以用。"]] },
      { label: "請他吃熱湯麵", after: [
        [SY_H, "我請你吃東西吧。"],
        [SY_Y, "今天這麼大方？"],
        [SY_H, "不然你不要？"],
        [SY_Y, "要啊。"],
        [SY_S, "他笑了笑。"],
        [SY_Y, "總算沒白走這一趟。"]] }
    ],
    closing: "離開夜市時，人潮逐漸散去。沈曜自然地走到靠近馬路的那一側。"
  },
  park: {
    title: "公園長椅",
    lines: [
      [SY_S, "兩人坐在公園的長椅上。沈曜拿出手機，播放一段尚未完成的副歌。"],
      [SY_Y, "這段還沒想好怎麼收尾。"],
      [SY_H, "你最近是不是接了很多工作？"],
      [SY_Y, "還好。"],
      [SY_Y, "倒是妳，最近的行程看起來比我還滿。"],
      [SY_S, "妳被說中了，撐著臉頰笑了出來。沈曜看著妳，一時忘了按下重播。"]
    ],
    choices: [
      { label: "哼出自己想到的尾音", after: [
        [SY_S, "妳聽完旋律，輕輕哼出一段尾音。"],
        [SY_Y, "等一下。"],
        [SY_S, "他重新播放了一次。"],
        [SY_Y, "剛才那個尾音不錯。"],
        [SY_H, "真的嗎？"],
        [SY_Y, "嗯，開始有自己的想法了。"],
        [SY_Y, "這樣很好，不用每次都等我給答案。"]] },
      { label: "靠著椅背休息", after: [
        [SY_H, "今天什麼都不想做，只想坐著。"],
        [SY_Y, "那就坐著。"],
        [SY_S, "他將飲料遞給妳。"],
        [SY_Y, "今天又不趕時間。"],
        [SY_Y, "累了就休息，不用每次都把行程排滿。"]] }
    ],
    closing: ""
  },
  spa: {
    title: "SPA 放鬆日",
    lines: [
      [SY_S, "難得沒有工作安排，兩人一起來到 SPA 放鬆。\n沈曜坐在休息區，正低頭看著手機。"],
      [SY_H, "你肩膀是不是很僵？"],
      [SY_Y, "有這麼明顯？"],
      [SY_H, "你平常坐在控制台前面那麼久，當然會。"],
      [SY_Y, "妳自己不也是？"]
    ],
    choices: [
      { label: "提醒他好好放鬆", after: [
        [SY_H, "今天不准再看工作訊息了。"],
        [SY_Y, "知道了。"],
        [SY_S, "他將手機放到一旁。"],
        [SY_Y, "妳倒是很有管理者的架勢。"],
        [SY_H, "這是為你好。"],
        [SY_Y, "好，那我聽妳的。"]] },
      { label: "遞毛巾給他", after: [
        [SY_H, "給你。"],
        [SY_Y, "謝了。"],
        [SY_S, "他接過毛巾，坐回椅子上。"],
        [SY_Y, "偶爾這樣休息一下，好像也不錯。"],
        [SY_H, "你平常都不會安排休息嗎？"],
        [SY_Y, "有時候忙起來就忘了。"],
        [SY_Y, "以後可以多安排幾次。"]] }
    ],
    closing: ""
  },
  cinema: {
    title: "電影院",
    lines: [
      [SY_S, "片尾名單還在跑，兩人沒有急著離開，爆米花也還剩大半桶。\n沈曜還在想著剛才那段沒有配樂的長鏡頭。"],
      [SY_Y, "剛才那段處理得不錯。"],
      [SY_H, "你說主角站在窗邊那一段？"],
      [SY_Y, "嗯。"],
      [SY_Y, "沒有配樂，反而讓人更注意角色的表情。"]
    ],
    choices: [
      { label: "討論角色動機", after: [
        [SY_H, "我覺得他其實早就知道答案，只是不想面對。"],
        [SY_Y, "我也這麼覺得。"],
        [SY_Y, "有時候角色沒有說出口的東西，比台詞更重要。"],
        [SY_S, "他看了妳一眼。"],
        [SY_Y, "妳看得比我還認真。"]] },
      { label: "分他爆米花", after: [
        [SY_H, "你要不要吃？"],
        [SY_Y, "妳不是剛才說不喜歡這個口味？"],
        [SY_H, "可是買都買了。"],
        [SY_S, "沈曜拿了一顆。"],
        [SY_Y, "今天就不討論電影了。"],
        [SY_Y, "難得出來看場電影，放鬆一點。"]] }
    ],
    closing: ""
  }
};

/* ---------- 三、心動與曖昧（第 2 年起、依序觸發；「只有你知道的旋律」併入原心動門檻事件） ---------- */
const SY_FLIRT_EVENTS = [
  { id: "sy_y3_01_after_work_invite", title: "下班後的邀約", bg: "training",
    lines: [
      [SY_S, "今天的錄音工作比預期提早結束。\n妳收拾好東西，準備離開訓練中心，卻在走廊遇見沈曜。"],
      [SY_Y, "今天結束了？"],
      [SY_H, "嗯，難得比預定時間早。"],
      [SY_Y, "那正好。"],
      [SY_H, "什麼正好？"],
      [SY_Y, "附近新開了一家咖啡店，聽說甜點還不錯。"],
      [SY_Y, "要不要去看看？"]],
    choices: [
      { text: "好啊，難得你會主動推薦甜點。", fx: { stress: -5, affection: { shenYao: 5 } }, after: [
        [SY_Y, "我又不是只會待在錄音室。"],
        [SY_H, "所以你也喜歡吃甜點？"],
        [SY_Y, "不行？"],
        [SY_S, "他笑了一下。"],
        [SY_Y, "走吧，再晚一點可能就賣完了。"]] },
      { text: "這算是工作邀約嗎？", fx: { stress: -4, affection: { shenYao: 5 } }, after: [
        [SY_Y, "妳想得美。"],
        [SY_S, "他收起車鑰匙。"],
        [SY_Y, "今天沒有工作，也不談工作。"],
        [SY_Y, "只是想找個人一起吃東西。"]] }] },
  { id: "sy_y3_02_midnight_store", title: "深夜便利商店", bg: "street",
    lines: [
      [SY_S, "晚上結束工作後，妳到附近便利商店買東西。\n才剛走進店裡，就看見沈曜坐在靠窗的位置。"],
      [SY_Y, "這麼晚還沒回去？"],
      [SY_H, "剛結束工作，想買點東西。"],
      [SY_Y, "先吃飯。"],
      [SY_H, "你怎麼知道我還沒吃？"],
      [SY_Y, "看妳現在的樣子就知道。"],
      [SY_Y, "而且妳上次也是這個時間才吃晚餐。"]],
    choices: [
      { text: "那我可以坐這裡嗎？", fx: { stress: -5, affection: { shenYao: 5 } }, after: [
        [SY_Y, "不然妳打算站著吃？"],
        [SY_H, "你居然會吃便利商店的微波義大利麵。"],
        [SY_Y, "怎麼？製作人不能吃？"],
        [SY_H, "跟我想像的不太一樣。"],
        [SY_Y, "那妳想像中的我，平常都吃什麼？"],
        [SY_H, "可能是很精緻的餐廳？"],
        [SY_Y, "妳對我的誤解還真不少。"]] },
      { text: "這個給你，我剛好買多了。", fx: { stress: -4, affection: { shenYao: 5 } }, after: [
        [SY_Y, "妳確定不是故意買的？"],
        [SY_H, "你不要就算了。"],
        [SY_Y, "我又沒說不要。"],
        [SY_S, "他接過食物。"],
        [SY_Y, "謝了。"]] }] },
  { id: "sy_y3_03_music_festival", title: "音樂祭", bg: "park", cgAt: { src: "assets/cg_sy_festival.jpg", from: "到了週末的傍晚" },
    lines: [
      [SY_S, "幾天前的練習結束後，沈曜把一張票放在妳的譜架上。"],
      [SY_Y, "週末，公園有戶外音樂祭。票多了一張。"],
      [SY_H, "你這是在約我嗎？"],
      [SY_Y, "……票放著，也是浪費。"],
      [SY_S, "到了週末的傍晚，公園的草地上擠滿了人。舞台上，正好是他很欣賞的獨立樂團。\n音樂開始後，他的注意力完全被舞台吸引。"],
      [SY_H, "你很喜歡這個樂團嗎？"],
      [SY_Y, "嗯，聽他們的歌好幾年了。"],
      [SY_Y, "現場跟錄音室裡的感覺不一樣。"],
      [SY_S, "他看著舞台，難得露出很放鬆的笑容。"],
      [SY_Y, "有些音樂就是要站在這裡聽，才知道為什麼有人願意一直做下去。"]],
    choices: [
      { text: "你以前也是因為喜歡音樂，才開始做這一行的嗎？", fx: { singing: 1, affection: { shenYao: 6 } }, after: [
        [SY_Y, "一開始只是喜歡。"],
        [SY_Y, "後來才發現，比起站在台上，我更喜歡把一首歌慢慢完成。"],
        [SY_H, "所以你一直都很享受這份工作？"],
        [SY_Y, "大部分時候是。"],
        [SY_S, "他看向妳。"],
        [SY_Y, "尤其看到原本不確定自己能不能做到的人，最後真的把作品完成。"]] },
      { text: "走啦，站這麼後面怎麼聽得到？", fx: { stress: -6, affection: { shenYao: 5 } }, after: [
        [SY_Y, "妳確定要往前擠？"],
        [SY_H, "難得出來玩嘛！"],
        [SY_S, "沈曜無奈地笑了一下。"],
        [SY_Y, "好，妳走前面。"]] }] },
  { id: "sy_y3_04_subtle_jealousy", title: "那個讓他在意的名字", bg: "training", cgAt: { src: "assets/cg_sy_jealous.jpg", from: "剛才那個人，跟妳很熟" },
    lines: [
      [SY_S, "今天的錄音工作結束後，妳和一位合作男演員在走廊聊天。\n對方開玩笑地說，下次有機會想單獨約妳吃飯。\n妳笑著回應幾句，沒注意到不遠處的沈曜已經等了一會兒。"],
      [SY_Y, "聊完了？"],
      [SY_H, "嗯，你怎麼還在這裡？"],
      [SY_Y, "等妳。"],
      [SY_H, "有工作要討論嗎？"],
      [SY_Y, "沒有。"],
      [SY_S, "他看了一眼剛離開的男演員。"],
      [SY_Y, "剛才那個人，跟妳很熟？"]],
    choices: [
      { text: "最近一起拍戲，所以比較常碰面。", fx: { affection: { shenYao: 5 } }, after: [
        [SY_Y, "喔。"],
        [SY_S, "他拿起桌上的水。"],
        [SY_Y, "看起來聊得挺開心的。"],
        [SY_H, "你是在意嗎？"],
        [SY_S, "沈曜停頓了一下。"],
        [SY_Y, "我只是隨口問問。"],
        [SY_S, "過了一會兒，他又補了一句："],
        [SY_Y, "不過，如果妳真的要跟他出去，記得安排好自己的時間。"]] },
      { text: "怎麼了？你今天問題特別多。", fx: { stress: -3, affection: { shenYao: 6 } }, after: [
        [SY_Y, "有嗎？"],
        [SY_H, "平常你才不會問我跟誰聊天。"],
        [SY_S, "沈曜看了妳一會兒。"],
        [SY_Y, "那妳覺得，我為什麼會問？"],
        [SY_H, "我怎麼知道？"],
        [SY_S, "沈曜笑了一下。"],
        [SY_Y, "算了，妳慢慢想。"]] }] },
  { id: "sy_y3_06_first_handhold", title: "第一次牽手", bg: "street", needTension: true, cgAt: { src: "assets/cg_sy_handhold.jpg", from: "沈曜往前走了半步" },
    lines: [
      [SY_S, "兩人吃完晚餐後，沿著商店街散步。\n週末人潮比預期多，妳幾次差點被迎面而來的人群撞到。"],
      [SY_S, "沈曜往前走了半步，替妳擋開人群，回過頭牽住了妳的手。"],
      [SY_Y, "這裡人太多了。"],
      [SY_H, "嗯。"],
      [SY_Y, "跟著我走。"]],
    choices: [
      { text: "沒有抽回手", fx: { stress: -5, affection: { shenYao: 7 } }, after: [
        [SY_S, "妳沒有說話，只是跟著他的步伐。走出人潮後，他才稍微鬆開力道。"],
        [SY_H, "已經沒什麼人了。"],
        [SY_S, "沈曜看了看兩人還牽著的手。"],
        [SY_Y, "……嗯，我知道。"],
        [SY_S, "但他沒有立刻放開。"]] },
      { text: "你是不是忘記放手了？", fx: { stress: -4, affection: { shenYao: 7 } }, after: [
        [SY_S, "沈曜低頭看了一眼。"],
        [SY_Y, "可能吧。"],
        [SY_H, "可能？"],
        [SY_S, "沈曜笑了一下。"],
        [SY_Y, "如果妳不介意，就先這樣走吧。"]] }] }
];

/* ---------- 四、交往後專屬（僅 shenYao_locked） ---------- */
const SY_LOVE_EVENTS = [
  { id: "sy_love_01_morning_message", title: "正式交往後的第一個早晨", bg: "home", phone: true,
    lines: [
      [SY_S, "早上，手機響了一聲。是沈曜傳來的訊息。"],
      [SY_Y, "醒了嗎？"],
      [SY_H, "醒了，怎麼了？"],
      [SY_Y, "沒什麼。"],
      [SY_Y, "只是想確認一下，昨天不是我自己想太多。"],
      [SY_H, "你是說我們交往的事？"],
      [SY_Y, "嗯。"],
      [SY_Y, "突然多了一個女朋友，還有點不習慣。"],
      [SY_H, "那你後悔了？"],
      [SY_Y, "我可沒這麼說。"],
      [SY_Y, "晚上有空嗎？想見妳。"]] },
  { id: "sy_love_02_studio_favor", title: "工作中的偏心", bg: "training",
    lines: [
      [SY_S, "今天妳到錄音室錄製新作品。\n沈曜仍然像平常一樣認真，對每個細節都不放過。\n錄音結束後，其他工作人員先行離開。"],
      [SY_Y, "剛才第三段再聽一次。"],
      [SY_H, "還有問題嗎？"],
      [SY_Y, "有一個地方可以更好。"],
      [SY_H, "你對女朋友也這麼嚴格？"],
      [SY_Y, "工作歸工作。"],
      [SY_S, "他停頓了一下。"],
      [SY_Y, "不過，妳今天唱得很好。"],
      [SY_H, "這句怎麼不早點說？"],
      [SY_Y, "因為我想先確認妳是真的唱好了，不是只想聽我稱讚。"],
      [SY_S, "他笑了笑。"],
      [SY_Y, "現在可以稱讚了。"]] },
  { id: "sy_love_03_tired_day", title: "累了一天", bg: "training",
    lines: [
      [SY_S, "妳結束一天的工作後，來到沈曜的工作室。\n他正在整理編曲檔案，看見妳進門，便先把耳機拿下來。"],
      [SY_Y, "今天很累？"],
      [SY_H, "有一點。"],
      [SY_Y, "過來坐。"],
      [SY_S, "他把椅子稍微拉近，替妳倒了一杯水。"],
      [SY_H, "你今天也很忙吧？"],
      [SY_Y, "還好，剩下的明天再處理。"],
      [SY_H, "你不用陪我，先忙你的。"],
      [SY_Y, "我知道。"],
      [SY_Y, "但現在比較想陪妳。"]] },
  { id: "sy_love_04_jealousy", title: "男朋友也會吃醋", bg: "office",
    lines: [
      [SY_S, "今天拍攝結束後，有位合作演員一直找妳聊天。\n沈曜在公司停車場等了一會兒，直到妳終於走過來。"],
      [SY_Y, "聊得很開心？"],
      [SY_H, "還好啊，怎麼了？"],
      [SY_Y, "沒什麼。"],
      [SY_H, "你又在說沒什麼了。"],
      [SY_S, "沈曜笑了一下。"],
      [SY_Y, "好吧，有一點在意。"],
      [SY_H, "你也會吃醋？"],
      [SY_Y, "會。"],
      [SY_Y, "只是我不想因為這種事限制妳。"],
      [SY_Y, "但如果妳願意，也可以偶爾讓我知道，我在妳心裡還是有點特別的。"]] },
  { id: "sy_love_05_day_off", title: "今天只想約會", bg: "training",
    lines: [
      [SY_S, "收工前，沈曜一邊收拾樂譜，一邊像是隨口問了一句。"],
      [SY_Y, "這個週末有空嗎？"],
      [SY_H, "怎麼了？"],
      [SY_Y, "想帶妳出去走走。"],
      [SY_H, "又找到什麼好吃的店？"],
      [SY_Y, "這次不是。"],
      [SY_Y, "只是想跟女朋友約會。"],
      [SY_H, "你現在倒是很習慣這個稱呼了。"],
      [SY_Y, "不然呢？"],
      [SY_S, "到了週末，兩人走在灑滿陽光的公園步道上。他牽起妳的手，妳順勢挽住了他的手臂。"],
      [SY_Y, "我可是花了一段時間才追到的。"]], cgAt: { src: "assets/cg_sy_firstdate.jpg", from: "到了週末", bg: "park" } },
  { id: "sy_love_06_goodnight", title: "不想讓妳回家", bg: "home",
    lines: [
      [SY_S, "晚餐後，沈曜開車送妳回家。\n車子停妥後，妳解開安全帶，準備下車。"],
      [SY_Y, "到了？"],
      [SY_H, "嗯，今天謝謝你。"],
      [SY_Y, "又來了。"],
      [SY_H, "什麼？"],
      [SY_Y, "每次都跟我說謝謝。"],
      [SY_S, "他看著妳，語氣帶著一點笑意。"],
      [SY_Y, "我們現在是什麼關係？"],
      [SY_H, "男朋友和女朋友啊。"],
      [SY_Y, "知道就好。"],
      [SY_S, "他伸手替妳整理了一下頭髮。"],
      [SY_Y, "上去吧，到家跟我說一聲。"],
      [SY_H, "你不回去嗎？"],
      [SY_Y, "等妳進去再走。"],
      [SY_S, "妳下車前，他又叫住妳。"],
      [SY_Y, "{heroName}。"],
      [SY_H, "嗯？"],
      [SY_Y, "今天很開心。"],
      [SY_Y, "下次再約。"]] },
  { id: "sy_love_07_hug", title: "戀人之間的擁抱", bg: "training",
    lines: [
      [SY_S, "妳來到工作室時，沈曜正好完成一段編曲。\n他把耳機掛到脖子上，看見妳後伸了個懶腰。"],
      [SY_Y, "今天怎麼突然過來？"],
      [SY_H, "想你了，不行嗎？"],
      [SY_S, "沈曜愣了一下，接著笑出聲。"],
      [SY_Y, "可以。"],
      [SY_S, "他站起身，走到妳面前。"],
      [SY_Y, "那要不要抱一下？"]],
    choices: [
      { text: "主動抱住他", cgAt: { src: "assets/cg_sy_hug.jpg", from: "妳伸手抱住沈曜" }, fx: { stress: -8, affection: { shenYao: 4 } }, after: [
        [SY_S, "妳伸手抱住沈曜。他先是愣了一下，隨後收緊手臂，把妳整個人圈進懷裡。"],
        [SY_Y, "今天這麼主動？"],
        [SY_H, "不喜歡嗎？"],
        [SY_Y, "喜歡。"],
        [SY_Y, "可以再抱一下。"]] },
      { text: "害羞地靠近", cgAt: { src: "assets/cg_sy_hug.jpg", from: "他將妳輕輕抱進懷裡" }, fx: { stress: -8, affection: { shenYao: 4 } }, after: [
        [SY_S, "妳有些不好意思地走近他。沈曜看出妳的猶豫，主動張開雙手。"],
        [SY_Y, "過來。"],
        [SY_Y, "不用不好意思。"],
        [SY_S, "他將妳輕輕抱進懷裡。"],
        [SY_Y, "我也想妳了。"],
        [SY_H, "你的耳機，卡到我的臉了啦。"],
        [SY_Y, "……別動。再一下就好。"]] }] },
  { id: "sy_love_08_first_listener", title: "女朋友的專屬試聽", bg: "training",
    lines: [
      [SY_S, "沈曜傳訊息給妳，說有一首新作品完成了。\n妳到錄音室時，他已經準備好播放檔案。"],
      [SY_Y, "這首還沒正式公開。"],
      [SY_H, "所以我是第一個聽到的人？"],
      [SY_Y, "嗯。"],
      [SY_H, "為什麼？"],
      [SY_Y, "因為想先讓妳聽。"],
      [SY_S, "他按下播放鍵。整首曲子結束後，沈曜沒有立刻問妳感想。"],
      [SY_H, "很好聽。"],
      [SY_Y, "哪裡好聽？"],
      [SY_H, "你這樣問，我會有壓力耶。"],
      [SY_S, "沈曜笑了。"],
      [SY_Y, "開玩笑的。"],
      [SY_Y, "我只是想知道，妳聽完有什麼感覺。"]],
    choices: [
      { text: "我很喜歡最後那段旋律。", fx: { singing: 1, affection: { shenYao: 4 } }, after: [
        [SY_Y, "我也很喜歡那裡。"],
        [SY_Y, "看來我們的喜好還挺接近。"]] },
      { text: "這首歌是不是有什麼想表達的？", fx: { affection: { shenYao: 4 } }, after: [
        [SY_Y, "有。"],
        [SY_S, "他看著妳。"],
        [SY_Y, "不過，這次先不解釋。"],
        [SY_Y, "我比較想知道，妳聽見了什麼。"]] }] }
];

/* 交往後第二階段（使用者文本）：gap＝與上一段至少隔幾週；next＝同一晚接著播；不加好感。
 * 「第一次一起過生日」（sy_love_13_birthday）配合實際日期，放在 birthday_data.js */
SY_LOVE_EVENTS.push(
  { id: "sy_love_09_late_dinner", title: "深夜的晚餐", bg: "v_trattoria", gap: 7, noAff: true,
    lines: [
      [SY_Y, "還沒吃？"], [SY_H, "剛忙完，本來想回家再吃。"], [SY_Y, "現在回去，妳大概又會隨便吃點東西。"], [SY_H, "你怎麼知道？"], [SY_Y, "猜的。"],
      [SY_S, "他把菜單推到妳面前。"], [SY_Y, "先點東西。今天我請。"], [SY_H, "你不是也才下班？"], [SY_Y, "所以才一起吃。"], [SY_H, "你今天很累嗎？"], [SY_Y, "有一點。"],
      [SY_S, "他喝了口水。"], [SY_Y, "不過，跟妳吃飯比繼續待在工作室好多了。"]],
    choices: [
      { text: "那你以後要常常找我吃飯。", fx: { stress: -6 }, after: [[SY_Y, "妳是想讓我多一個固定行程？"], [SY_H, "不行嗎？"], [SY_Y, "可以。"], [SY_Y, "不過妳要負責想餐廳。"]] },
      { text: "今天我請客。", fx: { stress: -6 }, after: [[SY_Y, "今天不是說好我請？"], [SY_H, "下次換我。"], [SY_Y, "好，那下次換妳。"], [SY_S, "他笑了一下。"], [SY_Y, "我會記得。"]] }] },
  { id: "sy_love_10_sick_visit", title: "不舒服的那一天", bg: "home", gap: 7, noAff: true,
    lines: [
      [SY_S, "電話響了第三次，妳才接起來。"], [SY_Y, "妳怎麼沒接電話？"], [SY_H, "剛才睡著了。"], [SY_Y, "聽聲音就知道妳不舒服。"], [SY_H, "只是有點頭痛。"], [SY_Y, "有量體溫嗎？"], [SY_H, "還沒有。"],
      [SY_Y, "先去量。我把東西放在門口了。"], [SY_H, "你來了？"], [SY_Y, "嗯。沒有要待很久，先確認妳有沒有好好照顧自己。"], [SY_S, "他把買來的粥和水放在桌上。"], [SY_Y, "吃一點，再去睡。"], [SY_H, "你不陪我嗎？"],
      [SY_S, "沈曜看了妳一眼。"], [SY_Y, "如果妳希望我留下來，我可以。"]] },
  { id: "sy_love_11_small_argument", title: "第一次認真吵架", bg: "training", gap: 7, noAff: true, next: "sy_love_12_make_up",
    lines: [
      [SY_S, "工作室外，妳等了很久，門才打開。"], [SY_H, "你每次都這樣，忙起來就什麼都不說。"], [SY_Y, "我知道最近比較忙。"], [SY_H, "我不是不讓你工作，只是有時候會不知道你到底怎麼了。"], [SY_S, "沈曜沉默了一會兒。"],
      [SY_Y, "這件事是我沒做好。"], [SY_H, "我不希望每次都要自己猜。"], [SY_Y, "以後如果真的抽不出時間，我會先跟妳說。"], [SY_H, "我也不想因為這種事情一直跟你吵架。"], [SY_Y, "我知道。"],
      [SY_S, "他稍微放低聲音。"], [SY_Y, "我不是不想理妳，只是有時候太專注在工作上，忘了妳也在等我。"]] },
  { id: "sy_love_12_make_up", title: "吵架後的和好", bg: "street", gap: 1, noAff: true,
    lines: [
      [SY_S, "隔天晚上，手機響了一聲。"], [SY_Y, "下樓一下。"], [SY_H, "怎麼了？"], [SY_Y, "想見妳。"], [SY_S, "妳走下樓，看見他手裡拿著兩杯飲料。"], [SY_H, "你怎麼突然來了？"], [SY_Y, "不想讓我們一直這樣。"],
      [SY_S, "他把飲料遞給妳。"], [SY_Y, "昨天的事情，我想過了。我不該讓妳一直等。"], [SY_H, "我也有點太急了。"], [SY_Y, "妳可以有情緒，不用每次都先替我找理由。"], [SY_H, "那我們和好了？"], [SY_Y, "嗯。"],
      [SY_S, "他伸出手。"], [SY_Y, "過來一下。"]] },
  { id: "sy_love_14_night_call", title: "想聽妳的聲音", bg: "home", phone: true, gap: 7, noAff: true,
    lines: [
      [SY_S, "深夜，手機亮了起來。"], [SY_Y, "睡了嗎？"], [SY_H, "還沒。"], [SY_Y, "方便講電話？"], [SY_H, "可以啊。"], [SY_S, "電話接通。"], [SY_H, "怎麼突然打來？"], [SY_Y, "剛結束工作。"], [SY_H, "今天很晚耶。"], [SY_Y, "嗯，有點累。"],
      [SY_H, "那你快去休息。"], [SY_Y, "等一下。"], [SY_H, "怎麼了？"], [SY_Y, "沒什麼，只是想聽妳說說今天發生的事。"], [SY_H, "今天其實沒什麼特別的。"], [SY_Y, "那就說沒什麼特別的事也可以。"]] }
);
/* =====================================================================
 * 沈曜線更新：套用 sy_user.js 的對話，並加上心動曖昧／交往後的專屬事件
 *   - 工作與熟識、第 2 年約會：沿用原觸發與好感效果，只換對話（選項帶後續對話 after）
 *   - 心動曖昧 5 則：第 2 年起、已認識、好感達中段後依序觸發，間隔 3 週；任一主角已交往則停止
 *     「第一次牽手」須在原心動門檻事件之後
 *   - 交往後：僅 shenYao_locked，依序觸發；前 8 則間隔 3 週，後 5 則間隔 7 週（吵架與和好連著播）
 *   - 不顯示好感數字；不碰《未完成的星光》
 * ===================================================================== */
const SY_STORY_GAP = 3, SY_FLIRT_MIN_WEEK = 53, SY_FLIRT_MIN_AFF = 28;
const syMap = (arr) => syL(arr).map((l) => ({ speaker: l.speaker, text: heroText(l.text) }));

// 1) 工作與熟識
(function applySyWorkRewrite() {
  SHEN_YAO_EVENTS_DATA.forEach((e) => {
    const r = SY_WORK_REWRITE[e.id]; if (!r) return;
    const old = e.choices || [];
    e.title = r.title;
    e.dialogue = syL(r.lines);
    e.choices = r.choices.map((c, i) => ({ text: c.text, internalEffects: (old[i] || old[0] || {}).internalEffects || {}, resultText: "", after: syL(c.after) }));
  });
  CHARACTER_AND_HERO_EVENTS.forEach((e) => { const r = SY_SHORT_REWRITE[e.id]; if (r) e.lines = syL(r); });
})();

// 2) 第 2 年約會（完整版與簡版都換掉，效果沿用）
(function applySyY2Dates() {
  for (const tbl of [YEAR2_DATE_SCRIPTS_COMPLETE, YEAR2_DATE_SCRIPTS]) {
    const sy = tbl.shenYao; if (!sy) continue;
    for (const [venue, d] of Object.entries(SY_Y2_DATES)) {
      const old = sy[venue] || { choices: [] };
      sy[venue] = { ...old, title: d.title, lines: syL(d.lines), closing: d.closing || "",
        choices: d.choices.map((c, i) => ({ label: c.label, internalEffects: (old.choices[i] || old.choices[0] || {}).internalEffects || {}, resultText: "", after: syL(c.after) })) };
    }
  }
})();
// 第 2 年約會的選項帶出後續對話
const _syBuildY2 = buildAlignedDateSession;
buildAlignedDateSession = function (s, charId, venueId) {
  const session = _syBuildY2(s, charId, venueId);
  if (!session || charId !== "shenYao" || !inYear2(s.week ?? 1)) return session;
  const d = SY_Y2_DATES[session.venueId]; if (!d) return session;
  const closing = d.closing ? [{ speaker: SY_S, text: d.closing }] : [];
  session.choices = session.choices.map((c, i) => ({ ...c, after: d.choices[i] ? syL(d.choices[i].after).concat(closing) : null }));
  return session;
};

// 3) 心動曖昧＋4) 交往後
function syStore() { state.syStory = state.syStory || { lastWeek: -99, lockWeek: null }; return state.syStory; }
function sySeen(id) { return (state.seenEvents || []).includes(id); }
function syLocked() { return Boolean(state.romanceFlags && state.romanceFlags.shenYao_locked); }
function syAnyLocked() { const f = state.romanceFlags || {}; return Object.keys(f).some((k) => /_locked$/.test(k) && f[k]); }
function syTensionDone() { return (state.triggeredRomanceEvents || []).includes("sy_tension_studio") || sySeen("sy_tension_studio"); }
function pickSyStory() {
  if (window.hurtDue && hurtDue()) return null;
  if (!canTalkTo("shenYao")) return null;
  const st = syStore();
  const makeUp = syLocked() && sySeen("sy_love_11_small_argument") && !sySeen("sy_love_12_make_up");   // 吵架後不能隔太久才和好
  if (!makeUp && state.week - st.lastWeek < SY_STORY_GAP) return null;
  // 本週已排了他的心動／告白約會：順延
  if ((state.scheduledDates || []).some((p) => !p.completed && p.characterId === "shenYao" && p.romanceEventId && p.targetWeek === state.week)) return null;
  if (syLocked()) {
    if (st.lockWeek == null) st.lockWeek = state.week;
    if (state.week - st.lockWeek < 1) return null;
    const ev = SY_LOVE_EVENTS.find((e) => !sySeen(e.id)); return ev && state.week - st.lastWeek >= (ev.gap || 0) ? ev : null;   // 第二階段拉開間隔，分散到後面的週數
  }
  if (syAnyLocked()) return null;
  if (state.week < SY_FLIRT_MIN_WEEK || ((state.affection || {}).shenYao || 0) < SY_FLIRT_MIN_AFF) return null;
  const ev = SY_FLIRT_EVENTS.find((e) => !sySeen(e.id));
  if (!ev || (ev.needTension && !syTensionDone())) return null;
  return ev;
}
function playSyStory(ev, done) {
  playStoryEvent({
    id: ev.id, title: ev.title, character: "shenYao", cg: null, bg: ev.bg, unlockClue: null, endFx: ev.choices ? null : ev.noAff ? { stress: -6 } : { stress: -6, affection: { shenYao: 3 } },
    lines: cgFromLine(ev.cgAt, syMap(ev.lines), (ev.cgAt || {}).bg || ev.bg),
    choices: (ev.choices || []).map((c) => { const fx = splitFx(c.fx || {}); return { text: heroText(c.text), effects: fx.effects, affection: fx.affection, resultText: "", after: cgFromLine(c.cgAt, syMap(c.after), ev.bg) }; })
  }, ev.bg, () => { syStore().lastWeek = state.week; if (locState.open) locLeave(); renderTopBar(); saveGame(false); const nx = ev.next && !sySeen(ev.next) && SY_LOVE_EVENTS.find((e) => e.id === ev.next); if (nx) playSyStory(nx, done); else done(); });
}
const _afterWeekSy = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  return _afterWeekSy(cgs, encs, dates, () => {
    if (state.ended || activeDialogueQueue) return done();
    const ev = pickSyStory();
    if (!ev) return done();
    playSyStory(ev, done);
  });
};
window.SY_DEBUG = { syMap, heroText, cgFrom: (r, l, bg) => cgFromLine(r, l, bg), pickSyStory, playSyStory, SY_FLIRT_EVENTS, SY_LOVE_EVENTS, syStore };
/* =====================================================================
 * 沈曜約會：曖昧以後（flirt／confession）與交往後的專屬台詞＋約會圖
 *   朋友階段沿用原本的約會台詞與圖；g＝曖昧、p＝交往後
 *   cg: [檔名, 從第幾句, 到第幾句]（0 起算）。選完選項後收起，回到半身立繪
 *   沒有列出的階段照原本播放（遊樂園只有交往後版本）
 * ===================================================================== */
const SY_STAGE_DATES = {
  shopping_street: { closing: "離開商店街時，沈曜很自然地走在靠近馬路的那一側。", s: {
    g0: { cg: ["cg_sy_street_love.jpg", 0, 6], l: [["S", "夜裡的商店街越來越擠，{heroName} 被人潮推得退了一步，手忽然被牽住了。"], ["N", "跟緊。走丟了，我還得廣播找人。"], ["H", "那個……你的手。"], ["N", "人多。"], ["S", "走出最擠的那一段之後，他沒有鬆開。"], ["H", "現在人不多了喔。"], ["N", "……前面還會有。"]],
      c: [["那就牽到前面再說", [["S", "沈曜沒有回答，只是把手握得更穩了一點。"], ["N", "過馬路了，看車。"], ["S", "他的耳朵，比整條街的招牌還要紅。"]]], ["指著他的耳朵，問他是不是很熱", [["N", "……燈照的。"], ["H", "可是燈在另外一邊耶。"], ["N", "妳話很多。"], ["S", "嘴上這麼說，他的手還是沒有放開。"]]]] },
    g1: { cg: ["cg_sy_street_love.jpg", 3, 6], l: [["H", "那邊有在賣糖葫蘆！"], ["N", "慢一點。妳走路從來不看路。"], ["H", "有那麼誇張嗎？"], ["S", "沈曜沒有回答，直接牽起了她的手。"], ["N", "這樣比較快。"], ["H", "是買東西比較快，還是……"], ["N", "走路，看前面。"]],
      c: [["乖乖看前面，偷偷笑", [["N", "笑什麼？"], ["H", "沒有啊，我在看前面。"], ["S", "沈曜別過臉，過了一會兒，嘴角也跟著動了一下。"]]], ["分他一顆糖葫蘆", [["N", "太甜。"], ["H", "那你還吃？"], ["N", "妳都遞過來了。"], ["S", "他一隻手拿著糖葫蘆，另一隻手還是牽著她。"]]]] },
    p0: { cg: ["cg_sy_street_love.jpg", 2, 5], l: [["N", "手。"], ["H", "嗯？"], ["S", "沈曜伸著手等了兩秒，乾脆自己牽了過來。"], ["N", "這條街人多。"], ["H", "只是因為人多嗎？"], ["N", "……以前會說是。現在不用找藉口了。"]],
      c: [["所以你以前就想牽我的手？", [["N", "妳現在才知道？"], ["H", "我還以為，你是真的怕我走丟！"], ["N", "那也是真的。兩件事不衝突。"]]], ["把他的手握得更緊", [["S", "沈曜低頭看了一眼，什麼都沒說，腳步卻慢了下來。"], ["H", "你怎麼越走越慢？"], ["N", "不急。難得今天不用錄音。"]]]] },
    p1: { cg: ["cg_sy_street_love2.jpg", 1, 6], cgKeep: 1, l: [["S", "商店街的小燈串一盞一盞亮了起來。沈曜把一隻手插在大衣口袋裡，走得比平常慢。"], ["S", "{heroName} 從旁邊挽住他的手臂，整個人靠了上去。"], ["N", "重。"], ["H", "騙人，你明明在笑！"], ["N", "……沒有。"], ["H", "有！嘴角都動了！"], ["N", "妳看路。別一直看我。"]],
      c: [["可是你比燈好看啊", [["S", "沈曜沉默了好幾秒，默默把臉埋進圍巾裡。"], ["N", "……這種話，先講一聲。"], ["H", "講了你就會讓我說嗎？"], ["N", "會。讓我準備一下就好。"]]], ["那我不靠了喔", [["S", "{heroName} 才剛要鬆手，沈曜就把手臂夾緊了一點。"], ["N", "我又沒說不行。"], ["H", "你剛剛不是說重嗎？"], ["N", "重也可以。"]]]] },
    p2: { cg: ["cg_sy_street_love3.jpg", 1, 6], cgKeep: 1, l: [["S", "兩個人沿著掛滿燈的街慢慢走，誰也沒有說要去哪裡。"], ["S", "沈曜牽著 {heroName} 的手。她還嫌不夠，另一隻手也抱住了他的手臂。"], ["H", "這條街，我們是不是已經走第三遍了？"], ["N", "第四遍。"], ["H", "你有在數？"], ["N", "嗯。"], ["N", "再走一遍，剛好湊成一首歌的長度。"]],
      c: [["那就再走一遍", [["N", "走慢一點。"], ["H", "這樣歌會變長耶。"], ["N", "就是要變長。"]]], ["那首歌叫什麼名字？", [["N", "還沒取。"], ["H", "叫〈第五遍〉怎麼樣？"], ["S", "沈曜低頭看著她，淡淡地笑了。"], ["N", "可以。那就得走完第五遍。"]]]] } } },
  park: { closing: "離開公園時，那首歌還在兩個人的腦海裡，輕輕地繼續播著。", s: {
    g0: { cg: ["cg_sy_park_love.jpg", 2, 6], l: [["S", "入夜的公園長椅上，沈曜把一邊的耳機遞給了 {heroName}。"], ["N", "剛做完的。聽聽看。"], ["S", "耳機線不長，兩個人只好坐近一點，肩膀輕輕碰在一起。"], ["H", "好好聽……這首要給誰唱？"], ["N", "還沒決定。"], ["H", "那現在有誰聽過？"], ["N", "我，跟妳。"]],
      c: [["那我可以再聽一次嗎？", [["N", "可以。"], ["S", "他按下重播，卻沒有看螢幕，一直看著她跟著旋律點頭的樣子。"], ["N", "……妳拍子慢了。"], ["H", "你在看我喔？"], ["N", "我在聽。"]]], ["閉上眼睛，安靜聽完", [["S", "最後一個音落下，誰也沒有先把耳機拿下來。"], ["N", "結束了。"], ["H", "我知道。"], ["N", "……那就再坐一下。"]]]] },
    g1: { cg: ["cg_sy_park_love.jpg", 2, 4], l: [["H", "你怎麼還在用有線耳機啊？"], ["N", "音質比較好。"], ["H", "可是線好短，我都快靠到你身上了。"], ["N", "我知道。"], ["S", "他說得很平靜，卻悄悄把音量調小了一點，好聽清楚她的笑聲。"]],
      c: [["那我就不客氣地靠過去了", [["S", "沈曜的肩膀僵了一下，又慢慢放鬆下來。"], ["N", "隨便妳。"], ["S", "那張專輯，就這樣從頭到尾放了兩遍。"]]], ["下次我送你一副無線的", [["N", "不用。"], ["H", "真的不用？很方便耶。"], ["N", "……這副就很好。"]]]] },
    p0: { cg: ["cg_sy_park_love2.jpg", 0, 5], l: [["S", "一首歌播到一半，{heroName} 忽然笑得停不下來，連耳機都掉了。"], ["N", "笑什麼？"], ["H", "你剛剛跟著哼，而且走音了！"], ["N", "不可能。"], ["H", "真的！我還以為是耳機壞掉了！"], ["N", "……算了。妳笑成這樣，走音就走音吧。"]],
      c: [["靠在他肩上繼續聽", [["S", "沈曜撿起掉下來的耳機，輕輕替她戴了回去。"], ["N", "戴好。後面那段，是寫給妳的。"], ["H", "哪一段？"], ["N", "自己聽。"]]], ["要他再哼一次", [["N", "沒有第二次。"], ["H", "就一次嘛，男朋友。"], ["S", "沈曜沉默了三秒。"], ["N", "……只有副歌。"]]]] },
    p1: { cg: ["cg_sy_park_love.jpg", 1, 5], l: [["S", "路燈亮起來的時候，{heroName} 已經很自然地拿走了他的一邊耳機。"], ["N", "妳最近都不用問了。"], ["H", "男朋友的耳機，有一半是我的啊。"], ["N", "誰說的？"], ["H", "你上次自己說的。"], ["N", "……嗯。我說的。"]],
      c: [["那另一半呢？", [["N", "另一半給妳，我就沒得聽了。"], ["H", "那你坐過來一點，不就好了？"], ["S", "沈曜想了想，真的坐了過來。"], ["N", "……這個方法可以。"]]], ["今天想聽什麼都聽你的", [["N", "那就聽妳上次錄的 Demo。"], ["H", "咦，為什麼？"], ["N", "因為我想聽。"]]]] },
    p2: { close: "走到公園出口時，兩個人都沒有急著鬆開手。", cg: ["cg_sy_park_walk.jpg", 0, 5], l: [["S", "午後的林蔭步道上，{heroName} 一手牽著沈曜，另一手也挽了上來。"], ["N", "妳這樣，我會走不動。"], ["H", "那要放開嗎？"], ["N", "我沒這麼說。"], ["H", "你今天沒帶耳機出門耶。"], ["N", "帶了，就聽不到妳說話了。"]],
      c: [["那我要一路講到公園出口", [["N", "可以。"], ["H", "真的？你不會嫌我吵？"], ["N", "會。不過妳還是可以講。"]]], ["笑他剛剛那句很像歌詞", [["N", "……忘掉。"], ["H", "我要記下來！"], ["N", "要用的話，記得標我的名字。"]]]] } } },
  cinema: { closing: "散場的燈亮了，兩個人卻都在位子上多坐了一會兒。", s: {
    g0: { cg: ["cg_sy_cinema_love.jpg", 1, 6], l: [["S", "電影放到最安靜的那一段，整個影廳只剩下銀幕的光。"], ["S", "{heroName} 把手放上扶手，指尖碰到了另一隻手。"], ["H", "啊……對不起。"], ["N", "道什麼歉？"], ["S", "沈曜壓低聲音，手卻沒有移開。"], ["H", "你沒在看電影嗎？"], ["N", "……這段配樂，用聽的就夠了。"]],
      c: [["手也先不移開", [["S", "兩個人都看著銀幕，誰也沒有動。"], ["S", "片尾名單出現的時候，沈曜難得答不出來，結局到底演了什麼。"], ["N", "……下次再看一次。"]]], ["小聲問他，剛剛在看哪裡", [["N", "銀幕。"], ["H", "可是你的頭是轉過來的耶。"], ["N", "看電影，別說話。"], ["S", "銀幕亮起來的那一瞬間，他的耳朵是紅的。"]]]] },
    g1: { cg: ["cg_sy_cinema_love.jpg", 2, 5], l: [["H", "剛剛那聲音效好突然！"], ["N", "前面的配樂停了兩拍，就是在提醒妳。"], ["S", "{heroName} 這才發現，自己被嚇到的時候，手搭到了他的手邊。"], ["H", "我、我不是故意的。"], ["N", "放著吧。"], ["N", "後面還有兩次。"]],
      c: [["那我就先借放一下", [["N", "嗯。"], ["S", "後來那兩次音效響起之前，沈曜都先輕輕敲了敲她的手指。"], ["H", "你在幫我預告喔？"], ["N", "怕妳叫出來，吵到別人。"]]], ["你怎麼知道還有兩次？", [["N", "……上禮拜先看過了。"], ["H", "看過了還陪我來？"], ["N", "妳說想看的。"]]]] },
    p0: { cg: ["cg_sy_cinema_love.jpg", 1, 6], l: [["H", "欸，你為什麼一直把扶手讓給我？"], ["S", "沈曜沒有說話，只是把手也放了上來，指尖輕輕碰著她的。"], ["N", "沒有讓。"], ["N", "是等妳放上來。"], ["H", "你、你這樣我要怎麼專心看電影？"], ["N", "那就別專心。"], ["N", "看不懂的地方，我再陪妳看一次。"]],
      c: [["把手翻過來，牽住他", [["S", "沈曜的手指頓了一下，隨即扣緊。"], ["N", "這樣才對。"], ["S", "直到片尾名單跑完，兩個人都還沒鬆手。"]]], ["那這場電影演了什麼？", [["N", "男主角坐在電影院裡，旁邊有人話很多。"], ["H", "那是你吧！"], ["N", "嗯。目前看起來，是好結局。"]]]] },
    p1: { cg: ["cg_sy_cinema_love2.jpg", 1, 6], cgKeep: 1, l: [["S", "電影演到一半，沈曜覺得肩膀忽然變重了。"], ["S", "{heroName} 靠在他的肩上，閉著眼睛，嘴角還帶著笑。兩個人的手牽在一起。"], ["N", "……睡著了？"], ["H", "沒有……我在聽配樂……"], ["N", "這段沒有配樂。"], ["H", "……那我在聽你的心跳。"], ["S", "沈曜沒有再說話，只是把她的手握得更緊了一點。"]],
      c: [["繼續靠著他，偷睡一下", [["S", "他一動也不動，連爆米花都沒有再拿。"], ["N", "睡吧。結局我再告訴妳。"], ["S", "散場的燈亮起來，{heroName} 才揉了揉眼睛。"], ["H", "後來演了什麼？"], ["N", "……不知道。我也沒在看。"]]], ["小聲說：你的心跳好快喔", [["N", "音效。"], ["H", "剛剛你才說這段沒有聲音！"], ["N", "……妳還是睡吧。"]]]] } } },
  spa: { closing: "離開 SPA 館時，沈曜先確認 {heroName} 把外套穿好了，才推開門。", s: {
    g0: { cg: ["cg_sy_spa_love.jpg", 1, 6], l: [["S", "傍晚的休息室很安靜，窗外的庭院亮起了燈。{heroName} 捧著熱茶，打了一個小小的噴嚏。"], ["S", "肩上忽然一暖。沈曜把毯子披了過來，手還拉著毯子的邊緣。"], ["N", "披好。"], ["H", "你不冷嗎？"], ["N", "不冷。"], ["H", "可是你的臉好紅耶。"], ["N", "……精油的關係。"]],
      c: [["把毯子分他一半", [["N", "不用。"], ["S", "{heroName} 已經把毯子拉了過去。沈曜沒有再說話，也沒有移開。"], ["N", "……茶要涼了。快喝。"]]], ["問他是哪一種精油", [["N", "無香的。"], ["H", "無香的會讓人臉紅？"], ["S", "沈曜轉頭看向窗外的庭院，不說話了。"]]]] },
    g1: { cg: ["cg_sy_spa_love.jpg", 2, 6], l: [["H", "這裡的茶好好喝，你要不要也來一杯？"], ["N", "妳喝。"], ["S", "他伸手把滑下來的毯子拉回 {heroName} 的肩上。拉好了，手卻沒有收回去。"], ["H", "那個……毯子已經蓋好了喔。"], ["N", "會滑。"], ["H", "所以你要一直拉著？"], ["N", "……到妳喝完為止。"]],
      c: [["那我喝慢一點", [["S", "那杯茶，{heroName} 喝了整整半個小時。"], ["N", "妳是在數茶葉嗎？"], ["H", "你手痠了？"], ["N", "沒有。慢慢喝。"]]], ["一口氣把茶喝完", [["N", "……喝這麼快做什麼。"], ["H", "這樣你就可以休息了啊。"], ["S", "沈曜看了一眼空杯子，起身又替她倒了一杯。"]]]] },
    p0: { cg: ["cg_sy_spa_love.jpg", 0, 6], l: [["H", "你幫我披毯子的動作，越來越熟練了耶。"], ["N", "妳每次都說不冷。"], ["H", "因為有男朋友會幫我披啊。"], ["S", "沈曜拉著毯子的手停了一下。"], ["N", "……所以是故意的。"], ["H", "被發現了。"], ["N", "下次直接說。我又不會不給。"]],
      c: [["那現在可以靠一下嗎？", [["S", "沈曜往旁邊挪了一點，剛好空出一個肩膀的位置。"], ["N", "茶拿好，別灑在我身上。"], ["S", "他嘴上這麼說，手已經把毯子拉過了兩個人的肩膀。"]]], ["把熱茶遞到他嘴邊", [["N", "燙。"], ["H", "你都還沒喝！"], ["S", "他低頭喝了一口，眼鏡立刻蒙上一層白霧。"], ["N", "……看吧。"]]]] },
    p1: { cg: ["cg_sy_spa_love2.jpg", 1, 6], cgKeep: 1, l: [["S", "夜裡的休息室點著蠟燭，毛毯又軟又暖。{heroName} 捧著熱茶，剛在沙發上坐好。"], ["S", "沈曜從身後抱住了她，額頭輕輕靠過來，眼睛已經閉上了。"], ["H", "沈曜？你累了嗎？"], ["N", "沒有。"], ["H", "那你在做什麼？"], ["N", "充電。"], ["H", "噗，你也會說這種話喔！"]],
      c: [["那要充多久？", [["N", "還早。現在只有百分之三。"], ["H", "那我的茶都要涼了。"], ["N", "涼了，我再幫妳倒。"], ["S", "他嘴上這麼說，手卻一點也沒有鬆開。"]]], ["不說話，安靜讓他抱著", [["S", "蠟燭的火光輕輕晃著，窗外的庭院很安靜。"], ["N", "……這樣很好。"], ["H", "怎樣很好？"], ["N", "很安靜。可是有妳。"]]]] } } },
  amusement_park: { closing: "走出遊樂園時，遠方又傳來一聲煙火。沈曜停下腳步，陪 {heroName} 看完了才走。", s: {
    p0: { cg: ["cg_sy_ferris_love.jpg", 0, 6], l: [["S", "摩天輪的車廂慢慢升高。{heroName} 靠在沈曜的肩上，兩個人的手牽在一起。"], ["H", "你看！那邊在放煙火！"], ["N", "嗯，看到了。"], ["H", "騙人，你根本沒有看窗外。那你說，剛剛是什麼顏色？"], ["N", "……妳先說。"], ["H", "你果然沒在看！"], ["N", "煙火每年都有。"]],
      c: [["那再坐一圈，這次要認真看", [["N", "可以。"], ["H", "你會看煙火嗎？"], ["N", "會看一發。"], ["H", "剩下的呢？"], ["N", "……妳話很多。"]]], ["把他的臉轉向窗外", [["S", "沈曜乖乖看了三秒，又轉了回來。"], ["N", "看完了。"], ["H", "才三秒！"], ["N", "夠了。"]]]] },
    p1: { cg: ["cg_sy_ferris_love.jpg", 3, 6], l: [["N", "妳第一次跟我來坐的時候，一直貼在窗邊。"], ["H", "你還記得喔？"], ["N", "記得。玻璃上都是妳的指紋。"], ["S", "今天的 {heroName} 沒有貼著窗戶，而是靠在他的肩上。"], ["H", "那你有沒有發現，我今天沒有去窗邊？"], ["N", "發現了。"], ["N", "這個位置，視野比較好。"]],
      c: [["靠著他，等車廂升到最高點", [["S", "車廂升到最高點，城市的聲音一下子變得好遠。"], ["N", "……可以停久一點。"], ["H", "你在跟摩天輪說話？"], ["N", "嗯。它比妳聽話。"]]], ["笑他今天很會說話", [["N", "沒有下次。"], ["H", "你每次都這樣說。"], ["N", "……那就下次再說。"]]]] } } }
};
/* 顧廷宇約會：f＝朋友、g＝曖昧、p＝交往後（格式同 SY_STAGE_DATES） */
const GT_STAGE_DATES = {
  shopping_street: { closing: "離開商店街時，顧廷宇很自然地接過了她手上的紙袋。", s: {
    f0: { cg: ["cg_gt_date_street.jpg", 1, 5], close: "離開飾品店時，顧廷宇很自然地替她拿著紙袋，讓她先把吊飾掛上包包。", l: [["S", "傍晚的飾品店裡，{heroName} 想幫自己的包包挑一個吊飾。"], ["H", "你看，這個星星的好可愛！"], ["N", "妳剛才進門，第一眼看的就是它。"], ["H", "真的嗎？那我剛剛繞那三圈在幹嘛？"], ["N", "確認其他的都沒有它好。"], ["N", "這樣買，不會後悔。"]],
      c: [["那就決定是它了", [["N", "很好。比妳選午餐的時候快多了。"], ["H", "午餐比較難選啊！"], ["S", "顧廷宇想了想，竟然點了點頭。"]]], ["問他平常都怎麼挑東西", [["N", "先問需不需要，再問會不會用。"], ["H", "那喜不喜歡呢？"], ["N", "……通常排在第三。"], ["H", "下次把它排第一個試試看！"]]]] },
    f3: { cg: ["cg_gt_date_corn.jpg", 4, 7], close: "離開商店街時，兩人手上都還有烤玉米的味道。", l: [["S", "商店街飄著香味，{heroName} 在一攤烤玉米前面停了下來。"], ["H", "顧總，你吃過這個嗎？"], ["N", "沒有。平常經過都是在趕時間。"], ["H", "那今天一定要吃！老闆，兩支！"], ["S", "顧廷宇接過玉米，看了很久，似乎在想要從哪裡開始吃。"], ["H", "直接咬就好了啦！"], ["N", "我穿的是白襯衫。"], ["H", "那你要小心一點喔。"]],
      c: [["拿紙巾幫他圍在領口", [["S", "顧廷宇低頭看了看胸前的紙巾，沒有拿下來。"], ["N", "這樣很奇怪嗎？"], ["H", "很可愛！我可以拍照嗎？"], ["N", "……只能拍一張。"]]], ["示範一次給他看", [["S", "{heroName} 用力咬了一大口，醬汁沾到了鼻尖。"], ["N", "我學會了。"], ["N", "也學會了要先拿紙巾。"]]]] },
    g0: { cg: ["cg_gt_date_street_love.jpg", 2, 6], l: [["H", "這枚星星胸針，別在哪裡比較好看呀？"], ["N", "我來。"], ["S", "顧廷宇微微彎下身，把胸針別在她的外套上。動作很慢，像在處理一份不能出錯的文件。"], ["H", "……還沒好嗎？"], ["N", "別動，會扎到。"], ["S", "兩人靠得很近，{heroName} 連呼吸都不敢太大聲。"], ["N", "好了。很適合妳。"]],
      c: [["問他：有沒有歪掉？", [["S", "顧廷宇看著她，過了一會兒，才把視線移回胸針上。"], ["N", "沒有。"], ["H", "你剛剛看的，不是胸針吧？"], ["N", "……再確認一次而已。"]]], ["小聲說：那我今天都不拿下來了", [["N", "那就別拿下來。"], ["S", "他說得很平靜，付帳的時候，卻把卡片拿反了。"], ["H", "你的卡片反了喔。"], ["N", "……我知道。"]]]] },
    g3: { cg: ["cg_gt_date_stationery.jpg", 3, 6], close: "離開文具店時，顧廷宇買了兩支一樣的筆，一支給了她。", l: [["S", "兩人走進商店街的一間文具店。{heroName} 要買新的筆，站在試寫的紙前面，一支一支地試。"], ["H", "這支好寫，這支也好寫……好難選喔。"], ["N", "我也試試看。"], ["S", "顧廷宇拿起一支筆，在紙上寫了幾個字，寫完卻馬上用手蓋住。"], ["H", "你寫了什麼？"], ["N", "沒什麼。"], ["H", "給我看啦！"], ["S", "{heroName} 拉開他的手。紙上端端正正，寫的是她的名字。"]],
      c: [["問他：為什麼寫我的名字？", [["N", "要試筆，總要寫點什麼。"], ["H", "一般人都是畫圈圈耶。"], ["N", "……我一拿起筆，就先想到這個。"]]], ["在旁邊寫上他的名字", [["S", "{heroName} 在自己的名字旁邊，寫下「顧廷宇」三個字。"], ["N", "這張紙，可以跟店員要嗎？"], ["H", "你要拿去做什麼？"], ["N", "留著。"]]]] },
    p0: { cg: ["cg_gt_date_street_pair.jpg", 0, 6], l: [["S", "夜晚的商店街亮起了燈串。{heroName} 牽著顧廷宇的手，另一隻手也挽了上去。"], ["H", "袋子給我拿一個嘛。"], ["N", "不用。妳現在兩隻手都很忙。"], ["H", "你是說我挽得太緊嗎？"], ["N", "我是說，這樣剛好。"], ["H", "那要是被認出來怎麼辦？"], ["N", "那明天請公關部早點上班。"]],
      c: [["那今天要一起逛到打烊", [["N", "好。"], ["H", "你明天不是有早會嗎？"], ["N", "出門之前，已經改到下午了。"], ["H", "原來你早就打算好了！"]]], ["從包包裡拿出剛買的小禮物", [["H", "其實，這個是買給你的！"], ["S", "盒子裡是一條深藍色的領帶。"], ["N", "……什麼時候買的？"], ["H", "你去結帳的時候啊。"], ["N", "明天開會，我就繫這條。"]]]] },
    p4: { cg: ["cg_gt_date_photobooth.jpg", 9, 12], cgKeep: true, close: "離開時，顧廷宇把其中一張大頭貼，收進了皮夾裡。", l: [["S", "商店街的角落，有一台拍大頭貼的機器。{heroName} 拉著顧廷宇的手，直接鑽了進去。"], ["N", "這裡面，會不會太小了？"], ["H", "就是要小啊！快點，要拍了！"], ["S", "倒數三秒，顧廷宇還在整理領子，第一張就拍完了。"], ["H", "廷宇，你怎麼像在拍證件照！"], ["N", "我沒有準備好。"], ["H", "那下一張，你要靠近一點喔。"], ["N", "多近？"], ["H", "這麼近！手也要比愛心，像我這樣。"], ["S", "{heroName} 把臉貼到他的臉旁邊。顧廷宇照著她的手勢，比得非常認真。"], ["N", "這樣對嗎？"], ["H", "對！看鏡頭，要笑喔！"], ["S", "快門響起的時候，顧廷宇看的不是鏡頭，是她。"]],
      c: [["你又沒有看鏡頭！", [["N", "有比看鏡頭更重要的事。"], ["N", "這張拍得很好。我要這張。"]]], ["這張我要設成手機桌布！", [["N", "不要給公司的人看到。"], ["H", "來不及了，我已經拍下來了！"], ["N", "……那也傳一張給我。"]]]] },
    p5: { cg: ["cg_gt_date_mugs.jpg", 3, 7], close: "結帳的時候，顧廷宇請店員把兩個杯子包在同一個盒子裡。", l: [["S", "兩人在商店街的生活用品店，看見一整排馬克杯。"], ["H", "廷宇，我們買一對杯子好不好？"], ["N", "好。妳要哪一種？"], ["H", "貓咪的！你用這個胖胖的，我用這個瘦瘦的。"], ["N", "為什麼我是胖的？"], ["H", "因為胖的比較可愛啊。"], ["N", "那應該給妳。"], ["H", "……你是在稱讚我，還是在說我胖？"]],
      c: [["假裝生氣，轉頭就走", [["S", "才走了兩步，手就被牽住了。"], ["N", "我是說，妳比較可愛。"], ["H", "這句還可以。原諒你了。"]]], ["問他：杯子要放在哪裡？", [["N", "我辦公室。"], ["H", "不怕同事看到嗎？"], ["N", "看到更好。這樣就不用解釋，我為什麼準時下班。"]]]] } } },
  park: { closing: "離開公園時，顧廷宇放慢了腳步，兩人又多走了一段路。", s: {
    f0: { cg: ["cg_gt_date_park.jpg", 1, 5], l: [["S", "午後的湖邊步道，陽光從樹葉間灑下來。顧廷宇難得沒有穿西裝。"], ["H", "然後導演就喊卡，結果我的鞋子還黏在地板上！"], ["N", "後來呢？"], ["H", "後來整個劇組都來幫我拔鞋子！你都不知道那個畫面有多好笑。"], ["N", "現在知道了。"], ["N", "難怪那天的拍攝報告上，寫著「因鞋子延誤十分鐘」。"]],
      c: [["那種事也會寫進報告？", [["N", "會。我當時還以為是錯字。"], ["H", "拜託你把那一頁撕掉！"], ["N", "不行。我打算留著。"]]], ["換你說一件好笑的事", [["S", "顧廷宇認真想了很久，久到兩人又走過了一座小橋。"], ["N", "我第一次主持會議，說錯了自己的名字。"], ["H", "真的假的！"], ["N", "真的。這件事沒有寫進報告。"]]]] },
    f1: { cg: ["cg_gt_date_park.jpg", 0, 5], l: [["H", "你平常週末都在做什麼啊？"], ["N", "看資料，或是看比較不急的資料。"], ["H", "那不是一樣嗎！"], ["N", "所以今天出來走走。"], ["S", "{heroName} 一路說個不停，顧廷宇放慢腳步，配合著她的速度。"], ["N", "妳繼續說。剛才那隻貓，後來怎麼了？"]],
      c: [["你真的有在聽耶！", [["N", "當然。貓叫布丁，第三天學會開冰箱。"], ["H", "你連這個都記得？"], ["N", "這比會議紀錄好記。"]]], ["指湖上的鴨子給他看", [["H", "你看！牠們排成一排！"], ["N", "隊形很整齊。"], ["H", "你是不是在想，牠們誰是負責人？"], ["N", "……最前面那隻。"]]]] },
    g0: { cg: ["cg_gt_date_park_love.jpg", 1, 6], l: [["S", "黃昏的湖邊有點涼。顧廷宇去買了兩杯熱飲回來。"], ["S", "他在 {heroName} 身旁坐下，肩膀輕輕碰到了她的。"], ["H", "好溫暖喔。"], ["N", "嗯。"], ["H", "你怎麼一直看我？我臉上沾到什麼了嗎？"], ["N", "沒有。剛才想說什麼，忽然忘了。"], ["H", "你也會忘記事情喔？"]],
      c: [["那想起來再告訴我", [["N", "好。"], ["S", "天色慢慢暗下來。其實他一直都記得，只是還沒有說。"], ["H", "想起來了嗎？"], ["N", "還沒。再坐一會兒吧。"]]], ["把圍巾分他一半", [["N", "妳會冷。"], ["H", "兩個人一起圍就不會啦。"], ["S", "顧廷宇低下頭，讓她把圍巾的一端繞到自己肩上，安靜了很久。"], ["N", "……確實比較暖。"]]]] },
    g1: { cg: ["cg_gt_date_park_love.jpg", 0, 5], l: [["H", "你看，夕陽快要掉到湖裡了。"], ["N", "嗯，很漂亮。"], ["H", "你根本沒有在看湖。"], ["N", "有。剛才看過了。"], ["S", "{heroName} 低頭捧著紙杯，怎麼也藏不住笑。"], ["N", "小心燙。"]],
      c: [["你這樣說話，我會誤會的", [["S", "顧廷宇轉著手裡的紙杯，沒有馬上回答。"], ["N", "如果不是誤會呢？"], ["S", "風吹過湖面，兩個人都沒有再說話。"]]], ["問他明天幾點開會", [["N", "九點。"], ["H", "那不是該回去了？"], ["N", "還有十五個小時。"], ["H", "你連這個都算！"], ["N", "我算的是，還可以坐多久。"]]]] },
    p0: { cg: ["cg_gt_date_park_pair.jpg", 0, 6], l: [["S", "夕陽快要下山了。野餐墊上，顧廷宇從身後輕輕抱著 {heroName}，閉上了眼睛。"], ["H", "你睡著了嗎？"], ["N", "沒有，在休息。"], ["H", "你也會休息喔？"], ["N", "最近剛學會。"], ["H", "可是夕陽好漂亮耶，你都沒看到！"], ["N", "妳說給我聽就好。"]],
      c: [["一句一句說給他聽", [["H", "天空是橘色的，湖面在發光，還有一隻鴨子迷路了。"], ["N", "往哪邊走？"], ["H", "往我們的咖啡這邊走！"], ["N", "……這比我自己看還清楚。"]]], ["轉過頭，叫他自己看", [["S", "顧廷宇睜開眼睛，先看到的卻是她。"], ["N", "看到了。"], ["H", "夕陽在那邊啦！"], ["N", "嗯。等一下再看。"]]]] },
    p1: { cg: ["cg_gt_date_park_love.jpg", 0, 5], l: [["N", "拿鐵，少糖，溫度調低一點。"], ["H", "你記得好清楚喔。"], ["N", "女朋友的喜好，排在所有資料的最前面。"], ["H", "比合約還前面？"], ["N", "合約有副本，妳只有一個。"], ["S", "{heroName} 笑得差點把咖啡灑出來，整個人都靠到了他身上。"]],
      c: [["那你要好好保管喔", [["N", "一直都有。"], ["H", "放在哪裡保管？"], ["S", "顧廷宇往她身邊又坐近了一點。"], ["N", "這裡。"]]], ["考他：我最喜歡什麼季節？", [["N", "秋天。可以圍圍巾，又還不會冷到走不動。"], ["H", "一百分！"], ["N", "有獎品嗎？"], ["S", "{heroName} 把自己的咖啡遞了過去。他喝了一口，沒有還給她。"]]]] },
    p2: { cg: ["cg_gt_date_park_love.jpg", 1, 5], l: [["H", "你今天怎麼有空？不是說這週都排滿了嗎？"], ["S", "顧廷宇捧著熱咖啡，看著坐在身旁的她。"], ["N", "改期了。"], ["H", "欸，沒關係嗎？"], ["N", "會議可以改到明天，今天的夕陽不行。"], ["H", "你最近說話越來越會了耶。"]],
      c: [["是不是誰教你的？", [["N", "妳。"], ["H", "我哪有教你這個！"], ["N", "妳每次開心，都會直接說出來。我在學。"]]], ["靠在他肩上，陪他看完夕陽", [["S", "最後一點陽光沉進湖裡，兩個人都沒有急著站起來。"], ["N", "明天也排了一樣的時間。"], ["H", "你不是說明天要開會？"], ["N", "開完再來。"]]]] } } },
  spa: { closing: "離開 SPA 館時，顧廷宇替 {heroName} 按著門，等她先走。", s: {
    f0: { cg: ["cg_gt_date_spa.jpg", 1, 5], l: [["S", "SPA 館的休息室裡，兩人各坐一張單人沙發，桌上擺著鮮花和剛泡好的茶。"], ["H", "剛剛芳療師說，你的肩膀硬得像會議桌！"], ["N", "她沒有說會議桌。"], ["H", "她說「像木板」，我幫你翻譯了一下。"], ["S", "顧廷宇端著茶杯，終於忍不住笑了出來。"], ["N", "那妳呢？她說妳什麼？"]],
      c: [["她說我很健康！", [["N", "她說的是「睡太少」。我聽見了。"], ["H", "你偷聽！"], ["N", "簾子很薄。今天早點休息。"]]], ["她說我話很多", [["N", "這一點，我可以作證。"], ["H", "喂！"], ["N", "我沒有說不好。平常太安靜了。"]]]] },
    f1: { cg: ["cg_gt_date_spa.jpg", 0, 5], l: [["H", "沒有穿西裝的你，看起來好不習慣。"], ["N", "我也不習慣，一直在找口袋。"], ["H", "你找口袋做什麼？"], ["N", "拿手機。後來才想起來，手機鎖在櫃子裡。"], ["H", "那你現在是不是很焦慮？"], ["N", "前十分鐘是。現在還不錯。"]],
      c: [["那我們再坐十分鐘", [["N", "好。"], ["S", "十分鐘過去了，誰也沒有提起時間。"], ["N", "茶還有半壺。"], ["H", "那就喝完再走！"]]], ["告訴他這杯是洋甘菊茶", [["N", "有什麼作用？"], ["H", "放鬆啊。"], ["N", "難怪。我剛才差點想把明天的會議取消。"]]]] },
    g0: { cg: ["cg_gt_date_spa_love.jpg", 2, 6], l: [["S", "傍晚的休息室很安靜。{heroName} 說到一半，聲音越來越小。"], ["N", "後來呢？"], ["S", "沒有回答。她的頭輕輕靠在了顧廷宇的肩上。"], ["S", "他端著茶杯，一動也不敢動。"], ["H", "嗯……我沒有睡著喔……"], ["N", "我知道。"], ["N", "沒睡著的話，就再靠一會兒。"]],
      c: [["迷迷糊糊地說：五分鐘就好", [["S", "{heroName} 再睜開眼睛的時候，窗外的燈全亮了。"], ["H", "現在過了多久？"], ["N", "五分鐘。"], ["H", "騙人，明明過了一個小時！"], ["N", "是嗎？我沒有看時間。"]]], ["忽然驚醒，趕緊坐直", [["H", "對不起！我是不是壓到你了？"], ["N", "沒有。"], ["H", "可是你的手都僵掉了！"], ["N", "……是茶杯端太久了。"]]]] },
    g1: { cg: ["cg_gt_date_spa_love.jpg", 1, 5], l: [["N", "累了？"], ["S", "{heroName} 撐不住眼皮，整個人歪了過來，剛好靠在他的肩膀上。"], ["H", "借我靠一下……你的肩膀好硬喔。"], ["N", "抱歉。"], ["H", "你幹嘛道歉啦……"], ["N", "下次我會先放鬆一點。"]],
      c: [["還有下次喔？", [["N", "妳想的話。"], ["S", "身旁沒有回答，只剩下平穩的呼吸聲。"], ["N", "……好好休息。"]]], ["那我要先預約", [["N", "預約什麼？"], ["H", "你的肩膀。"], ["N", "可以。這一項，不用排隊。"]]]] },
    p0: { cg: ["cg_gt_date_spa_pair.jpg", 1, 6], l: [["N", "妳先喝，我不急。"], ["S", "{heroName} 雙手捧著茶杯，直接送到了他嘴邊。"], ["H", "來，喝一口。"], ["N", "……我自己可以。"], ["H", "今天不准你自己動手！昨天是誰開會開到半夜？"], ["S", "顧廷宇看著她，最後還是低頭喝了一口。"], ["H", "好喝嗎？"]],
      c: [["等他老實回答", [["N", "好喝。"], ["H", "你平常只喝黑咖啡，怎麼知道好不好喝？"], ["N", "妳拿來的，都好喝。"]]], ["把毯子拉高，替他蓋好", [["N", "妳是不是把我當成病人了？"], ["H", "是把你當成男朋友。"], ["S", "顧廷宇安靜了一會兒，把毯子的另一半也拉到了她身上。"]]]] },
    p1: { cg: ["cg_gt_date_spa_love.jpg", 0, 5], l: [["S", "{heroName} 一坐下，就熟門熟路地靠上了顧廷宇的肩膀。"], ["N", "今天這麼快？"], ["H", "男朋友的肩膀，有我的專屬位子啊。"], ["N", "那這個位子，什麼時候要續約？"], ["H", "還要續約喔？"], ["N", "不用。當初簽的就是長期。"]],
      c: [["我怎麼不記得有簽？", [["N", "妳點頭的那一天。"], ["H", "那個也算簽約？"], ["N", "對我來說，算。"]]], ["閉上眼睛，直接睡著", [["S", "顧廷宇低頭看了她很久，輕輕把茶杯放回桌上。"], ["N", "……今天也辛苦了。"], ["S", "她沒有回答，嘴角卻彎了起來。"]]]] } } },
  cinema: { closing: "散場的燈亮起來，顧廷宇等 {heroName} 把東西收好，才跟著站起身。", s: {
    f0: { cg: ["cg_gt_date_cinema.jpg", 1, 5], l: [["S", "電影快開始了，顧廷宇捧著一大桶爆米花坐了下來。"], ["N", "給妳。"], ["H", "這桶也太大了吧！"], ["N", "店員說，兩個人看電影，買這個最划算。"], ["H", "你果然是看划不划算！"], ["N", "而且妳剛才盯著它看了很久。"]],
      c: [["那你也要一起吃", [["N", "我不太吃這個。"], ["S", "電影演到一半，桶子已經見底了。"], ["H", "你不是說不太吃嗎？"], ["N", "……總不能浪費。"]]], ["小聲問他喜歡哪種電影", [["N", "結局交代清楚的。"], ["H", "可是聽說這部是開放式結局耶。"], ["N", "那散場之後，妳說說看妳的版本。"]]]] },
    f1: { cg: ["cg_gt_date_cinema.jpg", 0, 5], l: [["H", "開始了開始了！"], ["N", "還在播廣告。"], ["H", "廣告也很好看啊！咦，這支是我們公司的！"], ["N", "嗯。我想看看觀眾的反應。"], ["H", "你連看電影都在上班！"], ["N", "廣告播完就下班。先吃爆米花。"]],
      c: [["那現在正式下班了喔", [["N", "好。"], ["S", "銀幕暗下來的那一刻，他真的把手機關機了。"], ["H", "哇，我要記下來，今天是歷史性的一天。"]]], ["幫他觀察後面的觀眾", [["H", "後面那排有人笑了！"], ["N", "第幾秒？"], ["H", "……你不是說要下班！"]]]] },
    g0: { cg: ["cg_gt_date_cinema_love.jpg", 2, 5], l: [["S", "電影演到最安靜的地方，{heroName} 沒聽清楚銀幕上的台詞。"], ["H", "他剛剛說什麼？"], ["S", "她轉過頭，才發現顧廷宇也正好靠了過來。兩個人的臉，近得看得見彼此眼裡的光。"], ["N", "他說，「我等了很久。」"], ["H", "……喔。"], ["N", "後面還有一句。"]],
      c: [["問他後面那句是什麼", [["N", "「但是值得。」"], ["S", "他說完之後，沒有馬上坐回去。"], ["H", "這是電影的台詞，對吧？"], ["N", "……對。電影裡也有。"]]], ["慌張地伸手去拿爆米花", [["N", "那是妳的可樂。"], ["H", "我、我知道！我剛好口渴！"], ["S", "顧廷宇沒有拆穿她，只是把爆米花推了過去。"]]]] },
    g1: { cg: ["cg_gt_date_cinema_love.jpg", 2, 6], l: [["H", "這部片好難懂喔。那個人到底是好人還是壞人？"], ["N", "要我說嗎？"], ["S", "顧廷宇靠過來，壓低了聲音。{heroName} 的手停在扶手上，差點忘了自己問過什麼。"], ["N", "他每次說謊，都會先移開視線。"], ["H", "那你呢？你說謊的時候會怎樣？"], ["N", "妳可以看看。"], ["S", "他一直看著她，沒有移開。"]],
      c: [["那我問你，今天開心嗎？", [["N", "開心。"], ["S", "他的視線還是沒有移開。"], ["H", "……好，我相信你。"]]], ["自己先移開了視線", [["S", "{heroName} 飛快地轉回去看銀幕。"], ["N", "妳剛才說了什麼謊？"], ["H", "我什麼都沒說！"], ["N", "嗯。那就是想到了什麼。"]]]] },
    p0: { cg: ["cg_gt_date_cinema_pair.jpg", 0, 6], l: [["S", "銀幕上的主角終於在一起了。{heroName} 靠在顧廷宇的肩上，笑得比誰都開心。"], ["H", "我就說他們會在一起嘛！"], ["N", "嗯，妳說對了。"], ["H", "你剛剛有看到那段告白嗎？"], ["N", "沒有。我在看妳的反應。"], ["S", "兩人的手一直牽著，從開場到現在，誰也沒有鬆開。"], ["H", "那你給我的反應打幾分？"]],
      c: [["等他打分數", [["N", "滿分。"], ["H", "你打分數也太隨便了吧！"], ["N", "評審只有我一個，我說了算。"]]], ["問他：那我們的那段告白呢？", [["N", "那天，我準備了三個版本。"], ["H", "三個？那你說的是哪一個？"], ["N", "都沒用上。看到妳，就全部忘了。"]]]] },
    p1: { cg: ["cg_gt_date_cinema_love.jpg", 1, 5], l: [["H", "你剛剛是不是都沒有在看電影？"], ["S", "顧廷宇靠了過來，聲音壓得很低。"], ["N", "有。看了一半。"], ["H", "那另一半的時間呢？"], ["N", "在看女朋友。"], ["H", "你、你這樣很浪費票錢耶！"]],
      c: [["那你說說看劇情", [["N", "男主角很忙，女主角很包容。"], ["H", "後來呢？"], ["N", "後來他學會了準時下班。"], ["H", "這部片才沒有演這個！"]]], ["牽住他的手", [["S", "顧廷宇反過來握住她的手，放在兩人中間的扶手上。"], ["N", "這樣，票錢就值得了。"], ["H", "……你真的很會算耶。"]]]] },
    p2: { cg: ["cg_gt_date_cinema_love.jpg", 1, 5], l: [["H", "你靠這麼近做什麼？"], ["S", "顧廷宇沒有退開，在黑暗裡看著她。"], ["N", "銀幕太亮了。"], ["H", "那跟靠過來有什麼關係？"], ["N", "這個角度，剛好看得清楚妳。"], ["H", "……電影都要演完了啦。"]],
      c: [["那你有看懂嗎？", [["N", "沒有。"], ["H", "你居然承認得這麼快！"], ["N", "所以下禮拜要再來一次。"]]], ["遞一顆爆米花堵住他的嘴", [["S", "顧廷宇愣了一下，還是乖乖吃了下去。"], ["N", "甜的。"], ["H", "你不是說不太吃嗎？"], ["N", "妳給的例外。"]]]] } } }
};
const STAGE_DATES = { shenYao: SY_STAGE_DATES, guTingYu: GT_STAGE_DATES };
// 重要劇情的 CG：從 from 開頭的那句開始出現，到選項為止
const ROMANCE_EVENT_CG = { lml_tension_dressing: { src: "assets/cg_lml_tension_room.jpg", from: "妳今天在台上", bg: "stage" }, gt_confession_park: { src: "assets/cg_gt_confess_park.jpg", from: "他低頭看著妳", bg: "park" }, gt_tension_office: { src: "assets/cg_gt_tension_office.jpg", from: "他靠坐在辦公桌邊", bg: "office", after: true }, sy_tension_studio: { src: "assets/cg_sy_studio_piano.jpg", from: "他坐在鋼琴前", bg: "training", after: true }, sy_confession_ferris: { src: "assets/cg_sy_confess.jpg", from: "他重新看向妳" } };
function cgFromLine(r, lines, bg) {
  const at = r ? lines.findIndex((l) => l.text.startsWith(r.from)) : -1; if (at < 0) return lines;
  new Image().src = r.src; return lines.map((l, i) => (i >= at ? { ...l, endCg: r.src, endCgBg: bg } : l));
}
const romanceCgLines = (id, lines) => cgFromLine(ROMANCE_EVENT_CG[id], lines, (ROMANCE_EVENT_CG[id] || {}).bg || "street");
const romanceCgAfter = (id, lines) => { const r = ROMANCE_EVENT_CG[id]; return r && r.after ? lines.map((l) => ({ ...l, endCg: r.src, endCgBg: r.bg })) : lines; };   // 選完選項後圖留著
const syStage = (ch = "shenYao") => {   // p 交往後、g 曖昧、"" 朋友
  const s = getRelationshipStage(state, ch), rel = (state.relationships || {})[ch] || {}; if (s === "dating") return "p";
  const other = (window.Celebs && Celebs.C().partner) || getRelationshipStage(state, ch === "shenYao" ? "guTingYu" : "shenYao") === "dating", hurt = rel.confessionRejectedAtWeek > 0 && state.week - rel.confessionRejectedAtWeek < RIVALRY_CONFIG.confessionCooldownWeeks;
  return !other && !hurt && (ch === "shenYao" ? syTensionDone() : (state.triggeredRomanceEvents || []).includes("gt_tension_office")) && (s === "flirt" || s === "confession") ? "g" : "";   // 看過心動事件、沒有其他對象、沒有剛被婉拒，才算曖昧
};
const syLine = ([w, t], n) => ({ speaker: w === "S" ? "系統" : w === "H" ? "{heroName}" : n, text: t });
window.leadStage = syStage;   // 節日邀約用：判斷沈曜／顧廷宇是不是正在曖昧
function syStageEvent(ev, venue, id) {   // 保留原事件的好感、紀錄與放鬆效果，只換台詞和圖
  const n = CHARACTERS_META[ev.character].name, D = STAGE_DATES[ev.character][venue], x = D.s[id], [file, f, t] = x.cg || [null, 0, -1], src = "assets/" + file, bg = { shopping_street: "street", zoo: "v_zoo", botanic: "v_botanic", gallery: "v_gallery" }[venue] || venue; if (file) new Image().src = src;
  return { ...ev, cg: null, lines: x.l.map((l, i) => ({ ...syLine(l, n), ...(i >= f && i <= t ? { endCg: src, endCgBg: bg } : {}) })),
    choices: ev.choices.slice(0, x.c.length).map((c, i) => ({ ...c, text: x.c[i][0], after: [...x.c[i][1].map((l) => ({ ...syLine(l, n), ...(x.cgKeep ? { endCg: src, endCgBg: bg } : {}) })), ...(x.close || D.closing ? [syLine(["S", x.close || D.closing], n)] : [])], onPick: () => { c.onPick(); return x.close || D.closing; } })) };
}
// 朋友階段（原本的約會台詞）：圖只配給台詞對得上的句子；[開頭, 從第幾句, 到第幾句]
const SY_FRIEND_CG = { shopping_street: [["商店街人擠", 1, 2], ["兩人沿著商店街", 6, 6]], park: [["總算有點像", 1, 2], ["兩人坐在公園", 4, 5]], cinema: [["爆米花買這麼大桶", 0, 2], ["片尾名單", 0, 4]] };
function syFriendCg(ev, venue) {
  const r = ev && ev.cg && (SY_FRIEND_CG[venue] || []).find(([t]) => ev.lines[0].text.startsWith(t)); if (!r) return ev;
  new Image().src = ev.cg; return { ...ev, cg: null, lines: ev.lines.map((l, i) => (i >= r[1] && i <= r[2] ? { ...l, endCg: ev.cg, endCgBg: ev.bg } : l)) };
}
function stageDraw(ids, n, cg) {   // 沒看過的先演。交往後順序隨機；都看過以後，只挑有圖的段落，同地點的照片輪流出現
  const min = Math.min(...ids.map(n)), low = ids.filter((k) => n(k) === min); if (ids[0][0] !== "p") return low[0];
  const all = min ? ids.filter((k) => cg(k)) : [], pic = all.length ? cgOldest(all, (k) => "assets/" + cg(k)[0]) : [], from = pic.length ? pic : low; return from[Math.floor(Math.random() * from.length)];
}
function gtStagePick(ev, venue) {   // 顧廷宇：三個階段都有專屬台詞；都看過之後，第一年朋友／第二年以後曖昧偶爾回到原本的短台詞（曖昧用舊的約會圖）
  const D = GT_STAGE_DATES[venue], st = syStage("guTingYu") || "f", log = (state.syStageLog = state.syStageLog || {}), ids = Object.keys(D.s).filter((k) => k[0] === st && (state.affection.guTingYu || 0) >= (D.s[k].min || 0)), n = (k) => log["gt_" + venue + "_" + k] || 0;
  if (ids.every(n) && (st === "f" ? state.week <= 52 : st === "g" && state.week > 52) && !CG_FREE && Math.random() < 1 / 3) return st === "g" ? ev : { ...ev, cg: null };
  const id = stageDraw(ids, n, (k) => D.s[k].cg), min = n(id); log["gt_" + venue + "_" + id] = min + 1;
  return syStageEvent(ev, venue, id);
}
const _pickCharSyStage = window.pickCharEvent;
window.pickCharEvent = function (ch, ctx = {}) {
  let ev = _pickCharSyStage(ch, ctx);
  if (ch === "shenYao" && ctx.venue === "amusement_park" && ev && String(ev.id).startsWith("date_") && syStage() === "p") ev = { ...ev, id: `xdate_shenYao_amusement_park_${state.week}`, choices: [0, 1].map(() => ({ effects: {}, affection: {}, onPick: () => "" })) };   // 交往後的摩天輪；第一次去仍先演原本的摩天輪事件
  if (ch === "guTingYu" && ev && GT_STAGE_DATES[ctx.venue] && String(ev.id).startsWith("xdate_")) return gtStagePick(ev, ctx.venue);
  const D = ch === "shenYao" && ctx.venue && SY_STAGE_DATES[ctx.venue], st = D && ev && String(ev.id).startsWith("xdate_") ? syStage() : "";
  if (!st) return D && ev && String(ev.id).startsWith("xdate_") ? syFriendCg(ev, ctx.venue) : ev;
  const log = (state.syStageLog = state.syStageLog || {}), ids = Object.keys(D.s).filter((k) => k[0] === st); if (!ids.length) return ev;
  const n = (k) => log[ctx.venue + "_" + k] || 0, fresh = ids.filter((k) => !n(k));
  if (st !== "p" && !fresh.length && ctx.venue !== "amusement_park" && !CG_FREE && Math.random() < 1 / 3) return { ...ev, cg: null };   // 都看過之後，偶爾回到原本的約會台詞
  const id = stageDraw(ids, n, (k) => D.s[k].cg); log[ctx.venue + "_" + id] = n(id) + 1;
  return syStageEvent(ev, ctx.venue, id);
};
Object.assign(window, { EXCLUSIVE_DATE_SCRIPTS, SY_STAGE_DATES, GT_STAGE_DATES, ROMANCE_EVENT_CG, romanceCgLines, romanceCgAfter, syStageEvent, syFriendCg, gtStage: () => syStage("guTingYu") || "f" });

const STAR_CG_READY = new Set(["star_cg_demo_restoration","star_cg_familiar_melody","star_cg_melody_anomaly","star_cg_score_check","star_cg_shenyao_console","star_cg_yucheng_listening","star_cg_yucheng_recording","star_e01_project_notice","star_e06_old_photo_back","star_e06_old_photo_closeup","star_e07_gu_tingyu_archive","star_e08_gu_tingyu_office","star_e09_archive_box","star_e10_old_news_report","star_e12_gu_tingyu_listening","star_e15_mother_and_baby","star_e15_mother_piano","star_e15_mother_writing_song","star_e16_stage_white_dress","star_hero_listen_headphones","star_hero_notebook_calm","star_hero_notebook_tears","star_hero_reading_magazine","star_hero_sing_cream","star_hero_sing_open"]);

/* =====================================================================
 * 【CG 出現頻率】主線《未完成的星光》＞戀愛主線（心動、告白、第一次約會、角色主線）、得獎、殺青＞一般角色事件＞一般約會
 *   ★ 目前 CG_FREE 開著，以下的間隔都不生效，只剩好感門檻（圖屬於哪個階段）
 *   - 主線、戀愛主線、得獎、殺青、結局：一定出現，不受限制
 *   - 沈曜、顧廷宇的單次事件：一局只演一次，演出時一定有圖；撞到主線圖或別的事件圖時往後挪（最多等 3 週），不拿掉圖
 *   - 主線密集的那幾週：一般約會圖拉開；當週有主線圖就不放
 *   - 主線安靜的時候：放寬；超過 4 週都沒有圖，下一次約會一定有，當作驚喜
 *   - 交往中的對象：約會圖不受以上限制，每次約會都放；都看過以後，最久沒出現的照片先輪
 *   - 沒放圖的那次改用立繪演，對話、選項、好感都一樣
 * ===================================================================== */
const CG_FREE = true;   // true＝所有 CG 不限流：有圖就放，不看間隔、年度張數，也不往後挪；改成 false 就回到下面的頻率
const CG_GAP = { stretch: 3, quiet: 4, near: 2, event: 2, hold: 3,   // 單位：週。stretch＝主線圖後幾週內算密集；near＝事件圖與約會圖彼此的間隔；event＝兩個角色事件的間隔；hold＝角色事件最多往後挪幾週
  busy: { fresh: 6, replay: 8, again: 26 }, calm: { fresh: 3, replay: 5, again: 12 } };
const CG_MINOR = new Set(["sy_cg_03_rain_piano", "sy_cg_04_ktv_duet", "sy_cg_05_ferris_wheel", "sy_cg_06_recording_booth", "gt_y1_w18_contract_handoff", "gt_y1_w33_risk_briefing", "gt_elevator_familiar_check", "gt_friend_office_tea", "gt_reconcile_after_reject", "gt_ev_ferris_view", "gt_ev_ktv_surprise"]);   // 初見、年度回顧、戀愛階段不在這裡：一定有圖
const cgOrdinary = new Set();   // 這次放行的一般約會圖；其餘走 openCg 的都算主線
function cgLog() { const L = (state.cgLog = state.cgLog || {}); L.at = L.at || {}; return L; }
const cgSince = (w) => (w == null || w > state.week ? 999 : state.week - w);
const cgLevel = () => (cgSince(cgLog().main) <= CG_GAP.stretch ? CG_GAP.busy : CG_GAP.calm);
const cgMainNow = () => cgSince(cgLog().main) < 1 || cgSince(cgLog().award) < 1;
function cgEventRoom() { return !cgMainNow() && cgSince(cgLog().event) >= CG_GAP.event; }   // 這週適不適合演角色事件
function cgHold(id) {   // 這週太擠就先挪後；等滿 3 週一定演
  if (CG_FREE || !CG_MINOR.has(id)) return false;
  const L = cgLog(), W = (L.wait = L.wait || {}), star = !cgState.open && starPick();
  if (cgEventRoom() && !(star && (star.lines || []).some((l) => STAR_CG_READY.has(l[2])))) return false;
  if (W[id] == null || W[id] > state.week) W[id] = state.week;
  return state.week - W[id] < CG_GAP.hold;
}
const _pickGuY1Hold = pickGuY1Event, _pickGuExtraHold = pickGuExtraEvent, unlessHold = (e) => (e && cgHold(e.id) ? null : e);
pickGuY1Event = function () { return unlessHold(_pickGuY1Hold()); };
pickGuExtraEvent = function () { return unlessHold(_pickGuExtraHold()); };
function cgStoryDue() {   // 這一週還有主線／戀愛主線的圖要出現
  if (window.hurtDue && hurtDue()) return true;
  if ((window.__weekDates || []).some((p) => p.isConfession || p.romanceEventId)) return true;
  if (!cgState.open) { const e = starPick(); if (e && (e.lines || []).some((l) => STAR_CG_READY.has(l[2]))) return true; }
  const g = pickGuY1Event(); if (g && GU_Y1_CG[g.id]) return true;
  const v = pickGuLove(); if (v && v.cgAt) return true; if (pickGuFlirt()) return true;
  const y = pickSyStory(); if (y && (y.cgAt || (y.choices || []).some((c) => c.cgAt))) return true;
  const x = pickGuExtraEvent(); if (x && x.cg) return true;
  const r = window.Celebs && Celebs.routeDue && Celebs.routeDue(); return Boolean(r && r.ev.cg);
}
const cgLove = (ch) => Boolean(ch && ch !== "yeZhiXia" && (getRelationshipStage(state, ch) === "dating" || (window.Celebs && Celebs.C().partner === ch)));   // 交往中：約會圖不限次數
function cgOldest(list, src) {   // 最久沒出現的照片先輪
  const at = (x) => cgLog().at[cgBase(src(x))] ?? -1, m = Math.min(...list.map(at)); return list.filter((x) => at(x) === m);
}
function cgRoom(src) {   // 一般約會這次能不能放圖
  if (CG_FREE) return true;
  const L = cgLog(), g = cgLevel();
  if (cgMainNow() || cgSince(L.event) < CG_GAP.near || cgSince(L.date) < (L.at[src] != null ? g.replay : g.fresh)) return false;
  return cgSince(L.at[src]) >= g.again && !cgStoryDue();
}
// 好一陣子沒有圖了：下一次約會不受單一角色的冷卻限制
const cgSurprise = () => { const L = cgLog(); return cgLevel() === CG_GAP.calm && Math.min(cgSince(L.main), cgSince(L.date), cgSince(L.event)) >= CG_GAP.quiet; };
// 同一個地點有好幾幕（圖和對話不同）：最久沒出現的先輪；沒寫 lines 的用原本地點的對話。補圖時加一筆即可（檔名也要加進 DATE_CG_READY）
const DATE_SCENES = {
  linMoLi: { park: [
    { cg: "images/cg_lml_park_swing_v2.jpg" },
    { cg: "images/cg_lml_park_grass.jpg",
      lines: [
        { speaker: "系統", text: "下午的公園，草地上開滿了小花。林茉莉和 {heroName} 頭靠著頭，一起躺了下來。" },
        { speaker: "林茉莉", text: "躺在這裡，好像什麼事都不急了耶。" },
        { speaker: "夏雨澄", text: "你剛剛不是說，躺五分鐘就要起來嗎？" },
        { speaker: "林茉莉", text: "那是五分鐘前的我說的！" },
        { speaker: "林茉莉", text: "不管榜單怎麼變，你永遠是我最想分享好消息的人。" },
        { speaker: "夏雨澄", text: "我也是，有你在我就不會孤單。" }
      ],
      choices: [
        { label: "聽她聊對未來戲路的期待", internalEffects: { affection: { linMoLi: 7 }, stress: -8 }, reply: "林茉莉眼睛亮晶晶的：『等我演到想演的角色，第一個請你吃飯！』" },
        { label: "幫她把頭髮上的花瓣拿掉", internalEffects: { affection: { linMoLi: 6 }, stress: -7 }, reply: "林茉莉笑個不停：『你自己頭上更多啦！』" }
      ],
      closing: "兩個人一直躺到太陽偏西，才拍拍裙子站起來。" }
  ] }
};
const _buildScene = buildAlignedDateSession;
buildAlignedDateSession = function (s, charId, venueId) {
  const session = _buildScene(s, charId, venueId), list = session && session.cgPath && (DATE_SCENES[charId] || {})[session.venueId];
  if (!list) return session;
  const at = (x) => cgLog().at[dateCgImage(charId, x.cg)] ?? -1, pick = list.reduce((a, b) => (at(b) < at(a) ? b : a)), base = pick.lines ? pick : EXCLUSIVE_DATE_SCRIPTS[charId][session.venueId];
  return { ...session, cgPath: pick.cg, lines: base.lines, choices: base.choices, closing: base.closing };
};
const _pickExclusiveBudget = pickExclusiveCG;
pickExclusiveCG = function (s, ch, script, config) {
  if (script && script.cg && cgLove(ch)) return script.cg;
  if (script && script.cg && (CG_FREE || cgSurprise()) && (s.affection[ch] || 0) >= (script.cgMinAffection ?? CG_THROTTLE_CONFIG.defaultCgMinAffection)) return script.cg;
  return _pickExclusiveBudget(s, ch, script, config);
};
window.cgTrim = function (ev, ch) {   // 約會事件：放行就原樣，不放行就拿掉圖、保留台詞
  if (!ev) return ev;
  const src = ev.cg || (ev.lines.find((l) => l.endCg) || (ev.choices || []).flatMap((c) => c.after || []).find((l) => l.endCg) || {}).endCg; if (!src) return ev;   // 也認得選了選項才出現的圖
  if (cgLove(ch || ev.character) || cgRoom(src)) { cgOrdinary.add(src); return ev; }
  const cut = (l) => (l.endCg ? { ...l, endCg: null, endCgBg: null } : l);
  return { ...ev, cg: null, lines: ev.lines.map(cut), choices: (ev.choices || []).map((c) => (c.after ? { ...c, after: c.after.map(cut) } : c)) };
};
// 同一幕有兩張圖：每次播放隨機挑一張，整段劇情都用同一張；補圖後把檔名加進來即可
const CG_ALT = { "assets/cg_gt_tension_office.jpg": ["assets/cg_gt_tension_office_v2.jpg"], "assets/cg_gt_y1_elevator.jpg": ["assets/cg_gt_y1_elevator_v2.jpg"], "assets/cg_gt_date_spa.jpg": ["assets/cg_gt_date_spa_v2.jpg"] };
const cgBase = (src) => Object.keys(CG_ALT).find((k) => CG_ALT[k].includes(src)) || src;   // 頻率紀錄一律記在原圖上
function cgShuffle(ev) {
  const pick = {}, sw = (s) => { if (!s || !CG_ALT[s]) return s; if (!pick[s]) { const a = [s, ...CG_ALT[s]]; pick[s] = a[Math.floor(Math.random() * a.length)]; new Image().src = pick[s]; } return pick[s]; };
  const ln = (l) => (l && l.endCg && CG_ALT[l.endCg] ? { ...l, endCg: sw(l.endCg) } : l);
  return { ...ev, cg: sw(ev.cg), lines: (ev.lines || []).map(ln), choices: (ev.choices || []).map((c) => (c.after ? { ...c, after: c.after.map(ln) } : c)) };
}
const _openCgBudget = window.openCg;
window.openCg = function (ev) {
  if (ev && ev.cg && !state.ended && !window.MEMOIR_ON) { const L = cgLog(), src = cgBase(ev.cg), ord = cgOrdinary.has(src); L[ord ? "date" : CG_MINOR.has(ev.id) || /cg_day_/.test(src) ? "event" : "main"] = state.week; L.at[src] = state.week; cgOrdinary.delete(src); }
  return _openCgBudget.apply(this, arguments);
};
window.cgStarShown = function () { cgLog().main = state.week; };
const _playStoryBudget = window.playStoryEvent;
window.playStoryEvent = function (ev, bgKey, done) {
  return _playStoryBudget.call(this, ev ? cgShuffle(ev) : ev, bgKey, done);
};
const _pickCharBudget = window.pickCharEvent;
window.pickCharEvent = function (ch, ctx = {}) {
  const ev = _pickCharBudget(ch, ctx);
  if (ev && !ctx.venue && ev.cg && cgHold(ev.id)) return null;   // 巧遇的小事件：等有空檔再演，圖不會白白錯過
  return ev && String(ev.id).startsWith("xdate_") ? cgTrim(ev) : ev;
};
window.cgAwardShown = function () { cgLog().award = state.week; };   // 得獎照和主線同級：每次得獎都有，當週的約會圖讓出來
const _afterWeekBudget = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  window.__weekDates = (dates || []).slice();
  return _afterWeekBudget(cgs, encs, dates, function () { window.__weekDates = []; return done.apply(this, arguments); });
};
Object.assign(window, { STAR_CG_READY, cgLog, cgRoom, cgEventRoom, cgHold, CG_MINOR, cgStoryDue, cgSurprise, cgLove, cgOldest, CG_GAP, cgOrdinary, CG_ALT, cgShuffle });
})();
