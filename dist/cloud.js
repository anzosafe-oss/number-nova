/* Number Nova cloud saves. Supabase JS 2.86.0, vendored alongside the app. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), game = window.NumberNova;
  const client = window.supabase?.createClient('https://caajrctjlxehhofuwhag.supabase.co', 'sb_publishable_9MJ6QZaJ13nfuwYJyLZSmA_WAh0Rret', {
    auth: {storageKey:'ai-games-auth',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}
  });
  let user=null,ready=false,saving=false,dirty=false,revision=null,timer,epoch=0,opening=false;
  const status = text => { $('cloudStatus').textContent=text; };
  const render = () => {
    $('accountLabel').textContent = user ? user.email : 'Joacă fără cont sau conectează-te pentru salvare online.';
    $('authForm').hidden=!!user; $('signout').hidden=!user;
    $('account').textContent=user?'Cont':'Conectare';
    $('cloudReload').hidden=true;
  };
  function schedule(){clearTimeout(timer);if(!ready||!user)return;dirty=true;timer=setTimeout(flush,700);}
  async function flush(){
    clearTimeout(timer);
    if(!ready||!user||!dirty||saving)return;
    if(!game.isStable()){timer=setTimeout(flush,700);return;}
    saving=true;dirty=false;const owner=user.id,run=epoch,base=revision;
    const snapshot=game.exportState();
    const row={user_id:owner,best:snapshot.best,coins:snapshot.coins,unlocked:snapshot.unlocked,game_state:snapshot,revision:base===null?0:base+1,updated_at:new Date().toISOString()};
    status('Se salvează…');
    try {
      const table=client.from('number_nova_progress');
      const request=base===null?table.insert(row):table.update(row).eq('user_id',owner).eq('revision',base);
      const {data,error}=await request.select('revision').maybeSingle();
      if(run!==epoch)return;
      if(error?.code==='23505'||(!error&&!data)){
        ready=false;dirty=false;status('Runda a fost schimbată pe alt dispozitiv. Reîncarcă salvarea.');$('cloudReload').hidden=false;return;
      }
      if(error)throw error;
      revision=data.revision;status('Salvat în cont');
    }catch(error){if(run===epoch){dirty=true;status('Salvat pe dispozitiv · sincronizarea se reia la reconectare.');}}
    finally{saving=false;if(dirty&&ready&&run===epoch&&navigator.onLine)timer=setTimeout(flush,5000);}
  }
  async function loadUser(nextUser){
    const run=++epoch;clearTimeout(timer);ready=false;dirty=false;game.lock(true);user=nextUser;render();
    try{
      if(!user){game.useOwner('guest');revision=null;status('Salvare pe acest dispozitiv');ready=true;return;}
      status('Se încarcă salvarea…');
      const {data,error}=await client.from('number_nova_progress').select('*').eq('user_id',user.id).maybeSingle();
      if(run!==epoch)return;if(error)throw error;
      game.useOwner(user.id);revision=data?.revision??null;
      if(data&&!game.restoreState({...data.game_state,best:data.best,coins:data.coins,unlocked:data.unlocked}))throw new Error('invalid_save');
      ready=true;status(data?'Salvare încărcată':'Cont pregătit');if(!data)schedule();
    }catch(error){if(run===epoch){status('Nu am putut încărca salvarea. Reîncearcă pentru a continua în cont.');$('cloudReload').hidden=false;}}
    finally{if(run===epoch)game.lock(!!user&&!ready);}
  }
  window.NumberNovaCloud={queueSave:schedule,prepareUpdate:async()=>{if(opening||saving||!ready)return false;if(!user)return true;await flush();return ready&&!dirty&&!saving}};
  $('account').onclick=()=>{if(!game.isStable())return;game.lock(true);$('accountModal').showModal();};
  function closeAccount(){ $('accountModal').close();game.lock(!!user&&!ready);$('authPassword').value=''; }
  $('accountClose').onclick=closeAccount;
  $('accountModal').addEventListener('cancel',event=>{event.preventDefault();closeAccount();});
  $('cloudReload').onclick=()=>loadUser(user);
  function authMessage(error){
    if(error.message?.includes('Invalid login'))return 'Email sau parolă incorectă.';
    if(error.message?.includes('Email not confirmed'))return 'Confirmă mai întâi adresa de email.';
    if(error.status===429)return 'Prea multe încercări. Reîncearcă puțin mai târziu.';
    return 'Conectarea nu a reușit. Verifică datele și conexiunea.';
  }
  async function authenticate(signup){
    if(opening||!client||signup)return;
    if(!$('authForm').reportValidity())return;
    opening=true;$('signin').disabled=$('signup').disabled=true;$('authMessage').textContent='Se conectează…';
    try{
      const credentials={email:$('authEmail').value.trim(),password:$('authPassword').value};
      const {data,error}=signup?await client.auth.signUp(credentials):await client.auth.signInWithPassword(credentials);
      $('authPassword').value='';if(error)throw error;
      if(!data.session){$('authMessage').textContent='Verifică emailul pentru confirmarea contului, apoi revino și conectează-te aici.';return;}
      $('authMessage').textContent='';await loadUser(data.session.user);closeAccount();
    }catch(error){$('authMessage').textContent=authMessage(error);}
    finally{opening=false;$('signin').disabled=$('signup').disabled=false;}
  }
  $('authForm').onsubmit=event=>{event.preventDefault();authenticate(false);};
  $('signup').onclick=()=>authenticate(true);
  $('signout').onclick=async()=>{
    if(opening||saving)return;opening=true;$('signout').disabled=true;
    try{
      await flush();if(dirty||!ready){$('authMessage').textContent='Așteaptă sincronizarea salvării înainte de deconectare.';return;}
      const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;
      await loadUser(null);closeAccount();
    }catch(error){$('authMessage').textContent='Deconectarea nu a reușit. Reîncearcă.';}
    finally{opening=false;$('signout').disabled=false;}
  };
  addEventListener('online',()=>{if(ready&&dirty)flush();});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();});
  if(!client){status('Salvare locală · conectarea este indisponibilă');$('account').disabled=true;return;}
  // Never await Supabase methods inside onAuthStateChange (the SDK holds its auth lock).
  client.auth.onAuthStateChange((event,session)=>{
    if(opening||event==='INITIAL_SESSION')return;
    if(event==='SIGNED_OUT'&&user)setTimeout(()=>loadUser(null),0);
    else if (event === 'SIGNED_IN' && session?.user && session.user.id!==user?.id)setTimeout(()=>loadUser(session.user),0);
  });
  game.lock(true);
  client.auth.getSession().then(({data,error})=>{if(error)throw error;return loadUser(data.session?.user??null);}).catch(()=>{status('Conectarea este indisponibilă. Jocul continuă local.');game.lock(false);});
})();
