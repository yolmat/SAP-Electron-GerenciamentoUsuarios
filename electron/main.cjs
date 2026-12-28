
const {app,BrowserWindow,ipcMain,dialog,shell}=require('electron'),path=require('node:path');
const {loadConfig}=require('./config.cjs'),{safeMessage,registerSecrets}=require('./redact.cjs');
const {createServiceLayer}=require('./service-layer.cjs'),{normalizeUsers,plan,executePlan}=require('./domain.cjs'),{saveSnapshot,exportUsers}=require('./spreadsheet.cjs');
let win,config,authenticated=false,busy=false,users=[],statuses={},connection=false,lastQuery='',notice='';
const history=()=>path.join(app.getPath('userData'),'historico');
function state(){return{authenticated,busy,users,statuses,connection,companyDb:config.companyDb,lastQuery,notice};}
function publish(){if(win&&!win.isDestroyed())win.webContents.send('update',state());}
async function session(fn){const api=createServiceLayer(config);await api.login();try{return await fn(api);}finally{try{await api.logout();}catch{connection=false;notice='Não foi possível confirmar o encerramento da sessão SAP.';}}}
async function refresh(api){const fresh=normalizeUsers(await api.listUsers());users=fresh;lastQuery=new Date().toLocaleString('pt-BR');connection=true;try{await saveSnapshot(history(),users,statuses);}catch{notice='Lista atualizada, mas não foi possível salvar o histórico. Confira o espaço em disco.';throw new Error(notice);}publish();}
async function run(event,protectedAction,fn){if(!win||event.sender!==win.webContents||event.senderFrame!==win.webContents.mainFrame)return{error:'Origem inválida.'};if(protectedAction&&!authenticated)return{error:'Entre no sistema.'};if(busy)return{error:'Aguarde a operação atual.'};busy=true;notice='';publish();try{return await fn();}catch(e){connection=false;return{error:safeMessage(e)};}finally{busy=false;publish();}}
const {profilePatch}=require('./profile.cjs');
function handlers(){
 ipcMain.handle('state',e=>e.sender===win.webContents?state():null);
 ipcMain.handle('login',(e,credentials)=>run(e,false,async()=>{if(authenticated)throw new Error('Sessão já iniciada.');if(!credentials||typeof credentials.username!=='string'||typeof credentials.password!=='string'||!credentials.username.trim()||!credentials.password||credentials.username.length>200||credentials.password.length>1000)return{error:'Não foi possível entrar. Verifique suas credenciais e tente novamente.'};const api=createServiceLayer(config);try{await api.login(credentials.username.trim(),credentials.password);}catch{return{error:'Não foi possível entrar. Verifique suas credenciais e tente novamente.'};}finally{credentials.password='';}try{await api.logout();}catch{return{error:'Não foi possível encerrar a sessão de validação. Tente novamente.'};}authenticated=true;await session(refresh);return{ok:true};}));
 ipcMain.handle('refresh',e=>run(e,true,()=>session(refresh)));
 ipcMain.handle('ping',e=>run(e,true,()=>session(async()=>{connection=true;return{ok:true};})));
 ipcMain.handle('change',(e,input)=>run(e,true,async()=>{const jobs=plan(users,input?.keys,input?.action);if(!jobs.length)return{error:'Nenhum usuário elegível para essa ação.'};const confirm=await dialog.showMessageBox(win,{type:'warning',buttons:['Cancelar','Confirmar'],defaultId:0,cancelId:0,message:'Confirmar alteração de '+jobs.length+' usuário(s)?',detail:'Base: '+config.companyDb+'\nAção: '+({lock:'Bloquear',unlock:'Desbloquear'})[input.action]+'\nSuperusuários selecionados também serão afetados.'});if(confirm.response!==1)return{canceled:true};await session(async api=>{const fresh=normalizeUsers(await api.listUsers());await saveSnapshot(history(),fresh,statuses);if(jobs.some(j=>fresh.find(u=>u.InternalKey===j.key)?.Locked!==j.before))throw new Error('A lista mudou no SAP. Atualize e confira a seleção antes de continuar.');await executePlan(jobs,api,(key,message)=>{statuses[key]=message;publish();});try{await refresh(api);}catch(e){notice='Alterações concluídas. Falha ao atualizar a lista: '+safeMessage(e);throw new Error(notice);}});return{ok:true};}));
 ipcMain.handle('profile:update',(e,input)=>run(e,true,async()=>{
  let patch;
  try {
   if(typeof input?.password==='string') registerSecrets({PASSWORD:input.password});
   patch=profilePatch(input,users);
   const user=users.find(u=>u.InternalKey===input.key);
   const confirmation=await dialog.showMessageBox(win,{type:'warning',buttons:['Cancelar','Confirmar'],defaultId:0,cancelId:0,message:'Atualizar '+user.UserCode+'?',detail:'Base: '+config.companyDb+'\n'+('Locked' in patch?'Alterar bloqueio.\n':'')+('UserPassword' in patch?'Trocar senha.':'')});
   if(confirmation.response!==1)return{canceled:true};
   return await session(async api=>{
    const fresh=normalizeUsers(await api.listUsers());
    await saveSnapshot(history(),fresh,statuses);
    const current=fresh.find(u=>u.InternalKey===input.key);
    if(!current)throw new Error('Usuário não encontrado. Atualize a lista.');
    if('Locked' in patch && current.Locked!==input.expectedLocked)throw new Error('O bloqueio mudou no SAP. Atualize a lista e reabra o usuário.');
    try { await api.updateUser(input.key,patch); }
    catch(e){statuses[input.key]='Falha: '+safeMessage(e);publish();throw e;}
    statuses[input.key]='Usuário atualizado com sucesso';
    // A senha não participa do estado público nem do histórico.
    delete patch.UserPassword; input.password='';
    try { await refresh(api); }
    catch(e){return{applied:true,error:'Usuário atualizado. Não foi possível atualizar a lista: '+safeMessage(e)};}
    return{ok:true,applied:true};
   });
  } finally {if(input&&typeof input==='object')input.password='';if(patch)delete patch.UserPassword;}
 }));
 ipcMain.handle('export',e=>run(e,true,async()=>{const r=await dialog.showSaveDialog(win,{defaultPath:'Lopes_Usuarios.xlsx',filters:[{name:'Excel',extensions:['xlsx']}]});if(!r.canceled)await exportUsers(r.filePath,users,statuses,lastQuery);return{canceled:r.canceled};}));
 ipcMain.handle('history',e=>run(e,true,async()=>{await require('node:fs/promises').mkdir(history(),{recursive:true});const error=await shell.openPath(history());if(error)throw new Error('Não foi possível abrir o histórico.');}));
 ipcMain.handle('exit',e=>run(e,true,async()=>{authenticated=false;users=[];statuses={};connection=false;return{ok:true};}));
}
app.whenReady().then(()=>{try{config=loadConfig(app);}catch(e){dialog.showErrorBox('Configuração',safeMessage(e));app.quit();return;}win=new BrowserWindow({width:1440,height:900,minWidth:1050,minHeight:700,backgroundColor:'#ffffff',icon:path.join(__dirname,'../assets/Icon-Lopes.png'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});win.setMenuBarVisibility(false);win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());win.on('close',e=>{if(busy){e.preventDefault();dialog.showMessageBox(win,{message:'Aguarde o término da operação antes de fechar.'});}});handlers();win.loadFile(path.join(__dirname,'../src/index.html'));});app.on('window-all-closed',()=>app.quit());
