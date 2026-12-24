"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const kit = window.KTFFeed.kit;
  const Engine = window.KTFTowerEngine;
  const World = window.KTFTowerWorld;
  const Kana = window.KTFTowerKana;
  const bridge = window.KTFBridge;
  const {tr, escapeHtml} = kit;
  const stage = $('towerPlay');
  const dialog = $('feedDialog');
  const travelSet = new Set([...bridge.travelKanji(), ...bridge.travelWords().map(word => word.kana)]);
  const lookalikes = ['人入八大天犬太','木本休体林森','日目白百自','土士王玉主','水氷永小','力刀九','右石左','千干午牛半','見貝買','門問間聞開閉','持待時','話語読言','住注主往','料科','地池他','食飲飯館','田町男','上止下','金銀鉄','薬楽','東車乗','雨雪電','名各','北比','口国回四','手毛','先生','午牛年','出山','名多夕','駅駐',
    'シツソンノ','クタケワウフ','コユヨロ','アマム','チテ','スヌ','ナメ','ぬめあお','はほま','れわね','るろ','さきち','いりこ','くへし','うつら','たなに'];
  const zones = [
    {glyph:'灯', en:'Lantern Alley', es:'Callejón de los faroles', boss:['鬼','Oni'], beast:'station'},
    {glyph:'竹', en:'Bamboo Forest', es:'Bosque de bambú', boss:['狐','Kitsune'], beast:'market'},
    {glyph:'駅', en:'Ghost Station', es:'Estación fantasma', boss:['虎','Tora'], beast:'ice'},
    {glyph:'雲', en:'Cloud Temple', es:'Templo de las nubes', boss:['龍','Ryū'], beast:'dragon'},
    {glyph:'雪', en:'Frozen Peak', es:'Cima helada', boss:['鯨','Kujira'], beast:'sea'}
  ];
  const places = {
    bamboo:{glyph:'竹', jp:'竹林', read:'chikurin', en:'Bamboo Forest', es:'Bosque de bambú', boss:['狸','Tanuki'], rule:['A calm place to begin. Enemies hit softer.','Un lugar tranquilo para empezar. Los enemigos pegan más suave.']},
    echo:{glyph:'響', jp:'洞窟', read:'dōkutsu', en:'Echo Cave', es:'Cueva de los ecos', boss:['蛙','Kaeru'], rule:['Readings echo: the strong hit costs only 1 ki.','Las lecturas resuenan: el golpe fuerte cuesta solo 1 de ki.']},
    station:{glyph:'駅', jp:'幽霊駅', read:'yūrei-eki', en:'Ghost Station', es:'Estación fantasma', boss:['鬼','Oni'], rule:['A good eye protects you: defending gives 50% more shield.','El buen ojo protege: defender da 50% más de escudo.']},
    market:{glyph:'市', jp:'夜市', read:'yoichi', en:'Night Market', es:'Mercado nocturno', boss:['狐','Kitsune'], rule:['Crowded: always 3 enemies, but more chests.','Está lleno: siempre hay 3 enemigos, pero más cofres.']},
    springs:{glyph:'湯', jp:'温泉', read:'onsen', en:'Boiling Springs', es:'Termas hirvientes', boss:['猿','Saru'], rule:['Many furious enemies, but resting heals 60%.','Muchos enemigos furiosos, pero descansar cura 60%.']},
    library:{glyph:'書', jp:'図書館', read:'toshokan', en:'Forbidden Library', es:'Biblioteca prohibida', boss:['梟','Fukurō'], rule:['Your mistakes return at once as rivals, and you hit them 50% harder.','Tus errores vuelven enseguida como rivales, y les pegás 50% más fuerte.']},
    sea:{glyph:'海', jp:'海底神殿', read:'kaitei shinden', en:'Sunken Temple', es:'Templo sumergido', boss:['蛸','Tako'], rule:['Many healers among them, but the tide heals you 8% after each win.','Hay muchos curanderos, pero la marea te cura 8% después de cada victoria.']},
    ice:{glyph:'氷', jp:'氷の城', read:'kōri no shiro', en:'Ice Castle', es:'Castillo de hielo', boss:['狼','Ōkami'], rule:['Many armored enemies. Switching target hits much harder.','Muchos enemigos blindados. Cambiar de enemigo pega mucho más.']},
    volcano:{glyph:'火', jp:'火山', read:'kazan', en:'Burning Volcano', es:'Volcán ardiente', boss:['鳳','Hōō'], rule:['The heat strengthens everyone: you hit 25% harder, and they hit 12% harder.','El calor potencia a todos: pegás 25% más fuerte, y ellos 12% más.']},
    dragon:{glyph:'龍', jp:'龍の門', read:'ryū no mon', en:"Dragon's Gate", es:'Puerta del dragón', boss:['龍','Ryū'], rule:['A boss every 3 floors.','Un jefe cada 3 pisos.']}
  };
  const powers = {
    disguise:['Changes face every turn, and again when it hits you.','Cambia de cara en cada turno, y otra vez cuando te pega.'], drain:['Each hit steals 1 ki.','Cada golpe te roba 1 de ki.'],
    heavy:['Half of its attacks are charged and hit double.','La mitad de sus ataques son cargados y pegan doble.'], clones:['Fights beside two illusions.','Pelea junto a dos ilusiones.'],
    fury:['Hits harder every time.','Pega más fuerte cada vez.'], wisdom:['Heals every time you make a mistake.','Se cura cada vez que te equivocás.'],
    tentacles:['At half health it calls two tentacles.','A la mitad de la vida llama a dos tentáculos.'], armor:['Armored until half health, then it attacks every turn.','Está blindado hasta la mitad de la vida; después ataca en todos los turnos.'],
    rebirth:['Rises from its ashes once.','Renace una vez de sus cenizas.'], awaken:['At half health it awakens: more fury and more charged attacks.','A la mitad de la vida despierta: más furia y más ataques cargados.']
  };
  const moods = [['day','día'],['sunset','atardecer'],['night','noche'],['eclipse','eclipse']];
  const gearInfo = {
    bokuto:['木刀','bokutō',['wooden sword','espada de madera']], yari:['槍','yari',['spear','lanza']], yumi:['弓','yumi',['bow','arco']], ogi:['扇','ōgi',['fan','abanico']],
    kimono:['着物','kimono',['kimono','kimono']], yoroi:['鎧','yoroi',['armor','armadura']], kasa:['笠','kasa',['straw hat','sombrero de paja']], obi:['帯','obi',['sash','faja']],
    kagi:['鍵','kagi',['key','llave']], juzu:['数珠','juzu',['prayer beads','cuentas de oración']], fukuro:['袋','fukuro',['pouch','bolsita']], hane:['羽','hane',['feather','pluma']],
    kusanagi:['草薙','Kusanagi',['grass-cutting sword','espada que corta la hierba'],['Getting right a character you missed in this run also hits every other enemy.','Acertar un carácter que fallaste en esta partida golpea también a los demás enemigos.']],
    fude:['筆','Fude',["master's brush",'pincel del maestro'],['Every correct reading heals you a little.','Cada lectura acertada te cura un poco.']],
    raikiri:['雷切','Raikiri',['lightning cutter','la que corta el rayo'],['Getting 3 different characters right in a row calls lightning.','Acertar 3 caracteres distintos seguidos llama un rayo.']],
    murasame:['村雨','Murasame',['village rain','lluvia de la aldea'],['Correcting a character in the same fight where you missed it deals double damage.','Corregir un carácter en la misma pelea en que lo fallaste hace el doble de daño.']],
    uroko:['鱗','Uroko',['dragon scale','escama de dragón'],['Part of your leftover shield carries over to the next fight.','Parte del escudo que te sobra pasa a la pelea siguiente.']],
    kikko:['亀甲','Kikkō',['turtle shell','caparazón de tortuga'],['The first mistake of each fight gives you shield.','El primer error de cada pelea te da escudo.']],
    haori:['羽織','Haori',["traveller's coat",'abrigo del viajero'],['Every travel character you get right gives shield.','Cada carácter de viaje que acertás te da escudo.']],
    yata:['八咫鏡','Yata no Kagami',['eight-span mirror','espejo de ocho palmos'],['Blocking a whole attack sends half of it back.','Bloquear un ataque entero devuelve la mitad.']],
    daruma:['達磨','Daruma',['fall seven, rise eight','siete caídas, ocho levantadas'],['Once per run, you get back up with half your health.','Una vez por partida, te levantás con la mitad de la vida.']],
    neko:['招き猫','Maneki-neko',['beckoning cat','gato de la suerte'],['+30% item luck and 4 upgrades to choose from.','+30% de suerte y 4 mejoras para elegir.']],
    magatama:['勾玉','Magatama',['curved jewel','joya curva'],['You can hold 2 more ki.','Podés juntar 2 de ki más.']],
    suzu:['鈴','Suzu',['shrine bell','cascabel del santuario'],['Mastering a character heals 30% of your health.','Dominar un carácter te cura 30% de la vida.']]
  };
  const gearRarity = [['Common','Común'],['Rare','Raro'],['Epic','Épico'],['Legendary','Legendario']];
  const slotNames = {weapon:['Weapon','Arma'], armor:['Armor','Armadura'], charm:['Charm','Amuleto']};
  const statText = {
    damage:['+{n}% damage','+{n}% de daño'], hp:['+{n} max health','+{n} de vida máxima'], guard:['+{n}% shield','+{n}% de escudo'], strong:['+{n}% strong hit','+{n}% al golpe fuerte'], attack:['+{n}% normal attack','+{n}% al ataque normal'],
    fresh:['+{n}% to characters you have not mastered','+{n}% a los que todavía no dominás'], revenge:['+{n}% to characters you missed','+{n}% a los que fallaste'], heal:['Heals {n} after each fight','Cura {n} después de cada pelea'],
    luck:['+{n}% item luck','+{n}% de suerte con los objetos'], xp:['+{n}% experience','+{n}% de experiencia'], ki:['+{n} ki at the start','+{n} de ki al empezar'], combo:['+{n}% streak bonus','+{n}% al bono de racha']
  };
  const goalText = {
    mastered:['Master {n} characters','Dominá {n} caracteres'], right:['Get {n} answers right','Acertá {n} respuestas'], bosses:['Bosses defeated: {n}','Jefes vencidos: {n}'],
    combo:['Reach a streak of {n}','Llegá a una racha de {n}'], clears:['Dungeon stars: {n}','Estrellas de calabozo: {n}'], best:['Reach floor {n} of the tower','Llegá al piso {n} de la torre']
  };
  const relicInfo = {
    power:['力','chikara',['strength','fuerza'],['Attacks deal +2 damage.','Tus ataques hacen +2 de daño.']],
    fire:['火','hi',['fire','fuego'],['Strong hits deal +5 damage.','El golpe fuerte hace +5 de daño.']],
    stone:['石','ishi',['stone','piedra'],['Defending gives +{5} shield.','Defender da +{5} de escudo.']],
    rice:['米','kome',['rice','arroz'],['+{10} max health and heals {15}.','+{10} de vida máxima y cura {15}.']],
    tea:['茶','cha',['tea','té'],['Heals {5} after each fight.','Cura {5} después de cada pelea.']],
    water:['水','mizu',['water','agua'],['Heals {4} every 3 correct in a row.','Cura {4} cada 3 aciertos seguidos.']],
    mountain:['山','yama',['mountain','montaña'],['Start each fight with {6} shield.','Empezás cada pelea con {6} de escudo.']],
    book:['本','hon',['book','libro'],['The first mistake of each fight does not hurt.','El primer error de cada pelea no duele.']],
    katana:['刀','katana',['sword','espada'],['Every 4th correct in a row deals double damage.','Cada 4 aciertos seguidos, daño doble.']],
    spirit:['気','ki',['energy','energía'],['Start each fight with +2 ki.','Empezás cada pelea con +2 de ki.']],
    wind:['風','kaze',['wind','viento'],['Enemies wait 1 more turn before their first attack.','Los enemigos tardan 1 turno más en su primer ataque.']],
    mirror:['鏡','kagami',['mirror','espejo'],['Defending also hurts your target.','Defender también lastima al enemigo elegido.']],
    thunder:['雷','kaminari',['thunder','trueno'],['Every 5 correct in a row, lightning hits everyone.','Cada 5 aciertos seguidos, un rayo golpea a todos.']],
    night:['夜','yoru',['night','noche'],['Charged attacks no longer hit double.','Los ataques cargados ya no pegan doble.']],
    friend:['友','tomo',['friend','amigo'],['+1 damage, plus 1 for every 5 mastered characters.','+1 de daño, y 1 más cada 5 caracteres dominados.']],
    gold:['金','kin',['gold','oro'],['+25% experience.','+25% de experiencia.']],
    heart:['心','kokoro',['heart','corazón'],['Saves you once when your health runs out.','Te salva una vez cuando te quedás sin vida.']],
    journey:['旅','tabi',['journey','viaje'],['+50% damage to travel characters.','+50% de daño a los caracteres de viaje.']],
    flower:['花','hana',['flower','flor'],['Each defeated enemy heals {2}.','Cada enemigo vencido cura {2}.']],
    sprout:['芽','me',['sprout','brote'],['+20% damage to characters you have not mastered.','+20% de daño a los que todavía no dominás.']],
    moon:['月','tsuki',['moon','luna'],['Defending gives 1 more ki.','Defender da 1 de ki más.']],
    star:['星','hoshi',['star','estrella'],['Your streak bonus keeps growing up to 20.','Tu bono de racha sigue creciendo hasta 20.']],
    dog:['犬','inu',['dog','perro'],['+20% item luck: it digs up treasure.','+20% de suerte: desentierra tesoros.']],
    earth:['土','tsuchi',['earth','tierra'],['Attacks hurt you 8% less.','Los ataques te lastiman 8% menos.']],
    bridge:['橋','hashi',['bridge','puente'],['Switching target deals 20% more.','Cambiar de enemigo pega 20% más.']],
    deity:['神','kami',['god','dios'],['+25% damage to bosses.','+25% de daño a los jefes.']]
  };
  const allyText = {
    bamboo:['Changes your upgrade options for free, {reroll} time(s) per run.','Cambia gratis las opciones de mejora, {reroll} vez/veces por partida.'], echo:['+{ki} ki at the start of each fight and +{strong}% strong hit.','+{ki} de ki al empezar cada pelea y +{strong}% al golpe fuerte.'],
    station:['{damage}% more damage.','{damage}% más de daño.'], market:['+{luck}% item luck.','+{luck}% de suerte con los objetos.'], springs:['Heals {heal} after each fight.','Cura {heal} después de cada pelea.'],
    library:['+{revenge}% to characters you missed.','+{revenge}% a los caracteres que fallaste.'], sea:['The secret technique needs {focus} fewer correct answers.','La técnica secreta necesita {focus} acierto(s) menos.'], ice:['+{combo}% streak bonus.','+{combo}% al bono de racha.'],
    volcano:['Once per run, you rise again with {rise}% of your health.','Una vez por partida, renacés con {rise}% de la vida.'], dragon:['{damage}% more damage and {guard}% more shield.','{damage}% más de daño y {guard}% más de escudo.']
  };
  const errandText = {
    right:['Get {n} answers right','Acertá {n} respuestas'], strong:['Land {n} strong hits','Acertá {n} golpes fuertes'], guard:['Defend {n} times','Defendé {n} veces'], secret:['Use the secret technique {n} times','Lográ {n} técnicas secretas'], boss:['Defeat {n} bosses','Vencé a {n} jefes'],
    master:['Master {n} characters','Dominá {n} caracteres'], fights:['Win {n} fights','Ganá {n} peleas'], chest:['Open {n} chests','Abrí {n} cofres'], flawless:['Win {n} fights without mistakes','Ganá {n} peleas sin errores'], dojo:['Get {n} right in the dojo','Acertá {n} en el dojo']
  };
  const cheers = [[25,'神業！','kamiwaza',['divine!','¡obra de dioses!']],[20,'最高！','saikō',['the best!','¡lo máximo!']],[15,'さすが！','sasuga',['as expected of you!','¡digno de vos!']],[10,'すごい！','sugoi',['amazing!','¡increíble!']],[5,'いいね！','ii ne',['nice!','¡muy bien!']]];
  const rarities = [['Common','Común'],['Rare','Rara'],['Epic','Épica']];
  const say = pair => tr(pair[0], pair[1]);
  let items = new Map();
  let profile = null;
  let run = null;
  let view = null;
  let toastTimer = 0;
  let audio = null;
  let gear = null;
  let dojo = null;
  let filter = 'all';
  let shown = 60;
  let picked = null;
  let choosing = false;

  const memory = key => kit.memory()[key] || {};
  const streak = key => memory(key).streak || 0;
  const masteredTotal = () => Object.values(kit.memory()).filter(row => row.streak >= Engine.MASTERED).length;
  const engine = Engine.create({streak, wrong:key => memory(key).wrong || 0, seen:key => Boolean(memory(key).seen), travel:key => travelSet.has(key), mastered:masteredTotal, last:key => memory(key).at || 0, gear:() => gear});
  const pause = ms => new Promise(done => setTimeout(done, profile?.fast ? ms * .45 : ms));
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loadProfile = () => World.profileOf(kit.readStore('tower-profile', null));
  const tuneGear = () => { gear = World.gearOf(profile); if (run?.maxHp && !['over','clear'].includes(run.screen)) engine.syncGear(run); };
  const saveProfile = () => kit.writeStore('tower-profile', profile);
  const saveRun = () => kit.writeStore('tower', run);
  const storedRun = () => { const stored = kit.readStore('tower', null); return stored?.v === 2 && stored.screen !== 'over' ? stored : null; };
  const zone = (state = run) => state.dungeon ? places[state.dungeon] : zones[Engine.zoneOf(state.floor) % zones.length];
  const toneOf = state => state.dungeon ? World.dungeonIndex(state.dungeon) % 5 : Engine.zoneOf(state.floor) % zones.length;
  const floorName = floor => tr(`Floor ${floor}`, `Piso ${floor}`);
  const tierName = tier => tier < 3 ? say([['Normal','Normal'],['Hard','Difícil'],['Master','Maestro']][tier]) : `${tr('Master','Maestro')} +${tier - 2}`;
  const mood = tier => say(moods[Math.min(3, tier)]);
  const art = (id, tier = 0, inner = '', name = '') => `<span class="tower-art ${name}" data-place="${id}" data-tier="${Math.min(3, tier)}" style="--turn:${Math.max(0, tier - 3) * 40}deg"><span class="art-set" aria-hidden="true"><i class="art-back"></i><i class="art-front"></i></span><i class="art-bits" aria-hidden="true"></i><i class="art-light" aria-hidden="true"></i>${inner}</span>`;
  const banner = (id, tier, glyph) => art(id, tier, `<span class="tower-emblem" lang="ja">${glyph}</span>`, 'is-banner');
  const finalBoss = () => Boolean(run.floors && run.floor === run.floors);
  const placeName = state => state.dungeon ? `${say([places[state.dungeon].en, places[state.dungeon].es])} · ${tierName(state.tier || 0)}` : tr('Endless tower','Torre infinita');
  const level = () => Engine.levelInfo(profile.xp).level;
  const relicText = id => say(relicInfo[id][3]).replace(/\{(\d+)\}/g, (_, amount) => String(Math.round(Number(amount) * (run ? engine.soft(run) : 1))));

  function similar(item, other) {
    if (other.group !== item.group) return -1;
    if ([...item.surface].length > 1 || [...other.surface].length > 1) {
      const own = new Set(item.surface);
      return [...new Set(other.surface)].filter(character => own.has(character)).length * 2 - Math.abs([...item.surface].length - [...other.surface].length) * .5;
    }
    return lookalikes.some(group => group.includes(item.surface) && group.includes(other.surface)) ? 3 : 0;
  }
  const japaneseVoice = () => { try { const voices = speechSynthesis.getVoices().filter(voice => /^ja/i.test(voice.lang)); return voices.find(voice => voice.localService) || voices[0] || null; } catch (_) { return null; } };
  function kanaFor(item) {
    if (Kana.isKana(item.surface)) return item.surface;
    if (item.source?.kana) return item.source.kana;
    return item.readings.length ? Kana.kanaOf(item.surface, item.readings[0], !item.custom) || '' : '';
  }
  function speak(item) {
    const voice = item && japaneseVoice();
    if (!voice) return;
    try {
      const line = new SpeechSynthesisUtterance([...item.surface].length > 1 ? item.surface : kanaFor(item) || item.surface);
      line.lang = 'ja-JP';
      line.voice = voice;
      line.rate = .85;
      speechSynthesis.cancel();
      speechSynthesis.speak(line);
    } catch (_) {}
  }
  const voiceButton = item => japaneseVoice() ? `<button type="button" class="tower-voice" data-tower-say="${escapeHtml(item.key)}" aria-label="${tr('Listen','Escuchar')}">🔊</button>` : '';
  function beep(kind) {
    if (!profile?.sound) return;
    const notes = {hit:[440,660], strong:[330,660,880], guard:[520,390], wrong:[200,140], win:[523,659,784,1046], secret:[392,523,659,784,1046,1318], level:[659,784,988,1318], die:[300,600]}[kind];
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      audio.resume?.();
      notes.forEach((frequency, index) => {
        const oscillator = audio.createOscillator(), gain = audio.createGain();
        const at = audio.currentTime + index * .07;
        oscillator.type = kind === 'wrong' ? 'sawtooth' : 'square';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.05, at);
        gain.gain.exponentialRampToValueAtTime(.0001, at + .12);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(at);
        oscillator.stop(at + .13);
      });
    } catch (_) {}
  }
  function toast(text) {
    const node = $('towerToast');
    if (!node) return;
    node.textContent = text;
    node.hidden = false;
    node.classList.remove('is-in');
    void node.offsetWidth;
    node.classList.add('is-in');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { node.hidden = true; }, 2800);
  }
  const pips = key => { const value = Math.min(Engine.MASTERED, streak(key)); return `<span class="tower-pips" title="${escapeHtml(tr('Mastery','Dominio'))}">${value >= Engine.MASTERED ? '★' : '●'.repeat(value) + '○'.repeat(Engine.MASTERED - value)}</span>`; };
  const medalOf = key => { const row = memory(key); return (row.streak || 0) < Engine.MASTERED ? 0 : row.right >= 40 ? 3 : row.right >= 15 ? 2 : 1; };
  const relicTile = (id, extra = '') => `<span class="tower-relic rarity-${Engine.relics[id].rarity}" lang="ja" title="${escapeHtml(relicText(id))}">${relicInfo[id][0]}${extra}</span>`;
  const win = (name, body, note = '', kind = '') => `<section class="tower-win ${kind}"><header class="tower-title"><span aria-hidden="true">▣</span><b>${name}</b>${note ? `<span>${note}</span>` : ''}</header><div class="tower-inside">${body}</div></section>`;
  const cap = (glyph, kind = '') => `<span class="tower-cap ${kind} ${kit.glyphClass(glyph)}${glyph.length > 2 ? ' is-long' : ''}" lang="ja"><i>${glyph}</i></span>`;
  function hud() {
    const climbing = run && view?.screen !== 'camp', training = view?.screen === 'dojo';
    const title = climbing ? run.dungeon ? say([zone().en, zone().es]) : tr('Endless tower','Torre infinita') : training ? tr('Dojo: endless practice','Dojo: práctica sin fin') : tr('Kanji Tower','Torre de los kanjis');
    const detail = climbing ? `${floorName(run.floor)}${run.floors ? `/${run.floors}` : ''} · ${tr('Lv','Nv')} ${level()}${run.combo > 1 ? ` · ×${run.combo}` : ''}` : training ? `✓ ${dojo.right}${dojo.combo > 1 ? ` · ×${dojo.combo}` : ''}` : `${tr('Lv','Nv')} ${level()} · <span lang="ja">${World.rankOf(masteredTotal()).name}</span> · ${tr('power','poder')} ${World.powerOf(profile, level())}`;
    $('feedHud').innerHTML = `<strong>${escapeHtml(title)}</strong><small>${detail}</small>`;
  }
  const isDark = () => profile?.shade ? profile.shade === 'dark' : document.documentElement.dataset.theme === 'night';
  function paintShade() {
    const button = $('towerShade'), dark = isDark();
    dialog.dataset.shade = dark ? 'dark' : 'light';
    button.hidden = false;
    button.textContent = dark ? '☀\uFE0E' : '☾';
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? tr('Use the light look','Usar el modo claro') : tr('Use the dark look','Usar el modo oscuro'));
  }
  function toggleShade() {
    profile.shade = isDark() ? 'light' : 'dark';
    saveProfile();
    paintShade();
  }
  const screenNames = {intro:['ENEMY.EXE','ENEMIGO.EXE'], reward:['VICTORY.EXE','VICTORIA.EXE'], doors:['PATH.EXE','CAMINO.EXE'], shop:['SHOP.EXE','TIENDA.EXE'], shrine:['SHRINE.EXE','SANTUARIO.EXE'], over:['RESULT.TXT','RESULTADO.TXT'], clear:['CLEARED.EXE','COMPLETADO.EXE']};
  const tabNames = () => [['explore','地',tr('Map','Mapa'),0],['gear','刀',tr('Gear','Equipo'),betterItems()],['album','字',tr('Album','Álbum'),0],['goals','賞',tr('Rewards','Premios'),readyGoals()],['guide','本',tr('Guide','Guía'),0]];
  const dock = () => `<nav class="tower-tabs" role="tablist">${tabNames().map(([id, glyph, label, badge]) => `<button type="button" role="tab" data-tower-tab="${id}" aria-selected="${tab === id}"><span lang="ja" aria-hidden="true">${glyph}</span><b>${label}</b>${badge ? `<sup>${badge}</sup>` : ''}</button>`).join('')}</nav>`;
  function show(screen, html, scroll = true, title = screenNames[screen] && say(screenNames[screen])) {
    view = {screen, sub:null, busy:false, ready:performance.now() + 260};
    stage.dataset.zone = run ? toneOf(run) : 0;
    stage.dataset.place = run?.dungeon || 'tower';
    stage.dataset.tier = run?.dungeon ? Math.min(3, run.tier) : 0;
    stage.innerHTML = `<div class="tower-screen tower-${screen}${screen === 'dojo' ? ' tower-fight' : ''}${scroll ? ' is-scroll' : ''}" tabindex="-1">${title && scroll ? `<div class="tower-page">${win(escapeHtml(title), html)}</div>` : html}</div>${screen === 'camp' ? dock() : ''}<p id="towerToast" class="tower-toast" role="status" hidden></p>`;
    stage.firstElementChild.focus({preventScroll:true});
    hud();
  }
  const battle = (name, note, scene, rest = '') => `<section class="tower-win tower-arena"><header class="tower-title"><span aria-hidden="true">▣</span><b>${name}</b>${note ? `<span>${note}</span>` : ''}</header>${scene}${rest}</section><section class="tower-win tower-turn"><header class="tower-title"><span aria-hidden="true">▣</span><b>${tr('YOUR TURN.EXE','TU TURNO.EXE')}</b></header><div id="towerPanel" class="tower-panel"></div></section>`;
  const levelBar = info => `<div class="tower-level"><span class="tower-badge">${tr('Lv','Nv')} ${info.level}</span><span class="tower-rank" lang="ja" title="${tr('Rank by mastered characters','Rango por caracteres dominados')}">${World.rankOf(masteredTotal()).name}</span><span class="tower-xp"><i style="width:${Math.round(info.xp / info.need * 100)}%"></i><b>${info.xp}/${info.need} XP</b></span></div>`;

  const itemName = item => `${gearInfo[item.base][1]}${item.plus ? ` +${item.plus}` : ''}`;
  const itemTile = item => cap(gearInfo[item.base][0], `gear-${item.rarity}`);
  const itemStats = item => Object.entries(World.statsOf(item, profile)).map(([name, value]) => say(statText[name]).replace('{n}', value));
  const isWorn = item => profile.worn[item.slot] === item.id;
  function itemDelta(item) {
    if (isWorn(item)) return `<b class="tower-tag">${tr('Equipped','Puesto')}</b>`;
    const worn = profile.bag.find(entry => entry.id === profile.worn[item.slot]);
    const change = World.scoreOf(item, profile) - (worn ? World.scoreOf(worn, profile) : 0);
    return `<b class="tower-tag ${change > 0 ? 'is-better' : ''}">${change > 0 ? '▲' : change < 0 ? '▼' : '='} ${Math.abs(change)}</b>`;
  }
  const itemText = item => `<small>${say(gearRarity[item.rarity])} · ${say(slotNames[item.slot])} · ${tr('Lv','Nv')} ${World.levelOf(item, profile)}</small><strong>${escapeHtml(itemName(item))} · ${escapeHtml(say(gearInfo[item.base][2]))}</strong><span>${escapeHtml(itemStats(item).join(' · '))}</span>${item.unique ? `<span class="tower-legend">✦ ${escapeHtml(say(gearInfo[item.base][3]))}</span>` : ''}`;
  const itemRow = item => `<button type="button" class="tower-row tower-item gear-${item.rarity}" data-tower-item="${item.id}" aria-pressed="${picked === item.id}">${itemTile(item)}<span><strong>${escapeHtml(itemName(item))}</strong><small>${escapeHtml(say(gearInfo[item.base][2]))}</small></span><span class="tower-row-end"><small>${say(gearRarity[item.rarity])}</small>${isWorn(item) ? '' : itemDelta(item)}</span></button>`;
  const opened = new Set();
  const unopened = item => { const fresh = !opened.has(item.id) && !profile.fast; opened.add(item.id); return fresh ? ' is-new' : ''; };
  const dropCard = item => `<div class="tower-drop gear-${item.rarity}${unopened(item)}"><div class="tower-card tower-item gear-${item.rarity}">${itemTile(item)}<span>${itemText(item)}</span></div><button type="button" class="button-secondary" data-tower-wear="${item.id}"${isWorn(item) ? ' disabled' : ''}>${isWorn(item) ? tr('Equipped','Puesto') : `${tr('Equip','Equipar')} ${itemDelta(item)}`}</button></div>`;
  const drops = ids => (ids || []).map(id => profile.bag.find(item => item.id === id)).filter(Boolean);
  const readyErrands = () => World.quests(profile).filter(quest => quest.ready).length;
  const readyGoals = () => World.goals(profile, masteredTotal()).reduce((sum, goal) => sum + goal.due, 0) + readyErrands();
  const betterItems = () => World.slots.filter(slot => { const worn = profile.bag.find(entry => entry.id === profile.worn[slot]); return profile.bag.some(item => item.slot === slot && !isWorn(item) && World.scoreOf(item, profile) > (worn ? World.scoreOf(worn, profile) : 0)); }).length;
  function exploreTab(fresh, stored) {
    const info = Engine.levelInfo(profile.xp);
    const next = Object.keys(relicInfo).filter(id => Engine.relics[id].level > info.level).sort((a, b) => Engine.relics[a].level - Engine.relics[b].level)[0];
    const names = kit.chosenNames();
    const unseen = kit.deckFrom(kit.chosen()).filter(item => !memory(item.key).seen).length;
    const place = (attributes, picture, small, name, text, end = '', kind = '') => `<button type="button" class="tower-row tower-place ${kind}" ${attributes}>${picture}<span><small lang="ja">${small}</small><strong>${name}</strong><span>${text}</span></span>${end}</button>`;
    const practice = `<div class="tower-deck"><span><strong>${fresh} ${tr('characters','caracteres')}</strong><small>${names.length ? escapeHtml(names.join(' + ')) : tr('Choose at least one source.','Elegí al menos un origen.')}</small></span><button type="button" class="button-secondary" data-tower="deck">${tr('Change','Cambiar')}</button></div>${place(`data-tower="dojo"${fresh ? '' : ' disabled'}`, cap('道','is-green'), '道場 · dōjō', tr('Dojo: endless practice','Dojo: práctica sin fin'), tr('No enemies and no health. Your hardest characters, over and over.','Sin enemigos ni vida. Los que más te cuestan, una y otra vez.'))}${unseen ? place('data-tower="learn"', cap('学','is-accent'), '学ぶ · manabu', tr('Learn something new','Aprender cosas nuevas'), tr(`${unseen} you have not seen yet. A few at a time: first the card, then practice.`,`${unseen} que todavía no viste. De a pocos: primero la ficha y después la práctica.`)) : ''}`;
    const dungeons = World.dungeons.map((dungeon, index) => {
      const spot = places[dungeon.id], tier = World.cleared(profile, dungeon.id), open = World.isOpen(profile, index);
      return place(`data-tower-dungeon="${dungeon.id}"${open && fresh ? '' : ' disabled'}`, art(dungeon.id, tier, `<b lang="ja">${open ? spot.glyph : '🔒'}</b>`, 'is-thumb'), `${spot.jp} · ${spot.read}`, escapeHtml(say([spot.en, spot.es])), open ? `${dungeon.floors} ${tr('floors','pisos')} · ${tierName(tier)} · ${tr('power','poder')} ${World.advised(World.challenge(index, tier))}` : tr('Clear the one before to open it.','Completá el anterior para abrirlo.'), `<b class="tower-stars" aria-label="${tier}">${'★'.repeat(Math.min(3, tier))}${'☆'.repeat(3 - Math.min(3, tier))}${tier > 3 ? `<i>+${tier - 3}</i>` : ''}</b>`, tier ? 'is-cleared' : '');
    }).join('');
    return `${win(tr('TRAVELLER.EXE','VIAJERO.EXE'), `<span class="tower-xp"><i style="width:${Math.round(info.xp / info.need * 100)}%"></i><b>${info.xp}/${info.need} XP</b></span><div class="tower-stats"><div><b>${World.powerOf(profile, info.level)}</b><span>${tr('Power','Poder')}</span></div><div><b>${masteredTotal()}</b><span>★ ${tr('Mastered','Dominados')}</span></div><div><b>${profile.dust}</b><span>◈ ${tr('Fragments','Fragmentos')}</span></div></div><p class="tower-note">${next ? tr(`Level ${Engine.relics[next].level} unlocks ${relicInfo[next][0]} (${relicInfo[next][2][0]}).`,`En el nivel ${Engine.relics[next].level} desbloqueás ${relicInfo[next][0]} (${relicInfo[next][2][1]}).`) : tr('You unlocked every upgrade.','Desbloqueaste todas las mejoras.')} ${tr('Every level: +2 health.','Cada nivel: +2 de vida.')}</p>${stored ? `<button type="button" class="button-primary" data-tower="continue">${tr('Continue','Continuar')} · ${escapeHtml(placeName(stored))} · ${floorName(stored.floor)} →</button>` : ''}`, `${tr('Lv','Nv')} ${info.level}`)}${win(tr('PRACTICE.EXE','PRÁCTICA.EXE'), practice)}${win(tr('DUNGEONS.EXE','CALABOZOS.EXE'), `${dungeons}${place(`data-tower-dungeon="tower"${fresh ? '' : ' disabled'}`, art('tower', 0, '<b lang="ja">塔</b>', 'is-thumb'), '塔 · tō', tr('Endless tower','Torre infinita'), `${tr('No last floor. Best','Sin último piso. Récord')}: ${Math.max(profile.best, profile.bestEndless)}`)}`, `★ ${World.dungeons.reduce((sum, dungeon) => sum + Math.min(3, World.cleared(profile, dungeon.id)), 0)}/${World.dungeons.length * 3}`, 'is-wide')}`;
  }
  const beastMark = (id, name = '') => `<span class="tower-ally ${name}" data-beast="${id}" aria-hidden="true"><span class="tower-ears"><i></i><i></i></span><span class="tower-eyes"><i></i><i></i></span><b lang="ja">${places[id].boss[0]}</b></span>`;
  const allyLine = (id, rank) => Object.entries(World.allyStats(id, rank)).reduce((text, [name, value]) => text.replace(`{${name}}`, value), say(allyText[id]));
  function alliesHtml() {
    const have = World.dungeons.filter(dungeon => World.cleared(profile, dungeon.id)).length, id = profile.ally, open = choosing || !id;
    const partner = id ? `<div class="tower-partner">${beastMark(id, 'is-big')}<span><strong>${places[id].boss[1]} <i>${'★'.repeat(World.allyRank(profile, id))}</i></strong><small>${escapeHtml(allyLine(id, World.allyRank(profile, id)))}</small></span><button type="button" class="button-secondary" data-tower="allies" aria-expanded="${open}">${open ? tr('Done','Listo') : tr('Change','Cambiar')}</button></div>` : '';
    const grid = open ? `<div class="tower-allies" role="group">${World.dungeons.map(dungeon => { const known = World.cleared(profile, dungeon.id) > 0; return `<button type="button" data-tower-ally="${dungeon.id}" aria-pressed="${id === dungeon.id}"${known ? '' : ' disabled'} aria-label="${known ? places[dungeon.id].boss[1] : tr('Locked','Bloqueado')}">${known ? beastMark(dungeon.id) : '<span class="tower-ally is-locked" aria-hidden="true"><b>？</b></span>'}<small>${known ? places[dungeon.id].boss[1] : '—'}</small></button>`; }).join('')}</div><p class="tower-note">${id ? '' : have ? tr('Tap one to take it with you.','Tocá uno para llevarlo con vos.') : tr('Defeat a final boss and it will join you.','Vencé a un jefe final y se suma como compañero.')} ${tr('They grow when you clear their dungeon on harder modes.','Mejoran al completar su calabozo en dificultades más altas.')}</p>` : '';
    return win(tr('COMPANION.EXE','COMPAÑERO.EXE'), partner + grid, `${have}/${World.dungeons.length}`);
  }
  function itemWindow() {
    const item = profile.bag.find(entry => entry.id === picked);
    if (!item) return '';
    const worn = profile.bag.find(entry => entry.id === profile.worn[item.slot]);
    const full = item.plus >= World.PLUS_MAX, cost = World.forgeCost(item);
    return win(`${escapeHtml(gearInfo[item.base][1].toUpperCase())}.TXT`, `<div class="tower-sheet gear-${item.rarity}">${itemText(item)}</div>${worn && worn.id !== item.id ? `<p class="tower-versus">${tr('Now wearing','Tenés puesto')}: <b>${escapeHtml(itemName(worn))}</b> · ${escapeHtml(itemStats(worn).join(' · '))} ${itemDelta(item)}</p>` : ''}
      ${isWorn(item) ? '' : `<button type="button" class="button-primary" data-tower-wear="${item.id}">${tr('Equip','Equipar')}</button>`}<div class="tower-pair"><button type="button" class="button-secondary" data-tower-forge="${item.id}"${full || profile.dust < cost ? ' disabled' : ''}>${full ? tr('Fully improved','Mejorado al máximo') : `${tr('Improve to','Mejorar a')} +${item.plus + 1} · ◈ ${cost}`}</button>${isWorn(item) ? `<button type="button" class="button-secondary" data-tower-wear="${item.id}">${tr('Take off','Quitar')}</button>` : `<button type="button" class="button-secondary" data-tower-melt="${item.id}">${tr('Melt','Fundir')} · +${World.dustOf(item)} ◈</button>`}</div>`, `<span lang="ja">${gearInfo[item.base][0]}</span>`, 'tower-detail');
  }
  function gearTab() {
    const bag = [...profile.bag].filter(item => !isWorn(item)).sort((a, b) => b.rarity - a.rarity || World.scoreOf(b, profile) - World.scoreOf(a, profile));
    if (!profile.bag.some(item => item.id === picked)) picked = World.slots.map(slot => profile.worn[slot]).find(Boolean) || bag[0]?.id || null;
    return `${alliesHtml()}${win(tr('GEAR.EXE','EQUIPO.EXE'), `${World.slots.map(slot => { const item = profile.bag.find(entry => entry.id === profile.worn[slot]); return item ? itemRow(item) : `<div class="tower-row is-empty">${cap('＋','is-empty')}<span><strong>${say(slotNames[slot])}</strong><small>${tr('Empty','Vacío')}</small></span></div>`; }).join('')}${betterItems() ? `<button type="button" class="button-primary" data-tower="best">▲ ${tr('Equip the best','Equipar lo mejor')}</button>` : ''}`, `◈ ${profile.dust}`)}${itemWindow()}
      ${win(tr('BAG.EXE','BOLSO.EXE'), bag.length ? `${bag.map(itemRow).join('')}${bag.some(item => item.rarity < 2) ? `<button type="button" class="button-secondary" data-tower="meltall">${tr('Melt unused common and rare','Fundir comunes y raros sin usar')}</button>` : ''}` : `<p class="tower-note">${tr('Bosses, chests and tough enemies drop equipment.','Los jefes, los cofres y los enemigos difíciles sueltan equipo.')}</p>`, `${profile.bag.length}/${World.BAG}`)}
      ${win(tr('LEGENDARIES.EXE','LEGENDARIOS.EXE'), `<ul class="tower-collection">${Object.keys(World.uniques).map(name => { const known = profile.found.includes(name), info = gearInfo[name]; return `<li class="${known ? '' : 'is-locked'}">${cap(known ? info[0] : '？', `gear-${known ? 3 : 0}`)}<span><strong>${known ? `${info[1]} · ${escapeHtml(say(info[2]))}` : say(slotNames[World.uniques[name]])}</strong><small>${known ? escapeHtml(say(info[3])) : tr('Not found yet','Todavía no lo encontraste')}</small></span></li>`; }).join('')}</ul><p class="tower-note">${tr('Legendaries grow with the deepest dungeon you reach. Kusanagi, Yata no Kagami and Magatama together awaken a bonus.','Los legendarios crecen con el calabozo más profundo que alcances. Kusanagi, Yata no Kagami y Magatama juntos despiertan un bono.')}${gear.set ? ` ★ ${tr('Active: +20% damage and +15% health from equipment.','Activo: +20% de daño y +15% a la vida del equipo.')}` : ''}</p>`, `${profile.found.length}/${Object.keys(World.uniques).length}`, 'is-wide')}`;
  }
  const errandsHtml = () => win(tr('ERRANDS.EXE','ENCARGOS.EXE'), `<p class="tower-note">${tr('Short goals that never run out. Every 3 you finish bring an item.','Objetivos cortos que nunca se terminan. Cada 3 cumplidos traen un objeto.')} ${tr('Next item','Próximo objeto')}: ${profile.errands % 3}/3</p><div class="tower-goals">${World.quests(profile).map(quest => `<div class="tower-goal${quest.ready ? ' is-ready' : ''}"><strong>${escapeHtml(say(errandText[quest.name]).replace('{n}', quest.goal))}</strong><small>◈ ${quest.dust}</small><span class="tower-xp"><i style="width:${quest.now / quest.goal * 100}%"></i><b>${quest.now}/${quest.goal}</b></span>${quest.ready ? `<button type="button" class="button-primary" data-tower-errand="${quest.name}">${tr('Claim','Reclamar')}</button>` : ''}</div>`).join('')}</div>`, `${profile.errands % 3}/3`);
  const historyHtml = () => profile.history.length ? win(tr('HISTORY.TXT','HISTORIAL.TXT'), `<ul class="tower-history">${profile.history.map(entry => `<li class="${entry.clear ? 'is-clear' : ''}"><span lang="ja" aria-hidden="true">${entry.dungeon && places[entry.dungeon] ? places[entry.dungeon].glyph : '塔'}</span><strong>${escapeHtml(placeName(entry))}</strong><small>${entry.clear ? '★' : floorName(entry.floor)} · ${entry.accuracy}% · ×${entry.combo}</small></li>`).join('')}</ul>`) : '';
  const claimAllHtml = count => count > 1 ? win(tr('REWARDS.EXE','PREMIOS.EXE'), `<button type="button" class="button-primary" data-tower="claimall">${tr(`Claim all ${count} rewards`,`Reclamar los ${count} premios`)}</button>`, `賞 ${count}`, 'is-wide') : '';
  const goalsTab = () => `${claimAllHtml(readyGoals())}${errandsHtml()}${win(tr('BIG GOALS.EXE','OBJETIVOS.EXE'), `<p class="tower-note">${tr('Studying pays: every goal gives fragments and an item.','Estudiar rinde: cada objetivo da fragmentos y un objeto.')}</p><div class="tower-goals">${World.goals(profile, masteredTotal()).map(goal => `<div class="tower-goal${goal.ready ? ' is-ready' : ''}"><strong>${goal.goal ? escapeHtml(say(goalText[goal.name]).replace('{n}', goal.goal)) : `★ ${tr('Completed','Completado')}`}</strong><span class="tower-xp"><i style="width:${goal.goal ? Math.min(100, goal.now / goal.goal * 100) : 100}%"></i><b>${goal.goal ? `${Math.min(goal.now, goal.goal)}/${goal.goal}` : goal.now}</b></span><small>${tr('Step','Etapa')} ${Math.min(goal.steps, goal.step + 1)}/${goal.steps}</small>${goal.ready ? `<button type="button" class="button-primary" data-tower-goal="${goal.name}">${tr('Claim','Reclamar')}</button>` : ''}</div>`).join('')}</div>`)}${historyHtml()}`;
  const filters = {all:['All','Todos'], hard:['Hard','Difíciles'], learning:['Learning','En progreso'], mastered:['Mastered','Dominados']};
  const missRate = key => { const row = memory(key); return row.wrong ? row.wrong / (row.right + row.wrong) : 0; };
  function albumDeck() {
    const deck = kit.deckFrom(kit.chosen());
    if (filter === 'hard') return deck.filter(item => memory(item.key).wrong && medalOf(item.key) < 2).sort((a, b) => missRate(b.key) - missRate(a.key));
    if (filter === 'learning') return deck.filter(item => memory(item.key).seen && streak(item.key) < Engine.MASTERED);
    if (filter === 'mastered') return deck.filter(item => medalOf(item.key)).sort((a, b) => medalOf(b.key) - medalOf(a.key));
    return deck;
  }
  function albumTab() {
    const deck = kit.deckFrom(kit.chosen()), list = albumDeck(), done = deck.filter(item => medalOf(item.key)).length;
    const rank = World.rankOf(masteredTotal());
    return win(tr('ALBUM.EXE','ÁLBUM.EXE'), `<div class="tower-rankbox"><b lang="ja">${rank.name}</b><span><strong>${masteredTotal()} ${tr('mastered in total','dominados en total')}</strong><small>${rank.next ? `${tr('Next rank','Próximo rango')}: <span lang="ja">${rank.next[1]}</span> · ${rank.next[0]}` : tr('You reached the last rank: Master.','Llegaste al último rango: Maestro.')}</small></span></div>
      <span class="tower-xp tower-albumbar"><i style="width:${deck.length ? done / deck.length * 100 : 0}%"></i><b>★ ${done}/${deck.length}</b></span>
      <div class="tower-filters" role="group">${Object.entries(filters).map(([id, name]) => `<button type="button" data-tower-filter="${id}" aria-pressed="${filter === id}">${say(name)}</button>`).join('')}</div>
      ${list.length && filter === 'hard' ? `<button type="button" class="button-primary" data-tower="dojohard">${tr('Train these in the dojo','Entrenar estos en el dojo')} →</button>` : ''}
      ${list.length ? `<ul class="tower-album">${list.slice(0, shown).map(item => { const seen = memory(item.key).seen, medal = medalOf(item.key); return `<li><button type="button" class="medal-${medal}${seen ? '' : ' is-new'}" data-tower-char="${escapeHtml(item.key)}"><span class="${kit.glyphClass(item.surface)}" lang="ja">${escapeHtml(item.surface)}</span><small>${medal ? '★'.repeat(medal) : seen ? pips(item.key) : tr('new','nuevo')}</small></button></li>`; }).join('')}</ul>${list.length > shown ? `<button type="button" class="button-secondary" data-tower="more">${tr('Show more','Ver más')} · ${list.length - shown}</button>` : ''}` : `<p class="tower-note">${tr('Nothing here yet.','Todavía no hay nada acá.')}</p>`}
      <p class="tower-note">★ ${tr('mastered','dominado')} · ★★ ${tr('15 correct','15 aciertos')} · ★★★ ${tr('40 correct','40 aciertos')}</p>`, `★ ${done}/${deck.length}`);
  }
  function charSheet(key) {
    const item = kit.deckFrom(kit.chosen()).find(entry => entry.key === key);
    if (!item) { camp(); return; }
    const row = memory(key), total = (row.right || 0) + (row.wrong || 0), kana = kanaFor(item);
    show('camp', `<div class="tower-center"><div class="tower-emblem medal-${medalOf(key)} ${kit.glyphClass(item.surface)}" lang="ja">${escapeHtml(item.surface)}</div>${medalOf(key) ? `<p class="tower-medal">${'★'.repeat(medalOf(key))}</p>` : `<p>${pips(key)}</p>`}
      <h2>${escapeHtml(item.readings.join(' · '))}${kana && kana !== item.surface ? ` <span lang="ja">(${escapeHtml(kana)})</span>` : ''} ${voiceButton(item)}</h2><p class="tower-meaning">${escapeHtml(item.meanings.join(' · '))}</p>${item.note ? `<p class="tower-note">${escapeHtml(item.note)}</p>` : ''}${kit.examples(item)}
      <div class="tower-stats"><div><b>${row.right || 0}</b><span>${tr('Correct','Aciertos')}</span></div><div><b>${row.wrong || 0}</b><span>${tr('Mistakes','Errores')}</span></div><div><b>${total ? Math.round((row.right || 0) / total * 100) : 0}%</b><span>${tr('Accuracy','Precisión')}</span></div></div>
      <button type="button" class="button-secondary" data-tower="camp">← ${tr('Back','Volver')}</button></div>`, true, `${item.surface}.TXT`);
    view.sub = {char:key};
    view.ready = 0;
  }
  const modeToggle = () => `<div class="tower-modes" role="group" aria-label="${tr('Mode','Modo')}"><button type="button" data-tower="classic" aria-pressed="${!profile.endless}"><strong>${tr('Classic','Clásico')}</strong><small>${tr('Run out of health and you go back to the map. You keep items and level.','Si te quedás sin vida, volvés al mapa. Conservás objetos y nivel.')}</small></button><button type="button" data-tower="endless" aria-pressed="${profile.endless}"><strong>${tr('No death','Sin muerte')}</strong><small>${tr('You fall 2 floors and keep going.','Bajás 2 pisos y seguís.')}</small></button></div>`;
  function guideTab() {
    return `${win(tr('HELP.TXT','AYUDA.TXT'), `<ul class="tower-guide"><li><b lang="ja">斬</b> ${tr('Attack: say what it means. Gives 1 ki.','Atacar: decís qué significa. Da 1 de ki.')}</li><li><b lang="ja">炎</b> ${tr('Strong hit: say how it is read. Costs 2 ki and hits much harder.','Golpe fuerte: decís cómo se lee. Cuesta 2 de ki y pega mucho más.')}</li><li><b lang="ja">守</b> ${tr('Defend: recognise another character among lookalikes. Gives shield and 1 ki.','Defender: reconocés otro carácter entre parecidos. Da escudo y 1 de ki.')}</li><li><b lang="ja">待</b> ${tr('Each enemy shows its damage and how many turns it needs. There is no clock.','Cada enemigo muestra su daño y en cuántos turnos pega. No hay reloj.')}</li><li><b lang="ja">奥</b> ${tr('Secret technique: 8 correct answers charge it. Build the reading with tiles, in order. It hits everyone, and a mistake does not hurt.','Técnica secreta: se carga con 8 aciertos. Armás la lectura con fichas, en orden. Golpea a todos, y si te equivocás no duele.')}</li><li><b lang="ja">社</b> ${tr('Shrines offer a blessing, and shops sell upgrades for fragments.','Los santuarios ofrecen una bendición y las tiendas venden mejoras por fragmentos.')}</li><li><b>↔</b> ${tr('Switching target deals 25% more. Tap an enemy to choose it.','Cambiar de enemigo pega 25% más. Tocá uno para elegirlo.')}</li><li><b>★</b> ${tr('Get a character right first try in 3 fights to master it.','Acertá un carácter a la primera en 3 peleas para dominarlo.')}</li><li><b>◈</b> ${tr('Melt items you do not use into fragments and improve the ones you do, up to +10.','Fundí lo que no uses en fragmentos y mejorá lo que sí, hasta +10.')}</li><li><b>✦</b> ${tr('No item answers for you: every correct answer has a damage limit, so knowing always matters.','Ningún objeto responde por vos: cada acierto tiene un tope de daño, así que siempre importa saber.')}</li></ul>`)}${win(tr('SETTINGS.INI','OPCIONES.INI'), `<button type="button" class="button-secondary" data-tower="shade" aria-pressed="${isDark()}">${tr('Dark look in the tower','Modo oscuro en la torre')}: ${isDark() ? tr('on','activado') : tr('off','apagado')}</button>
      <button type="button" class="button-secondary" data-tower="sound" aria-pressed="${profile.sound}">${tr('Sound','Sonido')}: ${profile.sound ? tr('on','activado') : tr('off','apagado')}</button>
      <button type="button" class="button-secondary" data-tower="fast" aria-pressed="${profile.fast}">${tr('Fast animations','Animaciones rápidas')}: ${profile.fast ? tr('on','activado') : tr('off','apagado')}</button>
      ${japaneseVoice() ? `<button type="button" class="button-secondary" data-tower="voice" aria-pressed="${profile.voice}">${tr('Say each answer in Japanese','Decir cada respuesta en japonés')}: ${profile.voice ? tr('on','activado') : tr('off','apagado')}</button>` : `<p class="tower-note">🔇 ${tr('This device has no Japanese voice installed.','Este dispositivo no tiene una voz japonesa instalada.')}</p>`}`)}${win(tr('BACKUP.ZIP','COPIA.ZIP'), `<p class="tower-note">${tr('Tower progress lives only on this device. Save a file before the trip, or use it to move to another phone.','El progreso de la torre queda solo en este dispositivo. Guardá un archivo antes del viaje o usalo para pasarlo a otro celular.')}</p><button type="button" class="button-secondary" data-tower="export">${tr('Save a backup','Guardar una copia')}</button><button type="button" class="button-secondary" data-tower="import">${tr('Restore a backup','Restaurar una copia')}</button>`)}${win(tr('UPGRADES.EXE','MEJORAS.EXE'), `<ul class="tower-collection">${Object.keys(relicInfo).sort((a, b) => Engine.relics[a].level - Engine.relics[b].level).map(id => { const locked = Engine.relics[id].level > level(); return `<li class="${locked ? 'is-locked' : ''}">${relicTile(id)}<span><strong>${escapeHtml(relicInfo[id][1])} · ${escapeHtml(say(relicInfo[id][2]))}</strong><small>${locked ? tr(`Unlocks at level ${Engine.relics[id].level}`,`Se desbloquea en el nivel ${Engine.relics[id].level}`) : escapeHtml(relicText(id))}</small></span></li>`; }).join('')}</ul>`)}`;
  }
  let tab = 'explore';
  function camp() {
    run = run && run.screen !== 'over' ? run : null;
    const stored = storedRun();
    run = null;
    dojo = null;
    const fresh = kit.deckFrom(kit.chosen()).length;
    show('camp', `<div class="tower-tab" role="tabpanel">${{explore:() => exploreTab(fresh, stored), gear:gearTab, album:albumTab, goals:goalsTab, guide:guideTab}[tab]()}</div>`);
    view.ready = 0;
  }
  function placeSheet(id) {
    const power = World.powerOf(profile, level());
    let head, options;
    if (id === 'tower') {
      const best = Math.max(profile.best, profile.bestEndless), later = Math.floor(Math.max(0, best - 6) / 5) * 5 + 1;
      head = `${banner('tower', 0, '塔')}<h2>${tr('Endless tower','Torre infinita')}</h2><p>${tr('A boss every 5 floors and it never ends. How high can you go?','Un jefe cada 5 pisos y nunca termina. ¿Hasta dónde llegás?')}</p>`;
      options = [1, ...(later > 1 ? [later] : [])].map(floor => `<button type="button" class="tower-card" data-tower-start="tower" data-value="${floor}">${cap('↑')}<span><strong>${tr(`From floor ${floor}`,`Desde el piso ${floor}`)}</strong><span>${floor > 1 ? tr(`You start with ${Math.floor((floor - 1) * .75)} random upgrades.`,`Empezás con ${Math.floor((floor - 1) * .75)} mejoras al azar.`) : tr('From the ground, with nothing but your equipment.','Desde abajo, solo con tu equipo.')}</span></span></button>`);
    } else {
      const index = World.dungeonIndex(id), place = places[id], done = World.cleared(profile, id);
      head = `${banner(id, done, place.glyph)}<h2>${escapeHtml(say([place.en, place.es]))}</h2><p lang="ja">${place.jp} · ${place.read}</p><p>${escapeHtml(say(place.rule))}</p><p class="tower-note">${World.dungeons[index].floors} ${tr('floors','pisos')} · ${tr('Boss','Jefe')}: <span lang="ja">${place.boss[0]}</span> ${place.boss[1]} · ${tr('Your power','Tu poder')}: ${power}</p><p class="tower-power">✸ ${place.boss[1]}: ${escapeHtml(say(powers[World.dungeons[index].power]))}</p>`;
      options = Array.from({length:Math.max(3, done + 1)}, (_, tier) => tier).slice(-5).map(tier => {
        const advised = World.advised(World.challenge(index, tier)), open = tier <= done, extra = World.revenge(profile, id, tier);
        return `<button type="button" class="tower-card${tier < done ? ' is-cleared' : ''}" data-tower-start="${id}" data-value="${tier}"${open ? '' : ' disabled'}>${art(id, tier, `<b>${open ? tier < done ? '★' : '⚔️' : '🔒'}</b>`, 'is-thumb')}<span><strong>${tierName(tier)} · ${mood(tier)}</strong><span>${open ? `${tr('Suggested power','Poder sugerido')}: ${advised}${power < advised * .75 ? ` · ${tr('dangerous','peligroso')}` : ''}` : tr('Clear the previous difficulty.','Completá la dificultad anterior.')}</span><span>${tier < done ? tr('Cleared. Repeat it for more items.','Completado. Repetilo por más objetos.') : tier ? tr('First time: 2 items, one epic or better.','Primera vez: 2 objetos, uno épico o mejor.') : tr('First time: 2 rare items or better.','Primera vez: 2 objetos raros o mejores.')}</span>${extra ? `<span>↻ ${tr(`Rematch: you start with ${extra} extra upgrade${extra > 1 ? 's' : ''}.`,`Revancha: empezás con ${extra} mejora${extra > 1 ? 's' : ''} de regalo.`)}</span>` : ''}</span></button>`;
      });
    }
    show('camp', `<div class="tower-center">${head}<div class="tower-cards">${options.join('')}</div>${modeToggle()}<button type="button" class="button-secondary" data-tower="camp">← ${tr('Back to the map','Volver al mapa')}</button></div>`, true, `${id === 'tower' ? tr('TOWER','TORRE') : say([places[id].en, places[id].es]).toUpperCase()}.EXE`);
    view.sub = {place:id};
    view.ready = 0;
  }
  function prizeSheet(result) {
    const again = view.sub?.prize === result, place = stage.querySelector('.tower-spoils')?.scrollTop || 0;
    const count = result.items ? result.errands + result.goals : 1;
    const items = drops((result.items || [result.item]).filter(Boolean).map(item => item.id)).sort((a, b) => b.rarity - a.rarity || World.scoreOf(b, profile) - World.scoreOf(a, profile));
    const kinds = result.items ? [result.goals && `${result.goals} ${result.goals > 1 ? tr('goals','objetivos') : tr('goal','objetivo')}`, result.errands && `${result.errands} ${result.errands > 1 ? tr('errands','encargos') : tr('errand','encargo')}`].filter(Boolean).join(' · ') : '';
    const list = items.length > 1 ? items.map((item, index) => `<div class="tower-row tower-spoil gear-${item.rarity}${unopened(item)}" style="--wait:${(.6 + Math.min(index, 9) * .12 + (item.rarity === 3 ? .5 : 0)).toFixed(2)}s">${itemTile(item)}<span>${itemText(item)}</span><span class="tower-row-end">${itemDelta(item)}</span></div>`).join('') : items.map(dropCard).join('');
    const melted = result.melted ? `<p class="tower-note">${tr(`Your bag is full (${World.BAG}): the ${result.melted} weakest became +${result.scrap} ◈.`,`Tu bolso está lleno (${World.BAG}): ${result.melted > 1 ? `los ${result.melted} objetos más flojos se fundieron` : 'el objeto más flojo se fundió'} por +${result.scrap} ◈.`)}</p>` : '';
    keepPlace(camp);
    const box = document.createElement('dialog');
    box.className = `tower-prize${again ? ' is-still' : ''}`;
    box.setAttribute('aria-labelledby', 'towerPrizeTitle');
    box.innerHTML = win(tr('REWARD.EXE','PREMIO.EXE'), `<h2 id="towerPrizeTitle">${count > 1 ? tr(`${count} rewards!`,`¡${count} premios!`) : tr('Reward!','¡Premio!')}</h2><p><b>+${result.dust} ◈</b>${items.length > 1 ? ` · ${items.length} ${tr('items','objetos')}` : ''}${kinds ? `<br><small>${kinds}</small>` : ''}</p>${items.length ? `<div class="tower-spoils" tabindex="-1">${list}</div>` : ''}${melted}<div class="tower-pair">${items.length > 1 && betterItems() ? `<button type="button" class="button-secondary" data-tower="best">▲ ${tr('Equip the best','Equipar lo mejor')}</button>` : ''}<button type="button" class="button-primary" data-tower="closeprize" autofocus>${tr('Continue','Seguir')}</button></div>`, '賞');
    box.addEventListener('click', event => { if (!event.target.closest('button')) box.classList.add('is-still'); });
    box.addEventListener('close', () => { if (box.isConnected && view?.sub?.prize) keepPlace(camp); });
    stage.firstElementChild.append(box);
    box.showModal();
    if (again) box.querySelector('.tower-spoils').scrollTop = place;
    view.sub = {prize:result};
    view.ready = again ? 0 : performance.now() + 350;
  }
  function begin(deck) {
    kit.setDeck(deck);
    items = new Map(deck.map(item => [item.key, item]));
  }
  function newRun(id, value) {
    const deck = kit.deckFrom(kit.chosen());
    if (!deck.length) return;
    if (storedRun() && !confirm(tr('Start a new run? The one in progress will end. Your level, items and mastery stay.','¿Empezar otra partida? La que está en curso termina. Tu nivel, tus objetos y tu dominio quedan.'))) return;
    begin(deck);
    profile.climbs++;
    saveProfile();
    gear = World.gearOf(profile);
    const index = World.dungeonIndex(id), dungeon = World.dungeons[index], challenge = dungeon ? World.challenge(index, value) : 1;
    run = engine.newRun({keys:[...items.keys()], sources:kit.chosen(), level:level(), endless:profile.endless, dungeon:dungeon?.id || null, floors:dungeon?.floors || 0, rule:dungeon?.rule || 'calm', power:dungeon?.power || null, scale:World.scaleOf(challenge), challenge, floor:dungeon ? 1 : value, boost:dungeon ? World.revenge(profile, id, value) : 0});
    run.tier = dungeon ? value : 0;
    run.found = [];
    run.stats.startXp = profile.xp;
    saveRun();
    render();
  }
  function resume() {
    run = storedRun() || run;
    if (!run) return;
    const saved = kit.deckFrom(run.sources || []);
    begin(saved.length ? saved : kit.deckFrom(kit.chosen()));
    if (!items.size) { camp(); return; }
    if (run.screen !== 'clear') {
      engine.repair(run, [...items.keys()]);
      engine.levelUp(run, level());
      tuneGear();
    }
    saveRun();
    render();
  }
  function render() {
    ({fight:startFight, reward:rewardScreen, doors:doorsScreen, chest:chestScreen, shop:shopScreen, shrine:shrineScreen, over:overScreen, clear:clearScreen})[run.screen]();
  }

  const kanaLabel = item => { const kana = kanaFor(item); return kana && kana !== item.surface ? `<b lang="ja">${escapeHtml(kana)}</b>` : ''; };
  const meet = item => `<li><span class="tower-meet-glyph ${kit.glyphClass(item.surface)}" lang="ja">${escapeHtml(item.surface)}</span><span>${item.readings.length ? `<strong>${kanaLabel(item)} ${escapeHtml(kit.readingLabel(item))}</strong>` : ''}${item.meanings.length ? `<em>${escapeHtml(kit.meaningLabel(item))}</em>` : ''}</span>${voiceButton(item)}</li>`;
  const lesson = item => `<ul class="tower-meet">${meet(item)}</ul>${item.note ? `<p class="tower-note">${escapeHtml(item.note)}</p>` : ''}${kit.examples(item) ? `<h3>${tr('You will see it in','Lo vas a ver en')}</h3>${kit.examples(item)}` : ''}`;
  function startFight() {
    const fight = run.fight;
    const fresh = engine.needsIntro(run);
    if (!fight.met && (fresh.length || ['boss','rival','elite'].includes(fight.kind))) {
      const boss = zone().boss;
      const title = fight.kind === 'boss' && run.floors && !finalBoss() ? tr('The guardian','El guardián') : fight.kind === 'boss' ? `${tr('Boss','Jefe')}: <span lang="ja">${boss[0]}</span> ${boss[1]}` : fight.kind === 'rival' ? tr('Your rival is back','Volvió tu rival') : fight.kind === 'elite' ? tr('A tough enemy','Un enemigo difícil') : fresh.length > 1 ? tr('New enemies','Enemigos nuevos') : tr('New enemy','Enemigo nuevo');
      const text = fight.kind === 'boss' ? tr('It uses the characters you found hardest and changes face every turn.','Usa los caracteres que más te costaron y cambia de cara en cada turno.')
        : fight.kind === 'rival' ? tr('It beat you before. Win to heal and get a better upgrade.','Te ganó antes. Si la vencés, te curás y elegís una mejora más fuerte.')
          : fight.kind === 'elite' ? tr('More health, better upgrade.','Más vida, mejor recompensa.') : tr('Take a good look before fighting.','Miralo bien antes de pelear.');
      const shown = fresh.length ? fresh : fight.kind === 'rival' ? [fight.enemies[0].faces[0]] : [];
      show('intro', `<div class="tower-center">${fight.kind === 'boss' ? banner(run.dungeon || 'tower', run.tier, run.floors && !finalBoss() ? '守' : boss[0]) : ''}<h2>${title}</h2><p>${text}</p>${fight.enemies[0].power ? `<p class="tower-power">✸ ${escapeHtml(say(powers[fight.enemies[0].power]))}</p>` : ''}${shown.length === 1 ? lesson(items.get(shown[0])) : shown.length ? `<ul class="tower-meet">${shown.map(key => meet(items.get(key))).join('')}</ul>` : ''}<button type="button" class="button-primary" data-tower="fight">${tr('Fight!','¡A pelear!')} →</button></div>`);
      return;
    }
    fightScreen();
  }
  function meetAll() {
    for (const key of engine.needsIntro(run)) {
      kit.stat(key).seen++;
      window.KTFStudyClock?.onGuided({id:'feed:' + key, kana:items.get(key).surface}, 'review');
    }
    kit.saveMemory();
    run.fight.met = true;
    saveRun();
    fightScreen();
  }
  const traitText = {armored:['Armored: normal attacks hurt less','Blindado: el ataque normal le hace menos'], furious:['Furious: hits harder each time','Furioso: pega más fuerte cada vez'], healer:['Healer: heals the others','Curandero: cura a los demás'], quick:['Quick: attacks every turn','Veloz: ataca en todos los turnos']};
  const traitIcon = {armored:'⛨', furious:'♨', healer:'✚', quick:'»'};
  function intentHtml(foe) {
    const turns = foe.wait <= 1 ? tr('now','ya') : tr(`in ${foe.wait}`,`en ${foe.wait}`);
    return engine.healsNext(run, foe) ? `✚ ${turns}` : `${engine.isCharged(foe) ? '✸' : '⚔'} ${engine.strikeAmount(run, foe)} · ${turns}`;
  }
  const beastOf = foe => foe.boss && (!run.floors || finalBoss()) ? run.dungeon || zone().beast : '';
  function enemyInner(foe) {
    const item = items.get(Engine.faceOf(foe));
    const kind = run.fight.kind;
    const beast = beastOf(foe);
    return `<span class="tower-intent${foe.wait <= 1 ? ' is-soon' : ''}">${intentHtml(foe)}</span><span class="tower-body">${beast ? '<span class="tower-ears" aria-hidden="true"><i></i><i></i></span>' : ''}${kind === 'fight' || foe.minion ? '' : `<span class="tower-crown" lang="ja" aria-hidden="true">${kind === 'boss' ? run.floors && !finalBoss() ? '守' : zone().boss[0] : kind === 'rival' ? '⚑' : '▲'}</span>`}<span class="tower-eyes" aria-hidden="true"><i></i><i></i></span><span class="tower-glyph ${kit.glyphClass(item.surface)}" lang="ja">${escapeHtml(item.surface)}</span></span><span class="tower-bar"><i style="width:${foe.hp / foe.max * 100}%"></i><b>${foe.hp}/${foe.max}</b></span><span class="tower-foot">${foe.trait ? `<em title="${escapeHtml(say(traitText[foe.trait]))}">${traitIcon[foe.trait]}</em>` : ''}${pips(item.key)}</span>`;
  }
  function heroHtml() {
    return `<div class="tower-hero"><span class="tower-bar is-hero"><i style="width:${run.hp / run.maxHp * 100}%"></i><b>♥ ${run.hp}/${run.maxHp}</b></span><span class="tower-shield" title="${escapeHtml(tr('Shield','Escudo'))}">⛨ ${run.shield}</span><span class="tower-ki" title="Ki" aria-label="Ki ${run.ki}/${engine.kiMax()}">${'◆'.repeat(run.ki)}<i>${'◇'.repeat(Math.max(0, engine.kiMax() - run.ki))}</i></span></div>`;
  }
  const relicRow = () => `<div class="tower-relics">${Object.entries(run.relics).filter(([, amount]) => amount).map(([id, amount]) => relicTile(id, amount > 1 ? `<sub>${amount}</sub>` : '')).join('')}</div>`;
  const allyHtml = () => profile.ally ? beastMark(profile.ally, 'is-partner') : '';
  function cheer(combo) {
    const line = cheers.find(([need]) => combo >= need && combo % 5 === 0), scene = stage.querySelector('.tower-scene');
    if (!line || !scene) return;
    scene.querySelector('.tower-cheer')?.remove();
    scene.insertAdjacentHTML('beforeend', `<span class="tower-cheer"><b>×${combo}</b> <span lang="ja">${line[1]}</span><small>${line[2]} · ${say(line[3])}</small></span>`);
    const node = scene.lastElementChild;
    flash(scene.querySelector('.is-partner'), 'is-happy');
    setTimeout(() => node.remove(), 1700);
  }
  function fightScreen() {
    const fight = run.fight;
    const kind = {boss:tr('boss','jefe'), rival:'rival', elite:tr('tough','difícil')}[fight.kind] || '';
    show('fight', battle(tr('BATTLE.EXE','COMBATE.EXE'), kind, `<div class="tower-scene">${art(run.dungeon || 'tower', run.tier)}<span class="tower-watermark" lang="ja" aria-hidden="true">${zone().glyph}</span><div class="tower-enemies" data-count="${fight.enemies.length}" data-kind="${fight.kind}"></div>${allyHtml()}</div>`, `<div id="towerHero"></div>${relicRow()}`), false);
    paintFight();
    actionsPanel();
  }
  function paintFight() {
    const row = stage.querySelector('.tower-enemies');
    if (row.children.length !== run.fight.enemies.length) {
      row.dataset.count = run.fight.enemies.length;
      row.innerHTML = run.fight.enemies.map((_, index) => `<button type="button" class="tower-enemy" data-tower-target="${index}"></button>`).join('');
    }
    stage.querySelectorAll('.tower-enemy').forEach((button, index) => {
      const foe = run.fight.enemies[index];
      button.className = `tower-enemy${foe.trait ? ` trait-${foe.trait}` : ''}${foe.boss ? ' is-boss' : ''}${foe.minion ? ' is-minion' : ''}${foe.hp <= 0 ? ' is-dead' : ''}${index === run.fight.target && foe.hp > 0 ? ' is-target' : ''}`;
      button.dataset.beast = beastOf(foe);
      button.disabled = foe.hp <= 0;
      button.setAttribute('aria-pressed', String(index === run.fight.target));
      button.innerHTML = enemyInner(foe);
    });
    $('towerHero').innerHTML = heroHtml();
    hud();
  }
  const plan = item => {
    const meaning = item.meanings.length > 0, reading = item.readings.length > 0;
    return {attack:{mode:meaning ? 'meaning' : 'reading', size:4}, strong:{mode:reading ? 'reading' : 'meaning', size:meaning && reading ? 4 : 6}, guard:{mode:'surface', size:4, similar}};
  };
  const askText = {meaning:['What does it mean?','¿Qué significa?'], reading:['How is it read?','¿Cómo se lee?']};
  function actionsPanel() {
    const target = run.fight.target;
    const foe = run.fight.enemies[target];
    const wanted = plan(items.get(Engine.faceOf(foe)));
    const power = action => Math.max(1, Math.round(engine.damageOf(run, action, target)));
    const cost = engine.strongCost(run), canStrong = run.ki >= cost;
    view.q = null;
    view.busy = false;
    $('towerPanel').classList.remove('is-done');
    view.ready = performance.now() + 200;
    const need = engine.focusMax(), focus = Math.min(need, run.focus || 0);
    const line = foe.trait ? escapeHtml(say(traitText[foe.trait])) : tr('Your turn','Tu turno');
    $('towerPanel').innerHTML = `${focus >= need ? `<button type="button" class="tower-secret" data-tower-action="secret"><span lang="ja">奥義</span><strong>${tr('Secret technique!','¡Técnica secreta!')}</strong><b>${power('secret')}</b></button>` : `<div class="tower-status"><p class="tower-line">${line}</p><span class="tower-focus" title="${tr('Secret technique','Técnica secreta')}" aria-label="${tr('Secret technique','Técnica secreta')} ${focus}/${need}"><span lang="ja">奥義</span><i><u style="width:${focus / need * 100}%"></u></i></span></div>`}<div class="tower-actions">
      <button type="button" data-tower-action="attack">${cap('斬','is-accent')}<span><strong>${tr('Attack','Atacar')}</strong><small>${say(askText[wanted.attack.mode])}</small></span><b>${power('attack')} · +1◆</b></button>
      <button type="button" data-tower-action="strong"${canStrong ? '' : ' disabled'}>${cap('炎','is-gold')}<span><strong>${tr('Strong hit','Golpe fuerte')}</strong><small>${say(askText[wanted.strong.mode])}</small></span><b>${power('strong')} · −${cost}◆</b></button>
      <button type="button" data-tower-action="guard">${cap('守','is-blue')}<span><strong>${tr('Defend','Defender')}</strong><small>${tr('Which one is it?','¿Cuál es?')}</small></span><b>+${engine.guardAmount(run)} · +${1 + (run.relics.moon || 0)}◆</b></button></div>`;
  }
  function puzzleFor(item) {
    const given = item.readings.length || kanaFor(item) ? Kana.puzzle(item.surface, item.readings.slice(0, 2).sort((a, b) => b.length - a.length)[0] || '', {trusted:!item.custom, kana:item.source?.kana || ''}) : null;
    return given && {item, mode:'puzzle', type:'romaji', puzzle:given, picked:[]};
  }
  function puzzlePanel(q) {
    if (view.q !== q) view.ready = performance.now() + 260;
    $('towerPanel').classList.remove('is-done');
    view.q = q;
    const {answer, tiles} = q.puzzle;
    $('towerPanel').innerHTML = `<p class="tower-line"><span lang="ja">奥義</span> <strong lang="ja">${escapeHtml(q.item.surface)}</strong>${q.item.meanings.length ? ` · ${escapeHtml(kit.meaningLabel(q.item))}` : ''}<span class="tower-ask">${tr('Build the reading','Armá la lectura')}</span></p><div class="tower-slots" lang="ja">${answer.map((_, index) => `<span class="${index === q.picked.length ? 'is-now' : ''}">${q.picked[index] === undefined ? '' : escapeHtml(tiles[q.picked[index]])}</span>`).join('')}<button type="button" data-tower-tile="-1" aria-label="${tr('Erase','Borrar')}"${q.picked.length ? '' : ' disabled'}>⌫</button></div><div class="tower-tiles" lang="ja">${tiles.map((tile, index) => `<button type="button" data-tower-tile="${index}"${q.picked.includes(index) ? ' disabled' : ''}>${escapeHtml(tile)}</button>`).join('')}</div><div id="towerFeedback" class="tower-feedback" role="status"></div>`;
  }
  function pickTile(index) {
    const q = view?.q;
    if (q?.mode !== 'puzzle' || view.busy || performance.now() < view.ready) return;
    if (index < 0) q.picked.pop(); else if (q.puzzle.tiles[index] !== undefined && !q.picked.includes(index)) q.picked.push(index); else return;
    puzzlePanel(q);
    if (q.picked.length < q.puzzle.answer.length) return;
    const correct = q.picked.map(entry => q.puzzle.tiles[entry]).join('') === q.puzzle.answer.join('');
    stage.querySelectorAll('.tower-tiles button,.tower-slots button').forEach(button => { button.disabled = true; });
    $('towerPanel').classList.add('is-done');
    stage.querySelectorAll('.tower-slots span').forEach((slot, place) => { slot.className = slot.textContent === q.puzzle.answer[place] ? 'is-right' : 'is-wrong'; });
    if (view.screen === 'dojo') resolveDojo(q, correct); else resolveFight(q, correct);
  }
  function build(item, options) {
    return kit.question(item, options) || kit.question(item) || {item, mode:'surface', type:item.meanings.length ? 'meaning' : 'romaji', prompt:item.meanings.length ? kit.meaningLabel(item) : kit.readingLabel(item), options:[{label:item.surface, correct:true}]};
  }
  function questionPanel(q, lead) {
    view.q = q;
    view.ready = performance.now() + 260;
    const line = q.mode === 'surface' ? `${lead}${tr('Which one is','¿Cuál es')} <strong>«${escapeHtml(q.prompt)}»</strong>?` : `${lead}<strong lang="ja">${escapeHtml(q.prompt)}</strong> · ${say(askText[q.mode])}`;
    $('towerPanel').innerHTML = `<p class="tower-line">${line}</p><div class="feed-options" data-size="${q.options.length}">${kit.optionButtons(q)}</div><div id="towerFeedback" class="tower-feedback" role="status"></div>`;
  }
  function chooseAction(action) {
    if (!view || view.screen !== 'fight' || view.busy || view.q || performance.now() < view.ready) return;
    if (action === 'strong' && run.ki < engine.strongCost(run)) return;
    if (action === 'secret' && (run.focus || 0) < engine.focusMax()) return;
    const key = action === 'guard' ? engine.guardKey(run) : Engine.faceOf(run.fight.enemies[run.fight.target]);
    const item = items.get(key);
    view.action = action;
    if (action === 'secret') {
      const q = puzzleFor(item);
      if (q) { puzzlePanel(q); return; }
      questionPanel(build(item, {mode:'meaning', size:6}), '<span class="tower-lead" lang="ja">奥義</span> ');
      return;
    }
    questionPanel(build(item, plan(item)[action]), `<span class="tower-lead" lang="ja">${{attack:'斬', strong:'炎', guard:'守'}[action]}</span> `);
  }
  function learn(q, correct, touched) {
    const key = q.item.key;
    const before = streak(key);
    kit.grade(q, correct, !(key in touched));
    if (before < Engine.MASTERED && streak(key) >= Engine.MASTERED) {
      if (!run.stats.gained.includes(key)) run.stats.gained.push(key);
      return q.item;
    }
    return null;
  }
  function settle(events, conquered, correct, action = null) {
    const before = level();
    const errandsBefore = readyErrands();
    const charged = (run.focus || 0) >= engine.focusMax();
    const won = events.find(event => event.type === 'win');
    const depth = engine.depth(run);
    profile.xp += events.filter(event => event.type === 'xp').reduce((sum, event) => sum + event.amount, 0) + (conquered ? 5 : 0);
    if (correct) { profile.right++; profile.combo = Math.max(profile.combo, run.combo); }
    if (won?.kind === 'boss') profile.bosses++;
    for (const [name, happened] of [['right',correct],[action,correct && ['strong','guard','secret'].includes(action)],['master',conquered],['fights',won],['boss',won?.kind === 'boss'],['flawless',won && run.flawless],['chest',events.some(event => event.type === 'open')]]) if (happened) World.tick(profile, name);
    if (events.some(event => ['clear','over'].includes(event.type))) logRun();
    const source = won?.kind || (events.some(event => event.type === 'open') ? 'chest' : null);
    if (source) {
      run.dust = {fight:1, elite:3, rival:3, chest:2, boss:6}[source];
      profile.dust += run.dust;
      const item = World.loot(profile, source, {level:depth, luck:engine.luck(run)});
      run.loot = item ? [item.id] : [];
      if (item) run.found.push(item.id);
    }
    if (events.some(event => event.type === 'clear')) {
      const prize = World.clearDungeon(profile, run.dungeon, run.tier, {luck:engine.luck(run)});
      run.prize = {first:prize.first, dust:prize.dust};
      run.loot = [...run.loot, ...prize.items.map(item => item.id)];
    }
    if (!run.floors) { const field = run.endless ? 'bestEndless' : 'best'; if (run.top > profile[field]) profile[field] = run.top; }
    gear = World.gearOf(profile);
    const now = level();
    if (now > before) engine.levelUp(run, now);
    saveProfile();
    saveRun();
    const total = masteredTotal(), rank = World.rankOf(total);
    if (conquered && rank.index > World.rankOf(total - 1).index) { beep('level'); return tr(`New rank: ${rank.name}! ${total} characters mastered.`,`¡Nuevo rango: ${rank.name}! ${total} caracteres dominados.`); }
    if (now <= before) return conquered ? tr(`★ ${conquered.surface} mastered! It is now your ally.`,`★ ¡${conquered.surface} dominado! Ahora es tu aliado.`)
      : readyErrands() > errandsBefore ? tr('Errand done! Claim it in Rewards.','¡Encargo cumplido! Reclamalo en Premios.')
        : charged && correct && !profile.taught && run.screen === 'fight' ? (profile.taught = true, saveProfile(), tr('Secret technique ready! Build the reading with tiles.','¡Técnica secreta lista! Armá la lectura con fichas.')) : '';
    const unlocked = Object.keys(relicInfo).filter(id => Engine.relics[id].level > before && Engine.relics[id].level <= now);
    beep('level');
    return tr(`Level ${now}! +2 health`,`¡Nivel ${now}! +2 de vida`) + (unlocked.length ? tr(` · New upgrade: `,` · Mejora nueva: `) + unlocked.map(id => relicInfo[id][0]).join(' ') : '');
  }
  function logRun() {
    const total = run.stats.right + run.stats.wrong;
    World.record(profile, {dungeon:run.dungeon, tier:run.tier || 0, floor:run.top, clear:run.screen === 'clear', accuracy:total ? Math.round(run.stats.right / total * 100) : 0, combo:run.stats.best});
  }
  function float(target, text, kind) {
    if (!target) return;
    const node = document.createElement('span');
    node.className = `tower-float is-${kind}`;
    node.textContent = text;
    target.append(node);
    setTimeout(() => node.remove(), 900);
  }
  function stamp() {
    const scene = stage.querySelector('.tower-scene');
    if (!scene) return;
    const node = document.createElement('span');
    node.className = 'tower-stamp';
    node.lang = 'ja';
    node.setAttribute('aria-hidden', 'true');
    node.textContent = '合格';
    scene.append(node);
    setTimeout(() => node.remove(), 1500);
  }
  function petals() {
    if (calm()) return;
    const node = document.createElement('span');
    node.className = 'tower-petals';
    node.setAttribute('aria-hidden', 'true');
    node.innerHTML = Array.from({length:18}, (_, index) => `<i style="left:${(index * 37 + 5) % 100}%;--drift:${index % 2 ? '' : '-'}${20 + index * 13 % 50}px;--size:${10 + index * 5 % 8}px;animation-delay:${(index * .17).toFixed(2)}s;animation-duration:${(2.8 + index * 7 % 5 * .35).toFixed(2)}s"></i>`).join('');
    stage.append(node);
    setTimeout(() => node.remove(), 8000);
  }
  function flash(node, name) {
    if (!node) return;
    node.classList.remove(name);
    void node.offsetWidth;
    node.classList.add(name);
    setTimeout(() => node.classList.remove(name), 420);
  }
  async function animate(events, shown) {
    const foes = [...stage.querySelectorAll('.tower-enemy')];
    const token = view;
    const setBar = (root, value, max, prefix = '') => { if (!root) return; root.querySelector('i').style.width = `${Math.max(0, value) / max * 100}%`; root.querySelector('b').textContent = `${prefix}${Math.max(0, value)}/${max}`; };
    const heroBar = () => stage.querySelector('.tower-bar.is-hero');
    let bonus = '';
    for (const event of events) {
      if (view !== token) return;
      const foe = foes[event.index];
      let wait = 0;
      if (event.type === 'crit') bonus = tr(' double!',' ¡doble!');
      else if (event.type === 'switch') bonus ||= ' ↔';
      else if (event.type === 'hit') {
        shown.foes[event.index] -= event.amount;
        setBar(foe.querySelector('.tower-bar'), shown.foes[event.index], shown.max[event.index]);
        flash(foe, 'is-hit');
        float(foe, `−${event.amount}${bonus}`, bonus && bonus !== ' ↔' ? 'crit' : 'hit');
        bonus = '';
        wait = 300;
      } else if (event.type === 'die') { foe.classList.add('is-dead'); beep('die'); wait = 260; }
      else if (event.type === 'rebirth') { shown.foes[event.index] = event.amount; foe.classList.remove('is-dead'); setBar(foe.querySelector('.tower-bar'), event.amount, shown.max[event.index]); flash(foe, 'is-turning'); float(foe, tr('Reborn!','¡Renace!'), 'crit'); beep('strong'); wait = 700; }
      else if (event.type === 'change') { flash(foe, 'is-turning'); float(foe, tr('It changed!','¡Cambió!'), 'crit'); wait = 600; }
      else if (event.type === 'summon') { float(stage.querySelector('.tower-scene'), tr('Tentacles!','¡Tentáculos!'), 'crit'); wait = 500; }
      else if (event.type === 'drain') { float($('towerHero'), '−1 ◆', 'hurt'); wait = 160; }
      else if (event.type === 'thunder') { flash(stage.querySelector('.tower-scene'), 'is-thunder'); wait = 160; }
      else if (event.type === 'mend') { shown.foes[event.index] += event.amount; setBar(foe.querySelector('.tower-bar'), shown.foes[event.index], shown.max[event.index]); float(foe, `+${event.amount}`, 'heal'); wait = 200; }
      else if (event.type === 'shield') { float($('towerHero'), `⛨ +${event.amount}`, 'heal'); wait = 260; }
      else if (event.type === 'heal') { shown.hp += event.amount; setBar(heroBar(), shown.hp, run.maxHp, '♥ '); float($('towerHero'), `♥ +${event.amount}`, 'heal'); wait = 200; }
      else if (event.type === 'fizzle') { float($('towerHero'), tr('It slipped away','Se escapó'), 'hurt'); wait = 260; }
      else if (event.type === 'saved') { float($('towerHero'), '本 ✓', 'heal'); wait = 260; }
      else if (event.type === 'revive') { shown.hp = event.amount; setBar(heroBar(), shown.hp, run.maxHp, '♥ '); float($('towerHero'), '心 ♥', 'heal'); wait = 500; }
      else if (event.type === 'strike') {
        flash(foe, 'is-striking');
        shown.hp -= event.amount;
        setBar(heroBar(), shown.hp, run.maxHp, '♥ ');
        float($('towerHero'), event.amount ? `−${event.amount}` : tr('Blocked','Bloqueado'), event.amount ? 'hurt' : 'heal');
        if (event.amount) { flash(stage.firstElementChild, 'is-shaken'); try { navigator.vibrate?.(35); } catch (_) {} }
        wait = 380;
      }
      if (wait) await pause(calm() ? wait * .5 : wait);
    }
  }
  const answerText = item => `<span lang="ja">${escapeHtml(item.surface)}</span> = ${escapeHtml([kit.readingLabel(item), kit.meaningLabel(item)].filter(Boolean).join(' · '))}`;
  function answerFight(index) {
    const q = view.q;
    kit.paintOptions($('towerPanel'), q, index);
    resolveFight(q, q.options[index].correct);
  }
  const feedbackHtml = (q, correct) => `<p class="${correct ? 'is-right' : 'is-wrong'}">${correct ? '✓' : '✕'} ${answerText(q.item)}</p>${correct ? '' : voiceButton(q.item)}`;
  async function resolveFight(q, correct) {
    const action = view.action, token = view;
    const fight = run.fight;
    const shown = {hp:run.hp, foes:fight.enemies.map(foe => foe.hp), max:fight.enemies.map(foe => foe.max)};
    view.busy = true;
    const conquered = learn(q, correct, fight.touched);
    if (conquered) stamp();
    const events = engine.act(run, action, correct, q.item.key, Boolean(conquered));
    const message = settle(events, conquered, correct, action);
    $('towerFeedback').innerHTML = feedbackHtml(q, correct);
    if (profile.voice) speak(q.item);
    if (correct) cheer(run.combo);
    if (correct && action === 'secret') flash(stage.querySelector('.tower-scene'), 'is-secret');
    beep(correct ? action === 'attack' ? 'hit' : action : 'wrong');
    if (message) toast(message);
    await animate(events, shown);
    if (view !== token) return;
    if (events.some(event => event.type === 'win')) beep('win');
    view.after = () => { if (run.screen === 'fight') { paintFight(); actionsPanel(); } else { view.notice = events.find(event => event.type === 'fall') ? tr('You fell 2 floors. Full health, try again!','Bajaste 2 pisos. Vida completa, ¡de nuevo!') : ''; const notice = view.notice; render(); if (notice) toast(notice); } };
    if (correct) { await pause(run.screen === 'fight' ? 350 : 600); if (view === token) view.after(); }
    else {
      $('towerFeedback').insertAdjacentHTML('beforeend', `<button type="button" class="button-primary" data-tower="next">${tr('Continue','Seguir')} →</button>`);
      $('towerFeedback').querySelector('button').focus({preventScroll:true});
      $('towerFeedback').scrollIntoView({block:'nearest'});
    }
  }
  async function answerChest(index) {
    const q = view.q, token = view;
    const correct = q.options[index].correct;
    view.busy = true;
    const conquered = learn(q, correct, run.chest.touched || {});
    if (conquered) stamp();
    const events = engine.answerChest(run, correct);
    const message = settle(events, conquered, correct);
    kit.paintOptions($('towerPanel'), q, index);
    $('towerFeedback').innerHTML = feedbackHtml(q, correct);
    if (profile.voice) speak(q.item);
    beep(correct ? 'hit' : 'wrong');
    if (message) toast(message);
    view.after = () => { const stuck = events.some(event => event.type === 'stuck'); render(); if (stuck) toast(tr('The chest stayed locked. Those characters will come back.','El cofre quedó cerrado. Esos caracteres van a volver.')); };
    if (correct) { await pause(700); if (view === token) view.after(); }
    else $('towerFeedback').insertAdjacentHTML('beforeend', `<button type="button" class="button-primary" data-tower="next">${tr('Continue','Seguir')} →</button>`);
  }
  function chestScreen() {
    const chest = run.chest;
    show('chest', battle(tr('CHEST.EXE','COFRE.EXE'), `${chest.step + 1}/${chest.keys.length}`, `<div class="tower-scene">${art(run.dungeon || 'tower', run.tier)}<div class="tower-chest"><h2>${tr('A locked chest','Un cofre cerrado')}</h2><p>${tr(`Get ${Math.ceil(chest.keys.length * .6)} of ${chest.keys.length} right to win an upgrade. Nothing hurts you here.`,`Acertá ${Math.ceil(chest.keys.length * .6)} de ${chest.keys.length} para llevarte una mejora. Acá nada te lastima.`)}</p><p class="tower-locks">${chest.keys.map((_, index) => index < chest.step ? '●' : '○').join(' ')} · ✓ ${chest.right}</p></div></div>`), false);
    questionPanel(build(items.get(chest.keys[chest.step])), '');
  }
  function shopScreen() {
    show('shop', `<div class="tower-center"><p class="tower-sign" lang="ja" aria-hidden="true">🏮 店 🏮</p><h2>${tr('A small shop','Una tiendita')}</h2><p>${tr('Pay with your fragments.','Pagás con tus fragmentos.')} <strong>◈ ${profile.dust}</strong> · ♥ ${run.hp}/${run.maxHp}</p><div class="tower-cards">${run.shop.map((entry, index) => { const info = relicInfo[entry.type === 'tea' ? 'tea' : entry.id]; return `<button type="button" class="tower-card${entry.type === 'relic' ? ` rarity-${Engine.relics[entry.id].rarity}` : ''}" data-tower-buy="${index}"${entry.sold || entry.price > profile.dust ? ' disabled' : ''}>${cap(info[0])}<span><small>${entry.type === 'tea' ? 'ocha' : say(rarities[Engine.relics[entry.id].rarity])}</small><strong>${entry.type === 'tea' ? tr('A cup of tea','Una taza de té') : `${escapeHtml(info[1])} · ${escapeHtml(say(info[2]))}`}</strong><span>${entry.type === 'tea' ? tr('Heals 35% of your health.','Cura 35% de tu vida.') : escapeHtml(relicText(entry.id))}</span></span><b class="tower-tag">${entry.sold ? '✓' : `◈ ${entry.price}`}</b></button>`; }).join('')}</div><button type="button" class="button-primary" data-tower="leave">${tr('Keep climbing','Seguir camino')} →</button></div>`);
  }
  function shrineScreen() {
    const price = engine.offering(run), wishes = [['gift','供',tr('Offering','Ofrenda'),tr(`Give ${price} health and choose a powerful upgrade.`,`Entregás ${price} de vida y elegís una mejora poderosa.`),run.hp <= price],['heal','祈',tr('Prayer','Plegaria'),tr('Recover 25% of your health.','Recuperás 25% de la vida.'),run.hp >= run.maxHp],['focus','奥',tr('Meditation','Meditación'),tr('Your secret technique is ready at once.','Tu técnica secreta queda lista en el acto.'),(run.focus || 0) >= engine.focusMax()]];
    show('shrine', `<div class="tower-center"><p class="tower-sign" aria-hidden="true">⛩️</p><h2>${tr('A quiet shrine','Un santuario en silencio')}</h2><p lang="ja">神社 · jinja</p><p>♥ ${run.hp}/${run.maxHp}</p><div class="tower-cards">${wishes.map(([id, glyph, name, text, blocked]) => `<button type="button" class="tower-card" data-tower-wish="${id}"${blocked ? ' disabled' : ''}>${cap(glyph)}<span><strong>${name}</strong><span>${text}</span></span></button>`).join('')}</div><button type="button" class="button-secondary" data-tower="leave">${tr('Bow and move on','Saludar y seguir')} →</button></div>`);
  }

  const ladder = ['meaning','reading','surface','puzzle'];
  function openDojo(keys = null, learning = false) {
    const deck = kit.deckFrom(kit.chosen());
    if (!deck.length) return;
    begin(deck);
    const known = deck.map(item => item.key).filter(key => memory(key).seen).sort((a, b) => streak(a) - streak(b) || missRate(b) - missRate(a) || (memory(a).at || 0) - (memory(b).at || 0));
    const wanted = (keys || []).filter(key => items.has(key));
    const fresh = kit.shuffle(deck.map(item => item.key).filter(key => !memory(key).seen));
    const queue = learning && fresh.length ? fresh : wanted.length ? wanted : [...known.filter(key => streak(key) < Engine.MASTERED), ...fresh, ...known.filter(key => streak(key) >= Engine.MASTERED)];
    dojo = {queue, learning:learning && fresh.length > 0, news:0, batch:[], step:{}, due:{}, n:0, right:0, wrong:0, combo:0, last:null, xp:0};
    run = null;
    nextDojo();
  }
  function nextDojo() {
    const ready = () => dojo.batch.filter(key => key !== dojo.last && dojo.due[key] <= dojo.n).sort((a, b) => dojo.due[a] - dojo.due[b]);
    while (dojo.batch.length < 6 && dojo.queue.length && (ready().length < 3 || dojo.batch.length < 3)) { const key = dojo.queue.shift(); dojo.batch.push(key); dojo.step[key] = 0; dojo.due[key] = dojo.n; if (!memory(key).seen) break; }
    const key = ready()[0] || dojo.batch.filter(entry => entry !== dojo.last).sort((a, b) => dojo.due[a] - dojo.due[b])[0] || dojo.batch[0];
    const item = items.get(key);
    dojo.last = key;
    dojo.n++;
    if (!memory(key).seen) {
      show('intro', `<div class="tower-center"><h2>${item.group === 'word' ? tr('A new word','Una palabra nueva') : tr('A new character','Un carácter nuevo')}${dojo.learning ? ` · ${dojo.news + 1}` : ''}</h2><p>${tr('Take a good look. It comes back right away.','Miralo bien. Vuelve enseguida.')}</p>${lesson(item)}<button type="button" class="button-primary" data-tower="met">${tr('Got it','Listo')} →</button></div>`, true, tr('NEW.TXT','NUEVO.TXT'));
      view.meets = key;
      if (profile.voice) speak(item);
      hud();
      return;
    }
    const step = dojo.step[key], q = ladder[step] === 'puzzle' ? puzzleFor(item) : null;
    show('dojo', battle('DOJO.EXE', '<span lang="ja">道場</span>', `<div class="tower-scene">${art('tower', 0)}<span class="tower-watermark" lang="ja" aria-hidden="true">道</span><div class="tower-enemies" data-count="1" data-kind="dojo"><div class="tower-enemy is-dummy"><span class="tower-body"><span class="tower-eyes" aria-hidden="true"><i></i><i></i></span><span class="tower-glyph ${kit.glyphClass(item.surface)}" lang="ja">${ladder[step] === 'surface' ? '？' : escapeHtml(item.surface)}</span></span><span class="tower-foot">${ladder.map((_, index) => index < step ? '●' : '○').join(' ')}</span></div></div>${allyHtml()}</div>`, `<div id="towerHero"><div class="tower-hero"><span class="tower-bar is-hero"><i style="width:${dojo.right % 10 * 10}%"></i><b>◈ ${dojo.right % 10}/10</b></span><span class="tower-shield">✓ ${dojo.right}</span><span class="tower-ki">×${dojo.combo}</span></div></div><div class="tower-relics"></div>`), false);
    if (q) puzzlePanel(q);
    else questionPanel(build(item, {mode:ladder[step] === 'puzzle' ? 'reading' : ladder[step], size:4, ...(step === 2 ? {similar} : {})}), '');
  }
  function answerDojo(index) {
    const q = view.q;
    kit.paintOptions($('towerPanel'), q, index);
    resolveDojo(q, q.options[index].correct);
  }
  async function resolveDojo(q, correct) {
    const key = q.item.key, token = view, before = level(), errandsBefore = readyErrands(), step = dojo.step[key], top = step >= ladder.length - 1, had = streak(key);
    view.busy = true;
    kit.grade(q, correct, top);
    dojo.combo = correct ? dojo.combo + 1 : 0;
    let message = '';
    if (correct) {
      dojo.right++;
      profile.right++;
      profile.xp += top ? 5 : 2;
      profile.combo = Math.max(profile.combo, dojo.combo);
      World.tick(profile, 'right');
      World.tick(profile, 'dojo');
      if (dojo.right % 10 === 0) { profile.dust += 2; message = tr('10 more! +2 ◈','¡10 más! +2 ◈'); }
      if (top) {
        dojo.batch = dojo.batch.filter(entry => entry !== key);
        dojo.queue.push(key);
        if (had < Engine.MASTERED && streak(key) >= Engine.MASTERED) { World.tick(profile, 'master'); stamp(); message = tr(`★ ${q.item.surface} mastered!`,`★ ¡${q.item.surface} dominado!`); }
      } else { dojo.step[key]++; dojo.due[key] = dojo.n + [2,4,6][step]; }
    } else {
      dojo.wrong++;
      dojo.step[key] = 0;
      dojo.due[key] = dojo.n + 2;
    }
    if (level() > before) message = tr(`Level ${level()}! +2 health`,`¡Nivel ${level()}! +2 de vida`);
    else if (!message && readyErrands() > errandsBefore) message = tr('Errand done! Claim it in Rewards.','¡Encargo cumplido! Reclamalo en Premios.');
    saveProfile();
    if (dojo.right && message) toast(message);
    $('towerFeedback').innerHTML = feedbackHtml(q, correct);
    stage.querySelector('.is-dummy .tower-glyph').textContent = q.item.surface;
    stage.querySelector('.is-dummy .tower-glyph').className = `tower-glyph ${kit.glyphClass(q.item.surface)}`;
    if (profile.voice) speak(q.item);
    beep(correct ? 'hit' : 'wrong');
    if (correct) { flash(stage.querySelector('.is-dummy'), 'is-hit'); cheer(dojo.combo); }
    hud();
    view.after = nextDojo;
    if (correct) { await pause(message ? 1100 : 750); if (view === token) nextDojo(); }
    else { $('towerFeedback').insertAdjacentHTML('beforeend', `<button type="button" class="button-primary" data-tower="next">${tr('Continue','Seguir')} →</button>`); $('towerFeedback').scrollIntoView({block:'nearest'}); }
  }
  function practised() {
    const list = Object.entries(run.practised || {}).filter(([key]) => items.has(key));
    return list.length ? `<ul class="tower-batch is-row">${list.map(([key, first]) => `<li class="${first ? 'is-up' : ''}"><span class="${kit.glyphClass(items.get(key).surface)}" lang="ja">${escapeHtml(items.get(key).surface)}</span>${pips(key)}<small>${first ? tr('+1','+1') : tr('comes back','vuelve')}</small></li>`).join('')}</ul>` : '';
  }
  const chips = keys => `<ul class="tower-batch">${keys.map(key => items.get(key)).filter(Boolean).map(item => `<li class="is-wide"><span class="${kit.glyphClass(item.surface)}" lang="ja">${escapeHtml(item.surface)}</span><small>${escapeHtml([kit.readingLabel(item), kit.meaningLabel(item)].filter(Boolean).join(' · '))}</small></li>`).join('')}</ul>`;
  const lootHtml = () => `${drops(run.loot).map(dropCard).join('')}<p class="tower-note">+${run.dust || 0} ◈ ${tr('fragments','fragmentos')}</p>`;
  function clearScreen() {
    const place = places[run.dungeon], next = run.tier + 1, arrived = view?.screen !== 'clear';
    show('clear', `<div class="tower-center">${banner(run.dungeon, run.prize.first ? next : run.tier, place.glyph)}<h2>${tr('Dungeon cleared!','¡Calabozo completado!')}</h2><p>${escapeHtml(placeName(run))} ${'★'.repeat(Math.min(3, next))}</p><p>+${run.prize.dust} ◈ · ${run.stats.right}/${run.stats.right + run.stats.wrong} ${tr('correct','aciertos')}</p>${levelBar(Engine.levelInfo(profile.xp))}${drops(run.loot).map(dropCard).join('')}
      ${run.prize.first ? `<p class="tower-power">${tr(`Unlocked: ${tierName(next)} · ${mood(next)}`,`Desbloqueaste: ${tierName(next)} · ${mood(next)}`)}${run.tier === 0 && World.dungeonIndex(run.dungeon) < World.dungeons.length - 1 ? ` + ${escapeHtml(say([places[World.dungeons[World.dungeonIndex(run.dungeon) + 1].id].en, places[World.dungeons[World.dungeonIndex(run.dungeon) + 1].id].es]))}` : ''}</p>` : ''}
      ${run.prize.first ? `<div class="tower-joined">${beastMark(run.dungeon)}<p><strong>${run.tier ? tr(`${place.boss[1]} grew stronger`,`${place.boss[1]} se hizo más fuerte`) : tr(`${place.boss[1]} wants to join you`,`${place.boss[1]} quiere acompañarte`)}</strong> ${escapeHtml(allyLine(run.dungeon, Math.min(3, next)))}</p>${profile.ally === run.dungeon ? '' : `<button type="button" class="button-secondary" data-tower-ally="${run.dungeon}">${tr('Take it with me','Llevarlo conmigo')}</button>`}</div>` : ''}
      ${run.prize.first && World.dungeons.every(dungeon => World.cleared(profile, dungeon.id) > run.tier) ? `<p class="tower-power">🎉 ${tr(`You cleared all 10 dungeons on ${tierName(run.tier)}!`,`¡Completaste los 10 calabozos en ${tierName(run.tier)}!`)}</p>` : ''}
      <button type="button" class="button-primary" data-tower="camp">${tr('To the map','Al mapa')} →</button>${run.stats.missed.length ? `<button type="button" class="button-secondary" data-tower="review">${tr('Practise what I missed','Repasar lo que fallé')}</button>` : ''}</div>${run.stats.gained.length ? `<h3>★ ${tr('Mastered in this run','Dominados en esta partida')}</h3>${chips(run.stats.gained)}` : ''}${run.stats.missed.length ? `<h3>${tr('They will come back','Van a volver')}</h3>${chips(run.stats.missed.slice(-8).reverse())}` : ''}`);
    if (arrived) petals();
    beep('level');
  }
  function rewardScreen() {
    const titles = {boss:tr('Boss defeated!','¡Venciste al jefe!'), rival:tr('Rival defeated!','¡Venciste a tu rival!'), elite:tr('Tough enemy defeated!','¡Venciste al enemigo difícil!'), chest:tr('Chest open!','¡Cofre abierto!'), shrine:tr('The shrine answers','El santuario responde')};
    show('reward', `<div class="tower-center"><h2>${titles[run.cleared] || tr('Victory!','¡Victoria!')}</h2>${practised()}${levelBar(Engine.levelInfo(profile.xp))}${run.cleared === 'shrine' ? '' : lootHtml()}<p>${tr('Choose an upgrade for this run.','Elegí una mejora para esta partida.')}</p><div class="tower-cards">${run.offer.map(id => { const info = relicInfo[id], entry = Engine.relics[id], have = run.relics[id] || 0; return `<button type="button" class="tower-card rarity-${entry.rarity}" data-tower-relic="${id}">${cap(info[0])}<span><small>${say(rarities[entry.rarity])}${have ? ` · ${tr('you have','tenés')} ${have}` : ''}</small><strong>${escapeHtml(info[1])} · ${escapeHtml(say(info[2]))}</strong><span>${escapeHtml(relicText(id))}</span></span></button>`; }).join('')}</div><button type="button" class="button-secondary" data-tower="reroll"${engine.rerollCost(run) > profile.dust ? ' disabled' : ''}>↻ ${tr('See other options','Ver otras opciones')} · ${engine.rerollCost(run) ? `◈ ${engine.rerollCost(run)} (${tr('you have','tenés')} ${profile.dust})` : tr('free','gratis')}</button></div>`);
  }
  const doorInfo = {
    fight:['戦',['Fight','Pelea'],['Normal enemies and one upgrade.','Enemigos comunes y una mejora.']],
    elite:['強',['Tough enemy','Enemigo difícil'],['Better chance of a rare upgrade.','Más chances de una mejora rara.']],
    rival:['敵',['Rival','Rival'],['','']],
    rest:['茶',['Rest','Descanso'],['Recover part of your health.','Recuperás parte de tu vida.']],
    chest:['箱',['Chest','Cofre'],['3 questions without danger. Get 2 right to open it.','3 preguntas sin peligro. Acertá 2 para abrirlo.']],
    shrine:['社',['Shrine','Santuario'],['Choose one of three blessings.','Elegís una de tres bendiciones.']],
    shop:['店',['Shop','Tienda'],['Upgrades and tea in exchange for fragments.','Mejoras y té a cambio de fragmentos.']],
    boss:['王',['Boss','Jefe'],['Your hardest characters together. Epic reward and healing.','Tus caracteres más difíciles, todos juntos. Premio épico y curación.']]
  };
  function doorsScreen() {
    const start = Engine.zoneOf(run.floor) * Engine.BOSS_EVERY + 1;
    const steps = run.floors ? Math.min(Engine.BOSS_EVERY, run.floors - start + 1) : Engine.BOSS_EVERY;
    const place = zone();
    const relicList = Object.entries(run.relics).filter(([, amount]) => amount);
    show('doors', `${art(run.dungeon || 'tower', run.tier, '', 'is-strip')}<div class="tower-map"><strong>${floorName(run.floor)}${run.floors ? tr(` of ${run.floors}`,` de ${run.floors}`) : ''} · ${say([place.en, place.es])}${run.dungeon ? ` · ${tierName(run.tier)}` : ''}</strong><ol>${Array.from({length:steps}, (_, index) => { const floor = start + index; return `<li class="${floor < run.floor ? 'is-done' : floor === run.floor ? 'is-now' : ''}"${floor === run.floor ? ' aria-current="step"' : ''}>${Engine.isBoss(run, floor) ? '♛' : floor}</li>`; }).join('')}</ol></div><span class="tower-bar is-hero is-wide"><i style="width:${run.hp / run.maxHp * 100}%"></i><b>♥ ${run.hp}/${run.maxHp}</b></span>
      <h2>${run.doors.length > 1 ? tr('Choose your path','Elegí tu camino') : tr('There is only one way up','Hay un solo camino')}</h2>
      <div class="tower-cards">${run.doors.map((door, index) => { const info = doorInfo[door.type]; const text = door.type === 'rival' ? tr(`${items.get(door.key).surface} beat you. Win to heal and get a better upgrade.`,`${items.get(door.key).surface} te ganó. Si lo vencés, te curás y elegís una mejora más fuerte.`) : say(info[2]); const boss = door.type === 'boss' && run.floors && !finalBoss() ? ` · ${tr('Guardian','Guardián')}` : door.type === 'boss' ? ` <span lang="ja">${place.boss[0]}</span> ${place.boss[1]}` : ''; return `<button type="button" class="tower-card door-${door.type}" data-tower-door="${index}">${cap(info[0])}<span><strong>${say(info[1])}${boss}</strong><span>${escapeHtml(door.type === 'boss' && run.floors && !finalBoss() ? tr('It guards the way down. Epic reward and healing.','Cuida el paso. Premio épico y curación.') : text)}</span></span></button>`; }).join('')}</div>
      <h3>${tr('Your current set','Tu tanda actual')}</h3><p class="tower-note">${tr('Three first-try wins master a character, and a new one joins.','Con tres aciertos a la primera dominás un carácter y entra uno nuevo.')}</p><ul class="tower-batch">${run.batch.map(key => { const item = items.get(key); return `<li><span class="${kit.glyphClass(item.surface)}" lang="ja">${escapeHtml(item.surface)}</span>${pips(key)}</li>`; }).join('')}</ul><p class="tower-note">${tr(`Waiting: ${run.queue.length} · ★ Mastered in this deck: ${run.learned.length}`,`En espera: ${run.queue.length} · ★ Dominados de este mazo: ${run.learned.length}`)}</p>
      ${relicList.length ? `<h3>${tr('Your upgrades','Tus mejoras')}</h3><ul class="tower-collection">${relicList.map(([id, amount]) => `<li>${relicTile(id, amount > 1 ? `<sub>${amount}</sub>` : '')}<span><strong>${escapeHtml(relicInfo[id][1])} · ${escapeHtml(say(relicInfo[id][2]))}</strong><small>${escapeHtml(relicText(id))}</small></span></li>`).join('')}</ul>` : ''}`);
  }
  function overScreen() {
    const stats = run.stats;
    const before = Engine.levelInfo(stats.startXp || 0), after = Engine.levelInfo(profile.xp);
    const total = stats.right + stats.wrong;
    kit.writeStore('tower', null);
    show('over', `<div class="tower-center"><h2>${tr('The climb ends here','Hasta acá llegaste')}</h2><p class="tower-score">${floorName(run.top)}${run.floors ? `/${run.floors}` : ''}</p><p>${run.floors ? escapeHtml(placeName(run)) : run.top >= profile.best ? tr('Your best climb!','¡Tu mejor subida!') : `${tr('Best','Récord')}: ${floorName(profile.best)}`}</p><p class="tower-note">${tr('You keep your level and every item you found.','Conservás tu nivel y todos los objetos que encontraste.')}</p>${levelBar(after)}<p>+${profile.xp - (stats.startXp || 0)} XP${after.level > before.level ? ` · ${tr('Level','Nivel')} ${before.level} → ${after.level}` : ''}</p>
      <div class="tower-stats"><div><b>${total ? Math.round(stats.right / total * 100) : 0}%</b><span>${stats.right}/${total} ${tr('correct','aciertos')}</span></div><div><b>${stats.kills}</b><span>${tr('Defeated','Vencidos')}</span></div><div><b>×${stats.best}</b><span>${tr('Best streak','Mejor racha')}</span></div></div>
      <button type="button" class="button-primary" data-tower="again">${tr('Try again','Intentar de nuevo')} →</button>${stats.missed.length ? `<button type="button" class="button-secondary" data-tower="review">${tr('Practise what I missed','Repasar lo que fallé')}</button>` : ''}<button type="button" class="button-secondary" data-tower="camp">${tr('To the map','Al mapa')}</button></div>${drops(run.found).length ? `<h3>${tr('Items found','Objetos encontrados')}</h3><div class="tower-cards">${drops(run.found).map(dropCard).join('')}</div>` : ''}
      ${stats.gained.length ? `<h3>★ ${tr('Mastered in this run','Dominados en esta partida')}</h3>${chips(stats.gained)}` : ''}${stats.missed.length ? `<h3>${tr('They will come back','Van a volver')}</h3>${chips(stats.missed.slice(-8).reverse())}` : ''}`);
  }

  const keepPlace = (draw, focus) => { const top = stage.firstElementChild.scrollTop; draw(); stage.firstElementChild.scrollTop = top; if (focus) stage.querySelector(focus)?.focus({preventScroll:true}); };
  function redraw() {
    if (view.screen === 'camp') { const sub = view.sub; if (sub?.place) placeSheet(sub.place); else if (sub?.prize) prizeSheet(sub.prize); else if (sub?.char) charSheet(sub.char); else camp(); }
    else if (view.screen === 'over') overScreen();
    else render();
  }
  async function exportBackup() {
    const data = JSON.stringify({type:'ktf-tower-backup', version:1, exportedAt:new Date().toISOString(), progress:kit.memory(), profile, run:storedRun()});
    const name = `kana-tower-${new Date().toISOString().slice(0, 10)}.json`;
    try {
      const file = new File([data], name, {type:'application/json'});
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({files:[file]})) { await navigator.share({files:[file]}); return; }
    } catch (error) { if (error.name === 'AbortError') return; }
    const url = URL.createObjectURL(new Blob([data], {type:'application/json'})), link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    toast(tr('Backup saved.','Copia guardada.'));
  }
  function importBackup() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        const valid = value => value && typeof value === 'object' && !Array.isArray(value);
        if (data?.type !== 'ktf-tower-backup' || data.version !== 1 || !valid(data.progress) || !valid(data.profile)) throw new Error('Invalid backup');
        const whole = value => Math.max(0, Math.floor(Number(value)) || 0);
        const progress = Object.fromEntries(Object.entries(data.progress).filter(([, row]) => valid(row)).map(([key, row]) => [key, {seen:whole(row.seen), right:whole(row.right), wrong:whole(row.wrong), streak:whole(row.streak), ...(row.at ? {at:whole(row.at)} : {})}]));
        const next = World.profileOf(data.profile);
        if (!view || !confirm(tr(`This backup is level ${Engine.levelInfo(next.xp).level} with ${Object.keys(progress).length} characters. It replaces what you have now. Continue?`,`Esta copia es de nivel ${Engine.levelInfo(next.xp).level} con ${Object.keys(progress).length} caracteres. Reemplaza lo que tenés ahora. ¿Seguir?`))) return;
        kit.writeStore('progress', progress);
        kit.loadMemory();
        kit.writeStore('tower-profile', next);
        kit.writeStore('tower', data.run?.v === 2 ? data.run : null);
        profile = loadProfile();
        run = null;
        gear = World.gearOf(profile);
        camp();
        toast(tr('Backup restored.','Copia restaurada.'));
      } catch (_) { toast(tr('That file is not a tower backup.','Ese archivo no es una copia de la torre.')); }
    });
    input.click();
  }
  function command(name) {
    if (['fast','voice'].includes(name)) { profile[name] = !profile[name]; saveProfile(); keepPlace(redraw, `[data-tower=${name}]`); if (name === 'voice' && profile.voice) speak({surface:'よろしく', readings:[]}); return; }
    if (name === 'shade') { toggleShade(); keepPlace(redraw, '[data-tower=shade]'); return; }
    if (name === 'allies') { choosing = !choosing && Boolean(profile.ally); keepPlace(camp, '[data-tower=allies]'); return; }
    if (name === 'dojo') { openDojo(); return; }
    if (name === 'dojohard') { openDojo(albumDeck().map(item => item.key)); return; }
    if (name === 'review') { const missed = [...run.stats.missed].reverse(); kit.writeStore('tower', null); openDojo(missed); return; }
    if (name === 'learn') { openDojo(null, true); return; }
    if (name === 'met') { dojo.news++; kit.stat(view.meets).seen++; kit.saveMemory(); window.KTFStudyClock?.onGuided({id:'feed:' + view.meets, kana:items.get(view.meets).surface}, 'review'); nextDojo(); return; }
    if (name === 'more') { shown += 120; keepPlace(camp); return; }
    if (name === 'closeprize') { stage.querySelector('.tower-prize').close(); return; }
    if (name === 'claimall') { const result = World.claimAll(profile, masteredTotal()); if (result) { gear = World.gearOf(profile); saveProfile(); beep('level'); prizeSheet(result); } return; }
    if (name === 'best') { changeGear(() => World.equipBest(profile)); return; }
    if (name === 'export') { exportBackup(); return; }
    if (name === 'import') { importBackup(); return; }
    if (name === 'leave') { if (engine.leave(run)) { saveRun(); render(); } return; }
    if (name === 'reroll') { const cost = engine.rerollCost(run); if (cost > profile.dust || !engine.reroll(run)) return; profile.dust -= cost; saveProfile(); saveRun(); keepPlace(render); return; }
    if (name === 'continue') resume();
    else if (name === 'deck') kit.toSetup();
    else if (name === 'again') newRun(run.dungeon || 'tower', run.dungeon ? run.tier : 1);
    else if (name === 'camp') { if (run?.screen === 'clear') kit.writeStore('tower', null); camp(); }
    else if (name === 'classic' || name === 'endless') { profile.endless = name === 'endless'; saveProfile(); keepPlace(redraw, `[data-tower=${name}]`); }
    else if (name === 'sound') { profile.sound = !profile.sound; saveProfile(); keepPlace(redraw, '[data-tower=sound]'); beep('win'); }
    else if (name === 'meltall') {
      const spare = profile.bag.filter(item => !isWorn(item) && item.rarity < 2);
      if (!confirm(tr(`Melt ${spare.length} items?`,`¿Fundir ${spare.length} objetos?`))) return;
      const total = spare.reduce((sum, item) => sum + World.melt(profile, item.id), 0);
      saveProfile();
      keepPlace(camp);
      toast(`+${total} ◈`);
    } else if (name === 'fight') meetAll();
    else if (name === 'next') view.after?.();
  }
  function changeGear(change) {
    if (!change()) return;
    tuneGear();
    saveProfile();
    if (run && !['over','clear'].includes(run.screen)) saveRun();
    keepPlace(redraw);
  }
  function choose(index) {
    if (!view?.q?.options || view.busy || performance.now() < view.ready || !view.q.options[index]) return;
    if (view.screen === 'fight') answerFight(index);
    else if (view.screen === 'chest') answerChest(index);
    else if (view.screen === 'dojo') answerDojo(index);
  }
  stage.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled || !view) return;
    const data = button.dataset;
    if (data.feedOption !== undefined) choose(Number(data.feedOption));
    else if (data.towerTile !== undefined) pickTile(Number(data.towerTile));
    else if (data.towerSay !== undefined) speak(items.get(data.towerSay) || kit.deckFrom(kit.chosen()).find(item => item.key === data.towerSay));
    else if (data.towerAction) chooseAction(data.towerAction);
    else if (data.towerTarget !== undefined) {
      if (view.screen !== 'fight' || view.busy || view.q) return;
      run.fight.target = Number(data.towerTarget);
      saveRun();
      paintFight();
      actionsPanel();
      view.ready = 0;
    } else if (performance.now() < view.ready) return;
    else if (data.towerTab) { tab = data.towerTab; choosing = false; camp(); stage.querySelector(`[data-tower-tab=${tab}]`).focus({preventScroll:true}); }
    else if (data.towerDungeon) placeSheet(data.towerDungeon);
    else if (data.towerStart) newRun(data.towerStart, Number(data.value));
    else if (data.towerItem) { picked = Number(data.towerItem); keepPlace(camp, `[data-tower-item="${picked}"]`); stage.querySelector('.tower-detail').scrollIntoView({block:'nearest'}); }
    else if (data.towerWear) changeGear(() => World.wear(profile, Number(data.towerWear)));
    else if (data.towerForge) { changeGear(() => World.forge(profile, Number(data.towerForge))); beep('strong'); }
    else if (data.towerMelt) { const amount = World.melt(profile, Number(data.towerMelt)); if (amount) { saveProfile(); keepPlace(camp); toast(`+${amount} ◈`); } }
    else if (data.towerGoal) { const result = World.claim(profile, data.towerGoal, masteredTotal()); if (result) { gear = World.gearOf(profile); saveProfile(); beep('level'); prizeSheet(result); } }
    else if (data.towerErrand) { const result = World.finish(profile, data.towerErrand); if (result) { gear = World.gearOf(profile); saveProfile(); beep('level'); if (result.item) prizeSheet(result); else { keepPlace(camp); toast(`+${result.dust} ◈`); } } }
    else if (data.towerAlly) { choosing = true; changeGear(() => { profile.ally = profile.ally === data.towerAlly ? null : data.towerAlly; return true; }); }
    else if (data.towerFilter) { filter = data.towerFilter; shown = 60; keepPlace(camp, `[data-tower-filter=${filter}]`); }
    else if (data.towerChar !== undefined) charSheet(data.towerChar);
    else if (data.towerBuy !== undefined) { const paid = engine.buy(run, Number(data.towerBuy), profile.dust); if (paid) { profile.dust -= paid; saveProfile(); saveRun(); beep('guard'); keepPlace(render); } }
    else if (data.towerWish) { if (engine.pray(run, data.towerWish)) { beep('level'); saveRun(); render(); } }
    else if (data.towerRelic) { if (engine.takeRelic(run, data.towerRelic)) { settle([], null); render(); if (!run.floors && run.floor > 1 && run.floor % Engine.BOSS_EVERY === 1) toast(tr(`New zone: ${zone().en}`,`Zona nueva: ${zone().es}`)); } }
    else if (data.towerDoor !== undefined) {
      const result = engine.openDoor(run, Number(data.towerDoor));
      if (!result) return;
      settle([], null);
      render();
      if (result.heal !== undefined) toast(tr(`You rested: +${result.heal} health.`,`Descansaste: +${result.heal} de vida.`));
    } else if (data.tower) command(data.tower);
  });
  $('towerShade').addEventListener('click', () => { if (!view) return; toggleShade(); if (view.screen === 'camp' && tab === 'guide' && !view.sub) keepPlace(camp); });
  window.KTFTower = {
    open() { run = null; profile = loadProfile(); gear = World.gearOf(profile); tab = 'explore'; filter = 'all'; shown = 60; picked = null; choosing = false; dojo = null; dialog.querySelector('.feed-brand').textContent = '塔'; paintShade(); try { speechSynthesis.getVoices(); } catch (_) {} camp(); saveProfile(); },
    stop() { view = null; run = null; dojo = null; delete dialog.dataset.shade; $('towerShade').hidden = true; dialog.querySelector('.feed-brand').textContent = 'あ✦'; try { speechSynthesis.cancel(); } catch (_) {} stage.replaceChildren(); },
    back() { if (!view || view.screen === 'camp' && !view.sub) return false; if (run?.screen === 'clear') kit.writeStore('tower', null); camp(); return true; },
    hasRun:() => Boolean(storedRun()),
    summary() {
      const stored = storedRun(), info = Engine.levelInfo(loadProfile().xp);
      return stored ? tr(`Run in progress: ${placeName(stored)}, floor ${stored.floor}. You are level ${info.level}.`,`Partida en curso: ${placeName(stored)}, piso ${stored.floor}. Sos nivel ${info.level}.`) : tr('Dungeons, bosses and loot. You fight by answering, with no clock, and it saves every turn.','Calabozos, jefes y objetos. Peleás respondiendo, sin reloj, y se guarda en cada turno.');
    },
    key(event) {
      if (event.key === 'Backspace' && view?.q?.mode === 'puzzle') { event.preventDefault(); pickTile(-1); return; }
      if (!/^[1-9]$/.test(event.key) || !view) return;
      const index = Number(event.key) - 1;
      if (view.q?.mode === 'puzzle') pickTile(index);
      else if (view.q) choose(index);
      else if (view.screen === 'fight') { const action = ['attack','strong','guard','secret'][index]; if (action) chooseAction(action); }
      else stage.querySelectorAll('[data-tower-relic],[data-tower-door]')[index]?.click();
    }
  };
})();
