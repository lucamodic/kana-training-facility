"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const bridge = window.KTFBridge;
  const custom = window.KTFCustomCollection;
  const cloud = window.KTFCloud;
  const packs = window.KTFPacks;
  const tr = (en, es) => bridge.getLanguage() === 'es' ? es : en;
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const split = value => String(value || '').split(/[;,/|、，；]/).map(part => part.trim()).filter(Boolean);
  const plain = value => String(value || '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  const surfaceKey = value => String(value || '').normalize('NFKC').trim();
  const shuffle = list => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
    return copy;
  };
  const owner = () => cloud.getStatus().owner || 'guest';
  const storageKey = name => `ktf-feed-${name}-v1:${encodeURIComponent(owner())}`;
  const readStore = (name, fallback) => { try { return JSON.parse(localStorage.getItem(storageKey(name))) ?? fallback; } catch (_) { return fallback; } };
  const writeStore = (name, value) => { try { localStorage.setItem(storageKey(name), JSON.stringify(value)); } catch (_) {} };
  const scripts = ['hiragana','katakana','kanji'];
  const gaps = [3,5,12,30,60];
  const maxSlides = 60;
  let memory = {};
  let chosen = new Set();
  let deck = [];
  let play = null;

  const mainItem = item => ({key:surfaceKey(item.kana), surface:item.kana, group:item.kind === 'word' ? 'word' : item.script, custom:false,
    readings:[...(item.readings || item.answers || [])], meanings:item.kind === 'word' ? [...bridge.wordMeanings(item)] : split(bridge.itemMeaning(item)), note:'', main:item});
  const customItem = item => ({key:surfaceKey(item.surface), surface:item.surface, group:item.kind === 'word' ? 'word' : 'kanji', custom:true,
    readings:split(item.romaji), meanings:split(item.meaning), note:item.notes || '', source:item});
  function fromSelection(selection) {
    const wanted = new Set(selection.custom || []);
    return [
      ...custom.getItems().filter(item => wanted.has(item.id)).map(customItem),
      ...scripts.flatMap(script => { const set = new Set(selection[script] || []); return bridge.catalog[script].filter(item => set.has(item.kana)).map(mainItem); })
    ];
  }
  function sources() {
    const travel = new Set(bridge.travelKanji());
    const list = [
      {id:'selection', name:tr('My current selection','Mi selección actual'), items:() => fromSelection({...bridge.getCharacterSelection(), custom:custom.getSelection()})},
      {id:'custom', name:tr('My whole Custom collection','Toda mi colección Custom'), items:() => custom.getItems().map(customItem)},
      {id:'travel-kanji', name:tr('Travel Essentials · kanji','Travel Essentials · kanjis'), items:() => bridge.catalog.kanji.filter(item => travel.has(item.kana)).map(mainItem)},
      {id:'travel-words', name:tr('Travel Essentials · words','Travel Essentials · palabras'), items:() => bridge.travelWords().map(mainItem)},
      ...packs.getPacks().map(pack => ({id:'pack:' + pack.id, name:pack.name, pack:true, items:() => fromSelection(packs.getSelection(pack.id) || {})}))
    ];
    return list.map(source => ({...source, items:source.items()}));
  }
  function combine(items) {
    const byKey = new Map();
    const duplicates = new Set();
    for (const item of items) {
      const existing = byKey.get(item.key);
      if (!existing) { byKey.set(item.key, item); continue; }
      if (existing.custom !== item.custom) duplicates.add(item.key);
      if (item.custom && !existing.custom) byKey.set(item.key, item);
    }
    const catalog = new Map([...bridge.words, ...bridge.catalog.kanji, ...bridge.catalog.katakana, ...bridge.catalog.hiragana].map(item => [surfaceKey(item.kana), item]));
    const usable = [...byKey.values()].map(item => {
      if (!item.custom || (item.readings.length && item.meanings.length) || !catalog.has(item.key)) return item;
      const main = mainItem(catalog.get(item.key));
      return {...item, main:main.main, readings:item.readings.length ? item.readings : main.readings, meanings:item.meanings.length ? item.meanings : main.meanings};
    }).filter(item => item.readings.length || item.meanings.length);
    return {items:usable, duplicates:[...duplicates]};
  }
  const stat = key => memory[key] || (memory[key] = {seen:0, right:0, wrong:0, streak:0});
  const saveMemory = () => writeStore('progress', memory);

  const overlaps = (a, b) => { const set = new Set(a.map(plain)); return b.some(value => set.has(plain(value))); };
  const meaningLabel = item => item.meanings.slice(0, 2).join(' · ');
  const readingLabel = item => item.readings.slice(0, 2).join(' · ');
  function question(item, {mode:wanted, size = 4, similar} = {}) {
    const modes = [];
    if (item.meanings.length) modes.push('meaning', 'meaning');
    if (item.readings.length) modes.push('reading');
    if (stat(item.key).streak > 0) modes.push('surface');
    const pool = [...shuffle(deck.filter(other => other.group === item.group)),
      ...shuffle(item.group === 'word' ? bridge.travelWords() : bridge.catalog[item.group]).map(mainItem),
      ...shuffle(deck.filter(other => other.group !== item.group))];
    if (similar) pool.sort((a, b) => similar(item, b) - similar(item, a));
    for (const mode of wanted ? [wanted] : shuffle(modes)) {
      const field = mode === 'reading' || (mode === 'surface' && !item.meanings.length) ? 'readings' : 'meanings';
      const label = mode === 'surface' ? other => other.surface : field === 'readings' ? readingLabel : meaningLabel;
      const options = [{label:label(item), correct:true}];
      const used = new Set([plain(options[0].label)]);
      for (const other of pool) {
        if (options.length === size) break;
        if (other.key === item.key || !other[field].length || overlaps(item[field], other[field])) continue;
        const text = label(other);
        if (used.has(plain(text))) continue;
        used.add(plain(text));
        options.push({label:text, correct:false});
      }
      if (options.length < 2) continue;
      const prompt = mode === 'surface' ? (field === 'readings' ? readingLabel(item) : meaningLabel(item)) : item.surface;
      const ask = mode === 'surface' ? tr('Which one is it?','¿Cuál es?') : mode === 'reading' ? tr('How do you read it?','¿Cómo se lee?') : tr('What does it mean?','¿Qué significa?');
      return {item, mode, type:field === 'readings' ? 'romaji' : 'meaning', prompt, ask, options:shuffle(options)};
    }
    return null;
  }
  function grade(q, correct, advance = true) {
    const row = stat(q.item.key);
    row.seen = Math.max(1, row.seen);
    row.at = Date.now();
    if (correct) { row.right++; if (advance) row.streak++; } else { row.wrong++; row.streak = 0; }
    saveMemory();
    play.answers++;
    if (correct) { play.combo++; play.right++; } else play.combo = 0;
    window.KTFStudyClock?.onAnswer({source:'review', kind:'review', item:{id:'feed:' + q.item.key, kana:q.item.surface}, correct});
    if (correct || play.mistakes.has(q.item.key)) return;
    play.mistakes.set(q.item.key, q.item);
    const own = q.item.source;
    if (own && (q.type === 'romaji' ? own.romaji : own.meaning)) window.KTFReview?.recordCustom(own, q.type, false);
    else if (q.item.main) window.KTFReview?.recordMain(q.item.main, q.type, false);
  }

  const glyphClass = text => { const size = [...text].length; return size <= 1 ? 'is-one' : size <= 3 ? 'is-few' : size <= 6 ? 'is-some' : 'is-many'; };
  const sourceTag = item => item.custom ? 'Custom' : item.group === 'word' ? tr('Word','Palabra') : item.group[0].toUpperCase() + item.group.slice(1);
  const details = item => `${item.readings.length ? `<p class="feed-reading">${escapeHtml(item.readings.join(' · '))}</p>` : ''}${item.meanings.length ? `<p class="feed-meaning">${escapeHtml(item.meanings.join(' · '))}</p>` : ''}`;
  function examples(item) {
    if (item.group !== 'kanji' || [...item.surface].length !== 1) return '';
    const found = [...bridge.words].filter(word => word.kana !== item.surface && word.kana.includes(item.surface)).sort((a, b) => Number(Boolean(b.travel)) - Number(Boolean(a.travel)) || a.kana.length - b.kana.length).slice(0, 3);
    return found.length ? `<ul class="feed-examples">${found.map(word => `<li><strong lang="ja">${escapeHtml(word.kana)}</strong><span>${escapeHtml(word.readings[0])} · ${escapeHtml(bridge.wordMeanings(word)[0])}</span></li>`).join('')}</ul>` : '';
  }
  const optionButtons = q => q.options.map((option, index) => `<button type="button" class="feed-option" data-feed-option="${index}"${q.mode === 'surface' ? ' lang="ja"' : ''}>${escapeHtml(option.label)}</button>`).join('');

  function nextSlide() {
    const n = play.count++;
    const last = play.lastKey;
    const byDue = [...play.due].filter(([key]) => key !== last).sort((a, b) => a[1] - b[1]);
    let key = byDue[0]?.[1] <= n ? byDue[0][0] : null;
    let introduce = false;
    if (!key) {
      const learning = byDue.filter(([entry]) => stat(entry).streak < 2).length;
      const first = n % 2 ? play.old : play.fresh, second = n % 2 ? play.fresh : play.old;
      if (learning < 6) key = first.shift() || second.shift() || null;
      if (key) introduce = !stat(key).seen;
      else key = byDue[0]?.[0] || last || deck[0].key;
    }
    play.due.delete(key);
    play.lastKey = key;
    const item = play.items.get(key);
    const q = introduce ? null : question(item);
    play.due.set(key, n + gaps[0]);
    return {n, item, q, answered:false, passed:false};
  }
  function slideHtml(slide) {
    const {item, q} = slide;
    const head = `<span class="feed-tag">${escapeHtml(sourceTag(item))}${q ? '' : ` · ${escapeHtml(stat(item.key).seen ? tr('REVIEW','REPASO') : tr('NEW','NUEVO'))}`}</span>`;
    if (!q) return `${head}<div class="feed-glyph ${glyphClass(item.surface)}" lang="ja">${escapeHtml(item.surface)}</div>${details(item)}${item.note ? `<p class="feed-note">${escapeHtml(item.note)}</p>` : ''}${examples(item)}`;
    return `${head}<p class="feed-ask">${escapeHtml(q.ask)}</p><div class="feed-glyph ${q.mode === 'surface' ? 'is-text' : glyphClass(q.prompt)}"${q.mode === 'surface' ? '' : ' lang="ja"'}>${escapeHtml(q.prompt)}</div><div class="feed-options">${optionButtons(q)}</div><div class="feed-answer" role="status"></div>`;
  }
  function appendSlide() {
    const slide = nextSlide();
    const element = document.createElement('article');
    element.className = `feed-slide tone-${slide.n % 4}`;
    element.innerHTML = `<div class="feed-card">${slideHtml(slide)}</div>`;
    slide.element = element;
    play.slides.push(slide);
    $('feedScroll').append(element);
  }
  const slideHeight = () => $('feedScroll').clientHeight || 1;
  function settle() {
    if (!play || play.mode !== 'feed') return;
    if (!play.slides.length) appendSlide();
    const scroll = $('feedScroll');
    const index = Math.min(play.slides.length - 1, Math.max(0, Math.round(scroll.scrollTop / slideHeight())));
    if (index !== play.index) {
      for (const slide of play.slides.slice(0, index)) if (slide.q && !slide.answered && !slide.passed) { slide.passed = true; play.due.set(slide.item.key, slide.n + 6); }
      play.index = index;
      markSeen();
    }
    while (play.slides.length < play.index + 3) appendSlide();
  }
  function trim() {
    if (!play || play.mode !== 'feed' || play.slides.length <= maxSlides || play.index < 30) return;
    const scroll = $('feedScroll');
    const remove = play.index - 10;
    const top = scroll.scrollTop - remove * slideHeight();
    for (const slide of play.slides.splice(0, remove)) slide.element.remove();
    play.index -= remove;
    if (play.target != null) play.target -= remove;
    scroll.scrollTo({top, behavior:'instant'});
  }
  function markSeen() {
    const slide = play.slides[play.index];
    if (!slide.q && !slide.passed) { slide.passed = true; stat(slide.item.key).seen++; saveMemory(); window.KTFStudyClock?.onGuided({id:'feed:' + slide.item.key, kana:slide.item.surface}, 'review'); }
    renderHud();
  }
  function move(step) {
    if (!play || play.mode !== 'feed') return;
    const target = Math.max(0, Math.min(play.slides.length - 1, play.index + step));
    const run = play;
    run.target = target;
    clearTimeout(run.retry);
    run.retry = setTimeout(() => {
      if (play !== run || run.target === null || run.index === run.target) return;
      $('feedScroll').scrollTo({top:run.target * slideHeight(), behavior:'instant'});
    }, 600);
    $('feedScroll').scrollTo({top:target * slideHeight(), behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  function answerSlide(slide, index) {
    if (!slide?.q || slide.answered) return;
    slide.answered = true;
    const correct = slide.q.options[index].correct;
    grade(slide.q, correct);
    play.due.set(slide.item.key, play.count + gaps[Math.min(gaps.length - 1, stat(slide.item.key).streak)]);
    paintOptions(slide.element, slide.q, index);
    slide.element.querySelector('.feed-answer').innerHTML = `<strong>${correct ? tr('Correct!','¡Bien!') : tr('Not quite. You will see it again soon.','Casi. Lo vas a volver a ver pronto.')}</strong><span lang="ja">${escapeHtml(slide.item.surface)}</span>${details(slide.item)}`;
    renderHud();
    const run = play;
    if (correct) setTimeout(() => { if (play === run && play.slides[play.index] === slide) move(1); }, 1100);
  }
  function paintOptions(root, q, index) {
    root.querySelectorAll('.feed-option').forEach((button, i) => {
      button.disabled = true;
      if (q.options[i].correct) button.classList.add('is-right');
      else if (i === index) button.classList.add('is-wrong');
    });
  }

  function rainNext() {
    const run = play;
    const score = run.right;
    const size = Math.min(run.pool.length, 8 + Math.floor(score / 4) * 2);
    const choices = run.pool.slice(0, size).filter(item => item.key !== run.lastKey);
    const ranked = shuffle(choices.length ? choices : run.pool.slice(0, 1)).sort((a, b) => stat(a.key).streak - stat(b.key).streak);
    const item = ranked[Math.floor(Math.random() * Math.min(5, ranked.length))];
    run.lastKey = item.key;
    run.q = question(item);
    if (!run.q) { endRain(); return; }
    run.locked = false;
    run.fall = 0;
    run.duration = Math.max(4000, 10000 - score * 150);
    const drop = $('rainDrop');
    drop.className = `rain-drop ${run.q.mode === 'surface' ? 'is-text' : glyphClass(run.q.prompt)}`;
    drop.textContent = run.q.prompt;
    drop.lang = run.q.mode === 'surface' ? bridge.getLanguage() : 'ja';
    drop.style.left = `${run.q.mode === 'surface' || [...run.q.prompt].length > 2 ? 50 : 22 + Math.random() * 56}%`;
    $('rainAsk').textContent = run.q.ask;
    $('rainOptions').innerHTML = optionButtons(run.q);
    $('rainFeedback').textContent = '';
    renderHud();
  }
  function rainFrame(now) {
    if (!play || play.mode !== 'rain' || play.over) return;
    const delta = Math.min(100, now - play.time);
    play.time = now;
    if (!play.locked && !document.hidden) {
      play.fall += delta / play.duration;
      const height = $('rainSky').clientHeight - $('rainDrop').offsetHeight;
      $('rainDrop').style.transform = `translate(-50%, ${Math.max(0, height) * Math.min(1, play.fall)}px)`;
      if (play.fall >= 1) answerRain(-1);
    }
    play.frame = requestAnimationFrame(rainFrame);
  }
  function answerRain(index) {
    const run = play;
    if (!run?.q || run.locked || run.over) return;
    run.locked = true;
    const correct = index >= 0 && run.q.options[index].correct;
    grade(run.q, correct);
    if (correct) run.score += 10 + Math.min(10, run.combo - 1);
    else run.lives--;
    paintOptions($('rainOptions'), run.q, index);
    $('rainDrop').classList.add(correct ? 'is-right' : 'is-wrong');
    const item = run.q.item;
    $('rainFeedback').textContent = correct ? tr('Correct!','¡Bien!') : `${item.surface} = ${[readingLabel(item), meaningLabel(item)].filter(Boolean).join(' · ')}`;
    renderHud();
    setTimeout(() => { if (play !== run) return; if (run.lives <= 0) endRain(); else rainNext(); }, correct ? 550 : 2400);
  }
  function endRain() {
    play.over = true;
    cancelAnimationFrame(play.frame);
    const best = Number(readStore('best', 0)) || 0;
    if (play.score > best) writeStore('best', play.score);
    const missed = [...play.mistakes.values()];
    $('rainGame').hidden = true;
    $('rainResult').hidden = false;
    $('rainResult').innerHTML = `<h2>${play.score > best ? tr('New best!','¡Nuevo récord!') : tr('Game over','Fin de la partida')}</h2><p class="rain-score">${play.score}</p><p>${tr('Best','Récord')}: ${Math.max(best, play.score)} · ${play.right}/${play.answers} ${tr('correct','correctas')}</p>${missed.length ? `<h3>${tr('To review','Para repasar')}</h3><ul class="feed-examples">${missed.map(item => `<li><strong lang="ja">${escapeHtml(item.surface)}</strong><span>${escapeHtml([readingLabel(item), meaningLabel(item)].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul>` : ''}<button type="button" class="button-primary" data-feed-start="rain">${tr('Play again','Jugar otra vez')}</button>`;
    $('rainResult').querySelector('button').focus({preventScroll:true});
  }

  function renderHud() {
    if (!play || play.mode === 'tower') return;
    const mastered = deck.filter(item => memory[item.key]?.streak >= 3).length;
    const seen = deck.filter(item => memory[item.key]?.seen).length;
    $('feedHud').textContent = play.mode === 'rain'
      ? `${'♥'.repeat(Math.max(0, play.lives))}${'♡'.repeat(3 - Math.max(0, play.lives))} · ${play.score} · ×${play.combo}`
      : `${tr('Seen','Vistos')} ${seen}/${deck.length} · ★ ${mastered} · ×${play.combo}`;
  }
  function renderSetup() {
    const list = sources();
    const available = new Set(list.filter(source => source.items.length).map(source => source.id));
    chosen = new Set([...chosen].filter(id => available.has(id)));
    const result = combine(list.filter(source => chosen.has(source.id)).flatMap(source => source.items));
    deck = result.items;
    $('feedTitle').textContent = tr('Swipe & play','Deslizá y jugá');
    $('feedIntro').textContent = tr('Choose what goes in. You can combine several. New material is shown with its answer first, then comes back as questions.','Elegí qué entra. Podés combinar varios. Lo nuevo aparece primero con la respuesta y después vuelve en forma de preguntas.');
    $('feedSources').innerHTML = list.map(source => `<label class="feed-source"><input type="checkbox" value="${escapeHtml(source.id)}"${chosen.has(source.id) ? ' checked' : ''}${source.items.length ? '' : ' disabled'}><span>${source.pack ? '▦ ' : ''}${escapeHtml(source.name)}</span><small>${source.items.length}</small></label>`).join('');
    const names = result.duplicates.slice(0, 12).join(' ') + (result.duplicates.length > 12 ? '…' : '');
    $('feedDuplicates').hidden = !result.duplicates.length;
    $('feedDuplicates').textContent = result.duplicates.length ? tr(`${result.duplicates.length} repeated: ${names}. Only your Custom version is kept.`,`${result.duplicates.length} repetidos: ${names}. Queda solo tu versión de Custom.`) : '';
    $('feedTotal').textContent = deck.length ? tr(`${deck.length} items ready`,`${deck.length} elementos listos`) : tr('Choose at least one source.','Elegí al menos un origen.');
    $('feedStart').textContent = tr('Swipe the feed →','Deslizar el feed →');
    $('rainStart').textContent = tr('Play Character Rain →','Jugar a Lluvia de caracteres →');
    $('rainHelp').textContent = tr(`Answer before it lands. You have 3 lives. Best: ${readStore('best', 0)}`,`Respondé antes de que toque el piso. Tenés 3 vidas. Récord: ${readStore('best', 0)}`);
    $('towerStart').textContent = tr('Enter the Kanji Tower →','Entrar a la Torre de los kanjis →');
    $('towerHelp').textContent = window.KTFTower.summary();
    $('feedStart').disabled = $('rainStart').disabled = !deck.length;
    $('towerStart').disabled = !deck.length && !window.KTFTower.hasRun();
    $('feedExit').setAttribute('aria-label', tr('Close','Cerrar'));
    $('feedPrev').setAttribute('aria-label', tr('Previous','Anterior'));
    $('feedNext').setAttribute('aria-label', tr('Next','Siguiente'));
  }
  function stopPlay() {
    if (!play) return;
    cancelAnimationFrame(play.frame);
    if (play.mode === 'tower') window.KTFTower.stop();
    window.KTFStudyClock?.onQuizFinish({source:'review', kind:'review', mode:play.mode});
    play = null;
    $('feedScroll').replaceChildren();
  }
  function showSetup() {
    stopPlay();
    for (const id of ['feedPlay','rainPlay','towerPlay','feedHud']) $(id).hidden = true;
    delete $('feedDialog').dataset.mode;
    $('feedSetup').hidden = false;
    renderSetup();
  }
  function start(mode) {
    if (!deck.length && !(mode === 'tower' && window.KTFTower.hasRun())) return;
    stopPlay();
    const seen = deck.filter(item => memory[item.key]?.seen), fresh = shuffle(deck.filter(item => !memory[item.key]?.seen));
    const old = shuffle(seen).sort((a, b) => stat(a.key).streak - stat(b.key).streak);
    play = {mode, combo:0, right:0, answers:0, mistakes:new Map(), count:0, lastKey:null, index:-1, slides:[], due:new Map(),
      items:new Map(deck.map(item => [item.key, item])), fresh:fresh.map(item => item.key), old:old.map(item => item.key),
      pool:[...old, ...fresh], target:null, retry:0, score:0, lives:3, time:performance.now(), over:false};
    window.KTFStudyClock?.onQuizStart({source:'review', kind:'review', mode});
    $('feedDialog').dataset.mode = mode;
    $('feedSetup').hidden = true;
    $('feedHud').hidden = false;
    $('feedPlay').hidden = mode !== 'feed';
    $('rainPlay').hidden = mode !== 'rain';
    $('towerPlay').hidden = mode !== 'tower';
    if (mode === 'tower') window.KTFTower.open();
    else if (mode === 'feed') {
      $('feedScroll').scrollTop = 0;
      settle();
      $('feedScroll').focus({preventScroll:true});
    } else {
      $('rainGame').hidden = false;
      $('rainResult').hidden = true;
      rainNext();
      if (play && !play.over) play.frame = requestAnimationFrame(rainFrame);
    }
  }
  async function open(packId = null) {
    if (!window.KTFNavigation.canLeave()) return;
    try { navigator.storage?.persist?.().catch(() => {}); } catch (_) {}
    await custom.refresh();
    memory = readStore('progress', {});
    const saved = readStore('sources', null);
    const selection = {...bridge.getCharacterSelection(), custom:custom.getSelection()};
    chosen = new Set(packId ? ['pack:' + packId] : Array.isArray(saved) && saved.length ? saved : Object.values(selection).some(values => values.length) ? ['selection'] : ['travel-kanji','travel-words']);
    if (!$('feedDialog').open) $('feedDialog').showModal();
    showSetup();
  }
  const exit = () => { if (play?.mode === 'tower' && window.KTFTower.back()) return; if (play) showSetup(); else $('feedDialog').close(); };

  const dialog = document.createElement('dialog');
  dialog.id = 'feedDialog';
  dialog.className = 'feed-dialog';
  dialog.setAttribute('aria-labelledby', 'feedTitle');
  dialog.innerHTML = `<div class="feed-shell"><header class="feed-bar"><span class="feed-brand" aria-hidden="true">あ✦</span><span id="feedHud" class="feed-hud" hidden></span><button type="button" class="mini-button" id="towerShade" hidden></button><button type="button" class="mini-button" id="feedExit">✕</button></header><section id="feedSetup" class="feed-setup"><h2 id="feedTitle"></h2><p id="feedIntro" class="subtle"></p><div id="feedSources" class="feed-sources"></div><p id="feedDuplicates" class="feed-duplicates" role="status" hidden></p><p id="feedTotal" class="feed-total" role="status"></p><button type="button" class="button-primary" id="towerStart" data-feed-start="tower"></button><p id="towerHelp" class="subtle"></p><button type="button" class="button-secondary" id="feedStart" data-feed-start="feed"></button><button type="button" class="button-secondary" id="rainStart" data-feed-start="rain"></button><p id="rainHelp" class="subtle"></p></section><section id="towerPlay" class="tower" hidden></section><section id="feedPlay" class="feed-play" hidden><div id="feedScroll" class="feed-scroll" tabindex="0"></div><div class="feed-nav"><button type="button" class="mini-button" id="feedPrev">↑</button><button type="button" class="mini-button" id="feedNext">↓</button></div></section><section id="rainPlay" class="rain-play" hidden><div id="rainGame" class="rain-game"><p id="rainAsk" class="feed-ask"></p><div id="rainSky" class="rain-sky"><div id="rainDrop" class="rain-drop"></div></div><p id="rainFeedback" class="rain-feedback" role="status"></p><div id="rainOptions" class="feed-options"></div></div><div id="rainResult" class="rain-result" hidden></div></section></div>`;
  document.body.append(dialog);
  $('feedSources').addEventListener('change', event => {
    if (event.target.checked) chosen.add(event.target.value); else chosen.delete(event.target.value);
    const value = event.target.value;
    writeStore('sources', [...chosen]);
    renderSetup();
    [...$('feedSources').querySelectorAll('input')].find(input => input.value === value)?.focus({preventScroll:true});
  });
  dialog.addEventListener('click', event => {
    const starter = event.target.closest('[data-feed-start]');
    if (starter) { start(starter.dataset.feedStart); return; }
    const option = event.target.closest('[data-feed-option]');
    if (!option || !play) return;
    if (play.mode === 'rain') answerRain(Number(option.dataset.feedOption));
    else answerSlide(play.slides.find(slide => slide.element.contains(option)), Number(option.dataset.feedOption));
  });
  let settleTimer;
  $('feedScroll').addEventListener('scroll', () => { settle(); clearTimeout(settleTimer); settleTimer = setTimeout(trim, 180); }, {passive:true});
  window.addEventListener('resize', () => { if (play?.mode === 'feed' && play.index >= 0) $('feedScroll').scrollTo({top:play.index * slideHeight(), behavior:'instant'}); });
  for (const type of ['touchstart','wheel']) $('feedScroll').addEventListener(type, () => { if (play) play.target = null; }, {passive:true});
  $('feedPrev').addEventListener('click', () => move(-1));
  $('feedNext').addEventListener('click', () => move(1));
  $('feedExit').addEventListener('click', exit);
  dialog.addEventListener('cancel', event => { if (event.target === dialog && play) { event.preventDefault(); exit(); } });
  dialog.addEventListener('close', event => { if (event.target === dialog) stopPlay(); });
  dialog.addEventListener('keydown', event => {
    if (!play || event.repeat) return;
    if (play.mode === 'tower') { window.KTFTower.key(event); return; }
    if (/^[1-4]$/.test(event.key)) {
      const index = Number(event.key) - 1;
      if (play.mode === 'rain') { if (play.q?.options[index]) answerRain(index); }
      else if (play.slides[play.index]?.q?.options[index]) answerSlide(play.slides[play.index], index);
    } else if (play.mode === 'feed' && ['ArrowDown','ArrowUp'].includes(event.key)) { event.preventDefault(); move(event.key === 'ArrowDown' ? 1 : -1); }
  });
  const label = () => {
    $('openFeedLabel').textContent = tr('Swipe & play','Deslizá y jugá');
    $('openFeedHelp').textContent = tr('Climb the Kanji Tower, swipe an endless feed or play Character Rain with your packs. Works offline.','Subí la Torre de los kanjis, deslizá un feed sin fin o jugá a Lluvia de caracteres con tus packs. Funciona sin conexión.');
  };
  $('openFeedButton').addEventListener('click', () => open());
  document.addEventListener('ktf:languagechange', label);
  label();
  window.KTFFeed = {open, combine, customItem, mainItem, kit:{tr, escapeHtml, shuffle, glyphClass, readingLabel, meaningLabel, examples, question, grade, optionButtons, paintOptions, readStore, writeStore, saveMemory, stat,
    memory:() => memory, loadMemory:() => { memory = readStore('progress', {}); }, deck:() => deck, setDeck:items => { deck = items; }, chosen:() => [...chosen], chosenNames:() => sources().filter(source => chosen.has(source.id)).map(source => source.name), toSetup:() => showSetup(),
    deckFrom:ids => combine(sources().filter(source => ids.includes(source.id)).flatMap(source => source.items)).items}};
})();
