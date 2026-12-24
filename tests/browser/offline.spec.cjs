const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'allow'});
function installFakeSupabase(){
  const KEY='__fakeSupabase';
  const load=()=>JSON.parse(localStorage.getItem(KEY)||'{"session":null,"remote":[],"sent":0}');
  const store=state=>localStorage.setItem(KEY,JSON.stringify(state));
  const listeners=[];
  window.__fakeAuth={emit:(event,session)=>listeners.forEach(callback=>callback(event,session)),load,store};
  const query=()=>{
    const q={
      select(){return q;},eq(){return q;},order(){return q;},
      range(from,to){const rows=load().remote.slice().sort((a,b)=>a.client_time.localeCompare(b.client_time)).slice(from,to+1);return Promise.resolve({data:rows,error:null});},
      upsert(rows){
        const state=load();
        if(!state.session)return Promise.resolve({error:{message:'JWT expired'}});
        const ids=new Set(state.remote.map(row=>row.id));
        for(const row of rows){state.sent++;if(!ids.has(row.id)){state.remote.push(row);ids.add(row.id);}}
        store(state);return Promise.resolve({error:null});
      }
    };
    return q;
  };
  window.supabase={createClient:()=>({
    auth:{
      getSession:async()=>({data:{session:load().session},error:null}),
      getUser:async()=>{const session=load().session;return session?{data:{user:session.user},error:null}:{data:{user:null},error:{message:'Auth session missing'}};},
      updateUser:async()=>({data:{user:load().session?.user},error:null}),
      onAuthStateChange:callback=>{listeners.push(callback);return {data:{subscription:{unsubscribe(){}}}};},
      signOut:async()=>({error:null}),signInWithOAuth:async()=>({error:null})
    },
    from:query
  })};
}
const session={user:{id:'flight-user',email:'traveler@example.com',user_metadata:{ktf_nickname:'Traveler'}},access_token:'token'};
async function english(page){
  await page.evaluate(()=>{const select=document.getElementById('languageSelect');if(select.value!=='en'){select.value='en';select.dispatchEvent(new Event('change'));}});
}
async function controlled(page){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker.controller))).toBe(true);
}
async function answer(page,correct){
  const expected=await page.evaluate(()=>{const quiz=state.quiz;return quiz.kind==='words'?(quiz.wordAnswerMode==='reading'?quiz.current.readings[0]:wordMeanings(quiz.current)[0]):quiz.current.answers[0];});
  await page.locator('#answerInput').fill(correct?expected:'zzzz');
  await page.locator('#checkButton').click();
}
async function practiceSelected(page,tab){
  await page.locator(tab).click();
  await page.locator('#startButton').click();
  await expect(page.locator('#quizScreen')).toBeVisible();
  await answer(page,true);await expect(page.locator('#correctStat')).toHaveText('1');
  await page.evaluate(()=>advanceQuestion());
  await answer(page,false);await expect(page.locator('#attemptsStat')).toHaveText('2');
  await page.locator('#finishLessonButton').click();await page.locator('#backToSelection').click();
}
const counts=page=>page.evaluate(()=>({h:document.getElementById('hCount').textContent,k:document.getElementById('kCount').textContent,j:document.getElementById('jCount').textContent,custom:JSON.parse(localStorage.getItem('ktf-custom-selection-v1:'+encodeURIComponent(window.KTFCloud.getStatus().owner))||'[]').length}));
test('a full airplane session keeps selections, practice and exams offline and syncs once on reconnect',async({context,page})=>{
  test.setTimeout(240000);
  await context.addInitScript(installFakeSupabase);
  await page.goto('/');
  await controlled(page);
  await page.evaluate(session=>{const state=window.__fakeAuth.load();state.session=session;window.__fakeAuth.store(state);localStorage.setItem('ktf-progress-active-user-v1',session.user.id);},session);
  await page.reload();await english(page);
  await expect.poll(()=>page.evaluate(()=>window.KTFCloud.getStatus().status)).toBe('synced');
  expect(await page.evaluate(()=>window.KTFCloud.getStatus().user?.id)).toBe('flight-user');

  await page.locator('#progressOpen').click();
  await page.locator('#offlinePrepare').click();
  await expect(page.locator('#offlineReadinessBadge')).toHaveText('Ready for offline use',{timeout:30000});
  await expect(page.locator('.offline-pill')).toHaveAttribute('data-ready','true');
  await page.locator('#progressClose').click();

  await page.locator('#tabHiragana').click();
  for(const kana of ['あ','い','う'])await page.locator(`#categories [data-kana="${kana}"]`).click();
  await page.locator('#tabKatakana').click();
  for(const kana of ['ア','イ'])await page.locator(`#categories [data-kana="${kana}"]`).click();
  await page.locator('#tabKanji').click();
  await page.locator('#travelPreset').click();
  const travelKanji=await page.evaluate(()=>window.KTFBridge.travelKanji().length);
  expect(travelKanji).toBeGreaterThanOrEqual(150);
  await page.evaluate(async()=>{
    for(const surface of ['切符','空港'])await window.KTFCloud.addCustomEvent('custom_upsert',{item:{id:'trip-'+surface,kind:'word',surface,romaji:surface==='切符'?'kippu':'kuukou',meaning:surface==='切符'?'ticket':'airport',source:'Trip',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}});
    await window.KTFCustomCollection.refresh();
  });
  await page.locator('#openCustomButton').click();
  await page.locator('[data-custom-filter="word"]').click();
  await page.locator('[data-custom-tile="trip-切符"]').click();
  await page.locator('#tabHiragana').click();
  await page.waitForTimeout(900);
  const prepared=await counts(page);
  expect(prepared).toEqual({h:'3',k:'2',j:String(travelKanji),custom:1});

  await context.setOffline(true);
  await page.close();
  page=await context.newPage();
  await page.goto('/');await english(page);
  await expect(page.locator('#offlineText')).toHaveText('OFFLINE MODE · SAVED LOCALLY',{timeout:15000});
  expect(await counts(page)).toEqual(prepared);
  expect(await page.evaluate(()=>window.KTFCloud.getStatus().owner)).toBe('flight-user');

  await page.locator('#categories [data-kana="え"]').click();
  await page.locator('#categories [data-kana="あ"]').click();
  await page.locator('#openCustomButton').click();
  await page.locator('[data-custom-filter="word"]').click();
  await page.locator('[data-custom-tile="trip-空港"]').click();
  await page.locator('#tabHiragana').click();
  await page.waitForTimeout(900);
  const modified=await counts(page);
  expect(modified).toEqual({h:'3',k:'2',j:String(travelKanji),custom:2});

  await practiceSelected(page,'#tabHiragana');
  await practiceSelected(page,'#tabKatakana');
  await practiceSelected(page,'#tabKanji');
  await page.locator('#openWordsButton').click();
  await expect(page.locator('#travelWordsCount')).toHaveText('36');
  await page.locator('#travelWordsButton').click();
  await expect(page.locator('#quizScreen')).toBeVisible();
  await answer(page,true);await expect(page.locator('#correctStat')).toHaveText('1');
  await page.locator('#finishLessonButton').click();await page.locator('#backToSelection').click();

  await page.locator('#progressOpen').click();
  await page.locator('[data-exam="kana-basics"]').click();
  for(let i=0;i<30;i++)await page.locator('#examSkip').click();
  await expect(page.locator('#examResult')).toBeVisible();
  await page.locator('#examBack').click();

  await page.reload();await english(page);
  expect(await counts(page)).toEqual(modified);
  const local=await page.evaluate(async()=>({attempts:(await window.KTFCloud.getAttempts()).length,pending:await window.KTFCloud.pendingCount()}));
  expect(local.attempts).toBe(1);
  expect(local.pending).toBeGreaterThan(8);

  await page.evaluate(()=>{const state=window.__fakeAuth.load();state.session=null;state.remote.push({id:'00000000-0000-4000-8000-000000000001',user_id:'flight-user',event_type:'settings',payload:{version:3,script:'hiragana',theme:'pastel',selected:{hiragana:['か'],katakana:[],kanji:[]}},client_time:'2020-01-01T00:00:00.000Z'});window.__fakeAuth.store(state);});
  await context.setOffline(false);
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  await expect.poll(()=>page.evaluate(()=>window.KTFCloud.getStatus().status)).toBe('expired');
  await page.evaluate(()=>window.__fakeAuth.emit('SIGNED_OUT',null));
  await page.waitForTimeout(300);
  expect(await page.evaluate(()=>window.KTFCloud.getStatus().owner)).toBe('flight-user');
  expect(await counts(page)).toEqual(modified);
  expect(await page.evaluate(()=>window.KTFCloud.pendingCount())).toBe(local.pending);

  await page.evaluate(session=>{const state=window.__fakeAuth.load();state.session=session;window.__fakeAuth.store(state);window.dispatchEvent(new Event('online'));},session);
  await expect.poll(()=>page.evaluate(()=>window.KTFCloud.getStatus().status),{timeout:20000}).toBe('synced');
  expect(await page.evaluate(()=>window.KTFCloud.pendingCount())).toBe(0);
  const remote=await page.evaluate(()=>window.__fakeAuth.load());
  expect(new Set(remote.remote.map(row=>row.id)).size).toBe(remote.remote.length);
  const sentAfterFirstSync=remote.sent;
  await page.evaluate(()=>window.KTFCloud.sync());
  expect((await page.evaluate(()=>window.__fakeAuth.load())).sent).toBe(sentAfterFirstSync);
  expect(await counts(page)).toEqual(modified);
  expect(remote.remote.filter(row=>row.event_type==='exam_attempt')).toHaveLength(1);
  expect(remote.remote.filter(row=>row.event_type==='custom_review').length).toBeGreaterThanOrEqual(7);
});
test.describe('touch selection',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  test('scrolling over tiles never toggles them and an intentional tap does',async({page})=>{
    await page.goto('/');
    await page.locator('#tabKanji').click();
    const cdp=await page.context().newCDPSession(page);
    const swipe=async(box,dx,dy)=>{
      const x=box.x+box.width/2,y=box.y+box.height/2;
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/10,y:y+dy*i/10}]});await page.waitForTimeout(16);}
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await page.waitForTimeout(300);
    };
    const tile=page.locator('#categories [data-kana="駅"]');
    await tile.scrollIntoViewIfNeeded();
    const box=await tile.boundingBox();
    const before=await page.evaluate(()=>window.scrollY);
    await swipe(box,0,-250);
    expect(await page.evaluate(()=>window.scrollY)).toBeGreaterThan(before);
    await swipe(box,-140,0);
    await swipe(box,60,200);
    await expect(page.locator('#jCount')).toHaveText('0');
    const target=page.locator('#categories [data-kana="線"]');
    await target.scrollIntoViewIfNeeded();
    const tap=await target.boundingBox();
    await page.touchscreen.tap(tap.x+tap.width/2,tap.y+tap.height/2);
    await expect(target).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('#jCount')).toHaveText('1');
    await page.touchscreen.tap(tap.x+tap.width/2,tap.y+tap.height/2);
    await expect(target).toHaveAttribute('aria-pressed','false');
    await page.evaluate(async()=>{
      const kanji=window.KTFBridge.catalog.kanji.slice(0,24);
      for(let i=0;i<24;i++)await window.KTFCloud.addCustomEvent('custom_upsert',{item:{id:'touch-'+i,kind:'kanji',surface:kanji[i].kana,romaji:kanji[i].answer,meaning:kanji[i].meaning,source:'Touch',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}});
      await window.KTFCustomCollection.refresh();
    });
    await page.locator('#openCustomButton').click();
    await page.locator('[data-custom-filter="kanji"]').click();
    const custom=page.locator('[data-custom-tile="touch-3"]');
    await custom.scrollIntoViewIfNeeded();
    const customBox=await custom.boundingBox();
    await swipe(customBox,0,-220);
    await swipe(customBox,-120,0);
    await expect(page.locator('[data-custom-tile][aria-pressed="true"]')).toHaveCount(0);
    const again=await custom.boundingBox();
    await page.touchscreen.tap(again.x+again.width/2,again.y+again.height/2);
    await expect(custom).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('[data-custom-tile][aria-pressed="true"]')).toHaveCount(1);
  });
});
test('desktop mouse drag still paints several tiles',async({page})=>{
  await page.goto('/');
  await page.locator('#categories [data-kana="お"]').evaluate(element=>element.scrollIntoView({block:'center'}));
  const first=await page.locator('#categories [data-kana="あ"]').boundingBox();
  const last=await page.locator('#categories [data-kana="お"]').boundingBox();
  await page.mouse.move(first.x+first.width/2,first.y+first.height/2);
  await page.mouse.down();
  await page.mouse.move(last.x+last.width/2,last.y+last.height/2,{steps:12});
  await page.mouse.up();
  await expect(page.locator('#hCount')).toHaveText('5');
});
