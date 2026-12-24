const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'allow',hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
const play=(page,accuracy)=>page.evaluate(accuracy=>{
  const click=selector=>{const button=document.querySelector(selector);button?.click();return Boolean(button);};
  if(click('[data-tower=next]')||click('[data-tower=fight]')||click('[data-tower-relic]')||click('[data-tower-door]'))return;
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
  await page.locator('#feedExit').click();await expect(page.locator('.tower-tabs')).toBeVisible();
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
