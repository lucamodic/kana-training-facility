"use strict";
(root => {
  const BAG = 30;
  const PLUS_MAX = 10;
  const PITY = 60;
  const slots = ['weapon','armor','charm'];
  const rarityPower = [1, 1.25, 1.5, 1.7];
  const dungeons = [
    {id:'bamboo', floors:8, rule:'calm', power:'disguise'}, {id:'echo', floors:10, rule:'echo', power:'drain'}, {id:'station', floors:11, rule:'veil', power:'heavy'},
    {id:'market', floors:12, rule:'crowd', power:'clones'}, {id:'springs', floors:12, rule:'steam', power:'fury'}, {id:'library', floors:13, rule:'library', power:'wisdom'},
    {id:'sea', floors:13, rule:'tide', power:'tentacles'}, {id:'ice', floors:14, rule:'ice', power:'armor'}, {id:'volcano', floors:15, rule:'ember', power:'rebirth'}, {id:'dragon', floors:16, rule:'dragon', power:'awaken'}
  ];
  const bases = {weapon:['bokuto','yari','yumi','ogi'], armor:['kimono','yoroi','kasa','obi'], charm:['kagi','juzu','fukuro','hane']};
  const uniques = {kusanagi:'weapon', fude:'weapon', raikiri:'weapon', murasame:'weapon', uroko:'armor', kikko:'armor', haori:'armor', yata:'armor', daruma:'charm', neko:'charm', magatama:'charm', suzu:'charm'};
  const treasures = ['kusanagi','yata','magatama'];
  const affixes = {strong:[8,16], attack:[8,16], fresh:[10,20], revenge:[12,24], guard:[5,10], heal:[2,4], luck:[8,16], xp:[8,16], ki:[1,1], combo:[10,20]};
  const odds = {fight:[66,28,5.6,.4], elite:[50,37,12,1], rival:[50,37,12,1], chest:[55,34,10.2,.8], boss:[40,42,16,2], clear:[0,64,32,4]};
  const chances = {fight:.08, elite:.35, rival:.35, chest:.5, boss:.8, clear:1};
  const milestones = {
    mastered:[3,10,25,50,100,200], right:[50,250,750,2000,5000,12000], bosses:[1,5,15,40,100,200],
    combo:[10,20,35,60], clears:[1,3,6,10,20,30], best:[5,10,20,35,50]
  };
  const blank = () => ({xp:0, best:0, bestEndless:0, climbs:0, bosses:0, right:0, combo:0, endless:false, sound:false, dust:0, bag:[], worn:{}, clears:{}, claimed:{}, found:[], pity:0, depth:1, nextItem:1});
  const profileOf = stored => {
    const profile = {...blank(), ...(stored && typeof stored === 'object' ? stored : {})};
    for (const key of ['worn','clears','claimed']) if (!profile[key] || typeof profile[key] !== 'object') profile[key] = {};
    for (const key of ['bag','found']) if (!Array.isArray(profile[key])) profile[key] = [];
    profile.bag = profile.bag.filter(item => item && slots.includes(item.slot) && rarityPower[item.rarity]);
    for (const slot of slots) if (profile.worn[slot] && !profile.bag.some(item => item.id === profile.worn[slot])) delete profile.worn[slot];
    return profile;
  };
  const dungeonIndex = id => dungeons.findIndex(dungeon => dungeon.id === id);
  const challenge = (index, tier) => 1 + Math.round(index * 2.4) + Math.min(tier, 2) * 24 + Math.max(0, tier - 2) * 12;
  const scaleOf = level => 1 + (level - 1) * .115 + (level - 1) * (level - 1) * .0024;
  const cleared = (profile, id) => profile.clears[id] || 0;
  const isOpen = (profile, index, tier = 0) => (index === 0 || cleared(profile, dungeons[index].id) > 0 || cleared(profile, dungeons[index - 1].id) > 0) && tier <= cleared(profile, dungeons[index].id);
  const totalClears = profile => dungeons.reduce((sum, dungeon) => sum + cleared(profile, dungeon.id), 0);

  const levelOf = (item, profile) => item.unique ? Math.max(item.level, profile.depth) : item.level;
  function statsOf(item, profile) {
    const level = levelOf(item, profile);
    const power = rarityPower[item.rarity] * (1 + item.plus * .06);
    const stats = {};
    if (item.slot === 'weapon') stats.damage = Math.round((6 + level * 4.4) * power);
    if (item.slot === 'armor') stats.hp = Math.round((4 + level * 2.6) * power);
    if (item.slot === 'charm') stats.guard = Math.round((3 + level * 2) * power);
    for (const [name, value] of item.affixes) stats[name] = (stats[name] || 0) + value;
    return stats;
  }
  const scoreOf = (item, profile) => { const stats = statsOf(item, profile); return Math.round((stats.damage || 0) + (stats.hp || 0) * 1.6 + (item.slot === 'charm' ? (stats.guard || 0) * 2 : 0) + item.affixes.length * 5 + (item.unique ? 12 : 0)); };
  const wornItems = profile => slots.map(slot => profile.bag.find(item => item.id === profile.worn[slot])).filter(Boolean);
  function gearOf(profile) {
    const total = {damage:0, hp:0, guard:0, strong:0, attack:0, fresh:0, revenge:0, heal:0, luck:0, xp:0, ki:0, combo:0, uniques:[]};
    for (const item of wornItems(profile)) {
      for (const [name, value] of Object.entries(statsOf(item, profile))) total[name] += value;
      if (item.unique) total.uniques.push(item.unique);
    }
    if (total.uniques.includes('neko')) total.luck += 30;
    total.set = treasures.every(name => total.uniques.includes(name));
    if (total.set) { total.damage += 20; total.hp = Math.round(total.hp * 1.15); }
    return total;
  }
  const powerOf = (profile, level) => Math.round(level + wornItems(profile).reduce((sum, item) => sum + scoreOf(item, profile), 0) / 9);
  const advised = challengeLevel => Math.round(challengeLevel * 2 - 1 + challengeLevel * challengeLevel * .022);

  function rarityFor(profile, source, luck, random, minimum = 0) {
    if (profile.pity >= PITY) return 3;
    const weights = odds[source].map((value, rarity) => rarity < minimum ? 0 : rarity ? value * (1 + luck / 100) : value);
    weights[3] += profile.pity * .03;
    if (minimum === 3) return 3;
    let roll = random() * weights.reduce((sum, value) => sum + value, 0);
    const rarity = weights.findIndex(value => (roll -= value) < 0);
    return rarity < 0 ? 0 : rarity;
  }
  function makeItem(profile, rarity, level, random) {
    const pick = list => list[Math.floor(random() * list.length)];
    let slot = pick(slots), unique = null;
    if (rarity === 3) {
      const missing = Object.keys(uniques).filter(name => !profile.found.includes(name));
      unique = pick(missing.length ? missing : Object.keys(uniques));
      slot = uniques[unique];
      if (!profile.found.includes(unique)) profile.found.push(unique);
    }
    const names = Object.keys(affixes).sort(() => random() - .5);
    const list = names.slice(0, [0,1,2,2][rarity]).map(name => { const [low, high] = affixes[name]; return [name, low + Math.floor(random() * (high - low + 1))]; });
    const item = {id:profile.nextItem++, slot, base:unique || pick(bases[slot]), rarity, level:Math.max(1, Math.round(level)), plus:0, affixes:list, unique};
    return item;
  }
  function add(profile, item) {
    profile.bag.push(item);
    if (profile.bag.length <= BAG) return null;
    const worn = new Set(Object.values(profile.worn));
    const spare = profile.bag.filter(entry => !worn.has(entry.id) && entry.id !== item.id && !entry.unique).sort((a, b) => scoreOf(a, profile) - scoreOf(b, profile))[0]
      || profile.bag.filter(entry => !worn.has(entry.id) && entry.id !== item.id)[0];
    if (spare) melt(profile, spare.id);
    return spare || null;
  }
  function loot(profile, source, {level = 1, luck = 0, random = Math.random, minimum = 0, sure = false} = {}) {
    if (!sure && random() >= Math.min(1, chances[source] * (1 + luck / 100))) return null;
    const rarity = rarityFor(profile, source, luck, random, minimum);
    profile.pity = rarity === 3 ? 0 : profile.pity + 1;
    profile.depth = Math.max(profile.depth, Math.round(level));
    const item = makeItem(profile, rarity, level + (random() * 3 - 1), random);
    add(profile, item);
    return item;
  }
  function wear(profile, id) {
    const item = profile.bag.find(entry => entry.id === id);
    if (!item) return false;
    if (profile.worn[item.slot] === id) delete profile.worn[item.slot]; else profile.worn[item.slot] = id;
    return true;
  }
  const dustOf = item => [2,5,14,40][item.rarity] + item.plus * [2,3,5,8][item.rarity];
  function melt(profile, id) {
    const item = profile.bag.find(entry => entry.id === id);
    if (!item || Object.values(profile.worn).includes(id)) return 0;
    profile.bag = profile.bag.filter(entry => entry.id !== id);
    profile.dust += dustOf(item);
    return dustOf(item);
  }
  const forgeCost = item => Math.round(Math.pow(item.plus + 1, 1.6) * [3,5,8,12][item.rarity]);
  function forge(profile, id) {
    const item = profile.bag.find(entry => entry.id === id);
    if (!item || item.plus >= PLUS_MAX || profile.dust < forgeCost(item)) return false;
    profile.dust -= forgeCost(item);
    item.plus++;
    return true;
  }
  const progressOf = (profile, mastered) => ({mastered, right:profile.right, bosses:profile.bosses, combo:profile.combo, clears:totalClears(profile), best:Math.max(profile.best, profile.bestEndless)});
  function goals(profile, mastered) {
    const now = progressOf(profile, mastered);
    return Object.entries(milestones).map(([name, steps]) => { const step = profile.claimed[name] || 0; return {name, step, steps:steps.length, goal:steps[step] ?? null, now:now[name], ready:step < steps.length && now[name] >= steps[step]}; });
  }
  function claim(profile, name, mastered, random = Math.random) {
    const goal = goals(profile, mastered).find(entry => entry.name === name);
    if (!goal?.ready) return null;
    profile.claimed[name] = goal.step + 1;
    const dust = 6 + goal.step * 6;
    profile.dust += dust;
    return {dust, item:loot(profile, 'chest', {level:profile.depth, random, sure:true, minimum:[0,1,1,2,2,3][goal.step]})};
  }
  function clearDungeon(profile, id, tier, {luck = 0, random = Math.random} = {}) {
    const level = challenge(dungeonIndex(id), tier);
    const first = cleared(profile, id) <= tier;
    if (first) profile.clears[id] = tier + 1;
    const dust = (first ? 15 : 6) + tier * 6;
    profile.dust += dust;
    const items = [loot(profile, 'clear', {level:level + 1, luck, random, minimum:first && tier ? 2 : 1})];
    if (first) items.push(loot(profile, 'chest', {level:level + 1, luck, random, sure:true, minimum:1}));
    return {first, dust, items};
  }
  root.KTFTowerWorld = {BAG, PLUS_MAX, slots, dungeons, bases, uniques, treasures, affixes, milestones, profileOf, dungeonIndex, challenge, scaleOf, cleared, isOpen, totalClears, levelOf, statsOf, scoreOf, wornItems, gearOf, powerOf, advised, loot, wear, melt, dustOf, forge, forgeCost, goals, claim, clearDungeon};
})(typeof window === 'undefined' ? globalThis : window);
