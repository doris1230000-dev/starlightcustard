/* =====================================================================
 * 亞特個人故事（三段）：刻在背面的名字 → 只有一個名額（接著去見隊長艾克）→ 不用還了
 *   - 第 100、108、117 週起，每段至少隔 6 週；錯過的存檔會往後補演。生日、節日之約、入圍典禮那一週順延
 *   - 已經和亞特交換聯絡方式、聽過他的新歌才會有；拍戲受傷的故事結束後才開始
 *   - 台詞第 4 格：L＝交往中才說、F＝朋友才說、沒寫＝都說
 * 續篇《這次，我不藏了》（只有和亞特交往才有）：帽子給妳（隔天上頭條）→ 沒有署名的信、三封信 → 有寫名字的信（演唱會前一週給票，他沒說要在台上做什麼）、第一排、不撤回
 *   - 前篇三段都看過，再隔至少 4 週；第 122、126、129 週起，每段至少隔 3 週
 *   - H＝戀情還沒公開、U＝已經在週刊事件選過公開；演完後改成已公開。紀錄在 state.yatePub：[{ w, v }]，v：h／u
 *   - 前篇看完到續篇演完之間，不會再冒出和亞特的週刊緋聞
 *   - 紀錄在 state.yateStory：[{ w, v }]；v：p 交往、f 朋友
 *   - 圖做好後把檔名填進 CG；還沒有圖就用立繪
 * ===================================================================== */
