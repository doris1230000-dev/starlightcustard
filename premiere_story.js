/* =====================================================================
 * 電影首映會：女主拍的電影上映前的週末，在電影院舉行；演員和導演在大銀幕前坐一排
 *   - 上映日用 state.showbiz.rel（殺青後 4 週）；上映前兩個週末都可以辦，和其他故事、典禮、出國撞期就往後，錯過就不補
 *   - 四種版本依序各演一次，每場隔 16 週以上；每部電影有自己的拍攝趣事（FILM）
 *   - 紀錄在 state.premiere = [{ id, t:片名, v:版本, w:週 }]；收進回憶錄「💡 成長」
 *   - 圖做好後把 READY 改成 true（assets/cg_premiere.jpg，四個版本共用）
 * ===================================================================== */
(() => {
"use strict";
const H = "{heroName}", S = "系統", HOST = "主持人", DIR = "導演", OLD = "前輩演員", STAFF = "工作人員", READY = false, CG = "assets/cg_premiere.jpg", BG = "st_cinema";
ASSETS.backgrounds[BG] = { label: "首映會", src: "assets/scene_screening.jpg" };
const GAP = 16;

/* ---------- 每部電影：主持人問「拍這部片，最難忘的是什麼？」女主的回答 ---------- */
const FILM = {
  proj_movie: "最後那滴眼淚，導演說要剛好停在眼睛裡。我請它留下來，它真的很配合。",
  job_16_sea_breeze_short_film: "海邊的風好大，那封信被吹走了三次。最後大家都會幫我追信了。",
  job_17_light_bookstore_movie: "休息的時候，大家都在看書。叫了好幾次開拍，都沒有人抬頭。",
  job_18_mirror_echo_movie: "我演偵探，可是在片場連自己的水壺都找不到。最後，是場務幫我破的案。",
  job_19_city_of_starlight_epic: "這部片好長，我們拍了好久。殺青那天，大家還是約了隔天一起吃早餐。",
  silent_light: "我學會了安靜。以前我以為安靜就是沒有話說，後來才知道，裡面有好多東西。",
  midnight_neon: "我們拍了好多夜戲。有一天收工，我跟早餐店老闆說晚安。",
  star_sea: "我對著一塊綠色的布，喊了三天的「艦長小心」。今天才知道，艦長長這個樣子。",
  deep_echo: "在水裡是看不出眼淚的。所以那一場，我哭得很放心。",
  paper_plane: "我現在很會摺紙飛機。可是它每次，都飛到導演的便當裡。",
  neon_funeral: "最難的是不能笑。那場戲我拍了好多次，每一次都是我先笑。",
  midnight_express: "那節車廂從頭到尾都沒有動過。可是拍完那天，我還是覺得坐了好遠的車。",
  mirror_twin: "我每天都跟自己吵架。最可怕的是，兩邊都吵不贏。",
  last_bus: "我們的公車，同一條路開了十七圈。到後來，司機大哥比我還會背台詞。",
  noodle_sword: "我煮麵的動作，現在比切菜還帥。可是麵還是一樣爛。",
  summer_store: "等太陽的時候，大家坐在門口吃冰棒。我有一度，忘了自己在上班。",
  paper_detective: "我們的偵探社是一個冰箱紙箱。三位小演員，後來還替它蓋了陽台。",
  ferry_night: "海風一直吹，我的頭髮每一場都不一樣。大家看的時候，請不要太仔細。",
  piano_moving: "鋼琴是空的，可是六樓是真的。我現在看到樓梯，還是會先嘆一口氣。",
  mute_radio: "整部電影我沒有一句台詞。所以今天，我想多說一點。",
  cat_mayor: "我們每天都在等貓睡醒。牠是鎮長，沒有人敢叫牠。",
  snow_station: "大家都不知道誰是犯人。所以吃便當的時候，每個人都離得好遠。",
  second_floor: "那棟房子只有一層樓。可是收工的時候，大家還是一起走去停車場。",
  blue_kitchen: "我切了三個小時的洋蔥。那場哭戲，導演說我進步很多。",
  moon_garage: "太空衣裡面有小風扇，聲音跟我的台詞一樣大。有幾句，我是用喊的。",
  alley_boxing: "教練喊到一百下，我以為結束了。結果他說，好，熱身完了。",
  borrowed_voice: "有一場戲，我背對鏡頭唱完整首歌。那是我第一次覺得，不用被看見也沒關係。",
  long_corridor: "我看到自己六十歲的樣子了。她看起來，過得很好。",
  zero_gravity: "我倒著說了二十分鐘的「我喜歡你」。放下來的時候，我只想說「我頭好暈」。",
  judge_robe: "那段時間我一直在背法條。去買菜的時候，差點請老闆先舉證。",
  ocean_letter: "小章魚有八隻手，每一隻的心情都不一樣。我配音的時候，兩隻手根本不夠用。",
  double_life: "我演一個替別人摔了十年的人。拍完以後，我看電影都會看到最後一個名字。",
  last_reel: "每個鏡頭都只有一次機會，全場沒有人敢咳嗽。一喊卡，大家咳成一片。"
};
const filmLine = (id) => FILM[id] || FILM[String(id).replace(/^job_movie2?_/, "")] || "每天收工，我都有一點捨不得。今天看完，又更捨不得了。";

/* ---------- 劇本：[誰, 台詞, 有沒有圖]；{film}＝片名、{memo}＝這部片的回答 ---------- */
const V = [
  { t: "前面那一排椅子", l: [
      [S, "《{film}》的首映會，在市中心的電影院舉行。兩百張票，一下子就被抽完了。"],
      [S, "電影播完，燈慢慢亮起來。大銀幕前面，擺了一排高腳椅。"],
      [STAFF, "等一下演員和導演都坐前面。妳的位子在中間。"],
      [H, "中間？不是應該讓前輩坐嗎？"],
      [OLD, "我腰不好，坐旁邊比較好下來。妳坐。"],
      [S, "大家在銀幕前坐成一排。{heroName}坐在正中間，兩百雙眼睛都看著她。", 1],
      [HOST, "先請{heroName}聊聊。拍這部片，最難忘的是什麼？", 1],
      [H, "{memo}", 1],
      [S, "台下的觀眾，都聽得好認真。", 1],
      [HOST, "接下來，換觀眾提問。好，那位穿黃色外套的同學。", 1],
      ["穿黃外套的觀眾", "在那麼大的銀幕上看到自己，是什麼感覺？", 1]],
    p: [["想躲到椅子下面。", { charm: 1 }, [[OLD, "我拍了三十年，到現在還是會躲。"], [S, "全場都笑了。"]]],
      ["其實，我一直在看你們。", { charm: 1 }, [[H, "我知道自己等一下要說什麼，所以都在偷看大家笑了沒有。"], ["穿黃外套的觀眾", "有笑！我還哭了！"]]],
      ["下次，想演得更好。", { acting: 1 }, [[DIR, "那下次，還是要來找我。"], [H, "導演，你剛剛在兩百個人面前說的喔。"]]]],
    tail: [[S, "活動結束，大家站起來拍合照。只有{heroName}還坐在椅子上。"], [H, "……椅子太高了，我的腳碰不到地板。"], [OLD, "坐中間的人，都要學會自己下來。"], [S, "話是這樣說，前輩還是伸出了手。"]],
    n: "《{film}》首映會兩百席滿座！{heroName}坐鎮正中間", own: "《{film}》首映會結束！最緊張的不是提問，是那張好高的椅子。" },
  { t: "一句話介紹", l: [
      [S, "《{film}》首映會。電影還沒開始，演員和導演先到大銀幕前坐成一排。"],
      [HOST, "請大家一個一個來，用一句話介紹這部電影。", 1],
      [DIR, "很好看。", 1],
      [OLD, "很好看，而且椅子很舒服。", 1],
      [HOST, "……謝謝兩位。那{heroName}呢？", 1],
      [S, "麥克風一路傳到中間。所有人都看著她，包括很想得救的主持人。", 1]],
    p: [["看完，你會想打電話給一個人。", { eloquence: 1 }, [[HOST, "謝謝妳！終於有一句可以寫在海報上了！"], [DIR, "我那句也可以。"]]],
      ["很好看，而且有冷氣。", { charm: 1 }, [[S, "台下笑成一團。主持人默默把提詞卡收了起來。"], [OLD, "我們這部片，很團結。"]]],
      ["我不能說。說了就爆雷了。", { wisdom: 1 }, [[S, "台下「喔——」了好長一聲。"], [DIR, "對。我剛剛也是這個意思。"]]]],
    tail: [[HOST, "那再問一題就好。拍這部片，最難忘的是什麼？"], [H, "{memo}"], [S, "燈暗了。{heroName}和大家一起坐到第一排，抬起頭，看著片名慢慢出現。"]],
    n: "《{film}》首映會笑聲不斷！導演一句話介紹：「很好看」", own: "《{film}》一句話介紹：很好看。（導演說可以借我用）" },
  { t: "沒有人舉手", l: [
      [S, "《{film}》首映會。電影播完，演員在大銀幕前坐成一排。"],
      [HOST, "現在開放提問！有想說的觀眾，請舉手！", 1],
      [S, "一隻手都沒有。全場安靜到，聽得見有人在收爆米花的袋子。", 1],
      [OLD, "（小聲）是不是不好看？", 1],
      [H, "（小聲）不是。他們的眼睛還是紅的。", 1],
      [S, "{heroName}拿起麥克風，往前坐了一點。", 1],
      [H, "那換我問大家好了。你們最喜歡哪一幕？", 1],
      [S, "一隻、兩隻、十隻……整個電影院的手，都舉起來了。"]],
    p: [["請第一排的學生說。", { charm: 1 }, [["第一排的學生", "最後一幕！我本來有話想說，可是一開口就會哭，所以剛剛不敢舉手。"], [H, "沒關係，我剛剛在旁邊也差一點。"]]],
      ["請最後一排的阿姨說。", { wisdom: 1 }, [["最後一排的阿姨", "妳一個人坐著、沒有說話的那一幕。我也有過那樣的晚上。"], [S, "{heroName}沒有馬上回答。她站起來，朝最後一排深深鞠了一個躬。"]]],
      ["請那位戴口罩的先生說。", { charm: 1 }, [["戴口罩的先生", "本記者……咳，本觀眾，每一幕都喜歡。"], [H, "（小聲）阿寶，你的記者證沒有收好。"]], "aBao"]],
    tail: [[HOST, "那也請妳說說，拍這部片最難忘的是什麼？"], [H, "{memo}"], [S, "那天的提問時間，比原本多了半個小時。"]],
    n: "《{film}》首映會反過來！{heroName}向觀眾提問", own: "今天換我提問。謝謝把手舉起來的每一個人。" },
  { t: "一支麥克風", l: [
      [S, "《{film}》首映會。演員和導演在大銀幕前坐成一排，手上都有麥克風。"],
      [HOST, "歡迎大家！先請{heroName}說說，拍這部片最難忘的是……", 1],
      [S, "「嗶——」一聲，麥克風全都沒有聲音了。工作人員在旁邊跑來跑去。"],
      [STAFF, "對不起！找到一支可以用的！只有一支！"],
      [S, "一排六個人，看著同一支麥克風。"]],
    p: [["讓前輩先說。", { etiquette: 1 }, [[OLD, "謝謝。我只有一句：她拍戲很準時，吃便當也很準時。"], [H, "前輩！"], [S, "麥克風一路傳過來，每個人都說了一件她的糗事。"]]],
      ["不用麥克風，直接說。", { eloquence: 1 }, [[S, "{heroName}站起來，把手放在嘴邊，像在對山的另一邊喊話。"], [H, "後面的朋友——聽得到嗎——"], ["後排的觀眾", "聽得到——！"]]],
      ["一人說一個字。", { charm: 1 }, [[DIR, "很。"], [OLD, "好。"], [H, "看！"], [S, "主持人笑到蹲在地上。觀眾拍手拍得比電影裡還響。"]]]],
    tail: [[S, "聲音修好以後，主持人又問了一次剛才的問題。"], [H, "{memo}"], [S, "散場的時候，那支麥克風被大家簽滿了名字，送給了滿頭大汗的工作人員。"]],
    n: "《{film}》首映會麥克風全壞！一排演員意外逗笑全場", own: "一支麥克風，六個人。今天的我們，很團結。" }
];
const FANS = [
  ["我有抽到票！她坐中間，真的在發光", "那個「腳碰不到地板」我笑到現在", "《{film}》看完眼睛好腫，值得", "前輩伸手那一下好溫柔", "上映那天我要再看一次"],
  ["「很好看」我信了，票已經買了", "導演好省話，可是好可愛", "《{film}》海報請直接印那句", "主持人辛苦了，真的", "片名出來的時候我起雞皮疙瘩"],
  ["不是不想問，是我在擦眼淚", "她問最喜歡哪一幕，我整個人跳起來", "《{film}》後勁好強", "本來十點散場，結果十點半，賺到了", "沒有搶到票的我，在這裡舉手"],
  ["現場真的超好笑，謝謝那些壞掉的麥克風", "一排人看著同一支麥克風的照片，我存了", "《{film}》還沒上映，我已經喜歡這群人了", "工作人員不要難過！那是最好看的一場", "六個人感情好好"]
];
const REPLY = [["上映那天見！", "椅子的高度，我們記住了"], ["好，我也說很好看", "一句話：已經買票了"], ["我有舉手！！", "下次我也要坐第一排"], ["麥克風可以裱起來嗎", "笑到爆米花掉了"]];
const PALS = [
  { linMoLi: "我坐第八排！我有看到妳的腳在晃！", aBao: "獨家：椅子真的很高。", yeZhiXia: "衣服很適合妳。坐姿滿分。", luChengQian: "恭喜。電影我看了，很好。", jiangYiChen: "下次椅子我幫妳挑矮的！！" },
  { linMoLi: "很好看！我也會說！", aBao: "本記者的影評：很好看。", guTingYu: "恭喜。票房不用擔心，先好好休息。", luChengQian: "很好看。", jiangYiChen: "看完我真的打電話了！！打給我媽！" },
  { linMoLi: "我哭到沒辦法舉手啦！", yeZhiXia: "會問觀眾的人，不多。", shenYao: "配樂也不錯。", guTingYu: "多出來的半小時，場地費我付了。", luChengQian: "問得很好。" },
  { linMoLi: "我的麥克風借妳！粉紅色的！", aBao: "修麥克風的時候，我也有幫忙扶梯子。", yeZhiXia: "臨場反應，一百分。", shenYao: "器材要先測。下次找我。", jiangYiChen: "哈哈哈我也要簽名！！" }
];
const TEXTS = {   // 首映會後，交往對象傳來的訊息（第 1、3 場）
  shenYao: ["我坐在最後面。妳說話的時候，沒有人在吃爆米花。", "電影看了兩次。第二次，我沒有在聽配樂。"],
  guTingYu: ["今天辛苦了。我在門口等妳，車裡有溫的茶。", "妳問大家喜歡哪一幕。我的答案是，妳拿起麥克風的那一幕。"],
  luChengQian: ["電影很好。……妳也是。", "我有舉手。可能太後面了，妳沒有看到。"],
  jiangYiChen: ["我戴了帽子和口罩去看！！沒有人認出我！！……前面那個小朋友有。", "我兩隻手都舉了！！妳怎麼沒有點我！！"]
};

/* ---------- 什麼時候辦 ---------- */
const log = () => (state.premiere = state.premiere || []);
const lover = () => Object.keys(TEXTS).find((k) => Birthdays.dating(k)) || null;
function due() {
  if (!state || state.ended || window.MEMOIR_ON || state.week > state.maxWeeks) return null;
  const w = state.week, L = state.premiere || []; if (L.length >= V.length || (L.length && w - L[L.length - 1].w < GAP)) return null;
  const r = Object.values((state.showbiz || {}).rel || {}).find((x) => x.kind === "movie" && !x.old && (w === x.start || w === x.start - 1) && !L.some((p) => p.id === x.id)); if (!r) return null;
  if (InjuryEvent.busy(w) || InjuryEvent.inWard(w) || (state.injury && !state.injury.e) || (window.TripStory && (TripStory.away(w) || TripStory.away(w - 1)))) return null;
  return r;
}

/* ---------- 播放 ---------- */
const fix = (t, x) => SY_DEBUG.heroText(t.replaceAll("{memo}", filmLine(x.id)).replaceAll("{film}", x.t));
const rows = (l, x) => l.map(([w, t, cg]) => ({ speaker: w, text: fix(t, x), ...(cg && READY ? { endCg: CG, endCgBg: BG } : {}) }));
const picks = (v, x, live) => V[v].p.filter((p) => !p[3] || Social.metAny(p[3])).map(([text, fx, a]) => ({ text, effects: {}, affection: {}, after: rows([...a, ...V[v].tail], x), onPick: () => { if (live) applyEffects(fx, {}); return ""; } }));
function play(r, done) {
  const v = log().length, x = { id: r.id, t: r.title, v, w: state.week }, D = V[v]; if (READY) new Image().src = CG;
  if (window.ReadSkip) ReadSkip.stop(); enterScene(BG, null, "scene", null); locState.title = `🎬 ${D.t}`; locRender();
  showDialogue(rows(D.l, x), picks(v, x, true), () => {
    if (locState.open) locLeave(); log().push(x); applyEffects({ fame: 2, stress: -3 }, {}); Social.grow(3);
    const plain = (t) => fix(t, x).replaceAll("{heroName}", state.heroName);
    Social.add({ kind: "news", text: plain(D.n), cm: Social.comments(FANS[v].map(plain), {}) });
    Social.add({ kind: "own", text: plain(D.own), cm: Social.comments(REPLY[v], {}, Object.entries(PALS[v]).filter(([k]) => Social.metAny(k))) });
    const k = lover(); if (k && v % 2 === 0 && Celebs.hasContact(k)) Celebs.pushMsg(k, "them", TEXTS[k][v / 2]);
    if (window.celebToast) celebToast("🎬 首映會圓滿結束！知名度+2"); renderTopBar(); saveGame(false); done();
  }, { npc: null, hideFx: true });
}

/* ---------- 接進每週流程（排在其他大故事後面） ---------- */
const due0 = window.hurtDue; window.hurtDue = () => due0() || !!due();
const aw = window.afterWeekSequence;
window.afterWeekSequence = function (cgs, encs, dates, done) {
  const first = due0(), at = state.week;
  return aw.call(this, cgs, encs, dates, () => { const r = first || due0() || state.week !== at ? null : due(); if (r) play(r, done); else done(); });
};

/* ---------- 回憶錄 ---------- */
const pg = StarMemoir.pages.find((x) => x.id === "fame"), _list = pg.list;
pg.list = () => _list().concat((state.premiere || []).map((x, i) => ({ id: `premiere_${i}`, src: READY ? CG : ASSETS.backgrounds[BG].src, kind: "pic", title: `🎬 ${V[x.v].t}`, sub: `第 ${x.w - 1} 週・《${x.t}》首映會`,
  play: (back) => memoirReplay("g:", null, "", [{ bg: BG, raw: () => ({ lines: rows(V[x.v].l, x), choices: picks(x.v, x, false) }) }], back, V[x.v].t, `《${x.t}》首映會`) })));
window.PremiereStory = { V, FILM, due, play, filmLine };
})();
