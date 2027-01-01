/* =====================================================================
 * 第 2 年：拍戲受傷（第 90 週的頒獎典禮之後，也就是第 91 週住院；遇到生日或節日之約就順延），六週後回片場把樓梯走完
 *   A 受傷 → 訊息（有曖昧對象時由玩家選先回誰）→ visit 男主角來看她（g 曖昧、p 交往）或 D 朋友來看她 → E 再走一次
 *   [說話者, 台詞, 表情]；at＝從這句開始放圖；p＝兩個選項；end＝選項之後的共同結尾
 *   住院那週的行程鎖定，每天有不同的人來（見下方「住院一週」）
 *   紀錄在 state.injury：{ w 住院的週, who 當天誰先來（pals＝朋友）, v 版本, h 住院版, q 週一到週日的安排, plan 原本的課表, e 走完樓梯的週 }
 * ===================================================================== */
(() => {
const HURT = {
  msg: {
    shenYao: {
      g: [
        ["沈曜", "聽說妳摔下樓梯。"],
        ["{heroName}", "只有最後一階啦！……不過骨頭裂了一點，要住院一週。"],
        ["沈曜", "現在在哪。"],
        ["{heroName}", "在醫院，剛換到病房。"],
        ["沈曜", "我過去。……可以嗎？"],
        ["{heroName}", "可以呀。三樓的病房。"]
      ],
      p: [
        ["沈曜", "腳怎麼樣？"],
        ["{heroName}", "骨頭裂了一點，不用開刀。住院一週就好。"],
        ["沈曜", "在哪間醫院？"],
        ["{heroName}", "你不是在錄音嗎？不用特地跑一趟。"],
        ["沈曜", "錄不下去。我想過去。"]
      ]
    },
    guTingYu: {
      g: [
        ["顧廷宇", "劇組通知我了。檢查結果出來了嗎？"],
        ["{heroName}", "腳踝骨裂，要住院一週。不用開刀。"],
        ["顧廷宇", "知道了。工作的事，交給我。"],
        ["顧廷宇", "如果方便，我想過去看看妳。"],
        ["{heroName}", "方便！我在三樓的病房。"]
      ],
      p: [
        ["顧廷宇", "我收到通知了。還痛嗎？"],
        ["{heroName}", "有一點。骨頭裂了一條縫，要住院一週。你在開會吧？"],
        ["顧廷宇", "剛才在。現在在停車場。"],
        ["{heroName}", "會議這麼快就結束了？"],
        ["顧廷宇", "我請他們先休息。等我二十分鐘。"]
      ]
    },
    luChengQian: {
      g: [
        ["韓瑞俊", "腳還好嗎？"],
        ["{heroName}", "你怎麼知道的？"],
        ["韓瑞俊", "我在隔壁棚拍戲。"],
        ["{heroName}", "骨頭裂了一點，要住院一週。不過不用開刀，別擔心！"],
        ["韓瑞俊", "嗯。……我可以去看妳嗎？"],
        ["{heroName}", "好啊，我在三樓的病房。"]
      ],
      p: [
        ["韓瑞俊", "妳在哪間醫院？"],
        ["{heroName}", "檢查完了。骨頭裂了一點，要住院一週。"],
        ["韓瑞俊", "嗯。"],
        ["韓瑞俊", "我還是想看到妳。"]
      ]
    },
    jiangYiChen: {
      g: [
        ["亞特", "妳受傷了？！痛不痛？！"],
        ["{heroName}", "有一點……骨頭裂了，要住院一週。不過不用開刀！"],
        ["亞特", "一週？！……嚇死我了。"],
        ["亞特", "我可以去看妳嗎？我會很安靜！"],
        ["{heroName}", "你安靜得下來嗎？可以啦，三樓的病房。"]
      ],
      p: [
        ["亞特", "妳在醫院？！我現在過去！"],
        ["{heroName}", "要住院一週，不過不用開刀！你慢慢來，不要跑！"],
        ["亞特", "好！我用走的！"],
        ["亞特", "走得很快的那種！"]
      ]
    }
  },
  visit: {
    shenYao: {
      g: {
        t: "不是順路",
        l: [
          ["系統", "病房的門開了，沈曜走進來，把一個紙袋放到床邊的桌上。"],
          ["沈曜", "還醒著？"],
          ["{heroName}", "我是傷到腳，又不是昏倒。"],
          ["沈曜", "嗯。嘴巴沒事。"],
          ["{heroName}", "你帶了什麼？"],
          ["系統", "她打開紙袋。充電線、髮圈、無糖茶，還有一雙很軟的拖鞋。"],
          ["{heroName}", "充電線！我手機剛好快沒電了！"],
          ["沈曜", "妳每次都剩三趴。"],
          ["{heroName}", "連髮圈都有？"],
          ["沈曜", "妳錄音前都在找。"],
          ["{heroName}", "這些都是你剛剛去買的？"],
          ["沈曜", "……順路。", "shy"],
          ["{heroName}", "醫院跟錄音室，不是反方向嗎？"],
          ["系統", "沈曜拉開椅子，在床邊坐下，看著她。"],
          ["沈曜", "我只是想看一眼。聽妳說沒事，我不信。"]
        ],
        p: [
          ["那你現在信了嗎？", [
            ["沈曜", "信一半。"],
            ["{heroName}", "為什麼只有一半？"],
            ["沈曜", "妳剛才笑的時候，皺了一下眉。"],
            ["系統", "她摸了摸自己的眉頭。"],
            ["{heroName}", "……是有一點痛。"],
            ["沈曜", "早說。以後痛就講，我不會笑妳。"]
          ]],
          ["謝謝你，每一樣都用得到", [
            ["沈曜", "嗯。"],
            ["{heroName}", "你怎麼都不問我摔得好不好笑？"],
            ["沈曜", "不好笑。", "frown"],
            ["系統", "他說完，把茶打開，放到她拿得到的地方。"],
            ["{heroName}", "你好像比我還生氣。"],
            ["沈曜", "沒有生氣。……就是嚇到了。"]
          ]]
        ],
        at: "我只是想看一眼。聽妳說沒事，我不信。"
      },
      p: {
        t: "今天不錄了",
        l: [
          ["系統", "門打開的時候，沈曜還在喘。黑色耳機掛在脖子上，線拖得長長的。"],
          ["{heroName}", "你的耳機線，後面還接著東西耶。"],
          ["系統", "沈曜回頭看了一眼。線的另一頭，連著一個小小的轉接頭。"],
          ["沈曜", "……拔太快了。", "shy"],
          ["{heroName}", "你用跑的來？"],
          ["沈曜", "電梯很慢。"],
          ["{heroName}", "我不是說不用開刀了嗎？"],
          ["沈曜", "看到訊息的時候，還沒看到那句。"],
          ["系統", "他把線捲好，放進口袋，拉開椅子坐到床邊。"],
          ["{heroName}", "那你的錄音怎麼辦？"],
          ["沈曜", "今天不錄了。"],
          ["{heroName}", "客人不會生氣嗎？"],
          ["沈曜", "說了。他叫我快點來。"],
          ["系統", "沈曜看著她，過了一會兒才開口。"],
          ["沈曜", "以後這種事，第一個打給我。"]
        ],
        p: [
          ["我怕你在忙嘛", [
            ["沈曜", "我在忙，也會接。"],
            ["{heroName}", "真的？錄音的時候也接？"],
            ["沈曜", "妳打，我就接。"],
            ["系統", "他伸出手，牽住她放在床邊的手，沒有看她。"],
            ["{heroName}", "耳朵紅了喔。"],
            ["沈曜", "……看妳的腳。", "shy"]
          ]],
          ["好，下次第一個打給你", [
            ["沈曜", "沒有下次。", "frown"],
            ["{heroName}", "啊，對，沒有下次。"],
            ["沈曜", "好事也可以打。"],
            ["{heroName}", "像是什麼？"],
            ["沈曜", "像是，妳今天沒摔倒。", "happy"],
            ["{heroName}", "那我每天都要打囉？"],
            ["沈曜", "嗯。可以。"]
          ]]
        ],
        at: "以後這種事，第一個打給我。"
      }
    },
    guTingYu: {
      g: {
        t: "繫錯的扣子",
        l: [
          ["系統", "門口傳來兩聲輕輕的敲門聲。"],
          ["顧廷宇", "方便進來嗎？"],
          ["{heroName}", "顧總！請進。"],
          ["顧廷宇", "醫生的說明，劇組轉告我了。不用開刀，這是最重要的。"],
          ["顧廷宇", "這一週的工作，我都往後延了。劇組那邊，會先拍其他人的部分。"],
          ["{heroName}", "全都安排好了？"],
          ["顧廷宇", "嗯。妳只需要休息。"],
          ["系統", "他說得很平靜，和平常開會的時候一樣。"],
          ["系統", "他拉開椅子，在床邊坐下。{heroName}忽然看著他的西裝。"],
          ["{heroName}", "顧總，你的扣子扣錯一格了。"],
          ["系統", "顧廷宇低頭看了一眼，安靜了兩秒。"],
          ["顧廷宇", "……出門的時候，沒有注意。"],
          ["{heroName}", "你也會沒注意？"],
          ["系統", "他沒有急著重新扣好，抬起頭看著她。"],
          ["顧廷宇", "接到電話的時候，我只聽到「受傷」兩個字。", "worry"]
        ],
        p: [
          ["所以，你是急著趕來的？", [
            ["顧廷宇", "是。"],
            ["{heroName}", "你剛剛看起來很冷靜耶。"],
            ["顧廷宇", "在電梯裡練習過了。"],
            ["{heroName}", "練習什麼？"],
            ["顧廷宇", "練習看起來很冷靜。"]
          ]],
          ["對不起，讓你擔心了", [
            ["顧廷宇", "不用道歉。妳沒有做錯什麼。"],
            ["{heroName}", "可是害你丟下工作跑過來。"],
            ["顧廷宇", "工作可以晚一點。"],
            ["系統", "他把扣子重新扣好，這次扣得很慢。"],
            ["顧廷宇", "這件事，我不想晚一點。"]
          ]]
        ],
        at: "接到電話的時候，我只聽到「受傷」兩個字。"
      },
      p: {
        t: "先不要當老闆",
        l: [
          ["系統", "顧廷宇走進病房，手裡拿著一本小小的記事本。"],
          ["顧廷宇", "醫生說，這一週腳都不能踩地。冰敷一天四次，睡覺時把腳墊高。"],
          ["{heroName}", "廷宇。"],
          ["顧廷宇", "病房換成單人的了。晚餐我請人送過來。"],
          ["{heroName}", "廷宇，你先坐下。"],
          ["顧廷宇", "還有兩件事。"],
          ["{heroName}", "你現在好像在開會。先不要當老闆，好不好？"],
          ["系統", "顧廷宇看著記事本，停了一下，慢慢把它闔上。"],
          ["顧廷宇", "……抱歉。我不把事情做完，就會一直想。"],
          ["{heroName}", "想什麼？"],
          ["系統", "他拉開椅子，在床邊坐下，看著她。"],
          ["顧廷宇", "想妳摔下來的時候，會不會很痛。", "worry"]
        ],
        p: [
          ["其實，有一點痛", [
            ["顧廷宇", "嗯。謝謝妳告訴我。"],
            ["{heroName}", "我剛剛跟大家都說沒事。"],
            ["顧廷宇", "跟我不用說沒事。"],
            ["系統", "他把手放在床邊，掌心朝上。她把自己的手放了上去。"],
            ["{heroName}", "……你的手比我還冰。"],
            ["顧廷宇", "現在好多了。"]
          ]],
          ["看到你，就沒那麼痛了", [
            ["顧廷宇", "這句話，醫生沒有寫在說明裡。"],
            ["{heroName}", "那你要不要記下來？"],
            ["系統", "顧廷宇真的打開記事本，寫了一行字。"],
            ["{heroName}", "你寫了什麼？"],
            ["顧廷宇", "每天見面一次。"],
            ["{heroName}", "這是冰敷的次數，還是見面的次數？"],
            ["顧廷宇", "見面不限次數。", "happy"]
          ]]
        ],
        at: "想妳摔下來的時候，會不會很痛。"
      }
    },
    luChengQian: {
      g: {
        t: "不太好笑的笑話",
        l: [
          ["系統", "門外有個影子站了很久，才輕輕敲門。"],
          ["{heroName}", "請進。……你在外面站多久了？"],
          ["韓瑞俊", "……一下子。"],
          ["系統", "韓瑞俊走進來，手裡拿著一本電影場刊，在床邊坐下。"],
          ["韓瑞俊", "腳還痛嗎？"],
          ["{heroName}", "還好。你怎麼帶了場刊？"],
          ["韓瑞俊", "怕沒有話講。"],
          ["{heroName}", "你準備得好認真！"],
          ["韓瑞俊", "還準備了一個笑話。"],
          ["{heroName}", "真的？我要聽！"],
          ["韓瑞俊", "……樓梯為什麼不開心？"],
          ["{heroName}", "為什麼？"],
          ["韓瑞俊", "因為，大家都踩著它往上走。"],
          ["系統", "病房裡安靜了三秒。"],
          ["{heroName}", "……這個笑話，好像有點悲傷耶。"],
          ["韓瑞俊", "嗯。在走廊練習的時候，也這麼覺得。", "shy"],
          ["系統", "他低頭翻了一頁場刊，又抬起頭看她。"],
          ["韓瑞俊", "我不太會安慰人。可是，我可以坐在這裡。"]
        ],
        p: [
          ["那你要坐多久？", [
            ["韓瑞俊", "妳覺得吵的話，我就走。"],
            ["{heroName}", "你又沒有講話，怎麼會吵？"],
            ["韓瑞俊", "那，可以坐很久。"],
            ["系統", "他把場刊翻回第一頁，拿到兩個人都看得到的地方。"],
            ["{heroName}", "這部我也喜歡！"],
            ["韓瑞俊", "嗯。我記得。", "happy"]
          ]],
          ["再講一次那個笑話", [
            ["韓瑞俊", "……妳不是說很悲傷？"],
            ["{heroName}", "可是你講的時候很好笑。"],
            ["韓瑞俊", "樓梯為什麼不開心。"],
            ["{heroName}", "因為我少踩了一階！"],
            ["系統", "韓瑞俊愣了一下，低下頭，肩膀輕輕抖著。"],
            ["韓瑞俊", "……妳的比較好。", "laugh"]
          ]]
        ],
        at: "我不太會安慰人。可是，我可以坐在這裡。"
      },
      p: {
        t: "還沒演完的平靜",
        l: [
          ["系統", "韓瑞俊走進病房，手裡拿著一本電影場刊。"],
          ["{heroName}", "你來了！"],
          ["韓瑞俊", "嗯。"],
          ["系統", "他在床邊坐下，翻開場刊，看得很專心。"],
          ["{heroName}", "你是來看我，還是來看書的？"],
          ["韓瑞俊", "……看妳。"],
          ["{heroName}", "可是你都沒有看我耶。"],
          ["韓瑞俊", "等一下。我需要一點時間。"],
          ["{heroName}", "為什麼？"],
          ["韓瑞俊", "一路上，都在想妳會是什麼樣子。"],
          ["系統", "他的手指壓著書頁，同一頁，一直沒有翻過去。"],
          ["{heroName}", "你明明看起來很平靜啊。"],
          ["韓瑞俊", "演的。"],
          ["{heroName}", "現在呢？"],
          ["系統", "韓瑞俊終於抬起頭，認真地看著她。"],
          ["韓瑞俊", "現在看到妳了。不用演了。"]
        ],
        p: [
          ["你可以再看久一點", [
            ["韓瑞俊", "……可以嗎？"],
            ["{heroName}", "男朋友看女朋友，不用問啦。"],
            ["系統", "他真的看了很久。久到換她先轉開臉。"],
            ["{heroName}", "好了好了，可以了！"],
            ["韓瑞俊", "還沒。妳說久一點。", "happy"]
          ]],
          ["讓你擔心了", [
            ["韓瑞俊", "嗯。很擔心。"],
            ["{heroName}", "你好誠實喔。"],
            ["韓瑞俊", "跟妳，不用背台詞。"],
            ["系統", "他闔上場刊，輕輕握住她的手。"],
            ["韓瑞俊", "下次有樓梯，跟我說。"],
            ["{heroName}", "你要幫我走嗎？"],
            ["韓瑞俊", "我在下面等。"]
          ]]
        ],
        at: "現在看到妳了。不用演了。"
      }
    },
    jiangYiChen: {
      g: {
        t: "看護考試",
        l: [
          ["系統", "門被推開一條縫，一顆金色的頭先探了進來。"],
          ["亞特", "打擾了……我有很安靜喔！"],
          ["{heroName}", "進來吧。你手上那是什麼？"],
          ["系統", "亞特抱著一個大抱枕，手上還掛著三個袋子。"],
          ["亞特", "我查了照顧受傷的人要準備什麼！抱枕、毛毯，還有暖暖包！"],
          ["{heroName}", "腳還腫著，要冰敷耶。"],
          ["亞特", "……咦？"],
          ["{heroName}", "暖暖包是反過來的。"],
          ["亞特", "我看影片看到一半，就先出門了……"],
          ["{heroName}", "看護考試，不及格。"],
          ["亞特", "可以補考嗎？"],
          ["系統", "他拉開椅子坐到床邊，把大抱枕抱在懷裡，下巴靠在上面。"],
          ["{heroName}", "怎麼突然不說話了？"],
          ["亞特", "……妳的腳，真的會好，對不對？"],
          ["{heroName}", "真的。醫生說會好，只是要慢慢來。"],
          ["系統", "亞特看著她，笑容慢慢收了起來。"],
          ["亞特", "那就好。我剛剛一路上，都在想最壞的事。", "sad"]
        ],
        p: [
          ["來，給你補考", [
            ["亞特", "好！我準備好了！"],
            ["{heroName}", "第一題，受傷的人現在最需要什麼？"],
            ["亞特", "冰敷！"],
            ["{heroName}", "答錯。是有人陪她聊天。"],
            ["系統", "亞特愣了一下，把臉藏到抱枕後面。"],
            ["亞特", "……那這題，我本來就會。", "shy"]
          ]],
          ["抱枕不是要給我的嗎？", [
            ["亞特", "啊！對！給妳！"],
            ["系統", "他急忙把抱枕遞過來，才發現自己剛剛抱得好緊，都壓扁了。"],
            ["{heroName}", "扁掉了耶。"],
            ["亞特", "因為我……有一點緊張。", "shy"],
            ["{heroName}", "受傷的人是我喔。"],
            ["亞特", "我知道！可是我比較膽小！"]
          ]]
        ],
        at: "那就好。我剛剛一路上，都在想最壞的事。"
      },
      p: {
        t: "今天換妳安慰我",
        l: [
          ["系統", "亞特衝進病房，手上抱著一個大抱枕。"],
          ["亞特", "妳的專屬看護來了！請躺好！"],
          ["{heroName}", "我坐著就可以了。"],
          ["亞特", "那請坐好！要喝水嗎？會冷嗎？要不要開窗？"],
          ["{heroName}", "你先坐下。"],
          ["亞特", "看護不可以坐下！"],
          ["{heroName}", "那換成男朋友，可以坐嗎？"],
          ["系統", "亞特停住了，乖乖拉開椅子，抱著抱枕坐到床邊。"],
          ["亞特", "……男朋友可以。"],
          ["{heroName}", "你是不是嚇到了？"],
          ["亞特", "沒有！我膽子很大！"],
          ["{heroName}", "那你為什麼抱抱枕抱這麼緊？"],
          ["系統", "亞特低頭看了看抱枕，聲音變得很小。"],
          ["亞特", "因為看到妳的名字和「醫院」放在一起，我不喜歡。", "sad"]
        ],
        p: [
          ["牽他的手：我在這裡啊", [
            ["亞特", "嗯。"],
            ["系統", "他低頭看著兩個人的手，過了一會兒，才握緊。"],
            ["{heroName}", "好一點了嗎？"],
            ["亞特", "好一點了。……可是，先不要放開。", "shy"],
            ["{heroName}", "到底誰才是病人呀？"],
            ["亞特", "我是陪病的病人！"]
          ]],
          ["那幫我把名字改掉", [
            ["亞特", "改成什麼？"],
            ["{heroName}", "改成「{heroName}和布丁」。"],
            ["亞特", "這個好！妳要吃布丁嗎？我現在去買！", "happy"],
            ["{heroName}", "不用現在啦！你坐好！"],
            ["系統", "亞特已經站起來一半，又坐了回去。"],
            ["亞特", "……那下次。下次我帶兩個來，一人一個。"]
          ]]
        ],
        at: "因為看到妳的名字和「醫院」放在一起，我不喜歡。"
      }
    }
  },
  A: {
    t: "最後一階",
    l: [
      ["系統", "攝影棚裡，搭了一座老房子的樓梯。這場戲，要從上面快步走下來。"],
      ["導演", "好，第三次。預備，開始！"],
      ["系統", "{heroName}提起裙襬往下走，台詞一句都沒有漏。"],
      ["系統", "走到最後一階，腳下忽然踩空，右腳扭了一下，她整個人跌坐到地板上。"],
      ["{heroName}", "……我沒事！"],
      ["導演", "卡！先別動！"],
      ["{heroName}", "真的沒事，我只是少算了一階。"],
      ["系統", "她撐著扶手想站起來，右腳一碰到地，痛得又坐了回去。"],
      ["{heroName}", "……好像，有一點事。"],
      ["導演", "去醫院檢查。戲不會跑掉，妳先顧好腳。"]
    ],
    p: [
      ["剛剛那一段，可以用嗎？", [
        ["{heroName}", "前面我演得很好耶。"],
        ["導演", "到倒數第二階為止，都可以用。"],
        ["{heroName}", "那最後一階呢？"],
        ["導演", "等妳好了，再來跟它算帳。"]
      ]],
      ["我是不是該跟最後一階道歉？", [
        ["{heroName}", "我把它當成不存在了。"],
        ["導演", "它今天也嚇到了。"],
        ["系統", "旁邊的工作人員都笑了，她也跟著笑，只是笑到一半，皺了一下眉。"]
      ]]
    ],
    at: "……好像，有一點事。",
    end: [
      ["系統", "她還是站不起來。導演請人推來輪椅，一路陪她到醫院。檢查結果出來，右腳踝的骨頭裂了一條縫，韌帶也拉傷了。"],
      ["醫生", "不用開刀，不過這隻腳先不能踩地。要住院一週，等消腫了，再練習用拐杖。"],
      ["{heroName}", "一週？！那我的戲怎麼辦？"],
      ["導演", "先拍別人的部分。那座樓梯我幫妳留著，誰都不准拆。"],
      ["系統", "公司也傳了訊息來：這一週的工作全部延後。出院以後，先從坐著就能做的開始。"],
      ["系統", "{heroName}換上自己的針織外套，坐在病床上，右腳固定得牢牢的。手機亮了起來。"]
    ]
  },
  D: {
    t: "探病小組",
    l: [
      ["系統", "病房的門一開，三個人一起擠了進來。"],
      ["林茉莉", "{heroName}！妳的腳還在嗎！", "worry"],
      ["{heroName}", "還在啦！骨頭裂了一點，住院一週就好！"],
      ["林茉莉", "嗚，嚇死我了……阿寶說妳從樓上摔下來！"],
      ["阿寶", "我說的是「樓梯」！是妳自己聽成樓上！"],
      ["葉知夏", "小聲一點，這裡是醫院。"],
      ["系統", "葉知夏把花放到桌上，看了看{heroName}的臉。"],
      ["葉知夏", "臉色還可以。有沒有吃東西？"],
      ["{heroName}", "還沒。"],
      ["葉知夏", "阿寶，樓下有賣三明治。"],
      ["阿寶", "收到！本記者立刻前往現場！"],
      ["{heroName}", "等一下，這個不會上新聞吧？"],
      ["阿寶", "不會。今天沒有記者，只有朋友。", "serious"],
      ["系統", "他說完就跑出去了。林茉莉坐到床邊，拿出一張畫滿草莓的卡片。"],
      ["林茉莉", "我在車上畫的！車子一直晃，草莓都歪歪的。"],
      ["{heroName}", "好可愛！這一顆怎麼有耳朵？"],
      ["葉知夏", "……那是兔子。我畫的。"],
      ["系統", "三個人看著那隻兔子，同時笑了出來。"],
      ["{heroName}", "謝謝你們。其實我，一直有一點想哭。"],
      ["葉知夏", "那就哭一下。我們又不趕時間。"]
    ],
    p: [
      ["現在比較想笑了", [
        ["林茉莉", "那就笑！我講今天練舞的事給妳聽！"],
        ["林茉莉", "我轉圈的時候，把老師的帽子打飛了！"],
        ["葉知夏", "打到誰？"],
        ["林茉莉", "打到另外一個老師！"],
        ["系統", "阿寶提著三明治回來的時候，三個人正笑成一團。"],
        ["阿寶", "我才離開五分鐘！我錯過了什麼頭條？"]
      ]],
      ["妳們可以多待一下嗎？", [
        ["林茉莉", "當然可以！我們打勾勾！"],
        ["葉知夏", "我推掉了晚上的飯局。"],
        ["{heroName}", "真的可以嗎？"],
        ["葉知夏", "那頓飯，本來就很無聊。", "happy"],
        ["系統", "阿寶提著一大袋三明治回來了，每一種口味都有。"],
        ["阿寶", "不知道妳要哪一種，我就全買了！記得還我奶茶！"]
      ]]
    ],
    at: "那就哭一下。我們又不趕時間。"
  },
  E: {
    t: "再走一次",
    l: [
      ["系統", "六週後，{heroName}又穿上那件淡黃色的洋裝，回到攝影棚。那座樓梯，還在同一個地方。"],
      ["導演", "腳怎麼樣？"],
      ["{heroName}", "全好了！拐杖也還給醫院了。醫生說可以拍了。"],
      ["導演", "要不要改成站著講？不走樓梯也可以。"],
      ["系統", "她看著樓梯，想了一下。"],
      ["{heroName}", "不用。我想把它走完。"],
      ["系統", "她走到最上面，扶著扶手往下看。明明是一樣的樓梯，卻好像比那天高。"],
      ["{heroName}", "……一、二、三、四、五、六、七。"],
      ["導演", "在算什麼？"],
      ["{heroName}", "算有幾階。上次就是少算了一階。"],
      ["導演", "好。預備，開始！"],
      ["系統", "她提起裙襬往下走，台詞一句一句地說，腳步沒有停。"],
      ["系統", "最後一階，她踩得很穩。"],
      ["導演", "……卡。這次，每一階都可以用。"]
    ],
    p: [
      ["跟最後一階打招呼", [
        ["系統", "她回頭看著那一階，小聲地說了一句話。"],
        ["{heroName}", "這次有看到你喔。"],
        ["導演", "它說什麼？"],
        ["{heroName}", "它說，合作愉快！"],
        ["系統", "攝影棚裡的人都笑了。燈光還沒有關，她又站回樓梯上，拍了一張照片。"]
      ]],
      ["我可以再走一次嗎？", [
        ["導演", "已經過了。還要再走？"],
        ["{heroName}", "剛剛有點緊張，這次想好好走。"],
        ["系統", "導演看了看時間，把手舉了起來。"],
        ["導演", "好。最後一次，為妳自己走。"],
        ["系統", "她走上樓梯，這一次，沒有再低頭數。"]
      ]]
    ],
    at: "……卡。這次，每一階都可以用。"
  }
};
// 沒有被選到的人：收到平安的回覆後說的話
const PASS_ME = "腳踝骨裂，要住院一週，不用開刀！今天先休息，改天再來看我。";
const PASS = { shenYao: "……好。那我過兩天去。", guTingYu: "好。我人在外地，一回來就過去看妳。工作的事不用擔心。", luChengQian: "嗯。等妳精神好一點，我再去。", jiangYiChen: "好！那妳今天要乖乖睡覺！我過兩天去！" };
const PAL_ASK = ["林茉莉", "聽說妳受傷了？！我和阿寶現在就想衝過去！"], PAL_YES = [["{heroName}", "骨頭裂了一點，要住院一週。我在三樓的病房。"], ["阿寶", "收到！我們馬上到！"]], PAL_PASS = [["{heroName}", "骨頭裂了一點，要住院一週。今天先休息！"], ["林茉莉", "一週？！好，那我們過兩天去看妳！"]];
// 還不認識葉知夏：只有林茉莉和阿寶來（沒有三個人的圖）
const PALS_TWO = { t: "探病小組", l: [
  ["系統", "病房的門一開，林茉莉和阿寶一起擠了進來。"], ["林茉莉", "{heroName}！妳的腳還在嗎！", "worry"], ["{heroName}", "還在啦！骨頭裂了一點，住院一週就好！"], ["林茉莉", "嗚，嚇死我了……阿寶說妳從樓上摔下來！"], ["阿寶", "我說的是「樓梯」！是妳自己聽成樓上！"],
  ["系統", "林茉莉坐到床邊，拿出一張畫滿草莓的卡片。"], ["林茉莉", "我在車上畫的！車子一直晃，草莓都歪歪的。"], ["{heroName}", "好可愛！這一顆怎麼有耳朵？"], ["阿寶", "……那是兔子。我畫的。"], ["{heroName}", "謝謝你們。其實我，一直有一點想哭。"], ["林茉莉", "那就哭一下！我也可以陪妳一起哭！"]],
  p: [["現在比較想笑了", [["林茉莉", "那我講今天練舞的事給妳聽！我轉圈的時候，把老師的帽子打飛了！", "happy"], ["阿寶", "打到誰？"], ["林茉莉", "打到另外一個老師！"], ["系統", "三個人笑成一團，連腳都好像沒那麼痛了。"]]],
    ["你們可以多待一下嗎？", [["林茉莉", "當然可以！我們打勾勾！", "happy"], ["阿寶", "本記者今天請假！專心當朋友！"], ["系統", "阿寶跑下樓，提了一大袋三明治回來，每一種口味都有。"]]]] };
const NAME = { shenYao: "沈曜", guTingYu: "顧廷宇", luChengQian: "韓瑞俊", jiangYiChen: "亞特" }, MEN = Object.keys(NAME), CELEB = ["luChengQian", "jiangYiChen", "yeZhiXia"];
const CG = { A: "cg_hurt_step", D: "cg_hurt_friends", E: "cg_hurt_again", shenYao: "cg_hurt_sy", guTingYu: "cg_hurt_gt", luChengQian: "cg_hurt_lu", jiangYiChen: "cg_hurt_yt" }, src = (k) => `assets/${CG[k]}.jpg`;
const WEEK = 91, LATE = 94, BACK = 6, SET = "x_set_stairs", CLINIC = "x_clinic";
ASSETS.backgrounds[SET] = { label: "攝影棚・樓梯布景", src: "assets/scene_set_stairs.jpg" };
ASSETS.backgrounds[CLINIC] = { label: "醫院・病房", src: "assets/scene_clinic.jpg" };

const line = ([speaker, t, face]) => ({ speaker, text: SY_DEBUG.heroText(t), ...(face ? { face } : {}) }), lines = (l) => l.map(line);
const body = (e, k, bg) => SY_DEBUG.cgFrom(e.at && CG[k] ? { src: src(k), from: SY_DEBUG.heroText(e.at) } : null, lines(e.l), bg);
const stop = () => { if (window.ReadSkip) ReadSkip.stop(); };
// 典禮（入圍）、生日、節日之約的那一週不住院，順延一週；最晚第 94 週
const busy = (w) => Birthdays.heroDay(w) >= 0 || Birthdays.ofWeek(w).length > 0 || (state.festPlans || []).some((p) => Math.floor(p.a / 7) + 1 === w)
  || StarNews.ceremonyInstances().some((c) => c.week === w && ((state.awardsV2 || {}).announced || {})[c.instanceId]?.nominated && !((state.awardsV2 || {}).resolved || {})[c.instanceId]);
// 舊版（當天就回家）的紀錄：還在這幾週內就換成住院版重新演一次
const need = () => { const j = state.injury; return j && (j.h || j.e || state.week > LATE) ? !j.e && state.week >= j.w + BACK : state.week >= WEEK && state.week <= LATE && (state.week === LATE || !busy(state.week)); };
const mine = () => !state.ended && state.week <= state.maxWeeks && (need() || !!careDue());
window.hurtDue = mine;   // 其他故事看這個訊號讓位；之後的檔案可以再加條件

function scene(bg, npc, title, L, picks, done) {
  stop(); enterScene(bg, npc, "scene", null); locState.title = title; locRender();
  showDialogue(L, picks, () => { if (locState.open) locLeave(); done(); }, { npc, hideFx: true });
}
const picks = (e, fx) => e.p.map(([text, r]) => ({ text, effects: {}, affection: {}, after: lines(r), onPick: () => { if (fx) fx(); return ""; } }));
const like = (k, n) => { if (CELEB.includes(k)) { const a = Celebs.C().aff; a[k] = Math.min(100, (a[k] || 0) + n); } else applyEffects({}, { [k]: n }); };

function playHurt(done) {
  const partner = MEN.find((k) => Birthdays.dating(k)), flirts = partner ? [] : MEN.filter((k) => Festivals.flirting(k)), A = HURT.A;
  const finish = (who, v) => { admit(who, v, partner, flirts); renderTopBar(); saveGame(false); done(); };
  const visit = (k, v) => scene(CLINIC, k, `💗 ${HURT.visit[k][v].t}`, body(HURT.visit[k][v], k, CLINIC), picks(HURT.visit[k][v], () => { applyEffects({ stress: -8 }, {}); like(k, 5); }), () => finish(k, v));
  const pals = () => { const three = Celebs.met("yeZhiXia"), e = three ? HURT.D : PALS_TWO; scene(CLINIC, "linMoLi", `🤝 ${e.t}`, body(e, "D", CLINIC), picks(e, () => { applyEffects({ stress: -8 }, {}); ["linMoLi", "aBao", ...(three ? ["yeZhiXia"] : [])].forEach((k) => like(k, 3)); }), () => finish("pals", three ? 3 : 2)); };
  const rec = (k, me, text) => { if (Celebs.hasContact(k)) Celebs.pushMsg(k, me ? "me" : "them", text, { unread: false }); };
  const chat = (k, L) => L.map(([s, t]) => { rec(k, s === "{heroName}", t); return { speaker: s === "{heroName}" ? s : `💬 ${s}`, text: t }; });
  const group = (L) => L.map(([s, t]) => ({ speaker: s === "{heroName}" ? s : `💬 ${s}（朋友群組）`, text: t }));
  const split = (k) => { const L = HURT.msg[k].g, i = L.findIndex((x) => x[0] === "{heroName}"); return [L.slice(0, i), L.slice(i)]; };
  const phone = () => {   // 訊息：交往中只有男朋友；曖昧中的人都會傳，先回誰，誰就來
    if (window.playSfx) window.playSfx("msg"); const T = "📱 手機亮個不停";
    if (partner) { scene(CLINIC, null, T, chat(partner, HURT.msg[partner].p), null, () => visit(partner, "p")); return; }
    if (!flirts.length) { scene(CLINIC, null, T, group([PAL_ASK, ...PAL_YES]), null, pals); return; }
    let go = null; const open = [...flirts.flatMap((k) => chat(k, split(k)[0])), ...group([PAL_ASK])];
    const opt = (k) => { const c = { text: k ? `先回${NAME[k]}` : "先回朋友群組", effects: {}, affection: {}, after: [] };
      c.onPick = () => { go = k ? () => visit(k, "g") : pals; const rest = flirts.filter((x) => x !== k);
        c.after = [...(k ? chat(k, split(k)[1]) : group(PAL_YES)), ...(rest.length || k ? [{ speaker: "系統", text: "接著，{heroName}也一一回了其他人的訊息。" }] : []), ...rest.flatMap((x) => { rec(x, true, PASS_ME); return chat(x, [[NAME[x], PASS[x]]]); }), ...(k ? group(PAL_PASS.slice(1)) : [])]; return ""; }; return c; };
    scene(CLINIC, null, T, open, [...flirts.map(opt), opt(null)], () => go());
  };
  scene(SET, null, `🎬 ${A.t}`, body(A, "A", SET), picks(A), () => scene(CLINIC, null, "🏥 住院一週", lines(A.end), null, phone));
}
function playAgain(done) {
  scene(SET, null, `🎬 ${HURT.E.t}`, body(HURT.E, "E", SET), picks(HURT.E, () => applyEffects({ stress: -5, acting: 5 }, {})), () => { state.injury.e = state.week; renderTopBar(); saveGame(false); done(); });
}
/* ---------- 住院一週：行程鎖定，每天一段。news 新聞和留言、pals 朋友、man 曖昧中的人（圖和台詞同 visit.g）、love 男朋友再來一次、mini 其他認識的人、fans 粉絲的卡片、out 出院 ---------- */
const NEWS = { t: "手機一直震", l: [
    ["系統", "住院第二天早上，{heroName}是被手機震醒的。"],
    ["{heroName}", "……咦？怎麼有三百多則通知？"],
    ["📰 星週刊", "【快訊】{heroName}拍戲受傷，右腳踝骨裂！經紀公司證實：住院一週，新戲進度往後調整。"],
    ["{heroName}", "上新聞了……大家會不會很擔心？"],
    ["系統", "她往下滑，留言一則一則跳出來。"]],
  p: [["自己發文報平安", [["{heroName}", "「我沒事！腳在放假，我陪它一起放。謝謝大家，我會好好吃飯！」"], ["系統", "發出去不到一分鐘，留言又開始往上跳。"], ["粉絲留言", "本人！是本人！有在吃飯就好！！"], ["粉絲留言", "腳放假可以，妳不可以偷偷背台詞喔！"], ["{heroName}", "（……她默默把劇本塞到枕頭底下。）"]]],
    ["請公司幫忙說明", [["顧廷宇", "聲明已經發出去了。「復原情況穩定，請大家放心，也請不要到醫院打擾。」", "phone"], ["{heroName}", "謝謝你。……大家都好溫柔喔，我看到眼睛有點酸。"], ["粉絲留言", "收到公司說明！我們會乖乖在家等她！"], ["粉絲留言", "不去醫院，不打擾，一起集氣就好！"], ["系統", "她把手機放在枕頭邊，螢幕還在一閃一閃地亮。"]]]] };
const NEWS_CM = [
  "看到標題心臟停了一秒，還好不用開刀……", "拜託慢慢好，戲可以等，妳只有一個！", "骨裂很痛耶，她居然還跟劇組說沒事，哭了。", "我去年也骨裂過！前三天最痛，後面就會好很多，加油！",
  "全體粉絲聽令：一起喝牛奶，補她的份！", "那座樓梯出來面對！", "樓梯：我不是故意的，我也很難過。", "她上次說會好好照顧自己，這次換我們提醒她！",
  "剛考完試就看到這個，決定把好運分妳一半。", "住院餐好吃嗎？我比較關心這個。", "希望大家不要跑去醫院，讓她好好睡覺。", "劇組有馬上送醫、進度也延後了，給劇組一個讚。",
  "我媽說骨頭湯要煮四個小時，她現在已經在煮了，不知道要寄去哪裡。", "平常都是她陪我度過難過的日子，這週換我陪她。", "等妳穿著漂亮的鞋子再走一次！不急！", "已經把今天的星星都許給妳的右腳了。"];
const POST_CM = ["右腳放假核准！請假單我簽了！", "看到妳還會開玩笑，我就放心了。", "有好好吃飯，給妳一百分！", "不要急著回來，我們哪裡都不會去！", "左腳也辛苦了，請幫我跟它說一聲。", "截圖存起來了，今天的精神糧食。", "拜託睡飽一點，新聞我們會看，妳不用看。", "妳的平安，是今天最好看的一篇。"];
const OUT_CM = ["出院了！！全宇宙放煙火！", "拐杖也太幸運了，可以天天陪妳。", "慢慢走，不趕時間，我們走在妳旁邊。", "一週好長，終於等到這篇！", "恭喜右腳正式回家！", "接下來也要乖乖回診喔，我們會盯著妳！", "我媽的骨頭湯終於可以關火了。", "看到妳笑，今天上班都不累了。"];
// 認識的藝人和朋友：只留言在女主自己的貼文（safe 報平安、out 出院），[留言, "女主回覆|對方再回", …]；新聞底下只有粉絲和路人
const FRIEND_POST = {
  safe: {
    linMoLi: ["我每天都要去煩妳！煩到妳的骨頭趕快長好！", "那妳要帶草莓來喔！|帶！帶一整盒！我只在路上吃三顆！", "醫院要小聲一點啦！|我會用氣音煩妳！"],
    aBao: ["報平安的照片呢？沒有照片，我不相信！", "我現在頭髮很亂，不給拍！|好啦，等妳出院，我幫妳拍最好看的！", "你先傳貓的照片來換！|成交！我有兩百張！"],
    guTingYu: ["工作都安排好了。請安心休息。", "真的什麼都不用做嗎？|有一項。準時吃飯。", "那便當可以報公司帳嗎？|可以。甜點也可以。"],
    shenYao: ["……好好睡。", "你也要早點睡！|改完這一段就睡。", "現在才下午耶。|下午也可以睡。"],
    luChengQian: ["慢慢來。大家都在等妳，不是在催妳。", "這句話好溫柔，我要抄下來。|不用抄。需要的時候，我再說一次。", "可是我好想回去拍戲。|我懂。所以更要慢慢來。"],
    jiangYiChen: ["右腳加油！左腳也加油！{me}最加油！", "左腳說它很累！|左腳辛苦了！回去放三天假！", "你的加油好大聲！|因為我在練舞室喊的！全部的人都轉過來看我！"],
    yeZhiXia: ["好好休息。舞台不會跑，花我先幫妳留著。", "是什麼花？|白色的洋桔梗。很耐放，像妳一樣。", "謝謝前輩！|叫我知夏就好。病人不用這麼客氣。"] },
  out: {
    linMoLi: ["歡迎回來！！今天的宵夜我請！這次是真的！", "妳上次也說是真的！|上次是真的忘記帶錢包！", "我要喝熱的！|好！熱湯、熱茶、熱巧克力，全部都點！"],
    aBao: ["出院照拍得不錯嘛！拐杖和影子，很有構圖！", "跟你學的！|聽到了嗎大家！她說跟我學的！", "可以刊在你們雜誌上嗎？|這張不行，這張是朋友的，不是新聞的。"],
    guTingYu: ["歡迎回來。下週開始，慢慢來就好。", "我可以馬上開工！|坐著的工作可以。站著的，再等等。", "公司有想我嗎？|會議室安靜了很多。……大家都不太習慣。"],
    shenYao: ["……走慢一點。", "我現在走得比你寫歌還慢！|我寫歌不慢。……好，有一點。", "知道了，沈老師。|嗯。樓梯先不要走。"],
    luChengQian: ["太好了。……沒有別的，就是太好了。", "三個字也很夠了！|嗯。剩下的，見面再說。", "你是不是想了很久才留言？|……看得出來？"],
    jiangYiChen: ["出院快樂！！我剛剛在保母車上歡呼，司機大哥也一起歡呼了！", "幫我跟司機大哥說謝謝！|說了！他說妳要多喝牛奶！", "你會吵到路上的人啦！|窗戶有關！……關一半！"],
    yeZhiXia: ["歡迎回來。晚一點會有花送到妳家，記得開門。", "我撐著拐杖，會開得很慢喔！|沒關係，我請他等妳。花也不急。", "妳怎麼對我這麼好！|因為妳值得。還有，那間花店今天打折。"] } };
for (const P of Object.values(FRIEND_POST)) for (const [c, ...o] of Object.values(P)) SO_WRAP[c] = o;
const FANS = { t: "一整箱的卡片", l: [
    ["系統", "公司送來一個大箱子，裡面全部是粉絲寫的卡片。{heroName}坐在床上，一張一張拆開來看。"],
    ["粉絲的卡片", "「妳第一次站上舞台的時候，我剛轉學，一個朋友都沒有。後來因為聊妳的歌，我交到了最好的朋友。換我們陪妳了。」"],
    ["粉絲的卡片", "「我是護理師。偷偷告訴妳，乖乖聽話的病人，真的會好得比較快。」"],
    ["粉絲的卡片", "「我今年七歲。我也跌倒過。我媽媽說，貼一張貼紙就不痛了。我把最喜歡的恐龍給妳。」"],
    ["系統", "信封裡掉出一張小小的綠色恐龍貼紙。"],
    ["{heroName}", "……怎麼辦，這張我捨不得貼。"]],
  p: [["把貼紙貼在護具上", [["系統", "她把恐龍貼在護具最前面，彎下腰，對著牠小聲說話。"], ["{heroName}", "拜託你了，要幫我看好這隻腳喔。"], ["護理師", "哇，今天多了一個值班的。"], ["{heroName}", "牠很盡責！從剛剛到現在，一步都沒有離開！"]]],
    ["寫一張回信", [["系統", "她跟護理師借了一枝筆，寫了很久。"], ["{heroName}", "「恐龍收到了，真的比較不痛了！等我好了，我們一起跑步。」"], ["護理師", "寫得這麼認真，手會不會痠？"], ["{heroName}", "會！可是這種痠，很開心。"]]]] };
const MINI = {
  shenYao: { t: "順便送來的", l: [["系統", "沈曜站在病房門口，手裡拿著一副耳機。"], ["沈曜", "路過。"], ["{heroName}", "醫院在錄音室的反方向耶。"], ["沈曜", "……路，繞了一點。"], ["系統", "他把耳機放到桌上，旁邊還有一張寫好的歌單。"], ["沈曜", "病房吵。戴著睡。"], ["{heroName}", "謝謝！這裡面有你的歌嗎？"], ["沈曜", "最後一首。通常，聽到那裡已經睡著了。"]] },
  guTingYu: { t: "空白的行程表", l: [["系統", "顧廷宇帶著一束花，還有一個公司的資料夾走進來。"], ["顧廷宇", "這是妳這一週的行程表。"], ["{heroName}", "住院還有行程？！"], ["系統", "她緊張地翻開來。從星期一到星期日，全部都是空白的。"], ["顧廷宇", "只有一項工作，寫在背面。"], ["{heroName}", "……「把自己照顧好」。"], ["顧廷宇", "這項不能延期。麻煩妳了。", "happy"]] },
  luChengQian: { t: "很好睡的書", l: [["系統", "韓瑞俊敲了敲門，手裡拿著一本很厚的書。"], ["韓瑞俊", "隔壁棚今天收得早。……這本借妳。"], ["{heroName}", "好厚！好看嗎？"], ["韓瑞俊", "很好睡。"], ["{heroName}", "這是稱讚嗎？"], ["韓瑞俊", "嗯。我看過三次，都停在第一章。"], ["系統", "那天晚上，{heroName}翻到第七頁，就睡著了。"]] },
  jiangYiChen: { t: "護具加油團", l: [["系統", "病房的門一開，亞特舉著一大疊貼紙走進來。"], ["亞特", "探病時間到！我是右腳加油團的團長！"], ["{heroName}", "團員有幾個人？"], ["亞特", "目前一個！就是我！"], ["系統", "他蹲在床邊，很小心地在護具上貼了一顆歪歪的星星。"], ["亞特", "好了！裂開的地方，也要有人替它加油嘛！", "happy"], ["{heroName}", "那我可以當團員嗎？"], ["亞特", "妳是右腳的家屬！免費入團！"]] },
  director: { t: "樓梯的一小塊", l: [["系統", "導演來了，手裡拿著一個用報紙包起來的東西。"], ["導演", "打開看看。"], ["系統", "報紙裡是一小塊木頭，上面寫滿了名字。"], ["{heroName}", "這個是……你們把樓梯拆了？！"], ["導演", "是做樓梯剩下的木頭。大家都簽了，連便當店的老闆也簽了。"], ["{heroName}", "……我會快點好起來的！"], ["導演", "不用快。要好。"]] } };
const STAY = {
  shenYao: { t: "三樓的晚安", l: [["系統", "晚上，沈曜又來了。他把帶來的筆電放在膝蓋上，坐在床邊改歌。"], ["{heroName}", "你可以回錄音室做啊，這裡不方便吧？"], ["沈曜", "這裡比較好。"], ["{heroName}", "哪裡好？"], ["沈曜", "妳在這裡。"], ["系統", "他說完，把一邊的耳機分給她，臉一直對著螢幕。", ""], ["沈曜", "……新寫的。只有妳聽過。", "shy"], ["{heroName}", "歌名叫什麼？"], ["沈曜", "三樓。"]] },
  guTingYu: { t: "陪病時間", l: [["系統", "晚上八點，顧廷宇提著保溫瓶走進病房，領帶已經拿下來了。"], ["{heroName}", "會議開完了？"], ["顧廷宇", "開完了。現在開始，是我的時間。"], ["系統", "他打開保溫瓶，倒出一碗熱湯，自己先看了很久。"], ["{heroName}", "這是你煮的？"], ["顧廷宇", "第三鍋。前兩鍋，不能算是湯。", "shy"], ["{heroName}", "……很好喝！真的！"], ["顧廷宇", "那我明天再煮。今天可以多坐一下嗎？", "happy"]] },
  luChengQian: { t: "下戲以後", l: [["系統", "很晚了，韓瑞俊輕輕推開門。{heroName}還醒著。"], ["韓瑞俊", "……還沒睡？"], ["{heroName}", "睡不著。你呢？今天拍到這麼晚？"], ["韓瑞俊", "嗯。本來只想在門口看一下。"], ["系統", "他拉開椅子，在床邊坐下，把手放在她的手旁邊。"], ["韓瑞俊", "妳睡。我等妳睡著再走。"], ["{heroName}", "那我要慢一點睡著。"], ["韓瑞俊", "……好。慢一點。", "happy"]] },
  jiangYiChen: { t: "兩個布丁", l: [["系統", "亞特提著一個小袋子，用腳尖走進病房。"], ["亞特", "噓！護理師姐姐說，我今天可以待到八點！"], ["{heroName}", "你上次太大聲，被唸了對不對？"], ["亞特", "……只有一點點大聲！"], ["系統", "他從袋子裡拿出兩個布丁，把比較大的那個推給她。"], ["亞特", "我今天練了一首很小聲的歌，只能在病房唱的那種。", "serious"], ["系統", "他真的唱得很小聲，小聲到她要靠近一點，才聽得見。"], ["亞特", "……妳靠這麼近，我會忘詞啦。", "shy"]] } };
const OUT_T = "出院這一天", OUT = {
  shenYao: [["沈曜", "東西都收好了。"], ["{heroName}", "你什麼時候來的？我的充電線呢？"], ["沈曜", "左邊口袋。髮圈在右邊。"], ["系統", "她撐著拐杖慢慢往前走。沈曜走在旁邊，跟她一樣慢。"], ["沈曜", "……不急。這條路，我想走久一點。"]],
  guTingYu: [["顧廷宇", "手續辦好了。車在門口。"], ["{heroName}", "我可以自己走！我練了三天的拐杖！"], ["顧廷宇", "我知道。所以我只走在旁邊。"], ["系統", "他真的沒有伸手去扶，只是每走一步，都看一眼她的腳。"], ["顧廷宇", "走得很好。歡迎回來。", "happy"]],
  luChengQian: [["韓瑞俊", "……早。"], ["{heroName}", "你今天不是有戲嗎？"], ["韓瑞俊", "下午的。早上，想陪妳走這一段。"], ["系統", "走廊很長，拐杖一下一下地敲著地板。韓瑞俊把腳步放得很慢。"], ["韓瑞俊", "累了就說。我們可以停下來看窗戶。"]],
  jiangYiChen: [["亞特", "恭喜出院！右腳加油團，全員到齊！"], ["{heroName}", "全員就只有你一個人啊。"], ["亞特", "今天有兩個！拐杖也算！"], ["系統", "他倒退著走在她前面，兩隻手張開，好像隨時準備接住她。"], ["{heroName}", "你看後面啦！換你要跌倒了！"], ["亞特", "啊！……好險！差一點就換我住院了！", "shy"]],
  pals: [["林茉莉", "出院快樂！我帶了彩帶！可是阿寶說醫院不能放！", "happy"], ["阿寶", "所以我們改成小聲拍手！"], ["系統", "兩個人用指尖拍著手，一點聲音都沒有，表情卻非常熱烈。"], ["{heroName}", "這是我看過最安靜的歡呼！"], ["林茉莉", "走吧！我幫妳開門！全部的門都讓我開！"]] };
const outLines = (k) => [["系統", "住院的最後一天，腳已經消腫了。{heroName}撐著拐杖站在病房門口，試著走了兩步。"], ["醫生", "走得不錯。回去以後慢慢來，記得回診。"], ...OUT[k], ["系統", "走出醫院大門，外面的陽光很亮。她拍了一張拐杖和影子的照片，發了出去：「我出院囉！」"]];
// 隔了幾天才來的版本：同一段，開頭改成事後的說法
function lateOf(k) {
  const e = JSON.parse(JSON.stringify(HURT.visit[k].g)), L = e.l;
  if (k === "guTingYu") { const i = L.findIndex((x) => x[1].startsWith("顧總！請進")); L.splice(i + 1, 0, ["顧廷宇", "抱歉，現在才到。剛從外地趕回來。"]); }
  if (k === "jiangYiChen") { const a = e.at, b = "那就好。這幾天，我一直在想最壞的事。"; L.forEach((x) => { if (x[1] === a) x[1] = b; }); e.at = b; }
  return e;
}
const latePals = (k) => (k === 3 ? { ...HURT.D, l: HURT.D.l.map((x) => (x[1] === "等一下，這個不會上新聞吧？" ? [x[0], "等一下，這個不會又上新聞吧？"] : x)) } : PALS_TWO);
const jh = () => state.injury || {}, inWard = (w) => { const j = jh(); return !!j.h && j.w === (w || state.week); }, past = () => (jh().h && state.week > jh().w ? jh().q || [] : []);
const known = (k) => (state.metCharacters || []).includes(k) || Celebs.met(k);
function admit(who, v, partner, flirts) {
  const w = state.week, three = Celebs.met("yeZhiXia") ? 3 : 2, rest = flirts.filter((k) => k !== who), mini = MEN.filter((k) => k !== partner && !flirts.includes(k) && known(k)).map((k) => ["mini", k]), dir = ["mini", "director"];
  const L = who === "pals" ? [] : [["pals", three]]; L.push(...rest.map((k) => ["man", k]));
  if (partner) { L.push(...[...mini, dir].slice(0, 2)); while (L.length < 3) L.push(null); L.push(["love", partner]); } else L.push(...mini, dir);
  const mid = [0, 1, 2, 3].map((i) => L[i] || null);
  state.injury = { w, who, v, h: 1, fc: 1, q: [["news"], ...mid, ["fans"], ["out", who]], plan: [...state.weekPlan] };
  (state.scheduledDates || []).filter((p) => !p.completed && p.targetWeek === w).forEach((p) => {   // 這週約好的約會延到下週，盡量同一天
    const taken = (i) => state.scheduledDates.some((x) => x !== p && !x.completed && x.targetWeek === w + 1 && x.targetDayIndex === i);
    p.targetWeek = w + 1; p.hasWorkConflictNag = false; if (taken(p.targetDayIndex)) { const d = [5, 6, 4, 3, 2, 1, 0].find((i) => !taken(i)); if (d !== undefined) p.targetDayIndex = d; } });
  (state.activeProjects || []).forEach((a) => { if (a.acceptedWeek) a.acceptedWeek += 1; });   // 劇組順延一週，不影響殺青評價
  lockPlan();
}
const small = (id, who, e, w) => ({ id: `hurt_${id}`, src: ASSETS.backgrounds[CLINIC].src, kind: "pic", title: e.t, sub: `第 ${w} 週・醫院`, play: (back) => memoirReplay("w:", who, "", [{ bg: CLINIC, raw: () => ({ lines: lines(e.l), choices: e.p ? picks(e) : [] }) }], back, e.t, `第 ${w} 週`) });
// 《明星日報》：先翻報紙，關掉再繼續
function paper(done) {
  const m = document.createElement("div"); m.className = "aw-modal"; m.id = "hurt-paper";
  m.innerHTML = `<div class="aw-box">${StarNews.renderNewspaper({ section: "藝能頭條", headline1: `${state.heroName}拍戲受傷`, headline2: "右腳踝骨裂・住院一週", bannerTitle: "拍戲意外入院", bannerSub: "粉絲集氣盼早日康復",
    article: `藝人${state.heroName}日前拍攝新戲時，從樓梯布景跌落，右腳踝骨裂，目前住院治療。醫師表示不需開刀，休養後可以完全康復。劇組第一時間送醫，並宣布調整拍攝進度。消息傳出後，粉絲紛紛留言打氣，希望${state.heroName}好好休息。`,
    nominees: [], note: "🏥 經紀公司呼籲：請把祝福留在留言裡，不要前往醫院打擾，讓她安心休養。" })}<div class="aw-actions"><button>看看大家的留言 ▶</button></div></div>`;
  // 左欄：頒獎報導放的是入圍者和作品，這裡換成照片和傷勢說明
  const pic = (src, pos, h, t, old) => `<figure style="margin:0 0 8px"><img src="${src}" alt="" style="display:block;width:100%;height:${h}px;object-fit:cover;object-position:${pos};${old ? "filter:sepia(.25) saturate(.8);" : ""}border:1px solid #8d8298">${t ? `<figcaption style="font-size:11px;line-height:1.5;margin-top:3px;color:#4a4052">▲ ${t}</figcaption>` : ""}</figure>`;
  m.querySelector(".sp-col").innerHTML = pic(ASSETS.hero.idle, "50% 4%", 122, "") + pic(ASSETS.backgrounds[SET].src, "50% 60%", 74, "事發的樓梯布景。", true)
    + `<div style="border:1px solid #8d8298;background:#f3ecf5;padding:6px 8px;font-size:12px;line-height:1.65;color:#2b2430"><b>目前狀況</b><br>傷勢：右腳踝骨裂<br>治療：不需開刀<br>住院：約一週<br>工作：全部延後</div>`;
  m.querySelector("button").onclick = () => { m.remove(); done(); }; document.body.appendChild(m);
}
const some = (L, n) => L.slice().sort(() => Math.random() - 0.5).slice(0, n), friendsCm = (t) => some(Object.keys(FRIEND_POST[t]).filter(known), 5).map((k) => [k, FRIEND_POST[t][k][0]]);
const SAFE_TXT = "我沒事！腳在放假，我陪它一起放。謝謝大家，我會好好吃飯！", OUT_TXT = "我出院囉！拐杖暫時是我的好朋友，謝謝大家等我。";
// 先前版本把朋友的留言放在新聞底下：移到女主自己的貼文（只做一次）
function moveFriends() {
  const j = state && state.injury; if (!j || !j.h || j.fc) return; j.fc = 1;
  for (const p of Social.s().posts) {
    if (p.kind === "news" && /拍戲受傷，右腳踝骨裂/.test(p.text)) p.cm = p.cm.filter((c) => !c.k);
    else if (p.kind === "own" && (p.text === SAFE_TXT || p.text === OUT_TXT)) p.cm = Social.comments([], {}, friendsCm(p.text === SAFE_TXT ? "safe" : "out")).reduce((L, c) => { L.splice(Math.floor(Math.random() * (L.length + 1)), 0, c); return L; }, p.cm.filter((c) => !c.k));
  }
}
const _so = Social.open; Social.open = function () { moveFriends(); return _so.apply(this, arguments); };
const calm = (n) => applyEffects({ stress: -n }, {});
function playDay(day, done) {
  const [t, k] = day;
  if (t === "news") {
    if (window.playSfx) window.playSfx("msg");
    const cm = some(NEWS_CM, 11), T = `📱 ${NEWS.t}`; let own = false;
    Social.add({ kind: "news", text: SY_DEBUG.heroText(NEWS.l[2][1]).replace(/\{heroName\}/g, state.heroName), cm: Social.comments(cm, {}) });
    const c = picks(NEWS, () => calm(5)); c.forEach((x, i) => { const f = x.onPick; x.onPick = () => { own = i === 0; return f(); }; });
    scene(CLINIC, null, T, lines(NEWS.l.slice(0, 2)), null, () => paper(() => scene(CLINIC, null, T, lines([...NEWS.l.slice(2), ...cm.slice(0, 6).map((x) => ["粉絲留言", x])]), c, () => {
      Social.add(own ? { kind: "own", text: SAFE_TXT, cm: Social.comments(some(POST_CM, 6), {}, friendsCm("safe")) } : { kind: "news", text: `經紀公司聲明：${state.heroName}復原情況穩定，請大家放心，也請不要到醫院打擾。`, cm: Social.comments(some(POST_CM.filter((x) => !/開玩笑|請假單|截圖|這篇|一篇/.test(x)), 4), {}) });
      Social.grow(3); done(); })));
  } else if (t === "pals") { const e = latePals(k); scene(CLINIC, "linMoLi", `🤝 ${e.t}`, body(e, "D", CLINIC), picks(e, () => { calm(8); ["linMoLi", "aBao", ...(k === 3 ? ["yeZhiXia"] : [])].forEach((x) => like(x, 3)); }), done); }
  else if (t === "man") { const e = lateOf(k); scene(CLINIC, k, `💗 ${e.t}`, body(e, k, CLINIC), picks(e, () => { calm(8); like(k, 5); }), done); }
  else if (t === "love") scene(CLINIC, k, `💞 ${STAY[k].t}`, lines(STAY[k].l), null, () => { calm(8); like(k, 3); done(); });
  else if (t === "mini") scene(CLINIC, k === "director" ? null : k, `🏥 ${MINI[k].t}`, lines(MINI[k].l), null, () => { calm(5); if (k !== "director") like(k, 2); done(); });
  else if (t === "fans") scene(CLINIC, null, `💌 ${FANS.t}`, lines(FANS.l), picks(FANS, () => calm(8)), () => { Social.grow(2); done(); });
  else scene(CLINIC, k === "pals" ? "linMoLi" : k, `🌤️ ${OUT_T}`, lines(outLines(k)), null, () => { Social.add({ kind: "own", text: OUT_TXT, cm: Social.comments(some(OUT_CM, 6), {}, friendsCm("out")) }); Social.grow(3); done(); });
}
/* 行程：住院那週七天都鎖定 */
const DAY_TXT = { news: "手機從一早就震個不停。", pals: "林茉莉和阿寶來探病了。", fans: "公司送來一整箱粉絲的卡片。", out: "腳消腫了，今天可以出院！" }, QUIET = ["今天很安靜。睡了一個很長的午覺，醒來的時候，窗外的樹在晃。", "護理師教她怎麼用拐杖。走了三步，兩個人一起拍手。"];
const wardTask = () => ({ id: "ward", category: "rest", name: "住院休養", icon: "🏥", thumb: null, bg: CLINIC, mood: "idle", effects: { stress: -8 }, affection: {}, rewardMoney: 0, costMoney: 0, desc: "右腳踝骨裂，住院休養一週。" });
function lockPlan() {
  if (!state || !Array.isArray(state.weekPlan) || !jh().h) return; const vw = typeof viewWeek === "function" ? viewWeek() : state.week, P = jh().plan || [];
  if (inWard(vw)) state.weekPlan = Array(7).fill("ward");
  else if (state.weekPlan.includes("ward")) state.weekPlan = state.weekPlan.map((t, i) => (t !== "ward" ? t : /^(train|gig|rest)/.test(String(P[i])) ? P[i] : "rest_home"));
}
const _find = window.findTaskById; window.findTaskById = function (id) { return id === "ward" ? wardTask() : _find.apply(this, arguments); };
const _run = window.runWeek; window.runWeek = function () { lockPlan(); return _run.apply(this, arguments); };
const _rp = window.renderPlanner; window.renderPlanner = function () { lockPlan(); return _rp.apply(this, arguments); };
const _auto = window.autoScheduleProjects; window.autoScheduleProjects = function () { const r = _auto.apply(this, arguments); lockPlan(); return r; };
const viewing = () => inWard(typeof viewWeek === "function" ? viewWeek() : state.week), TIP = "🏥 這週在住院，先好好休息";
const _assign = window.assignTaskToSelectedDay; window.assignTaskToSelectedDay = function () { if (viewing()) { if (window.celebToast) celebToast(TIP); return; } return _assign.apply(this, arguments); };
["openMapModal", "openLocation"].forEach((n) => { const f = window[n]; window[n] = function () { if (inWard() && !runnerState.running && !activeDialogueQueue) { if (window.celebToast) celebToast(TIP); return; } return f.apply(this, arguments); }; });
const _sched = window.scheduleDatePlan; window.scheduleDatePlan = function (s, o) { return _sched.call(this, s, inWard(o.targetWeek) ? { ...o, targetWeek: o.targetWeek + 1 } : o); };   // 住院期間約的，從下週開始
const _rim = window.renderInteractModal; window.renderInteractModal = function () { const r = _rim.apply(this, arguments), e = byId("dp-week"); if (e && inWard()) [...e.options].filter((o) => +o.value === state.week && e.options.length > 1).forEach((o) => o.remove()); return r; };
const _ed = window.executeDay;
window.executeDay = function (idx) {
  if (!inWard() || String(state.weekPlan[idx]) !== "ward") return _ed.apply(this, arguments);
  const t = wardTask(), d = (jh().q || [])[idx], desc = !d ? QUIET[idx % 2] : DAY_TXT[d[0]] || (d[1] === "director" ? "導演帶著一個小東西來探病。" : `${NAME[d[1]]}來探病了。`);
  applyEffects(t.effects, {}); state.bg = CLINIC; state.mood = "idle";
  const deltaStr = formatEffectsText(t.effects, 0, {}); runnerState.logs.push(`${DAYS[idx]}【${t.name}】${desc}（${deltaStr}）`);
  if (d && runnerState.running) (runnerState.dateScenes = runnerState.dateScenes || []).push({ __day: (next) => playDay(d, next) });
  return { idx, dayName: DAYS[idx], shown: t, deltaStr, desc };
};
// 住院那週的主畫面：場景換成病房
const _rs = window.renderStage; window.renderStage = function () { if (state && !state.ended) { if (inWard() && state.bg === "office") state.bg = CLINIC; else if (!inWard() && state.bg === CLINIC && !runnerState.running) state.bg = "office"; } return _rs.apply(this, arguments); };
/* ---------- 出院以後（交往中才有）：fall 住院兩週後走路差點跌倒、被男朋友接住；home 四週後男朋友到家裡照顧。at＝從這句開始放圖
 *   紀錄在 state.injury.care：{ fall: { k, w }, home: { k, w } }；圖做好後把檔名填進 CARE_CG（例："shenYao_fall": "cg_care_sy_fall"），還沒有圖就用立繪 ---------- */
const CARE = {
  shenYao: {
    fall: { t: "三秒", bg: "training", at: "妳先不要動。",
      l: [
        ["系統", "錄音結束，{heroName}撐著拐杖走出錄音室。沈曜背著兩個人的包包，走在她旁邊。"],
        ["沈曜", "慢一點。"],
        ["{heroName}", "我現在很熟練了！你看，還可以轉彎……啊！"],
        ["系統", "拐杖的底在光滑的地板上一滑，她整個人往旁邊倒。"],
        ["系統", "下一秒，她撞進一個懷抱。包包掉了，拐杖也掉了，只有她沒有。"],
        ["{heroName}", "……咦？我沒有摔到。"],
        ["沈曜", "妳先不要動。", "worry"],
        ["系統", "他的心跳很快，比她的還快。"]
      ],
      p: [
        ["你的心跳好大聲", [
          ["沈曜", "……剛剛搬東西。"],
          ["{heroName}", "你只背了兩個包包耶。"],
          ["沈曜", "很重。", "shy"],
          ["系統", "過了一會兒他才放手，彎腰撿起拐杖，先看了看底部的膠墊。"],
          ["沈曜", "磨平了。明天換新的。"]
        ]],
        ["可以再抱一下嗎？", [
          ["沈曜", "……腳痛？"],
          ["{heroName}", "不痛。就是想再抱一下。"],
          ["系統", "沈曜沒有說話，手臂卻收緊了一點。"],
          ["沈曜", "三秒。", "shy"],
          ["系統", "她在心裡數到三十，他都還沒有放開。"]
        ]]
      ] },
    home: { t: "只會煮粥", bg: "home", at: "我知道。……張嘴。",
      l: [
        ["系統", "星期天下午，門鈴響了。沈曜提著一袋菜站在門口，脖子上還掛著耳機。"],
        ["{heroName}", "你會煮飯？"],
        ["沈曜", "會一種。"],
        ["{heroName}", "哪一種？"],
        ["沈曜", "粥。"],
        ["系統", "廚房裡傳來很有節奏的切菜聲。{heroName}坐在沙發上，腳墊得高高的。"],
        ["{heroName}", "你切菜也有拍子耶！"],
        ["沈曜", "……職業病。"],
        ["系統", "粥煮好了，熱騰騰的。他在她旁邊坐下，舀了一湯匙，吹涼，停在她面前。"],
        ["{heroName}", "我是腳受傷，手沒事喔。"],
        ["沈曜", "我知道。……張嘴。", "shy"]
      ],
      p: [
        ["乖乖張嘴", [
          ["{heroName}", "好好吃！你加了什麼？"],
          ["沈曜", "紅蘿蔔、蔥花、鹽。"],
          ["{heroName}", "就這樣？"],
          ["沈曜", "還有兩個小時。"],
          ["{heroName}", "你在爐子前面站了兩個小時？！"],
          ["沈曜", "攪拌的時候，想到一段旋律。不虧。"]
        ]],
        ["換我餵你", [
          ["系統", "她拿過湯匙，也舀了一口，送到他面前。"],
          ["{heroName}", "來，張嘴！"],
          ["系統", "沈曜看著那支湯匙，耳朵慢慢紅了。"],
          ["沈曜", "……太燙。", "shy"],
          ["{heroName}", "我吹過了。"],
          ["沈曜", "不是說粥。"]
        ]]
      ] }
  },
  guTingYu: {
    fall: { t: "散了一地的文件", bg: "x_corridor_dusk", at: "她往前倒的時候，顧廷宇已經跨了一大步，單膝跪下來，把她接進懷裡。文件散了一地。",
      l: [
        ["系統", "傍晚，{heroName}第一次撐著拐杖回公司。走廊很長，她走到一半，靠著牆休息。"],
        ["顧廷宇", "怎麼沒有叫我？"],
        ["{heroName}", "你在開會嘛。而且我自己可以的，你看……"],
        ["系統", "她想走給他看，拐杖卻卡到了地毯的邊。"],
        ["系統", "她往前倒的時候，顧廷宇已經跨了一大步，單膝跪下來，把她接進懷裡。文件散了一地。"],
        ["{heroName}", "啊！你的文件！"],
        ["顧廷宇", "文件可以再印。妳不行。", "worry"],
        ["系統", "他的聲音很穩，抱著她的手，卻沒有馬上放開。"]
      ],
      p: [
        ["我是不是很重？", [
          ["顧廷宇", "不重。"],
          ["{heroName}", "你回答得好快。"],
          ["顧廷宇", "因為是事實。"],
          ["系統", "他扶她坐到長椅上，才蹲下來，一張一張地撿文件。"],
          ["{heroName}", "我幫你！"],
          ["顧廷宇", "妳的工作是坐好。這一項，今天最重要。", "happy"]
        ]],
        ["那你陪我走完這條走廊", [
          ["顧廷宇", "好。"],
          ["系統", "他撿起拐杖交給她，另一隻手臂伸到她面前。"],
          ["{heroName}", "會被同事看到喔？"],
          ["顧廷宇", "大家都下班了。……沒有下班也一樣。", "shy"],
          ["系統", "那條走廊，平常一分鐘就走完了。那天他們走了十分鐘，誰都沒有嫌久。"]
        ]]
      ] },
    home: { t: "居家服務", bg: "home", at: "{heroName}在他旁邊坐下來，托著臉，湊過去看說明書。",
      l: [
        ["系統", "星期六早上，顧廷宇準時出現在門口。今天沒有穿西裝，是一件深色毛衣，手裡提著兩大袋東西。"],
        ["{heroName}", "你怎麼帶這麼多？"],
        ["顧廷宇", "防滑墊、扶手，還有浴室用的椅子。尺寸應該剛好。"],
        ["{heroName}", "你什麼時候量的？"],
        ["顧廷宇", "上次送妳回來的時候。用看的。"],
        ["系統", "一個小時後，家裡的每個角落都變安全了。只剩下最後一個扶手，顧廷宇坐在地毯上，看著說明書。"],
        ["{heroName}", "大老闆坐在地上鎖螺絲，好難得喔。"],
        ["系統", "{heroName}在他旁邊坐下來，托著臉，湊過去看說明書。"],
        ["{heroName}", "你看了十分鐘，還在第一頁耶。"],
        ["顧廷宇", "這裡沒有老闆。只有一個，鎖不好螺絲的男朋友。", "shy"]
      ],
      p: [
        ["我要拍下來！", [
          ["顧廷宇", "拍可以。請不要傳到公司群組。"],
          ["{heroName}", "那我設成桌布。"],
          ["顧廷宇", "……桌布可以。", "happy"],
          ["系統", "那天他離開以後，她才發現扶手上貼著一張小小的標籤，字寫得很整齊：「累了就扶著。」"]
        ]],
        ["說明書給我，我唸給你聽", [
          ["{heroName}", "第三步，把 A 放進 B。"],
          ["顧廷宇", "我放了。是 B 不配合。"],
          ["{heroName}", "……你拿反了。"],
          ["系統", "兩個人看著那個上下顛倒的扶手，同時笑了出來。"],
          ["顧廷宇", "看來，這個家需要兩個人。", "happy"]
        ]]
      ] }
  },
  luChengQian: {
    fall: { t: "下面那一階", bg: "street", at: "韓瑞俊站在下面那一階，伸手攬住她的腰，穩穩地把她接進懷裡。他的帽子飛了出去。",
      l: [
        ["系統", "下午，韓瑞俊來接{heroName}下班。兩個人挑了人少的路，慢慢地走。"],
        ["韓瑞俊", "累嗎？"],
        ["{heroName}", "不累！……等一下，前面有台階。我跟台階有仇。"],
        ["韓瑞俊", "我扶妳。"],
        ["{heroName}", "不用，這次我要自己贏！"],
        ["系統", "她把拐杖先放好，腳才剛抬起來，身體就晃了一下。"],
        ["系統", "韓瑞俊站在下面那一階，伸手攬住她的腰，穩穩地把她接進懷裡。他的帽子飛了出去。"],
        ["韓瑞俊", "……接到了。", "frown"],
        ["系統", "他說得很輕，沒有去撿帽子，也沒有放手。"]
      ],
      p: [
        ["你的反應好快！", [
          ["韓瑞俊", "沒有很快。"],
          ["{heroName}", "有！不到一秒！"],
          ["韓瑞俊", "從妳看到台階開始，我的手就準備好了。"],
          ["{heroName}", "那你剛剛怎麼不說？"],
          ["韓瑞俊", "妳說，想自己贏。"]
        ]],
        ["你的帽子！會被認出來啦！", [
          ["韓瑞俊", "嗯。"],
          ["{heroName}", "「嗯」什麼，快撿！"],
          ["韓瑞俊", "妳先站好。"],
          ["系統", "等她完全站穩了，他先把她歪掉的貝雷帽扶正，才彎下腰，撿起自己的帽子。"],
          ["韓瑞俊", "好了。……下一階，讓我扶。", "shy"]
        ]]
      ] },
    home: { t: "燈我來關", bg: "home", at: "他在沙發上坐下，拿了一條毯子蓋在她腿上。她靠著他的肩膀，眼睛快要閉起來了。",
      l: [
        ["系統", "晚上，韓瑞俊收工以後過來，手裡提著一碗熱湯。"],
        ["韓瑞俊", "還沒吃？"],
        ["{heroName}", "你怎麼知道？"],
        ["韓瑞俊", "電話裡，妳的聲音沒有力氣。"],
        ["系統", "她喝湯的時候，他已經把杯子洗了，衣服收了，連垃圾都綁好了。"],
        ["{heroName}", "你是不是演過管家？"],
        ["韓瑞俊", "演過。三集。"],
        ["{heroName}", "難怪！"],
        ["系統", "他在沙發上坐下，拿了一條毯子蓋在她腿上。她靠著他的肩膀，眼睛快要閉起來了。"],
        ["韓瑞俊", "睡吧。燈，我來關。", "happy"]
      ],
      p: [
        ["你不要走", [
          ["韓瑞俊", "……好。"],
          ["系統", "半夜她醒來的時候，他還坐在旁邊，靠著沙發睡著了，手裡握著她的拐杖。"],
          ["系統", "她把毯子分了一半給他。他動了一下，睜開眼睛。"],
          ["韓瑞俊", "怎麼醒了？"],
          ["{heroName}", "檢查你有沒有走。"],
          ["韓瑞俊", "沒有。不會走。"]
        ]],
        ["再演一次管家！", [
          ["韓瑞俊", "……小姐，時間很晚了，請休息。"],
          ["{heroName}", "好專業！再一句！"],
          ["韓瑞俊", "明天的早餐，想吃什麼？"],
          ["{heroName}", "這也是台詞嗎？"],
          ["韓瑞俊", "不是。這句，是我想問的。", "shy"]
        ]]
      ] }
  },
  jiangYiChen: {
    fall: { t: "人肉氣墊", bg: "training", at: "我沒事！妳呢？腳有沒有碰到？！",
      l: [
        ["系統", "練舞室裡，{heroName}坐在旁邊看亞特排練。中間休息，她撐著拐杖站起來，想拿水給他。"],
        ["亞特", "停！不要動！我自己過去！", "serious"],
        ["{heroName}", "才五步而已！"],
        ["系統", "第四步，拐杖踩到了他丟在地上的毛巾。"],
        ["系統", "亞特衝過來抱住她，自己卻沒有站穩。兩個人一起跌坐在軟墊上，她剛好在他懷裡，一點都不痛。"],
        ["{heroName}", "亞特！你有沒有怎麼樣？！"],
        ["亞特", "我沒事！妳呢？腳有沒有碰到？！", "serious"]
      ],
      p: [
        ["沒事，你接得很好！", [
          ["亞特", "呼……我剛剛心臟停了兩秒。"],
          ["{heroName}", "你跑得比跳舞還快耶。"],
          ["亞特", "因為跳舞跳錯，可以重來啊。", "sad"],
          ["亞特", "妳不行。", "sad"],
          ["系統", "他說完，把臉埋進她的肩膀，過了好一會兒才抬起來。"],
          ["亞特", "……再坐一下好不好？我腿軟。", "brave"]
        ]],
        ["那條毛巾是誰丟的？", [
          ["亞特", "……我。"],
          ["{heroName}", "嗯？"],
          ["亞特", "我丟的！我現在就去收！以後我的東西全部不落地！"],
          ["{heroName}", "你要先放開我，才能去收啊。"],
          ["亞特", "……那，等一下再收。", "shy"]
        ]]
      ] },
    home: { t: "看護先生的第一天", bg: "home", at: "……我本來，是要來照顧妳的。",
      l: [
        ["系統", "星期天早上，亞特抱著一個大箱子出現在門口，身上已經穿好了圍裙。"],
        ["亞特", "居家看護，今天開始上班！", "happy"],
        ["{heroName}", "你會照顧人嗎？"],
        ["亞特", "我看了五支影片！全部都有看完！"],
        ["系統", "一個小時後，鬆餅焦了兩片，洗衣機跑出一堆泡泡，亞特的頭髮上也有。"],
        ["亞特", "……影片裡沒有演這一段。", "shy"],
        ["{heroName}", "哈哈哈！你過來，頭低一點。"],
        ["系統", "{heroName}坐在沙發上，伸手替他撥掉一團泡泡，頭上卻還有好幾團。亞特蹲在她面前，抬頭看著她，忽然安靜下來。"],
        ["亞特", "……我本來，是要來照顧妳的。", "sheepish"]
      ],
      p: [
        ["有你在，我就好很多了", [
          ["亞特", "真的嗎？可是鬆餅焦了耶。"],
          ["{heroName}", "焦的那片給你，好的給我。"],
          ["亞特", "好！……等一下，這樣妳就會好嗎？"],
          ["{heroName}", "會啊。今天是我受傷以後，笑得最多的一天。"],
          ["亞特", "那我明天也來！順便把洗衣機修好！", "happy"],
          ["{heroName}", "你把它弄壞了？！"]
        ]],
        ["那換我照顧你", [
          ["系統", "她拿毛巾包住他的頭，慢慢地擦。"],
          ["亞特", "好舒服……我可以每天都失敗嗎？"],
          ["{heroName}", "不可以。"],
          ["亞特", "那一個禮拜一次？"],
          ["{heroName}", "……鬆餅要成功，頭髮可以失敗。"],
          ["亞特", "成交！", "happy"]
        ]]
      ] }
  }
};
const CARE_CG = { shenYao_fall: "cg_care_sy_fall", shenYao_home: "cg_care_sy_home", guTingYu_fall: "cg_care_gt_fall", guTingYu_home: "cg_care_gt_home", luChengQian_fall: "cg_care_lu_fall", luChengQian_home: "cg_care_lu_home", jiangYiChen_fall: "cg_care_yt_fall", jiangYiChen_home: "cg_care_yt_home" };
const CARE_AT = { fall: 2, home: 4 }, careSrc = (k, p) => (CARE_CG[`${k}_${p}`] ? `assets/${CARE_CG[`${k}_${p}`]}.jpg` : "");
const careLines = (k, p) => { const e = CARE[k][p], c = careSrc(k, p); return SY_DEBUG.cgFrom(c ? { src: c, from: SY_DEBUG.heroText(e.at) } : null, lines(e.l), e.bg); };
function careDue() {
  const j = state.injury, g = j ? state.week - j.w : 0; if (!j || !j.h || j.e || g < CARE_AT.fall || g >= BACK) return null;
  const k = MEN.find((x) => Birthdays.dating(x)), c = j.care || {}; if (!k) return null;
  return !c.fall ? [k, "fall"] : !c.home && g >= CARE_AT.home && state.week > c.fall.w ? [k, "home"] : null;
}
function playCare([k, p], done) {
  const e = CARE[k][p];
  scene(e.bg, k, `💞 ${e.t}`, careLines(k, p), picks(e, () => { calm(8); like(k, 4); }), () => { const j = state.injury; (j.care = j.care || {})[p] = { k, w: state.week }; renderTopBar(); saveGame(false); done(); });
}
const _aw = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  return _aw.call(this, cgs, encs, dates, () => { if (!mine()) { done(); return; } const c = need() ? null : careDue(); if (c) { playCare(c, done); return; } if (state.injury && (state.injury.h || state.week > LATE)) playAgain(done); else playHurt(done); });
};

/* 回憶錄：男主角來看她收在「戀愛」，受傷、朋友探病和回片場收在「片場」 */
const J = () => state.injury || {}, raw = (e, k, bg) => ({ bg, raw: () => ({ lines: body(e, k, bg), choices: picks(e) }) });
const card = (id, who, k, e, bg, w, kind) => ({ id: `hurt_${id}`, src: src(k), kind: "pic", title: e.t, sub: `第 ${w} 週・${ASSETS.backgrounds[bg].label}`, play: (back) => memoirReplay("w:", who, "", [raw(e, k, bg), ...(kind || [])], back, e.t, `第 ${w} 週`) });
const love = StarMemoir.pages.find((x) => x.id === "love"), _love = love.list;
love.list = () => {
  const L = _love(), { who, v, w } = J();
  const put = (k, c) => { const g = `💕 ${NAME[k]}`; let i = L.length; while (i > 0 && L[i - 1].group !== g) i--; L.splice(i || L.length, 0, { ...c, group: g }); };
  if (MEN.includes(who)) put(who, card(who, who, who, HURT.visit[who][v], CLINIC, w));
  past().forEach(([t, k]) => { if (t === "man") put(k, card(k, k, k, lateOf(k), CLINIC, w)); else if (t === "love") put(k, small(`stay_${k}`, k, STAY[k], w)); });
  Object.entries(J().care || {}).forEach(([p, c]) => { const e = CARE[c.k][p], pic = careSrc(c.k, p); put(c.k, { id: `hurt_${p}_${c.k}`, src: pic || ASSETS.characters[c.k], kind: pic ? "pic" : "who", title: e.t, sub: `第 ${c.w} 週・${ASSETS.backgrounds[e.bg].label}`, play: (back) => memoirReplay("w:", c.k, "", [{ bg: e.bg, raw: () => ({ lines: careLines(c.k, p), choices: picks(e) }) }], back, e.t, `第 ${c.w} 週`) }); });
  return L;
};
StarMemoir.pages.push({ id: "set", name: "🎬 片場", empty: "還沒有回憶。拍戲時發生的事，會收在這裡。", list: () => {
  const { w, who, v, e } = J(), out = []; if (!w) return out;
  out.push(card("a", null, "A", HURT.A, SET, w, [{ bg: CLINIC, raw: () => ({ lines: lines(HURT.A.end), choices: [] }) }]));
  if (who === "pals") { const D = v === 3 ? HURT.D : PALS_TWO, c = card("d", "linMoLi", "D", D, CLINIC, w); out.push(v === 3 ? c : { ...c, src: ASSETS.characters.linMoLi, kind: "who" }); }
  past().forEach(([t, k]) => {
    if (t === "news") out.push(small("news", null, { t: NEWS.t, l: [...NEWS.l, ...NEWS_CM.slice(0, 6).map((x) => ["粉絲留言", x])], p: NEWS.p }, w));
    if (t === "pals") { const D = latePals(k), c = card("d", "linMoLi", "D", D, CLINIC, w); out.push(k === 3 ? c : { ...c, src: ASSETS.characters.linMoLi, kind: "who" }); }
    if (t === "mini") out.push(small(`mini_${k}`, k === "director" ? null : k, MINI[k], w));
    if (t === "fans") out.push(small("fans", null, FANS, w));
    if (t === "out") out.push(small("out", k === "pals" ? "linMoLi" : k, { t: OUT_T, l: outLines(k) }, w));
  });
  if (e) out.push(card("e", null, "E", HURT.E, SET, e)); return out;
} });
window.InjuryEvent = { HURT, playHurt, playAgain, PALS_TWO, inWard, NEWS, NEWS_CM, POST_CM, OUT_CM, FANS, MINI, STAY, OUT, lateOf, FRIEND_POST, CARE, CARE_CG, careDue, busy };
})();
