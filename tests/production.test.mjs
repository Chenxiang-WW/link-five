import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const app=fs.readFileSync(path.join(root,'js','app.js'),'utf8');
const engine=fs.readFileSync(path.join(root,'js','engine.js'),'utf8');
const css=fs.readFileSync(path.join(root,'css','app.css'),'utf8');
assert.ok(index.includes('src="./js/engine.js" defer'));
assert.ok(index.includes('src="./js/app.js" defer'));
assert.ok(!index.includes('type="module"'));
assert.ok(!app.match(/^import\s/m));
assert.ok(!engine.match(/^export\s/m));
assert.ok(css.includes('grid-template-columns:repeat(5,minmax(0,1fr))'),'hand must use five fixed columns');
assert.ok(css.includes('.hand::-webkit-scrollbar{display:none}'),'hand scrollbar should be hidden');
assert.ok(css.includes('overflow:visible;'),'hand must not require horizontal scrolling');
assert.ok(css.includes('.game-mobile-tool{display:none}'),'mobile top utility class must exist');
assert.ok(css.includes('.utility-row,.message-card,.selection-preview{display:none!important}'),'secondary phone UI must yield space');
assert.ok(css.includes('grid-template-rows:min(calc(100vw),calc(100dvh - 212px)) minmax(0,1fr)'),'portrait layout must prioritize the board');
assert.ok(css.includes('grid-template-columns:repeat(5,minmax(0,1fr))'),'hand must remain five columns');
assert.ok(app.includes('class=\"brand-logo home\"'),'home must use the supplied boxed logo');
assert.ok(!app.includes('class=\"brandline\"'),'home must not duplicate the Link Five title');

const files=[];
for(const dir of ['assets/cards','assets/special','assets/logo','assets/sounds']){
  for(const f of fs.readdirSync(path.join(root,dir))) files.push(path.join(dir,f));
}
for(const f of files) assert.ok(fs.statSync(path.join(root,f)).size>0,`empty asset: ${f}`);
console.log(`Link Five v4.9 production static checks: PASS (${files.length} assets)`);
