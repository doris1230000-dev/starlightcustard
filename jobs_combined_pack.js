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
    if (li >= 0 && all.length) {
      const n = all.length >= 4 ? 2 : all.length, off = (seed + li * 7) % all.length;
      for (let i = 0; i < n; i++) pool.push(all[(off + i) % all.length]);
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
      { speaker: "片場", text: fmtText(ev.promptText) }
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
