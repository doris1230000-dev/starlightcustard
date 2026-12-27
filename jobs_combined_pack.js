// ===== 《星光卡士達》五大類通告合併包（共 40 則，每類各 8 則） =====
// 註：好感度與內部數值皆在背景判定，UI 不顯示具體好感數字

const COMBINED_JOBS_CATALOG = [
  // ================= 電影 (movie, 8) =================
  {
    id: "job_movie_silent_light",
    name: "《靜默的微光》公益電影",
    jobType: "movie",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 3,
    rewardMoney: 9500,
    effects: { acting: 6, charm: 2, fame: 5, stress: 10 },
    desc: "飾演一名不擅長眼神接觸的青年，導演要求先做田野觀察再進組。",
    specialEvent: {
      id: "ev_autism_park_prep",
      title: "導演的功課：公園裡的安靜對話",
      triggerStage: "before_wrap",
      suggestedLocation: "park",
      promptText:
        "導演皺眉說：『你演得太像在「模仿」自閉症了。去公園坐坐，聽聽真實的節奏。』你在長椅旁遇見帶著孩子的母親，孩子正專注排著落葉。",
      choices: [
        {
          id: "observe_respect",
          label: "保持距離靜靜觀察，等孩子願意看過來再微笑點頭",
          internalEffects: { acting: 5, stress: -4 },
          resultLine: "你讀懂了那份不被打擾的安全感，回到片場的眼神瞬間沉靜下來。"
        },
        {
          id: "ask_mother_tips",
          label: "禮貌向母親請教日常溝通的禁忌與陪伴方式",
          internalEffects: { acting: 4, charm: 2, stress: -2 },
          resultLine: "母親分享了許多細節，你在鏡頭前不再刻意堆砌表情。"
        },
        {
          id: "over_act_apology",
          label: "急著想證明自己，反覆追問孩子怎麼排落葉",
          internalEffects: { acting: 1, stress: 6 },
          resultLine: "孩子躲到媽媽身後，你意識到同理心不是急著表現。"
        }
      ]
    }
  },
  {
    id: "job_movie_midnight_neon",
    name: "《午夜霓虹》懸疑院線片",
    jobType: "movie",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 3,
    rewardMoney: 11000,
    effects: { acting: 7, fame: 6, stress: 12 },
    desc: "節奏緊湊的夜戲劇組，對戲張力極強。",
    specialEvent: {
      id: "ev_actor_dispute_set",
      title: "片場風暴：對手戲演員起糾紛",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText:
        "排練到一半，資深對手演員突然摔本，指控新人走位踩線、搶了他的光；全場安靜，導演正等著看你怎麼接。",
      choices: [
        {
          id: "mediate_calmly",
          label: "主動承認走位誤差並調整站位，替現場降溫",
          internalEffects: { charm: 3, acting: 3, stress: -3 },
          resultLine: "對方愣了一下，冷哼一聲卻沒再發作，這場戲反而拍出真實的壓迫感。"
        },
        {
          id: "stand_ground_script",
          label: "拿出分鏡表冷靜對齊劇本邏輯，不卑不亢",
          internalEffects: { acting: 5, fame: 2, stress: 5 },
          resultLine: "導演暗自點頭，工作人員對你的專業刮目相看。"
        },
        {
          id: "call_director_break",
          label: "先請導演喊卡休息十分鐘，讓情緒沉澱",
          internalEffects: { stress: -5, acting: 2 },
          resultLine: "短暫抽離後再回來，衝突沒有演變成八卦頭條。"
        }
      ]
    }
  },
  {
    id: "job_movie_star_sea",
    name: "《星海彼端》科幻大製作",
    jobType: "movie",
    category: "jobs",
    starred: false,
    durationDays: 4,
    rewardMoney: 14000,
    effects: { acting: 6, stamina: 4, fame: 8, stress: 14 },
    desc: "大量吊鋼絲與綠幕想像演出，殺青後後座力強。"
  },
  {
    id: "job_movie_deep_echo",
    name: "《深海回聲》潛水劇情片",
    jobType: "movie",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 3,
    rewardMoney: 12500,
    effects: { acting: 6, stamina: 4, fame: 6, stress: 11 },
    desc: "水下攝影棚拍攝，考驗憋氣與眼神戲。",
    specialEvent: {
      id: "ev_deep_echo_tank",
      title: "水箱試鏡：壓抑恐懼的呼吸",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText: "第一次下水測試時面罩起霧，潛水指導比出暫停手勢，你得決定要不要立刻上岸。",
      choices: [
        {
          id: "calm_reset",
          label: "穩住心跳完成安全手勢，調整後再下水一次",
          internalEffects: { acting: 5, stamina: 2, stress: -2 },
          resultLine: "你在水下撐過了關鍵鏡頭，剪輯室驚呼那雙眼睛太有戲。"
        },
        {
          id: "surface_check",
          label: "先上岸檢查裝備，確保安全再拍",
          internalEffects: { acting: 3, stress: -5 },
          resultLine: "謹慎的態度讓劇組更安心，後續拍攝零失誤。"
        }
      ]
    }
  },
  {
    id: "job_movie_paper_plane",
    name: "《紙飛機與風》青春院線片",
    jobType: "movie",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 8800,
    effects: { acting: 5, charm: 3, fame: 5, stress: 7 },
    desc: "海邊與舊校舍取景，節奏輕快卻容易穿幫。",
    specialEvent: {
      id: "ev_paper_plane_rewrite",
      title: "天台改詞：臨場獨白",
      triggerStage: "before_wrap",
      suggestedLocation: "park",
      promptText: "夕陽只剩十分鐘，導演把原本三頁獨白刪成一句話，要你現場抓感覺。",
      choices: [
        {
          id: "whisper_take",
          label: "壓低音量像對風說話，保留留白",
          internalEffects: { acting: 5, charm: 2, stress: -3 },
          resultLine: "逆光剪影配上那句低語，成了預告片最催淚的一幕。"
        },
        {
          id: "smile_let_go",
          label: "笑著把紙飛機丟出去，用動作代替台詞",
          internalEffects: { acting: 4, fame: 3, stress: -2 },
          resultLine: "自然得像偷拍到的真實青春。"
        }
      ]
    }
  },
  {
    id: "job_movie_neon_funeral",
    name: "《霓虹葬禮》黑色喜劇",
    jobType: "movie",
    category: "jobs",
    starred: false,
    durationDays: 3,
    rewardMoney: 10500,
    effects: { acting: 6, charm: 2, fame: 5, stress: 10 },
    desc: "荒誕對白連發，表情管理不能垮。"
  },
  {
    id: "job_movie_midnight_express",
    name: "《午夜快車》懸疑短片",
    jobType: "movie",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 9200,
    effects: { acting: 5, fame: 5, stress: 9 },
    desc: "全片在車廂內完成，情緒張力集中。",
    specialEvent: {
      id: "ev_train_prop_missing",
      title: "道具失蹤：關鍵信封不見了",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText: "開拍前發現關鍵信封遺失，場務急得冒汗，攝影機已經架好。",
      choices: [
        {
          id: "improv_pocket",
          label: "順勢改用劇中外套內袋摸出字條演下去",
          internalEffects: { acting: 5, fame: 3, stress: 2 },
          resultLine: "救場天衣無縫，導演事後還把這段寫進定剪。"
        },
        {
          id: "pause_search",
          label: "請全組花三分鐘對齊位置再拍",
          internalEffects: { acting: 3, stress: -2 },
          resultLine: "雖然晚了幾分鐘，但連貫性毫無破綻。"
        }
      ]
    }
  },
  {
    id: "job_movie_mirror_twin",
    name: "《鏡像雙生》心理驚悚片",
    jobType: "movie",
    category: "jobs",
    starred: false,
    durationDays: 4,
    rewardMoney: 13800,
    effects: { acting: 7, fame: 7, stress: 13 },
    desc: "一人分飾兩角，替身走位與眼神切換極吃力。"
  },

  // ================= 電視 (drama, 8) =================
  {
    id: "job_drama_letters_dusk",
    name: "《家書與晚風》八點檔",
    jobType: "drama",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 6800,
    effects: { acting: 4, fame: 4, stress: 8 },
    desc: "收視穩健的家庭劇，考驗情緒續航力。",
    specialEvent: {
      id: "ev_drama_walkout",
      title: "棚內突發：搭檔甩門離場",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText: "重頭哭戲連拍七次後，搭檔情緒潰堤甩門進休息室，副導急得團團轉。",
      choices: [
        {
          id: "bring_water_check",
          label: "端著溫水去休息室敲門，先確認對方狀態",
          internalEffects: { charm: 2, acting: 3, stress: -2 },
          resultLine: "搭檔紅著眼眶道謝，回來後一次 OK。"
        },
        {
          id: "solo_reaction_take",
          label: "提議先拍單人反應鏡頭，幫劇組搶時間",
          internalEffects: { acting: 4, fame: 2, stress: 4 },
          resultLine: "進度被穩穩救回，製作人記住了你的可靠。"
        }
      ]
    }
  },
  {
    id: "job_drama_detective_mini",
    name: "《偵探事務所》迷你劇",
    jobType: "drama",
    category: "jobs",
    starred: false,
    durationDays: 2,
    rewardMoney: 7200,
    effects: { acting: 5, charm: 2, fame: 4, stress: 9 },
    desc: "台詞密度極高的推理劇，適合磨練節奏。"
  },
  {
    id: "job_drama_campus_notes",
    name: "《青春校園誌》偶像劇",
    jobType: "drama",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 6000,
    effects: { charm: 4, acting: 3, fame: 5, stress: 6 },
    desc: "校園外景拍攝，青春氛圍濃厚。",
    specialEvent: {
      id: "ev_wrong_support_truck",
      title: "應援烏龍：餐車停錯劇組",
      triggerStage: "on_set",
      suggestedLocation: "street",
      promptText: "原本要給隔壁棚的應援咖啡車誤停到你們門口，現場一陣尷尬。",
      choices: [
        {
          id: "share_with_crew",
          label: "笑著廣播請全組一起喝，並發限動致謝",
          internalEffects: { charm: 3, fame: 3, stress: -4 },
          resultLine: "原本的烏龍變成全場最甜的插曲。"
        },
        {
          id: "coordinate_swap",
          label: "低調聯繫經紀人協調歸還，維持低調",
          internalEffects: { stress: -2, charm: 1 },
          resultLine: "處理得體，沒有鬧出不必要的誤會。"
        }
      ]
    }
  },
  {
    id: "job_drama_family_table",
    name: "《家族餐桌》黃金檔連續劇",
    jobType: "drama",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 7400,
    effects: { acting: 4, charm: 2, fame: 5, stress: 7 },
    desc: "圍爐戲碼多，考驗群戲默契。",
    specialEvent: {
      id: "ev_family_table_adlib",
      title: "餐桌修羅場：長輩即興加戲",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText: "資深前輩突然夾菜問你『什麼時候才要定下來』，劇本裡根本沒有這句。",
      choices: [
        {
          id: "playful_dodge",
          label: "用角色口吻笑回『先把湯喝完再說』",
          internalEffects: { acting: 4, charm: 3, stress: -3 },
          resultLine: "全桌笑場後立刻接回主線，戲味十足。"
        },
        {
          id: "quiet_sip",
          label: "沉默喝湯再抬眼看他，製造張力",
          internalEffects: { acting: 5, stress: 2 },
          resultLine: "冷冽反差讓觀眾討論度暴增。"
        }
      ]
    }
  },
  {
    id: "job_drama_er_seven",
    name: "《急診室第 7 號》醫療劇",
    jobType: "drama",
    category: "jobs",
    starred: false,
    durationDays: 3,
    rewardMoney: 9600,
    effects: { acting: 6, fame: 5, stress: 11 },
    desc: "專業術語連珠砲，NG 率偏高。"
  },
  {
    id: "job_drama_mansion_mist",
    name: "《古宅迷霧》單元劇",
    jobType: "drama",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 7800,
    effects: { acting: 5, fame: 4, stress: 8 },
    desc: "老宅夜拍，燈光與音效都很有壓迫感。",
    specialEvent: {
      id: "ev_mansion_power_cut",
      title: "跳電驚魂：走廊只剩手電筒",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText: "拍到一半整棟老宅跳電，工作人員都在找總開關。",
      choices: [
        {
          id: "keep_voice_acting",
          label: "拿手機燈照亮劇本，陪對手走完一段聲音排練",
          internalEffects: { acting: 4, charm: 2, stress: -2 },
          resultLine: "穩住大家的情緒，復電後一次過關。"
        },
        {
          id: "flashlight_story",
          label: "趁空檔講冷笑話幫大家壯膽",
          internalEffects: { charm: 3, stress: -5 },
          resultLine: "原本緊繃的氣氛瞬間鬆開。"
        }
      ]
    }
  },
  {
    id: "job_drama_love_intern",
    name: "《戀愛實習生》職場劇",
    jobType: "drama",
    category: "jobs",
    starred: false,
    durationDays: 2,
    rewardMoney: 6600,
    effects: { charm: 4, acting: 3, fame: 4, stress: 6 },
    desc: "節奏輕快，適合累積觀眾緣。"
  },
  {
    id: "job_drama_urban_legend",
    name: "《都市傳說檔案》季播劇",
    jobType: "drama",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 8200,
    effects: { acting: 5, fame: 6, stress: 9 },
    desc: "網路討論度極高的懸疑企劃。",
    specialEvent: {
      id: "ev_legend_leak_rumor",
      title: "片場側拍外流疑雲",
      triggerStage: "before_wrap",
      suggestedLocation: "street",
      promptText: "收工前聽說有人在巷口偷拍結局分鏡，公關正在處理。",
      choices: [
        {
          id: "decoy_post",
          label: "發一張假線索自拍與劇組合照混淆視聽",
          internalEffects: { charm: 3, fame: 4, stress: -2 },
          resultLine: "粉絲玩得不亦樂乎，真實結局成功保密。"
        },
        {
          id: "stay_silent",
          label: "安靜上車不回應，把發言權交給劇組",
          internalEffects: { stress: -4, acting: 2 },
          resultLine: "零失言，形象維持得很穩。"
        }
      ]
    }
  },

  // ================= 主持人 (host -> ad, 8) =================
  {
    id: "job_host_starlight_night",
    name: "《週末星光夜》綜藝主持",
    jobType: "ad",
    roleTag: "host",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 1,
    rewardMoney: 5800,
    effects: { charm: 5, fame: 5, stress: 7 },
    desc: "現場直播感十足的談話綜藝，考驗反應。",
    specialEvent: {
      id: "ev_host_guest_delay",
      title: "直播驚魂：壓軸嘉賓塞車未到",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText: "導播在耳機裡喊：『嘉賓還差十五分鐘！撐住！』攝影棚紅燈正亮著。",
      choices: [
        {
          id: "audience_qa_game",
          label: "立刻改玩觀眾快問快答，把冷場變互動",
          internalEffects: { charm: 4, fame: 4, stress: 3 },
          resultLine: "收視曲線意外衝高，導播在耳機裡狂比讚。"
        },
        {
          id: "band_jam_bridge",
          label: "Cue 樂團即興演奏一段，自己用清唱串場",
          internalEffects: { singing: 3, charm: 3, stress: 2 },
          resultLine: "氣氛鬆弛下來，觀眾留言刷滿驚喜。"
        }
      ]
    }
  },
  {
    id: "job_host_city_food",
    name: "《城市美食地圖》外景主持",
    jobType: "ad",
    roleTag: "host",
    category: "jobs",
    starred: false,
    durationDays: 1,
    rewardMoney: 4200,
    effects: { charm: 3, fame: 3, stress: -3 },
    desc: "走訪巷弄小吃的輕鬆外景，能順便舒壓。"
  },
  {
    id: "job_host_red_carpet",
    name: "《金曲紅毯前哨站》",
    jobType: "ad",
    roleTag: "host",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 1,
    rewardMoney: 6500,
    effects: { charm: 5, fame: 6, stress: 9 },
    desc: "星光大道即時訪問，儀態與臨場缺一不可。",
    specialEvent: {
      id: "ev_teleprompter_blackout",
      title: "耳機斷訊與黑屏考驗",
      triggerStage: "on_set",
      suggestedLocation: "mall",
      promptText: "提詞機突然黑屏、耳機也斷訊，前輩影帝正笑咪咪看著你準備接話。",
      choices: [
        {
          id: "honest_charm_ask",
          label: "大方笑說『大魔王當前我腦袋一片空白』，請他分享入行第一句台詞",
          internalEffects: { charm: 4, fame: 3, stress: -2 },
          resultLine: "前輩被逗笑，給出了一段超有溫度的專訪。"
        },
        {
          id: "classic_callback",
          label: "用事前做功課的代表作細節自然接棒",
          internalEffects: { charm: 3, fame: 4, stress: 2 },
          resultLine: "完全看不出機器出包，專業度拉滿。"
        }
      ]
    }
  },
  {
    id: "job_host_late_radio",
    name: "《深夜電台星光》代班主持",
    jobType: "ad",
    roleTag: "host",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 1,
    rewardMoney: 4900,
    effects: { charm: 4, singing: 2, fame: 4, stress: -2 },
    desc: "凌晨時段的聽眾互動節目，氛圍溫柔。",
    specialEvent: {
      id: "ev_radio_call_in",
      title: "叩應來賓：差點掛電話的聽眾",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText: "一名聽眾接通後只說了句『我撐不下去了』，導播示意你可以自由發揮。",
      choices: [
        {
          id: "gentle_listen",
          label: "不急著給建議，先陪他聊三分鐘今天的小事",
          internalEffects: { charm: 5, fame: 3, stress: -3 },
          resultLine: "隔天網路上滿是這段廣播的剪輯與感謝。"
        },
        {
          id: "acoustic_comfort",
          label: "清唱一段副歌送給他當晚安曲",
          internalEffects: { singing: 3, charm: 3, stress: -2 },
          resultLine: "聲音傳出去的那一刻，直播間安靜又溫暖。"
        }
      ]
    }
  },
  {
    id: "job_host_music_chart",
    name: "《星光音樂榜》特別主持",
    jobType: "ad",
    roleTag: "host",
    category: "jobs",
    starred: false,
    durationDays: 1,
    rewardMoney: 5400,
    effects: { charm: 4, singing: 2, fame: 5, stress: 5 },
    desc: "介紹新歌與榜單花絮，節奏明快。"
  },
  {
    id: "job_host_festival_backstage",
    name: "《影展後台直擊》",
    jobType: "ad",
    roleTag: "host",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 1,
    rewardMoney: 6900,
    effects: { charm: 5, fame: 6, stress: 8 },
    desc: "在狹窄後台捕捉剛下戲的影人。",
    specialEvent: {
      id: "ev_backstage_clash",
      title: "動線撞車：兩組人馬同時進場",
      triggerStage: "on_set",
      suggestedLocation: "mall",
      promptText: "採訪區突然湧入另一組劇組，攝影機卡在一起。",
      choices: [
        {
          id: "double_interview",
          label: "順勢做一場雙劇組快問快答",
          internalEffects: { charm: 4, fame: 4, stress: 2 },
          resultLine: "意外製造出名場面，主辦單位立刻預約下一屆。"
        },
        {
          id: "yield_gracefully",
          label: "先讓對方完成訪問，再補錄精華",
          internalEffects: { charm: 3, stress: -3 },
          resultLine: "展現高 EQ，圈內風評再加分。"
        }
      ]
    }
  },
  {
    id: "job_host_weekend_market",
    name: "《週末手作市集》特輯主持",
    jobType: "ad",
    roleTag: "host",
    category: "jobs",
    starred: false,
    durationDays: 1,
    rewardMoney: 4100,
    effects: { charm: 3, fame: 2, stress: -4 },
    desc: "逛攤位、試吃與聊創作故事，壓力低。"
  },
  {
    id: "job_host_nye_preshow",
    name: "《跨年倒數前夜》暖場主持",
    jobType: "ad",
    roleTag: "host",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 1,
    rewardMoney: 8600,
    effects: { charm: 6, fame: 8, stress: 10 },
    desc: "戶外寒風中帶動全場氣氛。",
    specialEvent: {
      id: "ev_nye_mic_feedback",
      title: "寒風爆音：主麥克風突然失靈",
      triggerStage: "on_set",
      suggestedLocation: "street",
      promptText: "台下數千人正等著倒數口號，手麥卻沒聲音。",
      choices: [
        {
          id: "chant_with_crowd",
          label: "直接用胸腔喊出節奏，帶全場拍手等換麥",
          internalEffects: { charm: 5, fame: 5, stress: 2 },
          resultLine: "現場氣勢沒掉半拍，成了跨年亮點。"
        },
        {
          id: "swap_backup_mic",
          label: "冷靜接過備用麥克風並自嘲『連麥克風都冷到發抖』",
          internalEffects: { charm: 4, fame: 3, stress: -2 },
          resultLine: "化解危機乾淨俐落。"
        }
      ]
    }
  },

  // ================= 廣告 (ad, 8) =================
  {
    id: "job_ad_custard_moment",
    name: "《卡士達微甜時光》形象廣告",
    jobType: "ad",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 1,
    rewardMoney: 5200,
    effects: { charm: 4, fame: 4, stress: 4 },
    desc: "公司自家主打形象片，鏡頭美感要求極高。",
    specialEvent: {
      id: "ev_ad_subtle_smile",
      title: "不靠甜笑的微甜瞬間",
      triggerStage: "before_wrap",
      suggestedLocation: "cafe",
      promptText: "攝影師說：『大家都會笑，我要的是你剛忙完、喝到第一口時的放鬆。』",
      choices: [
        {
          id: "daydream_window",
          label: "看著窗外雨痕發呆，只讓嘴角動一毫米",
          internalEffects: { charm: 4, acting: 2, stress: -4 },
          resultLine: "定格畫面美得像海報，客戶當場拍板加碼。"
        },
        {
          id: "recall_first_audition",
          label: "想起剛進公司時的笨拙模樣，露出帶點羞澀的笑",
          internalEffects: { charm: 3, fame: 2, stress: -2 },
          resultLine: "情緒真誠不油膩，非常貼合品牌調性。"
        }
      ]
    }
  },
  {
    id: "job_ad_aurora_drink",
    name: "《極光機能飲》運動廣告",
    jobType: "ad",
    category: "jobs",
    starred: false,
    durationDays: 1,
    rewardMoney: 4800,
    effects: { stamina: 4, charm: 2, fame: 3, stress: 6 },
    desc: "動感節奏與水花慢動作拍攝。"
  },
  {
    id: "job_ad_dawn_scent",
    name: "《晨曦香氛》精品平面",
    jobType: "ad",
    category: "jobs",
    starred: false,
    durationDays: 1,
    rewardMoney: 6200,
    effects: { charm: 4, fame: 5, stress: 5 },
    desc: "高質感棚拍，適合累積時尚履歷。"
  },
  {
    id: "job_ad_sun_mist",
    name: "《晴空防曬乳》海邊廣告",
    jobType: "ad",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 1,
    rewardMoney: 5600,
    effects: { charm: 4, fame: 4, stress: 4 },
    desc: "陽光通透的夏日代言，膚況與儀態受矚目。",
    specialEvent: {
      id: "ev_sun_mist_wind",
      title: "海風亂髮：反拍成自然大片",
      triggerStage: "before_wrap",
      suggestedLocation: "park",
      promptText: "海風把髮絲吹得一團亂，造型師正準備喊停。",
      choices: [
        {
          id: "lean_into_wind",
          label: "順著風勢轉身回眸，不急著撥頭髮",
          internalEffects: { charm: 4, fame: 3, stress: -3 },
          resultLine: "客戶當場決定把這張當主視覺。"
        },
        {
          id: "quick_fix",
          label: "先補防曬與定型，維持俐落感",
          internalEffects: { charm: 3, stress: -1 },
          resultLine: "安全牌表現穩定。"
        }
      ]
    }
  },
  {
    id: "job_ad_star_earbuds",
    name: "《星願無線耳機》形象片",
    jobType: "ad",
    category: "jobs",
    starred: false,
    durationDays: 1,
    rewardMoney: 6100,
    effects: { charm: 3, singing: 2, fame: 4, stress: 5 },
    desc: "都市通勤節奏剪輯，俐落有型。"
  },
  {
    id: "job_ad_kyoto_latte",
    name: "《京都抹茶拿鐵》微電影廣告",
    jobType: "ad",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 7500,
    effects: { charm: 5, acting: 3, fame: 5, stress: 4 },
    desc: "日式木造咖啡館取景，鏡頭節奏慢。",
    specialEvent: {
      id: "ev_latte_art_fail",
      title: "拉花失手：杯面多了一道痕",
      triggerStage: "on_set",
      suggestedLocation: "cafe",
      promptText: "最後一組特寫的拉花歪了，重泡要等十分鐘。",
      choices: [
        {
          id: "warm_story_line",
          label: "把歪掉的拉花當成『手工溫度』入鏡",
          internalEffects: { charm: 4, acting: 2, stress: -3 },
          resultLine: "品牌方很喜歡這份不完美的真實。"
        },
        {
          id: "wait_fresh_cup",
          label: "趁空檔先對一次眼神走位，等新杯上桌",
          internalEffects: { acting: 3, stress: -2 },
          resultLine: "畫面維持高水準。"
        }
      ]
    }
  },
  {
    id: "job_ad_sprint_shoes",
    name: "《極速跑鞋》街頭廣告",
    jobType: "ad",
    category: "jobs",
    starred: false,
    durationDays: 1,
    rewardMoney: 5300,
    effects: { stamina: 5, charm: 2, fame: 3, stress: 7 },
    desc: "跟拍奔跑鏡頭多，體力消耗快。"
  },
  {
    id: "job_ad_moon_jewelry",
    name: "《月光珠寶聯名》平面大片",
    jobType: "ad",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 1,
    rewardMoney: 9400,
    effects: { charm: 6, fame: 7, stress: 6 },
    desc: "高級珠寶借展拍攝，手部與頸線要求極高。",
    specialEvent: {
      id: "ev_jewelry_clasp_stuck",
      title: "扣環卡住：指尖的冷靜",
      triggerStage: "on_set",
      suggestedLocation: "mall",
      promptText: "換戴主鑽項鍊時扣環微卡，品牌公關在一旁屏息。",
      choices: [
        {
          id: "steady_hand",
          label: "放慢呼吸請專員協助，全程維持優雅姿態",
          internalEffects: { charm: 5, fame: 4, stress: -2 },
          resultLine: "公關對你的沉穩讚不絕口。"
        },
        {
          id: "angle_swap",
          label: "先拍耳環與戒指組，等扣好再補項鍊",
          internalEffects: { charm: 4, fame: 3, stress: 1 },
          resultLine: "沒有浪費任何棚時。"
        }
      ]
    }
  },

  // ================= 錄音 (music, 8) =================
  {
    id: "job_music_unfinished_star",
    name: "《晴空以後》重唱版",
    jobType: "music",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 7600,
    effects: { singing: 6, fame: 5, stress: 8 },
    desc: "重新編曲的經典單曲，錄音室氣氛格外安靜。",
    specialEvent: {
      id: "ev_recording_memory_take",
      title: "深夜錄音室：把遺憾唱成釋懷",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText: "唱到副歌轉音時，你感覺麥克風另一頭的呼吸停了一下，彷彿有人在等一個不同的答案。",
      choices: [
        {
          id: "sing_with_release",
          label: "放輕氣聲，把委屈收進尾音裡唱完",
          internalEffects: { singing: 5, stress: -4 },
          resultLine: "這版母帶乾淨得讓人鼻酸，連挑剔的製作人都沒再喊重來。"
        },
        {
          id: "keep_strict_pitch",
          label: "嚴格按譜面與節拍器完成，不帶多餘情緒",
          internalEffects: { singing: 4, stress: 3 },
          resultLine: "技巧無懈可擊，但總覺得少了一點靈魂。"
        }
      ]
    }
  },
  {
    id: "job_music_rain_radio",
    name: "《城市廣播劇：雨聲》",
    jobType: "music",
    category: "jobs",
    starred: false,
    durationDays: 1,
    rewardMoney: 3900,
    effects: { singing: 3, acting: 3, fame: 2, stress: 3 },
    desc: "純聲音演出，鍛鍊氣息與語氣層次。"
  },
  {
    id: "job_music_ost_ensemble",
    name: "《年度合輯 OST》",
    jobType: "music",
    category: "jobs",
    starred: false,
    durationDays: 2,
    rewardMoney: 6400,
    effects: { singing: 5, charm: 2, fame: 4, stress: 6 },
    desc: "多人和聲錄製，考驗默契與音準。"
  },
  {
    id: "job_music_rain_ep",
    name: "《雨夜獨白 EP》錄音",
    jobType: "music",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 7900,
    effects: { singing: 6, fame: 5, stress: 6 },
    desc: "四首偏抒情的作品，氣息控制是關鍵。",
    specialEvent: {
      id: "ev_ep_breath_note",
      title: "最後一軌：留白還是收音",
      triggerStage: "before_wrap",
      suggestedLocation: "studio",
      promptText: "混音師問你要不要把結尾那聲輕嘆留進母帶。",
      choices: [
        {
          id: "keep_sigh",
          label: "保留那聲輕嘆，讓整張 EP 像未完的對話",
          internalEffects: { singing: 5, fame: 3, stress: -3 },
          resultLine: "聽眾在留言區反覆討論那一秒。"
        },
        {
          id: "clean_fade",
          label: "乾淨收尾，維持專輯一致性",
          internalEffects: { singing: 4, stress: -1 },
          resultLine: "整體聽感非常完整。"
        }
      ]
    }
  },
  {
    id: "job_music_anime_ed",
    name: "《動畫片尾曲》錄音",
    jobType: "music",
    category: "jobs",
    starred: false,
    durationDays: 1,
    rewardMoney: 6200,
    effects: { singing: 4, charm: 2, fame: 5, stress: 4 },
    desc: "旋律記憶點強，適合拓展年輕受眾。"
  },
  {
    id: "job_music_strings_crossover",
    name: "《古典跨界弦樂》合作",
    jobType: "music",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 8900,
    effects: { singing: 7, fame: 6, stress: 9 },
    desc: "與弦樂四重奏同步錄音，音準容錯極低。",
    specialEvent: {
      id: "ev_strings_tuning",
      title: "琴弓與人聲的拉鋸",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText: "大提琴聲部臨時改了泛音位置，你得在兩次試唱內跟上。",
      choices: [
        {
          id: "match_harmonic",
          label: "用耳機監聽泛音中心，慢慢靠攏",
          internalEffects: { singing: 6, fame: 3, stress: 2 },
          resultLine: "合聲融合得像同一把樂器。"
        },
        {
          id: "ask_cue",
          label: "請樂團首席給一個進拍手勢再重來",
          internalEffects: { singing: 4, stress: -3 },
          resultLine: "溝通精準，省下不少重錄時間。"
        }
      ]
    }
  },
  {
    id: "job_music_asmr_project",
    name: "《深夜 ASMR 企劃》",
    jobType: "music",
    category: "jobs",
    starred: false,
    durationDays: 1,
    rewardMoney: 4300,
    effects: { singing: 2, charm: 4, fame: 3, stress: -4 },
    desc: "貼近麥克風低語，能順便降壓。"
  },
  {
    id: "job_music_duet_single",
    name: "《雙人合唱單曲》錄音",
    jobType: "music",
    category: "jobs",
    starred: true,
    starBadge: "★ 特別事件",
    durationDays: 2,
    rewardMoney: 7700,
    effects: { singing: 5, charm: 3, fame: 6, stress: 6 },
    desc: "男女聲交錯主歌，考驗情感推拉。",
    specialEvent: {
      id: "ev_duet_harmony_clash",
      title: "合聲路線分歧",
      triggerStage: "on_set",
      suggestedLocation: "studio",
      promptText: "合唱搭檔想把副歌拉高八度，你覺得會蓋掉原本的溫度。",
      choices: [
        {
          id: "suggest_split_take",
          label: "提議先錄兩版對照，讓製作人盲聽決定",
          internalEffects: { singing: 4, charm: 3, stress: -2 },
          resultLine: "用作品說話，沒有傷到合作默契。"
        },
        {
          id: "harmonize_under",
          label: "主動退到低八度當襯底，托住對方的亮點",
          internalEffects: { singing: 5, charm: 2, stress: -1 },
          resultLine: "層次意外立體好聽。"
        }
      ]
    }
  },
  // 第 2、3 年才開放的音樂通告（fromWeek：從第幾週開始出現）
  {
    id: "job_music_morning_theme",
    name: "《早安，這座城市》晨間節目主題曲",
    jobType: "music",
    category: "jobs",
    starred: false,
    durationDays: 2,
    rewardMoney: 7400,
    req: { singing: 40, fame: 30 },
    fromWeek: 53,
    effects: { singing: 5, charm: 3, fame: 5, stress: 4 },
    desc: "一早就要讓人想跟著哼的旋律，唱得太用力反而不對。"
  },
  {
    id: "job_music_winter_single",
    name: "《初雪的那通電話》冬季單曲",
    jobType: "music",
    category: "jobs",
    starred: false,
    durationDays: 2,
    rewardMoney: 7800,
    req: { singing: 45, fame: 35 },
    fromWeek: 53,
    effects: { singing: 5, acting: 2, fame: 5, stress: 5 },
    desc: "整首歌像一通捨不得掛斷的電話，情緒要收得很輕。"
  },
  {
    id: "job_music_game_theme",
    name: "《銀河信使》遊戲主題曲",
    jobType: "music",
    category: "jobs",
    starred: false,
    durationDays: 2,
    rewardMoney: 8200,
    req: { singing: 50, fame: 40 },
    fromWeek: 53,
    effects: { singing: 6, fame: 6, stress: 7 },
    desc: "副歌連著三段高音，錄音前得先把體力留好。"
  },
  {
    id: "job_music_film_theme",
    name: "《退潮之後》電影主題曲",
    jobType: "music",
    category: "jobs",
    starred: false,
    durationDays: 2,
    rewardMoney: 9000,
    req: { singing: 60, fame: 60 },
    fromWeek: 105,
    effects: { singing: 7, acting: 2, fame: 6, stress: 8 },
    desc: "導演先放了一遍片尾，希望歌聲能跟著畫面的呼吸走。"
  },
  {
    id: "job_music_unplugged_live",
    name: "《星光不插電》現場錄音專輯",
    jobType: "music",
    category: "jobs",
    starred: false,
    durationDays: 2,
    rewardMoney: 9200,
    req: { singing: 65, fame: 70 },
    fromWeek: 105,
    effects: { singing: 7, charm: 3, fame: 6, stress: 9 },
    desc: "沒有修音，也沒有重來，台下的呼吸聲都會一起錄進去。"
  },
  {
    id: "job_music_first_album",
    name: "《未寄出的明信片》首張個人專輯",
    jobType: "music",
    category: "jobs",
    starred: false,
    durationDays: 3,
    rewardMoney: 12000,
    req: { singing: 70, fame: 80 },
    fromWeek: 105,
    effects: { singing: 9, charm: 3, fame: 8, stress: 10 },
    desc: "從選曲到曲序都自己決定。十首歌，是十張一直沒寄出去的明信片。"
  }
];

