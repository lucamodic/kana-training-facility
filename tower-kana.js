"use strict";
(root => {
  const rows = {
    '':'あいうえお', k:'かきくけこ', g:'がぎぐげご', s:'さ?すせそ', z:'ざ?ずぜぞ', t:'た??てと', d:'だ??でど', n:'なにぬねの', h:'はひ?へほ', b:'ばびぶべぼ', p:'ぱぴぷぺぽ', m:'まみむめも', y:'や?ゆ?よ', r:'らりるれろ', w:'わ???を'
  };
  const table = {shi:'し', si:'し', chi:'ち', ti:'ち', tsu:'つ', tu:'つ', fu:'ふ', hu:'ふ', ji:'じ', zi:'じ', fa:'ふぁ', fi:'ふぃ', fe:'ふぇ', fo:'ふぉ', she:'しぇ', che:'ちぇ', je:'じぇ', "n'":'ん'};
  for (const [start, line] of Object.entries(rows)) [...line].forEach((kana, index) => { if (kana !== '?') table[start + 'aiueo'[index]] = kana; });
  for (const [start, kana] of Object.entries({ky:'き', gy:'ぎ', sh:'し', ch:'ち', j:'じ', ny:'に', hy:'ひ', by:'び', py:'ぴ', my:'み', ry:'り'})) for (const [vowel, small] of [['a','ゃ'],['u','ゅ'],['o','ょ']]) table[start + vowel] = kana + small;
  const particles = {wa:'は', o:'を', wo:'を', e:'へ'};
  const split = {禁煙:"kin'en", 店員:"ten'in", 全員:"zen'in", 千円:"sen'en", 本屋:'honya', 単位:"tan'i", 原因:"gen'in"};
  const voiced = {続く:'つづく', 三日月:'みかづき', 気付く:'きづく', 近付く:'ちかづく', 片付ける:'かたづける', 小包:'こづつみ', 手作り:'てづくり', 鼻血:'はなぢ', 縮む:'ちぢむ', 続き:'つづき'};
  const toHiragana = text => String(text).replace(/[ァ-ヶ]/g, character => String.fromCharCode(character.charCodeAt(0) - 96));
  const isKana = text => /^[ぁ-ゖァ-ヺー\s・〜、。！？!?]+$/.test(text);

  function syllables(word) {
    const parts = [];
    let rest = word;
    while (rest) {
      if (/^([kstpgdbzjcfhmr])\1/.test(rest) || rest.startsWith('tch')) { parts.push({romaji:rest[0], kana:'っ'}); rest = rest.slice(1); continue; }
      const size = [3,2,1].find(length => table[rest.slice(0, length)] && rest.length >= length);
      if (size) { parts.push({romaji:rest.slice(0, size), kana:table[rest.slice(0, size)]}); rest = rest.slice(size); continue; }
      if (rest[0] === 'n') { parts.push({romaji:'n', kana:'ん'}); rest = rest.slice(1); continue; }
      return null;
    }
    return parts;
  }
  function fits(surface, kana) {
    const pattern = toHiragana(surface).replace(/[\s・〜、。！？!?]/g, '').split('').map(character => /[ぁ-ゖ]/.test(character) ? character : character === 'ー' ? '[あいうえお]' : '.*').join('');
    return new RegExp(`^${pattern}$`).test(kana);
  }
  function words(surface, reading) {
    const text = (split[surface] || String(reading)).normalize('NFKC').toLowerCase().replace(/([^n])'/g, '$1').trim();
    const list = text.split(/[\s-]+/).map(word => ({romaji:word, parts:syllables(word)}));
    if (list.some(word => !word.parts)) return null;
    return list.map(word => { const single = list.length > 1 && particles[word.romaji]; return single ? {...word, parts:[{romaji:word.romaji, kana:single}]} : word; });
  }
  function kanaOf(surface, reading, trusted = true) {
    if (voiced[surface]) return voiced[surface];
    const known = split[surface];
    if (!known && (/[aeiou]n[aeiouy]/.test(reading) || /zu/.test(reading)) && !trusted) return null;
    const list = words(surface, reading);
    if (!list) return null;
    const kana = list.flatMap(word => word.parts).map(part => part.kana).join('');
    return isKana(surface) || fits(surface, kana) ? kana : null;
  }
  function chunk(list, limit) {
    const size = Math.ceil(list.length / limit);
    return size < 2 ? list : Array.from({length:Math.ceil(list.length / size)}, (_, index) => list.slice(index * size, index * size + size).join(''));
  }
  function puzzle(surface, reading, {trusted = true, kana:given = '', random = Math.random} = {}) {
    const written = !isKana(surface);
    const own = written && given && isKana(given) ? toHiragana(given).replace(/[\s・〜、。！？!?]/g, '') : '';
    const kana = written ? own || kanaOf(surface, reading, trusted) : null;
    const list = written && !kana ? null : words(surface, reading);
    const field = kana ? 'kana' : 'romaji';
    let answer;
    if (kana && (own || voiced[surface])) answer = [...kana.match(/.[ゃゅょぁぃぇぉ]?/g)];
    else if (list && list.length > 2) answer = list.map(word => word.parts.map(part => part[field]).join(''));
    else if (list) answer = list.flatMap(word => word.parts).map(part => part[field]);
    else answer = [...String(reading).replace(/\s+/g, '')];
    answer = chunk(answer, 7);
    if (!answer.length || answer.some(part => !part)) return null;
    const pool = kana ? [...'あいうえおかきくけこがぎごさしすそじただちつてとではひほばぶまみむもやゆよらりるれろわん','しょ','しゅ','きょ','じょ'] : list ? ['ka','ki','ku','ko','ga','sa','shi','su','ta','chi','tsu','to','na','ni','no','ha','hi','ma','mi','mo','ya','yo','ra','ri','ru','re','n'] : [...'aeioukstnhmr'];
    const wide = answer.some(part => [...part].length > 3) || answer.length > 5;
    const wanted = Math.min(8, Math.max(wide ? answer.length + 1 : 6, answer.length + 2));
    const tiles = [...answer];
    for (let guard = 0; tiles.length < wanted && guard < 200; guard++) { const extra = pool[Math.floor(random() * pool.length)]; if (!tiles.includes(extra)) tiles.push(extra); }
    for (let i = tiles.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [tiles[i], tiles[j]] = [tiles[j], tiles[i]]; }
    return {answer, tiles, script:kana ? 'kana' : 'romaji'};
  }
  root.KTFTowerKana = {kanaOf, puzzle, isKana, toHiragana};
})(typeof window === 'undefined' ? globalThis : window);
