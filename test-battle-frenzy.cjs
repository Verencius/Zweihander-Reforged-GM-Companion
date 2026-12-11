const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem(){}},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const base=()=>({attribute_combat:35,attribute_brawn:35,attribute_fellowship:60,profession_basic_profession_talent:'Battle Frenzy',profession_basic_toggle_8:true,weapon_name_1:'Sword',weapon_skill_1:'M',weapon_damage_1:'1D6+[CB] Damage',weapon_name_2:'Bow',weapon_skill_2:'R',weapon_damage_2:'1D6+[CB] Damage',weapon_name_3:'Pistol',weapon_skill_3:'S',weapon_damage_3:'2D6+[CB] Damage'});
for(const [stage,dice] of [['alive',0],['lightly',0],['moderately',0],['seriously',1],['grievously',1],['dying',1]]){
 const v={...base(),damage_condition_track:stage},before=JSON.stringify(v),c=ctx.calculate(v);
 assert.equal(c.weapons[0].damageDice,dice,'Battle Frenzy at '+stage);
 assert.equal(c.weapons[0].damageFormula,dice?'1D6+[CB] + 1D6 Damage':'1D6+[CB] Damage');
 assert.equal(c.weapons[1].damageDice,0);assert.equal(c.weapons[2].damageDice,0);
 assert.equal(c.weapons[0].damageBonus,0);assert.equal(c.weapons[0].success,35);
 assert.equal(c.damage.total,3,'Battle Frenzy does not alter Damage Threshold');
 assert.equal(JSON.stringify(v),before,'Base formulas and selected stage stay saved as entered');
}
for(const tier of ['basic','intermediate','advanced']){
 const v={...base(),damage_condition_track:'seriously',profession_basic_toggle_8:false,['profession_'+tier+'_profession_talent']:'battle frenzy',['profession_'+tier+'_toggle_8']:true};
 assert.equal(ctx.calculate(v).weapons[0].damageDice,1);
 v['profession_'+tier+'_toggle_8']=false;assert.equal(ctx.calculate(v).weapons[0].damageDice,0);
}
let v={...base(),damage_condition_track:'seriously',profession_basic_toggle_8:false,profession_basic_ancestral_talent:'Battle Frenzy',profession_basic_toggle_9:true};
assert.equal(ctx.calculate(v).weapons[0].damageDice,0,'Requires a professional talent');
v={...base(),damage_condition_track:'grievously',profession_basic_ancestral_talent:'Iron Giant',profession_basic_toggle_9:true,profession_intermediate_profession_talent:'Battle Frenzy',profession_intermediate_toggle_8:true};
let c=ctx.calculate(v);assert.equal(c.weapons[0].damageDice,2);assert.equal(c.weapons[1].damageDice,1);assert.equal(c.weapons[2].damageDice,1);
assert.equal(c.weapons[0].damageFormula,'1D6+[CB] + 2D6 Damage');assert.equal(c.weapons[0].damageParts.filter(part=>part.label==='Battle Frenzy').length,1,'Duplicate talent entries apply once');
assert(ctx.weaponDamageMarkup(c.weapons[0],0).includes('Iron Giant: +1D6; Battle Frenzy: +1D6'));
c=ctx.calculate({...base(),damage_condition_track:'seriously',profession_basic_profession_talent:'Battle Frenzy, Stand & Deliver',damage_temporary:-2});
assert.equal(c.weapons[0].attackSkill,'Persuasion');assert.equal(c.weapons[0].damageDice,1);assert.equal(c.weapons[0].damageFormula,'1D6+[CB] + 1D6 - 2 Damage');
ctx.fixture=base();vm.runInContext("current.values={...current.values,...fixture};tab='Overview';render();",ctx);
const change=value=>{for(const fn of el('overview').listeners.change)fn({target:{dataset:{key:'damage_condition_track'},type:'radio',value}});};
change('seriously');assert(el('overview').innerHTML.includes('1D6+[CB] + 1D6 Damage'));
el('print-current-state').checked=true;assert(ctx.printMarkup().includes('1D6+[CB] + 1D6 Damage'));
change('moderately');assert(!ctx.overviewWeaponsTable(ctx.calculate(vm.runInContext('current.values',ctx))).includes(' + 1D6 Damage'));
vm.runInContext("current.values.damage_condition_track='dying';tab='Equipment';render();",ctx);assert(el('overview').innerHTML.includes('Battle Frenzy: +1D6'));assert(!el('editor').innerHTML.includes('weapon-damage-result'));
assert.equal(ctx.createLibraryBackup().characters[0].values.weapon_damage_1,'1D6+[CB] Damage');
assert(ctx.helpLayout().includes('Battle Frenzy'));assert(ctx.talentGuide().includes('Battle Frenzy'));
console.log('Passed: Battle Frenzy purchase/type/stage gating, recovery, Iron Giant stacking, Stand & Deliver, signed modifiers, breakdowns, live Overview and print.');