/* ===== 通告擴充包（電影／戲劇／主持／廣告／音樂 各 20 則，共 100 則；其中 40 則有 ★ 特別事件） =====
 * 欄位：[id, 名稱, 酬勞, 成長, 開放週, 入場條件(null=依酬勞換算), 簽約說明, 拍攝日旁白, 特別事件?]
 * 特別事件：[標題, on|wrap, 場景, ["角色|台詞"...], [[選項, 效果, 結果]...]] */
const MORE_MOVIE = [
  ["last_bus", "《末班公車的乘客》溫情小品", 8600, { acting: 5, charm: 2, fame: 4, stress: 6 }, 0, null, "整部電影幾乎都在一台公車上，靠眼神和幾句閒聊撐起一整晚。", "公車繞著同一條路開了十七圈，司機大哥已經會背台詞了。",
    ["真的有人上車了", "on", "street", ["片場|拍攝中途，一位老奶奶沒看到封路告示，提著菜籃直接上了車，還在你旁邊坐下。", "老奶奶|小姐，這班有到市場嗎？", "片場|導演沒有喊卡，攝影機還在轉。"],
      [["順著角色，陪她聊到下一站", { acting: 4, wisdom: 2 }, "老奶奶說起過世的老伴也愛坐這個位子。導演把這一段完整留在正片裡，經過她同意後，還請她來看首映。"],
       ["輕聲告訴她這裡在拍戲，扶她下車", { etiquette: 3, charm: 2, stress: -3 }, "你陪她走到真正的站牌才回來。司機大哥默默替你留了一杯熱豆漿。"],
       ["看向導演，等他決定", { stress: 2, acting: 2 }, "導演比了個繼續的手勢。畫面有點僵，但那份遲疑意外地很像角色。"]]]],
  ["noodle_sword", "《麵攤裡的大俠》武俠喜劇", 9000, { acting: 4, stamina: 3, charm: 2, fame: 4, stress: 8 }, 0, null, "飾演隱退女俠，白天煮麵、晚上抓賊，招式全部用麵棍完成。", "武術指導教了一招『迴旋撈麵』，手腕痠到連筷子都拿不穩。",
    ["麵棍斷了", "on", "studio", ["片場|打到最精彩的一段，道具麵棍『啪』一聲斷成兩截，前半截飛進湯鍋裡。", "武術指導|……備用的那支，昨天被劇組拿去擀水餃了。"],
      [["抓起湯勺，直接把招式打完", { acting: 4, stamina: 2 }, "湯勺敲在鍋邊的聲音清脆又帥氣。從那天起，女俠的武器就改成了湯勺。"],
       ["撈起斷掉的那截，一本正經地說『加麵』", { charm: 4, fame: 1 }, "全場笑到收音師把耳機拿下來。這一句後來成了預告片的最後一個畫面。"],
       ["喊停，先確認有沒有人被打到", { etiquette: 3, stress: -4 }, "大家都沒事。武術指導拍拍你的肩：『會先看人的，才是真的大俠。』"]]]],
  ["summer_store", "《夏天的雜貨店》鄉村電影", 8800, { acting: 4, charm: 3, fame: 4, stress: 4 }, 0, null, "回到鄉下接手阿嬤的雜貨店，節奏很慢，蟬聲很大。", "等光的時候，大家坐在店門口吃冰棒，差點忘了自己在上班。"],
  ["paper_detective", "《紙箱偵探》兒童冒險片", 8700, { charm: 4, acting: 3, fame: 4, stress: 6 }, 0, null, "和三個小學生演員組成偵探社，總部是一個冰箱紙箱。", "小演員們趁休息時間重新裝潢了紙箱，現在它有陽台了。",
    ["小演員不肯出來", "on", "studio", ["片場|最小的演員小麥忘了三次詞，躲進紙箱裡，怎麼哄都不出來。", "小麥|我把大家的時間都弄壞了……", "片場|副導看了看錶，沒有催，只是把目光投向你。"],
      [["也鑽進紙箱，跟他分享自己忘詞的糗事", { charm: 4, wisdom: 2, stress: -2 }, "十分鐘後，紙箱裡傳出兩個人的笑聲。小麥出來後一次就過，還教你怎麼記詞。"],
       ["在箱子外敲三下，用偵探暗號請求支援", { acting: 4, charm: 2 }, "箱子裡安靜了一下，也回敲三下。導演趕緊開機，把這段拍成了真的劇情。"],
       ["請大家先吃點心，讓他自己待一會兒", { wisdom: 4, stress: -4 }, "餅乾的香味比什麼話都有用。小麥探出頭問：『有巧克力的嗎？』"]]]],
  ["ferry_night", "《渡輪上的一夜》愛情短篇集", 9400, { acting: 5, charm: 3, fame: 4, stress: 7 }, 0, null, "兩個陌生人在停駛的渡輪上聊到天亮，天亮以後各走各的。", "海風把頭髮吹得亂七八糟，導演說這樣才像真的聊了一整夜。"],
  ["piano_moving", "《搬鋼琴的人》勵志劇情片", 9800, { acting: 5, stamina: 4, fame: 4, stress: 9 }, 0, null, "飾演搬家公司的新人，第一份工作就是把鋼琴搬上六樓。", "真的搬了。雖然鋼琴是空殼，六樓卻是真的六樓。"],
  ["mute_radio", "《沒有聲音的廣播》實驗電影", 9600, { acting: 6, wisdom: 2, fame: 4, stress: 8 }, 0, null, "全片沒有一句台詞，所有情緒都要靠肢體和呼吸。", "聲音指導說，今天最好的一顆鏡頭，是你吞下一句話的樣子。",
    ["那一聲啜泣", "wrap", "studio", ["片場|殺青前最後一鏡，你演到一半真的哭出了聲。這是一部不能有聲音的電影。", "導演|……再一次的話，還有辦法哭成這樣嗎？"],
      [["可以，再來一次，這次不出聲", { acting: 5, stress: 5 }, "你咬住下唇，肩膀微微顫抖，整個棚靜得聽得見燈管的聲音。過了。"],
       ["建議把那一聲留下來，當成全片唯一的聲音", { wisdom: 4, acting: 3 }, "導演沉默很久，最後在劇本最後一頁加了一行字。影評後來都在寫那一秒。"],
       ["坦白說現在情緒太滿，請求休息半小時", { stress: -6, wisdom: 2 }, "你坐在角落慢慢喝完一杯水。回來之後，眼淚不多，卻剛剛好。"]]]],
  ["cat_mayor", "《貓咪鎮長》奇幻喜劇", 8900, { charm: 4, acting: 3, fame: 5, stress: 6 }, 0, null, "小鎮選出一隻橘貓當鎮長，你是牠的祕書兼翻譯。", "鎮長今天心情不好，拒絕簽任何公文，全劇組等牠睡醒。"],
  ["snow_station", "《雪線車站》懸疑劇情片", 10500, { acting: 7, fame: 5, stress: 9 }, 53, { acting: 40, fame: 30 }, "暴雪夜，六名旅客困在車站，每個人都說了一個謊。", "人造雪飄了一整天，卸妝時連耳朵裡都是白的。",
    ["劇本的最後一頁", "on", "studio", ["片場|為了保密，誰是犯人只有導演知道。中午，你卻在影印機上看到了被忘記的最後一頁。", "片場|四周沒有人。紙是反過來放的。"],
      [["不翻面，直接交還給導演", { etiquette: 4, wisdom: 2, stress: -2 }, "導演接過去，笑了一下：『其實那張是假的。但我現在知道，可以把真的給妳了。』"],
       ["翻開看，再裝作什麼都不知道", { acting: 5, stress: 5 }, "上面寫著你的角色名字。接下來三天，你演得心虛極了，導演說這正是他要的。"],
       ["貼上便條：『犯人是影印機』", { charm: 4, fame: 1, stress: -3 }, "這張便條在群組傳了一整晚，連幕後花絮都特地拍了那台影印機。"]]]],
  ["second_floor", "《二樓的房客》心理驚悚", 10800, { acting: 7, wisdom: 2, fame: 5, stress: 11 }, 53, { acting: 44, fame: 34 }, "每天晚上樓上都有腳步聲，但這棟房子只有一層樓。", "收工後，全劇組不約而同地一起走去停車場。"],
  ["blue_kitchen", "《藍色廚房》美食劇情片", 9900, { acting: 5, charm: 4, fame: 5, stress: 6 }, 53, { acting: 38, charm: 25, fame: 28 }, "飾演失去味覺的主廚，靠記憶重新做出母親的菜。", "切了三小時洋蔥，哭戲意外地一次就過。",
    ["失敗的湯", "wrap", "studio", ["片場|道具組煮的湯看起來完美，喝起來卻鹹得發苦。下一鏡，你要喝完它，說出『就是這個味道』。", "道具組|對不起！我把糖跟鹽弄反了！重煮要兩個小時……"],
      [["就用這碗。她本來就嚐不出味道", { acting: 5, stress: 4 }, "你一口一口喝完，眼眶慢慢紅了。沒有人知道那有幾分是演技，幾分是鹽。"],
       ["捲起袖子，跟道具組一起重煮", { charm: 3, wisdom: 3 }, "兩個小時後，整個棚都是香味。那天的收工餐，就是這鍋湯。"],
       ["改成聞一聞、不喝下去的演法", { acting: 3, wisdom: 3, stress: -2 }, "熱氣模糊了臉，反而更像在回憶裡找一個人。導演看完只說：好。"]]]],
  ["moon_garage", "《月球修車廠》輕科幻", 11200, { acting: 5, stamina: 3, charm: 2, fame: 6, stress: 9 }, 53, { acting: 42, fame: 38 }, "在月球上修了二十年車的技師，第一次接到來自地球的拖吊電話。", "太空衣裡裝了小風扇，風扇的聲音跟台詞一樣大。"],
  ["alley_boxing", "《巷口拳擊社》運動電影", 10600, { acting: 5, stamina: 5, fame: 5, stress: 10 }, 53, { acting: 40, fame: 32 }, "從倒垃圾時躲野狗的步伐，練成地方冠軍的真人真事。", "教練喊完今天的第一百下，然後說：好，熱身結束。"],
  ["borrowed_voice", "《借來的聲音》文藝片", 10200, { acting: 6, singing: 3, fame: 5, stress: 7 }, 53, { acting: 40, singing: 20, fame: 30 }, "幕後代唱者的一生，唱紅了別人，卻沒有人認得她。", "錄音室那場戲，導演讓你背對鏡頭唱完了整首歌。"],
  ["long_corridor", "《長廊盡頭》年代史詩", 13800, { acting: 9, fame: 7, stress: 12 }, 105, { acting: 62, fame: 60 }, "橫跨四十年的家族故事，要從二十歲演到六十歲。", "老年妝要化四個小時。鏡子裡的人，有一點像媽媽。",
    ["六十歲的自己", "on", "studio", ["片場|第一次完成老年妝，化妝師把鏡子轉過來。你看著六十歲的自己，忽然說不出話。", "化妝師|很多演員第一次看到，都會想打一通電話回家。"],
      [["打給從小照顧你的阿姨，聊五分鐘再上場", { charm: 2, wisdom: 3, stress: -6 }, "阿姨在電話那頭問晚餐吃了沒，還說你跟媽媽年輕時真像。你走進片場時，連走路的速度都變慢了。"],
       ["對著鏡子，練習怎麼微笑", { acting: 5 }, "六十歲的笑，是從眼角開始的。這個發現，後來撐起了整部電影的結尾。"],
       ["把此刻的感覺寫在劇本空白處", { wisdom: 4, acting: 2 }, "你寫下：『原來變老不可怕，可怕的是沒有人記得妳年輕的樣子。』編劇把它變成了台詞。"]]]],
  ["zero_gravity", "《零重力告白》太空愛情片", 14200, { acting: 7, stamina: 4, charm: 3, fame: 8, stress: 13 }, 105, { acting: 60, fame: 70 }, "通訊延遲七分鐘的遠距離戀愛，每一句告白都要等。", "在威亞上倒掛了二十分鐘，血液和台詞都往腦袋衝。"],
  ["judge_robe", "《未宣判》法庭電影", 13200, { acting: 8, wisdom: 4, fame: 6, stress: 11 }, 105, { acting: 64, wisdom: 25, fame: 62 }, "一鏡到底十二分鐘的結辯，全場只有你在說話。", "把法條抄了三遍，現在連買菜都想請對方先舉證。",
    ["第十一分鐘的空白", "on", "studio", ["片場|十二分鐘一鏡到底，前面完美無缺。第十一分鐘，你的腦袋忽然一片空白。", "片場|攝影機慢慢推近，全場一百多人屏住呼吸。"],
      [["停下來，看著陪審席，讓沉默說話", { acting: 5, wisdom: 2 }, "九秒的沉默之後，下一句台詞自己回來了。電影上映時，觀眾說那九秒最痛。"],
       ["用自己的話，把意思說完", { eloquence: 4, acting: 2, stress: 2 }, "一個字都不在劇本上，卻每個字都在角色裡。編劇在監看螢幕後面站了起來。"],
       ["深呼吸，舉手承認忘詞，重來", { etiquette: 3, wisdom: 2, stress: -3 }, "沒有人嘆氣。攝影師甩甩手臂說：『剛好，我剛剛也抖了一下。』第二次更好。"]]]],
  ["ocean_letter", "《海底郵局》動畫配音主演", 11800, { acting: 6, singing: 4, charm: 3, fame: 7, stress: 6 }, 105, { acting: 56, singing: 30, fame: 60 }, "為一隻寄信的小章魚配音，八隻手代表八種情緒。", "配到生氣的那一段，不小心把麥克風的防噴罩吹歪了。"],
  ["double_life", "《替身人生》動作文藝片", 14000, { acting: 7, stamina: 5, fame: 7, stress: 13 }, 105, { acting: 60, fame: 66 }, "飾演替主角摔了十年的替身，終於等到自己的正面鏡頭。", "真正的動作替身老師站在場邊，看完一條，偷偷擦了眼睛。",
    ["誰來跳那一下", "on", "studio", ["片場|高處落下的鏡頭，原訂由替身阿紀完成。阿紀卻走過來，把護具遞給你看。", "阿紀|三公尺，下面是氣墊。要妳來也可以，要我來也行。這部片，我想讓妳選。"],
      [["請阿紀教你，親自完成", { stamina: 3, acting: 4, stress: 6 }, "落在氣墊上的那一秒，你終於懂了角色為什麼一直沒有離開。阿紀第一個衝上來抱住你。"],
       ["請阿紀來跳，並要求名字打在演員表", { charm: 3, etiquette: 4, stress: -2 }, "片尾名單的第三行，寫著阿紀的全名。他說，十年來第一次請爸媽看電影。"],
       ["兩個人各拍一次，讓剪接師接在一起", { wisdom: 4, acting: 3 }, "起跳的是你，落地的是他。沒有人看得出來，但片名忽然有了第二個意思。"]]]],
  ["last_reel", "《最後一卷底片》致敬電影", 13600, { acting: 8, charm: 3, fame: 8, stress: 10 }, 105, { acting: 66, fame: 75 }, "全片用膠卷拍攝，每一顆鏡頭都只有一次機會。", "膠卷轉動的聲音像心跳，全場沒有人敢咳嗽。"]
];
const MORE_DRAMA = [
  ["bento_shop", "《巷口便當店》日常喜劇", 6200, { acting: 3, charm: 3, fame: 4, stress: 4 }, 0, null, "老闆娘的女兒只會煮蛋，店卻一定要開下去。", "一天試吃了九個便當，戲服的扣子提出了抗議。",
    ["排隊的真客人", "on", "street", ["片場|佈景做得太逼真，門口真的排了十幾個上班族。", "上班族|老闆，一個排骨飯，飯少一點。", "片場|鍋子裡的排骨是真的，瓦斯也是真的。"],
      [["綁好圍裙，真的賣給他", { charm: 4, eloquence: 2, stress: 2 }, "二十分鐘賣光所有道具。劇組晚餐沒了，但有人在網路上寫：『那家老闆娘人超好。』"],
       ["鞠躬道歉，發給每人一張劇照明信片", { etiquette: 4, fame: 1 }, "上班族們看著手上的明信片，才發現自己差點點了一份電視劇。"],
       ["請導演讓他們當臨時演員", { wisdom: 3, acting: 3 }, "這一集的午餐時段，是全劇排隊排得最自然的一場戲。"]]]],
  ["library_ghost", "《圖書館的第十三排》奇幻劇", 6800, { acting: 4, wisdom: 2, fame: 4, stress: 6 }, 0, null, "圖書館員發現有個鬼一直在還書，而且從來沒有逾期。", "整天都要輕聲細語，收工後說話還是停不下來地小聲。"],
  ["night_nurse", "《大夜班》醫院群像劇", 7400, { acting: 5, stamina: 2, fame: 4, stress: 8 }, 0, null, "凌晨兩點到六點，醫院裡沒有人說累，但每個人都很累。", "醫療指導老師糾正了握針筒的手勢，三次。"],
  ["parents_group", "《家長會風雲》社區喜劇", 6400, { charm: 3, acting: 3, eloquence: 2, fame: 4, stress: 5 }, 0, null, "單身的補習班老師，莫名其妙當上了家長會長。", "十二個演員同時說話，收音師的表情一片空白。",
    ["吵成一團的即興", "on", "studio", ["片場|『家長會大吵』這場戲，導演只給了一行字：吵起來。", "資深演員|開始囉？那我先說，運動會為什麼又是我們家出便當！"],
      [["一拍桌子：『因為妳上次說好吃！』", { acting: 4, charm: 2 }, "整張桌子炸開來，連場記都加入戰局。導演捨不得喊卡，一口氣拍了八分鐘。"],
       ["小聲舉手，每次都被打斷", { charm: 4, acting: 2 }, "舉了七次手、一句話都沒說完，卻是整場戲最好笑的人。"],
       ["拿出計算機，認真算便當錢", { wisdom: 4, eloquence: 2 }, "『一個八十五，三十七個，去年還少收兩個。』全場瞬間安靜，資深演員笑場了。"]]]],
  ["rain_detective", "《雨天只接一件案子》推理劇", 7600, { acting: 5, wisdom: 3, fame: 4, stress: 7 }, 0, null, "只在下雨天營業的偵探，遇上了長達兩個月的乾旱。", "灑水車準時報到，沒有一把傘是乾的。"],
  ["band_room", "《社辦在頂樓》校園音樂劇", 6600, { acting: 3, singing: 3, charm: 2, fame: 5, stress: 6 }, 0, null, "快要廢社的熱音社，社員四個人，會彈琴的一個都沒有。", "大家約好收工後真的練團，第一首歌練了兩個小時還在前奏。",
    ["走音的合唱", "wrap", "studio", ["片場|最後一集的成果發表，四個人真唱。唱到副歌，貝斯手的聲音整個飄走了。", "貝斯手|對不起，我昨天真的有練……"],
      [["跟著他一起走音，把它唱成合音", { singing: 3, charm: 4 }, "台下的臨時演員先是愣住，然後真的站起來拍手。最像高中生的一場表演。"],
       ["放慢節拍，用眼神帶他回來", { singing: 5, wisdom: 2 }, "他看著你，慢慢找回了音。導演說，這一眼比任何台詞都像隊友。"],
       ["停下來大笑，再重唱一次", { charm: 3, stress: -5 }, "第一次的笑聲、第二次的歌聲，兩段都被剪進了片尾。"]]]],
  ["tea_mountain", "《茶山的女兒》家族劇", 7200, { acting: 4, charm: 2, stamina: 2, fame: 4, stress: 6 }, 0, null, "從城市回到茶園，第一件事是學會分辨茶葉和雜草。", "清晨四點上山採茶，日出比通告單還準時。"],
  ["lost_found", "《失物招領中心》單元劇", 7000, { acting: 4, wisdom: 2, fame: 4, stress: 5 }, 0, null, "每一集都有一件沒有人來領的東西，和一個沒說完的故事。", "今天的主角是一隻左腳的紅色雨鞋。"],
  ["overtime_union", "《準時下班同盟》職場喜劇", 8000, { charm: 4, acting: 4, fame: 5, stress: 7 }, 53, { acting: 34, fame: 26 }, "一群上班族祕密結社，目標只有一個：六點整走出公司。", "諷刺的是，這部戲已經連續四天加班了。",
    ["六點整的抗議", "on", "studio", ["片場|時鐘走到六點，這場戲還差三個鏡頭。飾演課長的前輩忽然站起來，拿起包包。", "前輩|同盟守則第一條。……開玩笑的。不過，大家真的都累了吧？"],
      [["提議一鏡到底拍完，拍完馬上走", { acting: 5, stress: 3 }, "三個鏡頭變成一個，全組十五分鐘收工。那天晚上，大家都看到了夕陽的尾巴。"],
       ["去跟製作人商量，明天早一小時開工", { eloquence: 4, wisdom: 2, stress: -3 }, "製作人看著一排黑眼圈，嘆了口氣說好。隔天，桌上多了五十份早餐。"],
       ["幫每個人泡一杯熱可可再繼續", { charm: 5, stress: -1 }, "前輩捧著杯子坐回原位：『好吧，課長決定再加班一下。』"]]]],
  ["island_doctor", "《離島診所》醫療劇", 8800, { acting: 6, stamina: 2, fame: 5, stress: 9 }, 53, { acting: 40, fame: 30 }, "全島只有一位醫生，和一台常常拋錨的救護車。", "島上的阿伯把你當成真的醫生，請你看了他的膝蓋。"],
  ["antique_street", "《老街的修錶師》時代劇", 8600, { acting: 6, wisdom: 3, fame: 4, stress: 7 }, 53, { acting: 38, wisdom: 15, fame: 28 }, "每修好一支錶，就能看見原主人最想留住的一分鐘。", "跟真正的修錶師傅學了一下午，手抖得差點把齒輪彈飛。",
    ["停在三點十七分", "wrap", "street", ["片場|道具組借來的老懷錶，是附近居民捐的，停在三點十七分。殺青這天，它忽然走了起來。", "修錶師傅|這支錶……我修過三次，都沒有好。"],
      [["把錶送還給主人，陪她聽一會兒", { charm: 3, wisdom: 3, stress: -4 }, "老太太把錶貼在耳邊，笑著說：『他終於不賴床了。』你把這句話記了很久。"],
       ["請導演補拍一顆懷錶的特寫", { acting: 4, fame: 2 }, "滴答聲變成了全劇的最後一個聲音。沒有特效，沒有配樂。"],
       ["跟師傅請教它為什麼會動", { wisdom: 5 }, "師傅想了很久：『大概是一直被人小心拿著吧。』"]]]],
  ["idol_manager", "《我的偶像是我自己》雙角色喜劇", 8400, { acting: 5, charm: 4, fame: 5, stress: 9 }, 53, { acting: 38, charm: 28, fame: 32 }, "一人分飾過氣偶像和她的毒舌經紀人，每天跟自己吵架。", "早上罵人，下午被罵，都是同一張臉。"],
  ["storm_chaser", "《追風氣象台》職人劇", 8200, { acting: 5, stamina: 3, wisdom: 2, fame: 4, stress: 8 }, 53, { acting: 36, fame: 28 }, "颱風來的時候，所有人往屋裡跑，只有他們往外跑。", "三台大風扇同時打開，台詞被吹到隔壁棚去了。"],
  ["matchmaker_ai", "《戀愛演算法》科技愛情劇", 8100, { charm: 5, acting: 4, fame: 6, stress: 7 }, 53, { acting: 35, charm: 30, fame: 34 }, "開發配對程式的工程師，發現自己的配對結果永遠是『查無此人』。", "對著空氣演了一整天的全像投影，隱約覺得它有點帥。",
    ["程式真的配對了", "on", "studio", ["片場|為了宣傳，技術組真的寫了一個配對小程式，還拿全劇組的資料來測試。", "技術組|結果出來了……妳的最佳配對是，便當店阿姨？"],
      [["當場向阿姨求婚：『請給我一輩子的滷蛋』", { charm: 5, fame: 1 }, "阿姨笑到眼淚都出來，那天的滷蛋多了三顆。這段花絮的點閱率比預告還高。"],
       ["認真問工程師，到底是怎麼算的", { wisdom: 5, acting: 1 }, "原來關鍵字是『會準時出現』和『記得我不吃香菜』。你覺得，其實滿準的。"],
       ["請他也算算導演的", { charm: 3, eloquence: 2, stress: -3 }, "導演的最佳配對是咖啡機。沒有人感到意外。"]]]],
  ["queen_tailor", "《皇后的裁縫》古裝大戲", 9800, { acting: 7, etiquette: 3, fame: 7, stress: 11 }, 105, { acting: 58, etiquette: 20, fame: 58 }, "一根針、一塊布，和一座說錯話就會出事的宮殿。", "頭飾三公斤，低頭要用意志力，抬頭要用脖子。",
    ["鳳冠勾住了", "on", "studio", ["片場|跪拜大禮進行到一半，你的頭飾勾住了前輩的鳳冠。兩個人額頭碰著額頭，動彈不得。", "前輩|（小聲）……別動。一動，就是四萬塊。"],
      [["順勢扶住前輩，低聲加一句台詞", { acting: 5, etiquette: 2 }, "『娘娘小心。』宮女們配合地圍上來，道具組在裙子後面偷偷解開。畫面上，完全是一場心機戲。"],
       ["維持姿勢不動，等道具組來處理", { etiquette: 5, stress: 2 }, "七分鐘，紋風不動。前輩後來逢人就說：『那孩子的脖子，是鐵做的。』"],
       ["忍不住笑出來", { charm: 5, stress: -5 }, "前輩也撐不住了。四萬塊沒事，兩個人的眼妝倒是全毀了。"]]]],
  ["silent_witness", "《沉默的第七人》犯罪影集", 9600, { acting: 7, wisdom: 3, fame: 6, stress: 11 }, 105, { acting: 60, fame: 56 }, "唯一的目擊者拒絕開口，而她每天都送同一種花到警局。", "演到第五集才發現，花的顏色一直在變。"],
  ["seven_sisters", "《七姊妹理髮廳》年代喜劇", 9000, { acting: 5, charm: 5, fame: 6, stress: 7 }, 105, { acting: 54, charm: 45, fame: 55 }, "全鎮的祕密，都在這七張理髮椅上流傳。", "學會了傳統修面，全劇組的男生忽然都很有禮貌。"],
  ["rival_chef", "《料理對決：無聲的刀》競技劇", 9300, { acting: 6, stamina: 3, fame: 6, stress: 10 }, 105, { acting: 56, fame: 58 }, "聽不見的天才廚師，用刀的震動判斷食材的脾氣。", "向手語老師學了三個月，現在點餐都用比的。",
    ["手語老師的眼淚", "wrap", "studio", ["片場|決賽致詞的手語台詞，你背得一字不差。手語老師看完，卻紅了眼眶。", "手語老師|（打字給你看）動作都對。但是，這一句，我媽媽會比得更慢。"],
      [["請老師教你，她媽媽的比法", { acting: 5, wisdom: 2 }, "『慢慢來，我在聽。』你比完最後一個動作，老師站在攝影機旁邊，也比了一次。"],
       ["邀請老師演出觀眾席裡的媽媽", { charm: 4, fame: 2, wisdom: 1 }, "她說自己不會演戲。鏡頭轉過去的時候，她什麼都不用演。"],
       ["請她多講一點媽媽的事", { wisdom: 5, stress: -3 }, "你們用手和手機聊到燈都關了。隔天，那一句比得很慢，也很對。"]]]],
  ["radio_1999", "《接通 1999》穿越劇", 9400, { acting: 6, charm: 3, fame: 7, stress: 9 }, 105, { acting: 58, fame: 62 }, "舊對講機那頭的人，說他那裡是 1999 年的夏天。", "跟對手演員約好，拍完之前不見面，只聽聲音。"],
  ["family_verdict", "《遺囑上的陌生人》豪門懸疑", 10000, { acting: 7, etiquette: 2, wisdom: 2, fame: 7, stress: 11 }, 105, { acting: 62, fame: 65 }, "律師宣讀遺囑，繼承人那一欄，寫著一個沒有人認識的名字。", "豪宅的沙發看起來很舒服，坐下去才知道是空心的。"]
];
const MORE_HOST = [
  ["morning_news", "《早安，星光》晨間主持", 4400, { charm: 3, eloquence: 2, fame: 3, stress: 3 }, 0, null, "清晨五點半進棚，負責讓全國觀眾願意離開棉被。", "化妝師說，你的黑眼圈今天也很準時。",
    ["氣象圖不見了", "on", "studio", ["片場|直播進行中，氣象圖忽然變成一片藍。攝影棚瞬間安靜，耳機裡傳來導播的聲音。", "導播|至少要三十秒才會回來！拜託，說點什麼！"],
      [["用手比出全島，徒手報氣象", { eloquence: 5, charm: 2 }, "手肘是山區，指尖有陣雨。這段『人體氣象圖』當天中午就上了熱門影片。"],
       ["走到窗邊，直接看外面的天空", { charm: 4, wisdom: 2 }, "『我這裡看起來會是好天氣，你們那邊呢？』留言區開始湧入各地觀眾拍的天空。"],
       ["請觀眾一起深呼吸三十秒", { charm: 3, stress: -5 }, "有人留言說，這是他今天早上最舒服的三十秒。後來它變成了固定單元。"]]]],
  ["school_quiz", "《全校都在搶答》校園主持", 4800, { eloquence: 3, charm: 3, fame: 3, stress: 5 }, 0, null, "帶著搶答鈴跑遍各地校園，學生永遠比主持人更會搶話。", "校長也報名了，第一題就被淘汰。"],
  ["pet_show", "《毛孩選秀》寵物節目主持", 4500, { charm: 4, fame: 3, stress: -2 }, 0, null, "評審是人，參賽者是狗，真正掌控全場的是一隻貓。", "工作結束後，黑色褲子變成了灰色。",
    ["冠軍跑走了", "on", "park", ["片場|頒獎前一刻，得獎的柴犬『麻糬』掙脫牽繩，叼著獎牌跑掉了。", "飼主|麻糬！那不是餅乾！"],
      [["一邊追一邊轉播：『牠現在往左！』", { eloquence: 4, stamina: 2, fame: 1 }, "這段現場轉播比頒獎典禮還精彩，觀眾席全部站起來替麻糬加油。"],
       ["蹲下來，拍拍地板，等牠自己回來", { charm: 5, stress: -3 }, "麻糬繞了三圈，把獎牌放到你手上，然後要求換一塊真的餅乾。"],
       ["趁機頒獎給第二名的烏龜", { charm: 3, wisdom: 3 }, "『最佳守秩序獎』誕生了。烏龜在三分鐘後抵達領獎台。"]]]],
  ["night_market", "《夜市一百攤》美食外景", 4600, { charm: 3, stamina: 2, eloquence: 2, fame: 3, stress: 3 }, 0, null, "挑戰一晚介紹一百攤，胃和口才缺一不可。", "吃到第三十七攤，形容詞比胃還早用完。"],
  ["game_night", "《誰是臥底星》益智綜藝", 5400, { eloquence: 3, charm: 3, fame: 4, stress: 6 }, 0, null, "一半來賓在說謊，主持人不知道是哪一半。", "看了半天，發現連工作人員都有臥底。",
    ["主持人才是臥底", "on", "studio", ["片場|錄到一半，製作人在你的手卡上換了一張紙條：『本集臥底：主持人。』", "片場|八位來賓還在互相懷疑，沒有一個人看向你。"],
      [["不動聲色，把嫌疑引到最安靜的來賓", { acting: 4, eloquence: 3 }, "揭曉的瞬間，八個人同時尖叫。那位安靜的來賓整整三分鐘不肯跟你說話。"],
       ["故意講一句奇怪的話，給大家機會", { charm: 4, wisdom: 2 }, "全場沉默兩秒，最資淺的來賓怯怯地舉手。她猜對了，也第一次成為節目的主角。"],
       ["直接招供：『好，是我。』", { charm: 4, stress: -4 }, "開場不到五分鐘就破案。製作人在副控室笑到趴在桌上，這集反而成了經典。"]]]],
  ["book_talk", "《睡前讀一頁》讀書節目", 4300, { eloquence: 3, wisdom: 3, fame: 2, stress: -4 }, 0, null, "一盞檯燈、一本書、一杯熱牛奶，收視率不高但觀眾很忠實。", "讀到好笑的地方，攝影師的鏡頭也跟著抖了一下。"],
  ["travel_train", "《下一站，慢慢來》鐵道旅行", 5000, { charm: 4, eloquence: 2, fame: 3, stress: -2 }, 0, null, "只搭慢車，每一站都下車，跟等車的人聊天。", "錯過了一班車，卻拍到全集最好看的月台。",
    ["等車的老先生", "on", "street", ["片場|小站月台上，老先生穿著整齊的西裝，手上拿著一束花。", "老先生|我每個禮拜三都來。她以前都坐這一班回家。"],
      [["關掉麥克風，陪他一起等車", { wisdom: 3, charm: 3, stress: -2 }, "車來了，又走了。他把一枝花送給你。這段沒有播出，卻是你最記得的一站。"],
       ["問他願不願意跟觀眾說說她", { eloquence: 5 }, "他說了二十分鐘，從她討厭香菜說到她的笑聲。那集播出後，月台上開始有人留下小紙條。"],
       ["幫他把花綁得更漂亮一點", { etiquette: 3, charm: 3 }, "你用自己的髮帶打了一個蝴蝶結。他說：『她會喜歡這個顏色。』"]]]],
  ["toy_unbox", "《週末玩具屋》親子主持", 4200, { charm: 4, fame: 2, stress: 1 }, 0, null, "陪小朋友試玩新玩具，並努力不要比他們更投入。", "積木塔蓋到第二十八層，隔壁棚一關門就倒了。"],
  ["debate_night", "《今晚換你說》談話節目", 6200, { eloquence: 5, wisdom: 3, fame: 4, stress: 7 }, 53, { charm: 32, eloquence: 15, fame: 28 }, "讓意見不同的人坐在同一張沙發上，還要準時進廣告。", "今晚的主題是『粽子』，火藥味比選舉還重。",
    ["來賓摘下麥克風", "on", "studio", ["片場|談到一半，來賓臉色沉下來，伸手摘掉了麥克風。離廣告還有四分鐘。", "來賓|這個問題，之前說好不會問的。"],
      [["向他道歉，收回問題，換個話題", { etiquette: 4, wisdom: 2 }, "他停了幾秒，把麥克風別回去。節目最後，他自己主動談起了那件事。"],
       ["轉向觀眾，談談『不想說』的權利", { eloquence: 5, wisdom: 2, stress: 3 }, "攝影棚安靜了下來。隔天，這段談話被好幾位老師放進了課堂。"],
       ["請樂隊奏樂，遞一杯水給他", { charm: 4, stress: -2 }, "音樂響起時，他低聲說了一句謝謝。那杯水，比什麼訪談技巧都管用。"]]]],
  ["cook_battle", "《冰箱剩什麼》料理主持", 5900, { charm: 4, eloquence: 3, fame: 4, stress: 5 }, 53, { charm: 30, fame: 25 }, "打開藝人家的冰箱，用剩下的東西做出一桌菜。", "某位來賓的冰箱裡，只有面膜和一顆檸檬。"],
  ["star_interview", "《星光專訪》人物節目", 6600, { eloquence: 5, charm: 3, fame: 5, stress: 5 }, 53, { charm: 35, eloquence: 18, fame: 34 }, "一對一的深度訪談，只有兩張椅子，沒有手卡。", "做了四十頁功課，最後只問了七個問題。",
    ["換他問你", "wrap", "studio", ["片場|訪談最後，來賓忽然往前傾，把手邊的水杯推開。", "來賓|妳問了我七個問題。能不能換我問一個？……妳為什麼要當藝人？"],
      [["說真話：因為小時候，有一首歌救過我", { charm: 5, fame: 1 }, "來賓沒有接話，只是點了點頭。那一集的片尾，沒有配音樂。"],
       ["笑著說：『還在找答案，所以才來問你』", { eloquence: 5, wisdom: 1 }, "他大笑起來，說這是他聽過最狡猾、也最誠實的回答。"],
       ["請他先猜猜看", { eloquence: 3, wisdom: 3 }, "他想了想說：『因為有人還沒回家，妳想把燈開著。』你愣住了，差點忘記說結語。"]]]],
  ["charity_run", "《星光公益路跑》活動主持", 5700, { charm: 4, stamina: 3, fame: 4, stress: 4 }, 53, { charm: 28, fame: 24 }, "清晨六點鳴槍，主持完起跑還要陪最後一名跑回終點。", "最後一位跑者抵達時，全場的掌聲比第一名還大聲。"],
  ["ghost_tour", "《深夜導覽員》靈異外景", 6100, { eloquence: 4, charm: 3, fame: 5, stress: 9 }, 53, { charm: 30, fame: 30 }, "帶觀眾走訪老建築，重點是歷史，但大家只想看鬼。", "攝影師堅持走在中間，前面和後面都不行。"],
  ["idol_camp", "《夢想練習生》選秀主持", 7000, { eloquence: 4, charm: 4, fame: 6, stress: 8 }, 53, { charm: 38, fame: 40 }, "負責宣布誰留下、誰離開，然後陪離開的人走到門口。", "後台的鏡子上，貼滿了練習生寫給彼此的便利貼。",
    ["念名單之前", "on", "studio", ["片場|淘汰名單在你手上。最後一個名字，是那個每天最早到、最晚走的女孩。", "導播|停頓十五秒，拍她的表情。收視會很高。"],
      [["照流程停頓，但先走到她身邊再念", { eloquence: 3, charm: 4 }, "你站在她旁邊念出了名字。她深深一鞠躬，全場的練習生跟著她一起鞠躬。"],
       ["不停頓，直接念出來", { wisdom: 4, etiquette: 2 }, "導播在耳機裡嘆氣。節目結束後，她跑來說：『謝謝妳沒有讓我等。』"],
       ["念完之後，請她再唱一首歌", { charm: 5, fame: 1, stress: 2 }, "她唱完了自己的歌。三個月後，你在街頭的小舞台海報上，看見她的名字。"]]]],
  ["award_gala", "《年度榮耀之夜》典禮主持", 8800, { eloquence: 6, charm: 4, etiquette: 2, fame: 7, stress: 10 }, 105, { charm: 52, eloquence: 30, fame: 60 }, "三個半小時的直播典禮，每一秒都有人在看。", "彩排走位走了六遍，高跟鞋先投降了。",
    ["信封拿錯了", "on", "mall", ["片場|頒獎人打開信封，臉色一變，把卡片悄悄轉向你。上面寫的，是上一個獎的得主。", "頒獎人|（嘴型）怎麼辦？", "片場|全國直播，沒有暫停鍵。"],
      [["坦白告訴全場信封拿錯了，請大家稍等", { etiquette: 4, eloquence: 3 }, "『我們寧願慢三十秒，也不想念錯一個人的名字。』全場為這句話鼓掌。"],
       ["請五位入圍者各說一句想感謝的人", { eloquence: 5, wisdom: 2 }, "五段簡短的感謝，剛好等到正確的信封。沒有人發現出了錯，只覺得這個安排真好。"],
       ["拉著頒獎人即興聊天，拖到信封送來", { charm: 5, stress: 4 }, "從禮服聊到便當，全場笑成一片。工作人員從地上爬過來，把信封塞進你手裡。"]]]],
  ["world_cup_night", "《全民開球夜》運動轉播主持", 7600, { eloquence: 5, stamina: 2, fame: 6, stress: 8 }, 105, { charm: 46, eloquence: 24, fame: 50 }, "陪全國觀眾熬夜看球，專業的交給球評，激動的交給你。", "進球的那一刻，手卡飛到了第三排。"],
  ["science_fair", "《為什麼星球》科普節目", 6800, { wisdom: 5, eloquence: 4, fame: 4, stress: 3 }, 105, { charm: 42, wisdom: 28, fame: 45 }, "一個小時回答小朋友的一百個為什麼。", "『為什麼大人要上班？』現場三位博士都沉默了。",
    ["一百零一個問題", "wrap", "studio", ["片場|錄影結束，一個小男孩還舉著手。", "小男孩|姊姊，人死掉以後會變成星星嗎？", "片場|他的媽媽站在後面，輕輕地別過頭去。"],
      [["蹲下來說：『我也不知道，但我們可以一起找找看』", { wisdom: 5, charm: 2 }, "你們走到頂樓，用望遠鏡看了很久。他說，最亮的那顆，今天先借給爺爺。"],
       ["告訴他，我們身體裡的東西，真的來自星星", { wisdom: 4, eloquence: 3 }, "『所以爺爺以前就是星星囉？』『對，現在只是回去了。』他用力地點點頭。"],
       ["抱抱他，問他爺爺是怎樣的人", { charm: 5, stress: -2 }, "他說爺爺會用鼻孔吹口琴。媽媽忍不住笑了出來，眼淚也掉了下來。"]]]],
  ["island_marathon", "《環島三十天》實境主持", 8200, { charm: 5, stamina: 4, eloquence: 2, fame: 6, stress: 9 }, 105, { charm: 48, fame: 54 }, "三十天、一台露營車、四個來賓，和永遠找不到的手機訊號。", "第十二天，大家開始用彼此的牙膏了。"],
  ["midnight_court", "《深夜小法庭》情境脫口秀", 7400, { eloquence: 6, acting: 3, fame: 5, stress: 7 }, 105, { charm: 44, eloquence: 30, fame: 52 }, "審理觀眾寄來的生活糾紛，例如『室友偷喝我的優酪乳』。", "今日宣判：襪子請自己收，不得上訴。"],
  ["farewell_show", "《星期五不見不散》完結篇主持", 9200, { eloquence: 5, charm: 5, fame: 7, stress: 8 }, 105, { charm: 55, eloquence: 28, fame: 70 }, "播了二十年的長青節目最後一集，由你陪觀眾說再見。", "老攝影師說，他想把最後一顆鏡頭留給空的攝影棚。",
    ["老主持人的手卡", "on", "studio", ["片場|主持了二十年的前輩把一疊泛黃的手卡交給你，最後一張是空白的。", "前輩|這張我寫了三個禮拜，還是不知道要說什麼。妳來吧。"],
      [["把手卡還給前輩，陪他一起走上台", { charm: 4, etiquette: 4 }, "他看著台下，只說了四個字：『下班回家。』全場站著鼓掌，掌聲超過了節目的長度。"],
       ["念出二十年來觀眾寫過的信", { eloquence: 5, wisdom: 2 }, "第一封信的小學生，現在帶著自己的孩子坐在觀眾席。前輩一眼就認出了他。"],
       ["舉起空白的手卡，讓觀眾一起填", { eloquence: 4, charm: 3, fame: 1 }, "有人喊『謝謝』，有人喊『不要走』。那張手卡最後寫滿了字，掛在電視台的大廳。"]]]]
];
const MORE_AD = [
  ["rain_boots", "《踩水雨鞋》雨季廣告", 4900, { charm: 3, stamina: 2, fame: 3, stress: 4 }, 0, null, "在人造大雨裡快樂地踩水坑，表情要像六歲。", "踩了八十幾個水坑，已經分不清是雨還是汗。",
    ["真的下雨了", "on", "street", ["片場|人造雨才開到一半，天空忽然下起真正的大雨。燈光組忙著搶救器材。", "導演|糟了，光全沒了……等等，她怎麼還在踩水？"],
      [["乾脆把傘丟開，在真的雨裡跳舞", { charm: 5, stamina: 1, stress: -3 }, "導演搶過攝影機自己拍。成品只用了四十秒，客戶看了二十遍。"],
       ["幫燈光組一起蓋防水布", { etiquette: 4, charm: 2 }, "雨停之後，燈光師替你打了一整組最漂亮的光，說是謝禮。"],
       ["躲在屋簷下，跟工作人員分一包餅乾", { charm: 3, stress: -6 }, "攝影助理偷拍了這一幕。品牌後來把它做成了明信片。"]]]],
  ["soft_blanket", "《雲朵毛毯》冬季廣告", 5000, { charm: 4, fame: 3, stress: -2 }, 0, null, "工作內容是舒服地窩在沙發上，難度在於不能真的睡著。", "第三條的時候，你真的睡著了。導演說那條最好。"],
  ["bubble_toothpaste", "《氣泡小熊牙膏》親子廣告", 4700, { charm: 3, acting: 2, fame: 3, stress: 3 }, 0, null, "和一隻真人大小的熊一起刷牙，還要唱刷牙歌。", "熊裡面的大哥滿身是汗，還是堅持每一次都揮手。"],
  ["lunch_box", "《元氣便當盒》生活廣告", 4600, { charm: 3, fame: 3, wisdom: 1, stress: 2 }, 0, null, "示範五分鐘做出漂亮便當，實際拍攝時間是五個小時。", "小章魚香腸切到第四十隻，終於有一隻站起來了。",
    ["便當是空的", "on", "studio", ["片場|開拍前打開便當盒，裡面空空如也。角落裡，實習生慌張地擦了擦嘴。", "實習生|對不起……我以為那是劇組的午餐……"],
      [["笑著說：『好吃嗎？那就代表廣告成功了』", { charm: 5, stress: -2 }, "實習生紅著眼眶點頭。客戶想了想，把這句話改成了廣告標語。"],
       ["拉著實習生一起重做一份", { wisdom: 3, etiquette: 2, charm: 1 }, "他做的小章魚比造型師的還漂亮。那天之後，他被調去了道具組。"],
       ["改拍『吃光光』的結尾畫面", { acting: 3, wisdom: 3 }, "空空的便當盒、一粒不剩的飯，還有滿足的表情。比滿滿的便當更讓人想買。"]]]],
  ["old_bicycle", "《城市單車月》公益廣告", 4800, { stamina: 3, charm: 3, fame: 3, stress: 3 }, 0, null, "騎著單車穿過整座城市，順便提醒大家戴安全帽。", "騎過河堤的時候，有小朋友一路跟著揮手。"],
  ["letter_pen", "《手寫的溫度》鋼筆廣告", 5500, { charm: 4, wisdom: 2, fame: 4, stress: 3 }, 0, null, "全片只有一雙手、一支筆，和一封寫了又撕的信。", "練了三天的字，手指上都是洗不掉的藍色墨水。",
    ["那封信寫給誰", "wrap", "cafe", ["片場|最後一鏡，導演把腳本拿走，只留下一張空白信紙。", "導演|這封信不會拍到內容。寫真的，寫給妳真的想寫的人。"],
      [["寫給剛出道、什麼都不會的自己", { wisdom: 4, charm: 2 }, "『走慢一點沒關係，我在前面等妳。』寫完最後一個字，你沒有再撕掉它。"],
       ["寫給媽媽", { charm: 4, stress: -4 }, "寫了三行就寫不下去，停下來笑了一下。導演說，就是這個停頓。"],
       ["寫給還沒見過的觀眾", { charm: 4, fame: 2 }, "品牌後來徵得你的同意，把這封信印在包裝盒的內側。很多人是拆開才發現的。"]]]],
  ["laundry_day", "《晴天洗衣精》家庭廣告", 5100, { charm: 4, fame: 3, stress: 3 }, 0, null, "在頂樓收棉被，要收得像在擁抱太陽。", "風太大，棉被差點帶著你一起起飛。"],
  ["convenience", "《半夜十二點的關東煮》超商廣告", 5700, { charm: 3, acting: 3, fame: 4, stress: 4 }, 0, null, "加班後的一碗熱湯，十五秒內要讓人覺得被安慰。", "冒煙的關東煮拍了二十三碗，全都進了工作人員的肚子。"],
  ["camera_pocket", "《口袋相機》旅行廣告", 6400, { charm: 5, wisdom: 2, fame: 4, stress: 4 }, 53, { charm: 32, fame: 26 }, "廣告裡用到的每一張照片，都要由你親手拍下。", "拍了三百張，最喜歡的是一張不小心拍到的影子。",
    ["最好的一張", "wrap", "street", ["片場|要從三百張照片裡選一張當主視覺。客戶喜歡完美的夕陽，你卻一直看著另一張。", "片場|那是一張模糊的照片：賣花的阿姨正在打噴嚏，花瓣飛了滿天。"],
      [["說出自己的理由，推薦打噴嚏那張", { eloquence: 3, wisdom: 3, charm: 1 }, "『完美的夕陽每天都有，這一秒只有一次。』客戶看了很久，換掉了整個標語。"],
       ["尊重客戶，把阿姨的照片洗出來送給她", { etiquette: 4, charm: 2, stress: -2 }, "阿姨把照片貼在花攤上，逢人就說是大明星拍的。那天的花，她怎麼也不肯收錢。"],
       ["提議兩張都用，做成對照", { wisdom: 5 }, "左邊是『想拍的』，右邊是『拍到的』。這支廣告的留言區，貼滿了大家的失敗照片。"]]]],
  ["night_cream", "《午夜晚霜》保養品廣告", 7000, { charm: 5, etiquette: 2, fame: 5, stress: 4 }, 53, { charm: 38, fame: 34 }, "卸下所有的妝，把真正的膚況交給高畫質鏡頭。", "開拍前三天，助理沒收了你所有的消夜。"],
  ["electric_car", "《安靜出發》電動車廣告", 7800, { charm: 5, etiquette: 2, fame: 6, stress: 5 }, 53, { charm: 40, fame: 40 }, "在封閉的沿海公路上，拍一趟沒有聲音的旅程。", "車子太安靜了，連肚子叫都被收音師聽見。",
    ["清晨的公路", "on", "park", ["片場|清晨五點，封路時間只剩十分鐘。太陽剛要出來，一隻鷺鷥卻站在車道正中央。", "副導|要不要按一下喇叭？再不走，日出就沒了。"],
      [["熄火，跟牠一起看完日出", { charm: 4, wisdom: 3, stress: -4 }, "鏡頭從後面拍下車、人和鳥的剪影。廣告上只有一行字：『世界本來就很安靜。』"],
       ["輕輕下車，慢慢走近，讓牠自己飛走", { etiquette: 3, charm: 3 }, "牠展開翅膀的那一秒，太陽剛好升起。攝影師的手都在抖，但焦點是準的。"],
       ["請空拍機改拍牠當主角", { wisdom: 4, fame: 1 }, "客戶原本很猶豫，直到看見畫面。那隻鷺鷥後來成了品牌的吉祥物。"]]]],
  ["wool_coat", "《十年大衣》服飾形象片", 7200, { charm: 6, fame: 5, stress: 5 }, 53, { charm: 36, fame: 32 }, "同一件大衣，穿過十個冬天，拍出十種不同的人生。", "攝影棚三十二度，你穿著大衣演第七個冬天。"],
  ["board_game", "《全家不准作弊》桌遊廣告", 6000, { charm: 4, acting: 3, fame: 4, stress: 3 }, 53, { charm: 28, fame: 24 }, "演一場全家人都在作弊的桌遊之夜。", "休息時間大家真的玩了起來，也真的作弊了。"],
  ["star_airline", "《把天空借給你》航空廣告", 8000, { charm: 5, etiquette: 4, fame: 6, stress: 6 }, 53, { charm: 42, etiquette: 15, fame: 42 }, "飾演空服員，笑容要在三萬英尺的亂流裡也不變形。", "真正的空服員教你怎麼綁絲巾，綁了十二次。",
    ["第一次搭飛機的人", "on", "studio", ["片場|群眾演員裡有位阿嬤，她從來沒有坐過飛機。機艙佈景一晃，她緊緊抓住了扶手。", "阿嬤|小姐，這個……等一下會飛很高嗎？"],
      [["蹲下來，握著她的手說明每一個聲音", { etiquette: 4, charm: 3 }, "真正的空服員在旁邊看完，小聲說：『這就是我們受訓三個月要學的事。』"],
       ["告訴她，這是假的飛機，但窗戶可以選風景", { charm: 5 }, "她選了故鄉的海。後製真的把那片海放進窗裡，播出那天，她打了電話來。"],
       ["請劇組幫忙，問公司能不能送她一張機票", { eloquence: 3, wisdom: 2, fame: 2 }, "航空公司答應了。廣告的續集，就是阿嬤第一次看見雲海的表情。"]]]],
  ["diamond_time", "《永恆時刻》頂級腕錶", 10200, { charm: 7, etiquette: 4, fame: 7, stress: 6 }, 105, { charm: 54, etiquette: 25, fame: 62 }, "手腕上的那支錶，比整個攝影棚還貴。", "三名保全陪你走去洗手間，站在門口等。",
    ["錶停了", "wrap", "studio", ["片場|最後一鏡，全球限量的腕錶停了。品牌代表的臉色，比錶盤還白。", "品牌代表|這……這不可能。這是不會停的錶。"],
      [["提議就拍停住的指針：『這一刻，捨不得走』", { wisdom: 4, charm: 3, eloquence: 1 }, "總部連夜開會，回信只有兩個字：『採用。』那成了品牌十年來最有名的一支廣告。"],
       ["請大家別急，先安靜地等師傅檢查", { etiquette: 5, stress: -1 }, "原來只是忘了上鍊。品牌代表長長地呼了一口氣，鄭重地向你道謝。"],
       ["用手指輕輕遮住錶盤，改拍側面", { charm: 4, acting: 3 }, "光從指縫漏出來，反而更讓人想看清楚。攝影師說，這叫作留白。"]]]],
  ["perfume_story", "《無名之香》香水電影短片", 9600, { charm: 7, acting: 4, fame: 6, stress: 6 }, 105, { charm: 52, acting: 30, fame: 58 }, "五分鐘的香水短片，沒有對白，只有回頭的那一眼。", "回頭回了六十幾次，脖子已經有自己的想法。"],
  ["robot_vacuum", "《它比我愛乾淨》家電喜劇廣告", 7600, { charm: 5, acting: 4, fame: 5, stress: 4 }, 105, { charm: 44, acting: 25, fame: 48 }, "和掃地機器人談一場雞同鴨講的同居生活。", "機器人不受控地跟著你去了化妝間。",
    ["機器人告白", "on", "studio", ["片場|工程師偷偷改了語音。正式開拍，機器人撞到你的腳，說了一句劇本上沒有的話。", "機器人|今天，也辛苦了。"],
      [["愣了一下，蹲下來摸摸它：『你也是』", { charm: 5, acting: 2 }, "全場安靜下來。導演小聲說：『這不是喜劇了。』然後，把整支廣告重寫了一遍。"],
       ["嚇得跳上沙發", { acting: 4, charm: 3, stress: -2 }, "尖叫聲、翻倒的爆米花，還有默默掃過去的機器人。一鏡到底，一次就過。"],
       ["轉頭問工程師：『還會說什麼？』", { wisdom: 4, charm: 1 }, "他不好意思地說，是照著自己太太每天說的話錄的。產品上市後，那句話成了預設語音。"]]]],
  ["green_earth", "《一棵樹的一年》環保形象廣告", 7400, { charm: 4, wisdom: 4, fame: 5, stress: 2 }, 105, { charm: 42, wisdom: 20, fame: 46 }, "同一棵樹、同一個位置，拍下四季的變化。", "最後一天，你和攝影師一起替它澆了水。"],
  ["festival_drink", "《整座城市乾杯》氣泡水年度廣告", 9000, { charm: 6, stamina: 3, fame: 7, stress: 8 }, 105, { charm: 50, fame: 60 }, "五百名舞者、一條封起來的大街，和一瓶不能灑出來的氣泡水。", "排練到第九遍，全街的人都記住了同一個八拍。",
    ["第五百零一個人", "on", "street", ["片場|開拍前，封鎖線外有個拄著拐杖的女孩，跟著音樂輕輕點著拍子，每一拍都對。", "編舞老師|她昨天也在。前天也在。"],
      [["邀請她站到隊伍的正中央", { charm: 5, fame: 2 }, "五百個人為她把動作改成了上半身的版本。後來，全國的學校都在跳這個版本。"],
       ["請她當這一鏡的節拍指揮", { wisdom: 3, charm: 4 }, "她舉起拐杖，往下一點，整條街同時起舞。她說，這是最大聲的一次『開始』。"],
       ["休息時走過去，跟她一起跳一遍", { charm: 4, stress: -4 }, "沒有鏡頭，沒有燈光。攝影師遠遠看著，選擇沒有打擾。"]]]],
  ["home_light", "《等你回家的燈》房屋品牌廣告", 8800, { charm: 5, acting: 4, fame: 6, stress: 4 }, 105, { charm: 48, acting: 28, fame: 54 }, "演出一個人十年間搬家七次，直到有一盞燈是為自己開的。", "七個房間，七種孤單，最後一個房間裡有拖鞋的聲音。"]
];
const MORE_MUSIC = [
  ["lullaby", "《晚安，小星星》搖籃曲專輯", 4600, { singing: 4, charm: 2, fame: 2, stress: -3 }, 0, null, "唱給睡不著的孩子，也唱給睡不著的大人。", "錄到第三首，錄音師在控制室裡睡著了，這是最高的讚美。",
    ["睡不著的聽眾", "on", "studio", ["片場|試聽會邀請了幾位失眠的聽眾。唱完之後，一位護理師還睜著眼睛。", "護理師|很好聽。只是……我習慣等別人都睡了，自己才睡。"],
      [["替她多唱一首，只唱給她聽", { singing: 4, charm: 3 }, "唱到第二段，她的頭慢慢靠上了椅背。你把最後一句，唱得像關燈一樣輕。"],
       ["問她，小時候聽過什麼歌", { wisdom: 3, singing: 3 }, "她哼了半句，忘了後面。你把它補完，收進專輯的最後一首，歌名是〈換妳睡〉。"],
       ["什麼都不唱，陪她坐一會兒", { wisdom: 4, stress: -4 }, "安靜了幾分鐘，她忽然睡著了。專輯裡因此多了一首沒有聲音的歌，剛好三分鐘。"]]]],
  ["market_song", "《菜市場之歌》社區單曲", 4200, { singing: 3, charm: 3, fame: 2, stress: -1 }, 0, null, "把賣菜阿姨的叫賣聲，寫成一首輕快的歌。", "錄完收到三把蔥、兩顆高麗菜，和一條活的魚。"],
  ["train_melody", "《進站旋律》車站音樂企劃", 4800, { singing: 4, wisdom: 1, fame: 3, stress: 2 }, 0, null, "七秒鐘的旋律，要讓每天趕車的人心情好一點。", "寫了四十個版本，站長選了第一個。"],
  ["school_anthem", "《廢校前的校歌》紀念錄音", 5000, { singing: 4, charm: 2, fame: 3, stress: 3 }, 0, null, "山上的小學即將廢校，全校七個學生想把校歌錄下來。", "教室裡的鋼琴少了兩個音，大家自動用嘴巴補上。",
    ["第八個聲音", "wrap", "studio", ["片場|回放錄音時，大家發現和聲裡多了一個聲音。明明只有七個學生。", "校長|……那是工友伯伯。他在窗戶外面唱了四十年了。"],
      [["請伯伯進來，重新錄一次", { charm: 4, singing: 3 }, "他擦了三次手才走進來。八個聲音，這次一個都沒有少。"],
       ["保留這個版本，把他的名字寫進去", { wisdom: 4, singing: 2 }, "專輯內頁寫著：『合唱：全校師生，與窗外的林伯伯。』"],
       ["請大家開著窗戶，最後再唱一遍", { singing: 4, stress: -3 }, "風聲、鳥聲、八個人的歌聲。唱完以後，有人真的去敲了下課鐘。"]]]],
  ["cooking_song", "《煎蛋進行曲》料理節目配樂", 4400, { singing: 3, charm: 3, fame: 2, stress: 1 }, 0, null, "歌詞就是食譜，唱完一遍，蛋剛好熟。", "為了抓節奏，錄音室裡真的煎了十二顆蛋。"],
  ["demo_tape", "《無名 Demo 計畫》新人合輯", 5600, { singing: 5, fame: 3, stress: 5 }, 0, null, "收錄從來沒有發表過的歌，不修音、不加效果。", "聽見自己沒有修過的聲音，一開始很想逃跑。",
    ["匿名投稿", "on", "studio", ["片場|投稿的 Demo 裡，有一首特別好的歌。署名只寫了『不重要的人』。", "製作人|沒有電話，沒有地址。沒有授權，我們就不能用。"],
      [["在電台上，唱一小段尋人", { singing: 3, eloquence: 3, fame: 1 }, "兩天後，一個送貨員站在錄音室門口：『那個……我是不重要的人。』現在，他是作曲人了。"],
       ["把歌留到最後，曲目上留一格空白", { wisdom: 5 }, "合輯發行時，第十首寫著：『等你回來認領。』一個月後，電話響了。"],
       ["把 Demo 反覆聽，記住那份心情再唱自己的歌", { singing: 5, charm: 1 }, "你唱得和平常不太一樣。製作人說：『像是第一次有人在聽妳說話。』"]]]],
  ["busker_joint", "《街角合唱團》群眾錄音", 4900, { singing: 4, charm: 3, fame: 3, stress: 2 }, 0, null, "在街頭擺一支麥克風，讓路過的人一人唱一句。", "郵差唱了副歌，音準好到大家懷疑他的本業。"],
  ["ringtone", "《十二種鈴聲》手機音樂包", 5200, { singing: 3, charm: 3, fame: 4, stress: 3 }, 0, null, "十二首各十五秒的小曲子，給不同的人來電時響起。", "『老闆來電』這首，編曲師寫得特別有壓迫感。"],
  ["autumn_duet", "《落葉信箋》民謠合作單曲", 6600, { singing: 5, charm: 2, fame: 4, stress: 4 }, 53, { singing: 36, fame: 26 }, "和退隱多年的民謠前輩合唱，一把吉他，兩個世代。", "前輩調音調了半小時，說老吉他和老朋友一樣，要慢慢聊。",
    ["前輩忘了歌詞", "on", "studio", ["片場|唱到自己四十年前寫的歌，前輩停了下來，手指還按在弦上。", "前輩|……後面那句，是什麼？我寫的，我竟然忘了。"],
      [["輕輕接著唱下去，讓他跟上", { singing: 5, charm: 2 }, "他聽了一會兒，閉上眼睛跟著唱。這一次，換你帶著他走完整首歌。"],
       ["請他現在寫一句新的", { wisdom: 4, singing: 2 }, "他想了很久，唱出一句：『忘了也好，有人記得。』沒有人說話，錄音燈還亮著。"],
       ["關掉錄音，泡一壺茶給他", { etiquette: 4, stress: -4 }, "他說起當年寫歌的那個秋天。聊完，歌詞自己回來了，一字不差。"]]]],
  ["sci_fi_ost", "《星際漂流》影集原聲帶", 7600, { singing: 6, fame: 5, stress: 6 }, 53, { singing: 44, fame: 36 }, "用不存在的語言演唱，情感卻必須是真的。", "語言顧問發了一本字典，全世界只有三個人看得懂。"],
  ["jazz_cellar", "《地下室爵士》現場專輯", 7200, { singing: 6, charm: 3, fame: 4, stress: 5 }, 53, { singing: 42, fame: 32 }, "只有四十個座位的地下酒館，連冰塊聲都會被錄進去。", "鼓手從頭到尾沒有看譜，也沒有睜開眼睛。",
    ["停電的副歌", "on", "studio", ["片場|第三首唱到副歌，整個地下室忽然停電。黑暗裡，只剩貝斯低低的聲音。", "片場|沒有人離開。有人點起了一根蠟燭，然後是第二根。"],
      [["放下麥克風，清唱到底", { singing: 6, stress: 2 }, "沒有麥克風，每一個人都聽得清清楚楚。電來的時候，大家反而請老闆把燈關掉。"],
       ["請觀眾一起哼和聲", { charm: 4, singing: 3 }, "四十個人的和聲，在小小的地下室裡慢慢長大。這一首後來成了專輯的封面故事。"],
       ["讓給鼓手，請他獨奏一段", { etiquette: 3, wisdom: 3 }, "他打了整整四分鐘。黑暗中，你第一次聽懂了他為什麼總是閉著眼睛。"]]]],
  ["musical_cast", "《月台上的十七歲》音樂劇原卡司錄音", 7800, { singing: 5, acting: 4, fame: 5, stress: 7 }, 53, { singing: 40, acting: 22, fame: 34 }, "一邊唱、一邊哭、一邊還要讓每個字聽得清楚。", "高音那一段，隔壁棚的人敲門來問是誰唱的。"],
  ["children_choir", "《一百個孩子的願望》公益單曲", 6400, { singing: 4, charm: 4, fame: 4, stress: 3 }, 53, { singing: 34, fame: 28 }, "和一百個孩子合唱，最難的是讓他們同時安靜下來。", "有個孩子的願望是『希望今天的點心有布丁』。",
    ["唱不出聲音的孩子", "wrap", "studio", ["片場|合唱團裡，有個叫小安的女孩一直只動嘴巴。老師說，她很久沒有開口說話了。", "片場|最後一次錄音，她站在離麥克風最遠的地方，手裡抓著一個小鈴鐺。"],
      [["請她用鈴鐺，替歌曲收尾", { charm: 4, wisdom: 3 }, "最後一個音結束，叮——清脆的一聲。她抬起頭，第一次笑了。這聲鈴鐺，成了整首歌的句點。"],
       ["站到她旁邊，也只動嘴巴，陪她一起", { charm: 5, stress: -2 }, "你們兩個偷偷地『無聲合唱』了一整首。她忽然拉拉你的袖子，用氣音說：『妳唱錯了。』"],
       ["把麥克風移過去一點，什麼都不說", { wisdom: 4, singing: 2 }, "混音時，工程師在最底層聽見一個很小很小的聲音。沒有人把它修掉。"]]]],
  ["city_remix", "《捷運末班車 Remix》電子單曲", 7400, { singing: 5, charm: 3, fame: 5, stress: 5 }, 53, { singing: 40, fame: 34 }, "把城市的聲音切碎，重新拼成一首可以跳舞的歌。", "關門警示音被放慢八倍，聽起來竟然有點溫柔。"],
  ["symphony_night", "《星夜交響》與樂團合作專輯", 9800, { singing: 8, etiquette: 2, fame: 6, stress: 9 }, 105, { singing: 62, fame: 62 }, "八十人的交響樂團在身後，沒有任何可以躲的地方。", "第一個和弦響起，地板和心臟一起震動。",
    ["指揮放下了指揮棒", "on", "studio", ["片場|排練到一半，以嚴格出名的指揮忽然放下指揮棒，八十個人同時停了下來。", "指揮|妳一直在聽樂團。現在，換樂團聽妳。從頭來，我不指揮。"],
      [["閉上眼睛，照自己的呼吸唱", { singing: 6, stress: 3 }, "第一小節有點散，第三小節開始，八十個人跟著你一起呼吸。指揮背過身去，擦了擦眼鏡。"],
       ["轉過身，面對樂團唱", { singing: 4, charm: 3 }, "你第一次看見每一位樂手的臉。首席小提琴手對你點了點頭，弓一落下，全場都懂了。"],
       ["先請教他，剛剛哪裡讓他停下來", { wisdom: 4, etiquette: 3 }, "他難得笑了：『妳太有禮貌了。連聲音都在排隊。』這句話，你記了很久。"]]]],
  ["film_noir_song", "《霧中歌女》電影插曲", 8800, { singing: 6, acting: 4, fame: 6, stress: 7 }, 105, { singing: 58, acting: 30, fame: 58 }, "一九四〇年代的唱腔，每個尾音都像一縷煙。", "用老式麥克風錄音，雜訊反而成了最好的樂器。"],
  ["world_tour_live", "《巡迴前夜》演唱會實錄", 10800, { singing: 8, stamina: 3, charm: 3, fame: 8, stress: 11 }, 105, { singing: 66, fame: 78 }, "兩小時一氣呵成，不補錄、不重來。", "彩排結束，空蕩蕩的觀眾席讓人又害怕又期待。",
    ["空著的第一排", "wrap", "studio", ["片場|開場前十分鐘，第一排正中央的位子還是空的。工作人員說，那張票是三年前就登記的。", "工作人員|是您出道第一場街頭演唱時，唯一坐到最後的那位聽眾。她說班機延誤了。"],
      [["照時間開場，把第一首歌唱給那個空位", { singing: 6, charm: 1 }, "唱到最後一句，側門開了。她拖著行李箱站在那裡，全場轉過頭，替她鼓掌。"],
       ["先跟全場聊聊她的故事", { eloquence: 4, charm: 3 }, "『我第一場演唱會，只有一個觀眾。』話才說完，一萬個人把手燈照向了那個位子。"],
       ["在椅子上放一瓶水和一張小卡", { etiquette: 3, wisdom: 3, stress: -3 }, "卡片寫著：『慢慢來，我還在唱。』她趕上了最後三首，把卡片收了一輩子。"]]]],
  ["healing_radio", "《給失眠者的頻道》電台主題專輯", 8200, { singing: 6, wisdom: 3, fame: 5, stress: 1 }, 105, { singing: 56, fame: 50 }, "凌晨三點的歌，不能太快樂，也不能太難過。", "真的在凌晨三點錄音，窗外只有一盞便利商店的燈。"],
  ["ancient_poem", "《古詩新唱》文化跨界專輯", 9000, { singing: 7, wisdom: 4, fame: 5, stress: 6 }, 105, { singing: 60, wisdom: 20, fame: 54 }, "一千年前的詩，要唱得像昨天晚上才寫的。", "國文老師來探班，坐在角落聽到忘了改考卷。",
    ["老師改了一個字", "on", "studio", ["片場|擔任顧問的老教授聽完，皺起了眉頭。", "老教授|『舉頭』這兩個字，妳唱得很漂亮。可是他不是在欣賞月亮，他是想家，才不敢低頭。"],
      [["想著自己離家的那一天，再唱一次", { singing: 5, acting: 2 }, "唱完沒有人說話。老教授摘下眼鏡，說：『我教了四十年，今天才真的看見那個月亮。』"],
       ["請教授朗讀一遍，把他的聲音也錄進去", { wisdom: 4, singing: 3 }, "他的聲音有一點沙啞，尾音帶著故鄉的口音。這一首，成了整張專輯的開場。"],
       ["跟他討論：也許他兩種心情都有", { wisdom: 5, eloquence: 2 }, "你們為了一個字爭論了一個下午。最後他笑著說：『好，明年妳來我的課堂上講。』"]]]],
  ["ten_year_song", "《十年後的你好嗎》時空膠囊單曲", 9400, { singing: 6, charm: 4, fame: 7, stress: 5 }, 105, { singing: 62, fame: 68 }, "這首歌會同時發行兩個版本：一個現在聽，一個十年後才公開。", "把十年後的版本鎖進保險箱時，手竟然有一點捨不得放開。"]
];

