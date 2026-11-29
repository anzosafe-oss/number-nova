/* Verify the published release on launch/resume without discarding a round. */
(() => {
  'use strict';
  const current=document.querySelector('meta[name="app-version"]')?.content;
  if(!current)return;
  const newer=(candidate,base)=>{
    if(!/^\d+\.\d+\.\d+$/.test(candidate))return false;
    const a=candidate.split('.').map(Number),b=base.split('.').map(Number);
    for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i];}return false;
  };
  let checking=false,updating=false,pending=null,retry=null,lastCheck=-Infinity;
  const safe=()=>document.visibilityState!=='hidden'&&!document.querySelector('dialog[open]')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'');
  const defer=()=>{clearTimeout(retry);retry=setTimeout(apply,1500);};
  async function apply(){
    const game=window.NumberNova;
    if(!pending||updating)return;
    if(!game?.canUpdate()||!safe()){defer();return;}
    updating=true;game.lock(true);
    const account=document.getElementById('account'),wasDisabled=account?.disabled;
    if(account)account.disabled=true;
    let navigating=false;
    try{
      // A verified local checkpoint is required even for guest play.
      if(!game.checkpoint())return;
      if(window.NumberNovaCloud&&!await window.NumberNovaCloud.prepareUpdate())return;
      if(!safe())return;
      const target=new URL('./index.html',location.href);target.searchParams.set('nv',pending);
      // Verify Pages has finished deploying both the version marker and HTML.
      const response=await fetch(target.href,{cache:'no-store',credentials:'same-origin'});
      if(!response.ok)return;
      const html=await response.text();
      const advertised=html.match(/<meta\s+name="app-version"\s+content="([^"]+)"/i)?.[1];
      if(advertised!==pending||!game.checkpoint())return;
      navigating=true;location.replace(target.href);
    }catch{/* Stay on the functioning version when offline or Pages is unavailable. */}
    finally{
      if(!navigating){updating=false;game.lock(false);if(account)account.disabled=wasDisabled;defer();}
    }
  }
  async function check(force=false){
    if(checking||updating||document.visibilityState==='hidden'||(!force&&Date.now()-lastCheck<5000))return;
    checking=true;lastCheck=Date.now();
    try{
      const url=new URL('./version.json',location.href);url.searchParams.set('_',String(Date.now()));
      const response=await fetch(url.href,{cache:'no-store',credentials:'same-origin'});
      if(!response.ok)return;
      const data=await response.json();
      if(!newer(data.version,current))return;
      // A stale navigation response must never cause a reload loop.
      if(new URL(location.href).searchParams.get('nv')===data.version)return;
      pending=data.version;
    }catch{/* Network errors are not a reason to interrupt the game. */}
    finally{checking=false;}
    if(pending)await apply();
  }
  window.NumberNovaUpdates={check,get updating(){return updating}};
  addEventListener('pageshow',()=>check());
  addEventListener('online',()=>check(true));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check();});
  check();
})();
