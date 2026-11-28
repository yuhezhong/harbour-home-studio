// Deployments never merge starting furniture into a saved layout or rewrite its poses.
export function restoreLayout(storage,{key,legacyKey,readDocument}){
 let raw,source=key;
 try{raw=storage.getItem(key);if(raw===null&&legacyKey){raw=storage.getItem(legacyKey);source=legacyKey;}}catch{return{status:'unavailable'};}
 if(raw===null)return{status:'missing'};
 try{return{status:'saved',source,document:readDocument(JSON.parse(raw))};}catch{
  try{const backup=storage.getItem(key+'-backup');if(backup!==null)return{status:'backup',source:key+'-backup',document:readDocument(JSON.parse(backup))};}catch{}
  return{status:'invalid'};
 }
}
export function storeLayout(storage,key,payload){const document={...payload,layoutPolicy:'preserve-user-layout',updatedAt:new Date().toISOString()};const encoded=JSON.stringify(document),previous=storage.getItem(key);if(previous!==null&&previous!==encoded){try{const old=JSON.parse(previous);if(old.version===1&&Array.isArray(old.data))storage.setItem(key+'-backup',previous);}catch{}}storage.setItem(key,encoded);return document.updatedAt;}
