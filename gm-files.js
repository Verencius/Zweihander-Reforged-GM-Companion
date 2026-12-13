/* Portable backup receipts and an explicitly selected, optionally synced JSON file. */
const GM_BACKUP_RECEIPT_KEY='zweihander-gm-backup-receipt-v1';
let gmBackupReceipt=null,gmBackupChanged=false,gmBackupCheckTimer=null;
let gmDataFile=null,gmDataFileSignature='',gmDataFileAuto=false,gmDataFileBusy=false,gmDataFileAgain=false,gmDataFileMessage='No data file connected. Reopen your file each time you start the app.';
try{gmBackupReceipt=JSON.parse(localStorage.getItem(GM_BACKUP_RECEIPT_KEY)||'null');}catch{}
function gmFileHash(text){let a=2166136261,b=3335557771;for(let i=0;i<text.length;i++){a=Math.imul(a^text.charCodeAt(i),16777619);b=Math.imul(b^text.charCodeAt(i),2246822519);}return (a>>>0).toString(16)+':'+(b>>>0).toString(16)+':'+text.length;}
function gmBackupFingerprint(data=gmBackup()){
 const forge={...data.forge},state={...data.gm};delete forge.createdAt;delete forge.activeCharacterId;
 for(const key of ['campaignId','sessionId','sceneId','trackerId','storageSavedAt'])delete state[key];
 const stable=value=>Array.isArray(value)?value.map(stable):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,stable(value[key])])):value;
 return gmFileHash(JSON.stringify(stable({forge,gm:state})));
}
function gmHasPortableData(){return campaigns.length>0||characters.length>0||(gm.codexLibraries||[]).some(l=>!gmBuiltinCodexLibrary(l.name))||gm.codex.some(e=>!gmBuiltinCodexLibrary(e.library||'Unfiled'))||referenceLibraries.some(name=>name!=='Core');}
function gmRefreshBackupWarning(){
 gmBackupChanged=gmHasPortableData()&&gmBackupFingerprint()!==gmBackupReceipt?.fingerprint;
 const panel=$('gm-backup-warning');if(panel){panel.hidden=!gmBackupChanged;panel.innerHTML=gmBackupChanged?`<div><strong>Changes are not backed up to a file.</strong><p>Browser autosave keeps data on this device. Export a backup or save your connected data file to keep these changes outside the browser.</p></div><div class="actions">${gmButton('export','Export Backup')}${gmButton('file-settings','Data file settings')}</div>`:'';}
 return gmBackupChanged;
}
function gmRecordPortableSave(fingerprint=gmBackupFingerprint()){
 gmBackupReceipt={fingerprint,savedAt:new Date().toISOString()};try{localStorage.setItem(GM_BACKUP_RECEIPT_KEY,JSON.stringify(gmBackupReceipt));}catch{}
 gmRefreshBackupWarning();gmRefreshFileSettings();
}
function gmPortableDataChanged(){
 gmBackupChanged=gmHasPortableData();
 if(gmBackupCheckTimer!==null&&typeof clearTimeout==='function')clearTimeout(gmBackupCheckTimer);
 const check=()=>{gmBackupCheckTimer=null;gmRefreshBackupWarning();if(gmDataFile&&gmDataFileAuto&&gmBackupChanged)gmSaveDataFile(false);};
 if(typeof setTimeout==='function')gmBackupCheckTimer=setTimeout(check,400);else check();
}
function gmFileSettingsLayout(){const supported=typeof window.showSaveFilePicker==='function'&&typeof window.showOpenFilePicker==='function';return `<article class="card settings-card gm-file-settings" id="gm-file-settings"><h4>Backups and Google Drive / OneDrive folders</h4><p>Put <strong>GM Companion.html</strong> in your synced Google Drive or OneDrive folder and open it locally. Create a JSON data file in the same folder, or open an existing GM backup. Your sync app uploads the files; its web preview does not run this app with a writable data file.</p><p>On another computer, wait for the folder to sync, open the HTML locally, then choose <strong>Open data file</strong>. Loading a file asks before replacing browser data. Use one computer at a time and wait for cloud sync before switching.</p><p class="muted">The connected file is remembered for this visit only. Browser autosave continues independently. Automatic saving is optional; it starts only after you connect a file and enable it.</p>${supported?`<div class="actions">${gmButton('file-create','Create data file','',gmDataFileBusy)}${gmButton('file-open','Open data file','',gmDataFileBusy)}${gmButton('file-save','Save data file','',!gmDataFile||gmDataFileBusy)}${gmButton('file-disconnect','Disconnect file','',!gmDataFile||gmDataFileBusy)}</div><label class="settings-option"><input id="gm-data-file-auto" type="checkbox" ${gmDataFileAuto?'checked':''} ${!gmDataFile?'disabled':''}><span>Automatically save changes to the connected file</span></label>`:`<p>Direct file access is unavailable in this browser. Open the local HTML in Chrome or Edge, or use <strong>Export Backup</strong> and save the download in your synced folder. Restore Backup loads that JSON on another computer.</p>`}<p class="gm-data-file-status" role="status">${esc(gmDataFileMessage)}</p><p class="muted">${gmBackupReceipt?.savedAt?'Last portable backup: '+esc(new Date(gmBackupReceipt.savedAt).toLocaleString()):'No portable backup recorded in this browser.'}</p><div class="actions">${gmButton('export','Export Backup')}${gmButton('restore','Restore Backup')}</div></article>`;}
function gmRefreshFileSettings(){const panel=$('gm-file-settings');if(panel)panel.outerHTML=gmFileSettingsLayout();}
function gmFileError(error){if(error?.name==='AbortError')return;gmDataFileAuto=false;gmDataFileMessage='Data file not saved: '+(error?.message||String(error))+'. Browser data remains available; export a backup if needed.';gmRefreshBackupWarning();gmRefreshFileSettings();}
async function gmCreateDataFile(){
 if(gmDataFileBusy)return false;
 try{const handle=await window.showSaveFilePicker({suggestedName:'GM Companion Data.json',types:[{description:'GM Companion JSON data',accept:{'application/json':['.json']}}]});
  if(!/\.json$/i.test(handle.name))throw Error('Choose a .json file');
  const data=gmBackup(),text=JSON.stringify(data,null,2),fingerprint=gmBackupFingerprint(data);gmDataFileBusy=true;gmRefreshFileSettings();
  const writer=await handle.createWritable();try{await writer.write(text);await writer.close();}catch(error){try{await writer.abort();}catch{}throw error;}
  gmDataFile=handle;gmDataFileSignature=gmFileHash(text);gmDataFileAuto=false;gmDataFileMessage='Connected '+handle.name+'. Saved to the local file; check your cloud app for upload status.';gmRecordPortableSave(fingerprint);return true;
 }catch(error){gmFileError(error);return false;}finally{gmDataFileBusy=false;gmRefreshFileSettings();}
}
async function gmOpenDataFile(){
 if(gmDataFileBusy)return false;
 try{const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'GM Companion JSON data',accept:{'application/json':['.json']}}]});
  const file=await handle.getFile();if(file.size>100*1024*1024)throw Error('The data file exceeds 100 MB');const text=await file.text(),data=JSON.parse(text);
  if(!gmRestore(data))return false;
  gmDataFile=handle;gmDataFileSignature=gmFileHash(text);gmDataFileAuto=false;gmDataFileMessage='Opened '+handle.name+'. Save data file writes changes back to this file.';gmRecordPortableSave();return true;
 }catch(error){gmFileError(error);return false;}
}
async function gmSaveDataFile(requestPermission=true){
 if(!gmDataFile)return false;
 if(gmDataFileBusy){gmDataFileAgain=true;return false;}
 const handle=gmDataFile;gmDataFileBusy=true;gmRefreshFileSettings();
 try{
  if(handle.queryPermission&&await handle.queryPermission({mode:'readwrite'})!=='granted'){
   if(!requestPermission||!handle.requestPermission||await handle.requestPermission({mode:'readwrite'})!=='granted')throw Error('File permission is needed. Click Save data file to reconnect');
  }
  const file=await handle.getFile();if(file.size>100*1024*1024)throw Error('The connected file exceeds 100 MB');
  if(gmFileHash(await file.text())!==gmDataFileSignature)throw Error('The file changed outside this app. Open data file to review and load the newer copy before saving');
  const data=gmBackup(),text=JSON.stringify(data,null,2),fingerprint=gmBackupFingerprint(data),writer=await handle.createWritable();
  try{await writer.write(text);await writer.close();}catch(error){try{await writer.abort();}catch{}throw error;}
  gmDataFileSignature=gmFileHash(text);gmDataFileMessage='Saved '+handle.name+' locally. Check Google Drive / OneDrive for cloud upload status.';gmRecordPortableSave(fingerprint);return true;
 }catch(error){gmDataFileAgain=false;gmFileError(error);return false;}finally{
  gmDataFileBusy=false;gmRefreshFileSettings();if(gmDataFileAgain&&gmDataFileAuto){gmDataFileAgain=false;gmSaveDataFile(false);}
 }
}
const gmFilesOriginalSave=gmSave;gmSave=function(){const result=gmFilesOriginalSave();gmPortableDataChanged();return result;};
const gmFilesOriginalPersist=persist;persist=function(){const result=gmFilesOriginalPersist();gmPortableDataChanged();return result;};
const gmFilesOriginalDownload=gmDownload;gmDownload=function(data,name){const result=gmFilesOriginalDownload(data,name);if(data?.format==='zweihander-gm-backup')gmRecordPortableSave(gmBackupFingerprint(data));return result;};
const gmFilesOriginalRestore=gmRestore;gmRestore=function(data,confirmReplace=true){const result=gmFilesOriginalRestore(data,confirmReplace);if(result){gmDataFile=null;gmDataFileAuto=false;gmDataFileSignature='';gmRecordPortableSave();}return result;};
const gmFilesOriginalSettings=settingsLayout;settingsLayout=()=>gmFilesOriginalSettings().replace('</section>',gmFileSettingsLayout()+'</section>');
const gmFilesOriginalRender=render;render=function(){gmFilesOriginalRender();gmRefreshBackupWarning();};
function gmFileAction(event){const button=event.target.closest?.('[data-gm-action]');if(!button)return;const action=button.dataset.gmAction;
 if(action==='file-settings'){tab='Settings';render();}
 if(action==='file-create')gmCreateDataFile();if(action==='file-open')gmOpenDataFile();if(action==='file-save')gmSaveDataFile();
 if(action==='file-disconnect'&&!gmDataFileBusy){gmDataFile=null;gmDataFileAuto=false;gmDataFileSignature='';gmDataFileMessage='Disconnected. Browser autosave continues; reconnect a file to save outside the browser.';gmRefreshFileSettings();}
}
$('editor').addEventListener('click',gmFileAction);
$('gm-backup-warning')?.addEventListener('click',event=>{const action=event.target.closest?.('[data-gm-action]')?.dataset.gmAction;if(action==='export')gmDownload(gmBackup(),'Zweihander GM Backup');else gmFileAction(event);});
$('editor').addEventListener('change',event=>{if(event.target.id==='gm-data-file-auto'){gmDataFileAuto=event.target.checked;if(gmDataFileAuto)gmSaveDataFile();}});
window.addEventListener('beforeunload',event=>{if(gmDataFileBusy||gmRefreshBackupWarning()){event.preventDefault();event.returnValue='';}});
Promise.resolve(gmStorageReady).then(()=>{gmRefreshBackupWarning();if(tab==='Settings')render();});
