const {test,expect}=require('@playwright/test');

test('packs create, restore, update, persist and delete mixed selections',async({page})=>{
  await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:4173')?route.continue():route.abort());
  await page.goto('/');
  await page.evaluate(async()=>{
    await KTFCloud.addCustomEvents([
      {type:'custom_upsert',payload:{item:{id:'pack-custom-kanji',kind:'kanji',surface:'猫',romaji:'neko',meaning:'cat',updatedAt:new Date().toISOString()}}},
      {type:'custom_upsert',payload:{item:{id:'pack-custom-word',kind:'word',surface:'日本語',romaji:'nihongo',meaning:'Japanese',updatedAt:new Date().toISOString()}}}
    ]);
    await KTFCustomCollection.refresh();
    KTFBridge.applyCharacterSelection({hiragana:['あ','い'],katakana:['ア'],kanji:['日']});
    await KTFCustomCollection.applySelection(['pack-custom-kanji','pack-custom-word']);
  });
  await page.locator('#openPacksButton').click();
  await expect(page.locator('#packManager')).toBeVisible();
  await expect(page.locator('#packSelectionCount')).toHaveText('6 selected');
  await page.locator('#packName').fill('Primer pack');
  await page.locator('#packCreateButton').click();
  await expect(page.locator('.pack-card')).toHaveCount(1);
  await expect(page.locator('.pack-card')).toContainText('2 hiragana · 1 katakana · 1 kanji · 2 custom');
  await page.locator('#closePacksButton').click();
  await page.reload();
  await page.evaluate(async()=>{KTFBridge.applyCharacterSelection({hiragana:[],katakana:[],kanji:[]});await KTFCustomCollection.applySelection([]);});
  await page.locator('#openPacksButton').click();
  await expect(page.locator('.pack-card')).toHaveCount(1);
  await page.locator('.pack-load').click();
  await expect(page.locator('#hCount')).toHaveText('2');
  await expect(page.locator('#kCount')).toHaveText('1');
  await expect(page.locator('#jCount')).toHaveText('1');
  expect(await page.evaluate(()=>KTFCustomCollection.getSelection().sort())).toEqual(['pack-custom-kanji','pack-custom-word']);
  await page.evaluate(()=>KTFBridge.applyCharacterSelection({hiragana:['あ'],katakana:[],kanji:[]}));
  await page.locator('[data-pack-action=update]').click();
  await expect(page.locator('.pack-card')).toContainText('1 hiragana · 0 katakana · 0 kanji · 2 custom');
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('[data-pack-action=delete]').click();
  await expect(page.locator('.pack-card')).toHaveCount(0);
});
