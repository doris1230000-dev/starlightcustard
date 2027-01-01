/* =====================================================================
 * 女主的舞台：影迷見面會 → 個人演唱會 → 海外巡演（都由顧廷宇來提，共同段落不寫曖昧）
 *   - 提議：第 80／102／132 週起，知名度 70／100／130；演唱會要有自己發行過的歌，後一個要等前一個結束 8 週
 *   - 可以說「再準備一下」，4 週後再問一次；答應以後 4 週舉辦（巡演 3 週），每次演出都在週末
 *   - 腳受傷期間、生日、節日、入圍典禮、剛從國外回來的那一週都順延；和其他故事共用 hurtDue 讓位
 *   - 結果看魅力（見面會）或歌唱（演唱會、巡演），壓力太高會低一級：順利／很成功／全場難忘
 *   - 紀錄在 state.stage[key]：{ no, date, song, last, at:{段落:週}, end:{ w, g } }
 *   - 圖做好後把代號加進 READY；還沒有圖就用背景和立繪
 * ===================================================================== */
(() => {
"use strict";
const G = "顧廷宇", H = "{heroName}", S = "系統", SY = "沈曜", ML = "林茉莉", AB = "阿寶", ZX = "葉知夏", HAN = "韓瑞俊", YT = "亞特", STAFF = "工作人員";
const READY = ["meet", "concert", "tour"];   // 已經有圖的代號；一個階段一張：meet concert tour
const src = (k) => `assets/cg_stage_${k}.jpg`;
const bg = (k, label, f) => { ASSETS.backgrounds[k] = { label, src: `assets/${f}.jpg` }; };
bg("st_theater", "小劇場", "bg_stage"); bg("st_back", "演唱會後台", "bg_award_backstage"); bg("st_stage", "演唱會舞台", "scene_concert");
bg("st_gate", "公司門口", "bg_street"); bg("st_harbor", "海港城市", "scene_river_night"); bg("st_snow", "下雪的城市", "scene_trip_snowyard"); bg("st_arena", "海外體育場", "scene_concert");

/* ---------- 劇本：[誰, 台詞, 表情, 圖的代號, 條件]；條件 X＝見過葉知夏、J＝受過傷 ---------- */
const PLAN = {
  meet: { name: "影迷見面會", icon: "💌", week: 80, fame: 70, wait: 4, stat: "charm", tip: "魅力", lv: [90, 150], pay: [12000, 16000, 20000], fm: [3, 4, 6], fan: [6, 9, 12] },
  concert: { name: "個人演唱會", icon: "🎤", week: 102, fame: 100, wait: 4, stat: "singing", tip: "歌唱", lv: [110, 180], pay: [40000, 55000, 70000], fm: [6, 8, 10], fan: [8, 12, 16] },
  tour: { name: "海外巡演", icon: "✈️", week: 132, fame: 130, wait: 3, stat: "singing", tip: "歌唱", lv: [140, 220], pay: [80000, 100000, 120000], fm: [8, 10, 12], fan: [10, 14, 18] }
}, KEYS = Object.keys(PLAN);
const PARTS = { meet: ["show"], concert: ["prep", "show"], tour: ["leg1", "leg2", "leg3", "home"] };
const ASK = {
  meet: { t: "三百張椅子", l: [
      [S, "顧廷宇把一份企劃放到桌上。"],
      [G, "我想替妳辦一場影迷見面會。"],
      [H, "見面會？有多少人？"],
      [G, "三百人，小劇場。"],
      [H, "三百個人，都是來見我的嗎？"],
      [G, "是。不是來看表演，是想見妳。"],
      [H, "突然有點緊張。"],
      [G, "不用當成表演。和大家聊聊天就好。"],
      [H, "那我如果緊張到忘記說話呢？"],
      [G, "就喝口水，再慢慢說。"]],
    again: [
      [H, "{boss}，那三百張椅子，還在嗎？"],
      [G, "在。"],
      [S, "他從抽屜裡拿出那份企劃，放回桌上。封面一點灰塵都沒有。"]],
    yes: ["好，我想試試看。", [[S, "{heroName}拿起企劃書，封面印著「三百人的見面會」。"], [G, "那我請他們把椅子擺好。", "happy"]]],
    no: ["讓我再準備一下。", [[G, "不急。"], [H, "你不會覺得可惜嗎？"], [G, "椅子一直都在。等妳想見他們的時候，再告訴我。"]]] },
  concert: { t: "空白的歌單", l: [
      [S, "顧廷宇把一張紙放到{heroName}面前。上面只有數字，從一到二十。"],
      [H, "……印表機沒有墨水了嗎？"],
      [G, "沒有壞。是要給妳寫的。"],
      [G, "妳的個人演唱會，三千個人的場館。二十首歌，都由妳決定。"],
      [H, "真的可以全部自己選？"],
      [G, "以前的歌單，都是別人替妳排的。這一張，我想看妳自己寫。"]],
    again: [
      [S, "{heroName}走進辦公室，把那張歌單放回桌上。上面寫了好幾首，還有塗掉的痕跡。"],
      [G, "看來，不只一首。", "happy"],
      [H, "我寫著寫著，就停不下來了。"]],
    yes: ["好，我來寫！", [[S, "她拿起筆，想了很久，在第一格畫了一顆星星。"], [H, "這個是……先佔位子的。"], [G, "嗯。位子，我也會替妳留好。", "happy"]]],
    no: ["我怕寫不滿。", [[G, "那就先寫一首。"], [H, "只要一首？"], [G, "寫好了，再來找我。不急。"]]] },
  tour: { t: "三個圖釘", l: [
      [S, "辦公室的牆上多了一張地圖。顧廷宇在上面，按下了三個圖釘。"],
      [H, "這是什麼？"],
      [G, "三個城市。都有人在問，妳什麼時候去。"],
      [H, "那麼遠的地方，也有人認識我嗎？"],
      [G, "前兩場，各一萬人。最後一場在體育場，五萬人。"],
      [H, "五、五萬？！"],
      [H, "他們聽得懂我在唱什麼嗎？"],
      [G, "妳可以親自去問。"],
      [G, "公司還有工作，我不會跟去。這一次，由妳帶隊。"]],
    again: [
      [S, "牆上的地圖還在。那三個圖釘，也還在原來的地方。"],
      [H, "你沒有拔掉耶。"],
      [G, "我說過，會等妳想好。"]],
    yes: ["好，我去問問看！", [[G, "三個週末，一個週末一個城市。工作人員和行程，我會安排好。"], [H, "那我負責什麼？"], [G, "好好唱歌，還有，不要迷路。這一點，我沒有資格說別人。", "happy"]]],
    no: ["讓我再想一想。", [[G, "好。圖釘我先不拔。"], [G, "妳想好了，再告訴我。"]]] }
};
const SCENES = {
  meet_show: [
    { bg: "st_theater", t: "第三排的女生", l: [
        [S, "三百位觀眾陸續入場。{heroName}站在舞台旁邊，手裡拿著開場稿。"],
        [H, "外面真的坐滿了嗎？"],
        [STAFF, "大家都到了，準備開始囉。"],
        [S, "她走上舞台，台下響起掌聲。"],
        [H, "大家好，我是{heroName}。謝謝你們今天來。"],
        [S, "她看著觀眾席，慢慢放下手中的稿子。"],
        [H, "我準備了好多話，現在一句都想不起來。"],
        [S, "台下傳來笑聲。第三排，有一個女生舉起了手。"],
        ["第三排的女生", "那個，我可以先說嗎？"],
        [S, "{heroName}拿著麥克風走到舞台最前面，身體往前靠，聽她慢慢說。", "", "meet"],
        ["第三排的女生", "有一天很晚了，我坐末班車回家。車上的小螢幕剛好播到妳，只有十五秒。", "", "meet"],
        ["第三排的女生", "我那天本來很想哭。可是妳笑得好開心，我就跟著笑了。", "", "meet"],
        [H, "只有十五秒，妳到現在還記得？", "", "meet"],
        ["第三排的女生", "記得。所以今天，我想當面跟妳說謝謝。", "", "meet"]],
      p: [["謝謝妳告訴我。", [[H, "我一直不知道，那十五秒有人收到了。", "", "meet"], [H, "今天換我，好好聽大家說。", "", "meet"]]],
        ["那十五秒，我拍了四十次！", [[S, "全場都笑了。", "", "meet"], [H, "導演說我笑得太開心，要收一點。還好，我沒有收。", "", "meet"]]],
        ["等一下，我先喝口水。", [[S, "她喝了好大一口，眼睛還是紅的。"], [H, "好了。……不行，再一口。"], [S, "台下有人大喊：「慢慢來！」"]]]],
      tail: [[S, "接下來的時間，她和大家聊天、玩遊戲，一起拍下了合照。"]] },
    { bg: "st_theater", t: "最後一張椅子", l: [
        [S, "觀眾散場後，{heroName}坐在舞台的地板上看卡片，身邊圍了滿滿一圈。"],
        [H, "大家寫了好多話。"],
        [G, "今天辛苦了。"],
        [H, "{boss}，你剛剛坐在哪裡？我都沒有看到你。"],
        [G, "站在最後面。我的位子，讓給一位沒有買到票的觀眾了。"],
        [H, "你站了兩個小時？"],
        [G, "視野很好。只是下次，我會換一雙鞋。"],
        [H, "那你覺得，今天怎麼樣？"],
        [G, "妳後來，都沒有再看稿子了。", "happy"],
        [H, "因為我真的見到大家了。"],
        [S, "{heroName}把卡片一張一張收進紙袋。顧廷宇看著台下的三百張椅子。"],
        [G, "下次，這裡可能會有一點小。"]] }],
  concert_prep: [
    { bg: "training", t: "最後一格", l: [
        [S, "接下來的日子，{heroName}和沈曜一首一首確認歌曲。"],
        [SY, "停。妳唱得太用力了。", "frown"],
        [H, "因為有三千個人，我想讓每個人都聽到。"],
        [SY, "麥克風會讓他們聽到。妳照平常的方式唱就好。"],
        [H, "好，我再試一次。"],
        [S, "這一次，沈曜沒有喊停。"],
        [S, "下午，換林茉莉來陪她練舞。"],
        [ML, "開演那天，我一定會在台下一直揮手！", "happy"],
        [H, "不要揮到隔壁的觀眾就好。"],
        [ML, "我會先跟他說對不起！", "happy"],
        [S, "練習結束，歌單只剩下最後一格還是空的。"],
        [H, "最後一首，我想唱……"]], songs: 1 }],
  concert_show: [
    { bg: "st_back", t: "上台以前", l: [
        [S, "演唱會當天，三千個人慢慢坐滿了場館。"],
        [S, "{heroName}穿著銀紫色的舞台服，站在入口。歌單被她折了又打開，紙都軟了。"],
        [STAFF, "準備上場了。"],
        [H, "等我一下。……好，我準備好了。"],
        [S, "上台前有一小段樓梯。走到最後一階，她低頭看了一眼。", "", "", "J"],
        [H, "今天，我會踩得很穩。", "", "", "J"]] },
    { bg: "st_stage", t: "燈亮了", l: [
        [S, "場館的燈全部暗了。過了一會兒，一道光落在舞台中央。"],
        [S, "{heroName}走進光裡。台下的手燈一盞一盞亮起來，像整片星星。", "", "concert"],
        [H, "大家好，我是{heroName}。", "", "concert"],
        [H, "我練習了很帥的開場。可是現在，我只想說……你們好亮喔！", "", "concert"],
        [S, "三千個人笑了。音樂，就在這個時候響起。", "", "concert"],
        [S, "十九首歌，比她想的還要快。她換上簡單的白色 T 恤，又走了出來。"],
        [H, "今天的每一首歌，都是我自己選的。"],
        [H, "唱最後一首以前，我想說一聲謝謝。"]],
      p: [["謝謝今天來的每一個人。", [[H, "第一次見面會，台下有三百張椅子。今天，我數不完了。"], [S, "第三排，有一個女生用力揮著手燈。"]]],
        ["謝謝舞台後面的人。", [[H, "請大家回頭看。那邊的燈，從早上六點就亮了。"], [S, "三千個人一起回頭，替燈光組鼓掌。燈光大哥愣住了，忘記要揮手。"], [S, "觀眾席裡，一個小女孩站起來大喊：「那是我爸爸！」"]]],
        ["謝謝以前的自己。", [[H, "她那時候什麼都不會，可是每天都有來練習。"], [H, "我想跟她說，這裡真的很漂亮。妳慢慢來，沒關係。"]]]],
      tail: [[S, "《{song}》的前奏響起。{heroName}吸了一口氣，整座場館都亮了。"]] },
    { bg: "st_back", t: "二十首歌", l: [
        [S, "{heroName}一走進休息室，就被緊緊抱住了。"],
        [ML, "妳今天真的好棒！我哭到都看不到妳了！", "happy"],
        [H, "妳不是說要一直揮手嗎？"],
        [ML, "有揮啊！手現在好痠！", "happy"],
        [AB, "本記者今天忘記拍照。一張都沒有。"],
        [ZX, "先喝水。……還有，這個給妳。", "", "", "X"],
        [S, "葉知夏從包包裡，拿出了一個布丁。", "", "", "X"],
        [H, "我到現在，都還覺得地板在晃。"],
        [S, "大家回去以後，她拿出那張歌單。二十格都寫滿了。"],
        [S, "她在最下面補上今天的日期，把它折好，收進口袋裡。"]] }],
  tour_leg1: [
    { bg: "st_gate", t: "出發", l: [
        [S, "出發那天，朋友們都來公司門口送行。"],
        [ML, "記得拍照片給我看！每天都要！", "happy"],
        [AB, "本記者等妳回來交心得，三千字。"],
        [ZX, "照顧好自己。圍巾在妳的包包裡，我放的。", "", "", "X"],
        [H, "知道了！我會帶很多故事回來！"],
        [S, "車子開走以後，三個人還站在門口一直揮手。"]] },
    { bg: "st_harbor", t: "第一站", l: [
        [S, "第一站，海港城市。{heroName}認真背了當地的打招呼，上台第一句就說錯了。"],
        [S, "全場愣了一秒，然後笑成一團。"],
        [S, "演出結束後，她靠在碼頭的欄杆旁邊吹風。"],
        [H, "剛剛才知道，我說的是「大家好，我是晚餐」。"]],
      p: [["傳給朋友看", [["💬 林茉莉", "晚餐！！！哈哈哈哈我要吃兩份！"], [H, "早知道就不說了。"]]],
        ["寫進筆記本", [[S, "筆記本的第一頁寫著：「第一站。他們笑了，我就不怕了。」"]]],
        ["自己偷偷記著", [[S, "她看著對岸的燈，又小聲說了一次那句打招呼。這一次，說對了。"]]]] }],
  tour_leg2: [
    { bg: "st_snow", t: "第二站", l: [
        [S, "第二站的城市下著雪。演出結束後，{heroName}一個人在雪地裡散步。"],
        [H, "好冷……突然好想回家。"],
        [S, "路邊有一間小木屋咖啡店，裡面傳出很熟悉的旋律。"],
        [H, "這是……《{song}》？"],
        [S, "老闆一邊擦杯子，一邊跟著輕輕哼。她沒有認出窗外的人。"]],
      p: [["走進去", [["老闆", "外面很冷吧？先坐。"], [H, "這首歌，很好聽。"], ["老闆", "對吧？這個歌手，今天來我們這裡唱歌呢。"]]],
        ["站在外面聽完", [[S, "雪落在她的圍巾上。她把整首歌聽完，才慢慢走回飯店。"]]],
        ["在窗戶上畫一顆星星", [[S, "老闆抬起頭的時候，外面已經沒有人了。"], [S, "玻璃上的霧氣裡，多了一顆小小的星星。"]]]] }],
  tour_leg3: [
    { bg: "st_arena", t: "最後一站", l: [
        [S, "最後一站，是一座巨大的體育場。開演前，{heroName}站在空空的舞台上，觀眾席高得看不到盡頭。"],
        [STAFF, "快開始囉。今天是最後一場了。"],
        [H, "我第一次辦見面會，台下有三百張椅子。"],
        [STAFF, "這裡有五萬張喔。"],
        [H, "嗯。可是緊張的感覺，一模一樣。"],
        [S, "天黑了，五萬支手燈一起亮起來。{heroName}站在巨大的舞台中央，唱起了《{song}》。", "", "tour"],
        [S, "唱到一半，金色的煙火升上夜空，整座體育場也跟著唱了起來。", "", "tour"],
        [S, "他們的發音不太準，可是每一句，都沒有漏掉。", "", "tour"],
        [S, "她抬起頭，眼淚掉了下來，卻笑得好開心。", "", "tour"],
        [H, "……原來，他們聽得懂。", "", "tour"]] }],
  tour_home: [
    { bg: "st_theater", t: "三百張椅子", l: [
        [S, "巡演結束後，{heroName}回到那間小劇場。顧廷宇正在排椅子。"],
        [H, "{boss}？你怎麼在這裡？"],
        [G, "下個月，有一位新人要在這裡辦見面會。我來看看。"],
        [H, "要排幾張？"],
        [G, "三百張。"],
        [S, "{heroName}捲起袖子，搬起了一張椅子。"],
        [G, "還記得第一次來這裡嗎？"],
        [H, "記得。我緊張到一句話都想不起來。"],
        [H, "謝謝你那時候問我，想不想見他們。"],
        [G, "我只有問。走上去的，是妳。", "happy"],
        [S, "最後一張椅子放好了。不多不少，三百張。"],
        [H, "那位新人如果緊張的話，幫我告訴他，先喝口水。"]] }]
};
// 演唱會結束後，只有交往中才有
const LOVER = {
  shenYao: { bg: "st_back", t: "沒有插上的耳機", l: [
    [S, "後台的調音台旁邊，沈曜還戴著耳機。"],
    [H, "你還在檢查聲音？"],
    [SY, "嗯。"],
    [S, "{heroName}低頭一看，耳機線根本沒有插上。"],
    [H, "那你在聽什麼？"],
    [SY, "……妳。戴著這個，才不會有人來跟我說話。", "shy"],
    [H, "那，唱得怎麼樣？"],
    [SY, "很好。"],
    [H, "只有很好？"],
    [S, "他把線插上，把耳機戴到她頭上。裡面，是她今天唱的第一首歌。"],
    [SY, "自己聽。我說不出來的，都在裡面。", "shy"]] },
  guTingYu: { bg: "st_back", t: "今天的觀眾", l: [
    [S, "大家都走了。顧廷宇還在後台等她，手裡拿著一張票根。"],
    [H, "你是老闆，怎麼還有票？"],
    [G, "今天我是觀眾。票，是我自己買的。"],
    [H, "那這位觀眾，滿意嗎？"],
    [G, "非常滿意。只有一個問題。"],
    [H, "什麼問題？"],
    [G, "第一首歌，我從頭到尾都忘記鼓掌。"],
    [S, "{heroName}笑著走到他旁邊，把頭靠在他的肩上。"],
    [G, "再待一下，好嗎？"],
    [G, "{heroName}，我很替妳驕傲。", "happy"]] },
  luChengQian: { bg: "st_back", t: "最後一排", l: [
    [S, "後台的走廊轉角，韓瑞俊站在牆邊，手裡拿著帽子。"],
    [HAN, "……辛苦了。"],
    [H, "你坐在哪裡？我都沒有找到你。"],
    [HAN, "最後一排。我太高，怕擋到後面的人。"],
    [H, "最後一排的後面，沒有人啊。"],
    [HAN, "……對。", "shy"],
    [H, "那你覺得，今天怎麼樣？"],
    [HAN, "我想了一整場，要跟妳說什麼。"],
    [H, "結果呢？"],
    [HAN, "……很好聽。", "shy"],
    [S, "他的耳朵紅透了。{heroName}伸手抱住他。過了一會兒，他才慢慢抱緊。"]] },
  jiangYiChen: { bg: "st_back", t: "妳好亮", l: [
    [S, "舞台下面的小空間，光從縫隙裡照進來。亞特在那裡等她。"],
    [YT, "妳來了！！……咳。", "happy"],
    [H, "你的聲音怎麼了？"],
    [YT, "喊到沒有了。第一首就沒有了。", "sheepish"],
    [H, "才第一首？"],
    [YT, "因為我知道，站在那裡有多怕。", "serious"],
    [YT, "我想讓妳一抬頭，就聽得到有人在。", "serious"],
    [S, "他靠過來，額頭輕輕碰著她的額頭。"],
    [YT, "妳今天，好亮。", "shy"]] }
};
const GRADE = ["順利", "很成功", "全場難忘"];
const RESULT = {
  meet: ["見面會順利結束，大家帶著溫暖的回憶回家。", "現場一直有笑聲，大家都捨不得離開。", "掌聲很久都沒有停。這一天，三百個人都會記得。"],
  concert: ["演唱會順利落幕，這是{heroName}第一個自己的舞台。", "安可結束以後，觀眾還是坐在位子上，不想回家。", "燈亮了很久，全場還在唱最後那首歌。"],
  tour: ["海外巡演順利完成，{heroName}帶著三個城市的故事回來了。", "三個城市都在問，下一次什麼時候來。", "五萬人的大合唱，被很多人記在心裡。"]
};
const NEWS = {
  meet: { n: "{heroName}首場影迷見面會！忘詞開場，反而聊成最溫暖的下午", fan: ["我在第五排！她真的會認真看著你說話", "她說忘記要講什麼的時候，我就喜歡上她了", "第三排的女生說完，我旁邊的男生也在擦眼睛", "沒搶到票的我，在外面聽到笑聲也很開心", "路過的，原來她本人這麼可愛"], own: "謝謝今天的三百個人。卡片我會一張一張看完。", r: ["我的那張有畫小兔子！", "下次辦大一點好不好，我搶不到", "妳有好好喝水，很棒"],
    pals: { linMoLi: "下次我要坐第一排！！", aBao: "獨家：本人比照片愛笑。", yeZhiXia: "聰明的孩子，慢慢來就好。", shenYao: "開場忘詞，後面不錯。", guTingYu: "大家辛苦了。今天很好。", luChengQian: "恭喜。很溫暖的活動。", jiangYiChen: "三百個人好羨慕！！我也想參加！" } },
  concert: { n: "{heroName}個人演唱會落幕！二十首歌全部親自挑選", fan: ["「你們好亮喔」我笑到手燈差點掉下去", "最後一首我哭到睫毛膏都沒了", "她穿白 T 出來那一刻，我覺得好像認識她很久了", "我爸本來只是載我來，結果他買了毛巾", "從見面會就來了，今天真的好驕傲"], own: "二十首歌，唱完了。謝謝把場館點亮的每一個人，還有在後面替我點燈的你們。", r: ["下一場在哪裡！", "妳也好亮！！", "歌單可以裱起來嗎"],
    pals: { linMoLi: "手痠到現在！可是超值得！！", aBao: "沒有照片，只有眼淚。這篇不寫了。", yeZhiXia: "布丁記得吃。今天非常好。", shenYao: "第七首，比練習的時候好。", guTingYu: "恭喜。歌單請好好留著。", luChengQian: "很精彩。辛苦了。", jiangYiChen: "我的喉嚨！！可是值得！！" } },
  tour: { n: "{heroName}海外巡演完成！最後一站五萬人大合唱", fan: ["我們練了三個禮拜的發音！", "「大家好，我是晚餐」我會記一輩子", "雪這麼大，還是很多人在排隊", "她唱到一半停下來，聽我們唱", "歡迎回家！！"], own: "三個城市，三個故事。原來你們都聽得懂。我回來了。", r: ["晚餐歡迎回家！", "下次換我們飛過去看妳", "先睡飽再說！"],
    pals: { linMoLi: "故事講三天三夜都可以！！", aBao: "三千字心得，期限到今天。", yeZhiXia: "回來就好。圍巾先別還我。", shenYao: "照片，記得拿來。", guTingYu: "歡迎回來。先好好休息。", luChengQian: "辛苦了。很替妳開心。", jiangYiChen: "晚餐！！我笑到現在！！" } }
};
const TEXTS = { shenYao: "回來再把照片給我看。", guTingYu: "最後一場辛苦了。回來以後，先好好休息。", luChengQian: "辛苦了。很替妳開心。", jiangYiChen: "妳回來要第一個跟我分享！！", linMoLi: "快回來！我想聽巡演的故事！", aBao: "採訪時間已經預約好了！", yeZhiXia: "先好好休息。等妳睡飽了，再見面。" };

/* ---------- 狀態 ---------- */
const box = () => (state.stage = state.stage || {}), rec = (k) => box()[k] || (box()[k] = {}), ended = (k) => (state && state.stage && state.stage[k] && state.stage[k].end) || null;
const lover = () => ["shenYao", "guTingYu", "luChengQian", "jiangYiChen"].find((k) => Birthdays.dating(k)) || null;
// 自己發行過的歌：只收真的是「歌」的作品，同名只留一個，新的在前
const songs = () => [...new Set((state.completedProjects || []).filter((c) => !c.renew).slice().reverse().map((c) => { const p = PROJECTS_DATA.find((x) => x.id === c.id), m = p && p.jobType === "music" && !p.repeatable ? /《(.+?)》/.exec(c.masterpiece || c.name || "") : null; return m && !/廣播|ASMR|OST|合輯|企劃/.test(m[1]) ? m[1].replace(/\s*(EP|Remix)$/i, "") : ""; }).filter(Boolean))];
const hurt = (w) => { const j = state.injury; return w >= 90 && !(j && j.e) && !(!j && state.week > 94); };   // 受傷到回片場之間；沒演到受傷的舊存檔不受影響
const calm = (w) => !InjuryEvent.busy(w) && !InjuryEvent.inWard(w) && !hurt(w) && !(window.TripStory && (TripStory.away(w) || TripStory.away(w - 1)));
const last = () => state.maxWeeks - 2;
// 週末的劇情在「換到下一週」之後才播，所以 state.week = N 時演的是第 N-1 週的週末；給玩家看的週數都要減 1
const pickDate = (k) => { let w = state.week + PLAN[k].wait; while (w < last() && !calm(w)) w++; return w; };
// 訂好的那一週後來有入圍典禮之類的事：順延一週，並告訴玩家
function shift() {
  const k = KEYS.find((x) => nextPart(x) && !(rec(x).at || {})[x === "tour" ? "leg1" : "show"]); if (!k || state.week !== rec(k).date || state.week >= last() || calm(state.week)) return;
  rec(k).date++; if (window.celebToast) celebToast(`${PLAN[k].icon} ${PLAN[k].name}順延一週，改到第 ${rec(k).date - 1} 週`);
}
function askable(k) {
  const P = PLAN[k], r = (state.stage || {})[k] || {}, i = KEYS.indexOf(k), w = state.week, prev = i ? ended(KEYS[i - 1]) : null;
  if (r.date || r.end || w < P.week || (state.stats.fame || 0) < P.fame || (i && (!prev || w < prev.w + 8))) return false;
  if (r.no && w < r.no + 4) return false;
  if (k === "concert" && !songs().length) return false;
  return w + P.wait + PARTS[k].length + 2 <= last() && !hurt(w + P.wait);
}
const nextPart = (k) => { const r = (state.stage || {})[k]; return r && r.date && !r.end ? PARTS[k].find((p) => !(r.at || {})[p]) || null : null; };
function due() {   // 這個週末要演的：["ask", 哪一個] 或 [段落, 哪一個]
  if (!state || state.ended || window.MEMOIR_ON || state.week > state.maxWeeks) return null;
  const w = state.week; if (!calm(w) && w < last()) return null;
  const k = KEYS.find((x) => nextPart(x));
  if (k) { const p = nextPart(k), r = rec(k), i = PARTS[k].indexOf(p); return w >= (p === "prep" ? r.date - 2 : Math.max(r.date, i && p !== "show" ? (r.last || 0) + 1 : 0)) ? [p, k] : null; }
  const a = KEYS.find(askable); return a ? ["ask", a] : null;
}
const grade = (k) => { const P = PLAN[k], v = state.stats[P.stat] || 0, g = v >= P.lv[1] ? 2 : v >= P.lv[0] ? 1 : 0; return Math.max(0, g - ((state.stats.stress || 0) >= 65 ? 1 : 0)); };

/* ---------- 播放 ---------- */
const fix = (t, r) => SY_DEBUG.heroText(t.replaceAll("{boss}", Birthdays.dating("guTingYu") ? "廷宇" : "顧總").replaceAll("{song}", (r && r.song) || songs()[0] || "未完成的星光"));
const ok = (c) => !c || (c === "X" ? Celebs.met("yeZhiXia") : Boolean(state.injury && state.injury.e));
const rows = (l, s, r) => l.filter((x) => ok(x[4])).map(([w, t, f, cg]) => ({ speaker: w, text: fix(t, r), ...(f ? { face: f } : {}), ...(cg && READY.includes(cg) ? { endCg: src(cg), endCgBg: s.bg } : {}) }));
const picks = (s, r, fx) => (s.p || []).map(([text, a]) => ({ text, effects: {}, affection: {}, after: rows([...a, ...(s.tail || [])], s, r), onPick: () => { if (fx) fx(); return ""; } }));
const songPicks = (s, r, live) => (live ? songs().slice(0, 4) : [r.song]).map((x) => ({ text: `《${x}》`, effects: {}, affection: {}, after: rows([[S, `她在第二十格，寫下了《${x}》。`], [SY, "嗯。最後唱這首，剛好。"]], s, r), onPick: () => { if (live) r.song = x; return ""; } }));
function scene(s, icon, L, P, done) {
  if (window.ReadSkip) ReadSkip.stop(); enterScene(s.bg, null, "scene", null); locState.title = `${icon} ${s.t}`; locRender();
  showDialogue(L, P, () => { if (locState.open) locLeave(); done(); }, { npc: null, hideFx: true });
}
const list = (k, p) => [...SCENES[`${k}_${p}`], ...(k === "concert" && p === "show" && LOVER[rec(k).who] ? [LOVER[rec(k).who]] : [])];
function playAsk(k, done) {
  const A = ASK[k], r = rec(k), s = { bg: "office", t: A.t };
  const day = pickDate(k), yes = () => { r.date = day; r.ask = state.week; }, no = () => { r.no = state.week; };
  const note = [S, `🗓️ ${PLAN[k].name}訂在第 ${day - 1} 週的週末。多練習${PLAN[k].tip}、不要太累，當天會更好。`];
  scene(s, PLAN[k].icon, rows(r.no ? A.again : A.l, s, r), [[A.yes, yes, [note]], [A.no, no, []]].map(([[text, a], f, x]) => ({ text, effects: {}, affection: {}, after: rows([...a, ...x], s, r), onPick: () => { f(); return ""; } })), () => { renderTopBar(); renderPlanner(); saveGame(false); done(); });
}
function playPart(k, p, done) {
  const r = rec(k); if (k === "concert" && p === "show") r.who = lover() || "";
  if (k === "tour") r.song = r.song || rec("concert").song;
  const L = list(k, p), fin = () => { r.at = { ...(r.at || {}), [p]: state.week }; r.last = state.week; if (p === "leg3") texts(); if (p === PARTS[k][PARTS[k].length - 1]) finish(k); else { renderTopBar(); saveGame(false); } done(); };
  L.forEach((s) => s.l.forEach((x) => { if (READY.includes(x[3])) new Image().src = src(x[3]); }));
  const isEnd = p === PARTS[k][PARTS[k].length - 1], g = isEnd ? grade(k) : 0;
  const go = (i) => {
    if (i >= L.length) { fin(); return; } const s = L[i], R = rows(s.l, s, r), end = isEnd && i === (k === "concert" ? 2 : L.length - 1);
    if (end) R.push({ speaker: S, text: fix(`✨ ${GRADE[g]}！${RESULT[k][g]}`, r) }, { speaker: S, text: `💰 收入 +$${PLAN[k].pay[g].toLocaleString()}　🌟 知名度 +${PLAN[k].fm[g]}` });
    scene(s, PLAN[k].icon, R, s.songs ? songPicks(s, r, true) : s.p ? picks(s, r) : null, () => go(i + 1));
  };
  go(0);
  function finish(k) {
    r.end = { w: state.week, g }; state.money += PLAN[k].pay[g]; applyEffects({ fame: PLAN[k].fm[g], stress: -10 }, {}); if (r.who && k === "concert") { const a = ["luChengQian", "jiangYiChen"].includes(r.who) ? Celebs.C().aff : state.affection; a[r.who] = Math.min(100, (a[r.who] || 0) + 4); }
    const N = NEWS[k]; Social.grow(PLAN[k].fan[g]); Social.add({ kind: "news", text: fix(N.n, r).replaceAll("{heroName}", state.heroName), cm: Social.comments(N.fan, {}) });
    Social.add({ kind: "own", text: N.own, cm: Social.comments(N.r, {}, Object.entries(N.pals).filter(([c]) => Social.metAny(c))) });
    renderTopBar(); renderPlanner(); saveGame(false);
  }
}
function texts() { const a = lover(); [a, "linMoLi", "aBao", "yeZhiXia"].filter((k) => k && Celebs.hasContact(k)).forEach((k) => Celebs.pushMsg(k, "them", TEXTS[k])); }

/* ---------- 接進每週流程：排在其他故事後面，要演的那一週小故事順延 ---------- */
const due0 = window.hurtDue; window.hurtDue = () => due0() || !!due();
const aw = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  if (state && !state.ended) shift(); const first = due0(), at = state.week;   // 先記下來：別的故事演完後訊號會消失，同一週不連演兩段大故事
  return aw.call(this, cgs, encs, dates, () => { const d = first || due0() || state.week !== at ? null : due(); if (!d) done(); else if (d[0] === "ask") playAsk(d[1], done); else playPart(d[1], d[0], done); });
};

/* ---------- 回憶錄（💡 成長）、月曆 ---------- */
const TITLE = { meet_show: "第三排的女生", concert_prep: "最後一格", concert_show: "二十首歌", tour_leg1: "第一站：我是晚餐", tour_leg2: "第二站：下雪的小店", tour_leg3: "最後一站：他們聽得懂", tour_home: "三百張椅子" };
const COVER = { meet_show: "meet", concert_show: "concert", tour_leg3: "tour" };
const pg = StarMemoir.pages.find((x) => x.id === "fame"), _list = pg.list;
pg.list = () => _list().concat(KEYS.flatMap((k) => {
  const r = (state.stage || {})[k]; if (!r || !r.date) return []; const P = PLAN[k], A = ASK[k], out = [];
  const card = (id, title, cg, b, w, scenes) => ({ id: `stage_${id}`, src: READY.includes(cg) ? src(cg) : ASSETS.backgrounds[b].src, kind: "pic", title: `${P.icon} ${title}`, sub: `${w ? `第 ${w - 1} 週・` : ""}${P.name}`, play: (back) => memoirReplay("g:", null, "", scenes, back, title, P.name) });
  const o = { bg: "office", t: A.t }; out.push(card(`${k}_ask`, A.t, "", "office", r.ask || 0, [{ bg: "office", raw: () => ({ lines: rows(A.l, o, r), choices: [{ text: A.yes[0], after: rows(A.yes[1], o, r) }] }) }]));
  PARTS[k].filter((p) => (r.at || {})[p]).forEach((p) => { const id = `${k}_${p}`, L = list(k, p); out.push(card(id, TITLE[id], COVER[id], L[0].bg, r.at[p], L.map((s) => ({ bg: s.bg, raw: () => ({ lines: rows(s.l, s, r), choices: s.songs ? songPicks(s, r, false) : picks(s, r) }) })))); });
  return out;
}));
const plans = () => KEYS.filter((k) => state.stage && state.stage[k] && state.stage[k].date).map((k) => ({ a: (state.stage[k].date - 2) * 7 + 6, title: `${PLAN[k].icon} ${PLAN[k].name}`, note: k === "tour" ? "連續三個週末" : "週末" }));
window.StageStory = { PLAN, PARTS, ASK, SCENES, LOVER, READY, due, askable, songs, grade, playAsk, playPart, plans };
})();
