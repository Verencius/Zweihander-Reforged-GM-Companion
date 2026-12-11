const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),saved=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const base=()=>({attribute_brawn:35,attribute_willpower:45,weapon_name_1:'Sword',weapon_damage_1:'1D6+[CB] Damage',profession_basic_talent_1:'Hard To Kill',profession_basic_toggle_16:true});
for(const damage of ['alive','lightly','moderately','seriously','grievously','dying'])for(const peril of ['fine','imperiled','minus5','minus10','minus15','exhausted']){
 const v={...base(),damage_condition_track:damage,peril_condition_track:peril},before=JSON.stringify(v),result=ctx.calculate(v),active=damage==='dying'||peril==='exhausted',baseline=ctx.calculate({...v,profession_basic_toggle_16:false});
 assert.equal(result.damage.total,baseline.damage.total+(active?3:0),damage+' / '+peril);
 assert.equal(result.peril.total,baseline.peril.total+(active?3:0));
 for(const stat of ['damage','peril'])assert.equal(result[stat].parts.filter(part=>part.label==='Hard To Kill').length,active?1:0);
 assert.equal(result.weapons[0].damageFormula,baseline.weapons[0].damageFormula,'Threshold bonus does not add inflicted Damage or Peril');
 assert.equal(JSON.stringify(v),before,'Track stages and base values stay unchanged');
}
for(const tier of ['basic','intermediate','advanced'])for(let slot=1;slot<=3;slot++){
 const v={...base(),profession_basic_toggle_16:false,['profession_'+tier+'_talent_'+slot]:'hard to kill',['profession_'+tier+'_toggle_'+(15+slot)]:true,damage_condition_track:'dying'};
 assert.equal(ctx.calculate(v).damage.total,6);assert.equal(ctx.calculate(v).peril.total,10);
}
for(const [field,toggle] of [['profession_talent',8],['ancestral_talent',9]])assert.equal(ctx.calculate({...base(),profession_basic_toggle_16:false,['profession_basic_'+field]:'Hard To Kill',['profession_basic_toggle_'+toggle]:true,damage_condition_track:'dying'}).damage.total,3,'Requires a purchased general talent');
let v={...base(),damage_condition_track:'dying',peril_condition_track:'exhausted',profession_intermediate_talent_1:'Hard To Kill',profession_intermediate_toggle_16:true};
assert.equal(ctx.calculate(v).damage.total,6,'Duplicate names and both triggering stages apply once');
v={...v,profession_basic_ancestral_talent:'Saltborne',profession_basic_toggle_9:true};
assert.equal(ctx.calculate(v).peril.total,10,'Hard To Kill does not stack with Saltborne');assert.equal(ctx.calculate(v).damage.total,6);
v={...v,profession_basic_profession_talent:'Salt of the Earth',profession_basic_toggle_8:true};
assert.equal(ctx.calculate(v).peril.total,13,'Compare Saltborne with the combined eligible talent bonuses');assert.equal(ctx.calculate(v).damage.total,7);
v={...base(),damage_condition_track:'dying',armor_name:'Plate',armor_dth:4,armor_qualities:'Heavy',weapon_active_1:true,weapon_qualities_1:'Hardened, Defensive',damage_situational:2,peril_situational:1};
assert.equal(ctx.calculate(v).damage.total,13);assert.equal(ctx.calculate(v).peril.total,12,'Armor, weapon qualities and situational bonuses still apply');
ctx.fixture=base();vm.runInContext('current.values={...current.values,...fixture};overview();',ctx);
const change=(key,value)=>{for(const fn of el('overview').listeners.change)fn({target:{dataset:{key},type:'radio',value}});};
change('damage_condition_track','dying');
for(const [stat,steps] of [['damage',[6,12,18,24]],['peril',[10,16,22,28]]]){
 const html=vm.runInContext('overviewParts.'+stat,ctx);for(const step of steps)assert(html.includes('<td>'+step+'</td>'));
 assert(html.includes('Hard To Kill'));
}
assert(ctx.printMarkup().includes('Hard To Kill'));
assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.damage_condition_track,'dying');
change('peril_condition_track','exhausted');change('damage_condition_track','lightly');
assert.equal(vm.runInContext('calculate(current.values).damage.total',ctx),6,'Still active while Exhausted after recovering from Dying');
change('peril_condition_track','minus15');assert.equal(vm.runInContext('calculate(current.values).damage.total',ctx),3);
change('damage_condition_track','dying');
for(const fn of el('editor').listeners.input)fn({target:{dataset:{key:'profession_basic_toggle_16'},type:'checkbox',checked:false,value:''}});
assert.equal(vm.runInContext('calculate(current.values).damage.total',ctx),3,'Unpurchasing removes the bonus immediately');
assert.equal(ctx.createLibraryBackup().characters[0].values.damage_condition_track,'dying');
assert(ctx.helpLayout().includes('Hard To Kill'));assert(ctx.talentGuide().includes('Hard To Kill'));
console.log('Passed: Hard To Kill general purchase gating, all stage combinations, single +3 to both thresholds, recovery, duplicate prevention, Saltborne/armor coexistence, live Overview, persistence and print.');
