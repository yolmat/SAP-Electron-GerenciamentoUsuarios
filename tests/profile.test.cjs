const {test}=require('node:test'),assert=require('node:assert/strict');
const {profilePatch}=require('../electron/profile.cjs');
const {createServiceLayer}=require('../electron/service-layer.cjs');
const users=[{InternalKey:1}];
const input={key:1,expectedLocked:'tNO',locked:'tNO',password:''};
test('perfil: somente campos alterados, senha vazia omitida e espaços preservados',()=>{
 assert.deepEqual(profilePatch({...input,locked:'tYES'},users),{Locked:'tYES'});
 assert.deepEqual(profilePatch({...input,password:' ficticia '},users),{UserPassword:' ficticia '});
 assert.deepEqual(profilePatch({...input,locked:'tYES',password:'ficticia'},users),{Locked:'tYES',UserPassword:'ficticia'});
 for(const invalid of [input,{...input,key:9},{...input,locked:'Sim'},{...input,password:9},{...input,password:'x'.repeat(1001)},{...input,password:'ficticia',Superuser:'tYES'}])assert.throws(()=>profilePatch(invalid,users));
});
test('perfil usa PATCH Users por chave e rejeita mudanças em outros campos',async()=>{
 const calls=[];const client=createServiceLayer({baseUrl:'https://sap.test/b1s/v1/'},async(route,method,body)=>{calls.push({route,method,body:{...body}});return{status:204,data:null};});
 await client.updateUser(1,{UserPassword:'ficticia'});
 await client.updateUser(1,{Locked:'tYES'});
 assert.deepEqual(calls[0],{route:'Users(1)',method:'PATCH',body:{UserPassword:'ficticia'}});
 assert.deepEqual(calls[1].body,{Locked:'tYES'});
 await assert.rejects(client.updateUser(1,{Superuser:'tYES'}));
 await assert.rejects(client.updateUser(1,{UserPassword:''}));
});
