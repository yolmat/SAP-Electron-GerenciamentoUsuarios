
const https=require('node:https');
const {registerSecrets,redactText}=require('./redact.cjs');
function createServiceLayer(config,transport){
 const base=new URL(config.baseUrl);if(base.protocol!=='https:')throw new Error('O SAP exige HTTPS.');
 const cookies=new Map();
 async function request(route,method='GET',body,extra={}){
  const url=new URL(route,base);if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))throw new Error('Paginação SAP inválida.');
  if(transport)return transport(route,method,body,extra);
  return new Promise((resolve,reject)=>{
   const raw=body===undefined?undefined:JSON.stringify(body);
   const req=https.request(url,{method,headers:{Accept:'application/json',...extra,...(raw?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(raw)}:{}),...(cookies.size?{Cookie:[...cookies].map(([k,v])=>k+'='+v).join('; ')}:{})}},res=>{
    for(const c of res.headers['set-cookie']||[]){const [pair]=c.split(';');const n=pair.indexOf('=');if(n>0)cookies.set(pair.slice(0,n),pair.slice(n+1));}
    let text='';res.setEncoding('utf8');res.on('data',s=>{text+=s;if(text.length>32*1024*1024)res.destroy(new Error('Resposta muito grande.'));});res.on('error',()=>reject(new Error('Resposta SAP interrompida. Confira o SAP antes de repetir a ação.')));res.on('end',()=>{
     let data;try{data=text?JSON.parse(text):null;}catch{return reject(new Error('Resposta SAP inválida.'));}
     if(res.statusCode<200||res.statusCode>=300)return reject(new Error(redactText(data?.error?.message?.value||data?.error?.message||'Falha no Service Layer ('+res.statusCode+').')));
     resolve({status:res.statusCode,data});
    });
   });req.setTimeout(config.timeoutMs||60000,()=>req.destroy(new Error('Tempo limite. Confira o SAP antes de repetir a ação.')));req.on('error',e=>reject(new Error(redactText(e.message))));if(raw)req.write(raw);req.end();
  });
 }
 async function login(username=config.username,password=config.password){registerSecrets({PASSWORD:password});const result=await request('Login','POST',{CompanyDB:config.companyDb,UserName:username,Password:password});if(result.status!==200||(!result.data?.SessionId&&!cookies.has('B1SESSION')))throw new Error('Sessão SAP inválida.');if(result.data?.SessionId&&!cookies.has('B1SESSION'))cookies.set('B1SESSION',result.data.SessionId);return true;}
 async function logout(){try{await request('Logout','POST');}finally{cookies.clear();}}
 async function listUsers(){let route='Users?$select=InternalKey,UserCode,UserName,Superuser,eMail,Locked&$orderby=InternalKey';const seen=new Set(),users=[];while(route){if(seen.has(route))throw new Error('Paginação repetida.');seen.add(route);const {data}=await request(route,'GET',undefined,{Prefer:'odata.maxpagesize=0'});if(!Array.isArray(data?.value))throw new Error('Lista SAP inválida.');users.push(...data.value);route=data['odata.nextLink']||data['@odata.nextLink']||null;}return users;}
 async function setLocked(key,locked){if(!Number.isSafeInteger(key)||key<1||!['tYES','tNO'].includes(locked))throw new Error('Alteração inválida.');await request('Users('+key+')','PATCH',{Locked:locked});}
 async function updateUser(key, patch) {
  if (!Number.isSafeInteger(key) || key < 1 || !patch || typeof patch !== 'object' ||
      !Object.keys(patch).length || Object.keys(patch).some(k => !['Locked','UserPassword'].includes(k)) ||
      ('Locked' in patch && !['tYES','tNO'].includes(patch.Locked)) ||
      ('UserPassword' in patch && (typeof patch.UserPassword !== 'string' || !patch.UserPassword.length || patch.UserPassword.length > 1000)))
    throw new Error('Alteração de usuário inválida.');
  if (patch.UserPassword) registerSecrets({ PASSWORD: patch.UserPassword });
  await request('Users('+key+')','PATCH',patch);
 }
 return{login,logout,listUsers,setLocked,updateUser};
}
module.exports={createServiceLayer};
