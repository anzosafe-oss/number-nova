const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8');const code=fs.readFileSync('dist/game.js','utf8').replace('reset();draw();','reset();');
const nodes=new Map(),saved=new Map();function el(id){if(!nodes.has(id))nodes.set(id,{style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},getContext(){return{}},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)}
const env={document:{querySelector:()=>el('canvas'),getElementById:el,addEventListener(){}},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},setTimeout:f=>{f()},requestAnimationFrame:()=>{}};env.window=env;vm.createContext(env);vm.runInContext(code,env);const run=s=>vm.runInContext(s,env);
(async()=>{
run('coins=35;toggleHammer();toggleHammer()');assert.equal(run('coins'),35,'cancel is free');
run('toggleHammer()');await run('smash(0,0)');assert.equal(run('coins'),35,'empty cell is free');assert.equal(run('hammerMode'),true);
await run('smash(1,0)');assert.equal(run('coins'),15);assert.equal(run('board[1].length'),0);assert.equal(run('hammerMode'),false);
run('goBack()');assert.equal(run('coins'),10);assert.equal(run('board[1][0]'),2);
const previous=run('current');run('switchBlock()');assert.equal(run('coins'),0);assert.notEqual(run('current'),previous);assert.equal(run('next'),4);
const after=run('current');run('switchBlock();goBack();toggleHammer()');assert.equal(run('coins'),0);assert.equal(run('current'),after);assert.equal(run('hammerMode'),false);
assert.equal(JSON.parse(saved.get('numberNovaProgress')).coins,0,'persist spending');
run('coins=30;busy=true;switchBlock();toggleHammer();goBack()');assert.equal(run('coins'),30,'busy guard');
run('busy=false;paused=true;switchBlock();toggleHammer();goBack()');assert.equal(run('coins'),30,'pause guard');
run('paused=false;board=[[2,4,2],[4],[],[],[]];history=[];hammerMode=true');await run('smash(0,1)');assert.equal(run('coins'),10);assert.equal(run('findMerge(board)'),null,'hammer settles cascades');
console.log('Passed: tool prices, cancel/empty cell, restore board, switch differs, insufficient funds, busy/pause guards, persistence and hammer cascade.');
})().catch(e=>{console.error(e);process.exitCode=1});
