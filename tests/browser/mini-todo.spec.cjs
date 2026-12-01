const {test,expect}=require('@playwright/test');

test('mini to-do matches the floating clock and the brand star stays beside the title',async({page})=>{
  await page.setViewportSize({width:436,height:800});
  await page.goto('/');
  const appearance=await page.evaluate(()=>{
    const todo=document.getElementById('miniTodo');
    const clock=document.getElementById('globalStudyClock');
    const todoBar=document.getElementById('miniTodoTitlebar');
    const clockBar=clock.querySelector('.study-clock-titlebar');
    const title=document.querySelector('.brand-title');
    const star=document.querySelector('.brand-star');
    const titleText=document.createRange();
    titleText.setStart(title.firstChild,0);
    titleText.setEnd(title.firstChild,title.firstChild.length);
    const css=node=>getComputedStyle(node);
    return {
      todoWidth:todo.getBoundingClientRect().width,
      clockWidth:clock.getBoundingClientRect().width,
      todoPadding:`${css(todoBar).paddingTop} ${css(todoBar).paddingRight} ${css(todoBar).paddingBottom} ${css(todoBar).paddingLeft}`,
      clockPadding:`${css(clockBar).paddingTop} ${css(clockBar).paddingRight} ${css(clockBar).paddingBottom} ${css(clockBar).paddingLeft}`,
      todoRadius:css(todo).borderRadius,
      clockRadius:css(clock.querySelector('.study-clock-card')).borderRadius,
      titleWhiteSpace:css(title).whiteSpace,
      textTop:titleText.getBoundingClientRect().top,
      starTop:star.getBoundingClientRect().top
    };
  });
  expect(appearance.todoWidth).toBe(appearance.clockWidth);
  expect(appearance.todoPadding).toBe(appearance.clockPadding);
  expect(appearance.todoRadius).toBe(appearance.clockRadius);
  expect(appearance.titleWhiteSpace).toBe('nowrap');
  expect(Math.abs(appearance.textTop-appearance.starTop)).toBeLessThan(4);
});

test('mini to-do tracks repeated text and pack tasks and survives reload',async({page})=>{
  await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:4173')?route.continue():route.abort());
  await page.goto('/');
  await page.locator('#miniTodoMinimize').click();
  await page.locator('#miniTodoText').fill('Repasar partículas');
  await page.locator('#miniTodoCount').fill('3');
  await page.locator('#miniTodoAdd').click();
  await expect(page.locator('.mini-todo-item')).toContainText('Repasar partículas');
  await expect(page.locator('.mini-todo-item')).toContainText('0 of 3');
  await page.locator('[data-todo-action=complete]').click();
  await page.locator('[data-todo-action=complete]').click();
  await expect(page.locator('.mini-todo-item')).toContainText('2 of 3');
  await page.locator('[data-todo-action=undo]').click();
  await expect(page.locator('.mini-todo-item')).toContainText('1 of 3');

  await page.evaluate(()=>KTFBridge.applyCharacterSelection({hiragana:['あ'],katakana:[],kanji:[]}));
  await page.locator('#openPacksButton').click();
  await page.locator('#packName').fill('Semana 1');
  await page.locator('#packCreateButton').click();
  await page.locator('#closePacksButton').click();
  await page.locator('#miniTodoType').selectOption('pack');
  await expect(page.locator('#miniTodoPack')).toContainText('Semana 1');
  await page.locator('#miniTodoCount').fill('2');
  await page.locator('#miniTodoAdd').click();
  await expect(page.locator('.mini-todo-item')).toHaveCount(2);
  await expect(page.locator('.mini-todo-item').nth(1)).toContainText('Complete Semana 1');
  await page.reload();
  await expect(page.locator('#miniTodo')).not.toHaveClass(/is-minimized/);
  await expect(page.locator('.mini-todo-item')).toHaveCount(2);
  await expect(page.locator('.mini-todo-item').first()).toContainText('1 of 3');
});
