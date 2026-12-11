const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),saved=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const base=()=>({attribute_perception:40,...Object.fromEntries(Array.from({length:6},(_,i)=>['weapon_name_'+(i+1),'Weapon '+(i+1)])),profession_basic_talent_1:'Holdout',profession_basic_toggle_16:true});
for(let count=0;count<=6;count++)for(const purchased of [false,true]){
 const v={...base(),profession_basic_toggle_16:purchased,...Object.fromEntries(Array.from({length:count},(_,i)=>['weapon_qualities_'+(i+1),'Weak, CONCEALED']))},before=JSON.stringify(v),c=ctx.calculate(v),allowance=purchased?3:1,small=Math.min(count,allowance),penalty=Math.max(0,6-small-3);
 assert.equal(c.concealedWeaponLimit,allowance);assert.equal(c.totalWeapons,6);assert.equal(c.concealedSmallObjects,small);assert.equal(c.countedWeapons,6-small);
 assert.equal(c.initiative.burden,penalty);assert.equal(c.initiative.total,7-penalty);
 assert.equal(JSON.stringify(v),before,'Calculating capacity preserves every weapon entry');
}
for(const tier of ['basic','intermediate','advanced'])for(let slot=1;slot<=3;slot++){
 const c=ctx.calculate({...base(),profession_basic_toggle_16:false,['profession_'+tier+'_talent_'+slot]:'HOLDOUT',['profession_'+tier+'_toggle_'+(15+slot)]:true});assert.equal(c.concealedWeaponLimit,3);
}
for(const [field,toggle] of [['profession_talent',8],['ancestral_talent',9]])assert.equal(ctx.calculate({...base(),profession_basic_toggle_16:false,['profession_basic_'+field]:'Holdout',['profession_basic_toggle_'+toggle]:true}).concealedWeaponLimit,1);
assert.equal(ctx.calculate({...base(),profession_intermediate_talent_1:'Holdout',profession_intermediate_toggle_16:true}).concealedWeaponLimit,3,'Duplicates do not stack');
for(let occupied=0;occupied<=9;occupied++){
 const v={...base(),memento:'Keepsake',weapon_qualities_1:'Concealed',weapon_qualities_2:'Concealed',weapon_qualities_3:'Concealed',...Object.fromEntries(Array.from({length:occupied},(_,i)=>['object_'+(i+2),'Object '+(i+2)]))},before=JSON.stringify(v),c=ctx.calculate(v),reserved=Math.min(3,9-occupied);
 assert.equal(c.concealedSmallObjects,reserved,'Concealed weapons need actual available slots');
 assert.equal(c.countedWeapons,6-reserved);assert.equal(c.initiative.burden,3-reserved,'Overflow remains weapon burden');
 assert.deepEqual(Array.from(c.concealedWeaponObjects,entry=>entry.key),Array.from({length:reserved},(_,i)=>'object_'+(occupied+i+2)));
 assert.equal(JSON.stringify(v),before,'Reservations do not overwrite saved small objects or memento');
}
const sparse={...base(),weapon_qualities_1:'Concealed',weapon_qualities_2:'Concealed',object_2:'A ring',object_4:'Talisman of Melee'};
assert.deepEqual(Array.from(ctx.calculate(sparse).concealedWeaponObjects,entry=>entry.key),['object_3','object_5'],'Use the first free ordinary slots, skipping existing objects');
assert.equal(ctx.canEditSmallObject('object_3',sparse),false);assert.equal(ctx.canEditSmallObject('object_2',sparse),true);assert.equal(ctx.canEditSmallObject('memento',sparse),true);
assert.equal(ctx.calculate({...base(),weapon_qualities_1:'Unconcealed',weapon_qualities_2:'Concealedness',weapon_qualities_7:'Concealed',weapon_name_8:'   ',weapon_qualities_8:'Concealed'}).concealedSmallObjects,0,'Only named carried weapons with the whole quality qualify');
for(const type of ['M','R','S'])for(const mode of ['D','P'])for(const equipped of [false,true]){
 const c=ctx.calculate({...base(),weapon_qualities_1:'Concealed',weapon_skill_1:type,weapon_damage_type_1:mode,weapon_active_1:equipped});assert.equal(c.concealedSmallObjects,1);
}
let v={...base(),weapon_qualities_1:'Concealed',weapon_qualities_2:'Concealed',weapon_qualities_3:'Concealed',weapon_qualities_4:'Concealed',tool_1:'A',tool_2:'B',tool_3:'C',tool_4:'D',silver:2000,burden_penalty_1:2};
assert.equal(ctx.calculate(v).initiative.burden,5,'Tool excess, silver and extra burden remain');
v={...v,profession_basic_ancestral_talent:'Prehensile Tail',profession_basic_toggle_9:true};assert.equal(ctx.calculate(v).initiative.burden,4);
v={...v,profession_basic_ancestral_talent:'Strength of the Mountain, Prehensile Tail',profession_basic_profession_talent:'Fair Share',profession_basic_toggle_8:true};
assert.equal(ctx.calculate(v).weaponsLimit,8);assert.equal(ctx.calculate(v).initiative.burden,4);
const combat={...base(),weapon_active_1:true,weapon_active_2:true,weapon_damage_1:'1D6+[CB] Damage',weapon_qualities_1:'Concealed, Hardened',profession_basic_talent_2:'Two-weapon Fighting',profession_basic_toggle_17:true};
assert.equal(ctx.calculate(combat).twoWeaponFightingActive,true);assert.equal(ctx.calculate(combat).weapons[0].damageBonus,2,'Concealed weapons remain wielded weapons for combat talents');
ctx.fixture=base();vm.runInContext("current.values={...current.values,...fixture};tab='Equipment';render();",ctx);
const edit=(key,value,type='text')=>{for(const fn of el('editor').listeners.input)fn({target:{dataset:{key},value,type,checked:value}});};
for(let i=1;i<=3;i++)edit('weapon_qualities_'+i,'Concealed');
assert.equal(vm.runInContext('calculate(current.values).concealedWeaponObjects[0].key',ctx),'object_2');
edit('object_2','Overwrite reservation');assert.equal(vm.runInContext('current.values.object_2',ctx),undefined,'Reserved slots reject edits');
const mockObjectInputs=Array.from({length:9},(_,i)=>({dataset:{key:'object_'+(i+2)},value:'',disabled:false,title:''}));
ctx.document.querySelectorAll=selector=>selector.startsWith('#editor .equipment-objects-list')?mockObjectInputs:[];
ctx.updateConcealedObjectInputs();assert.equal(mockObjectInputs[0].value,'concealed weapon [Weapon 1]');assert.equal(mockObjectInputs[0].disabled,true);assert.equal(mockObjectInputs[3].disabled,false);
vm.runInContext('render();',ctx);const objectEditor=el('editor').innerHTML;
assert.equal((objectEditor.match(/value="concealed weapon \[Weapon \d\]"/g)||[]).length,3);assert(/data-key="object_2"[^>]*disabled/.test(objectEditor));
assert(el('overview').innerHTML.includes('2. concealed weapon [Weapon 1]'));assert(ctx.printMarkup().includes('2. concealed weapon [Weapon 1]'));
assert.equal(vm.runInContext('calculate(current.values).initiative.burden',ctx),0);
assert.equal(vm.runInContext('calculate(current.values).initiative.total',ctx),7);
assert(!el('overview').innerHTML.includes('Weapons / tools over carrying limits'));
assert(ctx.printMarkup().includes('Weapon 1'),'Small-object weapons stay on the printed weapons table');
assert.equal(ctx.createLibraryBackup().characters[0].values.weapon_qualities_1,'Concealed');
edit('profession_basic_toggle_16',false,'checkbox');assert.equal(vm.runInContext('calculate(current.values).initiative.burden',ctx),2);
assert(el('overview').innerHTML.includes('Weapons / tools over carrying limits'));
assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.weapon_name_1,'Weapon 1');
assert.equal(vm.runInContext('current.values.weapon_qualities_1',ctx),'Concealed');
assert.equal(mockObjectInputs[0].value,'concealed weapon [Weapon 1]');assert.equal(mockObjectInputs[1].value,'');assert.equal(mockObjectInputs[1].disabled,false,'Unpurchasing frees reservations beyond the normal one');
edit('weapon_qualities_1','Weak');edit('weapon_qualities_2','Weak');edit('weapon_qualities_3','Weak');
assert.equal(mockObjectInputs[0].value,'');assert.equal(mockObjectInputs[0].disabled,false,'Removing Concealed frees slots automatically');
edit('object_2','New ring');assert.equal(vm.runInContext('current.values.object_2',ctx),'New ring');
assert(ctx.helpLayout().includes('Holdout'));assert(ctx.talentGuide().includes('Holdout'));
console.log('Passed: Holdout general purchase gating, normal one versus three total Concealed small objects, capacity/Initiative changes, carrying-limit interactions, combat preservation, live edits, backups and print.');
