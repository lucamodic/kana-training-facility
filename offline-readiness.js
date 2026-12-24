"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const bridge = window.KTFBridge;
  const cloud = window.KTFCloud;
  const tr = (en, es) => bridge.getLanguage() === 'es' ? es : en;
  const modules = ['KTFRomaji','KTFMeaning','KTFStudyUI','KTFCloud','KTFLearning','KTFCustomCollection','KTFPacks','KTFGrammar','KTFGrammarData','KTFReview','KTFStudyClock','KTFFeed','KTFTowerEngine','KTFTowerWorld','KTFTowerKana','KTFTower'];
  let report = null;
  let checking = null;
  let preparing = false;
  function withTimeout(promise, ms, fallback) {
    return Promise.race([promise, new Promise(resolve => setTimeout(resolve, ms, fallback))]);
  }
  async function registration() {
    if (!('serviceWorker' in navigator) || !['https:','http:'].includes(location.protocol)) return null;
    try { return (await navigator.serviceWorker.getRegistration()) || null; } catch (_) { return null; }
  }
  async function askWorker(worker, type, ms) {
    if (!worker) return {error:'inactive'};
    return withTimeout(new Promise(resolve => {
      const channel = new MessageChannel();
      channel.port1.onmessage = event => resolve(event.data || {error:'empty'});
      worker.postMessage({type}, [channel.port2]);
    }), ms, {error:'timeout'});
  }
  function catalogReport() {
    const catalog = bridge.catalog || {};
    const counts = {
      hiragana: catalog.hiragana?.length || 0,
      katakana: catalog.katakana?.length || 0,
      kanji: catalog.kanji?.length || 0,
      words: bridge.words?.length || 0,
      travelKanji: bridge.travelKanji?.().length || 0,
      travelWords: bridge.travelWords?.().length || 0,
      grammar: window.KTFGrammarData?.lessons?.length || 0
    };
    return {counts, ok: Object.values(counts).every(value => value > 0)};
  }
  async function check() {
    if (checking) return checking;
    checking = (async () => {
      const reg = await registration();
      const worker = reg?.active || null;
      const shell = worker ? await askWorker(worker, 'OFFLINE_STATUS', 6000) : {error:'inactive'};
      const files = {ok: !shell.error && Array.isArray(shell.missing) && shell.missing.length === 0 && shell.total > 0,
        stored: shell.error ? 0 : shell.total - shell.missing.length, total: shell.total || 0, error: shell.error || '', waiting: Boolean(reg?.waiting)};
      const catalogs = catalogReport();
      const missingModules = modules.filter(name => !window[name]);
      const storage = await withTimeout(cloud.checkStorage(), 4000, {indexedDb:false, localStorage:false});
      let persisted = null;
      try { if (navigator.storage?.persisted) persisted = await navigator.storage.persisted(); } catch (_) {}
      const pending = await withTimeout(cloud.pendingCount(), 4000, null);
      const status = cloud.getStatus();
      report = {files, catalogs, modules:{ok:!missingModules.length, missing:missingModules},
        storage:{ok:storage.indexedDb && storage.localStorage, ...storage, persisted},
        pending, status, checkedAt:new Date()};
      report.ready = files.ok && catalogs.ok && report.modules.ok && report.storage.ok;
      render();
      return report;
    })().finally(() => { checking = null; });
    return checking;
  }
  function formatTime(value) {
    if (!value) return tr('Never','Nunca');
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return tr('Never','Nunca');
    return date.toLocaleString(bridge.getLanguage() === 'es' ? 'es' : 'en', {dateStyle:'medium', timeStyle:'short'});
  }
  function row(ok, label, detail) {
    const item = document.createElement('li');
    item.className = 'offline-readiness-row';
    item.dataset.state = ok === null ? 'info' : ok ? 'ok' : 'missing';
    const mark = document.createElement('span');
    mark.className = 'offline-readiness-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = ok === null ? '•' : ok ? '✓' : '✕';
    const text = document.createElement('span');
    const strong = document.createElement('strong');
    strong.textContent = label;
    const small = document.createElement('small');
    small.textContent = detail;
    text.append(strong, small);
    item.append(mark, text);
    return item;
  }
  function renderPill() {
    const pill = $('offlineText');
    if (!pill) return;
    const ready = Boolean(report?.ready);
    pill.closest('.offline-pill')?.setAttribute('data-ready', String(ready));
    if (!navigator.onLine) pill.textContent = ready ? tr('OFFLINE MODE · SAVED LOCALLY','MODO SIN CONEXIÓN · GUARDADO LOCAL') : tr('OFFLINE MODE','MODO SIN CONEXIÓN');
    else pill.textContent = ready ? tr('LOCAL SETTINGS · OFFLINE READY','AJUSTES LOCALES · LISTO SIN CONEXIÓN') : tr('LOCAL SETTINGS','AJUSTES LOCALES');
  }
  function render() {
    renderPill();
    const section = $('offlineReadiness');
    if (!section) return;
    $('offlineReadinessTitle').textContent = 'Offline Readiness';
    $('offlinePrepare').textContent = preparing ? tr('Preparing…','Preparando…') : 'Prepare for offline use';
    $('offlinePrepare').disabled = preparing;
    const badge = $('offlineReadinessBadge');
    const list = $('offlineReadinessList');
    if (!report) {
      badge.dataset.state = 'checking';
      badge.textContent = tr('Checking…','Verificando…');
      list.replaceChildren();
      return;
    }
    badge.dataset.state = report.ready ? 'ready' : 'missing';
    badge.textContent = report.ready ? 'Ready for offline use' : tr('Not ready yet','Todavía no está listo');
    const {files, catalogs, storage, status, pending} = report;
    const c = catalogs.counts;
    const filesDetail = files.error === 'inactive' || files.error === 'timeout'
      ? (files.waiting ? tr('An update is waiting. Apply it, then prepare again.','Hay una actualización pendiente. Aplicala y volvé a preparar.') : tr('The offline cache is not active yet.','La caché sin conexión todavía no está activa.'))
      : tr(`${files.stored}/${files.total} app files, icons and styles stored on this device`,`${files.stored}/${files.total} archivos, íconos y estilos guardados en este dispositivo`);
    const owner = status.owner;
    const accountDetail = owner === 'guest'
      ? tr('Studying as a guest: everything is saved on this device.','Estudiando sin cuenta: todo se guarda en este dispositivo.')
      : status.expired
        ? tr('Session expired. Offline study keeps working; sign in again later to sync.','La sesión expiró. Podés seguir estudiando sin conexión; volvé a iniciar sesión después para sincronizar.')
        : tr('Your account stays on this device. No sign-in is needed offline.','Tu cuenta queda recordada en este dispositivo. No hace falta iniciar sesión sin conexión.');
    const pendingDetail = pending === null ? tr('Could not read the local queue.','No se pudo leer la cola local.')
      : owner === 'guest' ? tr(`${pending} local changes (sign in to sync them)`,`${pending} cambios locales (iniciá sesión para sincronizarlos)`)
        : pending ? tr(`${pending} changes waiting to sync`,`${pending} cambios esperando sincronización`) : tr('Nothing waiting to sync','No hay cambios pendientes');
    list.replaceChildren(
      row(files.ok, tr('App files','Archivos de la app'), filesDetail),
      row(catalogs.ok, tr('Catalogs','Catálogos'), tr(`${c.hiragana} hiragana · ${c.katakana} katakana · ${c.kanji} kanji · ${c.words} words · ${c.grammar} grammar lessons · Travel Essentials: ${c.travelKanji} kanji, ${c.travelWords} words`,`${c.hiragana} hiragana · ${c.katakana} katakana · ${c.kanji} kanjis · ${c.words} palabras · ${c.grammar} lecciones de gramática · Travel Essentials: ${c.travelKanji} kanjis, ${c.travelWords} palabras`)),
      row(storage.ok && report.modules.ok, tr('Local progress storage','Almacenamiento local del progreso'), storage.ok && report.modules.ok
        ? tr('Selections, settings, custom sets, exams and mistakes are saved on this device.','Selecciones, ajustes, colecciones, exámenes y errores se guardan en este dispositivo.')
        : tr('Local storage is not available in this browser mode.','El almacenamiento local no está disponible en este modo del navegador.')),
      row(storage.persisted === null ? null : storage.persisted, tr('Protected storage','Almacenamiento protegido'), storage.persisted
        ? tr('The browser will not clear this data automatically.','El navegador no borrará estos datos automáticamente.')
        : tr('Installing the app and preparing it helps the browser keep its data.','Instalar la app y prepararla ayuda a que el navegador conserve los datos.')),
      row(null, tr('Account','Cuenta'), accountDetail),
      row(null, tr('Last sync','Última sincronización'), owner === 'guest' ? tr('Not signed in','Sin sesión iniciada') : formatTime(status.lastSync)),
      row(pending === 0 ? true : null, tr('Pending changes','Cambios pendientes'), pendingDetail),
      row(null, tr('Online-only features','Funciones que requieren Internet'), navigator.onLine
        ? tr('Google sign-in, sync and Manga Reader AI analysis need a connection.','El inicio de sesión con Google, la sincronización y el análisis con IA de Manga Reader requieren conexión.')
        : tr('Not available offline: sign-in, sync and Manga Reader AI analysis.','No disponibles sin conexión: inicio de sesión, sincronización y análisis con IA de Manga Reader.'))
    );
  }
  function note(message) {
    const element = $('offlineReadinessNote');
    element.textContent = message;
    element.hidden = !message;
  }
  async function prepare() {
    if (preparing) return;
    if (!navigator.onLine) { note(tr('Connect to the internet to prepare offline files.','Conectate a Internet para preparar los archivos sin conexión.')); return; }
    preparing = true; note(''); render();
    try {
      try { if (navigator.storage?.persist) await navigator.storage.persist(); } catch (_) {}
      let reg = await registration();
      if (!reg && 'serviceWorker' in navigator) reg = await withTimeout(navigator.serviceWorker.ready, 8000, null);
      if (!reg?.active) throw new Error(tr('The offline cache is not available in this browser.','La caché sin conexión no está disponible en este navegador.'));
      if (reg.waiting) throw new Error(tr('An update is waiting. Tap “Update now”, then prepare again.','Hay una actualización pendiente. Tocá «Actualizar ahora» y volvé a preparar.'));
      const result = await askWorker(reg.active, 'PREPARE_OFFLINE', 60000);
      if (result.error) throw new Error(result.error === 'timeout' ? tr('The offline cache did not answer. Reload the app and try again.','La caché sin conexión no respondió. Recargá la app y probá de nuevo.') : result.error);
      if (cloud.getStatus().user && navigator.onLine) await withTimeout(cloud.sync(), 30000, null);
      const checked = await check();
      const failed = result.failed?.length || 0;
      note(checked.ready
        ? tr('All essential resources are stored on this device.','Todos los recursos esenciales están guardados en este dispositivo.')
        : failed ? tr(`${failed} files could not be downloaded. Check your connection and try again.`,`No se pudieron descargar ${failed} archivos. Revisá la conexión y probá de nuevo.`)
          : tr('Some checks did not pass. Review the list above.','Algunas verificaciones no pasaron. Revisá la lista.'));
    } catch (error) {
      note(error.message || String(error));
      await check().catch(() => {});
    } finally {
      preparing = false;
      render();
    }
  }
  function attach() {
    $('offlinePrepare').addEventListener('click', prepare);
    new MutationObserver(() => { if ($('progressDialog').open) { note(''); check().catch(() => {}); } }).observe($('progressDialog'), {attributes:true, attributeFilter:['open']});
    document.addEventListener('ktf:languagechange', render);
    window.addEventListener('online', () => check().catch(() => {}));
    window.addEventListener('offline', () => check().catch(() => {}));
    cloud.subscribe(() => { if ($('progressDialog').open) check().catch(() => {}); else renderPill(); });
    navigator.serviceWorker?.addEventListener?.('controllerchange', () => check().catch(() => {}));
    render();
    setTimeout(async () => {
      if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) { try { await navigator.storage?.persist?.(); } catch (_) {} }
      check().catch(() => {});
    }, 1500);
  }
  window.KTFOfflineReadiness = {check, prepare, getReport: () => report};
  attach();
})();
