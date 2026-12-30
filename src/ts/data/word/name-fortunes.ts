import { NameFortune, NameFortuneOther, NameFortuneSick, NameNumFortune } from '../entity/entity';

// 吉凶等級是民間流傳的說法，說明文字由本站撰寫

/** 五行順序，每一個生下一個，剋再下一個 */
const Types = ['木', '火', '土', '金', '水'];

/** 三才吉凶，依天格、人格、地格（木火土金水）排列 */
const ThreeLucks: { [sky: string]: { [person: string]: string[] } } = {
    木: {
        木: ['吉', '吉', '吉', '凶多吉少', '凶']
        , 火: ['吉', '平', '吉', '凶', '凶']
        , 土: ['凶', '平', '凶', '吉多於凶', '凶']
        , 金: ['凶', '凶', '凶', '凶', '凶']
        , 水: ['吉', '凶', '凶', '凶', '平']
    }
    , 火: {
        木: ['吉', '吉', '吉', '凶', '凶']
        , 火: ['吉', '平', '凶', '凶', '凶']
        , 土: ['吉多於凶', '吉', '吉', '吉', '吉多於凶']
        , 金: ['凶', '凶', '凶', '凶', '凶']
        , 水: ['凶', '凶', '凶', '凶', '凶']
    }
    , 土: {
        木: ['平', '平', '凶', '凶', '凶']
        , 火: ['吉', '平', '吉', '吉多於凶', '凶']
        , 土: ['凶', '吉', '吉', '吉', '凶']
        , 金: ['凶', '凶', '吉', '吉', '吉']
        , 水: ['凶', '凶', '凶', '凶', '凶']
    }
    , 金: {
        木: ['凶', '凶', '凶', '凶', '凶']
        , 火: ['凶', '凶', '凶', '凶', '凶']
        , 土: ['平', '平', '吉', '吉', '凶']
        , 金: ['凶', '凶', '吉', '凶', '凶']
        , 水: ['凶', '凶', '吉多於凶', '吉', '凶']
    }
    , 水: {
        木: ['吉', '吉', '吉', '凶', '凶']
        , 火: ['凶', '凶', '凶', '凶', '凶']
        , 土: ['凶', '凶', '凶', '凶', '凶']
        , 金: ['凶', '凶', '吉', '平', '凶']
        , 水: ['凶', '凶', '凶', '凶', '凶']
    }
};

type Relation = 'same' | 'give' | 'receive' | 'control' | 'controlled';

/**
 * 五行 a 對 b 的關係
 */
function relation(a: string, b: string): Relation {
    return (['same', 'give', 'control', 'controlled', 'receive'] as Relation[])[(Types.indexOf(b) - Types.indexOf(a) + 5) % 5];
}

const RelationTexts: { [key in Relation]: (a: string, b: string) => string } = {
    same: (a) => '同為' + a
    , give: (a, b) => a + '生' + b
    , receive: (a, b) => b + '生' + a
    , control: (a, b) => a + '剋' + b
    , controlled: (a, b) => b + '剋' + a
};

/** 人格對天格 */
const SkyTexts: { [key in Relation]: string } = {
    same: '和長輩步調一致'
    , receive: '有長輩支持'
    , give: '樂於為長輩分憂'
    , controlled: '發展容易受到限制'
    , control: '有主見，但容易和長輩意見不同'
};

/** 人格對地格 */
const LandTexts: { [key in Relation]: string } = {
    same: '家庭和基礎安定'
    , receive: '有家人當後盾'
    , give: '願意照顧家人'
    , controlled: '身邊的事較費心'
    , control: '能掌握大局，也較操心'
};

/** 人格的五行 */
const PersonTexts = {
    木: '正直有上進心，喜歡按計畫做事。固執時，試著聽聽別人的看法。'
    , 火: '熱情有行動力，能帶動氣氛。容易急躁，重要的事先想一晚再決定。'
    , 土: '穩重守信，讓人放心。有時太保守，遇到好機會可以大膽一點。'
    , 金: '果斷重原則，做事有效率。說話比較直接，放軟語氣會更有說服力。'
    , 水: '聰明靈活，適應力好。想法多變，選定一個方向後要堅持久一點。'
};

