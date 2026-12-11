const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),saved=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const tiers=['basic','intermediate','advanced'],names=['Burglar','Jackdaw','Blackguard'];
for(let nameMask=0;nameMask<8;nameMask++)for(let purchaseMask=0;purchaseMask<8;purchaseMask++){
 const values={name:'Test survivor',personal_ancestry:'Human'};
 for(let i=0;i<3;i++){values['profession_'+tiers[i]+'_name']=nameMask&(1<<i)?' '+names[i]+' ':'   ';values['profession_'+tiers[i]+'_toggle_8']=!!(purchaseMask&(1<<i));values['profession_'+tiers[i]+'_toggle_1']=true;values['profession_'+tiers[i]+'_toggle_9']=true;}
 const selected=[2,1,0].find(i=>(nameMask&(1<<i))&&(purchaseMask&(1<<i))),expected=selected===undefined?'survivor':names[selected];
 assert.equal(ctx.highestProfession(values),expected,`Names ${nameMask}, purchases ${purchaseMask}`);
 ctx.fixture=values;vm.runInContext("current.values=fixture;tab='Overview';render();",ctx);
 assert.equal(el('subtitle').textContent,selected===undefined?'Human':'Human · '+expected);
 assert(el('overview').innerHTML.includes('and I’m a <strong>'+expected+'</strong>'));
 assert(ctx.printMarkup().includes('and I’m a <strong>'+expected+'</strong>'));
 assert(ctx.characterCard({id:'fixture',values}).includes('<p class="gallery-profession">'+expected+'</p>'));
}
vm.runInContext("current.values={name:'Live survivor',profession_basic_name:'Burglar',profession_basic_toggle_8:true,profession_advanced_name:'Blackguard'};render();",ctx);
const input=(key,type,value)=>{for(const fn of el('editor').listeners.input)fn({target:{dataset:{key},type,value:type==='checkbox'?'':value,checked:!!value}});};
input('profession_advanced_toggle_8','checkbox',true);assert.equal(el('subtitle').textContent,'Blackguard');assert(el('overview').innerHTML.includes('and I’m a <strong>Blackguard</strong>'));
input('profession_advanced_toggle_8','checkbox',false);assert.equal(el('subtitle').textContent,'Burglar');
input('profession_advanced_toggle_8','checkbox',true);input('profession_advanced_name','text','   ');assert.equal(el('subtitle').textContent,'Burglar');
input('profession_advanced_name','text',' <New & Name> ');assert.equal(el('subtitle').textContent,'<New & Name>');assert(el('overview').innerHTML.includes('&lt;New &amp; Name&gt;'));
assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.profession_advanced_toggle_8,true);
vm.runInContext("referenceEntries=['professional','general','ancestral'].map(type=>({id:type,kind:'talent',library:'Core',locked:false,values:{name:type+' fixture',talent_type:type,description:'Keep Mixed Case'}}));tab='Library';render();",ctx);
for(const type of ['Professional','General','Ancestral']){assert(el('editor').innerHTML.includes('<dt>Talent type</dt><dd>'+type+'</dd>'));assert(el('editor').innerHTML.includes('<span class="reference-kind">'+type+' Talent</span>'));}
assert(el('editor').innerHTML.includes('<dd>Keep Mixed Case</dd>'));assert.equal(vm.runInContext('referenceEntries[0].values.talent_type',ctx),'professional','Formatting does not change stored categories');
console.log('Passed: 64 profession name/purchase combinations, highest eligible tier across header/Overview/Gallery/print, live changes and escaping, capitalized Library talent types in summaries and details without data changes.');
