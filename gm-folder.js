/* Permission-based CampaignForge directory autosave. The workspace index commits last. */
const GM_FOLDER_RECEIPT_KEY='zweihander-campaignforge-receipt-v1';
let gmFolder=null,gmFolderIndex=null,gmFolderBaseline=new Map(),gmFolderData=null,gmFolderReceipt=null;
let gmFolderBusy=false,gmFolderPaused=false,gmFolderApplying=false,gmFolderAgain=false,gmFolderTimer=null,gmFolderRemembered=null,gmFolderNeedsPermission=false,gmFolderCanRetry=false;
let gmFolderMessage='No folder connected.';
try{gmFolderReceipt=JSON.parse(localStorage.getItem(GM_FOLDER_RECEIPT_KEY)||'null');}catch{}
const gmFolderClone=value=>JSON.parse(JSON.stringify(value));
const gmFolderSignature=value=>gmFileHash(JSON.stringify(value));
function gmFolderFileName(id){return 'campaign-'+gmFileHash(String(id)).replace(/:/g,'-')+'.json';}
function gmFolderSplit(backup){
 const data=gmFolderClone(backup);delete data.forge.createdAt;delete data.gm.storageSavedAt;
 const ids=new Set(data.forge.campaigns.map(c=>c.id)),sessionIds=new Set(data.gm.sessions.filter(s=>ids.has(s.campaignId)).map(s=>s.id));
 const shared={forge:{...data.forge,characters:data.forge.characters.filter(c=>!ids.has(c.campaignId)),campaigns:[]},gm:{...data.gm,sessions:data.gm.sessions.filter(s=>!ids.has(s.campaignId)),scenes:data.gm.scenes.filter(s=>!sessionIds.has(s.sessionId)),trackers:(data.gm.trackers||[]).filter(s=>!sessionIds.has(s.sessionId)),campaigns:Object.fromEntries(Object.entries(data.gm.campaigns).filter(([id])=>!ids.has(id))),campaignDetails:Object.fromEntries(Object.entries(data.gm.campaignDetails||{}).filter(([id])=>!ids.has(id)))}};
 const records=data.forge.campaigns.map(campaign=>{const sessions=data.gm.sessions.filter(s=>s.campaignId===campaign.id),sessionsSet=new Set(sessions.map(s=>s.id));return {campaign,characters:data.forge.characters.filter(c=>c.campaignId===campaign.id),sessions,scenes:data.gm.scenes.filter(s=>sessionsSet.has(s.sessionId)),trackers:(data.gm.trackers||[]).filter(s=>sessionsSet.has(s.sessionId)),campaigns:Object.fromEntries(Object.entries(data.gm.campaigns).filter(([id])=>id===campaign.id)),campaignDetails:Object.fromEntries(Object.entries(data.gm.campaignDetails||{}).filter(([id])=>id===campaign.id))};});
 shared.recordOrder={characters:data.forge.characters.map(c=>c.id),sessions:data.gm.sessions.map(s=>s.id),scenes:data.gm.scenes.map(s=>s.id),trackers:(data.gm.trackers||[]).map(s=>s.id)};
 return {shared,records,database:data.database};
}
function gmFolderSafeKeys(value){if(value&&typeof value==='object')for(const [key,item] of Object.entries(value)){if(['__proto__','constructor','prototype'].includes(key))throw Error('Unsafe key in folder data');gmFolderSafeKeys(item);}}
function gmFolderJoin(shared,records,database){
 gmFolderSafeKeys(shared);gmFolderSafeKeys(records);
 const data={format:'zweihander-gm-backup',version:1,database,createdAt:new Date().toISOString(),forge:gmFolderClone(shared.forge),gm:gmFolderClone(shared.gm)};
 if(!Array.isArray(data.forge.characters)||!Array.isArray(data.forge.campaigns)||!Array.isArray(data.gm.sessions)||!Array.isArray(data.gm.scenes)||!Array.isArray(data.gm.trackers))throw Error('Invalid shared folder data');
 for(const r of records){
  if(!r?.campaign||['__proto__','constructor','prototype'].includes(r.campaign.id)||!Array.isArray(r.characters)||!Array.isArray(r.sessions)||!Array.isArray(r.scenes)||!Array.isArray(r.trackers)||!r.campaigns||!r.campaignDetails)throw Error('Invalid campaign file');
  if(r.characters.some(c=>c.campaignId!==r.campaign.id)||r.sessions.some(s=>s.campaignId!==r.campaign.id)||[...r.scenes,...r.trackers].some(s=>!r.sessions.some(session=>session.id===s.sessionId))||[...Object.keys(r.campaigns),...Object.keys(r.campaignDetails)].some(id=>id!==r.campaign.id))throw Error('Campaign file contains another campaign’s records');
  data.forge.campaigns.push(r.campaign);data.forge.characters.push(...r.characters);data.gm.sessions.push(...r.sessions);data.gm.scenes.push(...r.scenes);data.gm.trackers.push(...r.trackers);Object.assign(data.gm.campaigns,r.campaigns);Object.assign(data.gm.campaignDetails,r.campaignDetails);
 }
 for(const [key,items] of [['characters',data.forge.characters],['sessions',data.gm.sessions],['scenes',data.gm.scenes],['trackers',data.gm.trackers]]){const order=new Map((shared.recordOrder?.[key]||[]).map((id,i)=>[id,i]));items.sort((a,b)=>(order.get(a.id)??Number.MAX_SAFE_INTEGER)-(order.get(b.id)??Number.MAX_SAFE_INTEGER));}
 gmFolderValidate(data);return data;
}
function gmFolderValidate(data){
 const copy=gmFolderClone(data);migrateDatabaseDocument(copy);
 if(copy.format!=='zweihander-gm-backup'||copy.version!==1)throw Error('Invalid CampaignForge data');
 gmValidate(copy.gm);if(typeof gmValidateSourceRecords==='function')gmValidateSourceRecords(copy.forge?.characters);planBackupRestore(copy.forge,[],[]);
 if(copy.gm.sessions.some(s=>!copy.forge.campaigns.some(c=>c.id===s.campaignId)))throw Error('A folder session refers to a missing campaign');
}
function gmFolderStore(value,remove=false){return new Promise((resolve,reject)=>{
 if(typeof indexedDB==='undefined'){reject(Error('Folder access cannot be remembered in this browser'));return;}
 const request=indexedDB.open('zweihander-campaignforge-directory',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('handles');request.onerror=()=>reject(request.error);request.onblocked=()=>reject(Error('Folder storage is busy in another tab'));
 request.onsuccess=()=>{const db=request.result,tx=db.transaction('handles',value===undefined&&!remove?'readonly':'readwrite'),store=tx.objectStore('handles'),operation=remove?store.delete('directory'):value===undefined?store.get('directory'):store.put(value,'directory');let result;operation.onsuccess=()=>{result=operation.result;};tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=()=>{db.close();reject(tx.error);};tx.onabort=()=>{db.close();reject(tx.error||Error('Folder storage was interrupted'));};};
 });}
async function gmFolderReadText(handle,name,optional=false){
 try{const file=await (await handle.getFileHandle(name)).getFile();if(file.size>100*1024*1024)throw Error(name+' exceeds 100 MB');return await file.text();}catch(error){if(optional&&error.name==='NotFoundError')return null;throw error;}
}
function gmFolderSelect(envelope,index,folderId){
 if(envelope?.format!=='campaignforge-file'||envelope.version!==1||envelope.folderId!==folderId)throw Error('Unrecognized CampaignForge file');
 const selected=[envelope.current,envelope.previous].find(v=>v?.revision===index.revision&&v.fingerprint===index.fingerprint);
 if(!selected||gmFolderSignature(selected.data)!==index.fingerprint)throw Error('A CampaignForge file is incomplete or was edited outside the app');return selected;
}
async function gmFolderRead(handle){
 const text=await gmFolderReadText(handle,'workspace.json',true),baseline=new Map([['workspace.json',text]]);
 if(text===null){for await(const entry of handle.values())if(entry.kind==='file'&&(entry.name==='shared.json'||entry.name.startsWith('campaign-')&&entry.name.endsWith('.json')))throw Error('CampaignForge has data files but no workspace index. Keep this folder for recovery and choose an empty parent folder');return {index:null,baseline,data:null};}
 const index=JSON.parse(text);migrateDatabaseDocument(index);
 if(index.format!=='campaignforge-workspace'||index.version!==1||!gmEntityId(index.folderId)||typeof index.revision!=='string'||!index.shared||!Array.isArray(index.campaigns)||index.campaigns.length>10000||index.shared.file!=='shared.json')throw Error('Unsupported or invalid CampaignForge workspace');
 const ids=new Set(),names=new Set(['workspace.json','shared.json']),records=[];
 for(const item of index.campaigns){if(!gmEntityId(item.id)||item.file!==gmFolderFileName(item.id)||ids.has(item.id)||names.has(item.file))throw Error('Invalid or duplicate campaign file');ids.add(item.id);names.add(item.file);}
 const load=async item=>{const raw=await gmFolderReadText(handle,item.file);baseline.set(item.file,raw);return gmFolderSelect(JSON.parse(raw),item,index.folderId).data;};
 const shared=await load(index.shared);
 for(const item of index.campaigns){const record=await load(item);if(record.campaign?.id!==item.id)throw Error('Campaign ID does not match the workspace index');records.push(record);}
 // Do not load a mixture of two different workspace commits.
 if(await gmFolderReadText(handle,'workspace.json')!==text)throw Error('CampaignForge changed while loading. Try reconnecting');
 return {index,baseline,data:gmFolderJoin(shared,records,index.database)};
}
async function gmFolderWriteText(handle,name,text){if((typeof Blob==='function'?new Blob([text]).size:text.length)>100*1024*1024)throw Error(name+' exceeds 100 MB');const file=await handle.getFileHandle(name,{create:true}),writer=await file.createWritable();try{await writer.write(text);await writer.close();}catch(error){try{await writer.abort();}catch{}throw error;}}
async function gmFolderCommitFile(name,text){
 try{await gmFolderWriteText(gmFolder,name,text);gmFolderBaseline.set(name,text);}catch(error){gmFolderCanRetry=true;try{const actual=await gmFolderReadText(gmFolder,name,true);if(actual===text||actual===''&&gmFolderBaseline.get(name)==null)gmFolderBaseline.set(name,actual);}catch{}throw error;}
}
function gmFolderRecord(fingerprint){gmFolderReceipt={folderId:gmFolderIndex.folderId,revision:gmFolderIndex.revision,fingerprint};try{localStorage.setItem(GM_FOLDER_RECEIPT_KEY,JSON.stringify(gmFolderReceipt));}catch{}gmRecordPortableSave(fingerprint);}
function gmFolderSetError(error){if(error?.name==='AbortError')return;gmFolderPaused=true;gmFolderNeedsPermission=['NotAllowedError','SecurityError'].includes(error?.name)||/permission|access was not granted/i.test(error?.message||'');gmFolderMessage='CampaignForge paused: '+(error?.message||String(error))+'. Browser autosave continues.';gmFolderRefresh();}
function gmFolderChanged(){
 if(gmFolderApplying||!gmFolder||gmFolderPaused)return;
 if(gmFolderTimer!==null)clearTimeout(gmFolderTimer);
 gmFolderTimer=setTimeout(()=>{gmFolderTimer=null;gmFolderSave();},800);
}
async function gmFolderSave(){
 if(!gmFolder||gmFolderPaused||gmFolderApplying)return false;
 if(gmFolderBusy){gmFolderAgain=true;return false;}
 gmFolderBusy=true;gmFolderCanRetry=false;gmFolderRefresh();
 try{
  if(gmFolder.queryPermission&&await gmFolder.queryPermission({mode:'readwrite'})!=='granted')throw Error('Folder permission is needed. Click Reconnect CampaignForge');
  for(const [name,text] of gmFolderBaseline)if(await gmFolderReadText(gmFolder,name,true)!==text)throw Error('Folder files changed outside this app. Reload the folder or explicitly keep browser data before saving');
  const backup=gmBackup(),fingerprint=gmBackupFingerprint(backup);
  if(gmFolderIndex&&gmFolderReceipt?.folderId===gmFolderIndex.folderId&&fingerprint===gmFolderReceipt.fingerprint)return true;
  const split=gmFolderSplit(backup),folderId=gmFolderIndex?.folderId||gmId(),revision=gmId(),nextBaseline=new Map(gmFolderBaseline),index={format:'campaignforge-workspace',version:1,database:databaseMetadata(),folderId,revision,savedAt:new Date().toISOString(),shared:null,campaigns:[]};
  if(new Set(split.records.map(r=>gmFolderFileName(r.campaign.id))).size!==split.records.length)throw Error('Campaign file names collide. Export a backup before changing campaign IDs');
  const write=async(name,data,old)=>{
   const hash=gmFolderSignature(data);if(old&&old.fingerprint===hash)return old;
   const raw=gmFolderBaseline.get(name),prior=old?gmFolderSelect(JSON.parse(raw),old,folderId):null;
   // Preserve the version named by the committed workspace, including on retries.
   const envelope={format:'campaignforge-file',version:1,folderId,current:{revision,fingerprint:hash,data},previous:prior};
   const text=JSON.stringify(envelope,null,2);await gmFolderCommitFile(name,text);nextBaseline.set(name,text);return {file:name,revision,fingerprint:hash};
  };
  index.shared=await write('shared.json',split.shared,gmFolderIndex?.shared);
  for(const record of split.records){const old=gmFolderIndex?.campaigns.find(c=>c.id===record.campaign.id),item=await write(gmFolderFileName(record.campaign.id),record,old);index.campaigns.push({...item,id:record.campaign.id,name:record.campaign.name});}
  // Campaign/shared files carry the previous committed version until this atomic close.
  if(await gmFolderReadText(gmFolder,'workspace.json',true)!==gmFolderBaseline.get('workspace.json'))throw Error('The folder changed while saving. Reconnect before writing again');
  const text=JSON.stringify(index,null,2);await gmFolderCommitFile('workspace.json',text);nextBaseline.set('workspace.json',text);
  gmFolderIndex=index;gmFolderBaseline=nextBaseline;gmFolderData=backup;gmFolderMessage='Saved '+split.records.length+' campaign'+(split.records.length===1?'':'s')+' to CampaignForge at '+new Date().toLocaleTimeString()+'. Changes save automatically.';gmFolderRecord(fingerprint);return true;
 }catch(error){gmFolderSetError(error);return false;}finally{gmFolderBusy=false;gmFolderRefresh();if(gmFolderAgain&&!gmFolderPaused){gmFolderAgain=false;gmFolderChanged();}}
}
function gmFolderApply(data,confirmReplace){
 gmFolderApplying=true;try{if(!gmRestore(gmFolderClone(data),confirmReplace))return false;
  for(const installer of [typeof gmInstallBestiaryCore==='function'&&gmInstallBestiaryCore,typeof gmInstallAirSylph==='function'&&gmInstallAirSylph,typeof gmInstallArchAndRestoreHarpy==='function'&&gmInstallArchAndRestoreHarpy,typeof gmInstallAristocrat==='function'&&gmInstallAristocrat,typeof gmInstallBestiaryPdf1==='function'&&gmInstallBestiaryPdf1,typeof gmInstallBestiaryPdf2==='function'&&gmInstallBestiaryPdf2,typeof gmInstallBestiaryArtwork==='function'&&gmInstallBestiaryArtwork])if(installer)installer();
  return true;
 }finally{gmFolderApplying=false;}
}
async function gmFolderAttach(handle,automatic=false){
 if(gmFolderBusy)return false;gmFolderBusy=true;document.body.inert=true;
 try{
  gmFolderCanRetry=false;const loaded=await gmFolderRead(handle),currentFingerprint=gmBackupFingerprint(),diskFingerprint=loaded.data?gmBackupFingerprint(loaded.data):null;
  if(loaded.data&&diskFingerprint!==currentFingerprint){
   const clean=!gmHasPortableData()||gmFolderReceipt?.folderId===loaded.index.folderId&&gmFolderReceipt.fingerprint===currentFingerprint;
   if(automatic&&!clean){gmFolder=handle;gmFolderIndex=loaded.index;gmFolderBaseline=loaded.baseline;gmFolderData=loaded.data;gmFolderPaused=true;gmFolderMessage='Browser changes and CampaignForge differ. Choose Load folder data or Save browser data to continue.';return false;}
   if(!gmFolderApply(loaded.data,!automatic))return false;
  }
  gmFolder=handle;gmFolderIndex=loaded.index;gmFolderBaseline=loaded.baseline;gmFolderData=loaded.data;gmFolderPaused=false;gmFolderNeedsPermission=false;gmDataFileAuto=false;
  gmFolderRemembered=handle;let remembered=true;try{await gmFolderStore(handle);}catch{remembered=false;}
  if(loaded.index)gmFolderRecord(diskFingerprint);
  gmFolderMessage=remembered?'CampaignForge connected. Changes save automatically.':'CampaignForge connected for this visit. This browser could not remember the folder; select it again next time.';
  return true;
 }catch(error){gmFolderSetError(error);return false;}finally{gmFolderBusy=false;document.body.inert=false;gmFolderRefresh();if(gmFolder&&!gmFolderPaused)gmFolderChanged();}
}
async function gmFolderConnect(){
 if(gmFolderBusy)return false;
 try{const parent=await window.showDirectoryPicker({id:'campaignforge',mode:'readwrite'}),handle=parent.name==='CampaignForge'?parent:await parent.getDirectoryHandle('CampaignForge',{create:true});return await gmFolderAttach(handle,false);}catch(error){gmFolderSetError(error);return false;}
}
async function gmFolderReconnect(){
 const handle=gmFolder||gmFolderRemembered;if(!handle)return gmFolderConnect();
 try{if(handle.requestPermission&&await handle.requestPermission({mode:'readwrite'})!=='granted')throw Error('Folder access was not granted');if(gmFolderCanRetry&&gmFolder){gmFolderPaused=false;gmFolderNeedsPermission=false;return await gmFolderSave();}return await gmFolderAttach(handle,true);}catch(error){gmFolderSetError(error);return false;}
}
async function gmFolderResolve(useBrowser){
 if(!gmFolder||gmFolderBusy)return false;
 if(useBrowser){
  if(!window.confirm('Replace the CampaignForge folder data with the current browser data? The previous committed campaign versions will be retained.'))return false;
  try{const loaded=await gmFolderRead(gmFolder);gmFolderIndex=loaded.index;gmFolderBaseline=loaded.baseline;gmFolderReceipt=null;gmFolderPaused=false;return await gmFolderSave();}catch(error){gmFolderSetError(error);return false;}
 }
 return gmFolderAttach(gmFolder,false);
}
async function gmFolderDisconnect(){
 if(gmFolderBusy)return false;gmFolder=null;gmFolderRemembered=null;gmFolderIndex=null;gmFolderData=null;gmFolderBaseline=new Map();gmFolderPaused=false;gmFolderAgain=false;if(gmFolderTimer!==null)clearTimeout(gmFolderTimer);gmFolderTimer=null;
 try{await gmFolderStore(undefined,true);}catch{}gmFolderMessage='CampaignForge disconnected. Browser autosave continues; files have been kept.';gmFolderRefresh();return true;
}
function gmFolderSettingsLayout(){
 const heading='<article class="card settings-card" id="gm-folder-settings"><h4>Saving and backups</h4><h5>CampaignForge folder</h5>';
 if(typeof window.showDirectoryPicker!=='function')return heading+'<p>Folder autosave is unavailable in this browser. Open <strong>GM Companion.html</strong> in desktop Chrome or Edge to set it up.</p>'+gmFileSettingsLayout()+'</article>';
 const intro=gmFolder||gmFolderRemembered?'':'<p>Choose a parent folder to create <strong>CampaignForge</strong> and start saving automatically. This browser remembers your choice; reconnect if access expires.</p>';
 return heading+intro+'<p>CampaignForge saves each campaign to its own JSON file. Libraries and unassigned survivors share a file.</p><p>Use any local folder, including a synced Google Drive or OneDrive folder.</p>'+`<div class="actions">${gmButton('folder-connect',gmFolder||gmFolderRemembered?'Choose another folder':'Set up CampaignForge','',gmFolderBusy)}${gmButton('folder-reconnect','Reconnect CampaignForge','',gmFolderBusy||!gmFolder&&!gmFolderRemembered)}${gmButton('folder-save','Save now','',gmFolderBusy||!gmFolder||gmFolderPaused)}${gmButton('folder-disconnect','Disconnect folder','',gmFolderBusy||!gmFolder&&!gmFolderRemembered)}</div><p class="gm-folder-current-state ${gmFolderPaused?'is-paused':gmFolderBusy?'is-busy':gmFolder?'is-connected':'is-disconnected'}" role="status"><strong>${esc(gmFolderBusy&&!gmFolderPaused?'Working with CampaignForge…':gmFolderMessage)}</strong></p><p class="muted">For cloud syncing, use one app tab or computer at a time and wait for sync before switching. Removed campaign files are kept for recovery.</p>${gmFileSettingsLayout()}</article>`;
}
function gmFolderRefresh(){
 const settings=$('gm-folder-settings');if(settings)settings.outerHTML=gmFolderSettingsLayout();
 const panel=$('gm-folder-status');if(!panel)return;
 const needsSetup=!gmFolder&&!gmFolderRemembered&&typeof window.showDirectoryPicker==='function';panel.hidden=!gmFolderPaused&&!needsSetup;
 panel.innerHTML=panel.hidden?'':`<div><strong>${gmFolderPaused?'CampaignForge needs attention':'Save campaigns to a folder'}</strong><p>${esc(gmFolderMessage)}</p></div><div class="actions">${needsSetup?gmButton('folder-connect','Set up CampaignForge','',gmFolderBusy):gmFolderCanRetry&&!gmFolderNeedsPermission?gmButton('folder-retry','Retry save','',gmFolderBusy):gmFolderData&&!gmFolderNeedsPermission?gmButton('folder-load','Load folder data','',gmFolderBusy)+gmButton('folder-keep','Save browser data','',gmFolderBusy):gmButton('folder-reconnect','Reconnect CampaignForge','',gmFolderBusy)}${gmButton('folder-settings','Folder settings')}</div>`;
}
async function gmFolderStart(){
 if(typeof window.showDirectoryPicker!=='function'){gmFolderRefresh();return;}
 try{const handle=await gmFolderStore();if(!handle){gmFolderRefresh();return;}gmFolderRemembered=handle;
  if(handle.queryPermission&&await handle.queryPermission({mode:'readwrite'})!=='granted'){gmFolderPaused=true;gmFolderNeedsPermission=true;gmFolderMessage='CampaignForge is remembered. Click Reconnect CampaignForge to renew folder permission.';gmFolderRefresh();return;}
  await gmFolderAttach(handle,true);
 }catch(error){gmFolderMessage='Choose a CampaignForge folder to enable file autosave. '+(error.message||'Folder access could not be remembered');gmFolderRefresh();}
}
const gmFolderOriginalSave=gmSave;gmSave=function(){const result=gmFolderOriginalSave();gmFolderChanged();return result;};
const gmFolderOriginalPersist=persist;persist=function(){const result=gmFolderOriginalPersist();gmFolderChanged();return result;};
const gmFolderOriginalRestore=gmRestore;gmRestore=function(data,confirmReplace=true){const result=gmFolderOriginalRestore(data,confirmReplace);if(result&&gmFolder&&!gmFolderApplying){gmFolderPaused=true;gmFolderMessage='Backup restored in the browser. Choose Save browser data or Load folder data before folder autosave resumes.';gmFolderRefresh();}return result;};
const gmFolderOriginalSettings=settingsLayout;settingsLayout=()=>gmFolderOriginalSettings().replace('<article',gmFolderSettingsLayout()+'<article');
const gmFolderOriginalRender=render;render=function(){gmFolderOriginalRender();gmFolderRefresh();};
function gmFolderAction(event){const action=event.target.closest?.('[data-gm-action]')?.dataset.gmAction;if(!action?.startsWith('folder-'))return;
 if(action==='folder-connect')gmFolderConnect();if(action==='folder-reconnect')gmFolderReconnect();if(action==='folder-save')gmFolderSave();if(action==='folder-disconnect')gmFolderDisconnect();if(action==='folder-load')gmFolderResolve(false);if(action==='folder-keep')gmFolderResolve(true);if(action==='folder-settings'){tab='Settings';render();$('gm-folder-settings')?.scrollIntoView?.({block:'start'});}
 if(action==='folder-retry'&&gmFolderCanRetry){gmFolderPaused=false;gmFolderSave();}
}
$('editor').addEventListener('click',gmFolderAction);$('gm-folder-status')?.addEventListener('click',gmFolderAction);
window.addEventListener('beforeunload',event=>{if(gmFolderBusy||gmFolderTimer!==null){event.preventDefault();event.returnValue='';}});
Promise.resolve(gmStorageReady).then(gmFolderStart);
