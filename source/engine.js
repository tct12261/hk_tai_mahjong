// Scoring engine for 17-tile Hong Kong-style Taiwan mahjong, following 物華港式台牌番表 2026ver.
// Tiles are numbers: 0-8 萬, 9-17 筒, 18-26 索, 27-30 東南西北, 31 中, 32 發, 33 白.
// Flowers are kept apart: 0-3 春夏秋冬, 4-7 梅蘭菊竹.
const MJ = (() => {
  // [id, name, what it means, fan]. A fan of 0 switches the pattern off.
  // House rule: 雙響 is 10 fan here, where the PDF has 5.
  // Ids ending _o / _c are the 明 (some sets exposed) and 暗 (all in hand) versions.
  const oc = (id, name, desc, o, c) => [[id + '_o', '明' + name, desc + '，有上牌', o], [id + '_c', '暗' + name, desc + '，全部喺手', c]];
  const steps = (id, name, desc, a) => a.map((v, i) => [id + (i + 1), name + ' ×' + (i + 1), desc + '，連續 ' + (i + 1) + ' 次', v]);
  const GROUPS = [
    ['基礎', [
      ['zimo', '自摸', '自己摸到隻糊牌', 1],
      ['mqzimo', '門清自摸', '門清兼自摸，代替自摸', 3],
      ['menqing', '門前清', '冇上冇碰，開槓都仲計門清', 5],
      ['pinghu', '平糊', '五組都係順子，眼唔係番子', 5],
      ['daping', '大平', '平糊兼冇字冇花，代替平糊同無字花', 20],
      ['wuhua', '無花', '一隻花都冇', 2],
      ['wuzi', '無字', '一隻番子都冇', 2],
      ['wuzihua', '無字花', '冇字又冇花，代替無花同無字', 10],
      ['jiangyan', '象眼', '用 2、5、8 做眼', 2],
      ['duipeng', '對碰', '兩對眼叫糊', 2],
      ['jiadu', '假獨', '可以砌成單吊、偏章或者卡窿，但其實唔止食一隻', 1],
      ['dudu', '獨獨', '單吊、偏章或者卡窿，淨係食到一隻', 2],
      ['lanfeng', '爛風位牌', '碰咗唔係自己門風嘅風牌，每組計', 1],
      ['seatwind', '正風位牌', '碰咗自己門風', 2],
      ['roundwind', '正圈位牌', '碰咗圈風，額外加', 1],
      ['sanyuanke', '中發白', '中、發、白嘅刻子，每組計', 2],
      ['zhenghua', '正花', '啱自己座位嘅花，每隻計', 2],
      ['lanhua', '爛花', '唔啱座位嘅花，每隻計', 1],
      ['taihua', '一台花', '一套四隻花齊晒，代替嗰四隻花嘅番', 10],
      ['taihua2', '兩台花', '八隻花齊晒，代替所有花嘅番', 30],
      ['minggang', '明槓', '每個明槓計', 1],
      ['angang', '暗槓', '每個暗槓計', 2],
    ]],
    ['叮／食糊', [
      ['ting', '叮', '叫糊嗰陣宣告咗叮牌', 5],
      ['mqting', '門清叮', '門清兼叮牌，喺叮同門前清之上再加', 5],
      ['jishi', '叮即', '叮完之後未有人上碰槓就糊', 5],
      ['shiding', '食叮', '番表有列出，但冇解釋', 5],
      ['paoma', '跑馬', '四家都叮晒', 10],
      ['tianting', '天叮', '開牌就叫糊，代替叮、門前清同門清叮', 60],
      ['diting', '地叮', '第一巡冇人上碰槓，打第一隻就叫糊，代替叮、門前清同門清叮', 40],
      ['ting4', '四子叮', '打第 4 隻或之前叮牌', 20],
      ['ting7', '七子叮', '打第 7 隻或之前叮牌', 10],
      ['ting10', '十子叮', '打第 10 隻或之前叮牌', 5],
      ['tianhu', '天糊', '莊家開牌即糊', 100],
      ['dihu', '地糊', '閒家食莊家打出嘅第一隻牌', 80],
      ['renhu', '人糊', '第一巡冇人上碰槓就糊', 60],
      ['sizi', '四子內', '第 4 隻或之前糊', 40],
      ['qizi', '七子內', '第 7 隻或之前糊', 20],
      ['shizi', '十子內', '第 10 隻或之前糊', 10],
      ['shuangxiang', '雙響', '一炮兩響，兩家贏家各自加', 10],
      ['sanxiang', '三響', '一炮三響，三家贏家各自加', 10],
      ['fan2', '反雙響', '出咗雙響之後，下一鋪自摸', 10],
      ['fan3', '反三響', '出咗三響之後，下一鋪自摸', 20],
      ['haidi', '海底撈月', '自摸最後一隻牌', 20],
      ['hedi', '河底撈魚', '食最後一隻打出嘅牌', 10],
      ['qianggang', '搶槓', '搶人哋嘅槓食糊', 5],
      ...steps('gang', '槓摸', '開槓補牌之後自摸', [5, 10, 20, 40, 80]),
      ...steps('hua', '花摸', '補花之後自摸', [3, 6, 10, 20, 40, 80, 160, 320]),
    ]],
    ['順子', [
      ['xiangfeng', '相逢', '兩門有同一款順子', 3],
      ...oc('sanxf', '三相逢', '三門都有同一款順子', 15, 30),
      ['quanjiemei', '全姊妹', '平糊，而且全副得兩款數字嘅順子，代替平糊', 35],
      ['laoshao', '老少上', '同一門有 123 同 789', 3],
      ...oc('slaoshao', '雙老少上', '兩門都有 123 同 789', 20, 40),
      ...oc('ylaoshao', '一色雙老少上', '同一門有兩組 123 同兩組 789', 50, 100),
      ...oc('zabu', '雜步步高', '三門各一組，好似 123 234 345 咁逐級上', 10, 20),
      ...oc('qingbu', '清步步高', '同一門 123 234 345 咁逐級上', 20, 40),
      ['louti', '全樓梯', '平糊，五組順子逐級上，代替平糊', 60],
      ['qinglouti', '清全樓梯', '同一門嘅全樓梯，代替清一色同平糊', 160],
      ...oc('zalong', '雜龍', '123 456 789 分佈喺三門', 10, 20),
      ...oc('qinglong', '清龍', '同一門 123 456 789', 15, 30),
      ...oc('lianhuan', '連環套', '同一門 123 345 567 咁頭尾相接', 10, 20),
    ]],
    ['刻子', [
      ['jie2', '姊妹', '同一門兩組相連刻子', 5],
      ['jie3x', '三小姊妹', '同一門三組相連，其中一組做眼', 15],
      ['jie3', '三大姊妹', '同一門三組相連刻子', 30],
      ['jie4x', '四小姊妹', '同一門四組相連，其中一組做眼', 40],
      ['jie4', '四大姊妹', '同一門四組相連刻子', 60],
      ['jie5x', '五小姊妹', '同一門五組相連，其中一組做眼', 80],
      ['jie5', '五大姊妹', '同一門五組相連刻子', 120],
      ['jie6x', '六小姊妹', '同一門六組相連，其中一組做眼', 150],
      ['xiongdi', '兄弟', '兩門有同一個數字嘅刻子', 5],
      ['xiaoxd', '三小兄弟', '三門同一個數字，其中一組做眼', 15],
      ['daxd', '三大兄弟', '三門都有同一個數字嘅刻子', 30],
      ['zalian', '三雜連碰', '三門各一組，數字相連嘅刻子', 20],
      ['laoshaoke', '老少碰', '同一門有 111 同 999', 5],
      ['sxiongdi', '雙老少／兄弟碰', '兩對兄弟，代替兄弟同老少碰', 30],
      ['anke2', '兩暗刻', '兩組暗刻，槓都當暗刻', 5],
      ['anke3', '三暗刻', '三組暗刻', 15],
      ['anke4', '四暗刻', '四組暗刻', 40],
      ['anke5', '五暗刻', '五組暗刻', 80],
    ]],
    ['般高', [
      ['bango', '一般高', '兩組一模一樣嘅順子', 5],
      ...oc('sbango', '雙般高', '兩組唔同嘅一般高', 20, 40),
      ...oc('sanban', '三般高', '三組一模一樣嘅順子', 25, 50),
      ...oc('siban', '四般高', '四組一模一樣嘅順子', 150, 250),
      ...oc('longpao', '雙龍袍', '兩門有同一款一般高', 40, 80),
      ...oc('gui2', '四歸二', '四隻一樣嘅牌分佈喺兩組', 5, 10),
      ...oc('gui3', '四歸三', '四隻一樣嘅牌分佈喺三組', 10, 20),
      ...oc('gui4', '四歸四', '四隻一樣嘅牌分佈喺四組', 40, 80),
      ...oc('ba3', '八歸三', '兩款四隻一樣嘅牌，分佈喺三組', 40, 80),
      ...oc('ba4', '八歸四', '兩款四隻一樣嘅牌，分佈喺四組', 60, 120),
      ...oc('shier', '十二歸四', '三款四隻一樣嘅牌，分佈喺四組', 80, 160),
    ]],
    ['其餘', [
      ['duanyao', '斷么九', '冇 1、9 同番子', 10],
      ['que', '缺一門', '冇番子，而且缺一門', 10],
      ['quewu', '缺五', '冇番子，而且冇 5', 15],
      ['sanque', '三缺', '斷么九、缺一門、缺五齊晒，代替呢三樣', 50],
      ['jihu', '雞糊', '食糊，牌型得 1 番或以下', 40],
      ['yahu', '鴨糊', '自摸，除咗自摸之外牌型得 1 番或以下', 20],
      ['banqiu', '半求人', '五組都係上或者碰，冇槓，單吊自摸', 15],
      ['quanqiu', '全求人', '五組都係上或者碰，冇槓，單吊食糊', 30],
      ['wumen_x', '小五門齊', '筒索萬齊，仲有元牌同風牌', 10],
      ['wumen_d', '大五門齊', '筒索萬齊，元牌同風牌都有刻子', 15],
      ['qimen_x', '小七門齊', '小五門齊，再加紅花同藍花', 15],
      ['qimen_d', '大七門齊', '大五門齊，再加紅花同藍花', 25],
      ['hundai', '混帶么', '每組都有 1、9 或者番子', 30],
      ['quandai', '全帶么', '每組都有 1 或者 9，冇番子', 60],
      ['hunyao', '混么九', '全副得 1、9 同番子，代替混帶么', 60],
      ['qingyao', '清么九', '全副得 1 同 9，代替全帶么', 180],
      ['ziyise', '字一色', '全副番子', 160],
      ['lvyise', '藍／綠一色', '綠：23468 索同發；藍：8 筒、風牌同白', 150],
      ['hunX1', '混帶 X', '有番子，每組數字牌都有同一個數字', 20],
      ['hunX2', '混帶 XX', '有番子，每組數字牌都有同樣兩個數字', 40],
      ['hunX3', '混帶 XXX', '有番子，每組數字牌都有同樣三個數字', 60],
      ['hunX', '混 X', '有番子，所有數字牌都係同一個數字', 60],
      ['quanX', '全帶 X', '每組連眼都有同一個數字', 80],
      ['quanjiang', '全象眼', '全副得 2、5、8，代替象眼', 80],
      ['hundan', '混單', '刻子同眼都係單數或者番子', 15],
      ['quandan', '全單', '刻子同眼都係單數', 30],
      ['hunshuang', '混雙', '刻子同眼都係雙數或者番子', 20],
      ['quanshuang', '全雙', '刻子同眼都係雙數', 40],
      ['xiaoyu', '小於 5', '全副得 1 至 4，代替缺五', 60],
      ['dayu', '大於 5', '全副得 6 至 9，代替缺五', 60],
      ['duidui', '對對糊', '五組都係刻子', 40],
      ['jianjian', '間間糊', '門清冇槓嘅對對糊，代替對對糊、五暗刻同門前清', 150],
      ['jianjian1', '間間糊單吊', '單吊食出嘅間間糊，代替間間糊', 180],
      ['hunyise', '混一色', '一門牌加番子', 40],
      ['qingyise', '清一色', '全副同一門', 100],
    ]],
    ['三元／四喜／台牌獨有', [
      ['xiaosanyuan', '小三元', '兩組元牌刻子，第三款做眼，代替中發白', 30],
      ['dasanyuan', '大三元', '中發白三組刻子，代替中發白', 60],
      ['xiaosanfeng', '小三風', '兩組風牌刻子，再用風牌做眼', 20],
      ['dasanfeng', '大三風', '三組風牌刻子', 40],
      ['xiaosixi', '小四喜', '三組風牌刻子，第四款做眼，代替風位同圈位', 80],
      ['dasixi', '大四喜', '四組風牌刻子，代替風位同圈位', 120],
      ['buda', '十六不搭', '七款番子齊，三門各三隻冇關連嘅牌，其中一隻做眼', 60],
      ['buda16', '十六不搭（十六飛）', '十六隻都食得，代替十六不搭', 70],
      ...oc('budaxf', '不搭三相逢', '三門都係同樣三個數字，額外加', 15, 30),
      ...oc('budalong', '不搭雜龍', '三門合埋啱啱好 1 至 9，額外加', 15, 30),
      ['shisanyao', '十三么', '十三款么九番子齊，其中一隻做眼，再加一組牌', 130],
      ['shisanyao13', '十三么（十三飛）', '十三隻都食得，代替十三么', 150],
      ['ligu', '嚦咕嚦咕', '七對加一組刻子', 50],
      ['ligu8', '八飛嚦咕', '八對叫糊，代替嚦咕嚦咕', 60],
      ['lgsy', '嚦咕三元', '中發白齊，最少 7 隻', 30],
      ['lgsy1', '嚦咕三元 加碼', '元牌第 7 隻之後，每隻加', 15],
      ['lgsf', '嚦咕三風', '三款風牌，最少 7 隻', 20],
      ['lgsf1', '嚦咕三風 加碼', '風牌第 7 隻之後，每隻加', 10],
      ['lgsx', '嚦咕四喜', '東南西北齊', 40],
      ['lgsx1', '嚦咕四喜 加碼', '風牌第 8 隻之後，每隻加', 20],
      ['dui3', '三連對', '嚦咕入面，同一門三對相連', 5],
      ['dui4', '四連對', '同一門四對相連', 15],
      ['dui5', '五連對', '同一門五對相連', 30],
      ['dui6', '六連對', '同一門六對相連', 60],
      ['dui7', '七連對', '同一門七對相連', 120],
      ['ttza', '通天雜龍', '雜色 1 至 8 或者 2 至 9 嘅嚦咕，代替嚦咕嚦咕', 100],
      ['ttqing', '通天清龍', '同一門 1 至 8 或者 2 至 9 嘅嚦咕，代替嚦咕嚦咕同清一色', 300],
      ['jiuzi', '九子連環', '門清，同一門 1112345678999 加一隻，再加任何一組', 120],
      ['jiuzi9', '九子連環 九飛', '九隻都食得，額外加', 20],
      ['luohan', '廿二羅漢', '五組槓', 320],
    ]],
  ];
  const FAN = {}, DEF = {};
  for (const [, rows] of GROUPS) for (const r of rows) { FAN[r[0]] = r; DEF[r[0]] = r[3]; }
  const SETTINGS = { base: 10, rate: 2, dealer: 1, streak: 2 };
  // Extras that are paid on top of 雞糊 and 鴨糊 and do not spoil them.
  const BONUS = new Set(['ting', 'mqting', '叫糊嗰陣宣告咗叮牌', 'shiding', 'paoma', 'tianting', 'diting', 'ting4', 'ting7', 'ting10', 'tianhu', 'dihu', 'renhu',
    'sizi', 'qizi', 'shizi', 'shuangxiang', 'sanxiang', 'fan2', 'fan3', 'haidi', 'hedi', 'qianggang']);

  const suit = t => t < 27 ? Math.floor(t / 9) : 3;
  const num = t => t < 27 ? t % 9 + 1 : 0;
  const isTerm = t => num(t) === 1 || num(t) === 9;
  const ORPH = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
  const tally = a => { const c = Array(34).fill(0); for (const t of a) c[t]++; return c; };
  const canSeq = t => t < 27 && t % 9 < 7;
  const tilesOf = s => s.k === 's' ? [s.t, s.t + 1, s.t + 2] : [s.t];
  const pairsOf = a => a.flatMap((x, i) => a.slice(i + 1).map(y => [x, y]));
  // Every choice of one item from each list.
  const cross = lists => lists.reduce((acc, l) => acc.flatMap(a => l.map(x => [...a, x])), [[]]);
  const PERM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

  function standard(c, need) {
    const out = [], cur = [];
    let pair = -1;
    function go(i) {
      while (i < 34 && !c[i]) i++;
      if (i === 34) { if (cur.length === need) out.push({ pair, sets: cur.slice() }); return; }
      if (cur.length === need) return;
      if (c[i] >= 3) { c[i] -= 3; cur.push({ k: 't', t: i }); go(i); cur.pop(); c[i] += 3; }
      if (canSeq(i) && c[i + 1] && c[i + 2]) {
        c[i]--; c[i + 1]--; c[i + 2]--; cur.push({ k: 's', t: i }); go(i); cur.pop(); c[i]++; c[i + 1]++; c[i + 2]++;
      }
    }
    for (let p = 0; p < 34; p++) if (c[p] >= 2) { pair = p; c[p] -= 2; go(0); c[p] += 2; }
    return out;
  }
  const isLigu = c => c.filter(n => n === 3).length === 1 && c.every(n => n !== 1);
  function budaTrios(c) {
    for (let z = 27; z < 34; z++) if (!c[z]) return null;
    if (c.some(n => n > 2) || c.filter(n => n === 2).length !== 1) return null;
    const trios = [0, 1, 2].map(s => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => c[s * 9 + n - 1]));
    return trios.every(a => a.length === 3 && a[1] - a[0] > 2 && a[2] - a[1] > 2) ? trios : null;
  }
  // Take out each possible set and hand back what is left.
  function minusSet(c) {
    const out = [];
    for (let t = 0; t < 34; t++) {
      if (c[t] >= 3) { const d = c.slice(); d[t] -= 3; out.push([d, { k: 't', t }]); }
      if (canSeq(t) && c[t] && c[t + 1] && c[t + 2]) { const d = c.slice(); d[t]--; d[t + 1]--; d[t + 2]--; out.push([d, { k: 's', t }]); }
    }
    return out;
  }
  function waits(rest, test) {
    const c = tally(rest), w = [];
    for (let t = 0; t < 34; t++) if (c[t] < 4) { c[t]++; if (test(c)) w.push(t); c[t]--; }
    return w;
  }

  // hand:  {tiles, win (index into tiles), melds:[{k:'s'上|'t'碰|'g'明槓|'a'暗槓, t}], flowers:[0-7]}
  // round: {self, seat, wind, ready:''|'ting'|'tian'|'di', readyN:0|4|7|10, jishi, shiding, paoma, speed:'' or a pattern id,
  //         haidi, hedi, qiang, multi:0|2|3, back:0|2|3, hua, gang, red:1|1.5|2, dealer:'won'|'pays'|'no', streak, extra:{id:n}}
  // rules: {v:{id:fan}, s:{base,rate,dealer,streak}, custom:[{id,name,fan}]}
  function score(hand, round, rules = {}) {
    const V = { ...DEF, ...(rules.v || {}) }, R = { ...SETTINGS, ...(rules.s || {}) };
    const need = 5 - hand.melds.length, size = need * 3 + 2;
    if (hand.tiles.length !== size) return { ok: false, short: size - hand.tiles.length };
    const winTile = hand.tiles[hand.win], c = tally(hand.tiles), self = !!round.self;
    const rest = hand.tiles.filter((_, i) => i !== hand.win);
    const all = hand.tiles.concat(hand.melds.flatMap(m => m.k === 's' ? tilesOf(m) : Array(m.k === 't' ? 3 : 4).fill(m.t)));
    const clean = hand.melds.every(m => m.k === 'g' || m.k === 'a');
    const first = ['tianhu', 'dihu', 'renhu'].includes(round.speed);
    const early = round.ready === 'tian' || round.ready === 'di';
    const suits = new Set(all.filter(t => t < 27).map(suit)), hon = all.some(t => t >= 27);
    const suited = all.filter(t => t < 27), nums = new Set(suited.map(num));
    const winds = all.some(t => t >= 27 && t < 31), drag = all.some(t => t >= 31);
    const noF = !hand.flowers.length;

    const row = (id, n) => typeof id === 'string' ? { id, name: FAN[id][1], n, fan: V[id] * n } : { id: id.id, name: id.name, n, fan: id.fan * n };
    function collector() {
      const m = new Map();
      const add = (id, n = 1) => { const k = id.id || id; if (n > 0) m.set(k, row(id, (m.get(k)?.n || 0) + n)); };
      return [add, () => [...m.values()].filter(r => r.fan)];
    }
    const sum = rows => rows.reduce((a, r) => a + r.fan, 0);

    // How it was won, and flowers.
    function common(add) {
      if (round.ready === 'tian') add('tianting'); else if (round.ready === 'di') add('diting'); else if (round.ready) add('ting');
      if (round.ready) {
        if (round.readyN) add('ting' + round.readyN);
        if (round.jishi) add('jishi');
        if (round.paoma) add('paoma');
      }
      if (round.shiding) add('shiding');
      if (round.speed && !(self && round.speed === 'dihu') && !(!self && round.speed === 'tianhu')) add(round.speed);
      if (self) {
        if (round.haidi) add('haidi');
        if (round.back) add('fan' + round.back);
        if (round.hua) add('hua' + Math.min(round.hua, 8));
        if (round.gang) add('gang' + Math.min(round.gang, 5));
      } else {
        if (round.hedi) add('hedi');
        if (round.qiang) add('qianggang');
        if (round.multi === 2) add('shuangxiang'); if (round.multi === 3) add('sanxiang');
      }
      let left = hand.flowers.slice();
      if (left.length === 8 && V.taihua2) { add('taihua2'); left = []; }
      for (const g of [0, 1]) if (V.taihua && left.filter(f => f >> 2 === g).length === 4) { add('taihua'); left = left.filter(f => f >> 2 !== g); }
      const own = left.filter(f => f % 4 === round.seat).length;
      add('zhenghua', own); add('lanhua', left.length - own);
      for (const x of rules.custom || []) add(x, round.extra?.[x.id] | 0);
    }
    function noHonours(add) {
      if (noF && !hon && V.wuzihua) add('wuzihua'); else { if (noF) add('wuhua'); if (!hon) add('wuzi'); }
    }
    // Patterns read from the tiles alone. blocks: the hand is all triplets or pairs.
    function tileKinds(add, { blocks, noFive, skipFlush }) {
      const colour = all.every(t => t === 32 || [19, 20, 21, 23, 25].includes(t)) || (suits.size && all.every(t => t === 16 || t === 33 || (t >= 27 && t < 31)));
      if (!suits.size) { add('ziyise'); return; }
      if (colour && V.lvyise) add('lvyise');
      else if (suits.size === 1 && !skipFlush) add(hon ? 'hunyise' : 'qingyise');
      const low = !hon && [...nums].every(n => n < 5), high = !hon && [...nums].every(n => n > 5);
      if (low) add('xiaoyu'); if (high) add('dayu');
      const a = !hon && !nums.has(1) && !nums.has(9), b = !hon && suits.size === 2;
      const five = !hon && !nums.has(5) && !noFive && !(low && V.xiaoyu) && !(high && V.dayu);
      if (a && b && five && V.sanque) add('sanque'); else { if (a) add('duanyao'); if (b) add('que'); if (five) add('quewu'); }
      if (suited.every(isTerm)) add(hon ? 'hunyao' : 'qingyao');
      if (blocks) {
        if (suited.every(t => num(t) % 2)) add(hon ? 'hundan' : 'quandan');
        if (suited.every(t => num(t) % 2 === 0)) add(hon ? 'hunshuang' : 'quanshuang');
        if (!hon && [...nums].every(n => n % 3 === 2)) add('quanjiang');
      }
      if (hon && nums.size === 1) add('hunX');
    }
    const flowers2 = hand.flowers.some(f => f < 4) && hand.flowers.some(f => f >= 4);
    function gates(add, big) {
      if (suits.size === 3 && winds && drag) add((flowers2 && V['qimen' + big] ? 'qimen' : 'wumen') + big);
    }

    // Ordinary hands: five sets and a pair.
    const plain = [];
    const wList = waits(rest, d => standard(d, need).length);
    for (const d of standard(c, need)) {
      // The winning tile may finish the pair or any set that holds it: try each and keep the best.
      if (d.pair === winTile) plain.push(arrange(d, -1));
      const seen = new Set();
      d.sets.forEach((s, i) => {
        if (tilesOf(s).includes(winTile) && !seen.has(s.k + s.t)) { seen.add(s.k + s.t); plain.push(arrange(d, i)); }
      });
    }
    function arrange(d, at) {
      const [add, rows] = collector();
      const S = d.sets.map((s, i) => ({ ...s, open: false, dark: s.k === 't' && (self || i !== at) }))
        .concat(hand.melds.map(m => {
          const kong = m.k === 'g' || m.k === 'a';
          return { k: m.k === 's' ? 's' : 't', t: m.t, open: !kong, dark: kong, kong: kong && m.k };
        }));
      const seqs = S.filter(s => s.k === 's'), trip = S.filter(s => s.k === 't'), pr = d.pair;
      const addOC = (id, combos) => { for (const x of combos) add(id + (x.some(s => s.open) ? '_o' : '_c')); };
      const dark = trip.filter(s => s.dark).length;
      const jian = !hand.melds.length && dark === 5 && (at === -1 && V.jianjian1 ? 'jianjian1' : V.jianjian && 'jianjian');

      const countClean = clean && !early && !first && !jian;
      if (countClean) add('menqing');
      if (countClean && round.ready) add('mqting');
      if (self && round.speed !== 'tianhu') add(countClean ? 'mqzimo' : 'zimo');
      if (hand.melds.length === 5 && hand.melds.every(m => m.k === 's' || m.k === 't')) add(self ? 'banqiu' : 'quanqiu');
      const s = d.sets[at];
      if (wList.length === 1) add('dudu');
      else if (at === -1 || (s.k === 's' && (winTile === s.t + 1 || (num(s.t) === 1 && winTile === s.t + 2) || (num(s.t) === 7 && winTile === s.t)))) add('jiadu');
      else if (s.k === 't') add('duipeng');
      common(add);

      // sequences. at_[suit][number] lists the sequences that start there.
      const at_ = [0, 1, 2].map(x => Array.from({ length: 10 }, (_, n) => seqs.filter(q => suit(q.t) === x && num(q.t) === n)));
      const starts = [...new Set(seqs.map(q => num(q.t)))].sort();
      const flat5 = seqs.length === 5 && pr < 27;
      const ladder = flat5 && starts.length === 5 && starts[4] - starts[0] === 4;
      const oneLadder = ladder && !hon && suits.size === 1 && V.qinglouti > 0;
      const sisters = flat5 && starts.length <= 2 && V.quanjiemei > 0;
      if (sisters) add('quanjiemei');
      if (oneLadder) add('qinglouti'); else if (ladder) add('louti');
      const flatOK = flat5 && !sisters && !(ladder && (oneLadder || V.louti));
      if (flatOK && noF && !hon && V.daping) add('daping'); else { if (flatOK) add('pinghu'); noHonours(add); }

      const ls = [0, 1, 2].map(x => cross([at_[x][1], at_[x][7]]));
      const yls = [0, 1, 2].map(x => cross([pairsOf(at_[x][1]), pairsOf(at_[x][7])]).map(p => p.flat()));
      yls.forEach(x => addOC('ylaoshao', x));
      const anyY = yls.some(x => x.length);
      const dbl = pairsOf([0, 1, 2]).flatMap(([a, b]) => cross([ls[a], ls[b]]).map(p => p.flat()));
      addOC('slaoshao', dbl);
      const dragon = [0, 1, 2].map(x => cross([at_[x][1], at_[x][4], at_[x][7]]));
      dragon.forEach(x => addOC('qinglong', x));
      for (const x of [0, 1, 2]) if (!yls[x].length && !dbl.length && !(dragon[x].length && V.qinglong_o + V.qinglong_c)) add('laoshao', ls[x].length);
      addOC('zalong', PERM.flatMap(p => cross([at_[p[0]][1], at_[p[1]][4], at_[p[2]][7]])));
      const two = [];
      for (let n = 1; n <= 7; n++) {
        const g = [0, 1, 2].map(x => at_[x][n]), kinds = g.filter(x => x.length);
        g.forEach((x, i) => { if (x.length > 1) two.push({ n, i, x }); });
        const robes = pairsOf(kinds.filter(x => x.length > 1)).flatMap(([a, b]) => cross([pairsOf(a), pairsOf(b)]).map(p => p.flat()));
        addOC('longpao', robes);
        if (kinds.length === 3) addOC('sanxf', cross(g));
        else if (kinds.length === 2 && !robes.length && !(dbl.length && (n === 1 || n === 7))) add('xiangfeng', kinds[0].length * kinds[1].length);
        if (n <= 5) {
          addOC('zabu', PERM.flatMap(p => cross([at_[p[0]][n], at_[p[1]][n + 1], at_[p[2]][n + 2]])));
          for (const x of at_) addOC('qingbu', cross([x[n], x[n + 1], x[n + 2]]));
        }
        if (n <= 3) for (const x of at_) addOC('lianhuan', cross([x[n], x[n + 2], x[n + 4]]));
      }
      let doubled = false;
      for (const [a, b] of pairsOf(two)) {
        doubled = true; // two repeats: 雙般高, or 雙龍袍 / 一色雙老少上 counted above
        if (a.n === b.n || (a.i === b.i && a.n === 1 && b.n === 7 && anyY)) continue;
        addOC('sbango', cross([pairsOf(a.x), pairsOf(b.x)]).map(p => p.flat()));
      }
      for (const { x } of two) {
        if (x.length >= 4) addOC('siban', [x]); else if (x.length === 3) addOC('sanban', [x]); else if (!doubled) add('bango');
      }

      // all four of a tile, kongs aside
      const groups = [...S, { k: 'p', t: pr, open: false }];
      const total = tally(all), fours = [];
      for (let t = 0; t < 34; t++) if (total[t] === 4 && !trip.some(q => q.t === t && q.kong)) fours.push({ t, g: groups.filter(q => tilesOf(q).includes(t)) });
      const union = f => [...new Set(f.flatMap(x => x.g))];
      const quad = two.some(q => q.x.length >= 4);
      if (!quad) for (const f of fours) addOC('gui' + f.g.length, [f.g]);
      if (fours.length >= 3 && union(fours).length === 4) addOC('shier', [union(fours)]);
      else for (const [a, b] of pairsOf(fours)) { const u = union([a, b]); if (u.length === 3) addOC('ba3', [u]); else if (u.length === 4) addOC('ba4', [u]); }

      // triplets
      if (jian) add(jian);
      else { if (trip.length === 5) add('duidui'); if (dark > 1) add('anke' + dark); }
      add('minggang', trip.filter(q => q.kong === 'g').length); add('angang', trip.filter(q => q.kong === 'a').length);
      if (trip.filter(q => q.kong).length === 5) add('luohan');
      const T = (x, n) => trip.filter(q => q.t < 27 && suit(q.t) === x && num(q.t) === n), P = (x, n) => pr === x * 9 + n - 1;
      const bro = [];
      for (let n = 1; n <= 9; n++) {
        const k = [0, 1, 2].filter(x => T(x, n).length).length;
        if (k > 1) bro.push([k, [0, 1, 2].some(x => P(x, n))]);
        if (n <= 7) add('zalian', PERM.filter(p => T(p[0], n).length && T(p[1], n + 1).length && T(p[2], n + 2).length).length);
      }
      const twoBro = bro.length === 2 && V.sxiongdi > 0;
      if (twoBro) add('sxiongdi');
      for (const [k, e] of bro) { if (k === 3) add('daxd'); else if (e && V.xiaoxd) add('xiaoxd'); else if (!twoBro) add('xiongdi'); }
      for (const x of [0, 1, 2]) {
        if (!twoBro && T(x, 1).length && T(x, 9).length) add('laoshaoke');
        for (let n = 1; n <= 9; n++) {
          let k = 0, e = 0;
          while (n <= 9 && (T(x, n).length || P(x, n))) { if (P(x, n)) e = 1; else k++; n++; }
          if (e && k > 1) add('jie' + (k + 1) + 'x'); else if (!e && k > 1) add('jie' + k);
        }
      }

      // dragons and winds
      const wt = trip.filter(q => q.t >= 27 && q.t < 31), dt = trip.filter(q => q.t >= 31), wp = pr >= 27 && pr < 31;
      const bigD = dt.length === 3 ? 'dasanyuan' : dt.length === 2 && pr >= 31 ? 'xiaosanyuan' : '';
      const four = wt.length === 4 ? 'dasixi' : wt.length === 3 && wp ? 'xiaosixi' : '';
      if (bigD) add(bigD); if (!(bigD && V[bigD])) add('sanyuanke', dt.length);
      if (four) add(four); else if (wt.length === 3) add('dasanfeng'); else if (wt.length === 2 && wp) add('xiaosanfeng');
      if (!(four && V[four])) for (const q of wt) { add(q.t - 27 === round.seat ? 'seatwind' : 'lanfeng'); if (q.t - 27 === round.wind) add('roundwind'); }

      // the whole hand
      const allYao = suited.every(isTerm), edge = q => q.t >= 27 || tilesOf(q).some(isTerm);
      const dai = suits.size && groups.every(edge) && !(allYao && V[hon ? 'hunyao' : 'qingyao']);
      if (dai) add(hon ? 'hundai' : 'quandai');
      const blocks = trip.length === 5, all258 = blocks && !hon && [...nums].every(n => n % 3 === 2) && V.quanjiang;
      tileKinds(add, { blocks, noFive: !hon && groups.every(edge), skipFlush: oneLadder });
      if ([2, 5, 8].includes(num(pr)) && !all258) add('jiangyan');
      gates(add, wt.length && dt.length ? '_d' : '_x');
      const sg = groups.filter(q => q.t < 27);
      if (sg.length) {
        const share = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => sg.every(q => tilesOf(q).some(t => num(t) === n))).length;
        if (share && !hon) add('quanX'); else if (share && !(nums.size === 1 && V.hunX)) add('hunX' + share);
      }
      return rows();
    }

    // 雞糊 / 鴨糊: only if no reading of the hand scores more than 1 fan of patterns.
    const main = rows => sum(rows.filter(r => !BONUS.has(r.id) && !/^(gang|hua)\d/.test(r.id) && r.id !== 'zimo' && !(rules.custom || []).some(x => x.id === r.id)));
    const small = self ? 'yahu' : 'jihu';
    let best = null;
    if (plain.length) {
      best = plain.reduce((a, b) => sum(b) > sum(a) ? b : a);
      if (V[small] && plain.every(r => main(r) <= 1)) best = [row(small, 1), ...best.filter(r => BONUS.has(r.id) || /^(gang|hua)\d/.test(r.id) || (rules.custom || []).some(x => x.id === r.id))];
    }

    // Special hands: always in hand, so 門前清 and 門清自摸 are not counted.
    if (!hand.melds.length) {
      const offer = rows => { if (!best || sum(rows) > sum(best)) best = rows; };
      const start = () => { const [add, rows] = collector(); if (self && round.speed !== 'tianhu') add('zimo'); common(add); return [add, rows]; };
      const darkWin = part => self || !part;

      if (isLigu(c) && V.ligu) {
        const [add, rows] = start();
        const three = c.indexOf(3), eight = winTile === three;
        const dn = [...nums].sort((a, b) => a - b), kinds = c.filter(Boolean).length;
        const sky = !hon && kinds === 8 && dn.length === 8 && (dn[0] === 2 || dn[7] === 8);
        const clear = sky && suits.size === 1;
        if (clear && V.ttqing) add('ttqing'); else if (sky && V.ttza) add('ttza'); else add(eight && V.ligu8 ? 'ligu8' : 'ligu');
        if (!eight) add(waits(rest, isLigu).length === 1 ? 'dudu' : 'jiadu');
        noHonours(add);
        tileKinds(add, { blocks: true, skipFlush: clear && V.ttqing > 0 });
        gates(add, '_d');
        add('gui2_c', c.filter(n => n === 4).length);
        const inRun = new Set();
        for (let x = 0; x < 3; x++) for (let n = 0; n < 9; n++) {
          let len = 0, ways = 1; const run = [];
          while (n < 9 && (c[x * 9 + n] === 2 || c[x * 9 + n] === 4)) { ways *= c[x * 9 + n] / 2; run.push(x * 9 + n); len++; n++; }
          if (len > 2) { add('dui' + Math.min(len, 7), ways); run.forEach(t => inRun.add(t)); }
        }
        if (!(!hon && [...nums].every(n => n % 3 === 2) && V.quanjiang)) {
          for (let t = 0; t < 27; t++) if (num(t) % 3 === 2 && !inRun.has(t) && (c[t] === 2 || c[t] === 4)) add('jiangyan', c[t] / 2);
        }
        const D = c.slice(31), W = c.slice(27, 31), tot = a => a.reduce((p, q) => p + q, 0);
        const ds = D.every(Boolean) && tot(D) > 6;
        if (ds) { add('lgsy'); add('lgsy1', tot(D) - 7); } else if (three >= 31) add('sanyuanke');
        if (W.every(Boolean)) { add('lgsx'); add('lgsx1', tot(W) - 8); }
        else if (W.filter(Boolean).length === 3 && tot(W) > 6) { add('lgsf'); add('lgsf1', tot(W) - 7); }
        else if (three >= 27 && three < 31) { add(three - 27 === round.seat ? 'seatwind' : 'lanfeng'); if (three - 27 === round.wind) add('roundwind'); }
        const own = rows();
        // 雙食: the hand is also five sets and a pair, so both readings are paid in full.
        if (plain.length) {
          const top = plain.reduce((a, b) => sum(b) > sum(a) ? b : a), m = new Map();
          for (const r of [...own, ...top]) { const o = m.get(r.id); m.set(r.id, o ? { ...o, n: o.n + r.n, fan: o.fan + r.fan } : r); }
          best = [...m.values()];
        } else offer(own);
      }
      const trios = V.buda && budaTrios(c);
      if (trios) {
        const [add, rows] = start();
        const sixteen = c[winTile] === 2;
        add(sixteen && V.buda16 ? 'buda16' : 'buda');
        const way = darkWin(!sixteen && winTile < 27) ? '_c' : '_o';
        if (trios.every(a => a.join() === trios[0].join())) add('budaxf' + way);
        if (new Set(trios.flat()).size === 9) add('budalong' + way);
        if (noF) add('wuhua');
        if ([2, 5, 8].includes(num(c.indexOf(2)))) add('jiangyan');
        offer(rows());
      }
      for (const [d, set] of minusSet(c)) {
        if (V.shisanyao && ORPH.every(t => d[t]) && d.every((n, t) => !n || ORPH.includes(t))) {
          const [add, rows] = start();
          add(d[winTile] === 2 && V.shisanyao13 ? 'shisanyao13' : 'shisanyao');
          if (noF) add('wuhua');
          if (set.k === 't' && ORPH.includes(set.t)) add('hunyao'); else if (tilesOf(set).some(isTerm)) add('hundai');
          add('gui2_c', c.filter(n => n === 4).length);
          offer(rows());
        }
        if (V.jiuzi) for (let x = 0; x < 3; x++) {
          const g = d.slice(x * 9, x * 9 + 9), base = [3, 1, 1, 1, 1, 1, 1, 1, 3], extra = g.map((n, i) => n - base[i]);
          if (g.reduce((a, b) => a + b, 0) !== 14 || extra.some(n => n < 0)) continue;
          const [add, rows] = start();
          add('jiuzi'); if (extra[winTile - x * 9] === 1) add('jiuzi9');
          noHonours(add); tileKinds(add, {});
          offer(rows());
        }
      }
    }
    if (!best) return { ok: false, short: 0 };
    best.sort((a, b) => b.fan - a.fan);
    const fan = sum(best), red = round.red || 1, bonus = R.dealer + R.streak * (round.streak | 0);
    const involved = round.dealer === 'won' || (!self && round.dealer === 'pays');
    const full = b => Math.ceil((fan + b) * red), money = b => R.base + full(b) * R.rate;
    const pay = !self ? [['出銃嗰家', money(involved ? bonus : 0)]]
      : round.dealer === 'won' ? [1, 2, 3].map(i => ['閒家' + '一二三'[i - 1], money(bonus)])
      : [['莊家', money(bonus)], ['閒家一', money(0)], ['閒家二', money(0)]];
    return { ok: true, rows: best, hand: fan, bonus: involved ? bonus : 0, total: full(involved ? bonus : 0), pay, win: pay.reduce((a, p) => a + p[1], 0) };
  }
  // 拉: what was owed grows by half, then this hand is added. 踢半: half is let off.
  const pull = (owed, now) => Math.ceil(owed * 1.5 + now), kick = owed => Math.ceil(owed / 2);
  return { GROUPS, FAN, DEF, SETTINGS, score, pull, kick, suit, num, canSeq, tally };
})();
if (typeof module !== 'undefined') module.exports = MJ;