/* 組回與原通告包相同的格式 */
(function () {
  const TYPES = [["movie", MORE_MOVIE, 3], ["drama", MORE_DRAMA, 2], ["host", MORE_HOST, 1], ["ad", MORE_AD, 1], ["music", MORE_MUSIC, 2]];
  for (const [type, list, days] of TYPES) for (const [id, name, pay, effects, fromWeek, req, desc, day, ev] of list) {
    const key = `${type}2_${id}`;
    const j = { id: `job_${key}`, name, jobType: type === "host" ? "ad" : type, category: "jobs", starred: Boolean(ev), durationDays: days, rewardMoney: fromWeek ? Math.round(pay * 0.85 / 100) * 100 : pay,   // 中後期作品變多，單價略降，整體收入才不會跟著暴增
      effects, desc, dayLines: [day, desc], fromWeek, pack: 2 };
    if (type === "host") j.roleTag = "host";
    if (req) j.req = req;
    if (ev) {
      const [title, stage, place, lines, choices] = ev;
      j.starBadge = "★ 特別事件";
      j.specialEvent = { id: `ev_${key}`, title, triggerStage: stage === "wrap" ? "before_wrap" : "on_set", suggestedLocation: place,
        promptLines: lines.map((l) => { const i = l.indexOf("|"); return { speaker: l.slice(0, i), text: l.slice(i + 1) }; }),
        choices: choices.map(([label, internalEffects, resultLine], i) => ({ id: `c${i + 1}`, label, internalEffects, resultLine })) };
    }
    COMBINED_JOBS_CATALOG.push(j);
  }
})();

