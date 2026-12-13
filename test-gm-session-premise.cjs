const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function harness(storage=new Map()){
 const nodes=new Map(),el=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',value:'',textContent:'',hidden:true,removeAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},insertAdjacentHTML(){}});return nodes.get(id);};
 const c={console,document:{getElementById:el,body:{classList:{toggle(){},contains(){return false;}}}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},window:{addEventListener(){},confirm(){return true;}}};
 vm.createContext(c);vm.runInContext(['schema.js','gm-identity.js','app.js','gm.js','gm-import.js','gm-antagonists.js','gm-files.js','gm-folder.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n'),c);
 return {c,storage,el,run:code=>vm.runInContext(code,c)};
}
const h=harness(),{c,run}=h;
assert(c.gmCreate('campaign','Premise campaign'));assert(c.gmCreate('session','The missing courier','  Find the courier <before dusk>.  '));const session=run('gm.sessionId');
assert.equal(run('gmSession().premise'),'Find the courier <before dusk>.');assert.equal(run('gmSession().summary'),'');assert.equal(run('gmSession().notes'),'');
const workspace=c.gmWorkspace();assert(workspace.includes('class="gm-session-or">OR</span>'));assert(!c.gmCreateForm('session').includes('premise'));assert(workspace.includes('Premise (optional)'));
const top=workspace.split('<section id="gm-session-summary"')[0],recap=c.gmSessionSummaryLayout();
assert(!top.includes('rename-session'));assert(!top.includes('delete-session'));assert(!top.includes('data-gm-session-premise'));
assert(recap.includes('data-gm-action="rename-session"'));assert(recap.includes('data-gm-action="delete-session"'));assert(recap.indexOf('data-gm-session-premise')<recap.indexOf('Survivors'));
run('gmSessionRenameId=gm.sessionId');assert(c.gmSessionSummaryLayout().includes('id="gm-session-rename"'));assert(!c.gmWorkspace().split('<section id="gm-session-summary"')[0].includes('id="gm-session-rename"'));run("gmSessionRenameId=''");assert(workspace.indexOf('data-gm-select="session"')<workspace.indexOf('gm-session-or'));assert(workspace.indexOf('gm-session-or')<workspace.indexOf('data-gm-create="session"'));
assert(c.gmSessionSummaryLayout().includes('Find the courier &lt;before dusk&gt;.'));assert(!c.gmHistoryLayout().includes('<before dusk>'));assert(c.gmHistoryLayout().includes('gm-history-premise'));
assert(c.gmSetSessionPremise('A revised hook'));assert.equal(h.el('gm-session-print-premise').textContent,'A revised hook');assert.equal(run('gmSession().summary'),'');assert.equal(run('gmSession().notes'),'');
assert.equal(harness(h.storage).run('gmSession().premise'),'A revised hook');
const backup=c.gmBackup(),receiver=harness();assert(receiver.c.gmRestore(backup));assert.equal(receiver.run('gmSession().premise'),'A revised hook');
const split=c.gmFolderSplit(backup),joined=c.gmFolderJoin(split.shared,split.records);assert.equal(joined.gm.sessions.find(s=>s.id===session).premise,'A revised hook');
c.gmToggleSessionLock();assert.equal(run('gmSession().locked'),true);assert.equal(c.gmSetSessionPremise('Blocked'),false);assert.equal(run('gmSession().premise'),'A revised hook');assert(c.gmSessionSummaryLayout().includes('data-gm-session-premise="'+session+'"'));assert(c.gmSessionSummaryLayout().includes('disabled'));
c.gmToggleSessionLock();assert(c.gmCreate('session','No premise'));assert.equal(run('gmSession().premise'),'');assert(!c.gmHistoryLayout().split('data-history-session="'+run('gmSession().id')+'"')[1].split('</article>')[0].includes('<strong>Premise:</strong>'));
const before=run('JSON.stringify(gm)');assert.throws(()=>c.gmCreate('session','Invalid',42),/premise/);assert.throws(()=>c.gmCreate('session','Too long','x'.repeat(20001)),/premise/);assert.equal(run('JSON.stringify(gm)'),before);
const legacy=JSON.parse(before);delete legacy.sessions[0].premise;assert(c.gmValidate(legacy));legacy.sessions[0].premise=42;assert.throws(()=>c.gmValidate(legacy),/session/);
console.log('Passed: optional session premise, separate OR/form fields, editing/locking, escaping, print text, legacy records, validation, reload/backup/folder persistence.');
