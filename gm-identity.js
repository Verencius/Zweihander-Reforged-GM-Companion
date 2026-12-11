/* Loaded before the shared Forge runtime: schema 7 and source validation. */
const GM_SUPPORTED_SCHEMA=7;
function gmPlainObject(value){return value!==null&&typeof value==='object'&&!Array.isArray(value);}
function gmSourceValues(values){
 if(!gmPlainObject(values)||!Object.keys(values).some(key=>key==='name'||key.startsWith('attribute_')))throw Error('This file does not contain character fields.');
 for(const [key,value] of Object.entries(values))if(['__proto__','constructor','prototype'].includes(key)||!(value===null||typeof value==='string'||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value)))throw Error('Character fields must contain finite numbers, text, or checkboxes.');
 return JSON.parse(JSON.stringify(values));
}
function gmSourceTimestamp(value){
 if(value===null)return null;
 const match=typeof value==='string'&&value.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,3}))?Z$/);
 if(!match)throw Error('Invalid character updatedAt: use a UTC ISO timestamp or null.');
 const normalized=match[1]+'.'+(match[2]||'').padEnd(3,'0')+'Z',date=new Date(normalized);
 if(!Number.isFinite(date.getTime())||date.toISOString()!==normalized)throw Error('Invalid character edit timestamp.');
 return normalized;
}
function gmSourceIdentity(record){
 if(!gmPlainObject(record))throw Error('Invalid character record.');
 const fields=['characterId','revision','updatedAt'];if(!fields.some(key=>Object.hasOwn(record,key)))return null;
 if(!fields.every(key=>Object.hasOwn(record,key)))throw Error('Character identity, revision and updatedAt must be supplied together.');
 if(typeof record.characterId!=='string'||!record.characterId.trim()||record.characterId!==record.characterId.trim()||record.characterId.length>200||/[\u0000-\u001f\u007f-\u009f]/.test(record.characterId))throw Error('Invalid permanent character identity.');
 if(!Number.isSafeInteger(record.revision)||record.revision<0)throw Error('Character revision must be a nonnegative safe integer.');
 return {characterId:record.characterId,revision:record.revision,updatedAt:gmSourceTimestamp(record.updatedAt)};
}
function gmSourceSnapshot(snapshot){
 if(!gmPlainObject(snapshot)||typeof snapshot.locked!=='boolean'||!(snapshot.campaign===null||typeof snapshot.campaign==='string'&&snapshot.campaign.trim()&&snapshot.campaign.length<=100))throw Error('Invalid retained Forge source snapshot.');
 return {values:gmSourceValues(snapshot.values),locked:snapshot.locked,campaign:snapshot.campaign};
}
function gmValidateSourceRecords(records,{unique=true}={}){
 if(!Array.isArray(records))throw Error('Invalid character records.');const identities=new Set();
 for(const record of records){const identity=gmSourceIdentity(record);if(identity){if(unique&&identities.has(identity.characterId))throw Error('Ambiguous duplicate character identity: '+identity.characterId);identities.add(identity.characterId);}if(Object.hasOwn(record,'forgeSource'))gmSourceSnapshot(record.forgeSource);}
 return true;
}
function gmAssertSourceStorage(){
 let raw;try{raw=localStorage.getItem('zweihander-forge-v1');}catch{return;}if(raw===null)return;
 try{gmValidateSourceRecords(JSON.parse(raw),{unique:false});}catch(error){const status=document.getElementById('status');if(status)status.textContent='Stored character source metadata could not be opened: '+error.message+' Saved data has not been changed.';throw error;}
}
