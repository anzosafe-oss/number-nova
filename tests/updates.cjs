const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('dist/updates.js','utf8');
function harness(options={}){
 const events={},timers=new Map(),calls=[],navigations=[],account={disabled:false};let id=0;
 const state={busy:!!options.busy,dialog:!!options.dialog,hidden:false,cloudReady:options.cloudReady!==false,checkpoint:options.checkpoint!==false,locked:false,checks:0,flushes:0};
 const env={URL,location:{href:options.href||'https://example.test/number-nova/',replace:url=>navigations.push(url)},document:{visibilityState:'visible',activeElement:{tagName:'BODY'},querySelector:selector=>selector.startsWith('meta')?{content:'1.0.3'}:state.dialog?{}:null,getElementById:()=>account,addEventListener:(name,fn)=>events[name]=fn},setTimeout:(fn)=>{const n=++id;timers.set(n,fn);return n},clearTimeout:n=>timers.delete(n),addEventListener:(name,fn)=>events[name]=fn,NumberNova:{canUpdate:()=>!state.busy&&!state.locked,lock:value=>state.locked=value,checkpoint:()=>{state.checks++;return state.checkpoint}},NumberNovaCloud:{prepareUpdate:async()=>{state.flushes++;return state.cloudReady}},fetch:async(url,init)=>{calls.push({url,init});if(options.offline)throw Error('offline');if(url.includes('version.json'))return{ok:true,json:async()=>({version:options.version||'1.0.4'})};return{ok:true,text:async()=>'<meta name="app-version" content="'+(options.htmlVersion||options.version||'1.0.4')+'">'}}};
 env.window=env;vm.createContext(env);vm.runInContext(code,env);
 return{env,state,calls,navigations,events,timers,account,async tick(){const entry=timers.entries().next().value;if(entry){timers.delete(entry[0]);await entry[1]();}await settle();}};
}
async function settle(){for(let i=0;i<30;i++)await Promise.resolve()}
(async()=>{
 const current=harness({version:'1.0.3'});await settle();assert.equal(current.navigations.length,0);assert.equal(current.state.checks,0);
 const older=harness({version:'1.0.2'});await settle();assert.equal(older.navigations.length,0,'no downgrade');
 const offline=harness({offline:true});await settle();assert.equal(offline.navigations.length,0);assert.equal(offline.state.locked,false);
 const valid=harness();await settle();assert.equal(valid.navigations[0],'https://example.test/number-nova/index.html?nv=1.0.4');assert.equal(valid.state.flushes,1);assert.equal(valid.state.checks,2);assert.ok(valid.calls.every(x=>x.init.cache==='no-store'));assert.ok(valid.calls[0].url.includes('version.json?_='));
 const busy=harness({busy:true});await settle();assert.equal(busy.navigations.length,0);busy.state.busy=false;await busy.tick();assert.equal(busy.navigations.length,1,'wait until animation settles');
 const dialog=harness({dialog:true});await settle();assert.equal(dialog.calls.length,1,'verify version even with open dialog');dialog.state.dialog=false;await dialog.tick();assert.equal(dialog.navigations.length,1);
 const cloud=harness({cloudReady:false});await settle();assert.equal(cloud.navigations.length,0);assert.equal(cloud.state.locked,false);cloud.state.cloudReady=true;await cloud.tick();assert.equal(cloud.navigations.length,1,'defer until cloud save succeeds');
 const storage=harness({checkpoint:false});await settle();assert.equal(storage.navigations.length,0,'never reload without local save');assert.equal(storage.account.disabled,false);
 const stale=harness({htmlVersion:'1.0.3'});await settle();assert.equal(stale.navigations.length,0,'wait for matching deployed HTML');
 const loop=harness({href:'https://example.test/number-nova/index.html?nv=1.0.4'});await settle();assert.equal(loop.navigations.length,0,'stale browser response cannot loop');
 const resume=harness({version:'1.0.3'});await settle();const before=resume.calls.length;await resume.events.online();await settle();assert.ok(resume.calls.length>before,'recheck when online');
 const html=fs.readFileSync('dist/index.html','utf8'),version=JSON.parse(fs.readFileSync('dist/version.json','utf8')).version;
 assert.ok(html.includes('name="app-version" content="'+version+'"'));for(const asset of ['game.js','cloud.js','updates.js'])assert.ok(html.includes(asset+'?v='+version),'versioned '+asset);
 console.log('Passed: version/no downgrade, no-cache, launch/resume, offline fallback, checkpoint/cloud save, busy/dialog deferral, deployment consistency and reload-loop protection.');
})().catch(error=>{console.error(error);process.exitCode=1});
