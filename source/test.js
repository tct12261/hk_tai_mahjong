const MJ=require('./engine.js'),assert=require('assert');let N=0;
const P=s=>{const o=[];for(const m of s.matchAll(/(\d+)([mpsz])/g))for(const d of m[1])o.push('mpsz'.indexOf(m[2])*9+ +d-1);return o};
// want: 'id:n'; not: ids that must be absent. meld strings like 's1p' (k + tile)
const run=(name,tiles,win,o={})=>{
 const t=P(tiles),w=t.lastIndexOf(P(win)[0]);assert(w>=0||o.short!=null,name+' win tile');
 const r=MJ.score({tiles:t,win:w,melds:(o.m||[]).map(x=>({k:x[0],t:P(x.slice(1))[0]})),flowers:o.f||[1]},{seat:0,wind:0,dealer:'no',streak:0,...o.r},o.rules);
 const ids=r.ok?Object.fromEntries(r.rows.map(x=>[x.id,x.n])):{};
 console.log(name.padEnd(26),r.ok?r.hand:JSON.stringify(r),Object.entries(ids).map(([k,n])=>n>1?k+'*'+n:k).join(' '));
 for(const e of (o.y||'').split(' ').filter(Boolean)){const[i,n]=e.split(':');assert(MJ.FAN[i]||o.rules,'bad id '+i);assert(ids[i],name+' missing '+i);assert.equal(ids[i],+(n||1),name+' '+i)}
 for(const e of (o.n||'').split(' ').filter(Boolean)){assert(MJ.FAN[e],'bad id '+e);assert(!ids[e],name+' should not have '+e)}
 N++;return r};
