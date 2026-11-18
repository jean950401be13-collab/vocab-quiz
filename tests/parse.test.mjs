import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const a=html.indexOf('        function parseVocabText('), b=html.indexOf('        function escapeHtml',a);
assert(a>=0&&b>a,'parser function exists in index.html');
const context={}; vm.runInNewContext(html.slice(a,b)+'; this.parseVocabText=parseVocabText;',context);
const cases=[
 ['equals','apple = 蘋果',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['colon','apple: 蘋果',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['fullwidth colon','apple：蘋果',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['tab','apple\t蘋果',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['csv quoted','"apple","蘋果，紅色"',[{en:'apple',pos:'',tw:'蘋果，紅色'}]],
 ['CSV quoted meaning field','apple,"蘋果，紅色"',[{en:'apple',pos:'',tw:'蘋果，紅色'}]],
 ['CSV quoted English field','"apple",蘋果',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['dash tight','apple-蘋果',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['single-space POS legacy','abandon v. 放棄',[{en:'abandon',pos:'v.',tw:'放棄'}]],
 ['dash spaced','apple - 蘋果',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['en dash','apple – 蘋果',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['em dash','apple — 蘋果',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['pipe variants','apple｜蘋果\npear | 梨',[{en:'apple',pos:'',tw:'蘋果'},{en:'pear',pos:'',tw:'梨'}]],
 ['double spaces','apple  蘋果',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['reverse order','蘋果 = apple',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['prefix numbering','1. apple = 蘋果\n2) pear = 梨\n(3) grape = 葡萄\n① plum = 李子\n• peach = 桃\n* melon = 瓜',[{en:'apple',pos:'',tw:'蘋果'},{en:'pear',pos:'',tw:'梨'},{en:'grape',pos:'',tw:'葡萄'},{en:'plum',pos:'',tw:'李子'},{en:'peach',pos:'',tw:'桃'},{en:'melon',pos:'',tw:'瓜'}]],
 ['pos English and Chinese','run v. = 跑\nbeautiful = adj. 美麗的\nquick [adv] = 快速地',[{en:'run',pos:'v.',tw:'跑'},{en:'beautiful',pos:'adj.',tw:'美麗的'},{en:'quick',pos:'adv.',tw:'快速地'}]],
 ['multiple meanings','bright adj. = 明亮；聰明，活潑/有希望',[{en:'bright',pos:'adj.',tw:'明亮；聰明，活潑/有希望'}]],
 ['phrases and hyphen','give up = 放棄\nlook forward to = 期待\nwell-known = 著名的\nmother-in-law = 岳母',[{en:'give up',pos:'',tw:'放棄'},{en:'look forward to',pos:'',tw:'期待'},{en:'well-known',pos:'',tw:'著名的'},{en:'mother-in-law',pos:'',tw:'岳母'}]],
 ['headers and blank','word meaning\nEnglish/Chinese\nEnglish,Chinese\n單字/中文\napple=蘋果\n\n',[{en:'apple',pos:'',tw:'蘋果'}]],
 ['duplicate first wins','Apple = 蘋果\napple = 蘋果，果實',[{en:'Apple',pos:'',tw:'蘋果'}]],
 ['unrecognized line reports line number','apple=蘋果\n???',[{en:'apple',pos:'',tw:'蘋果'}], [{line:2,text:'???'}]],
 ['mixed formats','apple=蘋果\n梨	pear\n"red apple","紅蘋果，水果"',[{en:'apple',pos:'',tw:'蘋果'},{en:'pear',pos:'',tw:'梨'},{en:'red apple',pos:'',tw:'紅蘋果，水果'}]],
];
let fail=0;
for(const [name,input,expected,bad=[]] of cases){try{const actual=context.parseVocabText(input);assert.deepEqual(JSON.parse(JSON.stringify(actual.words)),expected);assert.deepEqual(JSON.parse(JSON.stringify(actual.badLines)),bad);console.log(`PASS ${name}`);}catch(e){fail++;console.log(`FAIL ${name}: ${e.message}`)}}
if(fail)process.exitCode=1;
