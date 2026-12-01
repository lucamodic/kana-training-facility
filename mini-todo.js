"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const root = $('miniTodo');
  const packsApi = window.KTFPacks;
  if (!root || !packsApi) return;

  const cloud = window.KTFCloud;
  const POSITION_KEY = 'ktf-mini-todo-position-v1';
  const MINIMIZED_KEY = 'ktf-mini-todo-minimized-v1';
  const copy = {
    en: {
      title: 'MY MINI TO-DO', type: 'Task type', textType: 'Plain text', packType: 'Complete a pack',
      textLabel: 'What do you want to do?', textPlaceholder: 'e.g. Review particles', packLabel: 'Pack',
      count: 'Times', add: 'Add task', empty: 'Nothing here yet. Add one small next step.', noPacks: 'Create a pack first',
      needsText: 'Write a task first.', needsPack: 'Choose a pack first.', invalidCount: 'Choose between 1 and 99 times.',
      completePack: 'Complete {name}', loadPack: 'Load pack', missingPack: 'Pack no longer available',
      mark: 'Mark one completion for {name}', undo: 'Undo one completion', remove: 'Delete task',
      confirm: 'Delete “{name}”?', progress: '{done} of {total}', minimize: 'Minimize mini to-do',
      expand: 'Expand mini to-do', drag: 'Drag to move the mini to-do. Use arrow keys to adjust its position.'
    },
    es: {
      title: 'MI MINI TO-DO', type: 'Tipo de tarea', textType: 'Texto libre', packType: 'Completar un pack',
      textLabel: '¿Qué querés hacer?', textPlaceholder: 'Ej.: Repasar partículas', packLabel: 'Pack',
      count: 'Veces', add: 'Agregar tarea', empty: 'Todavía no hay tareas. Agregá un próximo paso chiquito.', noPacks: 'Primero creá un pack',
      needsText: 'Escribí una tarea primero.', needsPack: 'Elegí un pack primero.', invalidCount: 'Elegí entre 1 y 99 veces.',
      completePack: 'Completar {name}', loadPack: 'Cargar pack', missingPack: 'El pack ya no está disponible',
      mark: 'Marcar una vez completada: {name}', undo: 'Deshacer una vez', remove: 'Borrar tarea',
      confirm: '¿Borrar “{name}”?', progress: '{done} de {total}', minimize: 'Minimizar mini to-do',
      expand: 'Expandir mini to-do', drag: 'Arrastrá para mover el mini to-do. Usá las flechas para ajustar su posición.'
    }
  };
  const language = () => document.documentElement.lang === 'es' ? 'es' : 'en';
  const t = (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), copy[language()][key] || key);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : `todo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const owner = () => cloud?.getStatus?.().owner || 'guest';
  const storageKey = () => `ktf-mini-todos-v1:${encodeURIComponent(owner())}`;
  let loadedOwner = owner();
  let tasks = [];
  let minimized = true;
  let position = null;
  let activeDrag = null;

  function normalizeTask(task) {
    if (!task || typeof task.id !== 'string' || !['text','pack'].includes(task.type)) return null;
    const target = Math.min(99, Math.max(1, Number.parseInt(task.target, 10) || 1));
    const completed = Math.min(target, Math.max(0, Number.parseInt(task.completed, 10) || 0));
    if (task.type === 'text') {
      const text = String(task.text || '').trim().slice(0, 100);
      return text ? {id:task.id,type:'text',text,target,completed} : null;
    }
    const packId = String(task.packId || '');
    const packName = String(task.packName || '').trim().slice(0, 60);
    return packId && packName ? {id:task.id,type:'pack',packId,packName,target,completed} : null;
  }
  function read() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey()) || '[]');
      tasks = Array.isArray(stored) ? stored.map(normalizeTask).filter(Boolean) : [];
    } catch (_) { tasks = []; }
  }
  function persist() {
    try { localStorage.setItem(storageKey(), JSON.stringify(tasks)); } catch (_) {}
  }
  function taskName(task) {
    return task.type === 'pack' ? t('completePack', {name: task.packName}) : task.text;
  }
  function showNotice(message) {
    const notice = $('miniTodoNotice');
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(showNotice.timeout);
    showNotice.timeout = setTimeout(() => { notice.hidden = true; }, 4000);
  }
  function availablePacks() { return packsApi.getPacks(); }
  function renderPackOptions() {
    const select = $('miniTodoPack');
    const selected = select.value;
    const packs = availablePacks();
    select.innerHTML = packs.length
      ? packs.map(pack => `<option value="${safe(pack.id)}">${safe(pack.name)}</option>`).join('')
      : `<option value="">${safe(t('noPacks'))}</option>`;
    select.disabled = !packs.length;
    if (packs.some(pack => pack.id === selected)) select.value = selected;
  }
  function renderLabels() {
    $('miniTodoTitle').textContent = t('title');
    root.setAttribute('aria-label', t('title'));
    $('miniTodoTypeLabel').textContent = t('type');
    $('miniTodoTypeText').textContent = t('textType');
    $('miniTodoTypePack').textContent = t('packType');
    $('miniTodoTextLabel').textContent = t('textLabel');
    $('miniTodoText').placeholder = t('textPlaceholder');
    $('miniTodoPackLabel').textContent = t('packLabel');
    $('miniTodoCountLabel').textContent = t('count');
    $('miniTodoAdd').textContent = t('add');
    const action = $('miniTodoMinimize');
    action.setAttribute('aria-label', t(minimized ? 'expand' : 'minimize'));
    action.title = t(minimized ? 'expand' : 'minimize');
    action.textContent = minimized ? '+' : '−';
    $('miniTodoTitlebar').title = t('drag');
  }
  function render() {
    renderLabels();
    renderPackOptions();
    const completed = tasks.reduce((total, task) => total + task.completed, 0);
    const target = tasks.reduce((total, task) => total + task.target, 0);
    $('miniTodoSummary').textContent = `${completed}/${target}`;
    $('miniTodoList').innerHTML = tasks.length ? tasks.map(task => {
      const name = taskName(task);
      const done = task.completed >= task.target;
      const packExists = task.type !== 'pack' || availablePacks().some(pack => pack.id === task.packId);
      return `<article class="mini-todo-item${done ? ' is-complete' : ''}" data-todo-id="${safe(task.id)}">
        <button type="button" class="mini-todo-check" data-todo-action="complete" ${done ? 'disabled' : ''} aria-label="${safe(t('mark',{name}))}"><span aria-hidden="true">${done ? '✓' : '+'}</span></button>
        <div class="mini-todo-copy"><strong>${safe(name)}</strong><span>${safe(t('progress',{done:task.completed,total:task.target}))}</span>${task.type === 'pack' && !packExists ? `<small>${safe(t('missingPack'))}</small>` : ''}</div>
        <div class="mini-todo-item-actions">${task.type === 'pack' && packExists ? `<button type="button" class="mini-todo-icon-button" data-todo-action="load" title="${safe(t('loadPack'))}" aria-label="${safe(`${t('loadPack')}: ${task.packName}`)}">▦</button>` : ''}<button type="button" class="mini-todo-icon-button" data-todo-action="undo" title="${safe(t('undo'))}" aria-label="${safe(t('undo'))}" ${task.completed ? '' : 'disabled'}>↶</button><button type="button" class="mini-todo-icon-button is-delete" data-todo-action="remove" title="${safe(t('remove'))}" aria-label="${safe(t('remove'))}">×</button></div>
      </article>`;
    }).join('') : `<p class="mini-todo-empty">${safe(t('empty'))}</p>`;
    root.classList.toggle('is-minimized', minimized);
  }
  function syncType() {
    const packTask = $('miniTodoType').value === 'pack';
    $('miniTodoTextField').hidden = packTask;
    $('miniTodoPackField').hidden = !packTask;
    $('miniTodoText').required = !packTask;
    $('miniTodoPack').required = packTask;
  }
  function addTask(event) {
    event.preventDefault();
    const target = Number.parseInt($('miniTodoCount').value, 10);
    if (!Number.isInteger(target) || target < 1 || target > 99) { showNotice(t('invalidCount')); return; }
    if ($('miniTodoType').value === 'text') {
      const text = $('miniTodoText').value.trim();
      if (!text) { showNotice(t('needsText')); $('miniTodoText').focus(); return; }
      tasks.push({id:uuid(),type:'text',text:text.slice(0,100),target,completed:0});
      $('miniTodoText').value = '';
    } else {
      const pack = availablePacks().find(item => item.id === $('miniTodoPack').value);
      if (!pack) { showNotice(t('needsPack')); return; }
      tasks.push({id:uuid(),type:'pack',packId:pack.id,packName:pack.name,target,completed:0});
    }
    $('miniTodoCount').value = '1';
    persist();
    render();
  }
  function taskAction(event) {
    const button = event.target.closest('[data-todo-action]');
    const card = event.target.closest('[data-todo-id]');
    if (!button || !card) return;
    const task = tasks.find(item => item.id === card.dataset.todoId);
    if (!task) return;
    if (button.dataset.todoAction === 'complete') task.completed = Math.min(task.target, task.completed + 1);
    if (button.dataset.todoAction === 'undo') task.completed = Math.max(0, task.completed - 1);
    if (button.dataset.todoAction === 'load') { packsApi.loadPack(task.packId); return; }
    if (button.dataset.todoAction === 'remove') {
      if (!confirm(t('confirm',{name:taskName(task)}))) return;
      tasks = tasks.filter(item => item.id !== task.id);
    }
    persist();
    render();
  }

  function viewportBounds() {
    const viewport = window.visualViewport;
    return viewport ? {left:viewport.offsetLeft,top:viewport.offsetTop,width:viewport.width,height:viewport.height} : {left:0,top:0,width:innerWidth,height:innerHeight};
  }
  function clampPosition(next) {
    const viewport = viewportBounds();
    const rect = root.getBoundingClientRect();
    const padding = 8;
    const minLeft = viewport.left + padding;
    const minTop = viewport.top + padding;
    return {
      left:Math.min(Math.max(minLeft, viewport.left + viewport.width - rect.width - padding), Math.max(minLeft, next.left)),
      top:Math.min(Math.max(minTop, viewport.top + viewport.height - rect.height - padding), Math.max(minTop, next.top))
    };
  }
  function applyPosition() {
    if (!position) return;
    position = clampPosition(position);
    root.style.left = `${position.left}px`;
    root.style.top = `${position.top}px`;
    root.style.right = 'auto';
    root.style.bottom = 'auto';
  }
  function savePosition() {
    if (!position) return;
    try { localStorage.setItem(POSITION_KEY, JSON.stringify(position)); } catch (_) {}
  }
  function pointerStart(event) {
    if (event.button !== 0 || event.target.closest('button,input,select,a')) return;
    const rect = root.getBoundingClientRect();
    activeDrag = {id:event.pointerId,x:event.clientX,y:event.clientY,left:rect.left,top:rect.top};
    position = {left:rect.left,top:rect.top};
    root.classList.add('is-dragging');
    $('miniTodoTitlebar').setPointerCapture?.(event.pointerId);
    event.preventDefault();
  }
  function pointerMove(event) {
    if (!activeDrag || activeDrag.id !== event.pointerId) return;
    position = clampPosition({left:activeDrag.left + event.clientX - activeDrag.x,top:activeDrag.top + event.clientY - activeDrag.y});
    applyPosition();
  }
  function pointerEnd(event) {
    if (!activeDrag || activeDrag.id !== event.pointerId) return;
    activeDrag = null;
    root.classList.remove('is-dragging');
    if ($('miniTodoTitlebar').hasPointerCapture?.(event.pointerId)) $('miniTodoTitlebar').releasePointerCapture(event.pointerId);
    savePosition();
  }
  function fitPosition() { if (position) { applyPosition(); savePosition(); } }

  $('miniTodoForm').addEventListener('submit', addTask);
  $('miniTodoType').addEventListener('change', syncType);
  $('miniTodoList').addEventListener('click', taskAction);
  $('miniTodoMinimize').addEventListener('click', () => {
    minimized = !minimized;
    try { localStorage.setItem(MINIMIZED_KEY, String(minimized)); } catch (_) {}
    render();
    fitPosition();
  });
  const titlebar = $('miniTodoTitlebar');
  titlebar.tabIndex = 0;
  titlebar.addEventListener('pointerdown', pointerStart);
  titlebar.addEventListener('pointermove', pointerMove);
  titlebar.addEventListener('pointerup', pointerEnd);
  titlebar.addEventListener('pointercancel', pointerEnd);
  titlebar.addEventListener('lostpointercapture', pointerEnd);
  titlebar.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const rect = root.getBoundingClientRect();
    const step = event.shiftKey ? 4 : 18;
    position = clampPosition({
      left:rect.left + (event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0),
      top:rect.top + (event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0)
    });
    applyPosition();
    savePosition();
  });
  document.addEventListener('ktf:languagechange', render);
  document.addEventListener('ktf:packschanged', render);
  window.addEventListener('resize', fitPosition);
  window.visualViewport?.addEventListener('resize', fitPosition);
  window.visualViewport?.addEventListener('scroll', fitPosition);
  cloud?.subscribe?.(() => {
    if (loadedOwner !== owner()) { loadedOwner = owner(); read(); render(); }
  });

  try { minimized = localStorage.getItem(MINIMIZED_KEY) !== 'false'; } catch (_) {}
  try {
    const stored = JSON.parse(localStorage.getItem(POSITION_KEY) || 'null');
    if (stored && Number.isFinite(stored.left) && Number.isFinite(stored.top)) position = {left:stored.left,top:stored.top};
  } catch (_) {}
  read();
  syncType();
  render();
  requestAnimationFrame(applyPosition);
})();
