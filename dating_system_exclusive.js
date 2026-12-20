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
  defaultCharCooldownWeeks: 3, // 同角一般冷卻：3～4 週（隨機）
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
        { speaker: "沈曜", text: "商店街人擠得像罐頭，你挑這地方是想考驗我的耐心？" },
        { speaker: "夏雨澄", text: "可是沈老師，那家樂器行櫥窗裡的撥片超好看，你剛剛也停下來看了吧。" },
        { speaker: "沈曜", text: "……只是看它材質合不合手。別站在路中間擋道，過來挑。" }
      ],
      choices: [
        {
          label: "順手挑了一組深色撥片送他當作練團小禮物",
          internalEffects: { stress: -5, affection: { shenYao: 6 } },
          reply: "沈曜接過撥片轉了兩圈，低聲說算你有眼光，下次錄音順便用。"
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
        { speaker: "夏雨澄", text: "以前我心情不好的時候，也會一個人來這裡哼歌。" },
        { speaker: "沈曜", text: "那你現在呢？副歌的呼吸，聽起來比以前穩多了。" }
      ],
      choices: [
        {
          label: "小聲哼出他寫的 Demo 片段，看他反應",
          internalEffects: { singing: 3, stress: -7, affection: { shenYao: 7 } },
          reply: "沈曜側過頭看你，眼神難得柔和：『拍子還差一點，但感情沒跑掉。』"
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
        { speaker: "沈曜", text: "爆米花買這麼大桶，你是打算當晚餐吃？" },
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
      closing: "影廳外的走廊安靜下來，沈曜把外套拉好才陪你往出口走。"
    }
  },

  guTingYu: {
    shopping_street: {
      preferred: false,
      cgMinAffection: 28,
      cg: "images/cg_gty_shopping_street.jpg",
      lines: [
        { speaker: "顧廷宇", text: "很少看你在工作之外這麼專注地挑東西。" },
        { speaker: "夏雨澄", text: "因為平常都是別人幫我決定要穿什麼、拿什麼。" },
        { speaker: "顧廷宇", text: "那今天，完全照你的喜好來。" }
      ],
      choices: [
        {
          label: "請他幫你挑一件適合出席典禮的配件眼光",
          internalEffects: { charm: 3, stress: -5, affection: { guTingYu: 6 } },
          reply: "顧廷宇指了指簡約的銀飾：『低調，但足夠讓人記住。』"
        },
        {
          label: "買兩份現烤點心，坐在騎樓邊聊邊吃",
          internalEffects: { stress: -6, affection: { guTingYu: 5 } },
          reply: "顧廷宇笑說這比董事會的下午茶有溫度得多。"
        }
      ],
      closing: "離開商店街時，顧廷宇替你擋住擦身而過的人潮，節奏始終從容。"
    },
    park: {
      preferred: true,
      cgMinAffection: 20,
      cg: "images/cg_gty_park_walk.jpg",
      lines: [
        { speaker: "顧廷宇", text: "這裡沒有報表，也沒有必須立刻回覆的訊息。" },
        { speaker: "夏雨澄", text: "有時候我會怕，如果停下來，大家就會忘記我。" },
        { speaker: "顧廷宇", text: "真正值得被記住的人，不需要靠焦慮來證明存在。" }
      ],
      choices: [
        {
          label: "坦白說出對未來星途與選角的猶豫",
          internalEffects: { acting: 2, stress: -8, affection: { guTingYu: 7 } },
          reply: "顧廷宇聽完後只說：『你比自己想得更有底氣。』"
        },
        {
          label: "陪他繞湖走一圈，聊彼此小時候最喜歡的季節",
          internalEffects: { stress: -9, affection: { guTingYu: 6 } },
          reply: "湖面波光粼粼，你們的對話比平常少了幾分距離。"
        }
      ],
      closing: "暮色漸濃，顧廷宇確認你搭上車後才轉身離開。"
    },
    spa: {
      preferred: true,
      cgMinAffection: 24,
      cg: "images/cg_gty_spa_lounge.jpg",
      lines: [
        { speaker: "顧廷宇", text: "你最近眉頭鎖得太緊了，這趟行程算我替你補課。" },
        { speaker: "夏雨澄", text: "大老闆也懂得安排 SPA 嗎？" },
        { speaker: "顧廷宇", text: "懂得維護核心資產，才算合格的合夥人。" }
      ],
      choices: [
        {
          label: "在休息區跟他一起喝草本茶，安靜放空",
          internalEffects: { stress: -12, affection: { guTingYu: 7 } },
          reply: "顧廷宇把茶杯推近你：『今天不用扮演任何人。』"
        },
        {
          label: "開玩笑問他下次是不是要投資芳療館",
          internalEffects: { charm: 2, stress: -10, affection: { guTingYu: 5 } },
          reply: "顧廷宇低笑出聲：『如果股東都是你，我會考慮。』"
        }
      ],
      closing: "走出 SPA 館時，你感覺連呼吸都變得柔軟。"
    },
    cinema: {
      preferred: false,
      cgMinAffection: 30,
      cg: "images/cg_gty_cinema_seat.jpg",
      lines: [
        { speaker: "顧廷宇", text: "我挑了最後排靠走道的位置，方便也安靜。" },
        { speaker: "夏雨澄", text: "你連看電影都像在算風險評估耶。" },
        { speaker: "顧廷宇", text: "不，這叫把最好的視線留給你。" }
      ],
      choices: [
        {
          label: "散場後請他評價片中角色的情感轉折",
          internalEffects: { acting: 3, stress: -6, affection: { guTingYu: 6 } },
          reply: "顧廷宇點出幾個細節，讓你對表演有了新靈感。"
        },
        {
          label: "小聲謝謝他抽空陪自己看這部冷門片",
          internalEffects: { stress: -7, affection: { guTingYu: 6 } },
          reply: "顧廷宇溫和地說：『能陪你看，就不算冷門。』"
        }
      ],
      closing: "電影散場後，你們在街角多聊了幾句才各自返家。"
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
      cg: "images/cg_lml_park_swing.jpg",
      lines: [
        { speaker: "林茉莉", text: "公園的鞦韆好久沒坐了，會不會太幼稚啊？" },
        { speaker: "夏雨澄", text: "沒人看的時候，幼稚一點也沒關係。" },
        { speaker: "林茉莉", text: "那你幫我推一下，不要太高喔～" }
      ],
      choices: [
        {
          label: "輕輕推著鞦韆，陪她聊出道前的夢想",
          internalEffects: { stress: -8, affection: { linMoLi: 6 } },
          reply: "林茉莉回頭笑著說：『有你在真好。』"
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
    return week - lastRejected >= DATE_RULES.rejectCooldownWeeks;
  });
  if (!candidates.length || rng() > DATE_RULES.proactiveChancePerWeek) return null;

  const charId = candidates[Math.floor(rng() * candidates.length)];
  const venueIds = ALLOWED_DATE_VENUE_WHITELIST.map((v) => v.id);
  const venueId = venueIds[Math.floor(rng() * venueIds.length)];
  const venue = DATE_VENUES[venueId];
  const hero = state.heroName || "夏雨澄";
  const scripts = EXCLUSIVE_INVITE_SCRIPTS[charId];
  state.lastProactiveInviteWeek = week;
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
  const rolled = (guard.perCharCooldown && guard.perCharCooldown[charId]) || (config.defaultCharCooldownWeeks ?? 3);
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
  guard.perCharCooldown[charId] = Math.random() < 0.5 ? 3 : 4;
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
  "cg_lml_shopping_street.jpg", "cg_lml_park_swing.jpg", "cg_lml_spa_relax.jpg", "cg_lml_cinema_popcorn.jpg"]);
const DATE_CG_VARIANTS = { "cg_lml_shopping_street.jpg": 3, "cg_lml_park_swing.jpg": 3, "cg_lml_spa_relax.jpg": 3, "cg_lml_cinema_popcorn.jpg": 3 };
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
    amusement_park: ["沈曜一路板著臉，說遊樂園吵得讓人頭痛，卻默默替 {heroName} 排完了所有長長的隊伍。", "坐完雲霄飛車，他別過頭整理被吹亂的瀏海，耳根卻有點紅。", "沈曜：「……下次換個安靜點的地方。不過，如果是你想來，也不是不行。」"]
  },
  guTingYu: {
    ktv: ["顧廷宇點了一首老派情歌，唱得四平八穩，像在開一場有條不紊的簡報。", "{heroName} 忍不住笑出聲，他也跟著無奈地彎起嘴角，替她把下一首歌排進清單。", "顧廷宇：「唱歌我不擅長，聽你唱倒是很享受。」"],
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
window.DatingExclusive = { DATE_CG_READY, RANDOM_ENCOUNTER_CONFIG, ALLOWED_DATE_VENUE_WHITELIST, canTriggerRandomCharacterAppearance, filterEncounterEventsForKnownCharacters, executeInviteAndDateFlow, renderDateVenueSelect, setCgThrottleConfig, resolveCgThrottleConfig, checkCgThrottle, pickExclusiveCG, canInviteCharacter, rollProactiveInvite, getConfig: () => ({ ...CG_THROTTLE_CONFIG }) };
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
    title: "初見：老闆與法務席的核對",
    location: "meeting_room",
    isIntro: true,
    dialogue: [
      { speaker: "顧廷宇", text: "（合上新人資料夾）我是顧廷宇，這家公司的負責人，也親自看過法務條款。今天不談夢想，只確認你的合約權責與底線。" },
      { speaker: "夏雨澄", text: "顧先生好，我是夏雨澄。條款的部分，我想先確認清楚再簽。" }
    ],
    choices: [
      {
        label: "條理清楚地確認肖像與檔期條款，再禮貌致意",
        internalEffects: { affection: { guTingYu: 4 }, charm: 1 },
        resultText: "顧廷宇點頭：『很好，知道自己要什麼，合作起來會省事很多。』"
      },
      {
        label: "請教公司對新人的培訓節奏與資源分配",
        internalEffects: { affection: { guTingYu: 3 }, acting: 1 },
        resultText: "他簡短說明了規矩，神情始終客氣有度。"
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
      state.stats[k] = Math.max(0, Math.min(120, (state.stats[k] || 0) + v));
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

// 購物中心 KTV／遊樂園：角色事件隨機觸發（8 段，每段一次）
//   - 只會遇到已認識的角色；與其他隨機碰面共用「每週 1 次、同角冷卻」節流
//   - 觸發後角色留在現場，可接著聊天、送禮或約時間
const VENUE_EVENT_CHANCE = 0.4;
const VENUE_EVENT_IDS = ["sy_ev_ktv_duet", "sy_ev_ferris_wheel", "lm_ev_amusement_cotton_candy", "lm_ev_ktv_encore", "gt_ev_ferris_view", "gt_ev_ktv_surprise", "ab_ev_amusement_scoop", "ab_ev_ktv_hype"];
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

// ===== 《星光卡士達》第 2 年（第 53～104 週）身世、角色線與 4×4 約會腳本 =====
// 地點白名單：shopping_street（商店街）、park（公園）、spa（SPA 館）、cinema（電影院）
// 規則：先完成初見才可觸發；沈曜/顧廷宇曖昧升溫；林茉莉/阿寶摯友線；UI 不顯示數值

const YEAR2_STORY_AND_OTHER_EVENTS = [
  {
    id: "y2_origin_01_erased_credit",
    category: "origin",
    weekRange: [58, 66],
    unlockClue: "clue_y2_origin_sheet",
    title: "署名被抹去的 Demo",
    dialogue: [
      { speaker: "系統", text: "夏雨澄在舊檔案夾深處找到《未完成的星光》母帶盒，內頁的製作人與主唱欄曾被反覆塗改。" },
      { speaker: "夏雨澄", text: "這行字跡……為什麼跟家裡那張舊照片上的筆畫這麼像？" }
    ],
    choices: [
      {
        label: "把母帶編號記下，先拿去請沈曜辨認",
        internalEffects: { singing: 3, affection: { shenYao: 6 }, stress: 3 },
        resultText: "你握緊筆記本，決定不再只當被動聽話的新人。"
      },
      {
        label: "先收進保險箱，等合約與風聲穩一點再查",
        internalEffects: { acting: 3, affection: { guTingYu: 4 }, stress: -2 },
        resultText: "你選擇用冷靜替自己留出緩衝空間。"
      }
    ]
  },
  {
    id: "y2_origin_02_twin_rumor",
    category: "origin",
    weekRange: [76, 85],
    unlockClue: "clue_y2_contract_seal",
    title: "雙生名單的對照",
    dialogue: [
      { speaker: "系統", text: "網路突然出現影射「代唱與替身」的爆料，把夏雨澄與當年的舊試鏡名單綁在一起。" },
      { speaker: "夏雨澄", text: "流言可以吵，但我的舞台不能自己先垮。" }
    ],
    choices: [
      {
        label: "用現場清唱與作品實力正面回應",
        internalEffects: { singing: 4, fame: 4, stress: 4 },
        resultText: "現場掌聲壓過了雜音，爭議暫時降溫。"
      },
      {
        label: "交由法務與團隊發聲明，專心備戰下一部戲",
        internalEffects: { acting: 4, charm: 2, stress: -2 },
        resultText: "風波被控制在最小範圍，你保住了節奏。"
      }
    ]
  },
  {
    id: "y2_origin_03_rain_truth",
    category: "origin",
    weekRange: [94, 103],
    unlockClue: "y2_origin_revealed",
    title: "雨夜裡的真相拼圖",
    dialogue: [
      { speaker: "系統", text: "雨聲敲打窗戶，夏雨澄對齊舊髮夾與錄音卡帶，終於拼出當年被刻意封存的真相。" },
      { speaker: "夏雨澄", text: "原來我不是誰的替代品……而是當年被藏在風暴之外、等著自己長大的那個人。" }
    ],
    choices: [
      {
        label: "把真相寫進下一張作品的創作理念",
        internalEffects: { fame: 6, singing: 3, acting: 3, stress: -4 },
        resultText: "你終於能抬頭面對過去，不再害怕被問起起點。"
      },
      {
        label: "先與身邊最信任的人分享，再決定公開時機",
        internalEffects: { affection: { shenYao: 5, guTingYu: 5, linMoLi: 5, aBao: 5 }, stress: -6 },
        resultText: "有人願意接住你的重量，心裡的石頭輕了許多。"
      }
    ]
  },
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
        { speaker: "顧廷宇", text: "如果有一天真相掀開，你願意讓我站在你這邊，而不是只當顧問？" },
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
        { label: "請他吃拼盤並對照舊案線索", internalEffects: { affection: { aBao: 8 }, fame: 3, stress: -6 } },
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
      title: "櫥窗前的從容選物",
      lines: [
        { speaker: "顧廷宇", text: "第二年的你，看東西不再只問價格，而是先問適不適合自己。" },
        { speaker: "夏雨澄", text: "都是顧先生平常幫我把關，我才學得會。" }
      ],
      choices: [
        {
          label: "請他挑一款典禮用袖扣／胸針眼光",
          internalEffects: { affection: { guTingYu: 7 }, charm: 3, stress: -5 },
          resultText: "顧廷宇指了指簡約款式：『低調卻有分量，就像你現在的舞台。』"
        },
        {
          label: "買兩份點心在騎樓邊歇腳",
          internalEffects: { affection: { guTingYu: 6 }, stress: -6 },
          resultText: "顧廷宇微笑接過紙袋：『比董事會的下午茶有溫度得多。』"
        }
      ],
      closing: "離開商店街時，顧廷宇替你擋住擦身而過的人潮，節奏始終從容。"
    },
    park: {
      title: "湖畔的坦白與退路",
      lines: [
        { speaker: "顧廷宇", text: "如果有一天真相掀開，你願意讓我站在你這邊，而不是只當顧問？" },
        { speaker: "夏雨澄", text: "只要你不是為了算計，我就敢。" }
      ],
      choices: [
        {
          label: "直視他：我信你這一次。",
          internalEffects: { affection: { guTingYu: 9 }, stress: -7 },
          resultText: "顧廷宇眼底的克制微微鬆開：『那我會守住這份信任，不會讓你失望。』"
        },
        {
          label: "笑著反問：那算不算違規？",
          internalEffects: { affection: { guTingYu: 7 }, stress: -8 },
          resultText: "顧廷宇輕笑：『對你，我一向願意承擔違規的代價。』"
        }
      ],
      closing: "暮色漸濃，湖面波光粼粼，兩人的距離比平常少了幾分客套。"
    },
    spa: {
      title: "茶香裡的卸防",
      lines: [
        { speaker: "顧廷宇", text: "今天沒有會議紀錄，也沒有投資報酬率，只談夏雨澄。" },
        { speaker: "夏雨澄", text: "這樣的顧廷宇，比西裝筆挺時更讓人心跳快一點。" }
      ],
      choices: [
        {
          label: "陪他喝完草本茶，安靜休息",
          internalEffects: { affection: { guTingYu: 8 }, stress: -12 },
          resultText: "顧廷宇把茶杯推近你：『今天不用扮演任何人，好好喘口氣。』"
        },
        {
          label: "問他最近最想放假去哪裡",
          internalEffects: { affection: { guTingYu: 6 }, stress: -10 },
          resultText: "顧廷宇沉吟片刻：『只要有空陪你，哪裡都算假期。』"
        }
      ],
      closing: "走出 SPA 館時，你感覺連呼吸都變得柔軟。"
    },
    cinema: {
      title: "最後排的安靜陪伴",
      lines: [
        { speaker: "顧廷宇", text: "片子裡那句『留下的才是選擇』，我記得很清楚。" },
        { speaker: "夏雨澄", text: "那你現在的選擇呢？" }
      ],
      choices: [
        {
          label: "散場後與他討論劇本張力",
          internalEffects: { affection: { guTingYu: 7 }, acting: 3, stress: -6 },
          resultText: "顧廷宇點出幾個細節：『你對角色的敏銳度，比我想像中更深。』"
        },
        {
          label: "小聲說謝謝他今晚的陪伴",
          internalEffects: { affection: { guTingYu: 7 }, stress: -7 },
          resultText: "顧廷宇溫和地說：『能陪你看完這場戲，是我的榮幸。』"
        }
      ],
      closing: "電影散場後，你們在街角多聊了幾句才各自返家。"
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
          label: "請他吃拼盤並對照舊案線索",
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
 *   - 身世線與事業事件：每週結算後最多 1 則（身世線優先），依 weekRange 觸發
 *     身世線依序解鎖 clue_y2_origin_sheet → clue_y2_contract_seal → y2_origin_revealed；
 *     錯過視窗時第 2 年內仍會補播，避免身世線卡住
 *   - 觸發前檢查初見：提到未認識角色的選項不顯示；給未認識角色的好感不套用
 *   - 第 2 年約會改用 YEAR2_DATE_SCRIPTS（四大地點白名單），CG 節流沿用原規則
 *   - 約會只增加好感，不寫入任何戀愛／摯友鎖定旗標；UI 不顯示數值
 * ===================================================================== */
const YEAR2_RANGE = [53, 104];
const inYear2 = (w) => w >= YEAR2_RANGE[0] && w <= YEAR2_RANGE[1];
const Y2_BG = { origin: "home", career: "stage" };
const Y2_EVENT_BG = { y2_career_fitting_crisis: "ad", y2_origin_02_twin_rumor: "office" };
const Y2_PREREQ = { y2_origin_02_twin_rumor: "clue_y2_origin_sheet", y2_origin_03_rain_truth: "clue_y2_contract_seal" };
const CHAR_NAME_TO_ID = { 沈曜: "shenYao", 顧廷宇: "guTingYu", 林茉莉: "linMoLi", 阿寶: "aBao" };
const isMet = (ch) => canInteractWithCharacter(state, ch).allowed;

// 身世線線索加入線索簿
if (typeof CLUES_DATA !== "undefined") {
  [
    { id: "clue_y2_origin_sheet", title: "署名被抹去的母帶", hint: "第 2 年・第 58 週前後", summary: "《未完成的星光》母帶盒內頁的製作人與主唱欄被反覆塗改，字跡竟和家裡舊照片上的筆畫極為相似。" },
    { id: "clue_y2_contract_seal", title: "雙生名單與合約印記", hint: "第 2 年・第 76 週前後", summary: "「代唱與替身」的爆料把我和當年的舊試鏡名單綁在一起，名單背後似乎藏著一枚被刻意蓋上的合約印記。" },
    { id: "y2_origin_revealed", title: "雨夜裡的真相", hint: "第 2 年・第 94 週前後", summary: "舊髮夾與錄音卡帶拼出了被封存的真相：我不是誰的替代品，而是當年被藏在風暴之外、等著自己長大的那個人。" }
  ].forEach((c) => { if (!CLUES_DATA.some((x) => x.id === c.id)) CLUES_DATA.push(c); });
}

// 第 1 年埋下、原本沒有取得途徑的兩條線索，改在「雙生名單的對照」一起揭曉
const Y2_EXTRA_CLUES = { y2_origin_02_twin_rumor: () => ["clue_02_contract"].concat(isMet("linMoLi") ? ["clue_03_moli_secret"] : []) };
const Y2_EXTRA_LINES = {
  y2_origin_02_twin_rumor: () => [{ speaker: "系統", text: "爆料文件的角落，蓋著一枚卡士達娛樂舊合約的印記——條款格式和顧廷宇手上的那份如出一轍。" }]
    .concat(isMet("linMoLi") ? [{ speaker: "系統", text: "而那份舊試鏡名單上，林茉莉的名字，就排在{heroName}的下一行。" }] : [])
};
if (typeof CLUES_DATA !== "undefined") {
  for (const id of ["clue_02_contract", "clue_03_moli_secret"]) { const c = CLUES_DATA.find((x) => x.id === id); if (c) c.hint = "第 2 年・第 76 週前後"; }
}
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
    if (Y2_PREREQ[ev.id] && !state.clues.includes(Y2_PREREQ[ev.id])) return false;
    const end = ev.category === "origin" ? YEAR2_RANGE[1] : ev.weekRange[1];   // 身世線錯過視窗仍可在第 2 年內補播
    if (week < ev.weekRange[0] || week > end) return false;
    const speakers = ev.dialogue.map((l) => CHAR_NAME_TO_ID[l.speaker]).filter(Boolean);
    if (speakers.some((id) => !isMet(id))) return false;   // 觸發前檢查初見
    return ev.choices.some((c) => y2Choice(c));
  };
  return YEAR2_STORY_AND_OTHER_EVENTS.filter((e) => e.category === "origin").find(ok)
    || YEAR2_STORY_AND_OTHER_EVENTS.filter((e) => e.category !== "origin").find(ok) || null;
}
function playYear2Event(done) {
  const week = state.week - 1;   // 結算完成的那一週
  if (state.ended || !inYear2(week)) { done(); return; }
  const ev = pickYear2Event(week);
  if (!ev) { done(); return; }
  const bg = Y2_EVENT_BG[ev.id] || Y2_BG[ev.category] || "home";
  const extra = Y2_EXTRA_LINES[ev.id] ? Y2_EXTRA_LINES[ev.id]() : [];
  playStoryEvent({
    id: ev.id, character: null, cg: null, bg, unlockClue: ev.unlockClue || null,
    lines: [...ev.dialogue.map((l) => ({ speaker: l.speaker === "夏雨澄" ? "{heroName}" : l.speaker, text: heroText(l.text) })), ...extra],
    choices: ev.choices.map(y2Choice).filter(Boolean)
  }, bg, () => {
    for (const c of (Y2_EXTRA_CLUES[ev.id] ? Y2_EXTRA_CLUES[ev.id]() : [])) if (!state.clues.includes(c)) state.clues.push(c);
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
    choices: y2.choices.map((c, i) => ({ label: c.label, internalEffects: c.internalEffects, reply: resolveYear2DateChoice(charId, session.venueId, i).resultText || c.resultText || "" })) };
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
    title: "初見：顧問席上的核對",
    dialogue: [
      { speaker: "系統", text: "卡士達娛樂的會議室裡，一位穿著深色西裝的男人正翻閱新人名冊。" },
      { speaker: "顧廷宇", text: "你好，我是顧廷宇，負責這家公司的投資與法律合規。今天只是確認基本資料，不用緊張。" }
    ],
    choices: [
      {
        label: "遞上履歷與行程表，禮貌自我介紹",
        internalEffects: { affection: { guTingYu: 4 }, charm: 1 },
        resultText: "顧廷宇點頭致意：『資料很齊全，接下來有合約問題再走正式流程。』"
      },
      {
        label: "安靜聽完說明，只確認違約與肖像條款",
        internalEffects: { affection: { guTingYu: 3 }, acting: 1 },
        resultText: "他對你的謹慎略感意外，語氣依舊客氣有禮。"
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
    title: "補件與冷靜提醒",
    dialogue: [
      { speaker: "顧廷宇", text: "上次那份試鏡同意書少了一個簽名，我順便幫你標出要注意的時效。" },
      { speaker: "夏雨澄", text: "抱歉，我還在適應公司流程，謝謝顧先生特別提醒。" }
    ],
    choices: [
      {
        label: "請教他新人最容易踩的合約盲點",
        internalEffects: { affection: { guTingYu: 5 }, charm: 2 },
        resultText: "顧廷宇簡短列了兩點：『先顧好底線，比急著接曝光重要。』"
      },
      {
        label: "核對完畢就道謝離開，不打擾他工作",
        internalEffects: { affection: { guTingYu: 4 }, stress: -2 },
        resultText: "他合上資料夾：『很有分寸，這樣就好。』"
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
      { speaker: "顧廷宇", text: "外頭有幾則關於舊試鏡名單的耳語，目前還構不成爆料，但公關口徑要一致。" },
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
    title: "第一年的結算與界線",
    dialogue: [
      { speaker: "顧廷宇", text: "第一年帳面算下來，你比當初投資評估時撐得更久。休息幾天再準備第二年吧。" },
      { speaker: "夏雨澄", text: "謝謝你這一年都在關鍵時候把關。" }
    ],
    choices: [
      {
        label: "遞上一杯熱茶，聊第二年想挑戰的方向",
        internalEffects: { affection: { guTingYu: 6 }, stress: -5 },
        resultText: "顧廷宇接過茶杯：『方向定了就照規矩走，別硬扛。』"
      },
      {
        label: "正式道謝並約定年後再對企劃",
        internalEffects: { affection: { guTingYu: 5 }, charm: 2 },
        resultText: "你們的關係正式從公事公辦跨入可信賴的夥伴。"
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
// 人設：卡士達娛樂負責人＋法律顧問＋舊案受託人。初見已改為會議室裡的「老闆與法務席核對」，
// 因此 gt_y1_w04_intro_compliance 視同初見本身：認識後直接記為已完成，不再重播
const GU_Y1_TEXT = {
  gt_y1_w18_contract_handoff: {
    dialogue: [
      { speaker: "顧廷宇", text: "這份合作附件我替你標出時效了。身為老闆，我希望你接得住機會；身為法務，我不准你簽看不懂的字。" },
      { speaker: "夏雨澄", text: "謝謝顧先生，有你先幫我把關，我安心很多。" }
    ],
    choices: [
      { label: "順便請教最近幾份通告的風險排序", resultText: "顧廷宇圈出兩項重點，叮嚀你先顧好基本盤。" },
      { label: "對完細節就道謝離開，不佔用他太多時間", resultText: "他微微頷首：『分寸抓得不錯。』" }
    ]
  },
  gt_y1_w33_risk_briefing: {
    dialogue: [
      { speaker: "顧廷宇", text: "外面開始有人拿舊試鏡名單做文章。目前只是耳語，但公關口徑要提前對齊。" },
      { speaker: "夏雨澄", text: "需要我配合什麼說明，還是先照原行程走？" }
    ],
    choices: [
      { label: "把你知道的細節完整交代，交由公司評估", resultText: "顧廷宇記下筆記：『事實清楚就好，應對方式我來定。』" },
      { label: "先穩住手邊工作，問他最需要留意哪一環", resultText: "他替你列出避險清單，語氣沉穩。" }
    ]
  },
  gt_y1_w49_year_end_review: {
    dialogue: [
      { speaker: "顧廷宇", text: "第一年結算下來，你比當初評估時撐得更穩。年假先好好休息，第二年再談下一步。" },
      { speaker: "夏雨澄", text: "這一年謝謝你，不管是公司還是我個人都受惠很多。" }
    ],
    choices: [
      { label: "遞上熱茶，聊第二年想嘗試的作品方向", resultText: "顧廷宇接過茶杯：『方向定了就照規矩走，別硬扛。』" },
      { label: "正式道謝，約定開工後再對企劃", resultText: "你們的默契在不知不覺中穩固下來。" }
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
  return _afterWeekGu(cgs, encs, dates, () => playGuY1Event(done));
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
 *   - 隱藏暗線（舊案受託人）3 段：gt_trust_y2_sealed_dossier → gt_trust_y2_mandate_intent → gt_trust_y3_card_choice
 *   - 顧廷宇事件之間至少間隔 3 週；不顯示好感數字；不加系統旁白
 * ===================================================================== */
const GU_EXTRA_GAP = 3, GU_RECONCILE_WEEKS = 6, GU_DROPOFF_CHANCE = 0.25, GU_DROPOFF_GAP = 8;
const GU_EXTRA_EVENTS = [
  {
    id: "gt_elevator_familiar_check", prereq: "gt_y1_w18_contract_handoff", bg: "office", cg: "assets/cg_gt_y1_elevator.jpg",
    dialogue: [
      { speaker: "夏雨澄", text: "（電梯頓了一下，燈光全暗）……顧先生，聽說停電的時候講冷笑話，燈會比較快亮。" },
      { speaker: "顧廷宇", text: "（輕笑）這句冷笑話比你上次在會議室的簡報還敢冒險。剛對完的條款我記下了，等燈亮再走。" }
    ],
    choices: [
      { label: "順勢問他剛才那份條款最需要注意哪裡", internalEffects: { affection: { guTingYu: 5 }, charm: 2 }, resultText: "他用兩句話點出重點，像是老練的顧問在替你留後路。" },
      { label: "笑著吐槽他：顧先生連停電都像在控管風險", internalEffects: { affection: { guTingYu: 4 }, stress: -4 }, resultText: "他難得沒接話，眼底多了幾分笑意。" }
    ]
  },
  {
    id: "gt_friend_office_tea", prereq: "gt_y1_w33_risk_briefing", bg: "office", cg: "assets/cg_gt_office_tea.jpg",
    dialogue: [
      { speaker: "顧廷宇", text: "修正條款看完了再簽。你把原本不被看好的通告撐起來了，算熟識的話，我得提醒你別透支。" },
      { speaker: "夏雨澄", text: "每次看你把複雜的事拆解得很清楚，我都安心不少。" }
    ],
    choices: [
      { label: "請教他對下一部戲的市場評估", internalEffects: { affection: { guTingYu: 6 }, acting: 2 }, resultText: "你們從工作聊到作息，距離自然拉近。" },
      { label: "替他倒杯熱茶，聊點輕鬆的日常", internalEffects: { affection: { guTingYu: 5 }, stress: -5 }, resultText: "顧廷宇放下鋼筆，語氣少了幾分公事公辦。" }
    ]
  },
  {
    id: "gt_reconcile_after_reject", bg: "office", cg: "assets/cg_gt_office_tea.jpg",
    dialogue: [
      { speaker: "顧廷宇", text: "（把一杯熱茶推到你手邊）那天在公園，我尊重你的猶豫。如果現在願意給彼此一個重新開始的機會，我隨時在。" }
    ],
    choices: [
      { label: "接過熱茶，給彼此一次重新靠近的機會", internalEffects: { affection: { guTingYu: 8 }, stress: -4 }, resultText: "空氣裡的距離重新鬆動。", reopen: true },
      { label: "謝謝他的茶，先把心思放在工作上", internalEffects: { stress: -3 }, resultText: "顧廷宇點點頭，沒有再追問，只把茶杯往你這邊推近了一點。" }
    ]
  }
];
// 隱藏暗線：舊案受託人（3 段）。條件只在背景判定，UI 不顯示
//   1 封存卷宗：第 2 年起、完成年終結算、好感達心動門檻、持有旋律或合約相關線索
//   2 託付本意：第 65 週起、完成第 1 段、好感更高、持有旋律或身世相關線索；未與沈曜交往
//   3 底牌與退路：第 3 年、完成第 2 段、未與沈曜交往
const GU_TRUST_ARC = [
  {
    id: "gt_trust_y2_sealed_dossier", prereq: "gt_y1_w49_year_end_review", minWeek: 53, minAff: 35,
    cluesAny: ["clue_01_melody", "clue_02_contract", "clue_y2_contract_seal"], bg: "office", cg: null,
    dialogue: [
      { speaker: "夏雨澄", text: "顧先生，我整理舊資料時看到這份名單的經手紀錄有你。你以前就認識我，還是只是剛好負責這批檔案？" },
      { speaker: "顧廷宇", text: "算半個受託人吧。當年有人把這份資料交給我保管，要我留意後續動向。那時候你還沒進公司，我也不好提前提。" }
    ],
    choices: [
      { label: "原來如此。方便讓我知道這份名單到底留了什麼嗎？", internalEffects: { affection: { guTingYu: 8 } }, flags: { gt_trustee_arc_started: true, gt_shared_dossier: true },
        resultText: "顧廷宇點頭：『可以，但只限你我與合約範圍內。太早公開對你沒好處。』" },
      { label: "謝謝你替我留著，至少沒隨便流出去，我慢慢看就好。", internalEffects: { affection: { guTingYu: 5 }, acting: 2 }, flags: { gt_trustee_arc_started: true },
        resultText: "他語氣溫和：『不急，有問題再拿回來對。』" }
    ]
  },
  {
    id: "gt_trust_y2_mandate_intent", prereq: "gt_trust_y2_sealed_dossier", minWeek: 65, minAff: 45, noRival: true,
    cluesAny: ["clue_01_melody", "clue_y2_origin_sheet"], bg: "park", cg: null,
    dialogue: [
      { speaker: "顧廷宇", text: "其實當初託付我的人，交代的不是封口，而是希望這份資料別被埋死，留給合適的人看。" },
      { speaker: "顧廷宇", text: "起初我確實只是照規矩辦事。只是看你一路走到現在，我才發現自己對這件事的投入，已經超過受託人的本分了。" }
    ],
    choices: [
      { label: "那你現在留下來，是因為那份託付，還是想看我走到哪裡？", internalEffects: { affection: { guTingYu: 10 } }, flags: { gt_mandate_truth_known: true },
        resultText: "顧廷宇輕聲回應：『託付早就算完了。現在是我想留下。』" },
      { label: "不管起點是什麼，能把事情走得這麼體面已經很難得了。", internalEffects: { affection: { guTingYu: 8 }, stress: -5 }, flags: { gt_mandate_truth_known: true },
        resultText: "他笑意略鬆：『你這麼說，我倒是輕鬆不少。』" }
    ]
  },
  {
    id: "gt_trust_y3_card_choice", prereq: "gt_trust_y2_mandate_intent", minWeek: 105, minAff: 45, noRival: true,
    cluesAny: null, bg: "office", cg: null,
    dialogue: [
      { speaker: "顧廷宇", text: "舊案的脈絡已經夠清楚了。你可以選擇把完整資料交出去、用自己的名字收尾；也可以讓我以公司負責人的身分先穩住輿論，再慢慢對外說明。" },
      { speaker: "夏雨澄", text: "如果走第一條，你那邊會不會有麻煩？" }
    ],
    choices: [
      { label: "我想用自己的方式說清楚，不靠遮掩。", internalEffects: { affection: { guTingYu: 12 }, fame: 4 }, flags: { gt_truth_public: true }, clue: "y2_origin_revealed",
        resultText: "顧廷宇替你整了整衣領：『好，那我幫你把時間點與說法順好，不讓你單打獨鬥。』" },
      { label: "先穩住局面吧，等一切落定再一起面對。", internalEffects: { affection: { guTingYu: 10 } }, flags: { gt_risk_shielded: true }, clue: "y2_origin_revealed",
        resultText: "他低聲應下：『行，那這陣子的風向交給我顧著。』" }
    ]
  }
];
function guTrustReady(ev) {
  const seen = state.seenEvents || [];
  if (seen.includes(ev.id) || !seen.includes(ev.prereq)) return false;
  if (state.week < ev.minWeek || ((state.affection && state.affection.guTingYu) || 0) < ev.minAff) return false;
  if (ev.noRival && state.romanceFlags && state.romanceFlags.shenYao_locked) return false;
  if (ev.cluesAny && !ev.cluesAny.some((c) => (state.clues || []).includes(c))) return false;
  return true;
}
const GU_DROPOFF_EVENT = {
  id: "gt_devoted_home_dropoff", bg: "home", cg: null,
  dialogue: [
    { speaker: "顧廷宇", text: "（替你把門鎖確認好，額頭輕輕抵著你的髮頂）今天累壞了吧？進屋後傳個訊息，我等看到燈亮再走。" },
    { speaker: "夏雨澄", text: "你每次都要等我關門才肯走，明明自己明天還有早會。" }
  ],
  choices: [
    { label: "踮腳親吻他的臉頰，催他快回去休息", internalEffects: { affection: { guTingYu: 6 }, stress: -8 }, resultText: "顧廷宇低笑著扣住你的腰回吻了一下，才甘願轉身。" },
    { label: "抱緊他一下：明天見，我的顧先生。", internalEffects: { affection: { guTingYu: 5 }, stress: -7 }, resultText: "他揉了揉你的頭髮，語氣溫柔得不像平時的掌舵人。" }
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
  // 本週已排了他的心動／告白約會：補充事件與暗線順延，避免同週疊兩段
  if ((state.scheduledDates || []).some((p) => !p.completed && p.characterId === "guTingYu" && p.romanceEventId && p.targetWeek === state.week)) return null;
  const seen = state.seenEvents || [];
  const trust = GU_TRUST_ARC.find(guTrustReady);
  if (trust) return trust;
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
      onPick: (c.flags || c.clue) ? () => {   // 暗線旗標與線索：只寫入背景狀態
        state.storyFlags = state.storyFlags || {};
        Object.assign(state.storyFlags, c.flags || {});
        if (c.clue && !(state.clues || []).includes(c.clue)) state.clues.push(c.clue);
        return heroText(c.resultText || "");
      } : c.reopen ? () => {   // 重新開啟告白：允許感情模組再次邀約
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
Object.assign(window, { GU_EXTRA_EVENTS, GU_DROPOFF_EVENT, GU_TRUST_ARC });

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
      { speaker: "林茉莉", text: "哈囉～我是林茉莉！看你眼熟得很，你小時候是不是常來這附近呀？" }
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
    unlockClue: "clue_01_melody",
    title: "窗外的相機與舊試鏡名單",
    dialogue: [
      { speaker: "系統", text: "舊資料室窗外晃過一道快門聲，阿寶掛著相機探出頭來。" },
      { speaker: "阿寶", text: "嘿，新人，你剛哼的那段《未完成的星光》可不是普通老歌。我是阿寶，有空聊聊嗎？" }
    ],
    choices: [
      {
        label: "開門問他這首歌背後到底發生過什麼",
        internalEffects: { affection: { aBao: 6 }, fame: 1 },
        resultText: "阿寶收起一半玩笑：『水很深，但你既然碰到了，我就記你一筆。』"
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
        label: "問他這組鏡頭是不是跟舊案有關",
        internalEffects: { affection: { aBao: 5 }, fame: 1 },
        resultText: "他眼神閃了一下，暗示第二年再一起對帳。"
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
})();