function getCombinedJobsCatalog() {
  return COMBINED_JOBS_CATALOG;
}

function getPendingSpecialEventForContract(state, contract) {
  const job = COMBINED_JOBS_CATALOG.find((j) => j.id === contract?.jobId);
  if (!job?.starred || !job.specialEvent) return null;
  const resolved = Array.isArray(state?.resolvedJobEvents) ? state.resolvedJobEvents : [];
  if (resolved.includes(job.specialEvent.id)) return null;
  return { job, event: job.specialEvent };
}

function resolveJobSpecialEvent(state, eventId, choiceId) {
  const jobEntry = COMBINED_JOBS_CATALOG.find((j) => j.specialEvent?.id === eventId);
  if (!jobEntry) return { ok: false, reason: "找不到對應的特別事件。" };

  const choice = jobEntry.specialEvent.choices.find((c) => c.id === choiceId);
  if (!choice) return { ok: false, reason: "無效的選項。" };

  state.resolvedJobEvents = Array.isArray(state.resolvedJobEvents) ? state.resolvedJobEvents : [];
  if (!state.resolvedJobEvents.includes(eventId)) {
    state.resolvedJobEvents.push(eventId);
  }

  state.stats = state.stats || {};
  const fx = choice.internalEffects || {};
  for (const [k, v] of Object.entries(fx)) {
    if (k === "affection") continue;
    state.stats[k] = (state.stats[k] || 0) + v;
  }
  if (typeof enforceStatCaps === "function") {
    enforceStatCaps(state);
  }

  return {
    ok: true,
    jobName: jobEntry.name,
    eventTitle: jobEntry.specialEvent.title,
    resultLine: choice.resultLine
  };
}


