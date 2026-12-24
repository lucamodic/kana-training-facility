const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'allow',hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
async function seed(page){
  await page.evaluate(async()=>{
    await KTFCloud.addCustomEvents([
      {type:'custom_upsert',payload:{item:{id:'c-eki',kind:'kanji',surface:'駅',romaji:'eki',meaning:'my station',notes:'',updatedAt:new Date().toISOString()}}},
      {type:'custom_upsert',payload:{item:{id:'c-neko',kind:'kanji',surface:'猫',romaji:'neko',meaning:'cat',updatedAt:new Date().toISOString()}}}
    ]);
    await KTFCustomCollection.refresh();
    KTFBridge.applyCharacterSelection({hiragana:['あ','い'],katakana:[],kanji:['駅','水','金','口']});
    await KTFCustomCollection.applySelection(['c-eki','c-neko']);
  });
}
const pages=page=>page.evaluate(()=>{const box=document.getElementById('feedScroll');return Math.round(box.scrollTop/box.clientHeight);});
test('one online visit is enough to reopen offline, build a pack without duplicates and play',async({context,page})=>{
  test.setTimeout(120000);
  await page.addInitScript(()=>localStorage.setItem('unused','1'));
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await context.setOffline(true);
  for(let i=0;i<4;i++){
    await page.close();page=await context.newPage();await page.goto('/');
    await expect(page.locator('#openFeedButton')).toBeVisible();
  }
  await page.locator('#languageSelect').selectOption('en');
  await seed(page);
  await page.locator('#openPacksButton').click();
  await page.locator('#packName').fill('Flight');
  await page.locator('#packCreateButton').click();
  await expect(page.locator('#packNotice')).toContainText('1 repeated: 駅');
  await expect(page.locator('.pack-card')).toContainText('2 hiragana · 0 katakana · 3 kanji · 2 custom');
  await expect(page.locator('#jCount')).toHaveText('3');
  await page.locator('[data-pack-action=play]').click();
  await expect(page.locator('#feedTotal')).toHaveText('7 items ready');
  await page.locator('.feed-source',{hasText:'Travel Essentials · kanji'}).click();
  await expect(page.locator('#feedDuplicates')).toContainText('駅');
  await page.locator('.feed-source',{hasText:'Travel Essentials · kanji'}).click();
  await page.locator('#feedStart').click();
  await expect(page.locator('#feedHud')).toContainText('Seen 1/7');
  await page.screenshot({path:'test-results/feed-card.png'});

  const cdp=await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:160,y:650}]});
  for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:160,y:650-i*55}]});await page.waitForTimeout(16);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect.poll(()=>pages(page)).toBe(1);

  let right=0,wrong=0;
  for(let i=0;i<45&&(right<3||wrong<2);i++){
    const index=await pages(page);
    const slide=page.locator('.feed-slide').nth(index);
    const options=slide.locator('.feed-option');
    if(await options.count()){
      await expect(options.first()).toBeVisible();
      if(!right&&!wrong)await page.screenshot({path:'test-results/feed-quiz.png'});
      await options.first().click();
      expect(await slide.locator('.feed-option.is-right').count()).toBe(1);
      await expect(slide.locator('.feed-answer')).not.toBeEmpty();
      if(await slide.locator('.feed-option.is-wrong').count()){wrong++;await page.locator('#feedNext').click();}
      else right++;
    }else await page.locator('#feedNext').click();
    await expect.poll(()=>pages(page)).toBe(index+1);
    await page.waitForTimeout(250);
  }
  expect(right).toBeGreaterThan(0);expect(wrong).toBeGreaterThan(0);
  const saved=await page.evaluate(async()=>({memory:localStorage.getItem('ktf-feed-progress-v1:guest'),wrong:(await KTFCloud.getCustomEvents()).filter(e=>e.payload.studyReview&&e.payload.correct===false).length}));
  expect(saved.wrong).toBeGreaterThan(0);
  await page.close();page=await context.newPage();await page.goto('/');
  expect(await page.evaluate(()=>localStorage.getItem('ktf-feed-progress-v1:guest'))).toBe(saved.memory);
  await page.locator('#openPacksButton').click();
  await page.locator('[data-pack-action=play]').click();
  await page.locator('#rainStart').click();
  await page.waitForTimeout(1500);
  await page.screenshot({path:'test-results/rain.png'});
  for(let i=0;i<80&&!await page.locator('#rainResult').isVisible();i++){
    const wrongIndex=await page.evaluate(()=>[...document.querySelectorAll('#rainOptions button')].findIndex(button=>!button.disabled));
    if(wrongIndex>=0)await page.locator('#rainOptions button').nth((i*3+1)%4).click({timeout:1500}).catch(()=>{});
    await page.waitForTimeout(500);
  }
  await expect(page.locator('#rainResult')).toBeVisible();
  await page.screenshot({path:'test-results/rain-result.png'});
  await page.locator('#feedExit').click();await expect(page.locator('#feedSetup')).toBeVisible();
  await page.locator('#feedExit').click();await expect(page.locator('#feedDialog')).toBeHidden();
  await page.screenshot({path:'test-results/feed-home.png'});
});
test('a long feed keeps its position while trimming old slides and an unanswered drop costs a life',async({page})=>{
  test.setTimeout(90000);
  await page.goto('/');await page.locator('#languageSelect').selectOption('en');
  await page.locator('#openFeedButton').click();
  await expect(page.locator('#feedTotal')).toContainText('items ready');
  await page.locator('#feedStart').click();
  for(let i=0;i<75;i++)await page.evaluate(()=>{const box=document.getElementById('feedScroll');box.scrollTo({top:box.scrollTop+box.clientHeight,behavior:'instant'});return new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));});
  const text=()=>page.evaluate(()=>{const box=document.getElementById('feedScroll');return box.children[Math.round(box.scrollTop/box.clientHeight)].textContent;});
  const before=await text();
  await page.waitForTimeout(500);
  expect(await page.locator('.feed-slide').count()).toBeLessThan(61);
  expect(await text()).toBe(before);
  await page.locator('#feedExit').click();await page.locator('#rainStart').click();
  await expect(page.locator('#feedHud')).toContainText('♥♥♡',{timeout:15000});
});
