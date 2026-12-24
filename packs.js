(() => {
  const $ = id => document.getElementById(id);
  const bridge = window.KTFBridge;
  const custom = window.KTFCustomCollection;
  const cloud = window.KTFCloud;
  if (!bridge || !custom || !$('packManager')) return;

  const scripts = ['hiragana','katakana','kanji'];
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : `pack-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const language = () => bridge.getLanguage() === 'es' ? 'es' : 'en';
  const copy = {
    en:{launcher:'Packs',close:'Close packs',eyebrow:'YOUR STUDY PACKS',title:'Saved selections',help:'Save any mix of selected characters and custom items.',name:'Pack name',placeholder:'e.g. Week 1',create:'Create pack',empty:'No packs yet. Select at least one item and create your first pack.',selected:'{count} selected',load:'Load',update:'Update',remove:'Delete',confirm:'Delete “{name}”?',created:'Pack created.',updated:'Pack updated with your current selection.',loaded:'Pack loaded.',play:'▶ Play',duplicates:'{count} repeated: {list}. Only the Custom version stays selected.',deleted:'Pack deleted.',needsName:'Give the pack a name.',needsItems:'Select at least one character or custom item.',details:'{h} hiragana · {k} katakana · {j} kanji · {c} custom',missing:'Some custom items no longer exist and were omitted.'},
    es:{launcher:'Packs',close:'Cerrar packs',eyebrow:'TUS PACKS DE ESTUDIO',title:'Selecciones guardadas',help:'Guardá cualquier combinación de caracteres y elementos personalizados.',name:'Nombre del pack',placeholder:'Ej.: Semana 1',create:'Crear pack',empty:'Todavía no hay packs. Seleccioná al menos un elemento y creá el primero.',selected:'{count} seleccionados',load:'Cargar',update:'Actualizar',remove:'Borrar',confirm:'¿Borrar “{name}”?',created:'Pack creado.',updated:'Pack actualizado con tu selección actual.',loaded:'Pack cargado.',play:'▶ Jugar',duplicates:'{count} repetidos: {list}. Queda seleccionada solo la versión de Custom.',deleted:'Pack borrado.',needsName:'Poné un nombre para el pack.',needsItems:'Seleccioná al menos un carácter o elemento personalizado.',details:'{h} hiragana · {k} katakana · {j} kanji · {c} custom',missing:'Algunos elementos personalizados ya no existen y se omitieron.'}
  };
  const t = (key, values={}) => Object.entries(values).reduce((text,[name,value]) => text.replaceAll(`{${name}}`,String(value)), copy[language()][key] || key);
  const owner = () => cloud?.getStatus?.().owner || 'guest';
  const storageKey = () => `ktf-study-packs-v1:${encodeURIComponent(owner())}`;
  let packs = [];
  let activeId = null;
  let loadedOwner = owner();
  let refreshRevision = 0;

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey()) || '[]');
      packs = Array.isArray(value) ? value.filter(pack => pack && typeof pack.id === 'string' && typeof pack.name === 'string') : [];
    } catch (_) { packs = []; }
    activeId = null;
  }
  function write() {
    try { localStorage.setItem(storageKey(),JSON.stringify(packs)); } catch (_) {}
  }
  function announce() {
    document.dispatchEvent(new CustomEvent('ktf:packschanged',{detail:{packs:packs.map(pack=>({id:pack.id,name:pack.name}))}}));
  }
  function validPack(value) {
    if (!value || typeof value.id !== 'string' || typeof value.name !== 'string' || !value.selection) return null;
    const selection = Object.fromEntries([...scripts,'custom'].map(group=>[group,Array.isArray(value.selection[group])?value.selection[group].filter(item=>typeof item==='string'):[]]));
    return {id:value.id,name:value.name.slice(0,60),selection,updatedAt:String(value.updatedAt||'')};
  }
  function fold(events) {
    const byId=new Map();
    for(const event of [...events].sort((a,b)=>String(a.time).localeCompare(String(b.time)))) {
      if(event.type==='pack_upsert') {const pack=validPack(event.payload?.pack);if(pack)byId.set(pack.id,pack);}
      else if(event.type==='pack_delete'&&typeof event.payload?.id==='string')byId.delete(event.payload.id);
    }
    return [...byId.values()];
  }
  async function refresh() {
    const revision=++refreshRevision;
    const account=owner();
    const events=await cloud.getPackEvents();
    if(revision!==refreshRevision||account!==owner())return;
    if(!events.length&&packs.length) {
      const migrationKey=`ktf-study-packs-events-migrated-v1:${encodeURIComponent(account)}`;
      if(!localStorage.getItem(migrationKey)) {
        localStorage.setItem(migrationKey,'1');
        await Promise.all(packs.map(pack=>cloud.addPackEvent('pack_upsert',{pack})));
        return;
      }
    }
    packs=fold(events);write();render();announce();
  }
  function selection() {
    const main = bridge.getCharacterSelection();
    return {hiragana:[...main.hiragana],katakana:[...main.katakana],kanji:[...main.kanji],custom:custom.getSelection()};
  }
  const count = value => scripts.reduce((total,script)=>total+(value[script]?.length||0),0)+(value.custom?.length||0);
  const surfaceKey = value => String(value || '').normalize('NFKC').trim();
  function withoutDuplicates(value) {
    const ids=new Set(value.custom||[]);
    const surfaces=new Set(custom.getItems().filter(item=>ids.has(item.id)).map(item=>surfaceKey(item.surface)));
    const removed=[]; const result={...value};
    for(const script of scripts)result[script]=(value[script]||[]).filter(kana=>{if(!surfaces.has(surfaceKey(kana)))return true;removed.push(kana);return false;});
    return {value:result,removed};
  }
  function uniqueSelection() {
    const result=withoutDuplicates(selection());
    if(result.removed.length)bridge.applyCharacterSelection(result.value);
    return result;
  }
  const withDuplicates = (message,removed) => removed.length ? `${message} ${t('duplicates',{count:removed.length,list:removed.slice(0,12).join(' ')+(removed.length>12?'…':'')})}` : message;
  function notify(message, error=false) {
    const node=$('packNotice'); node.textContent=message; node.hidden=false; node.classList.toggle('is-error',error);
    clearTimeout(notify.timeout); notify.timeout=setTimeout(()=>{node.hidden=true;},4500);
  }
  function renderLabels() {
    $('packsLaunchText').textContent=t('launcher'); $('closePacksButton').setAttribute('aria-label',t('close'));
    $('packManagerEyebrow').textContent=t('eyebrow'); $('packManagerTitle').textContent=t('title'); $('packManagerHelp').textContent=t('help');
    $('packNameLabel').textContent=t('name'); $('packName').placeholder=t('placeholder'); $('packCreateButton').textContent=t('create');
  }
  function render() {
    renderLabels();
    $('packSelectionCount').textContent=t('selected',{count:count(selection())});
    $('packList').innerHTML = packs.length ? packs.map(pack => {
      const value=pack.selection||{}; const details=t('details',{h:value.hiragana?.length||0,k:value.katakana?.length||0,j:value.kanji?.length||0,c:value.custom?.length||0});
      return `<article class="pack-card${pack.id===activeId?' is-active':''}" data-pack-id="${escapeHtml(pack.id)}"><button type="button" class="pack-load" data-pack-action="load" aria-label="${escapeHtml(`${t('load')}: ${pack.name}`)}"><strong>${escapeHtml(pack.name)}</strong><span>${escapeHtml(details)}</span></button><div class="pack-actions"><button type="button" class="mini-button" data-pack-action="play">${escapeHtml(t('play'))}</button><button type="button" class="mini-button" data-pack-action="update">${escapeHtml(t('update'))}</button><button type="button" class="mini-button pack-delete" data-pack-action="delete">${escapeHtml(t('remove'))}</button></div></article>`;
    }).join('') : `<p class="pack-empty subtle">${escapeHtml(t('empty'))}</p>`;
  }
  async function create(event) {
    event.preventDefault(); const name=$('packName').value.trim();
    if(!name){notify(t('needsName'),true);$('packName').focus();return;}
    const {value,removed}=uniqueSelection();
    if(!count(value)){notify(t('needsItems'),true);return;}
    const pack={id:uuid(),name:name.slice(0,60),selection:value,updatedAt:new Date().toISOString()}; packs.push(pack); activeId=pack.id; write(); $('packName').value=''; render(); announce(); notify(withDuplicates(t('created'),removed));await cloud.addPackEvent('pack_upsert',{pack});
  }
  async function load(pack) {
    const {value,removed}=withoutDuplicates(pack.selection||{});
    if(!bridge.applyCharacterSelection(value))return;
    const requested=pack.selection?.custom?.length||0; const applied=await custom.applySelection(pack.selection?.custom||[]);
    activeId=pack.id; render(); notify(withDuplicates(applied.length<requested?t('missing'):t('loaded'),removed),applied.length<requested);
  }
  async function update(pack) {
    const {value,removed}=uniqueSelection(); if(!count(value)){notify(t('needsItems'),true);return;}
    pack.selection=value; pack.updatedAt=new Date().toISOString(); activeId=pack.id; write(); render(); notify(withDuplicates(t('updated'),removed));await cloud.addPackEvent('pack_upsert',{pack});
  }
  async function remove(pack) {
    if(!confirm(t('confirm',{name:pack.name})))return;
    packs=packs.filter(item=>item.id!==pack.id); if(activeId===pack.id)activeId=null; write(); render(); announce(); notify(t('deleted'));await cloud.addPackEvent('pack_delete',{id:pack.id});
  }
  $('packCreateForm').addEventListener('submit',create);
  $('openPacksButton').addEventListener('click',()=>{render();if(!$('packManager').open)$('packManager').showModal();});
  $('closePacksButton').addEventListener('click',()=>$('packManager').close());
  $('packManager').addEventListener('click',event=>{if(event.target===$('packManager'))$('packManager').close();});
  $('packList').addEventListener('click',event=>{const action=event.target.closest('[data-pack-action]');const card=event.target.closest('[data-pack-id]');if(!action||!card)return;const pack=packs.find(item=>item.id===card.dataset.packId);if(!pack)return;if(action.dataset.packAction==='load')load(pack);else if(action.dataset.packAction==='play'){$('packManager').close();window.KTFFeed?.open(pack.id);}else if(action.dataset.packAction==='update')update(pack);else remove(pack);});
  document.addEventListener('ktf:selectionchange',render);
  document.addEventListener('ktf:custom-selectionchange',render);
  document.addEventListener('ktf:languagechange',render);
  cloud.subscribe(()=>{if(loadedOwner!==owner()){loadedOwner=owner();read();render();announce();}refresh().catch(()=>{});});
  window.KTFPacks={
    getPacks:()=>packs.map(pack=>({id:pack.id,name:pack.name})),
    getSelection:id=>{const pack=packs.find(item=>item.id===id);return pack?structuredClone(pack.selection||{}):null;},
    loadPack:id=>{const pack=packs.find(item=>item.id===id);return pack?load(pack):Promise.resolve(false);}
  };
  read(); render(); refresh().catch(()=>{});
})();
