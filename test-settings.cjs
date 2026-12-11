const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8');
const stored=new Map();
function load(){
 const elements=new Map(),classes=new Set();
 const el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,handler){(this.listeners[type]??=[]).push(handler);}});return elements.get(id);};
 const ctx={document:{getElementById:el,body:{classList:{toggle(name,on){on?classes.add(name):classes.delete(name);}}}},localStorage:{getItem:key=>stored.get(key)??null,setItem:(key,value)=>stored.set(key,value)},window:{addEventListener(){}}};
 vm.createContext(ctx);vm.runInContext(source,ctx);return {ctx,el,classes};
}
let app=load();
assert(app.el('nav').innerHTML.includes('data-tab="Settings"'));
const combat=()=>app.el('overview').innerHTML.split('<div class="sheet-combat')[1];
assert(combat().indexOf('sheet-skills-stack')<combat().indexOf('sheet-peril-stack'),'Default places Peril after Attributes and Skills');
vm.runInContext("tab='Settings';current.locked=true;render();",app.ctx);
assert(app.classes.has('gallery-mode'),'Settings hides character actions');
assert(app.el('editor').innerHTML.includes('role="switch"'));
const before=vm.runInContext('JSON.stringify(current)',app.ctx);
function change(checked){for(const handler of app.el('editor').listeners.change)handler({target:{dataset:{setting:'peril-left'},checked}});}
change(true);
assert(combat().indexOf('sheet-peril-stack')<combat().indexOf('sheet-skills-stack'));
assert.equal(stored.get('zweihander-forge-peril-left'),'true');
assert.equal(vm.runInContext('JSON.stringify(current)',app.ctx),before,'Layout setting does not change character data, including locks');
app=load();
assert(combat().startsWith(' peril-left'));
vm.runInContext("tab='Settings';render();",app.ctx);
assert(app.el('editor').innerHTML.includes('data-setting="peril-left" checked'));
change(false);app=load();
assert(!combat().startsWith(' peril-left'),'Unchecked preference survives reload');
console.log('Passed: Settings default, layout switching, persistence and independence from character locks/data.');
