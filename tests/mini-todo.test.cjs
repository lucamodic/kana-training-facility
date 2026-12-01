const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const release=require('./release-info.cjs');

const html=fs.readFileSync('index.html','utf8');
const script=fs.readFileSync('mini-todo.js','utf8');
const styles=fs.readFileSync('styles.css','utf8');
const packs=fs.readFileSync('packs.js','utf8');
const sw=fs.readFileSync('sw.js','utf8');

test('mini to-do supports text and pack tasks with repeat targets',()=>{
  for(const id of ['miniTodo','miniTodoTitlebar','miniTodoForm','miniTodoType','miniTodoText','miniTodoPack','miniTodoCount','miniTodoList'])assert.match(html,new RegExp(`id="${id}"`));
  assert.match(html,/option value="text"/);
  assert.match(html,/option value="pack"/);
  assert.match(html,/id="miniTodoCount"[^>]+min="1"[^>]+max="99"/);
  assert.match(script,/type:'text'/);
  assert.match(script,/type:'pack'/);
  assert.match(script,/completed:0/);
  assert.match(script,/Math\.min\(task\.target, task\.completed \+ 1\)/);
});

test('mini to-do is movable, persistent, pack-aware and offline-ready',()=>{
  assert.match(styles,/\.mini-todo\.is-dragging/);
  assert.match(script,/setPointerCapture/);
  assert.match(script,/ArrowLeft/);
  assert.match(script,/ktf-mini-todos-v1/);
  assert.match(script,/ktf-mini-todo-position-v1/);
  assert.match(script,/KTFPacks/);
  assert.match(packs,/window\.KTFPacks/);
  assert.match(packs,/ktf:packschanged/);
  assert.ok(html.includes(`mini-todo.js?v=${release.version}`));
  assert.ok(sw.includes(`'./mini-todo.js?v=${release.version}'`));
});
