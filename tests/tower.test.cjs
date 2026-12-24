const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
require('../tower-engine.js');
require('../tower-world.js');
require('../tower-kana.js');
const Engine=globalThis.KTFTowerEngine;
const World=globalThis.KTFTowerWorld;
const Kana=globalThis.KTFTowerKana;
function seeded(seed){return()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296;};}
function world(seed=1,gear){
  const memory={};const row=key=>memory[key]||(memory[key]={streak:0,wrong:0,seen:false});
  const random=seeded(seed);
  const engine=Engine.create({random,streak:key=>row(key).streak,wrong:key=>row(key).wrong,seen:key=>row(key).seen,mastered:()=>Object.values(memory).filter(item=>item.streak>=3).length,travel:()=>true,...(gear?{gear:()=>gear}:{})});
  const learn=(key,correct,touched={})=>{const item=row(key);item.seen=true;if(correct){if(!(key in touched))item.streak++;}else{item.streak=0;item.wrong++;}};
  return {memory,row,random,engine,learn};
}
const keys=size=>Array.from({length:size},(_,index)=>`k${index}`);
function step({engine,random,learn,row},run,accuracy){
  if(run.screen==='fight'){
    engine.needsIntro(run).forEach(key=>{row(key).seen=true;});
    const fight=run.fight;const action=run.focus>=engine.focusMax()?'secret':run.ki>=2?'strong':random()<.3?'guard':'attack';
    const key=action==='guard'?engine.guardKey(run):Engine.faceOf(fight.enemies[fight.target]);
    const correct=random()<accuracy;learn(key,correct,fight.touched);
    return engine.act(run,action,correct,key);
  }
  if(run.screen==='reward')engine.takeRelic(run,run.offer[0]);
  else if(run.screen==='doors')engine.openDoor(run,Math.floor(random()*run.doors.length));
  else if(run.screen==='shop'){engine.buy(run,0,99);engine.leave(run);}
  else if(run.screen==='shrine'){engine.pray(run,['gift','heal','focus'][Math.floor(random()*3)]);if(run.screen==='shrine')engine.leave(run);}
  else if(run.screen==='chest'){const key=run.chest.keys[run.chest.step],correct=random()<accuracy;learn(key,correct,run.chest.touched);engine.answerChest(run,correct);}
  return [];
}
test('a run stays consistent and can be stored and restored on every turn',()=>{
  for(let seed=1;seed<=60;seed++){
    const w=world(seed);let run=w.engine.newRun({keys:keys(seed%7===0?1:40),endless:seed%2===0});
    for(let i=0;i<400&&run.screen!=='over';i++){
      step(w,run,.75);
      run=JSON.parse(JSON.stringify(run));
      assert.ok(run.hp>=0&&run.hp<=run.maxHp&&run.ki>=0&&run.ki<=Engine.KI_MAX&&run.floor>=1);
      assert.ok(run.batch.length<=Engine.BATCH);
      const all=[...run.batch,...run.queue,...run.learned];
      assert.equal(new Set(all).size,all.length);
      if(run.screen==='fight')assert.ok(run.fight.enemies[run.fight.target].hp>0&&run.fight.enemies.every(foe=>foe.faces.length&&foe.faces.every(Boolean)));
      if(run.screen==='doors'){assert.ok(run.doors.length);assert.equal(run.doors.some(door=>door.type==='boss'),run.floor%5===0);if(run.floor%5)assert.ok(run.doors.length>1);}
      if(run.screen==='reward')assert.ok(run.offer.length>=3&&new Set(run.offer).size===run.offer.length);
    }
    if(run.endless)assert.notEqual(run.screen,'over');
  }
});
test('a missed character returns as a rival and is practised several times',()=>{
  const w=world(5);const run=w.engine.newRun({keys:keys(30)});
  const key=Engine.faceOf(run.fight.enemies[0]);
  w.row(key).seen=true;w.learn(key,false);
  const before=run.hp;const events=w.engine.act(run,'attack',false,key);
  assert.ok(events.some(event=>event.type==='strike'));assert.ok(run.hp<before);
  assert.deepEqual(run.rivals.map(rival=>rival.key),[key]);
  for(let i=0;i<200&&run.screen==='fight';i++)step(w,run,1);
  assert.equal(run.screen,'reward');
  assert.equal(run.practised[key],false);
  assert.ok(run.due[key]<=run.fights);
  w.engine.takeRelic(run,run.offer[0]);
  w.engine.openDoor(run,run.doors.findIndex(door=>door.type==='fight'));
  for(let i=0;i<200&&run.screen==='fight';i++)step(w,run,1);
  w.engine.takeRelic(run,run.offer[0]);
  assert.ok(run.doors.some(door=>door.type==='rival'&&door.key===key));
});
test('no-death runs fall two floors with full health and removed characters are repaired',()=>{
  const w=world(9);const run=w.engine.newRun({keys:keys(20),endless:true});
  run.floor=7;run.hp=1;
  let events=[];for(let i=0;i<30&&!events.some(event=>event.type==='fall');i++)events=w.engine.act(run,'attack',false,Engine.faceOf(run.fight.enemies[run.fight.target]));
  assert.equal(run.floor,5);assert.equal(run.hp,run.maxHp);assert.equal(run.screen,'doors');
  const other=w.engine.newRun({keys:keys(20)});
  const kept=['a','b','c'];w.engine.repair(other,kept);
  assert.ok(other.fight.enemies.every(foe=>foe.faces.every(key=>kept.includes(key))));
  assert.deepEqual([...other.batch,...other.queue,...other.learned].sort(),kept);
});
test('levels grow with experience and every upgrade is explained in the interface',()=>{
  assert.equal(Engine.levelInfo(0).level,1);assert.equal(Engine.levelInfo(60).level,2);assert.ok(Engine.levelInfo(5000).level>10);
  assert.ok(Engine.unlocked(1).length>=8&&Engine.unlocked(1).length<Engine.unlocked(20).length);
  const ui=fs.readFileSync('tower.js','utf8');
  for(const id of Object.keys(Engine.relics))assert.match(ui,new RegExp(`\\n    ${id}:\\['`));
});
test('even full legendary equipment still needs several correct answers per enemy',()=>{
  const random=seeded(3);const profile=World.profileOf({depth:200});
  for(let i=0;i<40;i++)World.loot(profile,'clear',{level:200,random,sure:true,minimum:3});
  assert.equal(profile.found.length,Object.keys(World.uniques).length);
  for(const name of World.treasures)World.wear(profile,profile.bag.find(item=>item.unique===name).id);
  const gear=World.gearOf(profile);assert.ok(gear.set&&gear.damage>800);
  for(const [kind,least] of [['fight',2],['elite',4],['rival',4],['boss',7]]){
    for(let seed=1;seed<=25;seed++){
      const w=world(seed,gear);const run=w.engine.newRun({keys:keys(12),level:40});
      run.relics={power:20,fire:20,katana:1,thunder:3,star:1,deity:2,bridge:2};
      run.floor=kind==='boss'?5:4;run.screen='doors';run.batch.forEach(key=>{w.row(key).seen=true;});
      run.doors=[{type:kind,key:run.batch[0]}];w.engine.openDoor(run,0);
      const size=run.fight.enemies.length;let right=0;
      while(run.screen==='fight'){const foe=run.fight.enemies[run.fight.target];w.engine.act(run,run.ki>=2?'strong':'attack',true,Engine.faceOf(foe));right++;}
      assert.ok(right>=least*(size>1?1.5:1),`${kind} fell in ${right}`);
    }
  }
});
test('dungeons open in order, reward the first clear and keep going after master',()=>{
  const profile=World.profileOf(null);const random=seeded(8);
  assert.equal(World.isOpen(profile,0),true);assert.equal(World.isOpen(profile,1),false);assert.equal(World.isOpen(profile,0,1),false);
  for(let tier=0;tier<6;tier++){
    const prize=World.clearDungeon(profile,'bamboo',tier,{random});
    assert.equal(prize.first,true);assert.equal(prize.items.length,2);assert.ok(prize.items[0].rarity>=(tier?2:1));
    assert.equal(World.isOpen(profile,0,tier+1),true);assert.ok(World.challenge(0,tier+1)>World.challenge(0,tier));
  }
  assert.equal(World.isOpen(profile,1),true);assert.equal(World.clearDungeon(profile,'bamboo',0,{random}).first,false);
  const w=world(4);const run=w.engine.newRun({keys:keys(40),level:30,dungeon:'bamboo',floors:8,rule:'calm'});
  for(let i=0;i<900&&!['clear','over'].includes(run.screen);i++)step(w,run,.97);
  assert.equal(run.screen,'clear');assert.equal(run.floor,8);
});
test('equipment has rarities, a guaranteed legendary, a bounded bag and working fragments',()=>{
  const random=seeded(21);const profile=World.profileOf(null);const seen=[0,0,0,0];let longest=0,dry=0;
  for(let i=0;i<3000;i++){const item=World.loot(profile,'fight',{level:5,random,sure:true});seen[item.rarity]++;dry=item.rarity===3?0:dry+1;longest=Math.max(longest,dry);assert.ok(profile.bag.length<=World.BAG);}
  assert.ok(seen[0]>seen[1]&&seen[1]>seen[2]&&seen[2]>seen[3]&&seen[3]>0);assert.ok(longest<=60);
  const item=profile.bag[0];assert.ok(World.wear(profile,item.id));assert.equal(World.melt(profile,item.id),0);
  const before=World.scoreOf(item,profile);profile.dust=5000;while(World.forge(profile,item.id));
  assert.equal(item.plus,World.PLUS_MAX);assert.ok(World.scoreOf(item,profile)>before);
  profile.right=60;const prize=World.claim(profile,'right',0,random);assert.ok(prize.item);assert.equal(World.claim(profile,'right',0,random),null);
  assert.deepEqual(World.profileOf(JSON.parse(JSON.stringify(profile))),profile);
  const ui=fs.readFileSync('tower.js','utf8');
  for(const id of [...Object.values(World.bases).flat(),...Object.keys(World.uniques)])assert.match(ui,new RegExp(`[ {]${id}:\\['`));
  for(const dungeon of World.dungeons)assert.ok(ui.includes(`    ${dungeon.id}:{glyph:`));
});
test('claiming everything gives the same as one by one and never loses what does not fit',()=>{
  const random=seeded(8);const profile=World.profileOf({right:1600,bosses:9,combo:30});
  for(const quest of World.quests(profile,random))World.tick(profile,quest.name,quest.goal);
  const due=World.goals(profile,40).reduce((sum,goal)=>sum+goal.due,0);assert.ok(due>5);
  const all=World.claimAll(profile,40,random);
  assert.equal(all.goals,due);assert.equal(all.errands,3);assert.equal(all.items.length,due+1);assert.equal(all.melted,0);
  assert.equal(profile.dust,all.dust);assert.equal(profile.bag.length,all.items.length);
  assert.equal(World.claimAll(profile,40,random),null);assert.ok(World.goals(profile,40).every(goal=>!goal.due));
  const full=World.profileOf({right:1600,bosses:9});while(full.bag.length<World.BAG)World.loot(full,'fight',{level:1,random,sure:true});
  const rest=World.claimAll(full,0,random);
  assert.equal(full.bag.length,World.BAG);assert.equal(rest.melted,rest.items.length);assert.ok(rest.scrap>0);assert.equal(full.dust,rest.dust+rest.scrap);
});
test('every dungeon has its own final boss power and can be cleared',()=>{
  assert.equal(World.dungeons.length,10);
  assert.equal(new Set(World.dungeons.map(dungeon=>dungeon.power)).size,10);
  const css=fs.readFileSync('styles.css','utf8');
  const expected={tentacles:'summon',armor:'change',rebirth:'rebirth',awaken:'change',drain:'drain'};
  for(const dungeon of World.dungeons){
    assert.ok(css.includes(`.tower-art[data-place=${dungeon.id}]`));
    const types=new Set();let cleared=0;
    for(let seed=1;seed<=12;seed++){
      const w=world(seed);const run=w.engine.newRun({keys:keys(30),level:30,dungeon:dungeon.id,floors:dungeon.floors,rule:dungeon.rule,power:dungeon.power});
      run.batch.forEach(key=>{w.row(key).seen=true;});
      run.maxHp=run.hp=4000;run.floor=dungeon.floors;run.screen='doors';run.doors=[{type:'boss'}];w.engine.openDoor(run,0);
      assert.equal(run.fight.enemies[0].power,dungeon.power);
      if(dungeon.power==='clones')assert.equal(run.fight.enemies.length,3);
      for(let i=0;i<500&&run.screen==='fight';i++)step(w,run,.85).forEach(event=>types.add(event.type));
      if(run.screen==='clear')cleared++;
    }
    assert.equal(cleared,12,dungeon.id);
    if(expected[dungeon.power])assert.ok(types.has(expected[dungeon.power]),dungeon.power);
  }
});
test('the secret technique charges with correct answers, hits everyone and never hurts when missed',()=>{
  const w=world(5);const run=w.engine.newRun({keys:keys(30),level:5});
  w.engine.needsIntro(run).forEach(key=>{w.row(key).seen=true;});
  const key=()=>Engine.faceOf(run.fight.enemies[run.fight.target]);
  assert.deepEqual(w.engine.act(run,'secret',true,key()),[]);
  run.focus=w.engine.focusMax();run.fight.enemies.forEach(foe=>{foe.hp=foe.max=1000;foe.wait=9;});
  const before=run.fight.enemies.map(foe=>foe.hp);w.engine.act(run,'secret',true,key());
  assert.equal(run.focus,0);run.fight.enemies.forEach((foe,index)=>assert.ok(foe.hp<before[index]));
  run.focus=w.engine.focusMax();const hp=run.hp;const events=w.engine.act(run,'secret',false,key());
  assert.equal(run.hp,hp);assert.equal(run.focus,0);assert.ok(events.some(event=>event.type==='fizzle'));
  run.fight.enemies.forEach(foe=>{foe.hp=foe.max=100;});
  assert.ok(w.engine.damageOf(run,'secret',run.fight.target)<=90);
});
test('shops, shrines and new options keep the run valid',()=>{
  const w=world(6);const run=w.engine.newRun({keys:keys(30),level:9});
  const go=type=>{run.screen='doors';run.doors=[{type}];w.engine.openDoor(run,0);};
  go('shop');assert.equal(run.shop.length,4);const price=run.shop[0].price;
  assert.equal(w.engine.buy(run,0,price-1),0);assert.equal(w.engine.buy(run,0,price),price);assert.equal(w.engine.buy(run,0,99),0);assert.equal(run.relics[run.shop[0].id],1);
  const floor=run.floor;assert.equal(w.engine.leave(run),true);assert.equal(run.floor,floor+1);assert.equal(run.screen,'doors');
  go('shrine');run.hp=run.maxHp;assert.equal(w.engine.pray(run,'gift'),true);assert.equal(run.hp,run.maxHp-w.engine.offering(run));assert.equal(run.screen,'reward');
  const cost=w.engine.rerollCost(run);w.engine.reroll(run);assert.ok(w.engine.rerollCost(run)>cost);assert.equal(run.offer.length,3);
  go('shrine');run.hp=w.engine.offering(run);assert.equal(w.engine.pray(run,'gift'),false);assert.ok(run.hp>0);
  assert.equal(w.engine.pray(run,'focus'),true);assert.equal(run.focus,w.engine.focusMax());
});
test('a run and a profile saved by the previous version still work',()=>{
  const w=world(7);const run=w.engine.newRun({keys:keys(30),level:3});
  for(const field of ['focus','rerolls','rolled','quality','rise','shop'])delete run[field];
  w.engine.repair(run,keys(30));for(let i=0;i<120&&run.screen!=='over';i++)step(w,run,.8);
  assert.ok(Number.isFinite(run.hp)&&Number.isFinite(run.focus));
  const profile=World.profileOf({xp:500,dust:9,bag:[],worn:{},clears:{bamboo:2}});
  assert.equal(profile.xp,500);assert.equal(profile.ally,null);assert.equal(World.quests(profile,seeded(3)).length,3);
});
test('companions join after their boss, grow with difficulty and errands never run out',()=>{
  assert.equal(World.profileOf({ally:'sea'}).ally,null);
  const profile=World.profileOf({ally:'sea',clears:{sea:1}});assert.equal(World.gearOf(profile).focus,1);
  profile.clears.sea=5;assert.equal(World.gearOf(profile).focus,3);assert.deepEqual(Object.keys(World.allies),World.dungeons.map(dungeon=>dungeon.id));
  const random=seeded(11);let items=0;
  for(let i=0;i<60;i++){const list=World.quests(profile,random);assert.equal(new Set(list.map(quest=>quest.name)).size,3);const quest=list[i%3];assert.equal(World.finish(profile,quest.name,random),null);World.tick(profile,quest.name,quest.goal);if(World.finish(profile,quest.name,random).item)items++;}
  assert.equal(items,20);assert.equal(World.rankOf(0).name,'十級');assert.equal(World.rankOf(5000).next,null);
});
test('losing the same dungeon gives a growing head start until it is cleared',()=>{
  const profile=World.profileOf(null);for(let i=0;i<6;i++)World.record(profile,{dungeon:'ice',tier:1,clear:false});
  assert.equal(World.revenge(profile,'ice',1),4);assert.equal(World.revenge(profile,'ice',0),0);
  const run=world(9).engine.newRun({keys:keys(20),level:9,boost:4});assert.equal(Object.values(run.relics).reduce((sum,amount)=>sum+amount,0),4);assert.equal(run.screen,'fight');
  World.record(profile,{dungeon:'ice',tier:1,clear:true});assert.equal(World.revenge(profile,'ice',1),0);assert.equal(profile.history.length,7);
});
test('readings become the right kana tiles and fall back to letters when they are ambiguous',()=>{
  for(const [surface,reading,kana] of [['電車','densha','でんしゃ'],['切符','kippu','きっぷ'],['禁煙',"kinen",'きんえん'],['準備中','junbichuu','じゅんびちゅう'],['水を飲む','mizu o nomu','みずをのむ'],['お手洗い','otearai','おてあらい']])assert.equal(Kana.kanaOf(surface,reading),kana);
  assert.equal(Kana.kanaOf('続く','tsuzuku',false),'つづく');assert.equal(Kana.kanaOf('謎語','kinen',false),null);
  for(let seed=1;seed<200;seed++)for(const [surface,reading,options] of [['新幹線','shinkansen',{}],['コーヒー','koohii',{}],['謎','tsumannasō',{trusted:false}],['行','i',{kana:'い'}],['私は水を飲む','watashi wa mizu o nomu',{}]]){
    const puzzle=Kana.puzzle(surface,reading,{...options,random:seeded(seed)});const left=[...puzzle.tiles];
    for(const part of puzzle.answer){const index=left.indexOf(part);assert.ok(index>=0);left.splice(index,1);}
    assert.ok(left.length>0&&puzzle.tiles.length<=8&&puzzle.answer.length<=7);
  }
});
