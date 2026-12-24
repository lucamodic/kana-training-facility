"use strict";
(root => {
  const BATCH = 8;
  const BOSS_EVERY = 5;
  const KI_MAX = 5;
  const STRONG_COST = 2;
  const MASTERED = 3;
  const FOCUS_MAX = 8;
  const gaps = [1,2,3,5,8];
  const relics = {
    power:{rarity:0, level:1}, fire:{rarity:0, level:1}, stone:{rarity:0, level:1}, rice:{rarity:0, level:1},
    tea:{rarity:0, level:1, max:4}, water:{rarity:1, level:1, max:3}, mountain:{rarity:0, level:1, max:4}, book:{rarity:1, level:1, max:2},
    katana:{rarity:1, level:1, max:1}, spirit:{rarity:1, level:1, max:2}, wind:{rarity:1, level:2, max:2}, mirror:{rarity:1, level:3, max:4},
    flower:{rarity:0, level:4, max:4}, thunder:{rarity:2, level:5, max:3}, night:{rarity:1, level:6, max:1}, friend:{rarity:2, level:7, max:2}, gold:{rarity:0, level:8, max:2},
    heart:{rarity:2, level:9, max:2}, sprout:{rarity:1, level:11, max:3}, moon:{rarity:1, level:13, max:1}, journey:{rarity:2, level:15, max:2}, star:{rarity:2, level:17, max:1},
    dog:{rarity:1, level:19, max:2}, earth:{rarity:1, level:21, max:3}, bridge:{rarity:1, level:24, max:2}, deity:{rarity:2, level:27, max:2}
  };
  const traits = ['armored','furious','healer','quick'];
  const xpNeeded = level => 60 + (level - 1) * 45 + (level - 1) * (level - 1) * 4;
  const noGear = {damage:0, hp:0, guard:0, strong:0, attack:0, fresh:0, revenge:0, heal:0, luck:0, xp:0, ki:0, combo:0, focus:0, reroll:0, rise:0, uniques:[]};
  const caps = {fight:[.4,.6,.2,.9], elite:[.18,.27,.08,.4], rival:[.18,.27,.08,.4], boss:[.09,.14,.04,.2]};
  const prices = [3,6,12];
  function levelInfo(xp) {
    let level = 1, rest = Math.max(0, Math.floor(xp) || 0);
    while (rest >= xpNeeded(level)) { rest -= xpNeeded(level); level++; }
    return {level, xp:rest, need:xpNeeded(level)};
  }
  const unlocked = level => Object.keys(relics).filter(id => relics[id].level <= level);
  const zoneOf = floor => Math.floor((floor - 1) / BOSS_EVERY);
  const isBoss = (run, floor) => run.floors ? floor === run.floors || floor === Math.ceil(run.floors / 2) || run.rule === 'dragon' && floor % 3 === 0 : floor % BOSS_EVERY === 0;
  const count = (run, id) => run.relics[id] || 0;
  const baseHp = level => 50 + (level - 1) * 2;
  const alive = run => run.fight.enemies.filter(enemy => enemy.hp > 0);
  const faceOf = enemy => enemy.faces[enemy.face];

  function create({random = Math.random, streak = () => 0, wrong = () => 0, seen = () => false, travel = () => false, mastered = () => 0, last = () => 0, gear = () => noGear} = {}) {
    const has = name => gear().uniques.includes(name);
    const kiMax = () => KI_MAX + (has('magatama') ? 2 : 0);
    const focusMax = () => FOCUS_MAX - (gear().focus || 0);
    const strongCost = run => run.rule === 'echo' ? 1 : STRONG_COST;
    const depth = run => run.floors ? run.challenge : 1 + Math.floor(run.floor / 2);
    const soft = run => 1 + (run.scale - 1) * .7;
    const pick = list => list[Math.floor(random() * list.length)];
    const shuffle = list => {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
      return copy;
    };
    const dueOf = (run, key) => run.due[key] || 0;

    function newRun({keys, sources = [], level = 1, endless = false, dungeon = null, floors = 0, rule = 'calm', scale = 1, challenge = 1, floor = 1, power = null, boost = 0}) {
      const order = shuffle(keys);
      const life = baseHp(level) + gear().hp;
      const run = {v:2, sources, endless, level, dungeon, floors, rule, power, scale, challenge, daruma:has('daruma'), rise:(gear().rise || 0) / 100, focus:0, rerolls:gear().reroll || 0, rolled:0, gearHp:gear().hp, floor, top:floor, screen:'fight', hp:life, maxHp:life, shield:0, ki:1, combo:0,
        relics:{}, batch:[], queue:order.filter(key => streak(key) < MASTERED), learned:order.filter(key => streak(key) >= MASTERED).sort((a, b) => last(a) - last(b)), due:{}, fights:0,
        rivals:[], fight:null, chest:null, offer:[], doors:[], lastDoor:'fight',
        stats:{right:0, wrong:0, kills:0, bosses:0, falls:0, xp:0, best:0, missed:[], gained:[]}};
      const started = run.queue.filter(key => seen(key)), fresh = run.queue.filter(key => !seen(key));
      run.queue = [];
      while (started.length || fresh.length) { if (started.length) run.queue.push(started.shift()); if (fresh.length) run.queue.push(fresh.shift()); }
      for (let i = 0; i < Math.floor((floor - 1) * .75) + boost; i++) { makeOffer(run, 0); if (run.offer.length) gain(run, run.offer[0]); }
      run.hp = run.maxHp;
      enter(run, 'fight');
      return run;
    }
    function repair(run, keys) {
      const known = new Set(keys);
      run.focus ||= 0; run.rerolls ||= 0; run.rolled ||= 0; run.quality ??= 0;
      const keep = list => list.filter(key => known.has(key));
      run.batch = keep(run.batch); run.queue = keep(run.queue); run.learned = keep(run.learned);
      run.rivals = run.rivals.filter(rival => known.has(rival.key));
      const placed = new Set([...run.batch, ...run.queue, ...run.learned]);
      run.queue.push(...shuffle(keys.filter(key => !placed.has(key))));
      if (run.screen === 'fight' && run.fight.enemies.some(enemy => enemy.faces.some(key => !known.has(key)))) enter(run, run.fight.kind === 'rival' ? 'fight' : run.fight.kind);
      if (run.screen === 'chest' && run.chest.keys.some(key => !known.has(key))) enter(run, 'chest');
      run.doors = run.doors.filter(door => !door.key || known.has(door.key));
      if (run.screen === 'doors' && !run.doors.length) makeDoors(run);
      return run;
    }
    function refill(run) {
      for (const key of [...run.batch]) if (streak(key) >= MASTERED) {
        run.batch.splice(run.batch.indexOf(key), 1);
        run.learned.push(key);
        run.due[key] = run.fights + gaps[4];
      }
      for (const key of [...run.learned]) if (streak(key) < MASTERED && run.batch.length < BATCH) {
        run.learned.splice(run.learned.indexOf(key), 1);
        run.batch.unshift(key);
      }
    }
    function choose(run, amount) {
      refill(run);
      const chosen = [];
      const learners = run.batch.filter(key => dueOf(run, key) <= run.fights).sort((a, b) => dueOf(run, a) - dueOf(run, b));
      const newcomers = Math.min(run.batch.length < 5 ? 2 : 1, BATCH - run.batch.length);
      let added = 0;
      const introduce = () => { const key = run.queue.shift(); run.batch.push(key); chosen.push(key); added++; };
      if (run.learned.length && run.batch.length && random() < .3) {
        const old = [...run.learned].sort((a, b) => dueOf(run, a) - dueOf(run, b))[0];
        if (dueOf(run, old) <= run.fights) chosen.push(old);
      }
      if (run.queue.length && added < newcomers && learners.length < BATCH - 2) introduce();
      while (chosen.length < amount) {
        const next = learners.find(key => !chosen.includes(key));
        if (next) { chosen.push(next); continue; }
        if (run.queue.length && added < newcomers) { introduce(); continue; }
        const rest = [...run.batch, ...run.learned].filter(key => !chosen.includes(key)).sort((a, b) => dueOf(run, a) - dueOf(run, b));
        if (rest.length) { chosen.push(rest[0]); continue; }
        if (run.queue.length && run.batch.length < BATCH) { introduce(); continue; }
        break;
      }
      return shuffle(chosen);
    }
    function hardest(run, amount) {
      const pool = [...new Set([...run.stats.missed.slice(-6).reverse(), ...[...run.batch, ...run.learned].sort((a, b) => wrong(b) - wrong(a) || streak(a) - streak(b))])]
        .filter(key => run.batch.includes(key) || run.learned.includes(key));
      return shuffle(pool.slice(0, amount));
    }
    function enemy(run, faces, {hp = 1, atk = 1, every = 3, trait = null, charge = false} = {}) {
      const floor = run.floor;
      const life = Math.round(run.scale * (15 + floor * 1.5 + floor * floor * .1) * hp);
      return {faces, face:0, hp:life, max:life, atk:Math.round(run.scale * (3.2 + floor * .5 + floor * floor * .012) * atk * (trait === 'quick' ? .6 : 1) * (run.rule === 'calm' && run.floors ? .75 : run.rule === 'ember' ? 1.12 : 1)), every:trait === 'quick' ? 1 : every,
        wait:trait === 'quick' ? 2 : every, trait, charge, strikes:0};
    }
    function minions(run, faces) {
      const pool = shuffle([...run.batch, ...run.learned].filter(key => seen(key)));
      return [0,1].map(index => { const foe = enemy(run, [pool[index % pool.length] || faces[index % faces.length]], {hp:.7, atk:.6, every:3}); foe.minion = true; foe.wait = 4 + index; return foe; });
    }
    function startFight(run, kind, key) {
      const floor = run.floor;
      let enemies;
      if (kind === 'boss') {
        let faces = hardest(run, 5);
        if (faces.length < 3) faces = [...new Set([...faces, ...choose(run, 3)])];
        const last = run.floors && floor === run.floors, power = last ? run.power : null;
        enemies = [enemy(run, faces, {hp:run.floors && !last ? 2.1 : 2.7, atk:run.floors && !last ? 1.3 : 1.45, every:3, trait:{fury:'furious', armor:'armored'}[power] || null, charge:true})];
        enemies[0].boss = true;
        enemies[0].power = power;
        if (power === 'clones') enemies.push(...minions(run, faces));
      } else if (kind === 'elite') enemies = [enemy(run, choose(run, 3), {hp:2, atk:1.25, every:3, trait:run.rule === 'steam' ? 'furious' : run.rule === 'ice' ? 'armored' : pick(['armored','furious']), charge:floor > 7})];
      else if (kind === 'rival') {
        const others = shuffle([...run.batch, ...run.learned].filter(other => other !== key)).sort((a, b) => streak(a) - streak(b)).slice(0, 1);
        enemies = [enemy(run, [key, ...others], {hp:1.8, atk:1.2, every:3})];
        run.rivals = run.rivals.filter(rival => rival.key !== key);
      } else {
        const amount = run.rule === 'crowd' ? 3 : floor < 3 ? 2 : random() < Math.min(.65, .25 + floor * .03) ? 3 : 2;
        const keys = choose(run, amount);
        enemies = keys.map((item, index) => {
          const special = {steam:'furious', ice:'armored', tide:'healer'}[run.rule];
          const trait = special && random() < .45 ? special : floor > 2 && random() < Math.min(.6, .2 + floor * .025) ? pick(keys.length > 1 ? traits : traits.filter(name => name !== 'healer')) : null;
          return enemy(run, [item], {hp:keys.length === 3 ? .8 : 1, atk:keys.length === 3 ? .85 : 1, every:3, trait}, index);
        });
        enemies.forEach((foe, index) => { if (foe.trait !== 'quick') foe.wait = 2 + index; });
      }
      enemies.forEach(foe => { foe.wait += count(run, 'wind'); });
      run.fight = {kind, enemies, target:0, last:-1, touched:{}, saves:count(run, 'book'), hits:0};
      run.shield = Math.round(count(run, 'mountain') * 6 * soft(run)) + (has('uroko') ? Math.min(Math.round(20 * soft(run)), run.shield) : 0);
      run.ki = Math.min(kiMax(), 1 + count(run, 'spirit') * 2 + gear().ki);
      run.fights++;
    }
    function enter(run, kind, key) {
      run.lastDoor = kind;
      run.top = Math.max(run.top, run.floor);
      run.fight = null; run.chest = null; run.shop = null; run.offer = []; run.doors = [];
      if (kind === 'rest') {
        const heal = Math.min(run.maxHp - run.hp, Math.round(run.maxHp * (run.rule === 'steam' ? .6 : .4)));
        run.hp += heal;
        run.floor++;
        makeDoors(run);
        return {heal};
      }
      if (kind === 'chest') {
        refill(run);
        const known = [...run.batch, ...run.learned].filter(item => seen(item)).sort((a, b) => streak(a) - streak(b) || dueOf(run, a) - dueOf(run, b));
        run.chest = {keys:shuffle(known.slice(0, 3)), step:0, right:0};
        run.fights++;
        if (!run.chest.keys.length) { run.screen = 'fight'; startFight(run, 'fight'); return {}; }
        run.screen = 'chest';
        return {};
      }
      if (kind === 'shrine') { run.screen = 'shrine'; return {}; }
      if (kind === 'shop') {
        const pool = shuffle(unlocked(run.level).filter(id => count(run, id) < (relics[id].max || Infinity)));
        run.shop = [...pool.slice(0, 3).map(id => ({type:'relic', id, price:prices[relics[id].rarity]})), {type:'tea', price:4}];
        run.screen = 'shop';
        return {};
      }
      run.screen = 'fight';
      startFight(run, kind, key);
      return {};
    }
    function leave(run) {
      if (!['shop','shrine'].includes(run.screen)) return false;
      run.shop = null;
      run.floor++;
      run.top = Math.max(run.top, run.floor);
      makeDoors(run);
      return true;
    }
    function buy(run, index, dust) {
      const entry = run.screen === 'shop' && run.shop[index];
      if (!entry || entry.sold || entry.price > dust) return 0;
      entry.sold = true;
      if (entry.type === 'tea') run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * .35));
      else gain(run, entry.id);
      return entry.price;
    }
    const offering = run => Math.round(run.maxHp * .25);
    function pray(run, wish) {
      if (run.screen !== 'shrine') return false;
      if (wish === 'gift') {
        if (run.hp <= offering(run)) return false;
        run.hp -= offering(run);
        run.cleared = 'shrine'; run.practised = {}; run.gifted = true;
        makeOffer(run, 2);
        return true;
      }
      if (wish === 'heal') run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * .25));
      else run.focus = focusMax();
      return leave(run);
    }
    function reroll(run) {
      if (run.screen !== 'reward') return false;
      if (run.rerolls > 0) run.rerolls--; else run.rolled++;
      makeOffer(run, run.quality || 0);
      return true;
    }
    const rerollCost = run => run.rerolls > 0 ? 0 : 3 * 2 ** Math.min(5, run.rolled || 0);
    function makeDoors(run) {
      run.screen = 'doors';
      if (isBoss(run, run.floor)) { run.doors = [{type:'boss'}]; return; }
      const doors = [{type:'fight'}];
      const rival = run.rivals.find(entry => entry.floor < run.floor || run.rule === 'library');
      if (rival) doors.push({type:'rival', key:rival.key});
      const others = [];
      if (run.lastDoor !== 'rest' && run.hp < run.maxHp * .95 && (isBoss(run, run.floor + 1) || run.hp < run.maxHp * .5 || random() < .25)) others.push({type:'rest'});
      if (run.floor > 2 && !rival) others.push({type:'elite'});
      if (run.lastDoor !== 'chest' && random() < (run.rule === 'crowd' ? .8 : .45)) others.push({type:'chest'});
      if (run.floor > 1 && !['shrine','shop'].includes(run.lastDoor) && !isBoss(run, run.floor + 1)) { const roll = random(); if (roll < .16) others.unshift({type:'shrine'}); else if (roll < .32) others.unshift({type:'shop'}); }
      if (!others.length && doors.length < 2) others.push({type:run.lastDoor === 'chest' ? 'elite' : 'chest'});
      doors.push(...others.slice(0, 3 - doors.length));
      run.doors = shuffle(doors);
    }
    function makeOffer(run, quality) {
      run.quality = quality;
      const pool = unlocked(run.level).filter(id => count(run, id) < (relics[id].max || Infinity));
      const weights = [[70,26,4],[35,48,17],[10,50,40]][quality];
      const offer = [];
      const size = has('neko') ? 4 : 3;
      while (offer.length < size && pool.length) {
        const total = pool.reduce((sum, id) => sum + weights[relics[id].rarity], 0);
        let roll = random() * total;
        const id = pool.find(entry => (roll -= weights[relics[entry].rarity]) <= 0) || pool[pool.length - 1];
        offer.push(id);
        pool.splice(pool.indexOf(id), 1);
      }
      run.offer = offer;
      run.screen = 'reward';
    }
    function gain(run, id) {
      run.relics[id] = count(run, id) + 1;
      if (id === 'rice') { const life = Math.round(10 * soft(run)); run.maxHp += life; run.hp = Math.min(run.maxHp, run.hp + Math.round(life * 1.5)); }
    }
    function syncGear(run) {
      const hp = gear().hp;
      if (hp === run.gearHp) return;
      const share = run.hp / run.maxHp;
      run.maxHp += hp - run.gearHp;
      run.gearHp = hp;
      run.hp = Math.max(1, Math.min(run.maxHp, Math.round(run.maxHp * share)));
    }
    function takeRelic(run, id) {
      if (run.screen !== 'reward' || !run.offer.includes(id)) return false;
      gain(run, id);
      run.offer = [];
      run.floor++;
      run.top = Math.max(run.top, run.floor);
      makeDoors(run);
      return true;
    }
    function openDoor(run, index) {
      const door = run.screen === 'doors' && run.doors[index];
      return door ? enter(run, door.type, door.key) : null;
    }
    function addXp(run, amount, events) {
      const gained = Math.round(amount * (1 + count(run, 'gold') * .25 + gear().xp / 100) * (1 + (depth(run) - 1) * .02));
      run.stats.xp += gained;
      events.push({type:'xp', amount:gained});
    }
    function heal(run, amount, events) {
      const value = Math.min(run.maxHp - run.hp, amount);
      if (value > 0) { run.hp += value; events.push({type:'heal', amount:value}); }
    }
    function touch(run, key, correct) {
      const place = run.fight || run.chest;
      place.touched ||= {};
      const first = !(key in place.touched);
      if (!first) { if (!correct) place.touched[key] = false; }
      else place.touched[key] = correct;
      if (correct) run.stats.right++;
      else {
        run.stats.wrong++;
        run.stats.missed = [...run.stats.missed.filter(item => item !== key), key];
        if (!run.rivals.some(rival => rival.key === key) && run.fight?.kind !== 'boss') run.rivals.push({key, floor:run.floor + 1});
        run.rivals = run.rivals.slice(-4);
      }
      return first;
    }
    function schedule(run) {
      const touched = (run.fight || run.chest).touched || {};
      for (const [key, ok] of Object.entries(touched)) run.due[key] = run.fights + (ok ? gaps[Math.min(gaps.length - 1, streak(key))] : 0);
      refill(run);
    }
    function guardKey(run) {
      const faces = new Set(run.fight.enemies.filter(foe => foe.hp > 0).map(faceOf));
      const pool = [...run.batch, ...run.learned].filter(key => seen(key) && !faces.has(key) && key !== run.fight.guard);
      const ranked = shuffle(pool).sort((a, b) => streak(a) - streak(b)).slice(0, 4);
      const key = ranked.length ? pick(ranked) : [...run.batch].find(item => !faces.has(item) && seen(item)) || faceOf(run.fight.enemies[run.fight.target]);
      run.fight.guard = key;
      return key;
    }
    const cap = (run, foe, kind) => Math.max(1, Math.ceil(foe.max * caps[foe.minion ? 'fight' : run.fight.kind][kind]));
    function hurt(run, index, amount, events, kind = 2, crit = false) {
      const foe = run.fight.enemies[index];
      if (foe.hp <= 0) return;
      const value = Math.max(1, Math.min(Math.round(cap(run, foe, kind) * (crit ? 1.4 : 1)), Math.round(amount)));
      foe.hp = Math.max(0, foe.hp - value);
      events.push({type:'hit', index, amount:value});
      if (!foe.hp) { run.stats.kills++; events.push({type:'die', index}); heal(run, Math.round(count(run, 'flower') * 2 * soft(run)), events); }
    }
    function strike(run, index, events) {
      const foe = run.fight.enemies[index];
      if (foe.trait === 'healer' && alive(run).length > 1 && foe.strikes % 2 === 0) {
        foe.strikes++;
        foe.wait = foe.every;
        run.fight.enemies.forEach((ally, i) => { if (ally.hp > 0 && ally.hp < ally.max) { const value = Math.min(ally.max - ally.hp, Math.round(ally.max * .25)); ally.hp += value; events.push({type:'mend', index:i, amount:value}); } });
        return;
      }
      const amount = strikeAmount(run, foe);
      const guarded = run.shield >= amount;
      foe.strikes++;
      foe.wait = foe.every;
      if (foe.trait === 'furious') foe.atk += Math.max(1, Math.round(foe.atk * .2));
      const blocked = Math.min(run.shield, amount);
      run.shield -= blocked;
      run.hp = Math.max(0, run.hp - (amount - blocked));
      events.push({type:'strike', index, amount:amount - blocked, blocked});
      if (foe.power === 'drain' && run.ki) { run.ki--; events.push({type:'drain'}); }
      if (foe.power === 'disguise' && foe.faces.length > 2) foe.face = (foe.face + 1) % foe.faces.length;
      if (guarded && has('yata')) hurt(run, index, amount * .5 * (1 + gear().damage / 100), events);
      if (!run.hp && run.daruma) {
        run.daruma = false;
        run.hp = Math.round(run.maxHp * .5);
        events.push({type:'revive', amount:run.hp});
      }
      if (!run.hp && count(run, 'heart')) {
        run.relics.heart--;
        run.hp = Math.round(run.maxHp * .4);
        events.push({type:'revive', amount:run.hp});
      }
      if (!run.hp && run.rise) {
        run.hp = Math.max(1, Math.round(run.maxHp * run.rise));
        run.rise = 0;
        events.push({type:'revive', amount:run.hp});
      }
    }
    const isCharged = foe => foe.charge && (foe.power === 'heavy' || foe.awake ? foe.strikes % 2 === 1 : foe.strikes % 3 === 2);
    function strikeAmount(run, foe) { return Math.round(foe.atk * (isCharged(foe) ? (count(run, 'night') ? 1 : 2) : 1) * (1 - count(run, 'earth') * .08)); }
    const healsNext = (run, foe) => foe.trait === 'healer' && alive(run).length > 1 && foe.strikes % 2 === 0;
    function damageOf(run, action, index) {
      const foe = run.fight.enemies[index], key = faceOf(foe);
      let amount = (action === 'secret' ? 26 + count(run, 'fire') * 5 : action === 'strong' ? 11 + count(run, 'fire') * 5 : 6) + count(run, 'power') * 2 + Math.min(4, streak(key));
      amount += count(run, 'friend') * Math.min(8, Math.floor(mastered() / 5) + 1);
      const stats = gear();
      amount *= 1 + (stats.damage + (action === 'attack' ? stats.attack : stats.strong) + (streak(key) < MASTERED ? stats.fresh + count(run, 'sprout') * 20 : 0) + (run.stats.missed.includes(key) ? stats.revenge + (run.rule === 'library' ? 50 : 0) : 0)) / 100;
      amount *= 1 + Math.min(count(run, 'star') ? 20 : 10, run.combo) * .04 * (1 + stats.combo / 100);
      if (run.rule === 'ember') amount *= 1.25;
      if (run.fight.kind === 'boss') amount *= 1 + count(run, 'deity') * .25;
      if (has('murasame') && run.fight.touched[key] === false) amount *= 2;
      if (foe.trait === 'armored' && action === 'attack') amount *= .6;
      if (run.fight.last >= 0 && run.fight.last !== index) amount *= 1.25 + count(run, 'bridge') * .2 + (run.rule === 'ice' ? .35 : 0);
      if (travel(key)) amount *= 1 + count(run, 'journey') * .5;
      return Math.min(amount, cap(run, foe, {strong:1, secret:3}[action] || 0));
    }
    const guardAmount = run => Math.round((9 + run.floor / 2 + count(run, 'stone') * 5) * soft(run) * (1 + gear().guard / 100) * (run.rule === 'veil' ? 1.5 : 1));
    function act(run, action, correct, key, conquered = false) {
      const events = [];
      const fight = run.fight;
      if (run.screen !== 'fight' || run.hp <= 0) return events;
      if (action === 'strong') { if (run.ki < strongCost(run)) return events; run.ki -= strongCost(run); }
      if (action === 'secret') { if ((run.focus || 0) < focusMax()) return events; run.focus = 0; }
      const index = fight.target;
      const foe = fight.enemies[index];
      let struck = -1;
      const missed = run.stats.missed.includes(key);
      const strength = action === 'guard' ? 0 : damageOf(run, action, index);
      touch(run, key, correct);
      if (correct) {
        run.combo++;
        run.stats.best = Math.max(run.stats.best, run.combo);
        addXp(run, {strong:3, secret:8}[action] || 2, events);
        if (action !== 'secret') run.focus = Math.min(focusMax(), (run.focus || 0) + 1);
        if (['attack','guard'].includes(action)) run.ki = Math.min(kiMax(), run.ki + 1 + (action === 'guard' ? count(run, 'moon') : 0));
        if (conquered && has('suzu')) heal(run, Math.round(run.maxHp * .3), events);
        if (action === 'strong' && has('fude')) heal(run, Math.round(2 * soft(run)), events);
        if (has('haori') && travel(key)) { const value = Math.round(2 * soft(run)); run.shield += value; events.push({type:'shield', amount:value}); }
        if (action === 'guard') {
          const value = guardAmount(run);
          run.shield += value;
          events.push({type:'shield', amount:value});
          if (count(run, 'mirror')) hurt(run, index, (count(run, 'mirror') * 6 + run.floor / 2) * (1 + gear().damage / 100), events);
        } else {
          let amount = strength;
          const crit = count(run, 'katana') && run.combo % 4 === 0;
          if (crit) amount *= 2;
          if (fight.last >= 0 && fight.last !== index) events.push({type:'switch'});
          if (crit) events.push({type:'crit'});
          hurt(run, index, amount, events, {strong:1, secret:3}[action] || 0, crit);
          if (action === 'secret') fight.enemies.forEach((_, i) => { if (i !== index) hurt(run, i, strength * .5, events, 1); });
          if (missed && has('kusanagi')) fight.enemies.forEach((_, i) => { if (i !== index) hurt(run, i, strength * .5, events); });
          fight.last = index;
          fight.hits++;
        }
        fight.recent = [...(fight.recent || []), key].slice(-3);
        if (has('raikiri') && new Set(fight.recent).size === 3) { fight.recent = []; events.push({type:'thunder'}); fight.enemies.forEach((_, i) => hurt(run, i, 9 * (1 + gear().damage / 100) + run.floor, events)); }
        if (count(run, 'water') && run.combo % 3 === 0) heal(run, Math.round(count(run, 'water') * 4 * soft(run)), events);
        if (count(run, 'thunder') && run.combo % 5 === 0) { events.push({type:'thunder'}); fight.enemies.forEach((_, i) => hurt(run, i, (count(run, 'thunder') * 8 + run.floor) * (1 + gear().damage / 100), events)); }
      } else {
        run.combo = 0;
        fight.slips = (fight.slips || 0) + 1;
        if (action === 'secret') events.push({type:'fizzle'});
        else if (fight.saves > 0) { fight.saves--; events.push({type:'saved'}); }
        else {
          struck = action === 'guard' ? fight.enemies.reduce((best, entry, i) => entry.hp > 0 && (best < 0 || entry.wait < fight.enemies[best].wait) ? i : best, -1) : index;
          strike(run, struck, events);
        }
        if (!fight.shelled && has('kikko')) { fight.shelled = true; const value = Math.round(12 * soft(run)); run.shield += value; events.push({type:'shield', amount:value}); }
        fight.recent = [];
      }
      const boss = fight.enemies.findIndex(entry => entry.power === 'wisdom' && entry.hp > 0);
      if (!correct && boss >= 0) { const wise = fight.enemies[boss], value = Math.min(wise.max - wise.hp, Math.round(wise.max * .06)); if (value) { wise.hp += value; events.push({type:'mend', index:boss, amount:value}); } }
      phase(run, events);
      if (alive(run).length && run.hp > 0) fight.enemies.forEach((entry, i) => {
        if (entry.hp <= 0 || i === struck || run.hp <= 0) return;
        entry.wait--;
        if (entry.wait <= 0) strike(run, i, events);
      });
      if (run.hp) phase(run, events);
      if (!run.hp) { lose(run, events); return events; }
      if (!alive(run).length) { win(run, events); return events; }
      if (foe.faces.length > 1 && foe.hp > 0) foe.face = (foe.face + 1) % foe.faces.length;
      if (correct && action !== 'guard' || fight.enemies[fight.target].hp <= 0) {
        const total = fight.enemies.length;
        for (let step = 1; step <= total; step++) { const next = (index + step) % total; if (fight.enemies[next].hp > 0) { fight.target = next; break; } }
      }
      return events;
    }
    function phase(run, events) {
      const index = run.fight.enemies.findIndex(foe => foe.boss), foe = run.fight.enemies[index];
      if (!foe?.power || foe.turned || foe.hp > foe.max / 2) return;
      if (!foe.hp) {
        if (foe.power !== 'rebirth') return;
        foe.turned = true;
        foe.hp = Math.round(foe.max * .25);
        run.stats.kills--;
        events.push({type:'rebirth', index, amount:foe.hp});
        return;
      }
      if (foe.power === 'tentacles') { foe.turned = true; run.fight.enemies.push(...minions(run, foe.faces)); events.push({type:'summon'}); }
      else if (foe.power === 'armor') { foe.turned = true; foe.trait = 'quick'; foe.every = 1; foe.atk = Math.round(foe.atk * .55); events.push({type:'change', index}); }
      else if (foe.power === 'awaken') { foe.turned = true; foe.awake = true; foe.trait = 'furious'; events.push({type:'change', index}); }
    }
    function win(run, events) {
      const kind = run.fight.kind;
      schedule(run);
      addXp(run, ({fight:4, elite:12, rival:14, boss:30})[kind] + run.floor, events);
      heal(run, Math.round((count(run, 'tea') * 5 + gear().heal) * soft(run)) + (kind === 'boss' ? Math.round(run.maxHp * .35) : 0) + (kind === 'rival' ? Math.round(8 * soft(run)) : 0) + (run.rule === 'tide' ? Math.round(run.maxHp * .08) : 0), events);
      if (kind === 'boss') run.stats.bosses++;
      events.push({type:'win', kind});
      run.cleared = kind;
      run.flawless = !run.fight.slips;
      run.practised = {...run.fight.touched};
      if (run.floors && run.floor >= run.floors) { run.screen = 'clear'; events.push({type:'clear'}); return; }
      makeOffer(run, kind === 'boss' ? 2 : kind === 'fight' ? 0 : 1);
    }
    function lose(run, events) {
      schedule(run);
      run.combo = 0;
      if (!run.endless) { run.screen = 'over'; events.push({type:'over'}); return; }
      run.stats.falls++;
      run.floor = Math.max(1, run.floor - 2);
      run.hp = run.maxHp;
      run.shield = 0;
      run.fight = null;
      run.lastDoor = 'rest';
      makeDoors(run);
      events.push({type:'fall', floor:run.floor});
    }
    function answerChest(run, correct) {
      const events = [];
      const chest = run.chest;
      if (run.screen !== 'chest') return events;
      touch(run, chest.keys[chest.step], correct);
      if (correct) { chest.right++; run.combo++; run.stats.best = Math.max(run.stats.best, run.combo); addXp(run, 3, events); } else run.combo = 0;
      chest.step++;
      if (chest.step < chest.keys.length) return events;
      schedule(run);
      const opened = chest.right >= Math.ceil(chest.keys.length * .6);
      events.push({type:opened ? 'open' : 'stuck'});
      run.cleared = opened ? 'chest' : 'stuck';
      run.practised = {...chest.touched};
      if (opened) makeOffer(run, 1);
      else { run.floor++; makeDoors(run); }
      return events;
    }
    function levelUp(run, level) {
      const gained = level - run.level;
      if (gained <= 0) return;
      run.level = level;
      run.maxHp += gained * 2;
      run.hp = Math.min(run.maxHp, run.hp + gained * 2);
    }
    const needsIntro = run => run.screen === 'fight' ? [...new Set(run.fight.enemies.flatMap(foe => foe.faces))].filter(key => !seen(key)) : [];
    const luck = run => gear().luck + count(run, 'dog') * 20;
    return {soft, depth, kiMax, focusMax, leave, buy, pray, offering, reroll, rerollCost, strongCost, guardAmount, syncGear, luck, newRun, repair, openDoor, takeRelic, act, answerChest, levelUp, guardKey, needsIntro, damageOf, strikeAmount, isCharged, healsNext};
  }
  root.KTFTowerEngine = {create, relics, levelInfo, unlocked, zoneOf, isBoss, faceOf, baseHp, BATCH, BOSS_EVERY, KI_MAX, STRONG_COST, MASTERED, FOCUS_MAX};
})(typeof window === 'undefined' ? globalThis : window);
