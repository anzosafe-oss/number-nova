const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8');const code=fs.readFileSync('dist/game.js','utf8').replace('reset();draw();','reset();');
const nodes=new Map(),saved=new Map();function el(id){if(!nodes.has(id))nodes.set(id,{style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},getContext(){return{}},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)}
const env={document:{querySelector:()=>el('canvas'),getElementById:el,addEventListener(){}},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},setTimeout:f=>{f()},requestAnimationFrame:()=>{}};env.window=env;vm.createContext(env);vm.runInContext(code,env);const run=s=>vm.runInContext(s,env);
(async()=>{
assert.equal(run('formatBlock(512)'), '512');assert.equal(run('formatBlock(1024)'), '1k');assert.equal(run('formatBlock(2048)'), '2k');assert.equal(run('formatBlock(4096)'), '4k');assert.equal(run('formatBlock(1048576)'), '1M');
run('coins=0;unlocked=4096;board=[[256,256],[512],[],[],[]];busy=true');
const cascade=run('resolveBoard([0,1])');
await new Promise(setImmediate);
assert.equal(run('pendingStage'),512,'show 512 even if previously unlocked');assert.ok(el('stageModal').open);assert.equal(el('levelTitle').textContent,'Ai trecut la nivelul 2!');assert.equal(run('board[0][0]'),512,'pause cascade at threshold');
run('claimStage()');await new Promise(setImmediate);assert.equal(run('pendingStage'),1024);assert.equal(el('stageValue').textContent,'1k');assert.equal(run('coins'),50);
run('claimStage()');await cascade;assert.equal(run('coins'),105);assert.equal(run('roundStage'),1024);assert.equal(el('stageTarget').textContent,'Nivel 3 · Țintă: 2k');
await run('checkStages()');assert.equal(run('coins'),105,'same threshold cannot pay twice');assert.equal(run('claimResolve'),null);
run('reset();board=[[512],[],[],[],[]]');const replay=run('checkStages()');assert.equal(run('pendingStage'),512,'new round starts at 512');run('claimStage()');await replay;assert.equal(run('coins'),155,'new round reward');
console.log('Passed: compact cube labels, 512 and 1k dialogs during cascade, replay despite old unlocks, per-round rewards and next target.');
})().catch(e=>{console.error(e);process.exitCode=1});
