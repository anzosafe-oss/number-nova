const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8');
const gameCode=fs.readFileSync('dist/game.js','utf8').replace('reset();draw();','reset();');
const nodes=new Map(),saved=new Map(),timers=new Map();let timerId=0,authCallback;
function el(id){if(!nodes.has(id))nodes.set(id,{style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},getContext(){return{}},showModal(){this.open=true},close(){this.open=false},reportValidity(){return true},value:''});return nodes.get(id)}
let session=null,remote=null,fail=false,writes=0;
class Query{
 constructor(){this.filters=[];this.mode='read'}
 select(){return this} eq(k,v){this.filters.push([k,v]);return this}
 insert(row){this.mode='insert';this.row=structuredClone(row);return this}
 update(row){this.mode='update';this.row=structuredClone(row);return this}
 async maybeSingle(){if(fail)return{error:{message:'offline'},data:null};if(this.mode==='read')return{data:remote?structuredClone(remote):null,error:null};
 if(this.mode==='insert'&&remote)return{error:{code:'23505'},data:null};
 if(this.mode==='update'&&!this.filters.every(([k,v])=>remote?.[k]===v))return{data:null,error:null};
 remote=structuredClone(this.row);writes++;return{data:{revision:remote.revision},error:null}}
}
const client={from:()=>new Query(),auth:{getSession:async()=>({data:{session}}),onAuthStateChange:cb=>{authCallback=cb},signInWithPassword:async()=>({data:{session}}),signOut:async()=>({error:null})}};
const env={document:{querySelector:()=>el('canvas'),getElementById:el,addEventListener(){},visibilityState:'visible'},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},setTimeout:(fn,ms)=>{const id=++timerId;timers.set(id,{fn,ms});return id},clearTimeout:id=>timers.delete(id),requestAnimationFrame:()=>{},addEventListener(){},navigator:{onLine:true},supabase:{createClient:()=>client}};
env.window=env;vm.createContext(env);vm.runInContext(gameCode,env);const run=s=>vm.runInContext(s,env);
async function settle(){for(let i=0;i<20;i++)await Promise.resolve()}
async function tick(ms=700){for(const [id,t]of timers){if(t.ms===ms){timers.delete(id);t.fn();break}}await settle()}
(async()=>{
run('board=[[512],[2],[],[],[]];roundStage=512;coins=37;score=120;best=120;persistRound()');
const guest=JSON.stringify(env.NumberNova.exportState());
assert.equal(env.NumberNova.restoreState({board:[[999]]}),false,'reject corrupt save');
run('cloudLock=true;current=2');await run('fire(0)');assert.equal(run('board[0].length'),1,'loading guard');run('cloudLock=false');
vm.runInContext(fs.readFileSync('dist/cloud.js','utf8'),env);await settle();
assert.equal(run('coins'),37,'guest round survives init');
session={user:{id:'player-a',email:'player@example.invalid'}};
el('authEmail').value='player@example.invalid';el('authPassword').value='test-password';
el('authForm').onsubmit({preventDefault(){}});await settle();await tick();
assert.equal(remote.user_id,'player-a');assert.equal(remote.coins,0,'guest coins are not copied into new account');assert.equal(el('authPassword').value,'');
run('coins=50;persistRound()');await tick();assert.equal(remote.coins,50,'successful cloud save');
fail=true;run('coins=65;persistRound()');await tick();assert.equal(remote.coins,50);assert.ok(el('cloudStatus').textContent.includes('dispozitiv'),'honest offline status');
fail=false;await tick(5000);assert.equal(remote.coins,65,'retry retains changes');
remote.revision++;run('coins=70;persistRound()');await tick();assert.equal(remote.coins,65,'conflicting save not overwritten');assert.equal(el('cloudReload').hidden,false);
await el('cloudReload').onclick();await settle();assert.equal(run('coins'),65,'explicit reload uses cloud round');
await el('signout').onclick();await settle();assert.equal(JSON.stringify(env.NumberNova.exportState()),guest,'logout restores separate guest game');
assert.ok(writes>=3);console.log('Passed: valid state restore, local round, loading guard, account isolation, cloud saves, offline retry, conflict recovery and logout.');
})().catch(e=>{console.error(e);process.exitCode=1});
