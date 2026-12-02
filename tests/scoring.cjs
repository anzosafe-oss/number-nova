const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map(),storage=new Map();
function el(id){if(!nodes.has(id))nodes.set(id,{style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},getContext(){return{}},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)}
const env={document:{querySelector:()=>el('canvas'),getElementById:el,addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setTimeout:f=>f(),requestAnimationFrame:()=>{}};env.window=env;
vm.createContext(env);vm.runInContext(fs.readFileSync('dist/game.js','utf8').replace('reset();draw();','reset();'),env);const run=s=>vm.runInContext(s,env);
(async()=>{
for(const [tile,points] of [[4,1],[8,2],[16,3],[2048,10],[32768,14],[2**35,34]])assert.equal(run(`pointsForMerge(${tile})`),points);
run('board=[[2,2],[4],[],[],[]];score=0;roundStage=256');await run('resolveBoard([0,1])');assert.equal(run('score'),3,'4 earns one point then cascade to 8 earns two');
run('best=3;coins=67;roundStage=256;persistRound()');const current=env.NumberNova.exportState();assert.equal(current.scoreVersion,2);
assert.ok(env.NumberNova.restoreState(current));assert.equal(run('score'),3);
const old={...current,score:4000000,best:9000000};delete old.scoreVersion;delete old.legacyScores;
assert.ok(env.NumberNova.restoreState(old));assert.equal(run('score'),0);assert.equal(run('best'),0);assert.equal(run('coins'),67);assert.equal(JSON.stringify(env.NumberNova.exportState().board),JSON.stringify(old.board));
assert.equal(env.NumberNova.exportState().legacyScores.best,9000000,'legacy best archived');
run('board=[[2,2],[],[],[],[]]');await run('resolveBoard([0,1])');run('finishTurn()');assert.equal(run('score'),1);assert.equal(run('best'),1);
const migrated=env.NumberNova.exportState();assert.ok(env.NumberNova.restoreState(migrated));assert.equal(run('score'),1,'migration does not repeat');assert.equal(env.NumberNova.exportState().legacyScores.score,4000000);
run('coins=100;current=2;next=4;snapshot();score=50;goBack()');assert.equal(run('score'),1,'undo restores tier score');
console.log('Passed: tier scores, cascade totals, legacy migration and archive, board/coin preservation, reload and undo.');
})().catch(e=>{console.error(e);process.exitCode=1});
