const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'allow',hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
const play=(page,accuracy)=>page.evaluate(accuracy=>{
  const click=selector=>{const button=document.querySelector(selector);button?.click();return Boolean(button);};
  if(click('[data-tower=next]')||click('[data-tower=fight]')||click('[data-tower-relic]')||click('[data-tower-door]')||click('[data-tower=leave]'))return;
  const options=[...document.querySelectorAll('#towerPanel .feed-option:not(:disabled)')];
  if(!options.length){click('[data-tower-action=strong]:not(:disabled)')||click('[data-tower-action=attack]');return;}
  const kit=KTFFeed.kit,line=document.querySelector('.tower-line strong').textContent,wanted=/«(.*)»/.exec(line)?.[1];
  const items=kit.deck().filter(item=>wanted?[kit.meaningLabel(item),kit.readingLabel(item)].includes(wanted):item.surface===line);
  const right=options.findIndex(option=>items.some(item=>(wanted?[item.surface]:[kit.meaningLabel(item),kit.readingLabel(item)]).includes(option.textContent)));
  options[Math.random()<accuracy?right:(right+1)%options.length].click();
},accuracy);
const stored=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('ktf-feed-tower-v1:guest')));
test('the tower is playable offline, survives closing the app and keeps progression',async({context,page})=>{
  test.setTimeout(150000);
  const errors=[];context.on('page',opened=>opened.on('pageerror',error=>errors.push(error.message)));page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');await page.evaluate(()=>navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.close();page=await context.newPage();await page.goto('/');
  await page.locator('#languageSelect').selectOption('en');
  await page.locator('#openFeedButton').click();await page.locator('#towerStart').click();
  await page.locator('[data-tower-dungeon=bamboo]').click();await page.locator('[data-tower-start=bamboo]').first().click();
  await expect(page.locator('.tower-meet li')).toHaveCount(2);
  await page.waitForTimeout(300);await page.locator('[data-tower=fight]').click();
  await expect(page.locator('.tower-enemy')).toHaveCount(2);
  for(let i=0;i<200&&(await stored(page)).floor<3;i++){await play(page,.9);await page.waitForTimeout(220);}
  const before=await stored(page);
  expect(before.floor).toBeGreaterThanOrEqual(3);expect(before.stats.right).toBeGreaterThan(2);
  await page.close();page=await context.newPage();await page.goto('/');
  await page.locator('#openFeedButton').click();
  await expect(page.locator('#towerHelp')).toContainText(`floor ${before.floor}`);
  await page.locator('#towerStart').click();
  await page.waitForTimeout(300);await page.locator('[data-tower=continue]').click();
  const after=await stored(page);
  expect(after.floor).toBe(before.floor);expect(after.relics).toEqual(before.relics);expect(after.hp).toBe(before.hp);
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('ktf-feed-tower-profile-v1:guest')).xp)).toBeGreaterThan(10);
  for(let i=0;i<260&&!await page.locator('.tower-over').count();i++){await play(page,0);await page.waitForTimeout(220);}
  await expect(page.locator('.tower-over')).toContainText('You keep your level and every item you found');
  await page.locator('#feedExit').click();await expect(page.locator('.tower-camp')).toBeVisible();
  await expect(page.locator('[data-tower=continue]')).toHaveCount(0);
  await page.locator('#feedExit').click();await expect(page.locator('#feedSetup')).toBeVisible();
  expect(errors).toEqual([]);
});
test('equipment, rewards and dungeon progress are kept and can be used',async({page})=>{
  await page.goto('/');await page.locator('#languageSelect').selectOption('en');
  await page.evaluate(()=>{const profile=KTFTowerWorld.profileOf({right:60,dust:50,clears:{bamboo:1}});KTFTowerWorld.loot(profile,'clear',{level:4,sure:true,minimum:3});KTFFeed.kit.writeStore('tower-profile',profile);});
  await page.locator('#openFeedButton').click();await page.locator('#towerStart').click();
  await expect(page.locator('[data-tower-dungeon=echo]')).toBeEnabled();await expect(page.locator('[data-tower-dungeon=station]')).toBeDisabled();
  await page.locator('[data-tower-tab=gear]').click();await expect(page.locator('.tower-item.gear-3')).toBeVisible();
  await page.locator('[data-tower-item]').click();await page.locator('[data-tower-wear]').click();await page.locator('[data-tower-forge]').click();
  await expect(page.locator('[data-tower-wear]')).toHaveText('Take off');await expect(page.locator('.tower-sheet strong')).toContainText('+1');
  const edges=await page.evaluate(()=>[...document.querySelectorAll('.tower-tab>.tower-win')].map(node=>{const box=node.getBoundingClientRect();return Math.round(box.left)+':'+Math.round(box.right);}));expect(new Set(edges).size).toBe(1);
  await expect(page.locator('.tower-tabs')).toBeVisible();
  await page.locator('[data-tower-tab=goals]').click();await page.locator('[data-tower-goal=right]').click();await expect(page.locator('.tower-drop')).toBeVisible();
  await page.reload();await page.locator('#openFeedButton').click();await page.locator('#towerStart').click();
  const kept=await page.evaluate(()=>JSON.parse(localStorage.getItem('ktf-feed-tower-profile-v1:guest')));
  expect(Object.keys(kept.worn)).toHaveLength(1);expect(kept.bag).toHaveLength(2);expect(kept.bag[0].plus).toBe(1);expect(kept.claimed.right).toBe(1);
});
test('the study clock and the to-do can be closed and reopened on phones with matching buttons',async({page})=>{
  await page.goto('/');await page.locator('#languageSelect').selectOption('en');
  const look=id=>page.locator(id).evaluate(node=>{const css=getComputedStyle(node),box=node.getBoundingClientRect();return [box.width,box.height,css.backgroundColor,css.borderTopColor,css.borderTopWidth,css.borderRadius,css.font,css.color,node.textContent].join('|');});
  expect(await look('#miniTodoMinimize')).toBe(await look('#studyClockMinimize'));
  await expect(page.locator('#widgetRestore')).toBeHidden();
  await page.locator('#studyClockClose').click();await page.locator('#miniTodoClose').click();
  await expect(page.locator('#globalStudyClock')).toBeHidden();await expect(page.locator('#miniTodo')).toBeHidden();
  await page.reload();
  await expect(page.locator('#globalStudyClock')).toBeHidden();await expect(page.locator('#miniTodo')).toBeHidden();
  await page.locator('[data-widget-open=globalStudyClock]').click();await expect(page.locator('#globalStudyClock')).toBeVisible();
  await page.locator('[data-widget-open=miniTodo]').click();await expect(page.locator('#miniTodo')).toBeVisible();
  await expect(page.locator('#widgetRestore')).toBeHidden();
  await page.setViewportSize({width:320,height:568});
  expect(await page.evaluate(()=>['globalStudyClock','miniTodo'].every(id=>{const box=document.getElementById(id).getBoundingClientRect();return box.left>=0&&box.right<=innerWidth;}))).toBe(true);
  await page.screenshot({path:'test-results/widgets.png'});
});
test('the secret technique, the dojo, the album and the backup work',async({page})=>{
  test.setTimeout(90000);
  await page.addInitScript(()=>{Object.defineProperty(navigator,'canShare',{value:undefined});});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('dialog',dialog=>dialog.accept());
  await page.goto('/');await page.locator('#languageSelect').selectOption('en');
  await page.evaluate(()=>{KTFFeed.kit.writeStore('tower-profile',KTFTowerWorld.profileOf({xp:700,clears:{bamboo:1}}));});
  await page.locator('#openFeedButton').click();await page.locator('#towerStart').click();
  await page.locator('[data-tower-tab=gear]').click();await page.locator('[data-tower-ally=bamboo]').click();
  await expect(page.locator('[data-tower-ally=bamboo]')).toHaveAttribute('aria-pressed','true');await expect(page.locator('[data-tower-ally=echo]')).toBeDisabled();
  await page.locator('[data-tower-tab=explore]').click();await page.locator('[data-tower-dungeon=bamboo]').click();await page.locator('[data-tower-start=bamboo]').first().click();
  await page.waitForTimeout(300);await page.locator('[data-tower=fight]').click();await expect(page.locator('[data-tower-action=secret]')).toHaveCount(0);
  await page.evaluate(()=>{const run=KTFFeed.kit.readStore('tower');run.focus=8;KTFFeed.kit.writeStore('tower',run);});
  await page.locator('#feedExit').click();await page.locator('[data-tower=continue]').click();
  await page.waitForTimeout(300);await page.locator('[data-tower-action=secret]').click();
  const surface=await page.locator('.tower-line strong').textContent();
  const answer=await page.evaluate(surface=>{const item=KTFFeed.kit.deck().find(entry=>entry.surface===surface);return KTFTowerKana.puzzle(surface,item.readings.slice(0,2).sort((a,b)=>b.length-a.length)[0]).answer;},surface);
  await page.waitForTimeout(300);
  await page.locator('[data-tower-tile]:not(:disabled)').first().click();await page.waitForTimeout(80);
  if(answer.length>1){await page.locator('[data-tower-tile="-1"]').click();await expect(page.locator('.tower-slots span').first()).toHaveText('');for(const part of answer)await page.evaluate(part=>[...document.querySelectorAll('[data-tower-tile]:not(:disabled)')].find(tile=>tile.textContent===part).click(),part);await expect(page.locator('.tower-feedback .is-right')).toBeVisible();}
  expect((await stored(page)).focus).toBeLessThan(2);
  await page.locator('#feedExit').click();await page.locator('[data-tower=dojo]').click();
  for(let i=0;i<60&&!/✓ [3-9]/.test(await page.locator('#feedHud').textContent());i++){await page.evaluate(()=>document.querySelector('[data-tower=met]')?.click());await play(page,1);await page.waitForTimeout(260);}
  await expect(page.locator('#feedHud')).toContainText(/✓ [3-9]/);
  await page.locator('#feedExit').click();await page.locator('[data-tower-tab=album]').click();
  await page.locator('[data-tower-filter=learning]').click();await page.locator('[data-tower-char]').first().click();await expect(page.locator('.tower-stats')).toContainText('Accuracy');
  await page.locator('[data-tower=camp]').click();await page.locator('[data-tower-tab=guide]').click();
  const saving=page.waitForEvent('download');await page.locator('[data-tower=export]').click();const file=await (await saving).path();
  const before=await page.evaluate(()=>localStorage.getItem('ktf-feed-tower-profile-v1:guest'));
  await page.evaluate(()=>{for(const name of ['tower-profile','progress','tower'])localStorage.removeItem(`ktf-feed-${name}-v1:guest`);});
  await page.locator('#feedExit').click();await page.locator('#towerStart').click();await page.locator('[data-tower-tab=guide]').click();
  const choosing=page.waitForEvent('filechooser');await page.locator('[data-tower=import]').click();await (await choosing).setFiles({name:'copy.json',mimeType:'application/json',buffer:require('node:fs').readFileSync(file)});
  await expect(page.locator('#towerToast')).toHaveText('Backup restored.');
  const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('ktf-feed-tower-profile-v1:guest')));
  expect(after.xp).toBe(JSON.parse(before).xp);expect(after.ally).toBe('bamboo');expect(await page.evaluate(()=>Object.keys(KTFFeed.kit.memory()).length)).toBeGreaterThan(1);
  const wrong=page.waitForEvent('filechooser');await page.locator('[data-tower-tab=guide]').click();await page.locator('[data-tower=import]').click();await (await wrong).setFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"type":"other"}')});
  await expect(page.locator('#towerToast')).toHaveText('That file is not a tower backup.');
  expect(errors).toEqual([]);
});
test('new material is taught with a card first and then practised a few at a time',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');await page.locator('#languageSelect').selectOption('en');
  await page.evaluate(()=>{KTFFeed.kit.writeStore('progress',{水:{seen:4,right:4,wrong:0,streak:0}});KTFFeed.kit.writeStore('sources',['travel-kanji']);});
  await page.locator('#openFeedButton').click();await page.locator('#towerStart').click();await page.locator('[data-tower=learn]').click();
  const met=new Set();
  for(let i=0;i<70&&met.size<6;i++){
    await page.waitForTimeout(280);
    if(await page.locator('[data-tower=met]').count()){
      const surface=await page.locator('.tower-meet-glyph').textContent();expect(surface).not.toBe('水');expect(met.has(surface)).toBe(false);met.add(surface);
      await expect(page.locator('.tower-meet strong b')).toHaveText(/^[ぁ-ゖ]+$/);await page.waitForTimeout(280);await page.locator('[data-tower=met]').click();
    }else{const asked=await page.evaluate(()=>document.querySelector('.tower-line strong[lang]')?.textContent);if(asked&&!asked.startsWith('«'))expect(met.has(asked)).toBe(true);await play(page,1);}
  }
  expect(met.size).toBeGreaterThanOrEqual(5);expect(await page.evaluate(()=>KTFFeed.kit.memory()[document.querySelector('.is-dummy .tower-glyph')?.textContent]?.seen??1)).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
test('every theme has a readable dark look that stays inside the tower',async({page})=>{
  await page.goto('/');await page.locator('#languageSelect').selectOption('en');
  const outside=await page.evaluate(()=>getComputedStyle(document.body).backgroundColor);
  await page.locator('#openFeedButton').click();await expect(page.locator('#towerShade')).toBeHidden();
  await page.locator('#towerStart').click();await expect(page.locator('#feedDialog')).toHaveAttribute('data-shade','light');
  await page.locator('#towerShade').click();await expect(page.locator('#feedDialog')).toHaveAttribute('data-shade','dark');
  const themes=await page.evaluate(()=>{
    const root=document.documentElement,before=root.dataset.theme,node=document.getElementById('feedDialog');
    const light=value=>{const parts=value.match(/[0-9a-f]{2}/gi).map(part=>parseInt(part,16)/255).map(part=>part<=.03928?part/12.92:((part+.055)/1.055)**2.4);return .2126*parts[0]+.7152*parts[1]+.0722*parts[2];};
    const list=[...document.querySelectorAll('[data-palette]')].map(button=>{root.dataset.theme=button.dataset.palette;const css=getComputedStyle(node),get=name=>light(css.getPropertyValue(name).trim());return {name:button.dataset.palette,paper:get('--paper'),text:(get('--ink')+.05)/(get('--paper')+.05),soft:(get('--muted')+.05)/(get('--paper')+.05),button:1.05/(get('--retro-deep')+.05)};});
    root.dataset.theme=before;return list;
  });
  expect(themes).toHaveLength(10);
  for(const theme of themes){expect(theme.paper,theme.name).toBeLessThan(.06);expect(theme.text,theme.name).toBeGreaterThan(7);expect(theme.soft,theme.name).toBeGreaterThan(4.5);expect(theme.button,theme.name).toBeGreaterThan(4.5);}
  await page.locator('#feedExit').click();expect(await page.locator('#feedDialog').getAttribute('data-shade')).toBeNull();
  expect(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe(outside);
  await page.reload();await page.locator('#openFeedButton').click();await page.locator('#towerStart').click();
  await expect(page.locator('#feedDialog')).toHaveAttribute('data-shade','dark');
});
test('all rewards are claimed at once and shown in a window that can be closed',async({page})=>{
  await page.goto('/');await page.locator('#languageSelect').selectOption('en');
  await page.evaluate(()=>KTFFeed.kit.writeStore('tower-profile',KTFTowerWorld.profileOf({right:1600,bosses:9,combo:30})));
  await page.locator('#openFeedButton').click();await page.locator('#towerStart').click();await page.locator('[data-tower-tab=goals]').click();
  const count=Number(await page.locator('[data-tower-tab=goals] sup').textContent());expect(count).toBeGreaterThan(5);
  await page.locator('[data-tower=claimall]').click();const box=page.locator('.tower-prize');
  await expect(box).toBeVisible();await expect(box.locator('h2')).toHaveText(`${count} rewards!`);await expect(box.locator('.tower-spoil')).toHaveCount(count);
  const profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ktf-feed-tower-profile-v1:guest')));
  const saved=await profile();expect(saved.bag).toHaveLength(count);
  await expect(box.locator('.tower-spoil.is-new')).toHaveCount(count);await box.locator('h2').click();await expect(box).toHaveClass(/is-still/);
  expect(await box.locator('.tower-spoil .tower-cap').first().evaluate(node=>[getComputedStyle(node,'::before').opacity,getComputedStyle(node,'::after').opacity])).toEqual(['0','0']);
  await page.setViewportSize({width:320,height:568});expect(await box.locator('.tower-spoil').evaluateAll(rows=>rows.every((row,index)=>row.scrollHeight<=row.clientHeight+1&&(!index||row.getBoundingClientRect().top>=rows[index-1].getBoundingClientRect().bottom)))).toBe(true);await expect(box.locator('[data-tower=closeprize]')).toBeInViewport();
  await page.waitForTimeout(400);await box.locator('[data-tower=best]').click();await expect(box).toBeVisible();expect(Object.keys((await profile()).worn).length).toBeGreaterThan(0);
  await box.locator('[data-tower=closeprize]').click();await expect(box).toHaveCount(0);
  await expect(page.locator('.tower-goals').first()).toBeVisible();await expect(page.locator('[data-tower=claimall]')).toHaveCount(0);
  await page.evaluate(()=>{const next=KTFTowerWorld.profileOf(JSON.parse(localStorage.getItem('ktf-feed-tower-profile-v1:guest')));next.bosses=400;KTFFeed.kit.writeStore('tower-profile',next);});
  await page.reload();await page.locator('#openFeedButton').click();await page.locator('#towerStart').click();await page.locator('[data-tower-tab=goals]').click();
  await page.locator('[data-tower=claimall]').click();await expect(box).toBeVisible();await page.keyboard.press('Escape');
  await expect(box).toHaveCount(0);await expect(page.locator('.tower-tabs')).toBeVisible();
});
