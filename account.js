// Supabase Auth and private, revisioned progress sync for a static site.
const accountState={session:null,ready:false,mode:"login",message:"",error:false,
  remember:false,recovery:false,revision:0,dirty:false,syncing:false,timer:null,epoch:0};
const sessionKey="microquest.auth.session";
function authConfigured(){
  try {
    const u=new URL(microquestAuthConfig.url);
    const key=microquestAuthConfig.publishableKey;
    let validKey=/^sb_publishable_[A-Za-z0-9_-]+$/.test(key);
    if(!validKey&&key.split(".").length===3){
      let payload=JSON.parse(atob(key.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));
      validKey=payload.role==="anon";
    }
    return u.protocol==="https:"&&/^[a-z0-9-]+\.supabase\.co$/.test(u.hostname)&&
      u.pathname==="/"&&!u.search&&!u.hash&&validKey&&location.protocol!=="file:";
  }catch(e){return false}
}
function accountUrl(){return microquestAuthConfig.url.replace(/\/$/,"")}
function redirectUrl(){return new URL("./",location.href).href.split("#")[0].split("?")[0]}
function accountMessage(message,error=false){
  accountState.message=message;accountState.error=error;
  const el=document.getElementById("account-status");
  if(el){el.textContent=message;el.className="account-status "+(error?"bad":"");el.hidden=!message}
}
async function authFetch(path,{method="GET",body,token}={}){
  if(!authConfigured())throw Error("Account service is not configured.");
  let headers={apikey:microquestAuthConfig.publishableKey};
  if(body!==undefined)headers["Content-Type"]="application/json";
  if(token)headers.Authorization="Bearer "+token;
  let response=await fetch(accountUrl()+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
  let text=await response.text(),data=null;
  try{data=text?JSON.parse(text):null}catch(e){}
  if(!response.ok){
    let e=Error(data?.msg||data?.error_description||data?.message||data?.error||"Account request failed.");
    e.status=response.status;e.code=data?.code;throw e;
  }
  return data;
}
function readJson(storage,key,fallback=null){
  try{return JSON.parse(storage.getItem(key)||"null")??fallback}catch(e){return fallback}
}
function writeJson(storage,key,value){try{storage.setItem(key,JSON.stringify(value))}catch(e){}}
function removeStoredSession(){
  try{sessionStorage.removeItem(sessionKey);localStorage.removeItem(sessionKey)}catch(e){}
}
function storeSession(){
  removeStoredSession();
  if(accountState.session)writeJson(accountState.remember?localStorage:sessionStorage,sessionKey,accountState.session);
}
function makeSession(data){
  if(!data?.access_token||!data?.refresh_token||!data?.user?.id)throw Error("Incomplete sign-in response.");
  return {access_token:data.access_token,refresh_token:data.refresh_token,user:{id:data.user.id,email:data.user.email||""},
    expires_at:data.expires_at||Math.floor(Date.now()/1000)+(data.expires_in||3600)};
}
async function accessToken(force=false){
  let s=accountState.session;if(!s)throw Error("Please sign in again.");
  if(!force&&s.expires_at>Date.now()/1000+60)return s.access_token;
  if(accountState.refreshPromise)return accountState.refreshPromise;
  let epoch=accountState.epoch;
  accountState.refreshPromise=(async()=>{
    let result=await authFetch("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token:s.refresh_token}});
    if(epoch!==accountState.epoch)throw Error("Account changed.");
    accountState.session=makeSession(result);storeSession();return accountState.session.access_token;
  })();
  try{return await accountState.refreshPromise}finally{accountState.refreshPromise=null}
}
async function dataFetch(path,opts={}){
  let token=await accessToken();
  try{return await authFetch(path,{...opts,token})}
  catch(e){if(e.status!==401)throw e;token=await accessToken(true);return authFetch(path,{...opts,token})}
}
const accountCacheKey=id=>"microquest.account."+id;
function emptyProgress(){return {complete:[],runs:0,lab:"",drafts:{},projectSteps:{},draftBackups:[]}}
function normalizeProgress(raw){
  let out=emptyProgress();if(!raw||typeof raw!=="object")return out;
  out.complete=Array.isArray(raw.complete)?[...new Set(raw.complete.filter(i=>Number.isInteger(i)&&i>=0&&i<lessons.length))]:[];
  out.runs=Number.isFinite(raw.runs)?Math.max(0,Math.floor(raw.runs)):0;
  out.lab=typeof raw.lab==="string"?raw.lab:"";
  if(raw.drafts&&typeof raw.drafts==="object")for(let [k,v] of Object.entries(raw.drafts))
    if(/^[a-zA-Z0-9_:.-]{1,80}$/.test(k)&&!["__proto__","constructor","prototype"].includes(k)&&typeof v==="string")out.drafts[k]=v;
  for(let p of projects){let n=Number(raw.projectSteps?.[p.id])||0;out.projectSteps[p.id]=Math.max(0,Math.min(3,Math.floor(n)))}
  if(Array.isArray(raw.draftBackups))out.draftBackups=raw.draftBackups.filter(x=>x&&typeof x.key==="string"&&typeof x.text==="string").slice(-20);
  return out;
}
function mergeProgress(remote,local){
  let a=normalizeProgress(remote),b=normalizeProgress(local);
  a.complete=[...new Set([...a.complete,...b.complete])];a.runs=Math.max(a.runs,b.runs);
  a.draftBackups=[...a.draftBackups,...b.draftBackups].slice(-20);
  function backup(key,text){if(text&& !a.draftBackups.some(x=>x.key===key&&x.text===text))a.draftBackups.push({key,text})}
  for(let [k,v] of Object.entries(b.drafts)){if(a.drafts[k]!==undefined&&a.drafts[k]!==v)backup(k,a.drafts[k]);a.drafts[k]=v}
  if(b.lab){if(a.lab&&a.lab!==b.lab)backup("lab",a.lab);a.lab=b.lab}
  for(let p of projects)a.projectSteps[p.id]=Math.max(a.projectSteps[p.id]||0,b.projectSteps[p.id]||0);
  a.draftBackups=a.draftBackups.slice(-20);return a;
}
function writeAccountCache(){
  let s=accountState.session;if(!s||!accountState.ready)return;
  writeJson(localStorage,accountCacheKey(s.user.id),{progress:saved,revision:accountState.revision,dirty:accountState.dirty});
}
function accountProgressChanged(){
  if(!accountState.session||!accountState.ready)return;
  accountState.dirty=true;writeAccountCache();queueAccountSync();
}
function queueAccountSync(){
  if(accountState.timer)clearTimeout(accountState.timer);
  accountState.timer=setTimeout(()=>{accountState.timer=null;syncAccount()},800);
}
async function readCloudProgress(){
  let id=accountState.session.user.id;
  let rows=await dataFetch("/rest/v1/microquest_progress?user_id=eq."+encodeURIComponent(id)+"&select=data,revision");
  return rows[0]||null;
}
async function syncAccount(){
  if(!accountState.session||!accountState.ready||accountState.recovery||accountState.syncing)return;
  let epoch=accountState.epoch;accountState.syncing=true;
  accountMessage("Syncing progress…");
  try{
    for(let attempt=0;attempt<3;attempt++){
      if(epoch!==accountState.epoch)return;
      let snapshot=JSON.stringify(saved);
      try{
        let rev=await dataFetch("/rest/v1/rpc/save_microquest_progress",{method:"POST",
          body:{p_data:JSON.parse(snapshot),p_expected_revision:accountState.revision}});
        if(epoch!==accountState.epoch)return;
        accountState.revision=Number(rev);accountState.dirty=JSON.stringify(saved)!==snapshot;
        writeAccountCache();accountMessage(accountState.dirty?"Changes waiting to sync.":"Progress synced.");
        if(accountState.dirty)queueAccountSync();
        return;
      }catch(e){
        if(e.code!=="40001")throw e;
        let latest=await readCloudProgress();if(epoch!==accountState.epoch)return;
        saved=mergeProgress(latest?.data,saved);accountState.revision=Number(latest?.revision)||0;
        accountState.dirty=true;writeAccountCache();
      }
    }
    throw Error("Progress changed repeatedly. Try syncing again.");
  }catch(e){
    if(epoch===accountState.epoch){accountState.dirty=true;writeAccountCache();accountMessage("Sync unavailable. Your changes remain on this device. "+e.message,true)}
  }finally{if(epoch===accountState.epoch)accountState.syncing=false}
}
async function activateAccount(session,remember=false,recovery=false){
  let epoch=++accountState.epoch;
  accountState.session=session;accountState.remember=remember;accountState.recovery=recovery;
  accountState.ready=false;accountState.revision=0;accountState.dirty=false;accountState.syncing=false;
  storeSession();
  let cache=readJson(localStorage,accountCacheKey(session.user.id),{});
  let remote=null,problem=null;
  if(!recovery){try{remote=await readCloudProgress()}catch(e){problem=e}}
  if(epoch!==accountState.epoch)return;
  if(recovery){accountMessage("Choose a new password to finish resetting it.");render();return}
  saved=problem?normalizeProgress(cache.progress):cache.dirty?mergeProgress(remote?.data,cache.progress):normalizeProgress(remote?.data);
  accountState.revision=problem?(Number(cache.revision)||0):(Number(remote?.revision)||0);
  accountState.dirty=!!cache.dirty;accountState.ready=true;writeAccountCache();
  accountMessage(problem?"Could not load cloud progress. Check the database setup or connection. "+problem.message:
    accountState.dirty?"Local changes are waiting to sync.":"Signed in. Cloud progress loaded.",!!problem);
  if(accountState.dirty&&!problem)queueAccountSync();
  if(page==="home"||page==="account")render();else update();
}
function leaveAccount(message="Signed out."){
  ++accountState.epoch;
  if(accountState.timer)clearTimeout(accountState.timer);
  accountState.timer=null;accountState.session=null;accountState.ready=false;accountState.recovery=false;
  accountState.syncing=false;accountState.refreshPromise=null;accountState.dirty=false;
  removeStoredSession();saved=normalizeProgress(readJson(localStorage,"microquest"));
  accountState.mode="login";accountMessage(message);render();
}
async function signOutAccount(){
  if(accountState.dirty)await syncAccount();
  let token=accountState.session?.access_token, pending=accountState.dirty;
  if(token){try{await authFetch("/auth/v1/logout?scope=local",{method:"POST",token})}catch(e){}}
  leaveAccount(pending?"Signed out. Unsynced progress remains cached on this device for this account.":"Signed out.");
}
function importGuestProgress(){
  if(!accountState.ready||!accountState.session)return;
  if(!confirm("Merge this device’s guest progress and code drafts into your signed-in account?"))return;
  saved=mergeProgress(saved,readJson(localStorage,"microquest"));persist();render();
  accountMessage("Guest progress merged. Syncing to your account…");
}
function setAccountMode(mode){
  accountState.mode=mode;accountMessage("");render();
}
function statusMarkup(){
  return '<div id="account-status" role="status" class="account-status '+(accountState.error?"bad":"")+'" '+(accountState.message?"":"hidden")+'>'+esc(accountState.message)+'</div>';
}
function accountPage(){
  let intro='<div class="intro"><div class="eyebrow">Your workspace</div><h1>Account</h1><p>Keep your learning progress and code drafts across devices.</p></div>';
  if(!authConfigured())return intro+'<section class="panel"><span class="pill">Setup required</span><h3>Accounts are not connected yet</h3><p>Guest lessons still work on this device. The site owner needs to connect a Supabase project and run the included database setup.</p><p style="margin-top:10px"><a href="supabase-setup.sql">Database setup SQL</a> · <a href="ACCOUNT-SETUP.md">Setup guide</a></p></section>';
  let s=accountState.session;
  if(s&&!accountState.recovery){
    let guest=normalizeProgress(readJson(localStorage,"microquest"));
    let hasGuest=guest.complete.length||Object.keys(guest.drafts).length||guest.lab||Object.values(guest.projectSteps).some(Boolean);
    let backups=(saved.draftBackups||[]).map((b,i)=>'<button class="link" onclick="downloadDraftBackup('+i+')">Download '+esc(b.key)+'</button>').join(" · ");
    return intro+'<section class="panel account-panel"><span class="pill done">Signed in</span><h3>'+esc(s.user.email||"Your account")+'</h3><p>Progress and code drafts are stored in your private account database when synced.</p>'+statusMarkup()+
      '<div class="account-actions"><button class="primary" id="sync-now">Sync now</button><button class="secondary" id="backup-progress">Download backup</button><button class="secondary" id="sign-out">Sign out</button></div>'+
      (hasGuest?'<h3>Progress on this device</h3><p>Import guest progress and drafts into this account. Existing guest data stays on the device.</p><button class="secondary" id="import-guest">Import guest progress</button>':"")+
      (backups?'<h3>Conflicting draft backups</h3><p>Previous versions from another device are kept here when drafts differ.</p>'+backups:"")+'</section>';
  }
  let mode=accountState.recovery?"reset":accountState.mode;
  let title={login:"Sign in",signup:"Create account",forgot:"Reset password",reset:"Choose a new password"}[mode];
  let email=mode==="reset"?"":'<label for="account-email">Email</label><input id="account-email" name="email" type="email" autocomplete="email" required>';
  let password=mode==="forgot"?"":'<label for="account-password">Password</label><input id="account-password" name="password" type="password" minlength="8" autocomplete="'+(mode==="login"?"current-password":"new-password")+'" required>';
  let remember=mode==="login"?'<label class="remember"><input id="remember-account" type="checkbox"> Keep me signed in on this device</label>':"";
  let links=mode==="login"?'<button class="link" onclick="setAccountMode(\'signup\')">Create account</button><button class="link" onclick="setAccountMode(\'forgot\')">Forgot password?</button>':
    mode==="reset"?"":'<button class="link" onclick="setAccountMode(\'login\')">Back to sign in</button>';
  return intro+'<section class="panel account-panel"><h3>'+title+'</h3><p>'+(mode==="signup"?"Use an email address you can verify.":mode==="forgot"?"We will email you a password reset link.":"Your password is handled by Supabase Auth.")+'</p>'+
    '<form id="account-form" class="account-form">'+email+password+remember+'<button class="primary" type="submit">'+(mode==="forgot"?"Send reset link":mode==="reset"?"Update password":title)+'</button></form>'+statusMarkup()+'<div class="account-actions">'+links+'</div></section>';
}
function downloadDraftBackup(i){
  let b=saved.draftBackups?.[i];if(b)downloadText(b.text,"draft-"+b.key.replace(/[^a-zA-Z0-9_-]/g,"-")+".py");
}
function manualAccountSync(){
  if(!accountState.ready)return;
  accountState.dirty=true;writeAccountCache();syncAccount();
}
async function submitAccount(e){
  e.preventDefault();
  let form=e.currentTarget,button=form.querySelector('button[type="submit"]'),mode=accountState.recovery?"reset":accountState.mode;
  let email=document.getElementById("account-email")?.value.trim(),password=document.getElementById("account-password")?.value;
  let remember=!!document.getElementById("remember-account")?.checked;
  button.disabled=true;accountMessage("Working…");
  try{
    if(mode==="forgot"){
      await authFetch("/auth/v1/recover?redirect_to="+encodeURIComponent(redirectUrl()),{method:"POST",body:{email}});
      accountMessage("If that address has an account, a reset link has been sent.");form.reset();
    }else if(mode==="reset"){
      let token=await accessToken();
      await authFetch("/auth/v1/user",{method:"PUT",token,body:{password}});
      accountState.recovery=false;await activateAccount(accountState.session,accountState.remember);
      accountMessage("Password updated.");
    }else{
      let result=mode==="signup"?
        await authFetch("/auth/v1/signup?redirect_to="+encodeURIComponent(redirectUrl()),{method:"POST",body:{email,password}}):
        await authFetch("/auth/v1/token?grant_type=password",{method:"POST",body:{email,password}});
      if(result?.access_token){await activateAccount(makeSession(result),remember)}
      else if(mode==="signup"){accountState.mode="login";accountMessage("Check your email to confirm your account, then sign in.");render()}
      else throw Error("Sign-in was incomplete.");
    }
  }catch(err){accountMessage(err.message||"Account request failed.",true)}
  finally{button.disabled=false}
}
function bindAccount(){
  if(page!=="account")return;
  let form=document.getElementById("account-form");if(form)form.onsubmit=submitAccount;
  let bind=(id,fn)=>{let el=document.getElementById(id);if(el)el.onclick=fn};
  bind("sync-now",manualAccountSync);bind("sign-out",signOutAccount);bind("import-guest",importGuestProgress);
  bind("backup-progress",()=>downloadText(JSON.stringify(saved,null,2),"microquest-progress.json"));
}
async function initAccount(){
  let fragment=new URLSearchParams(location.hash.slice(1));
  let callback=fragment.has("access_token")||fragment.has("error_description");
  if(callback)history.replaceState(null,"",location.pathname+location.search);
  if(!authConfigured())return;
  try{
    if(fragment.has("error_description"))throw Error(fragment.get("error_description"));
    if(fragment.has("access_token")){
      let token=fragment.get("access_token"),user=await authFetch("/auth/v1/user",{token});
      let session=makeSession({access_token:token,refresh_token:fragment.get("refresh_token"),
        expires_in:Number(fragment.get("expires_in"))||3600,user});
      page="account";await activateAccount(session,false,fragment.get("type")==="recovery");return;
    }
    let stored=readJson(sessionStorage,sessionKey),remember=false;
    if(!stored){stored=readJson(localStorage,sessionKey);remember=!!stored}
    if(!stored?.access_token||!stored?.refresh_token)return;
    accountState.session=stored;accountState.remember=remember;
    let token=await accessToken(),user=await authFetch("/auth/v1/user",{token});
    stored={...accountState.session,user:{id:user.id,email:user.email||""}};
    if(!user.id)throw Error("Invalid session.");
    await activateAccount(stored,remember);
  }catch(e){
    accountState.session=null;accountState.ready=false;removeStoredSession();
    accountMessage("Please sign in again. "+e.message,true);
    if(callback){page="account";render()}
  }
}