const LuckTexts = {
    '吉': '整體平穩，適合照著計畫發展。'
    , '吉多於凶': '整體不錯，小地方多留意就好。'
    , '平': '好壞各半，結果多半看自己的努力。'
    , '凶多吉少': '阻力比助力多，做事前多準備一些。'
    , '凶': '阻力較多，做事宜穩，重要的決定多找人商量。'
};

function buildThree(sky: string, person: string, land: string): NameFortune {
    let luck = ThreeLucks[sky][person][Types.indexOf(land)];
    let up = relation(person, sky);
    let down = relation(person, land);
    let conflict = [up, down].some(r => r == 'control' || r == 'controlled');
    let content = '五行：\n天格' + sky + '、人格' + person + '、地格' + land + '。天格與人格' + RelationTexts[up](person, sky)
        + '，人格與地格' + RelationTexts[down](person, land) + '。';
    // 三才表和相生相剋的推論不一定相同
    if (luck == '凶' && !conflict) {
        content += '雖然沒有相剋，傳統的三才表仍列為凶。';
    } else if (luck == '吉' && conflict) {
        content += '雖然有相剋，傳統的三才表仍列為吉。';
    }
    return {
        type: sky + person + land
        , luck: luck
        , title: SkyTexts[up] + '，' + LandTexts[down] + '。' + LuckTexts[luck]
        , content: content + '\n\n個性：\n' + PersonTexts[person]
    };
}

/** 三才，125 種 */
export const NameFortunes: NameFortune[] = [];
Types.forEach(sky => Types.forEach(person => Types.forEach(land => NameFortunes.push(buildThree(sky, person, land)))));

/** 基礎運，人格與地格 */
export const NameFortuneBasics: NameFortuneOther[] = [
    { type: '木木', luck: '吉', content: '家人和同事步調一致，遇事能互相照應，根基穩固。' }
    , { type: '木火', luck: '吉', content: '樂於照顧家人和後輩，付出會得到回應。' }
    , { type: '木土', luck: '吉', content: '能掌握家裡和手邊的事，環境安定，適合長期發展。' }
    , { type: '木金', luck: '凶', content: '家裡或下屬的事常讓人分心，環境容易變動。先安頓好身邊再往外衝。' }
    , { type: '木水', luck: '凶', content: '有人支援，但環境漂浮不定。固定住所和收入，心就會安穩。' }
    , { type: '火木', luck: '吉', content: '家人是很好的後盾，做事有底氣。' }
    , { type: '火火', luck: '吉', content: '家裡熱鬧有活力，行動力強。小事別急著爭輸贏。' }
    , { type: '火土', luck: '吉', content: '肯為家人打算，家庭和事業都能慢慢累積。' }
    , { type: '火金', luck: '凶', content: '容易對家人或下屬要求太高。多說一句肯定的話，氣氛會不同。' }
    , { type: '火水', luck: '凶', content: '突發的事情較多，計畫常被打斷。預留時間和存款比較安心。' }
    , { type: '土木', luck: '凶', content: '被家裡或下屬的事牽著走，不容易安定。分工清楚就會改善。' }
    , { type: '土火', luck: '吉', content: '有家人支持，困難時能很快站起來。' }
    , { type: '土土', luck: '吉', content: '生活規律、家庭穩定，變化少但踏實。' }
    , { type: '土金', luck: '平', content: '願意栽培後輩，付出多一點，得失大致相當。' }
    , { type: '土水', luck: '凶', content: '家用或人手的管理較費心。金錢往來要有紀錄。' }
    , { type: '金木', luck: '凶', content: '對家人和下屬比較嚴格，容易有距離。多聽聽他們的想法。' }
    , { type: '金火', luck: '凶', content: '家裡或團隊的壓力大，容易疲累。需要給自己休息的空間。' }
    , { type: '金土', luck: '吉', content: '家庭提供安穩的支持，可以放心往前走。' }
    , { type: '金金', luck: '凶', content: '家人都有主見，容易各持己見。家中的大事先約好怎麼決定。' }
    , { type: '金水', luck: '凶', content: '為家人付出很多，自己卻少有休息。記得也要照顧自己。' }
    , { type: '水木', luck: '平', content: '疼愛家人，樂於付出。花費和體力要量力而為。' }
    , { type: '水火', luck: '凶', content: '和家人想法落差大，情緒容易起伏。冷靜之後再談。' }
    , { type: '水土', luck: '凶', content: '家裡的責任重，常覺得被綁住。找人分擔會輕鬆許多。' }
    , { type: '水金', luck: '吉', content: '家人和後輩幫得上忙，學習與發展都有依靠。' }
    , { type: '水水', luck: '凶', content: '感情豐富但環境多變。維持固定的作息和計畫會更安定。' }
];

