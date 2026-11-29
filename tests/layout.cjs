const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('dist/game.js','utf8').replace('reset();draw();','reset();');
const nodes=new Map(),events={},storage=new Map();let rect={left:10,top:160,width:382,height:589};
function el(id){if(!nodes.has(id))nodes.set(id,{height:700,width:500,style:{},classList:{toggle(){}},setAttribute(){},addEventListener(name,fn){if(id==='canvas')events[name]=fn},getBoundingClientRect:()=>rect,getContext(){return{}},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)}
const env={document:{querySelector:()=>el('canvas'),getElementById:el,addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setTimeout:fn=>fn(),requestAnimationFrame:fn=>fn()};env.window=env;vm.createContext(env);vm.runInContext(code,env);const run=s=>vm.runInContext(s,env);
(async()=>{
for(const height of [535,589,660,790]){
 rect.height=height;run('resizeBoard()');
 const logical=run('boardView.height'),pitch=run('boardView.pitch');assert.ok(Math.abs(logical-500*height/rect.width)<1,'logical aspect follows available pixels');assert.ok(pitch>=82,'tiles never overlap their row');
 run('board=[[2,4,8,16],[],[],[],[]];coins=100;hammerMode=true;busy=paused=over=cloudLock=false');
 const x=rect.left+58/500*rect.width,y=rect.top+(51+3*pitch)/logical*height;
 events.pointerdown({preventDefault(){},clientX:x,clientY:y});for(let i=0;i<20;i++)await Promise.resolve();
 assert.deepEqual(Array.from(run('board[0]')),[2,4,8],'tap must hit the chosen row after resize');assert.equal(run('coins'),80);
 run('board=[[],[4],[32],[],[]];current=2;next=4;history=[];busy=paused=over=hammerMode=cloudLock=false');
 await run('fire(0)');assert.equal(run('board[0][0]'),2,'shot lands correctly on tall board');assert.equal(run('shot'),null);assert.equal(run('busy'),false);
}
const html=fs.readFileSync('dist/index.html','utf8');assert.equal((html.match(/id="coins"/g)||[]).length,1);assert.equal((html.match(/id="restart"/g)||[]).length,1);assert.ok(html.indexOf('id="restart"')>html.indexOf('<dialog id="modal"'),'new game remains available in pause');
console.log('Passed: logical board resizing, tile separation, accurate hammer hit coordinates, tall-board launch/landing and retained controls.');
})().catch(error=>{console.error(error);process.exitCode=1});
