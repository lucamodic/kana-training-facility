const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('app.js','utf8').replace(/\r\n/g,'\n');
const slice=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to));
const context={};
vm.createContext(context);
vm.runInContext(slice('"use strict";','function breakdownFor(word)')+slice('const glossTable = `','const STATIC_SELECTOR')+slice('const SMALL_TO_BIG','let unlockedWordsCache')+
  ';globalThis.out={catalog,words,travelKanji,travelWords,KANJI_COMPOUNDS,ES_GLOSS,LABELS_KANJI,localKanjiCategory,SMALL_TO_BIG,wordIsUnlocked};',context);
const {catalog,words,travelKanji,travelWords,KANJI_COMPOUNDS,ES_GLOSS,LABELS_KANJI,localKanjiCategory}=context.out;
const requested='駅電車線乗降切改札空港入出口東西南北左右上下道止禁危急円金高安買売店値税料無有食飲水肉魚米茶酒男女薬病院';
test('the kanji catalog adds at least 100 travel kanji without duplicates',()=>{
  const kanji=catalog.kanji.map(item=>item.kana);
  assert.equal(new Set(kanji).size,kanji.length);
  const travel=catalog.kanji.filter(item=>item.category.startsWith('Travel: '));
  assert.ok(travel.length>=100,String(travel.length));
  for(const char of requested)assert.ok(kanji.includes(char),char);
  for(const item of catalog.kanji){
    assert.ok(item.answers.length&&item.answers.every(reading=>/^[a-z]+$/.test(reading)),item.kana);
    assert.ok(item.meaning&&LABELS_KANJI[item.category]&&localKanjiCategory[item.category],item.kana);
  }
  for(const item of travel)for(const term of item.meaning.split(';'))assert.ok(ES_GLOSS[term.trim()],`${item.kana} ${term}`);
});
test('Travel Essentials words are unique, unlockable and keep existing word ids',()=>{
  const ids=words.map(word=>word.id);
  assert.equal(new Set(ids).size,ids.length);
  const spellings=words.map(word=>word.kana);
  assert.equal(new Set(spellings).size,spellings.length);
  const travel=travelWords();
  assert.equal(travel.length,36);
  const expected=['駅','電車','地下鉄','新幹線','空港','切符','改札口','入口','出口','非常口','乗り換え','片道','往復','いくらですか','無料','有料','現金','会計','免税','営業中','準備中','定休日','お手洗い','禁煙','病院','薬局','交番','コンビニ','お願いします','すみません','どこですか','これをください','大丈夫です','わかりません','日本語','英語'];
  assert.deepEqual(new Set(travel.map(word=>word.kana)),new Set(expected));
  assert.equal(words.find(word=>word.kana==='駅').id,'word:'+source.slice(source.indexOf('const wordRows = `\n')+19).split('\n').findIndex(line=>line.startsWith('駅|')));
  for(const word of travel){
    assert.ok(word.readings.length&&word.meanings.length,word.kana);
    for(const char of word.kana)if(/[\u4e00-\u9fff]/u.test(char))assert.ok(catalog.kanji.some(item=>item.kana===char),word.kana+' '+char);
    if(word.travel){assert.ok(word.meaningsEs.length,word.kana);assert.ok(KANJI_COMPOUNDS[word.kana]||!/[\u4e00-\u9fff]/u.test(word.kana),word.kana);}
  }
  context.state={selected:{hiragana:new Set(catalog.hiragana.map(item=>item.kana)),katakana:new Set(catalog.katakana.map(item=>item.kana)),kanji:new Set(travelKanji())}};
  const locked=travel.filter(word=>!vm.runInContext(`out.wordIsUnlocked(${JSON.stringify(word)})`,context)).map(word=>word.kana);
  assert.equal(locked.join(),"");
});
test('every app script is precached and the readiness check requires verified files',()=>{
  const html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),readiness=fs.readFileSync('offline-readiness.js','utf8');
  for(const [,file] of html.matchAll(/src="\.\/([^"?]+\.js)\?v=/g))assert.ok(sw.includes(`'./${file}?v=`),file);
  assert.match(html,/id="offlinePrepare"[^>]*>Prepare for offline use</);
  assert.match(readiness,/report\.ready = files\.ok && catalogs\.ok/);
  assert.match(readiness,/shell\.missing\.length === 0/);
  assert.doesNotMatch(sw,/localStorage|indexedDB/);
});