/** 成功運，天格與人格 */
export const NameFortuneSuccess: NameFortuneOther[] = [
    { type: '木木', luck: '吉', content: '和長輩想法接近，容易得到支持，照著計畫走就能前進。' }
    , { type: '木火', luck: '吉', content: '有長輩或主管願意提拔，努力容易被看見。' }
    , { type: '木土', luck: '凶', content: '覺得受到管束，施展不開。先達成對方在意的事，再提自己的想法。' }
    , { type: '木金', luck: '凶', content: '和長輩或主管意見容易相左，要多花力氣才有成果。說理時語氣放軟。' }
    , { type: '木水', luck: '吉', content: '願意為長輩和團隊付出，久了會換來信任。' }
    , { type: '火木', luck: '吉', content: '常主動幫長輩或主管分憂，因此得到重用。' }
    , { type: '火火', luck: '吉', content: '和主管一樣有衝勁，合作起來很快。兩邊都急的時候，先停一下。' }
    , { type: '火土', luck: '吉', content: '長輩給的資源多，基礎打得穩，適合按部就班發展。' }
    , { type: '火金', luck: '凶', content: '工作上壓力大，標準常比別人嚴。先把時間和體力分配好。' }
    , { type: '火水', luck: '凶', content: '想改變現況，但容易和上面的人起衝突。挑對時機再開口。' }
    , { type: '土木', luck: '凶', content: '有自己的主張，不喜歡被安排。先說明理由，比直接反對有效。' }
    , { type: '土火', luck: '吉', content: '熱心替團隊做事，努力能換來升遷的機會。' }
    , { type: '土土', luck: '吉', content: '和長輩相處平實，進展不快但很可靠。' }
    , { type: '土金', luck: '吉', content: '有人在背後支持，專業容易受到肯定。' }
    , { type: '土水', luck: '凶', content: '想法常被否決，做事綁手綁腳。用小成果慢慢證明自己。' }
    , { type: '金木', luck: '凶', content: '上面的要求多，容易覺得受委屈。把期限和範圍先談清楚。' }
    , { type: '金火', luck: '凶', content: '個性直接，容易頂撞長輩。對事不對人，關係就會好轉。' }
    , { type: '金土', luck: '吉', content: '付出能讓長輩放心，職位和信用都會慢慢提升。' }
    , { type: '金金', luck: '凶', content: '兩邊都硬，誰也不讓誰。找第三個人協調會比較順。' }
    , { type: '金水', luck: '吉', content: '有人願意教、願意給機會，學習和升遷都比較快。' }
    , { type: '水木', luck: '吉', content: '得到長輩的栽培，適合進修和長期規劃。' }
    , { type: '水火', luck: '凶', content: '熱情容易被潑冷水。先把計畫寫清楚再提出來。' }
    , { type: '水土', luck: '平', content: '能管好事情，但和長輩之間要多些體諒，成敗看溝通。' }
    , { type: '水金', luck: '吉', content: '用專業替長輩解決問題，是很受信任的幫手。' }
    , { type: '水水', luck: '中凶', content: '隨和但缺少主見，機會容易流走。替自己訂一個明確的目標。' }
];

