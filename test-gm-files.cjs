const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map(),storage=new Map(),events=new Map(),timers=new Map();let sequence=0,confirmed=true;
const el=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',value:'',hidden:false,removeAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},insertAdjacentHTML(){}});return nodes.get(id);};
const c={console,setTimeout(fn){const id=++sequence;timers.set(id,fn);return id;},clearTimeout(id){timers.delete(id);},document:{getElementById:el,body:{classList:{toggle(){},contains(){return false;}}}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:{addEventListener(name,fn){if(!events.has(name))events.set(name,[]);events.get(name).push(fn);},confirm(){return confirmed;}}};
vm.createContext(c);const run=code=>vm.runInContext(code,c);
vm.runInContext(['schema.js','gm-identity.js','app.js','gm.js','gm-import.js','gm-antagonists.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n'),c);
run('gmDownload=()=>true');vm.runInContext(fs.readFileSync('gm-files.js','utf8'),c);
async function settle(){for(let i=0;i<30;i++)await Promise.resolve();}
async function flush(){const pending=[...timers.values()];timers.clear();for(const fn of pending)fn();await settle();}
(async()=>{
 await settle();assert.equal(c.gmRefreshBackupWarning(),false);
 assert(c.gmCreateCodexLibrary('Custom before campaign'));await flush();assert(c.gmRefreshBackupWarning(),'Custom libraries need a backup even without campaigns');
 assert(c.gmCreate('campaign','Backup campaign'));await flush();assert(c.gmRefreshBackupWarning());assert.equal(el('gm-backup-warning').hidden,false);
 c.gmDownload(c.gmBackup(),'Backup');assert.equal(c.gmRefreshBackupWarning(),false);
 c.gmSave();await flush();assert.equal(c.gmRefreshBackupWarning(),false,'No-op saves must not warn');
 run("gmSetCampaignDescription('New content')");await flush();assert(c.gmRefreshBackupWarning());
 let prevented=false;for(const listener of events.get('beforeunload'))listener({preventDefault(){prevented=true;}});assert(prevented);
 let text='',writes=0,fail=false,permission='granted';
 const handle={name:'GM Data.json',async getFile(){return {size:text.length,async text(){return text;}};},async queryPermission(){return permission;},async requestPermission(){return permission;},async createWritable(){let next='';return {async write(value){next=value;},async close(){if(fail)throw Error('Disk full');text=next;writes++;},async abort(){}};}};
 c.window.showSaveFilePicker=async()=>handle;c.window.showOpenFilePicker=async()=>[handle];
 assert(await c.gmCreateDataFile());assert.equal(writes,1);assert.equal(c.gmRefreshBackupWarning(),false);assert.equal(JSON.parse(text).format,'zweihander-gm-backup');
 run("gm.campaignDetails[gm.campaignId].description='Updated';gmSave()");await flush();assert(c.gmRefreshBackupWarning());
 assert(await c.gmSaveDataFile());assert.equal(writes,2);assert.equal(c.gmRefreshBackupWarning(),false);
 text+='\n';run("gm.campaignDetails[gm.campaignId].description='Unsaved';gmSave()");await flush();
 assert.equal(await c.gmSaveDataFile(),false);assert.equal(writes,2);assert(c.gmRefreshBackupWarning());assert(run('gmDataFileMessage').includes('changed outside'));
 const beforeCancel=run('JSON.stringify(gm)');confirmed=false;assert.equal(await c.gmOpenDataFile(),false);assert.equal(run('JSON.stringify(gm)'),beforeCancel);
 confirmed=true;assert(await c.gmOpenDataFile());assert.equal(run('gmCampaignDetails().description'),'Updated');assert.equal(c.gmRefreshBackupWarning(),false);
 run("gm.campaignDetails[gm.campaignId].description='Write failure';gmSave()");await flush();fail=true;
 assert.equal(await c.gmSaveDataFile(),false);assert(c.gmRefreshBackupWarning());assert.equal(writes,2);
 fail=false;permission='denied';assert.equal(await c.gmSaveDataFile(false),false);assert.equal(writes,2);
 permission='granted';run('gmDataFileAuto=true');c.gmSave();await flush();assert.equal(writes,3);assert.equal(c.gmRefreshBackupWarning(),false);
 const receipt=run('JSON.stringify(gmBackupReceipt)');c.window.showSaveFilePicker=async()=>{const error=Error('Canceled');error.name='AbortError';throw error;};assert.equal(await c.gmCreateDataFile(),false);assert.equal(run('JSON.stringify(gmBackupReceipt)'),receipt);
 const settings=c.gmFileSettingsLayout();assert(settings.includes('Export Backup'));assert(settings.includes('Restore Backup'));assert(!settings.includes('file-create'));assert(!settings.includes('gm-data-file-auto'));
 delete c.window.showSaveFilePicker;assert(c.gmFileSettingsLayout().includes('Restore Backup'));
 run("gmDataFileAuto=false;gm.campaignDetails[gm.campaignId].description='After backup';gmSave()");await flush();assert(c.gmRefreshBackupWarning());
 assert.equal(JSON.parse(storage.get('zweihander-gm-backup-receipt-v1')).fingerprint,run('gmBackupReceipt.fingerprint'));
 console.log('Passed: portable-backup warning/no-op receipts, close warning, synced-file create/open/save, canceled restores/pickers, external conflicts, failed writes/permissions, optional autosave and unsupported-browser fallback.');
})().catch(error=>{console.error(error);process.exitCode=1;});