(() => {
"use strict";
const ME = "jiangYiChen", START = [100, 108, 117], GAP = 6, LATE = 3, STEPS = ["name", "seat", "back"];
const CG = { name: "cg_at_s_name", seat: "cg_at_s_seat", back: "cg_at_s_back", shot: "cg_at_s_shot", talk: "cg_at_s_talk", show: "cg_at_s_show" };
ASSETS.backgrounds.y_concert = { label: "亞特的演唱會", src: "assets/scene_concert.jpg" };
const STORY = {
  name: { t: "刻在背面的名字", bg: "x_rec", at: "……因為，還沒到啊。", l: [
      ["系統", "錄音結束了。亞特從錄音室走出來，手裡抱著一盒甜點。"],
      ["亞特", "{heroName}！妳來得正好！", "happy", "L"],
      ["亞特", "妳來得正好！我剛買了甜點！", "happy", "F"],
      ["{heroName}", "你怎麼知道我想吃甜點？"],
      ["亞特", "不知道啊！是我想跟妳一起吃！"],
      ["系統", "他低頭拆包裝，胸前的銀色方牌晃了一下，翻到了背面。"],
      ["{heroName}", "你的項鍊，背面有刻字耶。"],
      ["亞特", "這是我的招牌配件！限量的！"],
      ["{heroName}", "上面刻著「艾克」。你又不叫艾克。"],
      ["亞特", "……被發現了。", "sheepish"],
      ["亞特", "艾克是我以前的隊長。「星軌」，我們五個人的團。"],
      ["{heroName}", "這是他送你的？"],
      ["亞特", "借我的啦。借了六年。"],
      ["{heroName}", "六年？！這還叫借嗎？"],
      ["亞特", "出道前一天，他把這個掛到我脖子上。"],
      ["亞特", "他說，等我不再覺得自己是最慢的那個，再還他。", "sad"],
      ["{heroName}", "那你怎麼還沒還？"],
      ["系統", "亞特用拇指擦了擦牌子的背面。那兩個字的邊緣，已經磨得很平了。"],
      ["亞特", "……因為，還沒到啊。", "sad"],
      ["系統", "說完，他馬上拿起叉子，又變回平常的樣子。"],
      ["亞特", "好啦，吃甜點！上面那顆草莓給妳！", "happy"]
    ], p: [
      ["你很珍惜它呢。", [
        ["亞特", "有這麼明顯嗎？", "sheepish"],
        ["亞特", "以前大家都回宿舍了，他還留下來陪我練。同一個八拍，練到我會為止。"],
        ["亞特", "他每次都說「最後一次」。騙人的，後面都還有二十次！", "happy"],
        ["{heroName}", "聽起來，他很會賴皮。"],
        ["亞特", "對吧！我就是跟他學的！", "happy"]
      ]],
      ["那你打算什麼時候還？", [
        ["亞特", "下禮拜！", "happy"],
        ["{heroName}", "真的？"],
        ["亞特", "……下輩子？", "brave"],
        ["系統", "亞特說完自己先笑了，笑聲卻比平常短了一點。"],
        ["亞特", "他也沒有催過我啊。說不定，他早就忘記了。", "sad"]
      ]]
    ] },
  seat: { t: "只有一個名額", bg: "x_roof", at: "可是，我是學得最慢的那個耶。憑什麼，留下來的是我？", l: [
      ["系統", "公司頂樓，風有點大。亞特坐在長椅上，手邊的蛋糕只吃了一口。"],
      ["{heroName}", "你今天怎麼這麼安靜？"],
      ["亞特", "有嗎？我很有精神啊！", "brave"],
      ["{heroName}", "草莓蛋糕還剩這麼多。你生病了？"],
      ["亞特", "……我在慢慢品嚐！", "brave"],
      ["系統", "他的手機亮了。群組的名字是「星軌」，跳出來的訊息都在問他同一件事。"],
      ["{heroName}", "大家在找你？"],
      ["亞特", "他們想辦週年合體演出。五個人，就一個晚上。", "sad"],
      ["{heroName}", "很棒啊！你怎麼沒有回？"],
      ["亞特", "我在想理由。……「那天要洗頭」，妳覺得怎麼樣？", "brave"],
      ["{heroName}", "很爛。"],
      ["系統", "亞特笑了兩聲，然後就沒有再笑了。"],
      ["亞特", "那時候合約快到期，公司只有辦法先替一個人做唱片。他們選了人氣最高的。", "serious"],
      ["亞特", "就是我。", "sad"],
      ["亞特", "我說了三次不要。後來隊長叫我去，大家也都說好。最後，是我自己點頭的。", "sad"],
      ["{heroName}", "你後悔嗎？"],
      ["亞特", "不後悔。我真的很喜歡站在台上。", "brave"],
      ["亞特", "可是，我是學得最慢的那個耶。憑什麼，留下來的是我？", "sad"],
      ["系統", "{heroName}沒有馬上回答。她把蛋糕移開，在他旁邊坐了下來。"],
      ["亞特", "外面的人說我想紅才先走，我不怕。我怕的是……他們也這樣想過。", "sad"]
    ], p: [
      ["你有問過艾克嗎？", [
        ["亞特", "不敢。每次打好了字，最後都傳貼圖。", "sheepish"],
        ["{heroName}", "什麼貼圖？"],
        ["亞特", "跳舞的香蕉。", "sheepish"],
        ["{heroName}", "……那我去問他。"],
        ["亞特", "妳認真的？他很會虧人喔！"],
        ["{heroName}", "沒關係，我每天都被你訓練。"]
      ]],
      ["我想去見見艾克。", [
        ["亞特", "什麼？！妳要去找我隊長？", "shy"],
        ["{heroName}", "不行嗎？"],
        ["亞特", "可以是可以……妳不要跟他說，我一天吃三家甜點店！"],
        ["{heroName}", "他應該早就知道了吧。"],
        ["亞特", "……也是。那，妳幫我看看，他有沒有生氣。", "sad"]
      ]]
    ] },
  ike: { t: "艾克", bg: "x_rec", at: "", l: [
      ["系統", "幾天後，{heroName}請工作人員幫忙，聯絡上了艾克。他現在是音樂製作人，約她在錄音室見面。"],
      ["艾克", "妳就是{heroName}吧？我們群組裡，每天都有人在講妳。"],
      ["{heroName}", "他真的每天講？"],
      ["艾克", "我已經關通知了。"],
      ["系統", "{heroName}把項鍊的事告訴他。艾克聽完，手上的筆停了下來。"],
      ["艾克", "……那條，他還戴著？"],
      ["{heroName}", "每天都戴。他說，還沒到可以還的時候。"],
      ["艾克", "笨蛋。"],
      ["系統", "他罵得很小聲，嘴角卻是彎的。"],
      ["{heroName}", "合體演出的事，他一直不敢回你們。"],
      ["艾克", "我知道。他只要心虛，就會傳跳舞的香蕉。"],
      ["{heroName}", "他有一件事，很想問你。"],
      ["艾克", "我大概猜得到。不過這種話，要我自己當面跟他說。"],
      ["艾克", "妳先幫我帶一句話就好。我們的隊形是五個人的，少一個，很難看。"],
      ["系統", "那天晚上，「星軌」的群組裡多了一則訊息。亞特終於回覆了。"],
      ["系統", "「我去。」後面跟著一根跳舞的香蕉。"]
    ], p: [

    ] },
  back: { t: "不用還了", bg: "x_backstage", fit: "stage", at: "{heroName}……這個，好像不用還了。", l: [
      ["系統", "合體演出當天的後台。離開場還有二十分鐘，亞特已經把鞋帶重新綁了三次。"],
      ["{heroName}", "都準備好了嗎？"],
      ["亞特", "準備好了！衣服、耳機、流程表，一樣都沒有少！", "happy"],
      ["{heroName}", "那你的手呢？"],
      ["系統", "亞特攤開手掌。指尖還是在抖。"],
      ["亞特", "……它也準備好了。它在暖身。", "brave"],
      ["系統", "有人敲了兩下門。艾克穿著一樣的演出服，靠在門邊。"],
      ["艾克", "還活著嗎？"],
      ["亞特", "隊長！開場前不要講這種話！", "frown"],
      ["艾克", "還會頂嘴，狀態不錯。"],
      ["系統", "艾克的視線，停在他胸前的牌子上。"],
      ["亞特", "這個……我一直沒有還你。因為到現在，我還是最慢的那個。", "sad"],
      ["艾克", "我知道啊。你昨天彩排，也慢了半拍。"],
      ["亞特", "喂！", "frown"],
      ["艾克", "可是以前每天最後一個離開練習室的，也是你。"],
      ["艾克", "我們四個，都是看到你還在練，才不好意思先回去。"],
      ["艾克", "公司說只有一個名額的時候，大家都猜到是你了。你的人氣本來就最高。"],
      ["亞特", "可是……", "sad"],
      ["艾克", "要說不難過，是騙人的。可是沒有人覺得，是你搶走的。"],
      ["艾克", "換成是我來選，我也會選你。"],
      ["亞特", "……", "shock"],
      ["系統", "亞特張開嘴，卻說不出話。"],
      ["亞特", "……你們，真的沒有怪過我嗎？", "sad"],
      ["艾克", "有。你傳太多香蕉了。"],
      ["系統", "亞特低下頭笑了。笑著笑著，他用手背擦了一下眼睛。"],
      ["亞特", "那這個，還你。", "brave"],
      ["艾克", "留著吧。借你的時候，我就沒有打算要拿回來。"],
      ["系統", "艾克拍了拍他的肩膀，先走了出去。門關上以後，房間裡忽然很安靜。"],
      ["亞特", "{heroName}……這個，好像不用還了。", "brave"]
    ], p: [
      ["那就戴著它上台吧。", [
        ["亞特", "嗯！", "happy"],
        ["系統", "那天晚上，五個人站在同一排燈光下。第二首歌的副歌，亞特慢了半拍。"],
        ["系統", "他自己先笑了出來。下一句，旁邊的四個人，也一起慢了半拍。"],
        ["系統", "散場後，他滿頭大汗地跑回後台。"],
        ["亞特", "妳有沒有看到！他們故意的！", "happy"],
        ["{heroName}", "有。五個人一起慢，超級整齊。"],
        ["亞特", "……這是我慢得最開心的一次。", "shy"]
      ]],
      ["手還在抖嗎？", [
        ["系統", "亞特把手伸到她面前，還是在抖。"],
        ["亞特", "在抖。可是今天，有五個人一起抖。", "happy"],
        ["系統", "{heroName}握住他的手，一直握到工作人員來敲門。", "", "L"],
        ["系統", "{heroName}跟他用力擊了一個掌，聲音很響。", "", "F"],
        ["亞特", "我去了！妳的位子在第三區，我挑的！", "happy"],
        ["系統", "燈亮起來的時候，台下坐滿了人。亞特往第三區看了一眼，笑得和平常一樣亮。"],
        ["系統", "散場後，他跑回後台，一把抱住她，抱了很久。", "", "L"],
        ["亞特", "再五分鐘就好。今天，真的好開心。", "shy", "L"],
        ["系統", "散場後，他傳來一張五個人的合照。大家都在笑，只有亞特的眼睛是紅的。", "", "F"],
        ["{heroName}", "你哭了？", "", "F"],
        ["亞特", "是汗！眼睛流的汗！", "shy", "F"]
      ]]
    ] },
  shot: { t: "帽子給妳", bg: "street", at: "他拿下自己的帽子，戴到她頭上，把帽簷壓低。", l: [
      ["系統", "公開交往以後，狗仔還是常常跟在兩個人後面。", "", "U"],
      ["系統", "下午，咖啡廳外面。亞特戴著帽子和口罩，手裡提著打包的第三份蛋糕。"],
      ["{heroName}", "你不是已經吃兩份了嗎？"],
      ["亞特", "女朋友推薦的，要支持到底！", "disguise"],
      ["{heroName}", "我只說「還不錯」。"],
      ["系統", "中午吃完蛋糕，她拍了一張照片傳到社群，也只寫了三個字：「還不錯。」"],
      ["亞特", "「還不錯」就值得三份！", "disguise"],
      ["系統", "對街傳來很輕的一聲，喀擦。"],
      ["{heroName}", "……你有聽到嗎？"],
      ["系統", "亞特沒有回頭。他往前走了半步，剛好站在她和對街的中間。"],
      ["亞特", "有。不要看那邊，看我就好。", "disguise"],
      ["系統", "他拿下自己的帽子，戴到她頭上，把帽簷壓低。"],
      ["{heroName}", "那你怎麼辦？大家會認出你。", "", "H"],
      ["亞特", "他們本來就認得我。不要讓他們認得妳，就好。", "serious", "H"],
      ["{heroName}", "大家早就知道我們在交往了啊。", "", "U"],
      ["亞特", "我知道。可是妳只是出來吃蛋糕，不用連這個都給大家看。", "serious", "U"],
      ["系統", "一台黑色的車開走了。亞特看著車子轉過路口，才慢慢呼出一口氣。"]
    ], p: [
      ["你的手在抖。", [
        ["亞特", "……被妳發現了。", "sheepish"],
        ["{heroName}", "你也會怕？"],
        ["亞特", "怕啊。可是我站在前面，妳就看不到了。……結果還是看到了。", "sheepish"],
        ["系統", "隔天，照片上了新聞。沒有拍到她的臉，可是亞特手上的蛋糕盒，和她中午傳的照片，是同一家店。不到半天，她的名字就被寫在留言裡。", "", "H"],
        ["系統", "隔天，照片上了新聞。兩個人又上了頭條。這一次，連她常去的咖啡廳都被拍出來了。", "", "U"]
      ]],
      ["蛋糕還在嗎？", [
        ["系統", "亞特打開盒子。蛋糕已經倒向一邊，草莓掉在角落。"],
        ["亞特", "……它受傷了。", "brave"],
        ["{heroName}", "味道一樣的。回去一起吃吧。"],
        ["亞特", "好。那，帽子妳先不要還我。", "serious"],
        ["系統", "隔天，照片上了新聞。沒有拍到她的臉，可是亞特手上的蛋糕盒，和她中午傳的照片，是同一家店。不到半天，她的名字就被寫在留言裡。", "", "H"],
        ["系統", "隔天，照片上了新聞。兩個人又上了頭條。這一次，連她常去的咖啡廳都被拍出來了。", "", "U"]
      ]]
    ] },
  mail: { t: "沒有署名的信", bg: "home", fx: "night", at: "", l: [
      ["系統", "上了頭條以後，過了幾個星期，新聞慢慢安靜了。{heroName}的手機卻沒有。"],
      ["陌生帳號", "離他遠一點。"],
      ["陌生帳號", "妳配不上他。"],
      ["系統", "她把訊息關掉。桌上還有一封信，是公司今天轉交的，上面沒有寄件人。"],
      ["系統", "裡面是那張咖啡廳外面的照片。她的臉，被人用黑筆塗掉了。"],
      ["{heroName}", "……已經是第三封了。"],
      ["系統", "手機又亮了。她嚇了一跳，才看清楚上面的名字。"],
      ["📱 亞特", "{heroName}！妳在做什麼！"],
      ["{heroName}", "沒有啊，準備要睡了。"],
      ["📱 亞特", "才八點耶。"],
      ["{heroName}", "……今天比較累。"],
      ["📱 亞特", "那我帶布丁過去？五分鐘就走！"],
      ["{heroName}", "不用啦，你明天不是要彩排演唱會嗎？早點休息。"],
      ["系統", "電話那頭停了一下。"],
      ["📱 亞特", "好。……那妳把門鎖好，要吃飯喔。"],
      ["系統", "掛掉電話以後，她把信放進抽屜。裡面還有另外兩封。"]
    ], p: [

    ] },
  talk: { t: "三封信", bg: "x_lounge", at: "我每天都跟妳說，我今天吃了什麼。結果妳發生這麼大的事，卻沒有跟我說。", l: [
      ["系統", "幾天後，公司休息室。亞特推開門，手裡拿著兩杯飲料。"],
      ["亞特", "送外送！妳已經九天沒有跟我見面了！", "happy"],
      ["{heroName}", "你還有在數喔。"],
      ["亞特", "我數拍子很慢，數日子很快。"],
      ["系統", "{heroName}把一個信封往包包裡塞。塞得太急，信封掉到了地上。"],
      ["系統", "亞特彎腰撿起來。他看到那張照片，也看到了被塗黑的地方。"],
      ["系統", "他臉上的笑，一點一點不見了。"],
      ["亞特", "……這是第幾封？", "serious"],
      ["{heroName}", "第三封。"],
      ["亞特", "所以妳說累，說要早睡，是因為這個？", "sad"],
      ["{heroName}", "你在準備演唱會。我不想讓你分心。"],
      ["亞特", "我每天都跟妳說，我今天吃了什麼。結果妳發生這麼大的事，卻沒有跟我說。", "sad"],
      ["{heroName}", "……對不起。"],
      ["亞特", "不是妳要說對不起。", "serious"],
      ["亞特", "走，我們先去找公司。一封都不要丟，訊息也不要刪。", "serious"],
      ["系統", "那天下午，公司把信和訊息全部留了下來，交給律師，也報了警。從那天起，她上下班都有人陪。"],
      ["系統", "事情都處理好，天已經黑了。兩杯飲料還放在桌上，冰塊全部融化了。"],
      ["亞特", "飲料不冰了。我再去買。", "sad"],
      ["{heroName}", "不用啦，這樣也很好喝。"],
      ["系統", "亞特在她旁邊坐下來，好一會兒沒有說話。"],
      ["{heroName}", "你今天好安靜。"],
      ["亞特", "……妳收到第一封的那天，我在做什麼？", "sad"],
      ["{heroName}", "你在傳宵夜的照片給我。"],
      ["亞特", "是加了兩顆蛋的那碗麵。妳還回我，「看起來好好吃」。", "sad"],
      ["{heroName}", "真的看起來好好吃啊。"],
      ["系統", "亞特笑了一下，眼睛卻紅紅的。他把手伸過來，牽住了她。"],
      ["亞特", "以後這種事，也要跟我說。要排在宵夜的前面。", "serious"],
      ["{heroName}", "……好。排第一個。"]
    ], p: [
      ["那你會怕的事，也要跟我說。", [
        ["系統", "亞特想了很久。"],
        ["亞特", "我怕妳覺得，跟我在一起很累。", "sad"],
        ["{heroName}", "信很累。你不會。"],
        ["亞特", "……那我可以再坐一下嗎？", "shy"],
        ["系統", "兩杯不冰的飲料，兩個人喝了好久。"]
      ]],
      ["今天可以陪我回家嗎？", [
        ["亞特", "可以！我還可以幫妳檢查門鎖！", "happy"],
        ["系統", "他真的檢查了三次。回去以前，還在那個抽屜上貼了一張紙條。"],
        ["系統", "「這裡以後只能放好東西。」字歪歪的，下面畫了一根香蕉。"],
        ["{heroName}", "你沒有寫名字耶。"],
        ["亞特", "啊！等一下，我補上去！", "sheepish"]
      ]]
    ] },
  ticket: { t: "有寫名字的信", bg: "x_backstage", at: "", l: [
      ["系統", "過了一陣子，離亞特的演唱會只剩下一個星期。{heroName}帶著宵夜，到後台看他彩排。"],
      ["亞特", "妳來了！我今天只忘了兩次詞！", "happy"],
      ["{heroName}", "昨天不是忘了五次？"],
      ["亞特", "對啊！進步超多！", "happy"],
      ["系統", "他吃了兩口麵，又把筷子放下來，從背包裡拿出一個信封。"],
      ["系統", "{heroName}看到信封，手輕輕縮了一下。"],
      ["亞特", "這個有寫名字！妳看！", "sheepish"],
      ["系統", "信封上的字歪歪的，還寫得很大。「給{heroName}。亞特寄的。是亞特喔。」"],
      ["{heroName}", "……你寫了兩次。"],
      ["亞特", "怕妳嚇到。"],
      ["系統", "裡面是一張門票。亞特的演唱會，搖滾區，第一排。"],
      ["{heroName}", "第一排？不是第三區嗎？"],
      ["亞特", "第三區太遠了。這次，我想一低頭就看到妳。", "shy"],
      ["亞特", "而且那天，我要……"],
      ["系統", "他說到一半，忽然用兩隻手摀住自己的嘴巴。"],
      ["{heroName}", "你要什麼？"],
      ["亞特", "要、要唱歌！我要唱歌！", "sheepish"],
      ["{heroName}", "演唱會，當然要唱歌啊。"],
      ["亞特", "……那，如果有一天，我想跟大家說，妳是我女朋友。妳會不會不喜歡？", "serious", "H"],
      ["{heroName}", "不會啊。我也不想一直躲了。怎麼突然問這個？", "", "H"],
      ["亞特", "沒有！隨便問問！", "sheepish", "H"]
    ], p: [
      ["你是不是有事情瞞著我？", [
        ["亞特", "沒有！", "sheepish"],
        ["系統", "他回答得太快，旁邊的工作人員都轉過頭來。"],
        ["亞特", "……有。可是現在不能說。", "shy"],
        ["{heroName}", "好吧，那我等那天。"],
        ["亞特", "妳要穿漂亮一點喔！……啊，我又說太多了！", "sheepish"]
      ]],
      ["好，我一定會去。", [
        ["亞特", "那妳要穿漂亮一點！……我是說，妳平常就很漂亮！", "happy"],
        ["{heroName}", "為什麼要特別穿漂亮？"],
        ["亞特", "……啊，我要回去彩排了！", "sheepish"],
        ["系統", "他跑了三步，又跑回來，把剩下的麵一起端走了。"]
      ]]
    ] },
  show: { t: "第一排", bg: "y_concert", fit: "stage", at: "燈光落下來。亞特低下頭，輕輕地吻了她。", l: [
      ["系統", "演唱會當天。{heroName}坐在搖滾區第一排，近到看得見他鞋帶上的亮片。"],
      ["系統", "她穿著夜空色的禮服，頭髮上別著小小的星星和月亮。是亞特拜託她穿漂亮一點的，可是他怎麼樣都不肯說為什麼。"],
      ["亞特", "大家今天開心嗎！！", "happy"],
      ["系統", "全場一起大喊。唱到第三首，亞特跑過她的面前，偷偷眨了一下眼睛，然後就忘了下一句歌詞。"],
      ["系統", "最後一首歌之前，音樂停了。亞特走到舞台的最前面。"],
      ["亞特", "有一件事，我藏了很久。今天，我不想藏了。", "serious", "H"],
      ["亞特", "我有女朋友。", "serious", "H"],
      ["系統", "場館裡忽然好安靜。接著，到處都是說話的聲音。", "", "H"],
      ["亞特", "我有女朋友。這件事，大家都知道了。", "serious", "U"],
      ["亞特", "可是有一句話，我一直沒有好好說。", "serious", "U"],
      ["系統", "{heroName}手上的手燈，停在半空中。他沒有跟她說過，今天要說這些。"],
      ["亞特", "前陣子，有人因為我，對她說了很過分的話。她怕我擔心，一個人忍了好久。", "serious"],
      ["亞特", "大家可以生我的氣，可以不喜歡這件事。可是，請不要傷害她。", "serious"],
      ["系統", "他的聲音有一點抖，可是沒有停下來。"],
      ["亞特", "她是我女朋友。我會保護她。", "serious"],
      ["系統", "說完，他在舞台邊蹲下來，向第一排伸出手。"],
      ["系統", "他把麥克風拿開，小聲地跟她說話。"],
      ["亞特", "不想上來也沒關係。妳揮揮手，我就當作在跟觀眾打招呼，繼續唱歌。", "shy"],
      ["系統", "{heroName}看著他。過了幾秒，她站了起來，握住那隻手。工作人員扶著她，一步一步走上舞台。"],
      ["亞特", "……妳真的上來了。", "shy"],
      ["{heroName}", "你怎麼都沒有先跟我說？"],
      ["亞特", "因為先說的話，我怕我會先哭。", "sheepish"],
      ["{heroName}", "你的手好冰。"],
      ["亞特", "我緊張啊！三萬個人耶！", "sheepish"],
      ["系統", "他又把麥克風拿得更遠，用只有她聽得到的聲音問。"],
      ["亞特", "我可以親妳嗎？", "shy"],
      ["{heroName}", "……可以。"],
      ["系統", "燈光落下來。亞特低下頭，輕輕地吻了她。"],
      ["系統", "安靜了一秒。然後，整個場館都是尖叫聲。"],
      ["系統", "第一排有一個女孩哭得滿臉都是眼淚，卻把手燈舉得最高。「你要對她好一點！！」"]
    ], p: [
      ["我也會保護你。", [
        ["系統", "麥克風沒有拿得很遠。這一句，全場都聽到了。"],
        ["亞特", "……妳怎麼可以比我帥。", "shy"],
        ["系統", "全場都笑了。亞特把臉藏到麥克風後面，過了好久才抬起頭。"],
        ["亞特", "最後一首！這首一定不會忘詞！", "happy"],
        ["系統", "第二句，他就忘了。三萬個人一起幫他唱完。"]
      ]],
      ["快去唱歌，大家在等你。", [
        ["亞特", "等一下。再牽五秒。", "shy"],
        ["系統", "觀眾開始幫他倒數。五、四、三、二、一。"],
        ["亞特", "你們數太快了！！", "frown"],
        ["系統", "全場都笑了。亞特牽著她數到五，才慢慢放開手。"],
        ["系統", "最後一首歌，亞特第二句就忘了。三萬個人一起幫他唱完。"]
      ]]
    ] },
  after: { t: "不撤回", bg: "x_backstage", fit: "stage", at: "", l: [
      ["系統", "散場後的後台。亞特的手機在桌上一直震動，慢慢震到了桌子邊緣。"],
      ["{heroName}", "它要掉下去了。"],
      ["亞特", "讓它冷靜一下。", "brave"],
      ["系統", "他沒有看手機，先蹲到她面前，抬頭看著她。"],
      ["亞特", "妳還好嗎？有沒有嚇到？腳有沒有軟？", "sad"],
      ["{heroName}", "有一點怕。可是，很開心。"],
      ["亞特", "……那就好。我的腳，從剛才就是軟的。", "sheepish"],
      ["系統", "手機終於掉了下去。亞特撿起來，看了一眼。"],
      ["亞特", "經紀人說，現在改口說是表演，還來得及。"],
      ["{heroName}", "那你要怎麼回？"],
      ["系統", "亞特打了幾個字，按下送出，把手機轉過來給她看。"],
      ["系統", "「不撤回。」後面，沒有香蕉。"],
      ["亞特", "以前我想傳的話，最後都變成貼圖。", "sad"],
      ["亞特", "這一次，我不想撤回。"],
      ["系統", "過了一會兒，經紀人回了三個字：「知道了。」又過了一會兒：「蛋糕在冰箱。」"]
    ], p: [
      ["下次，我還要坐第一排。", [
        ["亞特", "永久保留！位子上會寫妳的名字！", "happy"],
        ["{heroName}", "可是你看到我，就會忘詞。"],
        ["亞特", "那就讓大家一起唱！今天不是很好聽嗎？", "happy"],
        ["系統", "後來，公司對寄信的人提出了告訴。再也沒有新的信寄來了。"],
        ["系統", "那個抽屜現在放的，是一張第一排的票根。"]
      ]],
      ["那我們去吃蛋糕吧。", [
        ["亞特", "走！這次不打包，坐在店裡吃！", "happy"],
        ["{heroName}", "帽子呢？"],
        ["系統", "亞特拿起帽子，想了想，又放回桌上。"],
        ["亞特", "今天不用。", "happy"],
        ["系統", "後來，公司對寄信的人提出了告訴。再也沒有新的信寄來了。"],
        ["系統", "那個抽屜現在放的，是一張第一排的票根。"]
      ]]
    ] }
};
const H = (t) => SY_DEBUG.heroText(t), log = () => (Array.isArray(state.yateStory) ? state.yateStory : []);
const lines = (l, v, fit) => l.filter((x) => !x[3] || x[3] === { p: "L", f: "F", h: "H", u: "U" }[v]).map(([s, t, f]) => ({ speaker: s, text: H(t), ...(f ? { face: f } : {}), ...(fit ? { fit } : {}) }));
const src = (k) => (CG[k] ? `assets/${CG[k]}.jpg` : "");
const body = (k, v) => { const e = STORY[k]; return SY_DEBUG.cgFrom(src(k) ? { src: src(k), from: H(e.at) } : null, lines(e.l, v, e.fit), e.bg); };
const picks = (k, v, fx) => STORY[k].p.map(([text, r]) => ({ text, effects: {}, affection: {}, after: lines(r, v, STORY[k].fit), onPick: () => { if (fx) fx(); return ""; } }));

const behind = (w, at) => w > at + 12;   // 進度晚很多的存檔：間隔縮短，結局前才演得完
function due() {   // 這一週要演第幾段（受傷事件只在第 91～94 週；沒演到受傷的舊存檔，第 95 週以後直接開始）；沒有就回傳 -1
  const L = log(), n = L.length, j = state.injury, w = state.week;
  if (state.ended || w > state.maxWeeks || n >= START.length || w < START[n] || (n && w - L[n - 1].w < (behind(w, START[n]) ? 3 : GAP))) return -1;
  if (window.TripStory && TripStory.away(w - 1)) return -1;   // 剛從國外回來，順延一週
  if ((j ? !j.e || w <= j.e : w <= 94) || !Celebs.hasContact(ME) || !Celebs.stepDone(ME, 3)) return -1;
  return InjuryEvent.busy(w) && w < START[n] + LATE ? -1 : n;
}
const sceneNight = (on) => document.getElementById("loc-screen").classList.toggle("fx-night", on);
function scene(k, v, npc, P, done) {
  if (window.ReadSkip) ReadSkip.stop();
  enterScene(STORY[k].bg, npc, "scene", null); sceneNight(STORY[k].fx === "night"); locState.title = `${PUB.some((x) => x.includes(k)) ? "🎫" : "⭐"} ${STORY[k].t}`; locRender();
  showDialogue(body(k, v), P, () => { sceneNight(false); if (locState.open) locLeave(); done(); }, { npc, hideFx: true });
}
function play(n, done) {
  const k = STEPS[n], v = Birthdays.dating(ME) ? "p" : "f", a = Celebs.C().aff;
  const fin = () => { state.yateStory = [...log(), { w: state.week, v }]; renderTopBar(); saveGame(false); done(); };
  scene(k, v, ME, picks(k, v, () => { applyEffects({ stress: -6 }, {}); a[ME] = Math.min(100, (a[ME] || 0) + 4); }), () => (k === "seat" ? scene("ike", v, null, null, fin) : fin()));
}
// 要演的那一週，其他小故事順延（和拍戲受傷共用同一個訊號）
const _due = window.hurtDue;
window.hurtDue = () => _due() || due() >= 0;
const _aw = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  return _aw.call(this, cgs, encs, dates, () => { const n = _due() ? -1 : due(); if (n < 0) done(); else play(n, done); });
};

/* ---------- 續篇：這次，我不藏了 ---------- */
const PUB_START = [122, 126, 129], PUB = [["shot"], ["mail", "talk"], ["ticket", "show", "after"]], PUB_CG = { shot: "shot", mail: "talk", show: "show" };
const plog = () => (Array.isArray(state.yatePub) ? state.yatePub : []), sc = () => (state.scandal = state.scandal || { last: 0, log: [], pub: null, sight: 0 });
function pubDue() {
  const L = plog(), n = L.length, w = state.week, s = log();
  if (state.ended || w > state.maxWeeks || n >= PUB.length || s.length < STEPS.length || !Birthdays.dating(ME) || w < PUB_START[n]) return -1;
  if (window.TripStory && TripStory.away(w - 1)) return -1;
  const late = behind(w, PUB_START[n]); if (w - (n ? L[n - 1].w + (late ? 2 : 3) : s[s.length - 1].w + (late ? 2 : 4)) < 0) return -1;
  return InjuryEvent.busy(w) && w < PUB_START[n] + LATE ? -1 : n;
}
const FANS = {
  shot: { h: ["等一下，她中午傳的蛋糕，是同一家店耶！！", "只是朋友吃蛋糕吧，大家冷靜", "他把帽子給她戴耶……", "不管是誰，請不要去打擾人家"], u: ["拍情侶約會有什麼好拍的", "他把帽子給她戴，好溫柔", "連店名都拍出來，太過分了吧", "請給他們一點空間"] },
  show: ["我在現場！！我哭到隱形眼鏡掉了", "唱到一半忘詞，原來是因為她坐在那裡", "失戀了，可是我有大聲幫他唱完", "寫那些信的人，請你停下來", "他伸手的時候手在抖，我就投降了", "請你們好好在一起！！"]
};
const PALS = { jiangYiChen: "第一排永久保留！！！", linMoLi: "我在第五排哭到旁邊的人遞衛生紙給我 😭", aBao: "這次全世界的記者都拍到了，只有我忘了按快門。因為我在哭。", yeZhiXia: "很勇敢。你們兩個都是。", luChengQian: "恭喜。蛋糕記得留一塊給我。", shenYao: "他忘詞兩次。……不過，那首歌很好聽。", guTingYu: "公司會站在妳這邊。好好休息。" };
function pubPost(n, v) {
  if (n === 0) { sc().last = state.week; Social.add({ kind: "own", text: "還不錯。🍰", cm: Social.comments(["求店名！", "妳說還不錯，那一定很好吃", "我也要去吃！"], {}) }); Social.add({ kind: "news", text: v === "h" ? `【獨家】頂流偶像亞特咖啡廳外約會！網友比對蛋糕店家，對方疑似${state.heroName}！` : `【直擊】亞特與${state.heroName}甜蜜約會！連外帶三份蛋糕都拍到了！`, cm: Social.comments(FANS.shot[v], {}) }); }
  if (n !== 2) return;
  const c = sc(); c.pub = ME; c.sight = state.week; if (v === "h") Social.s().bounce = 8;
  Social.grow(v === "h" ? -4 : 3);
  Social.add({ kind: "news", text: v === "h" ? `頂流偶像亞特演唱會公開戀情！台上親吻女友${state.heroName}，三萬人見證！` : `亞特演唱會告白女友${state.heroName}！台上一吻，三萬人見證！`, cm: Social.comments(FANS.show, {}) });
  Social.add({ kind: "own", text: "第一排的風景很好。謝謝大家幫他把歌唱完。我們會好好的。", cm: Social.comments(["要幸福喔！！", "妳站起來的那一刻，我也跟著站起來了", "以後換我們保護你們兩個"], {}, Object.entries(PALS).filter(([k]) => Social.metAny(k))) });
}
/* 親吻之後：社群洗版 → 新聞號外 → 回到後台 */
function pubFeed(v, done) {
  const m = document.createElement("div"); m.className = "aw-modal"; m.id = "yp-feed"; m.style.cssText = "z-index:131;background:#1b1220";
  const tags = [[v === "h" ? "#亞特公開戀情" : "#亞特演唱會告白", "爆"], ["#第一排的女朋友", "熱"], [`#${state.heroName}`, "熱"], ["#你要對她好一點", "新"]];
  const cm = Social.comments(FANS.show, {}), pic = src("show") || ASSETS.backgrounds.y_concert.src;
  m.innerHTML = `<style>#yp-feed .aw-box{background:#fff7f8;border-color:#f0a9b8;padding:14px;color:#5a3a40}#yp-feed h3{font-size:19px;margin:0 0 8px}#yp-feed .tg{display:flex;justify-content:space-between;align-items:center;padding:6px 4px;border-bottom:1px solid #f7dde2;font-size:15px;font-weight:700}#yp-feed .tg em{font-style:normal;font-size:12px;color:#fff;background:#eb4d67;border-radius:7px;padding:1px 7px}#yp-feed .ps{background:#fff;border-radius:16px;padding:10px 12px;margin-top:10px}#yp-feed .ps img{display:block;width:100%;height:27dvh;max-height:280px;object-fit:cover;object-position:50% 24%;border-radius:12px;margin:8px 0}#yp-feed .ps small{color:#94705d}#yp-feed li{font-size:14px;line-height:1.5;padding:3px 0;opacity:0;animation:ypin .35s forwards}#yp-feed ul{list-style:none;margin:6px 0 0;padding:0}@keyframes ypin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}</style>
    <div class="aw-box"><h3>🔥 現在大家都在說</h3>${tags.map(([t, k], i) => `<div class="tg"><span>${i + 1}　${t}</span><em>${k}</em></div>`).join("")}
    <div class="ps"><b>${cm[0].n}</b> <small>・剛剛</small><div>我的手一直抖，可是我拍到了！！！</div><img src="${pic}" alt=""><small>❤️ 28.6 萬　💬 4.1 萬　🔁 9.7 萬</small><ul>${cm.slice(1).map((c, i) => `<li style="animation-delay:${(0.5 + i * 0.45).toFixed(2)}s"><b>${c.n}</b>　${c.t}</li>`).join("")}</ul></div>
    <div class="aw-actions"><button>看新聞頭條 ▶</button></div></div>`;
  m.querySelector("button").onclick = () => { m.remove(); pubPaper(v, done); }; document.body.appendChild(m); if (window.playSfx) window.playSfx("msg");
}
// 咖啡廳外被拍到的隔天：《明星日報》頭條（還沒公開時，她的臉打上馬賽克）
function shotPaper(v, done) {
  const m = document.createElement("div"), h = state.heroName, u = v === "u"; m.className = "aw-modal"; m.id = "yp-shot"; m.style.cssText = "z-index:131;background:#1b1220";
  m.innerHTML = `<div class="aw-box">${StarNews.renderNewspaper({ section: "娛樂頭條", headline1: u ? "亞特約會又被拍！" : "頂流偶像亞特戀情曝光？", headline2: u ? `與女友${h}同遊咖啡廳` : "咖啡廳外・親手替她戴帽子", bannerTitle: u ? "蛋糕約會" : "神秘女子是誰", bannerSub: u ? "外帶三份蛋糕" : "網友比對蛋糕", nominees: [],
    article: u ? `偶像亞特公開戀情後，日前與女友${h}在咖啡廳外約會，再度被本報直擊。亞特手裡提著打包的蛋糕，發現鏡頭後，馬上拿下自己的帽子替${h}戴上，還站到她的前面擋住鏡頭。店家的名字也跟著曝光，許多網友留言，希望大家給兩人一點空間。`
      : `偶像亞特日前被拍到與一名女子在咖啡廳外約會。亞特發現鏡頭後，馬上拿下自己的帽子替對方戴上，還站到她的前面擋住鏡頭。照片沒有拍到女子的臉，不過網友發現，藝人${h}當天中午才分享過同一家店的蛋糕。截稿前，雙方公司都沒有回應。`, note: u ? "💬 網友：「連店名都拍出來，太過分了吧。」" : "💬 網友：「她中午傳的蛋糕，是同一家店耶！」" })}<div class="aw-actions"><button>收起報紙 ▶</button></div></div>`;
  m.querySelector(".sp-col").innerHTML = `<figure style="margin:0"><img src="${u ? src("shot") : "assets/news_at_cafe.jpg"}" alt="" style="display:block;width:100%;height:200px;object-fit:cover;object-position:${u ? "60% 40%" : "62% 50%"};border:1px solid #8d8298"><figcaption style="font-size:11px;line-height:1.5;margin-top:3px;color:#4a4052">▲ ${u ? "亞特替女友戴上帽子。" : "亞特與神秘女子。"}</figcaption></figure><div style="border:1px solid #8d8298;background:#f3ecf5;padding:6px 8px;font-size:12px;line-height:1.6;color:#2b2430"><b>現場直擊</b><br>地點：咖啡廳外<br>手上：打包的蛋糕</div>`;
  m.querySelector("button").onclick = () => { m.remove(); done(); }; document.body.appendChild(m); if (window.playSfx) window.playSfx("news");
}
function pubPaper(v, done) {
  const m = document.createElement("div"), h = state.heroName; m.className = "aw-modal"; m.id = "yp-paper"; m.style.cssText = "z-index:131;background:#1b1220";
  m.innerHTML = `<div class="aw-box">${StarNews.renderNewspaper({ section: "號外", headline1: v === "h" ? "亞特演唱會公開戀情！" : "亞特演唱會深情告白！", headline2: "台上親吻女友・三萬人見證", bannerTitle: v === "h" ? "這次我不藏了" : "最重要的人", bannerSub: "全場尖叫", nominees: [],
    article: `頂流偶像亞特今晚在演唱會尾聲，${v === "h" ? "當著三萬名觀眾的面公開戀情" : "當著三萬名觀眾的面向女友告白"}。他走到第一排伸出手，邀請女友${h}上台，兩人在燈光下輕輕一吻，全場尖叫聲久久不散。亞特說：「她是我女朋友，我會保護她。」他也請大家，不要再傷害她。`, note: "💬 第一排粉絲含淚大喊：「你要對她好一點！！」" })}<div class="aw-actions"><button>回到後台 ▶</button></div></div>`;
  m.querySelector(".sp-col").innerHTML = `<figure style="margin:0"><img src="${src("show") || ASSETS.backgrounds.y_concert.src}" alt="" style="display:block;width:100%;height:262px;object-fit:cover;object-position:52% 22%;border:1px solid #8d8298"></figure><div style="border:1px solid #8d8298;background:#f3ecf5;padding:6px 8px;font-size:12px;line-height:1.6;color:#2b2430"><b>現場速報</b><br>話題排行：第 1 名<br>觀眾：三萬人</div>`;
  m.querySelector("button").onclick = () => { m.remove(); done(); }; document.body.appendChild(m); if (window.playSfx) window.playSfx("news");
}
const AFTER_PAGE = { shot: shotPaper, show: pubFeed };   // 演完這一段接著出現的整頁畫面
function playPub(n, done) {
  const v = sc().pub === ME ? "u" : "h", a = Celebs.C().aff, L = PUB[n];
  const fin = () => { state.yatePub = [...plog(), { w: state.week, v, ...(n ? {} : { news: 1 }) }]; pubPost(n, v); renderTopBar(); saveGame(false); done(); };
  const fx = () => { applyEffects({ stress: -6 }, {}); a[ME] = Math.min(100, (a[ME] || 0) + 4); };
  const go = (i) => { if (i >= L.length) { fin(); return; } const k = L[i]; scene(k, v, k === "mail" ? null : ME, STORY[k].p.length ? picks(k, v, i === L.length - 1 ? fx : null) : null, () => (AFTER_PAGE[k] ? AFTER_PAGE[k](v, () => go(i + 1)) : go(i + 1))); };
  // 之前的版本沒有出現過頭條：收到信以前先補上
  const p0 = n === 1 && plog()[0]; if (p0 && !p0.news) { p0.news = 1; shotPaper(p0.v, () => go(0)); } else go(0);
}
{ const due0 = window.hurtDue; window.hurtDue = () => due0() || pubDue() >= 0;
  const aw = window.afterWeekSequence; window.afterWeekSequence = function (cgs, encs, dates, done) { return aw.call(this, cgs, encs, dates, () => { const n = due0() || log().some((x) => x.w === state.week) ? -1 : pubDue(); if (n < 0) done(); else playPub(n, done); }); };
  const ready = window.scandalReady; window.scandalReady = function () { const n = plog().length; return log().length >= STEPS.length && n < PUB.length && state.week <= state.maxWeeks - 9 + n * 3 && Birthdays.dating(ME) ? null : ready.apply(this, arguments); }; }

const page = StarMemoir.pages.find((x) => x.id === "love"), _list = page.list;
page.list = () => {
  const L = _list(), g = "💕 亞特"; let i = L.length; while (i > 0 && L[i - 1].group !== g) i--;
  L.splice(i || L.length, 0, ...log().map(({ w, v }, n) => { const k = STEPS[n], e = STORY[k], raw = (x) => ({ bg: STORY[x].bg, raw: () => ({ lines: body(x, v), choices: picks(x, v) }) });
    return { id: `ys_${k}`, src: src(k) || ASSETS.characters[ME], kind: src(k) ? "pic" : "who", group: g, title: `⭐ ${e.t}`, sub: `第 ${w} 週・${ASSETS.backgrounds[e.bg].label}`, play: (back) => memoirReplay("w:", ME, "", k === "seat" ? [raw(k), raw("ike")] : [raw(k)], back, e.t, `第 ${w} 週`) }; }));
  const at = L.reduce((m, x, j) => (x.group === g ? j + 1 : m), L.length);
  L.splice(at, 0, ...plog().map(({ w, v }, n) => { const ks = PUB[n], k = PUB_CG[ks.find((x) => PUB_CG[x])], e = STORY[k];
    return { id: `yp_${k}`, src: src(k) || ASSETS.characters[ME], kind: src(k) ? "pic" : "who", group: g, title: `🎫 ${e.t}`, sub: `第 ${w} 週・這次，我不藏了`, play: (back) => memoirReplay("w:", ME, "", ks.flatMap((x) => [{ bg: STORY[x].bg, fx: STORY[x].fx, raw: () => ({ lines: body(x, v), choices: STORY[x].p.length ? picks(x, v) : [] }) }, ...(AFTER_PAGE[x] ? [{ page: (next) => AFTER_PAGE[x](v, next) }] : [])]), back, e.t, `第 ${w} 週`) }; }));
  return L;
};
window.YateStory = { STORY, CG, due, play, pubDue, playPub };
})();
