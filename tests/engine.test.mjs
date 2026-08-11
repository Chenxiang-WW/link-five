import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const code = fs.readFileSync(path.join(root, 'js', 'engine.js'), 'utf8');
const context = { window: {}, Math, Set, Object, Array, Error };
vm.runInNewContext(code, context);
const E = context.window.LinkFiveEngine;
assert.ok(E, 'global engine should be exposed');

const cards = Array.from({length:39},(_,i)=>String(i+1).padStart(2,'0'));
const classic = E.generateBoard({size:11,copies:3,activeIds:cards,wildIndices:[0,10,110,120],rng:()=>0.42});
assert.equal(classic.length,121);
for (const i of [0,10,110,120]) assert.equal(classic[i], E.WILD);
const counts = Object.fromEntries(cards.map(c=>[c,0]));
for (const id of classic) if(id!==E.WILD) counts[id]++;
assert.ok(Object.values(counts).every(v=>v===3),'classic counts');

const owners=Array(25).fill(null); owners[12]='wild';
for (const i of [5,6,7,8,9]) owners[i]='red';
const completed={red:[],blue:[]};
const added=E.registerSequences({placed:7,player:'red',owners,size:5,completed});
assert.equal(added.length,1);
assert.equal(E.protectedIndices(completed).size,5);

const board=Array(9).fill('01');
const owner9=Array(9).fill(null); owner9[4]='red';
const targets=E.targetIndices({board,owners:owner9,card:{id:'01',kind:'normal'},opponent:'blue',completed:{red:[],blue:[]}});
assert.deepEqual(targets,[0,1,2,3,5,6,7,8]);

const tc=E.chooseTimeoutCard({hand:['dead'],pool:['legal'],getTargets:id=>id==='legal'?[1]:[]}); assert.equal(tc.cardId,'legal'); assert.equal(tc.deadDiscardCount,1); assert.equal(tc.source,'pool');
console.log('Link Five v4.9 engine tests: PASS');
