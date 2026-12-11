const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem(){}},window:{addEventListener(){}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
vm.runInContext(`referenceEntries=validateReferenceEntries([
 {id:'spell',kind:'spell',library:'Core',values:{name:'Flame bolt',effect:'Fire attack'}},
 {id:'ritual',kind:'ritual',library:'Core',values:{name:'Fire circle'}},
 {id:'profession',kind:'profession',library:'Core',values:{name:'Fire mage'}},
 {id:'professional',kind:'talent',library:'Core',values:{name:'Stand & Deliver',talent_type:'professional',description:'Attack'}},
 {id:'general',kind:'talent',library:'Core',values:{name:'Guard',talent_type:'general'}},
 {id:'custom',kind:'spell',library:'Custom',values:{name:'Fire cloud'}}
]);referenceLibraries=['Core','Custom'];tab='Library';render();`,ctx);
assert.equal(ctx.referenceLibraryCount(),'5 / 5 entries');assert(el('editor').innerHTML.includes('aria-live="polite"'));assert(el('editor').innerHTML.includes('5 / 5 entries'));
const search=value=>{for(const fn of el('editor').listeners.input)fn({target:{dataset:{referenceSearch:''},value}});};
const editorBefore=el('editor').innerHTML;search('FIRE');assert.equal(el('reference-result-count').textContent,'3 / 5 entries');assert.equal((el('reference-library-list').innerHTML.match(/class="card reference-entry/g)||[]).length,3);assert.equal(el('editor').innerHTML,editorBefore,'Typing updates count and results without rebuilding the search input');
vm.runInContext("referenceFilter='talent';referenceSearch='prof';render();",ctx);assert.equal(ctx.referenceLibraryCount(),'1 / 2 entries');assert(el('editor').innerHTML.includes('1 / 2 entries'));
search('nothing matches');assert.equal(el('reference-result-count').textContent,'0 / 2 entries');assert(el('reference-library-list').innerHTML.includes('No matching Library entries'));
search('');assert.equal(el('reference-result-count').textContent,'2 / 2 entries');
vm.runInContext("referenceLibraryFilter='Custom';referenceFilter='all';referenceSearch='fire';render();",ctx);assert.equal(ctx.referenceLibraryCount(),'1 / 1 entries');
vm.runInContext("referenceLibraryFilter=null;referenceFilter='all';render();",ctx);assert.equal(ctx.referenceLibraryCount(),'4 / 6 entries');
vm.runInContext("referenceFilter='ritual';render();",ctx);assert.equal(ctx.referenceLibraryCount(),'1 / 1 entries');
vm.runInContext("referenceLibraryFilter='Custom';render();",ctx);assert.equal(ctx.referenceLibraryCount(),'0 / 0 entries');
console.log('Passed: live Library matching/total counts, scoped library/category totals, case-insensitive name/description search, empty results and unchanged search input while typing.');