/** 社交運，人格與外格 */
export const NameFortuneSociality: NameFortuneOther[] = [
    { type: '木木', luck: '吉', content: '正直話不多，朋友認識越久越信任。別把疑問悶在心裡。' }
    , { type: '木火', luck: '半吉', content: '熱心助人，常把別人的事當自己的事，記得留點力氣給自己。' }
    , { type: '木土', luck: '吉', content: '有想法也有膽量，能帶動大家。少一點自信過頭，多一點傾聽。' }
    , { type: '木金', luck: '吉', content: '待人客氣、重視承諾，朋友願意把重要的事交給你。' }
    , { type: '木水', luck: '吉', content: '懂得請教別人，人際關係溫和，常得到好建議。' }
    , { type: '火木', luck: '半吉', content: '朋友多、點子多，常有人幫忙。耐心多一點會更好。' }
    , { type: '火火', luck: '凶', content: '熱情直接，容易一言不合。說話前先停三秒。' }
    , { type: '火土', luck: '吉', content: '親切大方，和誰都能聊，朋友會變成助力。' }
    , { type: '火金', luck: '凶', content: '說話較有稜角，容易在無意間得罪人。用提問代替指責。' }
    , { type: '火水', luck: '凶', content: '表面客氣，心裡常有防備。慢慢建立一兩段深厚的友誼就好。' }
    , { type: '土木', luck: '半吉', content: '重情義但不擅長拒絕，容易被朋友影響。學會說不。' }
    , { type: '土火', luck: '吉', content: '待人厚道，常有貴人相助，適合團隊合作。' }
    , { type: '土土', luck: '吉', content: '可靠守信，朋友不多但都長久。' }
    , { type: '土金', luck: '平', content: '懂得分寸，人際關係平穩，不特別熱絡也不得罪人。' }
    , { type: '土水', luck: '凶', content: '想管的事太多，朋友會有壓力。尊重別人的做法。' }
    , { type: '金木', luck: '凶', content: '重效率、講道理，容易讓人覺得有距離。多一點笑容。' }
    , { type: '金火', luck: '凶', content: '在團體中容易感到壓力，不愛表達感受。找信任的人聊聊。' }
    , { type: '金土', luck: '吉', content: '做事公道，朋友願意支持，適合擔任協調的角色。' }
    , { type: '金金', luck: '凶', content: '好勝心強，容易和人比較。欣賞別人的優點，路會更寬。' }
    , { type: '金水', luck: '凶', content: '為朋友付出多，卻不一定得到回報。量力而為就好。' }
    , { type: '水木', luck: '吉', content: '善解人意，很會照顧朋友，人緣好。' }
    , { type: '水火', luck: '吉', content: '反應快、會看場面，擅長說服別人。' }
    , { type: '水土', luck: '吉', content: '沉穩謹慎，合作時願意配合，能得到信任。' }
    , { type: '水金', luck: '吉', content: '懂得聆聽和學習，常遇到願意教你的人。' }
    , { type: '水水', luck: '吉', content: '靈活好相處，和各種人都聊得來。別忘了保留自己的主見。' }
];

/** 傳統上五行對應的身體部位與保養方式 */
const BodyTexts = {
    木: '木對應肝與筋骨，早點休息、多伸展。'
    , 火: '火對應心與血液循環，適度運動、保持心情平穩。'
    , 土: '土對應脾胃，三餐定時、少吃生冷。'
    , 金: '金對應肺與呼吸道，注意保暖、多到戶外走走。'
    , 水: '水對應腎與泌尿系統，多喝水、不要熬夜。'
};

/** 健康提醒，只列出傳統上建議多留意的三才，內容是一般保養，不是醫療建議 */
export const NameSicks: NameFortuneSick[] = [
    '木火水', '木土水', '木土木', '火金木', '火金火', '火水火', '土火水', '土土水', '土水土', '土水水'
    , '金木金', '金火金', '金火水', '金土水', '金金水', '水火水', '水土水', '水火土', '水水火'
].map(type => {
    let [sky, person, land] = Array.from(type);
    // 被剋的五行，沒有相剋時以地格為準
    let weak = [[sky, person], [person, land]].map(([a, b]) => {
        let r = relation(a, b);
        return r == 'control' ? b : r == 'controlled' ? a : '';
    }).filter((t, i, array) => t && array.indexOf(t) == i);
    return { type: type, content: (weak.length ? weak : [land]).map(t => BodyTexts[t]).join('\n') };
});