const S={self:1};
// --- worked examples in the PDF
run('全姊妹 例1','112233778899s123p55m','5m',{y:'quanjiemei',n:'pinghu daping'});
run('全姊妹 例2','112233s123456p456m99m','9m',{y:'quanjiemei',n:'pinghu'});
run('一色雙老少 四清龍','112233456778899s55p','5p',{y:'ylaoshao_c qinglong_c:4',n:'sbango_c slaoshao_c laoshao'});
run('一色雙老少 全姊妹 全帶么','112233778899s123m99p','9p',{y:'ylaoshao_c quanjiemei quandai',n:'quewu'});
run('三次一色雙老少','111222333778899s55p','5p',{y:'ylaoshao_c:3 quanjiemei sanban_c',n:'sbango_c slaoshao_c bango'});
run('清龍兩次','112233456789m345p99s','9s',{y:'qinglong_c:2',n:'laoshao'});
run('三相逢兩次','334455m345s345p789p11s','1s',{y:'sanxf_c:2',n:'xiangfeng'});
run('三相逢三次','333444555m345s345p11s','1s',{y:'sanxf_c:3 sanban_c'});
run('三相逢四次 雙龍袍','334455m345s334455p11s','1s',{y:'sanxf_c:4 longpao_c',n:'sbango_c'});
run('全樓梯 食8','11s234m345s456p567m678m','8m',{y:'louti',n:'pinghu daping bango'});
run('食5 三次雜步高 般高','11s234m345s456p567m567m','5m',{y:'zabu_c:3 bango',n:'louti'});
run('雙老少兩次','112233789s123789m55p','5p',{y:'slaoshao_c:2'});
run('雙龍袍三次','777888999m778899p55s','5s',{y:'longpao_c:3'});
run('雙般高三次','112233s444555666m99p','9p',{y:'sbango_c:3 sanban_c'});
run('四般高 十二歸四','111122223333m456s77p','7p',{y:'siban_c shier_c'});
run('大三姊妹 十二歸四','111122223333m789s55p','5p',{y:''});
run('嚦咕 55556677','55556677s11m33m99p222z1p1p'.replace('222z1p1p','222z'),'9p',{y:'ligu dui3:2 dudu gui2_c'});
run('嚦咕 5555666677','5555666677s11m99p222z'.replace('','')+'',  '9p',{y:'ligu dui3:4'});
run('嚦咕 八次三連對','555566667777s11m222z','1m',{y:'dui3:8'});
run('嚦咕三風 20+10','11223333z1199m88p444s','4s',{y:'lgsf lgsf1 ligu8'});
run('嚦咕三元 30+15x2','555667777z1199m2288p','8p',{y:'lgsy lgsy1:2 dudu'});
run('嚦咕四喜 40+20x3','11223334444z1199m22p','2p',{y:'lgsx lgsx1:3'});
run('門聽摸 15+3','123m456p789s234m678p88s','8s',{r:{...S,ready:'ting'},y:'menqing ting mqting mqzimo'});
run('不能計獨獨','45556s77m123p789p234m5s','5s',{y:'',n:'dudu'});
// --- definitions
run('間間糊單吊 食出','111m333m555p777s999s22p','2p',{y:'jianjian1',n:'duidui anke5 menqing jianjian'});
run('間間糊 自摸','111m333m555p777s999s22p','9s',{r:S,y:'jianjian zimo',n:'duidui mqzimo'});
run('兩飛食出=四暗刻','111m333m555p777s999s22p','9s',{y:'duidui anke4 menqing duipeng',n:'jianjian'});
run('大三元','555666777z123m456m11m','1m',{y:'dasanyuan hunyise',n:'sanyuanke'});
run('大三風 有位','111222333z123m456p55s','5s',{y:'dasanfeng seatwind roundwind lanfeng:2'});
run('小四喜','11122233344z123m456m','6m',{y:'xiaosixi hunyise',n:'seatwind lanfeng'});
run('全求人','55m','5m',{m:['s1p','s1p','t3s','t7z','s7m'],y:'quanqiu bango sanyuanke',n:'menqing'});
run('明槓仍門清 算暗刻','123m456m789p222s55p','5p',{m:['g3s'],y:'menqing minggang anke2 jie2'});
run('六小姊妹','22334455667788s'.slice(0,0)+'222333444555666s77s','7s',{r:S,y:'jianjian1 jie6x qingyise'});
run('大五門齊','111555z123m456p789s22m','2m',{y:'wumen_d zalong_c jiangyan'});
run('小七門齊','55z111z123m456p789s234m','4m',{f:[0,5],y:'qimen_x zhenghua lanhua',n:'wumen_x'});
run('三缺','234m234m678m678p22p234p','2p',{y:'sanque wuzi',n:'duanyao que quewu'});
run('無字花 大平','123456m234p789s678p55s','8p',{f:[],y:'daping',n:'pinghu wuzihua wuzi wuhua'});
run('假平糊','123456m234p789s678p11z','8p',{n:'pinghu daping'});
run('兄弟碰','222m222p555p555s789m11z','1z',{y:'sxiongdi',n:'xiongdi'});
run('混老頭 混單','111999m111p999s11122z'.replace('11122z','111z22z'),'2z',{y:'hunyao hundan',n:'hundai'});
run('混帶XXX','345m345p345s111z222z55z','5z',{y:'hunX3 sanxf_c'});
run('全帶X','334455s445566p55567m','7m',{y:'quanX'});
run('全象眼','222m555m888m222p555p88s','8s',{y:'quanjiang',n:'jiangyan'});
run('雞糊','123m678m456p','4p',{m:['s7p','s2s'],f:[1],y:'',r:{}, short:1});
run('十六不搭 十六飛 三相逢','147m147p147s12345677z','7z',{y:'buda16 budaxf_c'});
run('十六不搭 雜龍 明','147m258p369s12345677z','1m',{y:'buda budalong_o'});
run('十三么 1111','19m19p19s1234567z1m111m'.replace('1m111m','111m')+'9s','9s',{y:'shisanyao13 hunyao gui2_c',n:'hundan'});
run('十三么 123s','19m19p19s12345677z123s','2s',{y:'shisanyao hundai'});
run('通天清龍','1122334455667788s8s','8s',{y:'ttqing',n:'ligu ligu8'});
run('九子連環 九飛','11123456789995m111z'.replace('11123456789995','11123455678999'),'5m',{y:'jiuzi jiuzi9 hunyise'});
run('廿二羅漢','55m','5m',{m:['g1m','a2p','a3s','a4z','g5z'],y:'luohan anke5 minggang:2 angang:3 menqing'});
run('一台花+三隻','123m456m789p222s55p678s','5p',{f:[0,1,2,3,5,6,7],y:'taihua lanhua:3'});
run('天糊','123m456m789p222s55p678s','5p',{r:{...S,speed:'tianhu'},y:'tianhu',n:'zimo mqzimo menqing'});
run('bad 不搭','146m258p369s12345677z','7z',{f:[],short:1});
// chicken: honour pair, all sequences, exposed, open two-sided wait, one 爛花
run('雞糊2','456p11z','4p',{m:['s2m','s6s','s7m','s1p'],r:{ready:'ting'},y:'jihu ting',n:'lanhua'});
run('鴨糊','456p11z','4p',{m:['s2m','s6s','s7m','s1p'],r:{...S,haidi:1},y:'yahu haidi',n:'zimo'});
// money: the PDF's own example. 13 fan self-drawn at $10 + $2 is $36; 36 x 1.5 + 20 = 74; half is 37
let r=run('custom','456p11z','4p',{m:['s2m','s6s','s7m','s1p'],r:{extra:{x:2}},rules:{custom:[{id:'x',name:'X',fan:7}],v:{jihu:0}},y:'x:2'});
assert.equal(r.pay[0][1],10+2*r.hand);assert.equal(MJ.pull(36,20),74);assert.equal(MJ.kick(74),37);
r=run('dealer self','456p11z','4p',{m:['s2m','s6s','s7m','s1p'],r:{...S,streak:2}});assert.deepEqual(r.pay.map(p=>p[1]),[60,50,50]);
console.log(N,'ok');
