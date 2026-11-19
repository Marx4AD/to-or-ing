// Content bank for the to V / V-ing game. Data only: no DOM access at load (also loaded by Node unit tests).
// Spec: Doc/2026-11-19-to-v-ing-design.md §4.2–§4.6.
// Wrapped in an IIFE so these names stay out of the browser's shared global scope.
window.TOVING_CONTENT = (() => {
  const verbs = {
    to: [
      { v: "want", zh: "想要" }, { v: "hope", zh: "希望" }, { v: "plan", zh: "打算" }, { v: "decide", zh: "決定" },
      { v: "need", zh: "需要" }, { v: "would like", zh: "想要（較客氣）" }, { v: "learn", zh: "學（會）" },
      { v: "promise", zh: "答應" }, { v: "agree", zh: "同意" }, { v: "refuse", zh: "拒絕" }
    ],
    ing: [
      { v: "enjoy", zh: "享受" }, { v: "finish", zh: "完成" }, { v: "practice", zh: "練習" }, { v: "keep", zh: "一直、持續" },
      { v: "mind", zh: "介意" }, { v: "avoid", zh: "避免" }, { v: "give up", zh: "放棄" }, { v: "quit", zh: "戒掉、不再" },
      { v: "spend", show: "spend＋時間", zh: "花時間（在一件事上）" }, { v: "be busy", zh: "忙著" }
    ],
    both: [
      { v: "like", zh: "喜歡" }, { v: "love", zh: "愛" }, { v: "hate", zh: "討厭" }, { v: "start", zh: "開始" }, { v: "begin", zh: "開始" }
    ],
    change: [
      { v: "stop", toZh: "停下來，「去」做另一件事", ingZh: "停掉「這件事」" },
      { v: "remember", toZh: "記得「要去」做（還沒做）", ingZh: "記得「做過」這件事" },
      { v: "forget", toZh: "忘了「要去」做（結果沒做）", ingZh: "忘不了／忘了「做過」這件事（常用 never forget）" }
    ],
    prep: [
      { v: "good at", zh: "擅長" }, { v: "interested in", zh: "對…有興趣" }, { v: "afraid of", zh: "害怕" },
      { v: "tired of", zh: "厭倦" }, { v: "thank you for", zh: "謝謝你…" }, { v: "how about", zh: "…如何？" },
      { v: "before", zh: "在…之前" }, { v: "after", zh: "在…之後" }, { v: "without", zh: "沒有…" }
    ],
    patterns: [
      { v: "look forward to", form: "ing", zh: "期待（這個 to 是介系詞）" },
      { v: "It takes", show: "It takes＋人＋時間＋to V", form: "to", zh: "（某人）要花多少時間去…" }
    ]
  };

  const stories = {
    to: { title: "還沒出發的旅行", lines: [
      { en: "I want to go to Japan.", hl: "to go", zh: "我想去日本。" },
      { en: "I hope to see snow there.", hl: "to see", zh: "我希望在那裡看到雪。" },
      { en: "I plan to go in winter.", hl: "to go", zh: "我打算冬天去。" },
      { en: "I decided to save money.", hl: "to save", zh: "我決定存錢。" },
      { en: "I need to learn some Japanese.", hl: "to learn", zh: "我需要學一點日文。" },
      { en: "I promised to study hard.", hl: "to study", zh: "我答應要好好讀書。" }
    ] },
    ing: { title: "打籃球這件事", lines: [
      { en: "I enjoy playing basketball.", hl: "playing", zh: "我很喜歡打籃球。" },
      { en: "I practice shooting every day.", hl: "shooting", zh: "我每天練習投籃。" },
      { en: "I keep practicing even in the rain.", hl: "practicing", zh: "就算下雨，我也一直練。" },
      { en: "I don't mind getting wet.", hl: "getting", zh: "我不介意淋濕。" },
      { en: "I always finish doing my homework first.", hl: "doing", zh: "我總是先把功課寫完。" },
      { en: "I will never give up playing basketball!", hl: "playing", zh: "我絕不放棄打籃球！" }
    ] }
  };

  // The Stage 2 story cards are built from `stories`, so they cannot drift from it.
  const storyCard = (key, form, body) => ({
    title: "故事：" + stories[key].title,
    body,
    examples: stories[key].lines.map(l => ({ ...l, form }))
  });

  const stages = [
    {
      id: 1, title: "兩個方向", subtitle: "to 往前看，ing 看那件事", roundSize: 8, reviewCount: 0,
      intro: [
        { title: "同一個動作，兩種看法", body: "先看這兩句，差在哪裡？", examples: [
          { en: "I want to swim.", hl: "to swim", zh: "我想要去游泳。（游泳還沒發生，心往前看）", form: "to" },
          { en: "I enjoy swimming.", hl: "swimming", zh: "我很享受游泳。（在說「游泳這件事」）", form: "ing" }
        ] },
        { title: "→ to V：往前看", body: "to 本來就是「往、去」的意思，像 go to school。所以 to＋動詞＝往一個「還沒做、要去做」的動作前進。想要、希望、打算、決定，都是在往前看。", examples: [
          { en: "I hope to see you soon.", hl: "to see", zh: "希望很快見到你。", form: "to" },
          { en: "She decided to study harder.", hl: "to study", zh: "她決定更用功。", form: "to" }
        ] },
        { title: "📦 V-ing：看那件事", body: "動詞加上 ing，就把動作打包成「一件事」。這件事可以被享受、做完、練習、一直做下去。學校把它叫做「動名詞」，就是動詞變成名詞。", examples: [
          { en: "He finished cleaning his room.", hl: "cleaning", zh: "他打掃完房間了。", form: "ing" },
          { en: "We practice singing every Friday.", hl: "singing", zh: "我們每週五練習唱歌。", form: "ing" }
        ] },
        { title: "判斷祕訣：看空格前面的關鍵字", body: "每一題的關鍵字會畫底線。問自己：它是在「往前想去做」，還是在「處理一件事」？往前想去做 → to V；處理一件事 → V-ing。" }
      ],
      items: [
        { id:"s1-01", rule:"to", trigger:"want", cue:"want", gloss:"want＝想要", sentence:"I want ___ a new phone.", base:"buy", options:["to buy","buying"], answer:"to buy", zh:"我想要買一支新手機。", why:"want＝想要「去」做：買還沒發生 → to buy" },
        { id:"s1-02", rule:"to", trigger:"hope", cue:"hope", gloss:"hope＝希望", sentence:"We hope ___ the game this Saturday.", base:"win", options:["to win","winning"], answer:"to win", zh:"我們希望這週六的比賽能贏。", why:"hope＝希望：贏球還沒發生，「往前看」→ to win" },
        { id:"s1-03", rule:"to", trigger:"plan", cue:"plans", gloss:"plan＝打算", sentence:"My family plans ___ Kenting this summer.", base:"visit", options:["to visit","visiting"], answer:"to visit", zh:"我們家打算今年夏天去墾丁玩。", why:"plan＝打算：去墾丁還沒發生，「往前看」→ to visit" },
        { id:"s1-04", rule:"to", trigger:"decide", cue:"decided", gloss:"decide＝決定", sentence:"Tom decided ___ the basketball team.", base:"join", options:["to join","joining"], answer:"to join", zh:"Tom 決定加入籃球隊。", why:"decide＝決定：決定時還沒入隊，「往前看」→ to join" },
        { id:"s1-05", rule:"to", trigger:"want", cue:"want", gloss:"want＝想要", sentence:"Do you want ___ to the night market?", base:"go", options:["to go","going"], answer:"to go", zh:"你想去夜市嗎？", why:"want＝想要「去」做：去夜市還沒發生 → to go" },
        { id:"s1-06", rule:"to", trigger:"hope", cue:"hopes", gloss:"hope＝希望", sentence:"My brother hopes ___ a doctor in the future.", base:"become", options:["to become","becoming"], answer:"to become", zh:"我哥哥希望將來能當醫生。", why:"hope＝希望：當醫生是未來的事，「往前看」→ to become" },
        { id:"s1-07", rule:"ing", trigger:"enjoy", cue:"enjoys", gloss:"enjoy＝享受", sentence:"My sister enjoys ___ comic books.", base:"read", options:["to read","reading"], answer:"reading", zh:"我妹妹很喜歡看漫畫。", why:"enjoy＝享受「看漫畫這件事」→ reading" },
        { id:"s1-08", rule:"ing", trigger:"finish", cue:"finished", gloss:"finish＝完成", sentence:"Mom finished ___ the dishes.", base:"wash", options:["to wash","washing"], answer:"washing", zh:"媽媽洗完碗了。", why:"finish＝完成「洗碗這件事」→ washing" },
        { id:"s1-09", rule:"ing", trigger:"practice", cue:"practices", gloss:"practice＝練習", sentence:"Kevin practices ___ English every night.", base:"speak", options:["to speak","speaking"], answer:"speaking", zh:"Kevin 每天晚上都會練習說英文。", why:"practice＝練習「說英文這件事」→ speaking" },
        { id:"s1-10", rule:"ing", trigger:"keep", cue:"kept", gloss:"keep＝一直、持續", sentence:"The baby kept ___ all night.", base:"cry", options:["to cry","crying"], answer:"crying", zh:"小寶寶整晚哭個不停。", why:"keep＝持續「哭這件事」→ crying" },
        { id:"s1-11", rule:"ing", trigger:"enjoy", cue:"enjoy", gloss:"enjoy＝享受", sentence:"Do you enjoy ___ to music?", base:"listen", options:["to listen","listening"], answer:"listening", zh:"你喜歡聽音樂嗎？", why:"enjoy＝享受「聽音樂這件事」→ listening" },
        { id:"s1-12", rule:"ing", trigger:"keep", cue:"Keep", gloss:"keep＝一直、持續", sentence:"Keep ___! You can do it!", base:"try", options:["to try","trying"], answer:"trying", zh:"繼續努力！你一定做得到！", why:"keep＝持續「努力這件事」→ trying" }
      ]
    },
    {
      id: 2, title: "更多動詞", subtitle: "往前看家族 vs 看那件事家族", roundSize: 8, reviewCount: 2,
      intro: [
        { title: "→ 往前看家族", body: "這些字都在「往前想去做」，後面接 to V。", chips: "to" },
        storyCard("to", "to", "每一句的事情都還沒發生，所以都是 to V。"),
        { title: "📦 看那件事家族", body: "這些字都在「處理一件事」，後面接 V-ing。", chips: "ing" },
        storyCard("ing", "ing", "每一句都在處理一件事（打籃球、練習、寫功課），所以都是 V-ing。"),
        { title: "小提醒", body: "mind、avoid、give up 雖然還沒做，但它們是在「處理一件事」：介意它、避開它、放棄它，所以接 V-ing。spend＋時間＝把時間花在一件事上 → V-ing。" }
      ],
      items: [
        { id:"s2-01", rule:"to", trigger:"need", cue:"need", gloss:"need＝需要", sentence:"You need ___ more water.", base:"drink", options:["to drink","drinking"], answer:"to drink", zh:"你需要多喝水。", why:"need＝需要「去」做：多喝水還沒做，「往前看」→ to drink" },
        { id:"s2-02", rule:"to", trigger:"would like", cue:"would like", gloss:"would like＝想要（較客氣）", sentence:"I would like ___ a question.", base:"ask", options:["to ask","asking"], answer:"to ask", zh:"我想問一個問題。", why:"would like＝想要：問問題還沒發生，「往前看」→ to ask" },
        { id:"s2-03", rule:"to", trigger:"learn", cue:"learning", gloss:"learn＝學（會）", sentence:"My little brother is learning ___ a bike.", base:"ride", options:["to ride","riding"], answer:"to ride", zh:"我弟弟正在學騎腳踏車。", why:"learn＝學會：目標是會騎車，「往前看」→ to ride" },
        { id:"s2-04", rule:"to", trigger:"promise", cue:"promised", gloss:"promise＝答應", sentence:"Dad promised ___ me to the zoo.", base:"take", options:["to take","taking"], answer:"to take", zh:"爸爸答應要帶我去動物園。", why:"promise＝答應：帶我去是之後的事，「往前看」→ to take" },
        { id:"s2-05", rule:"to", trigger:"agree", cue:"agreed", gloss:"agree＝同意", sentence:"We agreed ___ at the MRT station.", base:"meet", options:["to meet","meeting"], answer:"to meet", zh:"我們約好在捷運站碰面。", why:"agree＝同意：碰面還沒發生，「往前看」→ to meet" },
        { id:"s2-06", rule:"to", trigger:"refuse", cue:"refused", gloss:"refuse＝拒絕", sentence:"The little boy refused ___ his vegetables.", base:"eat", options:["to eat","eating"], answer:"to eat", zh:"那個小男孩不肯吃青菜。", why:"refuse＝拒絕「去」做：還沒吃，「往前看」→ to eat" },
        { id:"s2-07", rule:"ing", trigger:"mind", cue:"mind", gloss:"mind＝介意", sentence:"Do you mind ___ the window?", base:"open", options:["to open","opening"], answer:"opening", zh:"你介意開一下窗戶嗎？", why:"mind＝介意「開窗這件事」→ opening" },
        { id:"s2-08", rule:"ing", trigger:"avoid", cue:"avoid", gloss:"avoid＝避免", sentence:"Please avoid ___ your phone in class.", base:"use", options:["to use","using"], answer:"using", zh:"上課時請避免使用手機。", why:"avoid＝避免「用手機這件事」→ using" },
        { id:"s2-09", rule:"ing", trigger:"give up", cue:"give up", gloss:"give up＝放棄", sentence:"Don't give up ___ the guitar!", base:"play", options:["to play","playing"], answer:"playing", zh:"別放棄彈吉他！", why:"give up＝放棄「彈吉他這件事」→ playing" },
        { id:"s2-10", rule:"ing", trigger:"quit", cue:"quit", gloss:"quit＝戒掉、不再", sentence:"My uncle quit ___ two years ago.", base:"smoke", options:["to smoke","smoking"], answer:"smoking", zh:"我叔叔兩年前就戒菸了。", why:"quit＝戒掉「抽菸這件事」→ smoking" },
        { id:"s2-11", rule:"ing", trigger:"spend", cue:"spent", gloss:"spend＝花（時間）", sentence:"We spent two hours ___ the house.", base:"clean", options:["to clean","cleaning"], answer:"cleaning", zh:"我們花了兩個小時打掃家裡。", why:"spend＝把時間花在「打掃這件事」上 → cleaning" },
        { id:"s2-12", rule:"ing", trigger:"be busy", cue:"busy", gloss:"be busy＝忙著", sentence:"Mom is busy ___ dinner.", base:"cook", options:["to cook","cooking"], answer:"cooking", zh:"媽媽正忙著煮晚餐。", why:"be busy＝忙著「煮晚餐這件事」→ cooking" }
      ]
    },
    {
      id: 3, title: "兩個都可以", subtitle: "like、love、hate、start、begin", roundSize: 8, reviewCount: 2,
      intro: [
        { title: "兩個都可以", body: "like、love、hate、start、begin 後面接 to V 或 V-ing 都對，意思幾乎一樣。", chips: "both", examples: [
          { en: "I like to swim.", hl: "to swim", zh: "我喜歡游泳。", form: "both" },
          { en: "I like swimming.", hl: "swimming", zh: "我喜歡游泳。", form: "both" },
          { en: "It started to rain.", hl: "to rain", zh: "開始下雨了。", form: "both" },
          { en: "It started raining.", hl: "raining", zh: "開始下雨了。", form: "both" }
        ] },
        { title: "可是 enjoy、want 不行！", body: "enjoy 是享受「那件事」，只能接 V-ing；want 是「想要去做」，只能接 to V。這一關有三個按鈕：to V、V-ing、兩個都可以。", examples: [
          { en: "I enjoy swimming.", hl: "swimming", zh: "我很享受游泳。", form: "ing" },
          { en: "I want to swim.", hl: "to swim", zh: "我想去游泳。", form: "to" }
        ] }
      ],
      items: [
        { id:"s3-01", rule:"both", trigger:"start", cue:"started", gloss:"start＝開始", sentence:"It started ___ after lunch.", base:"rain", options:["to rain","raining","兩個都可以"], answer:"兩個都可以", zh:"午餐後開始下雨了。", why:"start 兩個都可以：started to rain＝started raining" },
        { id:"s3-02", rule:"both", trigger:"like", cue:"like", gloss:"like＝喜歡", sentence:"I like ___ in the shower.", base:"sing", options:["to sing","singing","兩個都可以"], answer:"兩個都可以", zh:"我喜歡邊洗澡邊唱歌。", why:"like 兩個都可以：like to sing＝like singing" },
        { id:"s3-03", rule:"both", trigger:"love", cue:"loves", gloss:"love＝愛", sentence:"My grandma loves ___ in the park.", base:"walk", options:["to walk","walking","兩個都可以"], answer:"兩個都可以", zh:"我奶奶很愛在公園散步。", why:"love 兩個都可以：loves to walk＝loves walking" },
        { id:"s3-04", rule:"both", trigger:"hate", cue:"hate", gloss:"hate＝討厭", sentence:"I hate ___ up early on Sundays.", base:"get", options:["to get","getting","兩個都可以"], answer:"兩個都可以", zh:"我很討厭星期天還得早起。", why:"hate 兩個都可以：hate to get up＝hate getting up" },
        { id:"s3-05", rule:"both", trigger:"begin", cue:"began", gloss:"begin＝開始", sentence:"Everyone began ___ at his joke.", base:"laugh", options:["to laugh","laughing","兩個都可以"], answer:"兩個都可以", zh:"大家聽了他的笑話都笑了起來。", why:"begin 兩個都可以：began to laugh＝began laughing" },
        { id:"s3-06", rule:"both", trigger:"start", cue:"started", gloss:"start＝開始", sentence:"Mia started ___ the piano when she was five.", base:"play", options:["to play","playing","兩個都可以"], answer:"兩個都可以", zh:"Mia 五歲就開始彈鋼琴了。", why:"start 兩個都可以：started to play＝started playing" },
        { id:"s3-07", rule:"to", trigger:"want", cue:"wants", gloss:"want＝想要", sentence:"My little sister wants ___ a singer.", base:"be", options:["to be","being","兩個都可以"], answer:"to be", zh:"我妹妹想當歌手。", why:"want 只能接 to V：想要「去」當歌手 → to be" },
        { id:"s3-08", rule:"to", trigger:"decide", cue:"decided", gloss:"decide＝決定", sentence:"We decided ___ a taxi home.", base:"take", options:["to take","taking","兩個都可以"], answer:"to take", zh:"我們決定搭計程車回家。", why:"decide 只能接 to V：決定之後才「去」搭車 → to take" },
        { id:"s3-09", rule:"to", trigger:"refuse", cue:"refused", gloss:"refuse＝拒絕", sentence:"Ken refused ___ sorry.", base:"say", options:["to say","saying","兩個都可以"], answer:"to say", zh:"Ken 不肯道歉。", why:"refuse 只能接 to V：不肯「去」說對不起 → to say" },
        { id:"s3-10", rule:"ing", trigger:"enjoy", cue:"enjoyed", gloss:"enjoy＝享受", sentence:"We enjoyed ___ the baseball game.", base:"watch", options:["to watch","watching","兩個都可以"], answer:"watching", zh:"我們看棒球比賽看得很開心。", why:"enjoy 只能接 V-ing：享受「看球賽這件事」→ watching" },
        { id:"s3-11", rule:"ing", trigger:"finish", cue:"finished", gloss:"finish＝完成", sentence:"Jenny finished ___ her report last night.", base:"write", options:["to write","writing","兩個都可以"], answer:"writing", zh:"Jenny 昨晚把報告寫完了。", why:"finish 只能接 V-ing：完成「寫報告這件事」→ writing" },
        { id:"s3-12", rule:"ing", trigger:"be busy", cue:"busy", gloss:"be busy＝忙著", sentence:"I'm busy ___ for the test.", base:"study", options:["to study","studying","兩個都可以"], answer:"studying", zh:"我正忙著準備考試。", why:"be busy 只能接 V-ing：忙「讀書這件事」→ studying" }
      ]
    },
    {
      id: 4, title: "介系詞後面", subtitle: "介系詞＋V-ing、動作當主詞", roundSize: 8, reviewCount: 2,
      mustCover: ["subject", "prep"],
      intro: [
        { title: "介系詞後面要接名詞", body: "at、in、of、for、about、before、after、without 是介系詞，後面要接「名詞」。動作要放進去，就得先打包成一件事 → V-ing。", chips: "prep", examples: [
          { en: "Amy is good at drawing.", hl: "drawing", zh: "Amy 很會畫畫。", form: "ing" },
          { en: "Thank you for helping me.", hl: "helping", zh: "謝謝你幫我。", form: "ing" }
        ] },
        { title: "動作當主詞，也要變成一件事", body: "動作放在句子最前面當主詞時，也要先變成一件事：Swimming is fun.（不能說 Swim is fun.）", examples: [
          { en: "Swimming is fun.", hl: "Swimming", zh: "游泳很好玩。", form: "ing" },
          { en: "Playing games too much is bad for your eyes.", hl: "Playing", zh: "打電動打太多對眼睛不好。", form: "ing" }
        ] },
        { title: "別忘了往前看", body: "這一關也會混進 want、decide 這些「往前看」的字，看清楚關鍵字再選。" }
      ],
      items: [
        { id:"s4-01", rule:"prep", trigger:"good at", cue:"good at", gloss:"good at＝擅長", sentence:"Amy is good at ___ pictures.", base:"draw", options:["to draw","drawing"], answer:"drawing", zh:"Amy 很會畫畫。", why:"good at 的 at 是介系詞，要接名詞 → drawing" },
        { id:"s4-02", rule:"prep", trigger:"interested in", cue:"interested in", gloss:"interested in＝對…有興趣", sentence:"Lucy is interested in ___ cookies.", base:"bake", options:["to bake","baking"], answer:"baking", zh:"Lucy 對烤餅乾很有興趣。", why:"interested in 的 in 是介系詞，要接名詞 → baking" },
        { id:"s4-03", rule:"prep", trigger:"afraid of", cue:"afraid of", gloss:"afraid of＝害怕", sentence:"My little brother is afraid of ___ alone.", base:"sleep", options:["to sleep","sleeping"], answer:"sleeping", zh:"我弟弟很怕一個人睡。", why:"afraid of 的 of 是介系詞，要接名詞 → sleeping" },
        { id:"s4-04", rule:"prep", trigger:"tired of", cue:"tired of", gloss:"tired of＝厭倦", sentence:"I'm tired of ___ for the bus.", base:"wait", options:["to wait","waiting"], answer:"waiting", zh:"我已經等公車等到很煩了。", why:"tired of 的 of 是介系詞，要接名詞 → waiting" },
        { id:"s4-05", rule:"prep", trigger:"thank you for", cue:"Thank you for", gloss:"thank you for＝謝謝你…", sentence:"Thank you for ___ me to your party.", base:"invite", options:["to invite","inviting"], answer:"inviting", zh:"謝謝你邀請我參加你的派對。", why:"thank you for 的 for 是介系詞，要接名詞 → inviting" },
        { id:"s4-06", rule:"prep", trigger:"how about", cue:"How about", gloss:"how about＝…如何？", sentence:"How about ___ a movie tonight?", base:"watch", options:["to watch","watching"], answer:"watching", zh:"今晚來看部電影怎麼樣？", why:"how about 的 about 是介系詞，要接名詞 → watching" },
        { id:"s4-07", rule:"prep", trigger:"before", cue:"before", gloss:"before＝在…之前", sentence:"Brush your teeth before ___ to bed.", base:"go", options:["to go","going"], answer:"going", zh:"睡覺前要刷牙。", why:"before 在這裡當介系詞，要接名詞 → going" },
        { id:"s4-08", rule:"prep", trigger:"after", cue:"after", gloss:"after＝在…之後", sentence:"We had ice cream after ___ the game.", base:"win", options:["to win","winning"], answer:"winning", zh:"贏了比賽之後，我們去吃了冰淇淋。", why:"after 在這裡當介系詞，要接名詞 → winning" },
        { id:"s4-09", rule:"prep", trigger:"without", cue:"without", gloss:"without＝沒有…", sentence:"He left without ___ goodbye.", base:"say", options:["to say","saying"], answer:"saying", zh:"他沒說再見就走了。", why:"without 是介系詞，要接名詞 → saying" },
        { id:"s4-10", rule:"subject", trigger:"(主詞)", sentence:"___ in the river is dangerous.", base:"swim", options:["Swim","Swimming"], answer:"Swimming", zh:"在河裡游泳很危險。", why:"動作當主詞，要先變成「一件事」→ Swimming" },
        { id:"s4-11", rule:"subject", trigger:"(主詞)", sentence:"___ too much sugar is bad for your health.", base:"eat", options:["Eat","Eating"], answer:"Eating", zh:"吃太多糖對健康不好。", why:"動作當主詞，要先變成「吃太多糖這件事」→ Eating" },
        { id:"s4-12", rule:"to", trigger:"want", cue:"want", gloss:"want＝想要", sentence:"I want ___ a cake for Mom's birthday.", base:"make", options:["to make","making"], answer:"to make", zh:"我想做一個蛋糕幫媽媽慶生。", why:"want＝想要「去」做：做蛋糕還沒發生 → to make" },
        { id:"s4-13", rule:"to", trigger:"decide", cue:"decided", gloss:"decide＝決定", sentence:"Lisa decided ___ her hair short.", base:"cut", options:["to cut","cutting"], answer:"to cut", zh:"Lisa 決定把頭髮剪短。", why:"decide＝決定：剪頭髮是之後的事，「往前看」→ to cut" },
        { id:"s4-14", rule:"to", trigger:"promise", cue:"promise", gloss:"promise＝答應", sentence:"I promise ___ more careful next time.", base:"be", options:["to be","being"], answer:"to be", zh:"我保證下次會更小心。", why:"promise＝答應：小心是下次的事，「往前看」→ to be" }
      ]
    },
    {
      id: 5, title: "意思會變", subtitle: "為了 to V；stop／remember／forget", roundSize: 8, reviewCount: 2,
      mustCover: ["purpose", "change:stop", "change:remember", "change:forget"],
      intro: [
        { title: "to 也可以表示「為了」", body: "to 往前看，所以也能表示「為了去做…」。", examples: [
          { en: "I went to the store to buy milk.", hl: "to buy", zh: "我去商店買牛奶。（為了買牛奶）", form: "to" }
        ] },
        { title: "stop：停下來去做 vs 停掉這件事", body: "stop to V：停下手邊的事，「去」做另一件事。stop V-ing：停掉「這件事」。", examples: [
          { en: "He stopped to buy a drink.", hl: "to buy", zh: "他停下來去買飲料。", form: "to" },
          { en: "He stopped drinking cola.", hl: "drinking", zh: "他不再喝可樂了。", form: "ing" }
        ] },
        { title: "remember：記得要去做 vs 記得做過", body: "remember to V：還沒做，記得「要去」做。remember V-ing：已經做過，記得「那件事」。", examples: [
          { en: "Remember to lock the door.", hl: "to lock", zh: "記得要鎖門。", form: "to" },
          { en: "I remember locking the door.", hl: "locking", zh: "我記得我鎖過門了。", form: "ing" }
        ] },
        { title: "forget：忘了要做 vs 忘不了那件事", body: "forget to V：忘了「要去」做，結果沒做。forget V-ing：說的是「做過的那件事」，常用 never forget（永遠忘不了）。", examples: [
          { en: "I forgot to bring my umbrella.", hl: "to bring", zh: "我忘了帶傘。", form: "to" },
          { en: "I'll never forget meeting you.", hl: "meeting", zh: "我永遠忘不了遇見你。", form: "ing" }
        ] },
        { title: "先讀情境", body: "這一關每題都有「情境」。先讀情境再判斷：是要「往前去做」，還是在說「那件事」？" }
      ],
      items: [
        { id:"s5-01", rule:"purpose", trigger:"(目的)", hint:"情境：Lisa 想看書，就去了圖書館。", sentence:"Lisa went to the library ___ some books.", base:"borrow", options:["to borrow","borrowing"], answer:"to borrow", zh:"Lisa 去圖書館借書。", why:"為了「去」借書（目的）→ to borrow" },
        { id:"s5-02", rule:"purpose", trigger:"(目的)", hint:"情境：Lily 想要一台新腳踏車，每天都把零用錢存起來。", sentence:"Lily is saving money ___ a new bike.", base:"buy", options:["to buy","buying"], answer:"to buy", zh:"Lily 在存錢，想買一台新腳踏車。", why:"為了「去」買新腳踏車（目的）→ to buy" },
        { id:"s5-03", rule:"change", sense:"to", trigger:"stop", cue:"stopped", gloss:"stop＝停", hint:"情境：Ben 走在路上，口很渴，看到一家飲料店。", sentence:"Ben stopped ___ a drink.", base:"buy", options:["to buy","buying"], answer:"to buy", zh:"Ben 停下來去買飲料。", why:"stop to V＝停下來「去」做另一件事 → to buy" },
        { id:"s5-04", rule:"change", sense:"ing", trigger:"stop", cue:"stopped", gloss:"stop＝停", hint:"情境：醫生說 Ben 喝太多可樂了。", sentence:"Ben stopped ___ cola.", base:"drink", options:["to drink","drinking"], answer:"drinking", zh:"Ben 不再喝可樂了。", why:"stop V-ing＝停掉「喝可樂這件事」→ drinking" },
        { id:"s5-05", rule:"change", sense:"to", trigger:"stop", cue:"stopped", gloss:"stop＝停", hint:"情境：Jenny 在公園跑步，看到一位老先生跌倒了。", sentence:"Jenny stopped ___ the old man.", base:"help", options:["to help","helping"], answer:"to help", zh:"Jenny 停下來去扶那位老先生。", why:"stop to V＝停下跑步，「去」扶老先生 → to help" },
        { id:"s5-06", rule:"change", sense:"ing", trigger:"stop", cue:"stopped", gloss:"stop＝停", hint:"情境：同學們在教室裡聊天，老師一走進來，教室就安靜了。", sentence:"The students stopped ___ when the teacher came in.", base:"talk", options:["to talk","talking"], answer:"talking", zh:"老師一走進來，學生們就不講話了。", why:"stop V-ing＝停掉「講話這件事」→ talking" },
        { id:"s5-07", rule:"change", sense:"to", trigger:"remember", cue:"remember", gloss:"remember＝記得", hint:"情境：快要下雨了，媽媽出門前提醒你。", sentence:"Please remember ___ the windows.", base:"close", options:["to close","closing"], answer:"to close", zh:"記得要把窗戶關好喔。", why:"remember to V＝記得「要去」做：窗還沒關 → to close" },
        { id:"s5-08", rule:"change", sense:"ing", trigger:"remember", cue:"remembers", gloss:"remember＝記得", hint:"情境：爸爸帶我回到他讀過的小學，想起以前的事。", sentence:"Dad remembers ___ soccer here.", base:"play", options:["to play","playing"], answer:"playing", zh:"爸爸記得以前在這裡踢過足球。", why:"remember V-ing＝記得「踢過球這件事」→ playing" },
        { id:"s5-09", rule:"change", sense:"to", trigger:"remember", cue:"remembered", gloss:"remember＝記得", hint:"情境：Ben 出門前突然想到：狗狗還沒吃早餐！", sentence:"Ben remembered ___ the dog.", base:"feed", options:["to feed","feeding"], answer:"to feed", zh:"Ben 有記得要餵狗。", why:"remember to V＝記得「要去」做：狗還沒餵 → to feed" },
        { id:"s5-10", rule:"change", sense:"ing", trigger:"remember", cue:"remembers", gloss:"remember＝記得", hint:"情境：Amy 看著小時候的照片，想起五歲時的事。", sentence:"Amy remembers ___ to the zoo with her dad.", base:"go", options:["to go","going"], answer:"going", zh:"Amy 記得小時候跟爸爸去過動物園。", why:"remember V-ing＝記得「去過動物園這件事」→ going" },
        { id:"s5-11", rule:"change", sense:"to", trigger:"forget", cue:"forgot", gloss:"forget＝忘記", hint:"情境：Tom 到了學校才發現，昨天的功課一個字都沒寫。", sentence:"Tom forgot ___ his homework.", base:"do", options:["to do","doing"], answer:"to do", zh:"Tom 忘了寫功課。", why:"forget to V＝忘了「要去」做：結果沒寫 → to do" },
        { id:"s5-12", rule:"change", sense:"ing", trigger:"forget", cue:"forget", gloss:"forget＝忘記", hint:"情境：Mia 去年第一次在日本看到雪，覺得好美。", sentence:"Mia will never forget ___ snow in Japan.", base:"see", options:["to see","seeing"], answer:"seeing", zh:"Mia 永遠忘不了在日本看到雪的那一刻。", why:"never forget V-ing＝忘不了「看過雪這件事」→ seeing" }
      ]
    },
    {
      id: 6, title: "大挑戰", subtitle: "最後兩個陷阱＋全部混合", roundSize: 10, reviewCount: 4,
      mustCover: ["pattern:look forward to", "pattern:It takes", "spend"],
      intro: [
        { title: "陷阱一：look forward to", body: "這個 to 後面可以接名詞（look forward to the trip），所以它是介系詞，後面要接 V-ing。", examples: [
          { en: "I'm looking forward to seeing you.", hl: "to seeing", zh: "我很期待見到你。", form: "ing" }
        ] },
        { title: "陷阱二：spend 和 It takes", body: "spend＋時間＋V-ing：把時間花在「一件事」上。It takes＋人＋時間＋to V：要花多少時間「去」完成。兩句意思一樣！", examples: [
          { en: "I spend 20 minutes walking to school.", hl: "walking", zh: "我走路上學要花 20 分鐘。", form: "ing" },
          { en: "It takes me 20 minutes to walk to school.", hl: "to walk", zh: "我走路上學要花 20 分鐘。", form: "to" }
        ] },
        { title: "全部混在一起！", body: "最後一關會把前面學過的都混在一起。卡住時，回到那句話：to 往前看，ing 看那件事。" }
      ],
      items: [
        { id:"s6-01", rule:"pattern", trigger:"look forward to", cue:"looking forward", gloss:"look forward to＝期待", sentence:"I'm looking forward ___ you again.", base:"see", options:["to see","to seeing"], answer:"to seeing", zh:"我很期待再見到你。", why:"look forward to 的 to 是介系詞（可接 the trip）→ to seeing" },
        { id:"s6-02", rule:"pattern", trigger:"look forward to", cue:"looking forward", gloss:"look forward to＝期待", sentence:"Kevin is looking forward ___ his grandma.", base:"visit", options:["to visit","to visiting"], answer:"to visiting", zh:"Kevin 很期待去看奶奶。", why:"look forward to 的 to 是介系詞，要接名詞 → to visiting" },
        { id:"s6-03", rule:"pattern", trigger:"It takes", cue:"It takes", gloss:"It takes＝要花（時間）", sentence:"It takes me twenty minutes ___ to school.", base:"walk", options:["to walk","walking"], answer:"to walk", zh:"我走路去學校要花二十分鐘。", why:"It takes 時間「去」完成一件事 → to walk" },
        { id:"s6-04", rule:"pattern", trigger:"It takes", cue:"It takes", gloss:"It takes＝要花（時間）", sentence:"It takes my mom an hour ___ dinner.", base:"cook", options:["to cook","cooking"], answer:"to cook", zh:"我媽媽煮一頓晚餐要花一個小時。", why:"It takes＋時間＋to V：花時間「去」煮飯 → to cook" },
        { id:"s6-05", rule:"ing", trigger:"spend", cue:"spend", gloss:"spend＝花（時間）", sentence:"I spend an hour ___ the piano every day.", base:"practice", options:["to practice","practicing"], answer:"practicing", zh:"我每天花一個小時練鋼琴。", why:"spend＋時間＋V-ing：時間花在「練琴這件事」上 → practicing" },
        { id:"s6-06", rule:"ing", trigger:"spend", cue:"spends", gloss:"spend＝花（時間）", sentence:"My brother spends too much time ___ games.", base:"play", options:["to play","playing"], answer:"playing", zh:"我哥哥花太多時間打電動了。", why:"spend＋時間＋V-ing：時間花在「打電動這件事」上 → playing" },
        { id:"s6-07", rule:"to", trigger:"would like", cue:"Would you like", gloss:"would like＝想要（較客氣）", sentence:"Would you like ___ a walk with me?", base:"take", options:["to take","taking","兩個都可以"], answer:"to take", zh:"你要不要跟我一起去散步？", why:"would like 只能接 to V（跟 like 不同）：散步還沒發生 → to take" },
        { id:"s6-08", rule:"ing", trigger:"avoid", cue:"avoided", gloss:"avoid＝避免", sentence:"Tom avoided ___ at me all day.", base:"look", options:["to look","looking","兩個都可以"], answer:"looking", zh:"Tom 一整天都故意不看我。", why:"avoid＝避免「看我這件事」→ looking" },
        { id:"s6-09", rule:"both", trigger:"hate", cue:"hates", gloss:"hate＝討厭", sentence:"Grandpa hates ___ in line.", base:"wait", options:["to wait","waiting","兩個都可以"], answer:"兩個都可以", zh:"爺爺最討厭排隊了。", why:"hate 兩個都可以：hates to wait＝hates waiting" },
        { id:"s6-10", rule:"prep", trigger:"interested in", cue:"interested in", gloss:"interested in＝對…有興趣", sentence:"Are you interested in ___ the school band?", base:"join", options:["to join","joining","兩個都可以"], answer:"joining", zh:"你有興趣加入學校樂團嗎？", why:"interested in 的 in 是介系詞，要接名詞 → joining" },
        { id:"s6-11", rule:"change", sense:"to", trigger:"forget", cue:"forgot", gloss:"forget＝忘記", hint:"情境：媽媽請爸爸下班順便買牛奶，結果爸爸兩手空空回家。", sentence:"Dad forgot ___ milk on his way home.", base:"buy", options:["to buy","buying"], answer:"to buy", zh:"爸爸回家路上忘了買牛奶。", why:"forget to V＝忘了「要去」做：結果沒買 → to buy" },
        { id:"s6-12", rule:"purpose", trigger:"(目的)", hint:"情境：今天風很大，我們想放風箏，就去了公園。", sentence:"We went to the park ___ kites.", base:"fly", options:["to fly","flying"], answer:"to fly", zh:"我們去公園放風箏。", why:"為了「去」放風箏（目的）→ to fly" }
      ]
    }
  ];

  return { version: 1, verbs, stories, stages };
})();
