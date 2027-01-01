/* =====================================================================
 * 和亞特出國旅行（交往中才有）：一趟一整週，行程鎖定，每天一段；每趟只去一次
 *   - 邀約：季節內亞特會傳訊息來約；女主也可以在見面或訊息裡主動約。婉拒沒有懲罰，季節內可以再約
 *   - 出發：答應之後最近的空週，避開頒獎典禮、生日、節日之約、約好的約會和住院；正在拍的通告順延一週
 *   - s＝當天的場景，空的就只有行程文字；換了衣服、不放立繪的場景寫在 SOLO
 *   - 台詞 [誰, 文字, 表情, 圖]；第 4 格寫 1 的行會放這一段的圖
 *   - 紀錄在 state.trips：{ sea: { w 出發週, by 誰約的, no 婉拒週, done, plan 原本的課表, go } }
 *   - 新的旅行：在 TRIPS 加一筆即可（season＝一年中的第幾週可以出發）
 * ===================================================================== */
(() => {
"use strict";
const ME = "jiangYiChen", N = "亞特", H = "{heroName}", S = "系統", TOGETHER = 4, byId = (x) => document.getElementById(x);
const bg = (k, label, src, fx) => { ASSETS.backgrounds[k] = { label, src: `assets/${src}.jpg`, fx: fx || "" }; };
bg("t_beach", "海島的沙灘", "scene_trip_beach"); bg("t_beach1", "海島的沙灘", "scene_trip_beach"); bg("t_beach2", "傍晚的沙灘", "scene_trip_beach_dusk"); bg("t_cabin", "海邊的木屋", "scene_trip_cabin"); bg("t_cabin2", "木屋的露台", "scene_trip_beach", "tripnight");
bg("t_market", "島上的市場", "scene_market"); bg("t_bay", "安靜的海灣", "scene_trip_beach");
bg("t_sakura", "櫻花老街", "scene_trip_sakura"); bg("t_sakura1", "櫻花老街", "scene_trip_sakura"); bg("t_sakura2", "櫻花老街", "scene_trip_sakura"); bg("t_creek", "櫻花盛開的小溪邊", "scene_trip_stream_sp"); bg("t_ryokan", "溫泉旅館的走廊", "scene_trip_ryokan_sp"); bg("t_tatami", "旅館的房間", "scene_trip_tatami");
bg("t_maple", "楓葉老街", "scene_trip_maple"); bg("t_stream_au", "楓葉林裡的小溪", "scene_trip_stream_au"); bg("t_ryokan_au", "溫泉旅館的走廊", "scene_trip_ryokan_au"); bg("t_tatami_au", "旅館的房間", "scene_trip_tatami_au");
bg("t_slope", "初學者雪道", "scene_trip_slope"); bg("t_snow", "雪地的木屋", "scene_trip_snowyard"); bg("t_lodge", "木屋的客廳", "scene_trip_lodge");
// 這幾個場景穿的是和服、浴衣、雪衣，和立繪的衣服不同：不放立繪
const SOLO = ["t_cabin2", "t_bay", "t_sakura2", "t_creek", "t_ryokan", "t_maple", "t_stream_au", "t_ryokan_au", "t_tatami_au", "t_slope", "t_snow", "t_lodge"], _enter = window.enterScene; window.enterScene = function (b) { const r = _enter.apply(this, arguments); byId("loc-screen").dataset.solo = SOLO.includes(b) ? "1" : ""; return r; };
{ const st = document.createElement("style"); st.textContent = `#loc-screen[data-solo="1"] #loc-portrait{display:none}#loc-screen[data-venue=tripnight] #loc-bg{filter:brightness(.4) saturate(.75) hue-rotate(12deg)}`; document.head.appendChild(st); }

const TRIPS = {
  sea: { name: "海島", icon: "🏝️", t: "不用趕時間", season: [23, 35], keep: "折起來的小島地圖", home: "t_beach", cover: "cg_at_trip_sea_dive",
    ask: ["緊急通知！我有七天假！整整七天！妳也把那個禮拜留給我，好不好？我們去看海！", [["好，我去請假！", "耶！！我現在就去買防曬！……等一下，還有好幾天耶。"], ["這次先不要", "好吧！那我先把海留著，它不會跑掉！"]]],
    me: { btn: "約他去海島玩", l: [[H, "夏天到了，我們去海島玩，好不好？"], [N, "海！！好！！我現在就去跟經紀人請假！", "happy"], [S, "他抓起手機跑到旁邊，過了五分鐘，又跑了回來。"], [N, "……他問我要請幾天。我說七天，他喝了一口水。可是他說好！", "happy"]] },
    back: ["五點半了！妳那邊有沒有海的聲音？", [["有，我剛剛也在想", "我就知道！……糟糕，我還有三十秒，先讓我安靜想妳一下。"], ["沒有，只有車子的聲音", "那妳閉上眼睛！車子開過去的時候，有一點點像！"]]],
    days: [
      { t: "全部關掉", day: "坐船到了小島。木屋就在海邊！", s: [
        { bg: "t_beach1", cg: "cg_at_trip_sea1", l: [
          [S, "小島的木屋就在海邊。亞特拖著行李箱走在前面，走幾步就回頭看一次。"],
          [N, "快點快點！真的有海！", "happy", 1],
          [H, "剛剛在船上就看到了啊。", "", 1],
          [N, "那個是路上的海，這個是我們的海！", "happy", 1]] },
        { bg: "t_cabin", l: [
          [S, "進了房間，他的手機響了。他按掉，過了一分鐘，又響了。"],
          [H, "你到底設了幾個鬧鐘？"],
          [N, "十一個。集合、彩排、上車……平常不設會來不及。", "sheepish"],
          [S, "他在床邊坐下，把鬧鐘一個一個關掉。關到最後一個，手指停了一下。"],
          [H, "捨不得？"],
          [N, "不是。我在想，上一次全部關掉是什麼時候。"],
          [H, "想起來了嗎？"],
          [N, "……想不起來。所以，就從今天開始。", "serious"]] }] },
      { t: "跟海浪比賽", day: "在沙灘上蓋了一整天的城堡。", s: [
        { bg: "t_beach", l: [
          [S, "亞特蹲在沙灘上，蓋了一座半個人高的沙堡。"],
          [N, "完成！海島限定城堡！", "happy"],
          [H, "它好像歪歪的。"],
          [N, "它是在看海！", "happy"],
          [S, "一個海浪打上來，城堡少了一半。"],
          [N, "它怎麼可以不先講一聲！", "sad"],
          [H, "要重蓋嗎？"],
          [N, "要！這次蓋遠一點。妳當設計師，我負責搬沙！", "happy"],
          [S, "兩個人忙到太陽偏西。新的城堡比剛剛更歪，亞特卻看了很久。"],
          [H, "又在擔心海浪？"],
          [N, "沒有。我在想，今天一整天，我只做了這一件事。"],
          [H, "會不會太浪費？"],
          [N, "不會。我第一次覺得，浪費時間這麼好玩。", "shy"]] }] },
      { t: "走慢一點", day: "逛了島上小小的市場。", s: [
        { bg: "t_market", l: [
          [S, "島上的市場很小，十分鐘就能走完。亞特卻走得很快，一下子就走到了底。"],
          [H, "你在趕什麼？"],
          [N, "沒有啊，我走路本來就……"],
          [S, "他停下來，看了看自己的腳，又慢慢走回她身邊。"],
          [N, "習慣了。平常走太慢，會有人在後面推我。", "sheepish"],
          [H, "這裡沒有人推你。"],
          [N, "對耶。"],
          [S, "他牽起她的手，腳步慢了下來。走了幾步，又更慢了一點。"],
          [H, "現在有點太慢了。"],
          [N, "我在練習！專屬導航，接下來去哪裡？", "happy"]],
          p: [["再從頭走一次，這次慢慢看", [[S, "同一條路，兩個人走了一個小時。"], [N, "原來這裡有賣風鈴。我剛剛完全沒看到。", "shy"]]],
            ["那邊有椰子冰淇淋", [[N, "走！……不對，慢慢走！", "happy"], [S, "他忍了五步，第六步還是跑了起來。"]]],
            ["好熱，想回房間了", [[N, "好，那我們回去吹電風扇！"], [S, "他又看了市場一眼，才跟著轉身。"]]]] }] },
      { t: "水裡面", day: "民宿老闆帶他們去一個安靜的海灣潛水。", s: [
        { bg: "t_bay", cg: "cg_at_trip_sea_dive", l: [
          [S, "民宿老闆帶他們到一個安靜的海灣。水很淺，也很清，站在船邊就看得到魚。"],
          [N, "我準備好了！我閉氣很厲害，唱歌的人都很厲害！", "happy"],
          [H, "你已經在船上說了五分鐘了。"],
          [N, "……我在暖身。嘴巴也要暖身。", "sheepish"],
          [H, "你會怕嗎？"],
          [N, "不會！只有一點點。水裡面，不能講話耶。"],
          [H, "那我先下去等你。"],
          [S, "她滑進水裡。過了一會兒，身後傳來好大的一聲水花。"],
          [S, "海裡忽然好安靜。陽光從水面落下來，一道一道的，銀色的小魚從兩個人中間游過去。", "", 1],
          [S, "亞特睜大眼睛看著魚，又轉過來看她。他沒有笑鬧，也沒有指給她看。", "", 1],
          [S, "他只是慢慢靠近，額頭輕輕碰了碰她的額頭。", "", 1],
          [S, "他的嘴巴動了動，說了一句話。一串泡泡往上飄，什麼都聽不到。", "", 1],
          [S, "兩個人一起浮出水面，大口大口地吸氣。"],
          [H, "你剛剛在水裡說什麼？"],
          [N, "沒有啊，我在吐泡泡。", "shy"],
          [H, "你明明有說。"],
          [N, "……那妳再下去一次。我再說一次給妳看。", "sheepish"],
          [H, "上來說不行嗎？"],
          [N, "不行。在水裡，我才敢說那麼久。", "shy"]] }] },
      { t: "夕陽在那邊", day: "睡到中午，吃了兩碗冰，還認識了一隻螃蟹。", s: [
        { bg: "t_beach2", cg: "cg_at_trip_sea2", l: [
          [S, "太陽慢慢落到海面上。兩個人光著腳坐在沙灘上，鞋子放在一邊。"],
          [H, "我們今天好像什麼都沒有做。"],
          [N, "有啊！睡到中午，吃了兩碗冰，還跟一隻螃蟹講話。", "happy"],
          [H, "聽起來好忙。"],
          [N, "超忙的！", "happy"],
          [S, "笑完以後，兩個人都安靜下來。{heroName}看著海，亞特看著她。"],
          [S, "她一轉頭，才發現他靠得好近。", "", 1],
          [H, "夕陽在那邊。", "", 1],
          [N, "我知道。", "shy", 1],
          [H, "那你怎麼一直看這邊？", "", 1],
          [N, "平常見到妳，我都會先算還剩幾個小時。", "", 1],
          [N, "這幾天我都沒有算。", "serious", 1],
          [H, "那現在呢？", "", 1],
          [N, "現在也不想算。", "", 1],
          [S, "他靠過來，輕輕吻了她。再坐好的時候，天已經暗了。", "", 1],
          [N, "……啊，夕陽沒看到。", "shy"],
          [H, "明天還有。"],
          [N, "嗯。明天還有。這句話好好聽。", "shy"]] }] },
      { t: "五點半", day: "最後一晚。行李收好了，襪子少一隻。", s: [
        { bg: "t_beach2", fit: "shirt", cg: "cg_at_trip_sea4", l: [
          [S, "最後一天的傍晚，兩個人早早就走到海邊，光著腳等太陽下山。"],
          [N, "今天一定要看到夕陽！我會一直看著海，不看別的地方！", "happy"],
          [H, "真的嗎？"],
          [N, "真的！", "serious"],
          [S, "太陽碰到海面的時候，整片天空都變成了粉紅色和紫色。"],
          [S, "{heroName}一回頭，亞特已經站在她面前。海浪輕輕碰到兩個人的腳。", "", 1],
          [H, "你不是要一直看著海嗎？", "", 1],
          [N, "有啊。我看了三秒。", "", 1],
          [N, "海明年還會在。可是今天的妳，只有今天有。", "", 1],
          [S, "他輕輕捧著她的臉，低下頭，吻了她。", "", 1],
          [S, "等兩個人再看向海面，天已經暗了。"],
          [H, "那夕陽呢？"],
          [N, "……又沒看到。", "sheepish"]] },
        { bg: "t_cabin2", cg: "cg_at_trip_sea3", l: [
          [S, "行李收好了。{heroName}站在木屋的露台上，聽著外面的海浪聲。"],
          [S, "亞特走過來，從身後輕輕抱住她。她轉過頭，他的額頭就靠了過來。", "", 1],
          [H, "你不是在找襪子嗎？", "", 1],
          [N, "只找到一隻。另一隻，它想留在這裡。", "", 1],
          [H, "是你想留在這裡吧。", "", 1],
          [N, "……被發現了。", "shy", 1],
          [S, "他沒有放手，就這樣安靜了好一會兒。", "", 1],
          [N, "回去以後，鬧鐘又要全部打開了。", "", 1],
          [H, "十一個？", "", 1],
          [N, "十二個。我多設了一個，每天下午五點半。", "serious", 1],
          [H, "那是要做什麼？", "", 1],
          [N, "不做什麼。就是提醒我，停下來想妳一分鐘。", "", 1]],
          p: [["那我也設一個五點半的", [[N, "真的？那我們就會同時響！", "happy", 1], [S, "他馬上拿過她的手機，把名字打成「看海」。", "", 1]]],
            ["才一分鐘？", [[N, "那……三分鐘？五分鐘經紀人會來找我！", "sheepish", 1], [H, "好，三分鐘。", "", 1], [N, "其實，平常也都在想啦。", "shy", 1]]],
            ["你明天早上先起得來再說", [[N, "起得來！我設了……啊，我全部關掉了。", "sheepish", 1], [S, "他趕快放開手，跑進去找手機。"]]]] }] },
      { t: "折起來的小島", day: "坐船回家。口袋裡多了一張折好的地圖。", s: [
        { bg: "t_beach", l: [
          [S, "回程的船上，亞特把小島的地圖折好，收進口袋。上面有一座畫得歪歪的城堡。"],
          [S, "下船以後，他想了想，把地圖拿出來，放到她的手心裡。"],
          [S, "🗺️ {heroName}收下了「折起來的小島地圖」。"]] }] }
    ] },
  // 日本分春天（櫻花）和秋天（楓葉）：故事相同，twin＝同一趟，兩季合起來只去一次
  jp: { name: "日本", icon: "🌸", t: "專屬導航", season: [12, 18], keep: "手寫的旅行計畫本", home: "t_sakura", cover: "cg_at_trip_jp3_sp",
    ask: ["我寫了一本旅行計畫！一整本喔！目的地是日本，有櫻花、有溫泉，還有點心！要不要跟我去？", [["好！路線交給你？", "交給我！我已經練習看地圖三天了！……妳還是帶著手機好了。"], ["這次先不要", "沒關係！那我再多寫幾頁，下次更完整！"]]],
    me: { btn: "約他去日本看櫻花", l: [[H, "櫻花快開了，要不要一起去日本？"], [N, "要！！路線交給我！我來寫計畫！", "happy"], [H, "你確定？"], [N, "……我會寫得很大，這樣就不會看錯！", "sheepish"]] },
    back: ["報告導航！我剛剛從公司走到便利商店，沒有迷路！可是，有一點無聊。", [["那下次我再陪你走錯", "好！我已經在寫第二本了！第一頁先寫妳的名字！"], ["那不是就在對面嗎？", "……妳不要告訴別人，我走了二十分鐘。"]]],
    days: [
      { t: "看不懂的計畫", day: "抵達日本。櫻花剛好都開了！", s: [
        { bg: "t_sakura1", cg: "cg_at_trip_jp1_sp", l: [
          [S, "春天的小鎮，石板路兩旁都是櫻花樹。亞特翻開一本厚厚的筆記本。"],
          [N, "登登！我寫了兩個禮拜的旅行計畫！", "happy"],
          [H, "這個圈圈是什麼？", "", 1],
          [N, "旅館！", "happy", 1],
          [H, "那這個圈圈呢？", "", 1],
          [N, "車站！", "happy", 1],
          [H, "……那這一個？", "", 1],
          [S, "亞特看了很久，把本子轉了半圈，又轉回來。", "", 1],
          [N, "可能是……我那時候在吃甜甜圈。", "sheepish", 1],
          [H, "那我們現在在哪裡？"],
          [N, "在圈圈附近！", "happy"],
          [H, "要不要先去問人？"],
          [N, "不行，第一天就問人，它會很難過！", "sad"],
          [S, "他抱著計畫本往前走。走了十分鐘，兩個人又回到了原本的那棵櫻花樹下。"]] }] },
      { t: "計畫外的小溪", day: "租了和服，去找有名的大櫻花樹。", s: [
        { bg: "t_sakura2", l: [
          [S, "早上，兩個人在老街租了和服。{heroName}從試衣間走出來，亞特手上的計畫本掉到了地上。"],
          [H, "怎麼了？很奇怪嗎？"],
          [N, "沒有！就是……我忘記今天要去哪裡了。"],
          [S, "原本要去看有名的大櫻花樹。兩個人手裡拿著剛買的烤糰子，越走，路越小。"],
          [N, "這條路，計畫裡沒有。"],
          [H, "你是不是又走錯了？"],
          [N, "是路自己長出來的！"]] },
        { bg: "t_creek", cg: "cg_at_trip_jp2_sp", l: [
          [S, "轉過一個彎，眼前出現了一條小溪。粉紅色的花瓣落了滿地，一個人也沒有。"],
          [H, "哇，好漂亮！"],
          [S, "兩個人在溪邊坐了下來。亞特沒有看櫻花，一直低頭翻著計畫本。"],
          [H, "不喜歡這裡？"],
          [N, "喜歡啊。只是，我查了好多地方，想讓妳覺得很好玩。"],
          [N, "結果兩天，只成功了一個。"],
          [H, "哪一個？"],
          [N, "……吃早餐。"],
          [H, "可是我覺得這裡最漂亮。"],
          [S, "亞特闔上計畫本，抬起頭，看了她很久。一片花瓣落了下來，他也沒有發現。", "", 1],
          [N, "那就好。", "", 1],
          [N, "幸好，我走錯了。", "", 1]] },
        { bg: "t_creek", cg: "cg_at_trip_jp2b_sp", l: [
          [S, "要回去的時候，忽然起了一陣風，花瓣飛得到處都是。"],
          [S, "兩個人在溪邊的欄杆旁停了下來，誰也沒有先往前走。", "", 1],
          [N, "早上，我不是說忘記要去哪裡了嗎？", "", 1],
          [H, "嗯，計畫本還掉到地上。", "", 1],
          [N, "其實我沒有忘記。是看到妳走出來，就不想管計畫了。", "", 1],
          [H, "那大櫻花樹呢？還要去找嗎？", "", 1],
          [N, "明天再找。今天，先看妳。", "", 1]] }] },
      { t: "每一種都想要", day: "在老街的點心店站了好久。", s: [
        { bg: "t_sakura", cg: "cg_at_trip_jp6_sp", l: [
          [S, "第三天，{heroName}綁了兩條辮子，戴上米白色的帽子。亞特捧著計畫本，走在她旁邊找路。"],
          [N, "前面左轉，就到那座很有名的橋了！", "happy"],
          [S, "兩個人左轉以後，在一棵櫻花樹下停了下來。他把計畫本看了一遍，又看了一遍。", "", 1],
          [H, "前面是牆壁耶。", "", 1],
          [N, "計畫裡，沒有這面牆。", "sheepish", 1],
          [S, "{heroName}抬起頭，聞到一陣甜甜的味道，笑了出來。轉角那邊，有一間點心店。", "", 1],
          [N, "……那，先去問路？", "", 1],
          [H, "是問路，還是吃點心？", "", 1],
          [N, "都要。", "", 1]] },
        { bg: "t_sakura", l: [
          [S, "老街的點心店裡，亞特已經在玻璃櫃前面站了五分鐘。"],
          [H, "不是說好只買一種嗎？"],
          [N, "對啊，所以我很認真在選！", "serious"],
          [H, "你剛剛跟那個草莓大福說「等我一下」。"],
          [N, "它看起來等很久了嘛。", "sheepish"],
          [S, "他翻開計畫本，找到今天那一頁。"],
          [H, "那座橋呢？"],
          [N, "計畫上寫十點。現在，已經超過時間了。"],
          [H, "要用跑的嗎？"],
          [N, "……妳想去橋，還是想待在這裡？", "serious"]],
          p: [["待在這裡，我幫你選一種", [[N, "好。那橋，我把它畫掉喔。", "shy"], [S, "他畫掉了那一行，在旁邊寫上「草莓大福，好吃」。字歪歪的，還是看得懂。"]]],
            ["每一種都買，帶去橋上吃", [[N, "天才！妳是天才！", "happy"], [S, "等兩個人走到橋上，點心已經剩下一半。"]]],
            ["你昨天才說要少吃一點甜的", [[N, "……那是昨天的亞特說的。"], [S, "他跟草莓大福揮了揮手，只買了一種。"]]]] }] },
      { t: "只有一條路", day: "晚上住進有溫泉的旅館。", s: [
        { bg: "t_ryokan", cg: "cg_at_trip_jp3_sp", l: [
          [S, "泡完溫泉，兩個人都換上了浴衣。木造的走廊上，掛著一盞一盞的燈。"],
          [S, "{heroName}站在走廊邊看院子裡的夜櫻。亞特走過來，在她身旁停下。"],
          [N, "妳看！我自己走來的，沒有迷路！"],
          [H, "這裡只有一條路啊。"],
          [N, "那也算！"],
          [S, "夜風吹過來，幾片花瓣落在地板上。亞特忽然不說話了。"],
          [H, "怎麼了？"],
          [N, "沒有啊。……妳穿這樣，很好看。"],
          [S, "說完，他自己先別開了臉，耳朵很紅。"],
          [H, "你也很好看。"],
          [N, "……妳不要現在講。我忘記等一下要說什麼了。"],
          [H, "你還有準備喔？"],
          [N, "有。寫在計畫本上，第四天晚上。可是我沒有帶出來。"],
          [H, "那就不要看，直接說。"],
          [S, "亞特轉過來，往前靠近了一步。", "", 1],
          [N, "我本來想帶妳去很多很漂亮的地方。", "", 1],
          [N, "可是這幾天，我記得的，都是妳在旁邊笑我。", "", 1],
          [H, "那你下次還要迷路嗎？", "", 1],
          [N, "要。妳會跟我一起走錯嗎？", "", 1],
          [H, "會啊。", "", 1],
          [S, "他低下頭，輕輕吻了她。", "", 1]] }] },
      { t: "只寫了四個字", day: "天剛亮就出門，終於找到那棵大櫻花樹了！", s: [
        { bg: "t_sakura2", l: [
          [S, "天才剛亮，亞特就來叫{heroName}起床。昨天，兩個人又租了新的和服。"],
          [N, "今天一定要找到那棵大櫻花樹！我想到一個很厲害的辦法！"],
          [H, "什麼辦法？"],
          [N, "我們跟著牌子走。"],
          [S, "他指著路邊的牌子。上面畫著一棵樹，還有一個好大的箭頭。"],
          [H, "……這個牌子，前幾天就在這裡了吧？"],
          [N, "我那時候在看妳啊。"]] },
        { bg: "t_creek", cg: "cg_at_trip_jp7_sp", l: [
          [S, "走到路的盡頭，兩個人同時停了下來。"],
          [S, "溪的對岸，有一棵好大好大的櫻花樹，像一片粉紅色的雲。時間還太早，一個人也沒有。", "", 1],
          [H, "原來它長這樣。", "", 1],
          [S, "兩個人坐在草地上，把計畫本闔起來，放在中間。", "", 1],
          [H, "你怎麼不看？你找了好幾天耶。", "", 1],
          [N, "看過了。", "", 1],
          [H, "才一秒。", "", 1],
          [N, "一秒就夠了。剩下的時間，我想看妳。", "", 1]] },
        { bg: "t_creek", cg: "cg_at_trip_jp8_sp", l: [
          [S, "要離開的時候，忽然吹來一陣好大的風。整條路的花瓣，全都飛了起來。"],
          [S, "{heroName}站在欄杆旁，頭髮和袖子跟著風一起飛。她回過頭，笑得好開心。", "", 1],
          [H, "亞特！你看！好多花瓣！", "", 1],
          [N, "我在看。", "", 1],
          [H, "你又在看哪裡？", "", 1],
          [N, "計畫本上，這棵樹的旁邊，我只寫了四個字。", "", 1],
          [H, "哪四個字？", "", 1],
          [N, "「她會喜歡」。", "", 1],
          [H, "……嗯。我很喜歡。", "", 1]] }] },
      { t: "走慢一點的走廊", day: "什麼地方都沒有去，在旅館看了一下午的花瓣。", s: [
        { bg: "t_ryokan", cg: "cg_at_trip_jp9_sp", l: [
          [S, "在旅館待了一整天。晚上，{heroName}到走廊上吹風，過了一會兒，亞特也來了。"],
          [H, "今天走得比較久耶。又迷路了？"],
          [N, "沒有。我是故意走很慢的。"],
          [H, "為什麼？"],
          [N, "走完這條走廊，明天就是最後一天了。"],
          [S, "燈籠一盞一盞，一直亮到走廊的另一頭。"],
          [H, "那，我們停在這裡好了。"],
          [S, "{heroName}踮起腳尖。亞特彎下腰，輕輕吻了她。", "", 1],
          [S, "花瓣落在兩個人的腳邊，誰也沒有再往前走。", "", 1],
          [N, "這個，也沒有寫在計畫裡。", "", 1],
          [H, "要補上去嗎？", "", 1],
          [N, "不用。這個，我不會忘記。", "", 1]] }] },
      { t: "最後一頁", day: "最後一天。計畫本只剩下一頁空白。", s: [
        { bg: "t_tatami", l: [
          [S, "最後一天早上，亞特趴在旅館的矮桌上，翻著計畫本。"],
          [H, "前面幾乎都畫掉了耶。"],
          [N, "妳看，旁邊都有寫新的。小溪、草莓大福，還有同一棵櫻花樹，三次。", "happy"],
          [H, "那最後一頁呢？怎麼是空白的？"],
          [N, "寫到那邊的時候，我睡著了。", "sheepish"],
          [S, "他把本子推到她面前，又把筆放在旁邊。"],
          [N, "最後一天，給妳寫。今天，我跟著妳走。", "serious"]],
          p: [["寫「再去一次那條小溪」", [[N, "好！這次我知道路！", "happy"], [S, "兩個人走錯了兩次，還是走到了。"]]],
            ["寫「把沒吃到的都吃完」", [[N, "這是我看過最棒的計畫！", "happy"], [S, "他很慎重地在旁邊蓋了手印，才發現手上有紅豆。"]]],
            ["寫「睡到退房」", [[N, "妳好累喔？那妳睡，我看著時間。"], [S, "十分鐘以後，先睡著的是亞特。"]]]] },
        { bg: "t_sakura", l: [
          [S, "回家的路上，{heroName}發現封面多了一行字。「路線：亞特。導航：{heroName}。」"],
          [S, "📖 {heroName}收下了「手寫的旅行計畫本」。"]] }] }
    ] },
  jp_au: { name: "日本", icon: "🍁", t: "專屬導航", twin: "jp", season: [43, 48], keep: "手寫的旅行計畫本", home: "t_maple", cover: "cg_at_trip_jp2_au",
    ask: ["我寫了一本旅行計畫！一整本喔！目的地是日本，有楓葉、有溫泉，還有點心！要不要跟我去？", [["好！路線交給你？", "交給我！我已經練習看地圖三天了！……妳還是帶著手機好了。"], ["這次先不要", "沒關係！那我再多寫幾頁，下次更完整！"]]],
    me: { btn: "約他去日本看楓葉", l: [[H, "楓葉紅了，要不要一起去日本？"], [N, "要！！路線交給我！我來寫計畫！", "happy"], [H, "你確定？"], [N, "……我會寫得很大，這樣就不會看錯！", "sheepish"]] },
    back: ["報告導航！我剛剛從公司走到便利商店，沒有迷路！可是，有一點無聊。", [["那下次我再陪你走錯", "好！我已經在寫第二本了！第一頁先寫妳的名字！"], ["那不是就在對面嗎？", "……妳不要告訴別人，我走了二十分鐘。"]]],
    days: [
      { t: "看不懂的計畫", day: "抵達日本。楓葉剛好都紅了！", s: [
        { bg: "t_maple", cg: "cg_at_trip_jp1_au", l: [
          [S, "秋天的小鎮，石板路兩旁都是楓樹。亞特翻開一本厚厚的筆記本。"],
          [N, "登登！我寫了兩個禮拜的旅行計畫！", "happy"],
          [H, "這個圈圈是什麼？", "", 1],
          [N, "旅館！", "happy", 1],
          [H, "那這個圈圈呢？", "", 1],
          [N, "車站！", "happy", 1],
          [H, "……那這一個？", "", 1],
          [S, "亞特看了很久，把本子轉了半圈，又轉回來。", "", 1],
          [N, "可能是……我那時候在吃甜甜圈。", "sheepish", 1],
          [H, "那我們現在在哪裡？"],
          [N, "在圈圈附近！", "happy"],
          [H, "要不要先去問人？"],
          [N, "不行，第一天就問人，它會很難過！", "sad"],
          [S, "他抱著計畫本往前走。走了十分鐘，兩個人又回到了原本的那棵楓樹下。"]] }] },
      { t: "計畫外的小溪", day: "租了和服，去找有名的大楓樹。", s: [
        { bg: "t_maple", l: [
          [S, "早上，兩個人在老街租了和服。{heroName}從試衣間走出來，亞特手上的計畫本掉到了地上。"],
          [H, "怎麼了？很奇怪嗎？"],
          [N, "沒有！就是……我忘記今天要去哪裡了。"],
          [S, "原本要去看有名的大楓樹。兩個人手裡拿著剛買的烤糰子，越走，路越小。"],
          [N, "這條路，計畫裡沒有。"],
          [H, "你是不是又走錯了？"],
          [N, "是路自己長出來的！"]] },
        { bg: "t_stream_au", cg: "cg_at_trip_jp2_au", l: [
          [S, "轉過一個彎，眼前出現了一條小溪。紅色的葉子落了滿地，一個人也沒有。"],
          [H, "哇，好漂亮！"],
          [S, "兩個人在溪邊坐了下來。亞特沒有看楓葉，一直低頭翻著計畫本。"],
          [H, "不喜歡這裡？"],
          [N, "喜歡啊。只是，我查了好多地方，想讓妳覺得很好玩。"],
          [N, "結果兩天，只成功了一個。"],
          [H, "哪一個？"],
          [N, "……吃早餐。"],
          [H, "可是我覺得這裡最漂亮。"],
          [S, "亞特闔上計畫本，抬起頭，看了她很久。一片楓葉落了下來，他也沒有發現。", "", 1],
          [N, "那就好。", "", 1],
          [N, "幸好，我走錯了。", "", 1],
          [S, "風吹過來，紅色的葉子一片一片落在水面上。誰也沒有說要走。", "", 1],
          [N, "早上，我不是說忘記要去哪裡了嗎？", "", 1],
          [H, "嗯，計畫本還掉到地上。", "", 1],
          [N, "其實我沒有忘記。是看到妳走出來，就不想管計畫了。", "", 1],
          [H, "那大楓樹呢？還要去找嗎？", "", 1],
          [N, "明天再找。今天，先看妳。", "", 1]] }] },
      { t: "每一種都想要", day: "在老街的點心店站了好久。", s: [
        { bg: "t_maple", cg: "cg_at_trip_jp3_au", l: [
          [S, "老街的點心店裡，亞特已經在玻璃櫃前面站了五分鐘。", "", 1],
          [H, "不是說好只買一種嗎？", "", 1],
          [N, "對啊，所以我很認真在選！", "serious", 1],
          [H, "你剛剛跟那個栗子的說「等我一下」。", "", 1],
          [N, "它看起來等很久了嘛。", "sheepish", 1],
          [S, "他翻開計畫本，找到今天那一頁。"],
          [H, "今天本來要去哪裡？"],
          [N, "看一座很有名的橋。可是，已經超過時間了。"],
          [H, "要用跑的嗎？"],
          [N, "……妳想去橋，還是想待在這裡？", "serious"]],
          p: [["待在這裡，我幫你選一種", [[N, "好。那橋，我把它畫掉喔。", "shy"], [S, "他畫掉了那一行，在旁邊寫上「栗子，好吃」。字歪歪的，還是看得懂。"]]],
            ["每一種都買，帶去橋上吃", [[N, "天才！妳是天才！", "happy"], [S, "等兩個人走到橋上，點心已經剩下一半。"]]],
            ["你昨天才說要少吃一點甜的", [[N, "……那是昨天的亞特說的。"], [S, "他跟栗子的揮了揮手，只買了一種。"]]]] }] },
      { t: "只有一條路", day: "晚上住進有溫泉的旅館。", s: [
        { bg: "t_ryokan_au", cg: "cg_at_trip_jp4_au", l: [
          [S, "泡完溫泉，兩個人都換上了浴衣。木造的走廊上，掛著一盞一盞的燈。"],
          [S, "{heroName}站在走廊邊看院子裡的楓葉。亞特走過來，在她身旁停下。"],
          [N, "妳看！我自己走來的，沒有迷路！"],
          [H, "這裡只有一條路啊。"],
          [N, "那也算！"],
          [S, "夜風吹過來，幾片楓葉落在地板上。亞特忽然不說話了。"],
          [H, "怎麼了？"],
          [N, "沒有啊。……妳穿這樣，很好看。"],
          [S, "說完，他自己先別開了臉，耳朵很紅。"],
          [H, "你也很好看。"],
          [N, "……妳不要現在講。我忘記等一下要說什麼了。"],
          [H, "你還有準備喔？"],
          [N, "有。寫在計畫本上，第四天晚上。可是我沒有帶出來。"],
          [H, "那就不要看，直接說。"],
          [S, "亞特轉過來，往前靠近了一步。", "", 1],
          [N, "我本來想帶妳去很多很漂亮的地方。", "", 1],
          [N, "可是這幾天，我記得的，都是妳在旁邊笑我。", "", 1],
          [H, "那你下次還要迷路嗎？", "", 1],
          [N, "要。妳會跟我一起走錯嗎？", "", 1],
          [H, "會啊。", "", 1],
          [S, "他低下頭，輕輕吻了她。", "", 1]] }] },
      { day: "又去了一次點心店。老闆已經認得亞特了。", s: [] },
      { day: "什麼地方都沒有去，在旅館看了一下午的楓葉。", s: [] },
      { t: "最後一頁", day: "最後一天。計畫本只剩下一頁空白。", s: [
        { bg: "t_tatami_au", cg: "cg_at_trip_jp5_au", l: [
          [S, "最後一天早上，亞特坐在旅館的矮桌旁邊，翻著計畫本。"],
          [H, "前面幾乎都畫掉了耶。"],
          [N, "妳看，旁邊都有寫新的。小溪、栗子，還有同一棵楓樹，三次。", "happy"],
          [H, "那最後一頁呢？怎麼是空白的？"],
          [N, "寫到那邊的時候，我睡著了。", "sheepish"],
          [S, "他把本子推到她面前，又把筆放在旁邊，然後趴在桌上，抬起眼睛看著她。", "", 1],
          [N, "最後一天，給妳寫。今天，我跟著妳走。", "serious", 1]],
          p: [["寫「再去一次那條小溪」", [[N, "好！這次我知道路！", "happy"], [S, "兩個人走錯了兩次，還是走到了。"]]],
            ["寫「把沒吃到的都吃完」", [[N, "這是我看過最棒的計畫！", "happy"], [S, "他很慎重地在旁邊蓋了手印，才發現手上有紅豆。"]]],
            ["寫「睡到退房」", [[N, "妳好累喔？那妳睡，我看著時間。"], [S, "十分鐘以後，先睡著的是亞特。"]]]] },
        { bg: "t_maple", l: [
          [S, "回家的路上，{heroName}發現封面多了一行字。「路線：亞特。導航：{heroName}。」"],
          [S, "📖 {heroName}收下了「手寫的旅行計畫本」。"]] }] }
    ] },
  snow: { name: "滑雪", icon: "⛷️", t: "慢慢來", season: [49, 9], keep: "初級課程的完成證書", home: "t_snow", cover: "cg_at_trip_snow1",
    ask: ["妳喜歡雪嗎？我找到一個有雪、有壁爐，還有熱可可的地方！雖然我有點怕冷……可是我想跟妳去！", [["好！你要多帶衣服喔", "我已經在穿了！現在坐不下來！"], ["這次先不要", "好！那我先在家裡練習不怕冷！……好冷。"]]],
    me: { btn: "約他去滑雪", l: [[H, "下雪了，我們去滑雪吧？"], [N, "滑雪！我沒有滑過！可是我會跳舞，應該差不多吧！", "happy"], [H, "你不是很怕冷嗎？"], [N, "所以我會穿很多！妳到時候要認得出來是我喔！", "happy"]] },
    back: ["證書掛好了！經紀人問我這是什麼獎，我說，是今年最難拿的那個！", [["下次去考中級", "好！那妳也要去喔！陪練人員不可以換人！"], ["名字寫錯的那張？", "對！現在經紀人也叫我那個名字！都是妳害的……不對，是教練！"]]],
    days: [
      { t: "我在很裡面", day: "抵達雪地的木屋。亞特穿了六件衣服。", s: [
        { bg: "t_snow", cg: "cg_at_trip_snow1", l: [
          [S, "木屋前面積了厚厚的雪。亞特從車上下來，走路左搖右晃的。"],
          [H, "你到底穿了幾件？"],
          [N, "六件！還有兩雙襪子！"],
          [H, "你的手放不下來耶。"],
          [N, "這樣很方便啊，隨時都可以抱妳！"],
          [S, "他張開手走過來，抱住她。中間隔著好厚的外套。", "", 1],
          [H, "……我抱到的好像是棉被。", "", 1],
          [N, "裡面有我！我在很裡面！", "", 1],
          [S, "兩個人笑到站不穩，差一點一起倒進雪裡。", "", 1],
          [S, "走上木屋的門廊，他想坐下來脫鞋子，試了三次，都彎不下去。"],
          [N, "那個……可以幫我嗎？"],
          [S, "{heroName}蹲下來，替他解開鞋帶。亞特忽然安靜了。"],
          [H, "怎麼不說話了？"],
          [N, "我在想，明天要不要穿七件。"],
          [H, "為什麼？"],
          [N, "這樣，妳就會再幫我一次。"]] }] },
      { t: "才一公尺", day: "第一次上初學者雪道。", s: [
        { bg: "t_slope", cg: "cg_at_trip_snow2", l: [
          [S, "初學者的雪道很短，也很平。教練教了十分鐘，{heroName}就順順地滑到了下面。"],
          [N, "我看懂了！換我！"],
          [S, "他往前滑了一公尺，慢慢地、安靜地，坐進了雪裡。"],
          [H, "你還好嗎？", "", 1],
          [N, "我在休息。", "", 1],
          [H, "才一公尺耶。", "", 1],
          [N, "這一公尺，很累的。", "", 1],
          [S, "旁邊的小學生，一個一個滑了過去。亞特看著他們，笑得比剛剛小聲一點。", "", 1],
          [N, "我果然，又是最慢的那個。", "", 1],
          [H, "今天又沒有要上台。", "", 1],
          [N, "……對耶。", "", 1],
          [H, "起來，再坐一次。這次試試看坐遠一點。", "", 1],
          [S, "她向他伸出手。亞特看著那隻手，笑了出來。", "", 1],
          [N, "好！我的目標，兩公尺！", "", 1]] }] },
      { t: "雪人二號", day: "亞特可以滑五公尺了。院子裡多了一個雪人。", s: [
        { bg: "t_snow", l: [
          [S, "第三天，亞特已經可以滑五公尺了。兩個人捧著熱可可，坐在屋簷下休息。"],
          [H, "你的鼻子好紅。"],
          [N, "它冷。我的腳也冷。我全部都冷！"],
          [H, "那要回去了嗎？"],
          [N, "不要！冷，可是好好玩。"],
          [S, "院子裡有一個昨天堆的雪人，圍著亞特的圍巾。過了一個晚上，它歪了一邊。"],
          [N, "妳看，它也累了。"],
          [H, "你昨天說它是誰？"],
          [N, "……它是我。旁邊空的那個位子，是要留給妳的。"]],
          p: [["那現在就把我堆出來", [[N, "好！妳的我要堆漂亮一點！"], [S, "他跑來跑去找樹枝和小石頭，連鼻子的角度都調了三次。"]]],
            ["你先喝完熱可可再說", [[N, "喝完了！……啊，好燙！"], [H, "你慢一點啦。"], [N, "我怕天黑，就來不及堆妳了。"]]],
            ["太冷了，明天再堆", [[N, "好，那我先幫妳把位子留著。"], [S, "他用手指在雪地上畫了一個圈，寫上「有人坐」。"], [S, "{heroName}看著那個圈，過了一會兒，自己先站了起來。"], [H, "走吧，趁天還沒黑。"]]]] },
        { bg: "t_snow", cg: "cg_at_trip_snow3", l: [
          [S, "天色慢慢暗下來的時候，院子裡已經有兩個雪人了。", "", 1],
          [S, "一個圍著藍色圍巾，一個戴著酒紅色蝴蝶結，靠得很近。", "", 1],
          [H, "你的那個，還是歪的耶。", "", 1],
          [N, "不是歪，是它想靠過去。", "", 1],
          [S, "{heroName}把頭輕輕靠在他的肩上。亞特轉過來看她，好一會兒沒有說話。", "", 1],
          [H, "怎麼了？", "", 1],
          [N, "沒有。我在學它們，不要動。", "", 1]] }] },
      { t: "不冷了", day: "外面下著大雪，整個晚上都待在壁爐前。", s: [
        { bg: "t_lodge", cg: "cg_at_trip_snow4", l: [
          [S, "外面下著大雪。木屋裡只開著一盞小燈，壁爐裡的火靜靜地燒著。"],
          [S, "亞特抱著毯子，坐到{heroName}旁邊，把一半分給她。"],
          [H, "還冷嗎？"],
          [N, "不冷了。"],
          [H, "那你怎麼還靠這麼近？"],
          [N, "……我怕妳冷啊。"],
          [S, "{heroName}笑了，把毯子拉緊了一點。亞特把頭靠在她的肩上。", "", 1],
          [N, "今天，教練問我要不要先休息一天。", "", 1],
          [H, "你怎麼說？", "", 1],
          [N, "我說不用，我很慢，可是我會一直練。", "", 1],
          [N, "以前在練習室，我最怕聽到「再一次」。因為大家都在等我。", "", 1],
          [H, "那這幾天呢？", "", 1],
          [N, "這幾天，我每次站起來，都會先看妳在哪裡。", "", 1],
          [N, "妳每次都在對我笑，一次也沒有催我。", "", 1],
          [S, "火光照在兩個人身上。{heroName}沒有說話，在毯子底下握住了他的手。", "", 1],
          [N, "妳的手好暖。", "", 1],
          [S, "他抬起頭，慢慢靠近，輕輕吻了她。", "", "cg_at_trip_snow4b"],
          [S, "{heroName}的手，貼在他暖暖的脖子上。窗外的雪，還在一直下。", "", "cg_at_trip_snow4b"],
          [N, "……現在，真的不冷了。", "", "cg_at_trip_snow4b"],
          [H, "那，毯子可以還給我了嗎？", "", "cg_at_trip_snow4b"],
          [N, "……等一下再還。", "", "cg_at_trip_snow4b"],
          [S, "他的手輕輕托住她的頭髮，又吻了她。這一次，比剛剛久了好多。", "", "cg_at_trip_snow4c"],
          [S, "壁爐裡的火慢慢變小了。兩個人，誰也沒有發現。", "", "cg_at_trip_snow4c"]] }] },
      { day: "亞特滑了二十公尺，跌倒八次，每一次都笑著站起來。", s: [] },
      { day: "教練說，明天可以試試看從最上面滑下來。", s: [] },
      { t: "有沒有看到！", day: "最後一天早上，亞特要滑完整條雪道。", s: [
        { bg: "t_slope", cg: "cg_at_trip_snow5", l: [
          [S, "最後一天早上，亞特站在初學者雪道的最上面。他今天只穿了三件。"],
          [N, "妳在下面等我。不要走開喔！"],
          [H, "我不會走開。"],
          [S, "他滑得很慢，慢到旁邊的小學生又超過了他。可是，他一次也沒有停。"],
          [S, "到了平地，他沒有看教練，先抬起頭找她，然後朝她跑了過來。"],
          [N, "妳有沒有看到！我滑完了！全部耶！", "", 1],
          [H, "有！從第一公尺就在看！", "", 1],
          [N, "我中間有偷看妳一次！妳真的沒有走開！", "", 1],
          [S, "教練笑著遞給他一張紙。是初級課程的完成證書，上面的名字還寫錯了一個字。"],
          [N, "我有證書了！我要裱起來！"],
          [S, "他看著那張紙，眼睛亮亮的，又把紙翻到背面。"],
          [N, "可是這裡少寫了一行。「陪練人員」，要寫妳。"]],
          p: [["那我現在就簽名", [[S, "她在背面寫下名字。亞特看了很久，才小心地收進外套裡。"], [N, "好了。這樣才是真的。"]]],
            ["名字寫錯了，不換一張嗎？", [[N, "不要！換了，就不是今天這一張了！"], [S, "他把寫錯的那個字，唸得特別大聲。"]]],
            ["快點，我們要趕車了", [[N, "啊，行李！我還有六件衣服沒有收！"], [S, "他抱著證書往木屋跑，跑兩步，滑一步。"]]]] },
        { bg: "t_snow", l: [
          [S, "車子開走的時候，亞特趴在窗戶上往後看。院子裡的兩個雪人靠在一起，又更歪了一點。"],
          [S, "📜 「初級課程的完成證書」，從今天起，是兩個人一起拿到的。"]] }] }
    ] }
};

/* ---------- 紀錄與出發的日子 ---------- */
const T = () => (state.trips = state.trips && typeof state.trips === "object" ? state.trips : {}), C = () => Celebs.C(), KEYS = Object.keys(TRIPS);
const loving = () => !!C() && C().partner === ME && Birthdays.dating(ME) && Celebs.hasContact(ME);
const inSeason = (k, w) => { const y = ((w - 1) % 52) + 1, [a, b] = TRIPS[k].season; return a <= b ? y >= a && y <= b : y >= a || y <= b; };
const rec = (w) => KEYS.find((k) => T()[k] && T()[k].w === w) || null;
const festWeek = (w) => Object.values(Festivals.DAY).some((d) => Math.floor(d.doy / 7) === (w - 1) % 52);   // 聖誕節、跨年、情人節那一週留給節日之約
// 第 90 週起先等拍戲受傷的故事結束（腳傷好了、回到片場）再出國
const freeWeek = (k, w) => inSeason(k, w) && !festWeek(w) && w < state.maxWeeks && !InjuryEvent.busy(w) && !StarNews.ceremonyInstances().some((c) => c.week === w) && !InjuryEvent.inWard(w) && !(w >= 90 && !(state.injury && state.injury.e) && !(!state.injury && state.week > 94))
  && !(state.scheduledDates || []).some((p) => !p.completed && p.targetWeek === w);
function depart(k) { for (let w = state.week + 1; w <= state.week + 5; w++) if (freeWeek(k, w)) return w; return 0; }
// 現在可以約的那一趟：在一起四週以上、這趟還沒去過、手上沒有另一趟
function open() {
  if (!state || state.ended || window.MEMOIR_ON || !loving() || state.week - (C().partnerWeek ?? state.week) < TOGETHER || KEYS.some((k) => T()[k] && T()[k].w >= state.week)) return null;
  const gone = (k) => T()[k] && T()[k].w, twin = (k) => TRIPS[k].twin || KEYS.find((x) => TRIPS[x].twin === k);
  return KEYS.find((k) => !gone(k) && !gone(twin(k)) && inSeason(k, state.week + 1) && depart(k)) || null;
}
const away = (w) => !!rec(w);   // 那一週在國外
const when = (k) => `第 ${T()[k].w} 週和亞特一起去${TRIPS[k].name}，一共七天。那一週不排工作。`;
const msgs = () => C().msgs[ME] || [], waiting = () => msgs().find((m) => m.reply === "trip" && !m.back);
function book(k, by) {
  const w = depart(k); if (!w) return false; const m = waiting(); if (m) delete m.reply;
  T()[k] = { ...(T()[k] || {}), w, by }; if (window.celebToast) celebToast(`${TRIPS[k].icon} 約好了！第 ${w} 週出發去${TRIPS[k].name}`); renderPlanner(); return true;
}
const love = (n) => { const a = C().aff; if (n) a[ME] = Math.min(100, (a[ME] || 0) + n); };

/* ---------- 邀約 ---------- */
const opts = (m) => (TRIPS[m.trip] || TRIPS.sea)[m.back ? "back" : "ask"][1];
function reply(m, i) {   // 訊息裡的回覆：回傳 [女主說的, 亞特說的]
  const k = m.trip, r = opts(m)[i]; delete m.reply; if (m.back) return r;
  if (i === 0 && open() === k && book(k, "n")) return r;
  if (i === 0) return ["好，可是最近好像排不開……", "沒關係！有空的時候再告訴我，我隨時都可以出發！"];
  T()[k] = { ...(T()[k] || {}), no: state.week }; return r;
}
function phoneBtn(ch) { const k = ch === ME ? open() : null; return k && !waiting() ? `<button class="cb-topic" onclick="TripStory.phone()">${TRIPS[k].icon} ${TRIPS[k].me.btn}</button>` : ""; }
function phone() {
  const k = open(); if (!k || activeDialogueQueue || runnerState.running) return; const L = TRIPS[k].me.l; if (!book(k, "h")) return;
  L.forEach(([s, t]) => { if (s !== S) Celebs.pushMsg(ME, s === H ? "me" : "them", t, { unread: false }); }); love(2); renderTopBar(); saveGame(false); celebPanel("thread", ME);
}
function face() {   // 見面時主動約
  const k = open(); if (!k || activeDialogueQueue || locState.npc !== ME || !book(k, "h")) return;
  love(2); saveGame(false); showDialogue(rows(TRIPS[k].me.l).concat({ speaker: S, text: `${TRIPS[k].icon} ${when(k)}` }), null, () => { if (locState.open) locRender(); }, { npc: ME, hideFx: true });
}
const _row = window.interactRowHtml; window.interactRowHtml = function () {
  const r = _row.apply(this, arguments), k = locState.npc === ME ? open() : null, at = `<button onclick="locFarewell()">`;
  return k && r.includes(at) ? r.replace(at, `<button onclick="TripStory.face()">${TRIPS[k].icon} ${TRIPS[k].me.btn}</button>${at}`) : r;
};
// 週末：回國後的訊息，或是亞特來約
function messages() {
  if (!loving()) return; const gone = rec(state.week - 1);
  if (gone && T()[gone].done && !T()[gone].msg) { T()[gone].msg = 1; send(gone, true); return; }
  const m = waiting(); if (m) { if (open() !== m.trip) delete m.reply; return; }   // 季節過了還沒回：收起選項
  const k = open(), x = k && T()[k]; if (!k || Celebs.pendingReply(ME) || (x && x.no && state.week - x.no < 4) || Math.random() >= 0.5) return;
  send(k, false);
}
function send(k, back) { Celebs.pushMsg(ME, "them", TRIPS[k][back ? "back" : "ask"][0], { reply: "trip", trip: k, ...(back ? { back: 1 } : {}) }); if (window.celebToast) celebToast("💬 亞特 傳來了訊息"); if (window.playSfx) window.playSfx("msg"); }

/* ---------- 每天一段 ---------- */
const fix = (t) => SY_DEBUG.heroText(t), src = (f) => `assets/${f}.jpg`;
const FIT = { t_beach1: "shirt", t_cabin: "shirt", t_sakura1: "jacket", t_beach: "summer", t_beach2: "summer", t_market: "summer", t_sakura: "spring", t_tatami: "spring" };   // 這些場景的亞特換成旅行的衣服
const rows = (l, s) => l.map(([w, t, f, cg]) => ({ speaker: w, text: fix(t), ...(f ? { face: f } : {}), ...(s && (s.fit || FIT[s.bg]) ? { fit: s.fit || FIT[s.bg] } : {}), ...(cg && s && s.cg ? { endCg: src(typeof cg === "string" ? cg : s.cg), endCgBg: s.bg } : {}) }));
const picks = (s, fx) => (s.p || []).map(([text, r], i) => ({ text, effects: {}, affection: {}, after: rows(r, s), onPick: () => { if (fx) fx(i); return ""; } }));
function playDay(k, n, done) {
  const d = TRIPS[k].days[n], L = d.s; if (window.ReadSkip) ReadSkip.stop(); L.forEach((s) => { if (s.cg) new Image().src = src(s.cg); s.l.forEach((x) => { if (typeof x[3] === "string") new Image().src = src(x[3]); }); });
  const go = (i) => {
    if (i >= L.length) { applyEffects({ stress: -6 }, {}); love(L.some((s) => s.p) ? 0 : 2); if (n === TRIPS[k].days.length - 1) T()[k].done = 1; renderTopBar(); done(); return; }
    const s = L[i]; enterScene(s.bg, ME, "scene", null); locState.title = `${TRIPS[k].icon} ${d.t}`; locRender();
    showDialogue(rows(s.l, s), s.p ? picks(s, (c) => love([4, 2, 0][c])) : null, () => { if (locState.open) locLeave(); go(i + 1); }, { npc: ME, hideFx: true });
  };
  go(0);
}

/* ---------- 行程：出國那週七天都鎖定 ---------- */
const task = (k) => ({ id: "trip", category: "rest", name: `和亞特去${TRIPS[k || "sea"].name}`, icon: TRIPS[k || "sea"].icon, thumb: null, bg: TRIPS[k || "sea"].home, mood: "happy", effects: { stress: -8 }, affection: {}, rewardMoney: 0, costMoney: 0, desc: "一整週的假期，不排工作。" });
const view = () => (typeof viewWeek === "function" ? viewWeek() : state.week);
function lock() {
  if (!state || !Array.isArray(state.weekPlan) || !state.trips) return; const k = rec(view());
  if (k) { if (!state.weekPlan.includes("trip")) T()[k].plan = [...state.weekPlan]; state.weekPlan = Array(7).fill("trip"); return; }
  if (state.weekPlan.includes("trip")) { const P = (KEYS.map((x) => T()[x]).filter((x) => x && x.plan).pop() || {}).plan || []; state.weekPlan = state.weekPlan.map((t, i) => (t !== "trip" ? t : /^(train|gig|rest)/.test(String(P[i])) ? P[i] : "rest_home")); }
}
const TIP = (k) => `${TRIPS[k].icon} 這週和亞特去${TRIPS[k].name}，行程已經留給他了`, tip = (k) => { if (window.celebToast) celebToast(TIP(k)); };
const wrap = (n, f) => { const o = window[n]; window[n] = function (...a) { return f.call(this, o, a); }; };
wrap("findTaskById", (o, a) => (a[0] === "trip" ? task(rec(view()) || rec(state.week)) : o(...a)));
wrap("renderPlanner", (o, a) => { lock(); return o(...a); });
wrap("autoScheduleProjects", (o, a) => { const r = o(...a); lock(); return r; });
wrap("runWeek", (o, a) => {
  lock(); const k = !state.viewWeek && !runnerState.running && !activeDialogueQueue && !state.ended ? rec(state.week) : null;
  if (k && !T()[k].go) { T()[k].go = 1; (state.activeProjects || []).forEach((p) => { if (p.acceptedWeek) p.acceptedWeek += 1; }); }   // 通告順延一週，不影響殺青評價
  return o(...a);
});
wrap("assignTaskToSelectedDay", (o, a) => { const k = rec(view()); if (k) { tip(k); return; } return o(...a); });
["openMapModal", "openLocation"].forEach((n) => wrap(n, (o, a) => { const k = rec(state.week); if (k && !runnerState.running && !activeDialogueQueue) { tip(k); return; } return o(...a); }));
wrap("scheduleDatePlan", (o, [s, p]) => o(s, away(p.targetWeek ?? s.week + 1) ? { ...p, targetWeek: (p.targetWeek ?? s.week + 1) + 1 } : p));
wrap("renderInteractModal", (o, a) => { const r = o(...a), e = byId("dp-week"); if (e) [...e.options].filter((x) => away(+x.value) && e.options.length > 1).forEach((x) => x.remove()); return r; });
wrap("executeDay", (o, [idx]) => {
  const k = String(state.weekPlan[idx]) === "trip" ? rec(state.week) : null; if (!k) return o(idx);
  const t = task(k), desc = TRIPS[k].days[idx].day; applyEffects(t.effects, {}); state.bg = TRIPS[k].home; state.mood = "happy";
  const deltaStr = formatEffectsText(t.effects, 0, {}); runnerState.logs.push(`${DAYS[idx]}【${t.name}】${desc}（${deltaStr}）`);
  if (runnerState.running && TRIPS[k].days[idx].s.length) (runnerState.dateScenes = runnerState.dateScenes || []).push({ __day: (next) => playDay(k, idx, next) });
  return { idx, dayName: DAYS[idx], shown: t, deltaStr, desc };
});
wrap("renderStage", (o, a) => { if (state && !state.ended && !runnerState.running && /^t_/.test(state.bg)) state.bg = "office"; return o(...a); });
// 剛回國的那個週末，其他小故事順延；訊息先送出
wrap("hurtDue", (o) => o() || away(state.week - 1));
wrap("afterWeekSequence", (o, a) => { if (!state.ended && state.week <= state.maxWeeks) messages(); return o(...a); });

/* ---------- 回憶錄、月曆、收藏 ---------- */
const seen = () => KEYS.filter((k) => T()[k] && T()[k].done), pg = StarMemoir.pages.find((x) => x.id === "love"), _list = pg.list;
pg.list = () => {
  const L = _list(), g = "💕 亞特"; let i = L.length; while (i > 0 && L[i - 1].group !== g) i--;
  L.splice(i || L.length, 0, ...seen().map((k) => { const D = TRIPS[k], w = `第 ${T()[k].w} 週`;
    return { id: `trip_${k}`, src: src(D.cover), kind: "pic", group: g, title: `${D.icon} ${D.name}：${D.t}`, sub: `${w}・出國旅行`, play: (back) => memoirReplay("w:", ME, "", D.days.flatMap((d) => d.s).map((s) => ({ bg: s.bg, raw: () => ({ lines: rows(s.l, s), choices: picks(s) }) })), back, `${D.name}：${D.t}`, w) }; }));
  return L;
};
const plans = () => KEYS.filter((k) => T()[k] && T()[k].w).map((k) => ({ a: (T()[k].w - 1) * 7, title: `和亞特去${TRIPS[k].name}`, note: "七天" }));
window.TripStory = { TRIPS, open, book, depart, away, reply, opts, phoneBtn, phone, face, messages, plans, playDay, keeps: (ch) => (ch === ME ? seen().map((k) => TRIPS[k].keep) : []) };
})();