/* =====================================================================
 * 主流程接線（《星光卡士達》index.html 專用，需在主程式之後、awards_save_and_pipeline.js 之前載入）
 *   - COMBINED_JOBS_CATALOG 取代舊的擴充通告（EXTRA_20_JOBS_DATA）成為大地圖每月通告池
 *   - ★ 特別事件：拍攝中（on_set）於第一個拍攝日觸發、殺青前（before_wrap）於殺青日觸發，
 *     本週行程結束後依序播放；以 getPendingSpecialEventForContract 判斷、resolveJobSpecialEvent 結算
 * ===================================================================== */
(function () {
  "use strict";
  // 通告類型 → 大地圖地點
  const JOB_LOCATION = { movie: "cinema", drama: "stage", ad: "ad", music: "training" };
  const HOST_LOCATION = "stage";   // 主持通告放在電視台（電視中心）
  const MAIN_STAT = { movie: "acting", drama: "acting", ad: "charm", music: "singing", host: "charm" };
  const EVENT_BG = { park: "park", street: "street", mall: "mall", cafe: "street" };   // studio → 通告所在地

  // 入場門檻（模組未提供，依酬勞換算）：主屬性 ≈ (酬勞−4000)/250，名氣 ≈ (酬勞−6000)/300
  function deriveReq(j) {
    const req = {}, main = MAIN_STAT[j.roleTag || j.jobType] || "charm";
    const m = Math.round((j.rewardMoney - 4000) / 250), f = Math.round((j.rewardMoney - 6000) / 300);
    if (m > 0) req[main] = m;
    if (f > 0) req.fame = f;
    return req;
  }
  function catalogToProject(j) {
    const location = j.roleTag === "host" ? HOST_LOCATION : JOB_LOCATION[j.jobType] || "ad";
    const p = jobToProject({ id: j.id, location, jobType: j.jobType, name: j.name, totalDays: j.durationDays,
      weeklyDaysHint: Math.min(2, j.durationDays), req: j.req || deriveReq(j), rewardMoney: j.rewardMoney, effects: j.effects || {}, affection: {}, desc: j.desc });
    p.daysPerWeek = { min: 1, max: Math.max(1, Math.min(j.durationDays, 5)), default: Math.min(2, j.durationDays) };
    p.combined = true; p.fromWeek = j.fromWeek || 0; p.starred = Boolean(j.starred); p.starBadge = j.starBadge || ""; p.roleTag = j.roleTag || null;
    if (j.roleTag === "host") { p.icon = "🎙️"; p.short = "主持"; }
    p.completion.masterpiece = j.name;
    if (j.dayLines) p.dayLines = j.dayLines;
    return p;
  }

  // 舊擴充通告保留資料（讓進行中的舊合約能做完），但不再出現在通告池
  const retiredIds = new Set(EXTRA_20_JOBS_DATA.map((j) => j.id));
  PROJECTS_DATA.forEach((p) => { if (retiredIds.has(p.id)) p.retired = true; });
  PROJECTS_DATA.push(...COMBINED_JOBS_CATALOG.map(catalogToProject));

  /* ---------- 通告檔期規則（依類型統一天數與每週拍攝天數） ----------
   * 電影 30 天・每週 2~3 天｜電視（戲劇）20 天・每週 2~3 天｜廣告 5 天｜錄音 10 天
   * 平衡：總酬勞依檔期拉長幅度（開根號）提高後攤成日薪＋尾款；殺青成長最多兩倍；每日壓力依總量重新攤提
   * 街頭駐唱等可重複的小型活動不套用 */
  const DURATION_RULES = {
    movie: { days: 30, min: 2, max: 3, def: 2 },
    drama: { days: 20, min: 2, max: 3, def: 2 },
    ad:    { days: 5,  min: 1, max: 5, def: 3 },
    music: { days: 10, min: 1, max: 3, def: 2 }
  };
  window.JOB_DURATION_RULES = DURATION_RULES;
  const catalogById = new Map(COMBINED_JOBS_CATALOG.map((j) => [j.id, j]));
  PROJECTS_DATA.forEach((p) => {
    const rule = DURATION_RULES[p.jobType];
    if (!rule || p.retired || p.repeatable) return;
    const oldDays = p.totalDays || rule.days;
    p.totalDays = rule.days;
    p.daysPerWeek = { min: rule.min, max: rule.max, default: rule.def };
    const src = catalogById.get(p.id);
    if (!src || oldDays === rule.days) return;   // 大型企劃（proj_*）只調整天數，獎勵維持原設計
    const k = Math.sqrt(rule.days / oldDays);
    const total = src.rewardMoney * k;              // 總酬勞隨檔期放大（開根號），再拆成日薪＋尾款
    p.dayMoney = Math.round(total * 0.5 / rule.days / 10) * 10;
    p.finalMoney = Math.round(total * 0.5 / 10) * 10;
    const gk = Math.min(2, k);                       // 殺青成長最多兩倍，避免單一通告數值過高
    const fx = p.completion.effects || {};
    Object.keys(fx).forEach((key) => { if (key !== "stress" && fx[key] > 0) fx[key] = Math.round(fx[key] * gk); });
    const stress = (src.effects && src.effects.stress) || 0;
    p.dayEffects = { stress: stress > 0 ? Math.max(1, Math.round(stress * 1.5 * k / rule.days)) : 0 };
  });

  // 舊存檔：進行中通告的每週天數套用新範圍
  function clampActiveDays() {
    (state.activeProjects || []).forEach((ap) => {
      const p = getProject(ap.id); if (!p || !p.daysPerWeek) return;
      ap.daysPerWeek = Math.max(p.daysPerWeek.min, Math.min(p.daysPerWeek.max, ap.daysPerWeek || p.daysPerWeek.default));
    });
  }
  const _autoSchedule = window.autoScheduleProjects;
  window.autoScheduleProjects = function () { clampActiveDays(); return _autoSchedule.apply(this, arguments); };

  window.monthlyJobsAt = function (loc) {
    const seed = hashMonthSeed(getCurrentMonthIndex(state.week)), li = MONTHLY_LOCATIONS.indexOf(loc);
    const done = new Set((state.completedProjects || []).map((c) => c.id));
    const all = PROJECTS_DATA.filter((p) => p.location === loc && !p.retired && !(p.fromWeek > state.week) && (p.repeatable || !done.has(p.id)));
    const pool = [];
    if (li >= 0 && all.length) {   // 每月依固定順序抽兩則：同月內接完一則，其他通告不會跟著變
      const rank = (p) => { let h = seed ^ (li * 7919); for (const ch of p.id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x45d9f3b) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
      const list = all.map((p) => [rank(p), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), n = all.length >= 4 ? 2 : all.length;
      pool.push(list[0]);
      const other = loc === "stage" && n > 1 ? list.slice(1).find((p) => (p.roleTag === "host") !== (list[0].roleTag === "host")) : null;   // 電視台：戲劇與主持各一
      if (other) pool.push(other);
      for (const p of list) if (pool.length < n && !pool.includes(p)) pool.push(p);
      const can = (p) => Object.entries(p.req || {}).every(([k, v]) => typeof v !== "number" || k === "maxStress" || (state.stats[k] || 0) >= v);
      if (!pool.some(can)) { const ok = list.find((p) => can(p) && !pool.includes(p)); if (ok) pool.push(ok); }   // 都還接不了時，補一則現在就能接的
    }
    PROJECTS_DATA.filter((p) => p.location === loc && getActive(p.id) && !pool.includes(p)).forEach((p) => pool.unshift(p));
    // 這裡的新廣告（含主持）都接完了，才開放續約：每個地點每月一支
    if (!all.some((p) => p.jobType === "ad" && !getActive(p.id)) && renewSlotFree(loc)) {
      const again = PROJECTS_DATA.filter((p) => p.location === loc && !pool.includes(p) && renewTimes(p));
      if (again.length) pool.push(again[seed % again.length]);
    }
    return pool;
  };

  /* ---------- ★ 特別事件 ---------- */
  let pendingJobEvents = [];
  const _executeDay = window.executeDay;
  window.executeDay = function (idx) {
    const id = String(state.weekPlan[idx] || "");
    const pid = id.startsWith("proj:") ? id.slice(5) : null;
    const ap = pid ? getActive(pid) : null;
    const before = ap ? ap.completedDays : null, wrapsBefore = state.completedProjects.length;
    const r = _executeDay(idx);
    if (pid && before !== null) {
      const after = getActive(pid), wrapped = !after && state.completedProjects.length > wrapsBefore;
      const progressed = wrapped || (after && after.completedDays > before);
      const pend = progressed ? getPendingSpecialEventForContract(state, { jobId: pid }) : null;
      if (pend && !pendingJobEvents.some((e) => e.event.id === pend.event.id)) {
        const stage = pend.event.triggerStage;
        if ((stage === "on_set" && before === 0) || (stage === "before_wrap" && wrapped) || (stage !== "on_set" && stage !== "before_wrap" && wrapped))
          pendingJobEvents.push({ ...pend, location: getProject(pid).location });
      }
    }
    return r;
  };

  const HIDDEN = ["stamina", "beauty", "fatigue"];
  function playJobEvents(done) {
    const it = pendingJobEvents.shift();
    if (!it) { done(); return; }
    if (getPendingSpecialEventForContract(state, { jobId: it.job.id }) === null) { playJobEvents(done); return; }
    const ev = it.event, bg = EVENT_BG[ev.suggestedLocation] || it.location || "stage";
    const opened = !locState.open;
    if (opened) enterScene(bg, null, "scene", null);
    const choices = ev.choices.map((c) => ({
      text: c.label, effects: {}, affection: {},
      onPick: () => {
        const before = { ...state.stats };
        const res = resolveJobSpecialEvent(state, ev.id, c.id);
        for (const k of HIDDEN) {   // 本作的體力／美容是隱藏數值，不在 stats 裡
          const d = (state.stats[k] || 0) - (before[k] || 0);
          if (d) { state.hidden = state.hidden || {}; state.hidden[k] = Math.max(0, Math.min(100, (state.hidden[k] || 0) + d)); }
          if (k in before) state.stats[k] = before[k]; else delete state.stats[k];
        }
        renderTopBar(); saveGame(false);
        return res.ok ? res.resultLine : res.reason;
      }
    }));
    showDialogue([
      { speaker: `${it.job.starBadge || "★ 特別事件"}・${it.job.name}`, text: `【${ev.title}】` },
      ...(ev.promptLines || [{ speaker: "片場", text: ev.promptText }]).map((l) => ({ speaker: l.speaker, text: fmtText(l.text) }))
    ], choices, () => { if (opened) locLeave(); playJobEvents(done); }, { hideFx: true });
  }
  const _afterWeek = window.afterWeekSequence;
  window.afterWeekSequence = function (cgs, encs, dates, done) {
    playJobEvents(() => _afterWeek(cgs, encs, dates, done));
  };
  // 開始新的一週時清掉殘留的待播事件
  const _runWeek = window.runWeek;
  window.runWeek = function () { if (!runnerState.running) pendingJobEvents = []; return _runWeek.apply(this, arguments); };

  // 給測試與其他模組使用
  window.getPendingJobEventsQueue = () => pendingJobEvents.slice();
  window.playPendingJobEvents = playJobEvents;
})();
