const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8');const code=fs.readFileSync('dist/game.js','utf8').replace('reset();draw();','reset();');
const nodes=new Map(),saved=new Map();function el(id){if(!nodes.has(id))nodes.set(id,{style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},getContext(){return{}},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)}
const env={document:{querySelector:()=>el('canvas'),getElementById:el,addEventListener(){}},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},setTimeout:f=>{f()},requestAnimationFrame:()=>{}};env.window=env;vm.createContext(env);vm.runInContext(code,env);const run=s=>vm.runInContext(s,env);
(async()=>{
assert.deepEqual(Array.from(run('spawnValues()')),[2,4,8,16]);
for(const [peak,min,max]of [[512,4,64],[1024,8,128],[2048,16,256],[4096,32,512],[8192,64,1024],[16384,128,2048],[32768,256,4096],[65536,512,8192]]){
run(`board=[[${peak}],[],[],[],[]];roundStage=${peak}`);const values=Array.from(run('spawnValues()'));assert.equal(values[0],min);assert.equal(values.at(-1),max);
for(let i=0;i<1000;i++)assert.ok(values.includes(run('rand()')));
}
run('board=[[4096],[],[],[],[]];roundStage=4096');run('board[1]=[2,4,8]');const options=Array.from(run('spawnOptions()'));const total=options.reduce((s,i)=>s+i.weight,0);assert.ok(options.find(i=>i.value===2).weight/total<.1);assert.ok(options.find(i=>i.value===32).weight>options.find(i=>i.value===2).weight);
for(const option of options){const before=options.slice(0,options.indexOf(option)).reduce((s,i)=>s+i.weight,0);run(`Math.random=()=>${(before+option.weight/2)/total}`);assert.equal(run('rand()'),option.value,'weighted selection interval')}
run('Math.random=()=>.5;current=32;next=2;coins=20;switchBlock()');assert.ok(run('spawnValues().includes(current)&&current!==32'));assert.equal(run('coins'),10);run('normalizeNext()');assert.equal(run('next'),2,'small queued piece retained');
run('board=[[2],[],[],[],[]]');assert.equal(run('spawnValues().at(-1)'),512,'level survives destruction');run('reset()');assert.equal(run('spawnValues().at(-1)'),16,'new round range');

for(const [stage,value] of Array.from({length:22},(_,i)=>[2**(i+9),2**(i+1)])){
run(`roundStage=${stage/2};board=[[${stage}],[],[],[],[]]`);assert.ok(run(`spawnValues().includes(${value})`),'available before reward');
run(`roundStage=${stage};current=${value};next=${value}`);assert.ok(!run(`spawnValues().includes(${value})`),'absent small value excluded at threshold');
run('normalizeQueue()');assert.notEqual(run('current'),value);assert.notEqual(run('next'),value);
run(`board[1]=[${value}];current=${value};next=${value};normalizeQueue()`);assert.equal(run('current'),value);assert.equal(run('next'),value);
run(`coins=100;hammerMode=true;busy=false;paused=false;over=false`);await run('smash(1,0)');assert.notEqual(run('current'),value,'hammer removes obsolete current');assert.notEqual(run('next'),value,'hammer removes obsolete next');
run('goBack()');assert.ok(run(`board[1].includes(${value})`),'undo restores small value');assert.equal(run('current'),value);assert.equal(run('next'),value);
}
run('roundStage=2048;board=[[2048],[2],[4],[8],[]]');assert.deepEqual(Array.from(run('spawnValues()')).slice(0,3),[2,4,8]);
run('roundStage=2**30;board=[[2**30],[2],[16],[64],[]]');for(const value of [2,16,64])assert.ok(run(`spawnValues().includes(${value})`),'old small blocks stay available while on board');
run('reset()');assert.deepEqual(Array.from(run('spawnValues()')),[2,4,8,16]);
console.log('Passed: all 22 thresholds from 512 to 1B, board exceptions, current/next queue, hammer, undo, reset, weighted generation.');
})().catch(e=>{console.error(e);process.exitCode=1});