/** 1-81 數 */
export const NameNumFortunes: NameNumFortune[] = [
    { num: 1, luck: '吉', title: '好的開始', content: '凡事起頭順利，做事有主見，適合帶頭開創。別因為順利就忽略別人的意見。' }
    , { num: 2, luck: '凶', title: '左右搖擺', content: '容易猶豫，想做的事常停在半路。先定一個小目標，做完再往下走。' }
    , { num: 3, luck: '吉', title: '貴人與才華兼具', content: '頭腦靈活、學得快，和人合作容易有成果。記得把功勞分給一起努力的人。' }
    , { num: 4, luck: '凶', title: '根基不穩', content: '計畫常有變動，付出和收穫不一定成正比。多存一點本錢，少做沒把握的事。' }
    , { num: 5, luck: '吉', title: '平衡圓滿', content: '個性平和，人際和財務都容易維持平衡。照著自己的步調走就很好。' }
    , { num: 6, luck: '吉', title: '安穩有福', content: '做事踏實，身邊常有人幫忙。日子安穩時，也別忘了繼續進步。' }
    , { num: 7, luck: '吉', title: '獨立果斷', content: '意志堅定，能自己闖出成績。說話放軟一點，合作會更順利。' }
    , { num: 8, luck: '吉', title: '堅持到底', content: '肯吃苦又有耐心，慢慢累積會看到成果。遇到瓶頸時換個方法試試。' }
    , { num: 9, luck: '凶', title: '有才難展', content: '有能力但機會不多，容易覺得沒人懂自己。主動找伙伴，不要一個人扛。' }
    , { num: 10, luck: '凶', title: '需要重新整理', content: '事情容易做到一半就停住。把目標縮小、作息調好，再慢慢恢復步調。' }
    , { num: 11, luck: '吉', title: '慢慢回春', content: '踏實努力就會逐漸好轉，也能讓家人跟著安心。穩定比快速更重要。' }
    , { num: 12, luck: '凶', title: '力不從心', content: '想做的事多，力氣卻不夠。先把份內的事做好，不要勉強答應別人。' }
    , { num: 13, luck: '吉', title: '聰明有人緣', content: '反應快、口才好，學什麼都容易上手。專心在一兩件事上，成就會更高。' }
    , { num: 14, luck: '凶', title: '感情多波折', content: '和家人朋友容易有距離，努力不一定被看見。多溝通，也多照顧自己。' }
    , { num: 15, luck: '吉', title: '好人緣帶來好運', content: '待人和善，自然有人願意幫忙。保持謙虛，福氣會更長久。' }
    , { num: 16, luck: '吉', title: '眾人信任', content: '有度量，能把大家團結起來，適合擔任領導。做決定前多聽幾個人的意見。' }
    , { num: 17, luck: '半吉', title: '意志堅強', content: '遇到困難不輕易放棄，能突破難關。個性太硬時容易得罪人，留點餘地。' }
    , { num: 18, luck: '半吉', title: '目標明確', content: '有決心、有行動力，想要的多半能靠努力得到。不要太急，也別太固執。' }
    , { num: 19, luck: '凶', title: '好壞起伏大', content: '有才幹，但中途容易出狀況。做重要決定前先準備第二個方案。' }
    , { num: 20, luck: '凶', title: '事與願違', content: '計畫常趕不上變化，容易感到疲累。先休息、再整理，不要一次賭上全部。' }
    , { num: 21, luck: '吉', title: '獨當一面', content: '有領導能力，靠自己就能闖出名聲。成功之後別忘了留時間給家人。' }
    , { num: 22, luck: '凶', title: '後繼無力', content: '開頭有熱情，後來容易洩氣。把大事拆成小步驟，做完一步再走一步。' }
    , { num: 23, luck: '吉', title: '氣勢正旺', content: '有魄力，能從小地方做到大場面。順利時更要注意說話的分寸。' }
    , { num: 24, luck: '吉', title: '白手起家', content: '靠頭腦和勤勞累積財富，越到後來越穩。理財有計畫會更好。' }
    , { num: 25, luck: '半吉', title: '聰明但有個性', content: '能力好，眼光獨到。和人相處時多一點體貼，助力會更多。' }
    , { num: 26, luck: '凶', title: '大起大落', content: '經歷豐富，常在困難中找到出路。別把冒險當成習慣。' }
    , { num: 27, luck: '凶', title: '容易與人爭執', content: '有主見也有能力，但堅持己見會少了幫手。先聽完別人的話再回答。' }
    , { num: 28, luck: '凶', title: '常覺得孤單', content: '奔波勞累，和身邊的人聚少離多。固定留時間給重要的人。' }
    , { num: 29, luck: '半吉', title: '有智慧也有野心', content: '想法多、企圖心強，能做出成績。知足一點，會更快樂。' }
    , { num: 30, luck: '半吉', title: '成敗各半', content: '運氣起伏明顯，好的時候很好，壞的時候也很快。見好就收最重要。' }
    , { num: 31, luck: '吉', title: '仁智兼備', content: '頭腦清楚又得人心，能帶著大家前進。這是很穩健的一組數。' }
    , { num: 32, luck: '吉', title: '機會自己找上門', content: '常遇到願意提拔的人，抓住機會就能往上走。準備好自己，機會才留得住。' }
    , { num: 33, luck: '吉', title: '旭日東升', content: '積極有活力，容易成名。鋒芒太露時收斂一些，會走得更遠。' }
    , { num: 34, luck: '凶', title: '接連受挫', content: '不順的事容易一起來，情緒也受影響。找人商量，先處理最急的一件。' }
    , { num: 35, luck: '吉', title: '溫和細膩', content: '適合文藝、教學或需要細心的工作。步調不快，但走得穩。' }
    , { num: 36, luck: '凶', title: '為別人忙', content: '重情義、愛幫忙，常把自己累壞。幫忙之前先想想自己的能力。' }
    , { num: 37, luck: '吉', title: '值得信賴', content: '誠懇可靠，大家願意把事情交給你。保持開放的心，會有更多機會。' }
    , { num: 38, luck: '半吉', title: '適合發展專長', content: '領導眾人較吃力，但在技術和藝術上容易有成就。專心把一件事做到最好。' }
    , { num: 39, luck: '半吉', title: '先苦後甜', content: '早年變動多，撐過後有機會翻身。順利時記得留後路。' }
    , { num: 40, luck: '凶', title: '愛冒險', content: '膽子大、反應快，但得失心重。做決定前先問自己能不能承擔後果。' }
    , { num: 41, luck: '吉', title: '德才兼備', content: '有實力也有人望，可以擔當重任。繼續充實自己，成就會更大。' }
    , { num: 42, luck: '凶', title: '博而不精', content: '興趣廣、樣樣會一點。挑一項深入下去，成果會很不一樣。' }
    , { num: 43, luck: '凶', title: '外表風光', content: '看起來順利，開銷和煩惱卻不少。誠實面對財務，日子會踏實許多。' }
    , { num: 44, luck: '凶', title: '想得多做得少', content: '理想很高，現實卻跟不上，容易煩悶。先做完手邊的小事。' }
    , { num: 45, luck: '吉', title: '順風航行', content: '計畫周到，遇事能化解，努力會有好結果。穩穩地走就對了。' }
    , { num: 46, luck: '凶', title: '力氣用不上', content: '有心無力的時候多，需要耐心。先打好基礎，不要急著求結果。' }
    , { num: 47, luck: '吉', title: '開花結果', content: '付出容易得到回報，也能和別人一起成功。適合與人合作。' }
    , { num: 48, luck: '吉', title: '智慧帶來名望', content: '見識廣、處事公正，適合當顧問或老師。助人也成就自己。' }
    , { num: 49, luck: '凶', title: '轉折很多', content: '好壞常在一念之間。遇到大事先放一晚，再做決定。' }
    , { num: 50, luck: '凶', title: '一次得意一次失意', content: '前面順利，後面容易鬆懈。有收穫時先存起來。' }
    , { num: 51, luck: '半吉', title: '盛衰交替', content: '早年容易得志，之後要靠經營維持。低調穩重，才能長久。' }
    , { num: 52, luck: '吉', title: '眼光精準', content: '看得遠、抓得住時機，計畫多半能實現。記得和伙伴一起前進。' }
    , { num: 53, luck: '凶', title: '外表平靜內心煩', content: '表面過得不錯，心裡的壓力卻不小。找信任的人說說話。' }
    , { num: 54, luck: '凶', title: '辛苦少有回報', content: '付出很多卻不容易看到成果。換個環境或方法，別一直硬撐。' }
    , { num: 55, luck: '凶', title: '過猶不及', content: '看似樣樣都好，其實容易太滿。留一點空間，反而更順。' }
    , { num: 56, luck: '凶', title: '缺少動力', content: '遇到阻礙容易退縮，事情常不了了之。找個能督促你的伙伴。' }
    , { num: 57, luck: '吉', title: '雪中寒梅', content: '會遇到一次較大的考驗，熬過就會變好。平時多培養韌性。' }
    , { num: 58, luck: '半吉', title: '先跌後起', content: '前半段起伏多，後半段漸漸安定。失敗的經驗會變成本錢。' }
    , { num: 59, luck: '凶', title: '猶豫不決', content: '缺少耐心和信心，好機會容易溜走。先練習做小決定。' }
    , { num: 60, luck: '凶', title: '方向不明', content: '想法常變，做什麼都覺得不踏實。先問自己最在意的是什麼。' }
    , { num: 61, luck: '吉', title: '名利都有機會', content: '能力強，容易得到肯定。家庭和諧、待人謙和，福氣才留得住。' }
    , { num: 62, luck: '凶', title: '信用要顧好', content: '說出口的事常做不到，容易失去信任。答應之前先想清楚。' }
    , { num: 63, luck: '吉', title: '萬物得雨', content: '做事順利，家庭和樂，付出自然有收穫。把福氣分給別人。' }
    , { num: 64, luck: '凶', title: '起伏不安', content: '變動多，難得安定。固定的作息和存款能帶來安全感。' }
    , { num: 65, luck: '吉', title: '平安長久', content: '身心安定，做事公正，受人敬重。平順的日子就是福氣。' }
    , { num: 66, luck: '凶', title: '進退不自由', content: '容易被人情或金錢綁住。量入為出，也要學會拒絕。' }
    , { num: 67, luck: '吉', title: '一路通順', content: '獨立又有人幫，目標多半能達成。別太貪心，見好就收。' }
    , { num: 68, luck: '吉', title: '勤儉致富', content: '思考周密、做事認真，發明和改良是強項。成果會慢慢累積。' }
    , { num: 69, luck: '凶', title: '容易不安', content: '環境變動時特別難受。先照顧好身體和心情，再談計畫。' }
    , { num: 70, luck: '凶', title: '感到冷清', content: '人際疏遠，做事提不起勁。參加團體活動，慢慢找回連結。' }
    , { num: 71, luck: '半吉', title: '安穩但少衝勁', content: '日子過得去，心裡卻常有不甘。補上行動力，就會不同。' }
    , { num: 72, luck: '凶', title: '先甜後苦', content: '前面順利，後面要注意守成。趁好的時候先做準備。' }
    , { num: 73, luck: '半吉', title: '平實是福', content: '志向高、行動慢，但一生大致安穩。知足就會自在。' }
    , { num: 74, luck: '凶', title: '坐吃山空', content: '習慣依賴時，路會越走越窄。培養一項能養活自己的專長。' }
    , { num: 75, luck: '半吉', title: '守比攻好', content: '安分守己就能平順，貿然行動容易後悔。想清楚再出手。' }
    , { num: 76, luck: '凶', title: '關係容易疏離', content: '家人朋友各忙各的，遇事少了幫手。平時就要多聯絡。' }
    , { num: 77, luck: '半吉', title: '先受照顧後靠自己', content: '前半段有長輩幫忙，後半段要自己努力。趁早學會獨立。' }
    , { num: 78, luck: '半吉', title: '早發晚靜', content: '年輕時容易有成績，後來漸漸平淡。提早規劃退休生活。' }
    , { num: 79, luck: '凶', title: '信心不足', content: '想做又怕失敗，容易停在原地。先完成一件小事，信心就會回來。' }
    , { num: 80, luck: '凶', title: '勞心勞力', content: '一生忙碌，收穫不固定。放慢腳步，學會取捨，反而輕鬆。' }
    , { num: 81, luck: '吉', title: '回到最好的起點', content: '繞了一圈又回到圓滿，福氣深厚。用感謝的心重新開始。' }
];
