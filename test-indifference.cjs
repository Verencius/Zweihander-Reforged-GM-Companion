const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),saved=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
for(const tier of ['basic','intermediate','advanced'])for(let slot=1;slot<=3;slot++){
 const v={peril_stress:'stressed',['profession_'+tier+'_talent_'+slot]:'Indifference',['profession_'+tier+'_toggle_'+(15+slot)]:true},c=ctx.calculate(v);
 assert.equal(c.canBecomeStressed,false);assert.equal(c.horrorStage,'none');assert.equal(c.stressPenalty,0);
 assert.equal(v.peril_stress,'stressed','Calculation stays non-mutating');
 v['profession_'+tier+'_toggle_'+(15+slot)]=false;assert.equal(ctx.calculate(v).stressPenalty,-2);
}
for(const values of [{profession_basic_profession_talent:'Indifference',profession_basic_toggle_8:true},{profession_basic_ancestral_talent:'Indifference',profession_basic_toggle_9:true}])assert.equal(ctx.calculate({...values,peril_stress:'stressed'}).canBecomeStressed,true);
const active={attribute_willpower:35,attribute_perception:35,profession_basic_talent_1:'Indifference, Supernatural Paranoia',profession_basic_toggle_16:true,profession_basic_ancestral_talent:'Servant of the Steward',profession_basic_toggle_9:true,peril_stress:'stressed'};
let c=ctx.calculate(active);assert.equal(c.peril.total,8,'Servant of the Steward is no longer suppressed by Stressed');assert.equal(c.initiative.total,6,'Supernatural Paranoia does not trigger for ignored Stressed');
for(const [stage,penalty] of [['frightened',-4],['terrified',-6]]){
 c=ctx.calculate({...active,peril_stress:stage});assert.equal(c.horrorStage,stage);assert.equal(c.stressPenalty,penalty);assert.equal(c.peril.total,6);assert.equal(c.initiative.total,9);
}
ctx.fixture=active;vm.runInContext('current.values={...current.values,...fixture};render();',ctx);
assert.equal(vm.runInContext('current.values.peril_stress',ctx),'none');assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.peril_stress,'none');
let track=ctx.screenConditionTrack('stress');assert(/value="stressed"[^>]*disabled/.test(track));assert(/value="none" checked/.test(track));
for(const stage of ['none','frightened','terrified'])assert(!new RegExp('value="'+stage+'"[^>]*disabled').test(track));
const change=value=>{for(const fn of el('overview').listeners.change)fn({target:{dataset:{key:'peril_stress'},type:'radio',value}});};
change('stressed');assert.equal(vm.runInContext('current.values.peril_stress',ctx),'none');
for(const fn of el('editor').listeners.input)fn({target:{dataset:{key:'peril_stress'},type:'select-one',value:'stressed'}});
assert.equal(vm.runInContext('current.values.peril_stress',ctx),'none');
change('frightened');assert.equal(vm.runInContext('current.values.peril_stress',ctx),'frightened');change('none');
const purchase=checked=>{for(const fn of el('editor').listeners.input)fn({target:{dataset:{key:'profession_basic_toggle_16'},type:'checkbox',value:'',checked}});};
purchase(false);assert(!/value="stressed"[^>]*disabled/.test(ctx.screenConditionTrack('stress')));
change('stressed');assert.equal(vm.runInContext('calculate(current.values).stressPenalty',ctx),-2);
purchase(true);assert.equal(vm.runInContext('current.values.peril_stress',ctx),'none');
purchase(false);assert.equal(vm.runInContext('current.values.peril_stress',ctx),'none','Removing Indifference does not restore old Stressed');
purchase(true);assert(ctx.printConditionTrack('stress').includes('class="print-track-row is-unavailable"'));
assert(!ctx.printConditionTrack('stress').includes('Current stage: Stressed'));
vm.runInContext("current.values.profession_basic_profession_talent='The End Is Nigh';current.values.profession_basic_toggle_8=true;overview();",ctx);
assert(/value="alive"[^>]*disabled/.test(ctx.screenConditionTrack('damage')),'The End Is Nigh still disables Alive');
assert(/value="stressed"[^>]*disabled/.test(ctx.screenConditionTrack('stress')));
assert(ctx.helpLayout().includes('Indifference'));assert(ctx.talentGuide().includes('Indifference'));
console.log('Passed: Indifference general purchase gating, disabled Stressed and guarded edits, clearing/persistence, effective penalties and conditional talents, other Horror stages, printing and The End Is Nigh coexistence.');
