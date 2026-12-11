const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),saved=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,handler){(this.listeners[type]??=[]).push(handler);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem(key,value){saved.set(key,value);}},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const values={attribute_combat:35,attribute_brawn:35,attribute_willpower:35,profession_basic_toggle_9:true,profession_basic_ancestral_talent:'Mighty Thews',weapon_name_1:'Sword',weapon_skill_1:'M',weapon_damage_1:'1D6+[CB] Damage',weapon_name_2:'Bow',weapon_skill_2:'R',weapon_damage_2:'1D6+[CB] Damage',weapon_name_3:'Pistol',weapon_skill_3:'S',weapon_damage_3:'2D6+2 Damage'};
const baseline=ctx.calculate(values);
for(const modifier of [3,-2,0]){
 const c=ctx.calculate({...values,damage_temporary:modifier});
 assert.equal(c.damage.total,baseline.damage.total,'Weapon modifier does not change Damage Threshold');
 for(let i=0;i<3;i++){
  assert.equal(c.weapons[i].damageBonus,baseline.weapons[i].damageBonus+modifier);
  assert.equal(c.weapons[i].temporaryDamageBonus,modifier);
  assert.equal(c.weapons[i].damagePermanentFormula,baseline.weapons[i].damageFormula);
  assert.equal(c.weapons[i].damage,values['weapon_damage_'+(i+1)]);
 }
 assert(!c.weapons[0].damageFormula.includes('+ -'));
}
assert.equal(ctx.calculate({...values,damage_temporary:-2}).weapons[0].damageFormula,'1D6+[CB] - 1 Damage');
const cancelled=ctx.calculate({...values,damage_temporary:-1}).weapons[0];assert(ctx.weaponDamageMarkup(cancelled,0).includes('Temporary Damage Bonus'),'Show temporary modifiers even when they cancel permanent bonuses');
ctx.fixture={...values,peril_stress:'frightened'};vm.runInContext('current.values={...current.values,...fixture};overview();',ctx);
assert.equal((el('overview').innerHTML.match(/data-key="damage_temporary"/g)||[]).length,1);
const change=value=>{for(const handler of el('overview').listeners.change)handler({target:{dataset:{key:'damage_temporary'},type:'number',value}});};
change('3');
assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.damage_temporary,3);
assert(el('overview').innerHTML.includes('title="Temporary Damage Bonus">+3'));
assert(el('overview').innerHTML.includes('class="condition-penalty">-4'));
assert.equal(ctx.createLibraryBackup().characters[0].values.weapon_damage_1,values.weapon_damage_1);
assert.equal(ctx.createLibraryBackup().characters[0].values.damage_temporary,3);
el('print-current-state').checked=false;let printed=ctx.printMarkup();
assert(!printed.includes('Temporary Damage Bonus'));assert(!printed.includes('data-key="damage_temporary"'));
assert(printed.includes('1D6+[CB] + 1 Damage'),'Permanent ancestral damage survives clean printing');
el('print-current-state').checked=true;printed=ctx.printMarkup();assert(printed.includes('title="Temporary Damage Bonus">+3'));assert(printed.includes('class="condition-penalty">-4'));
change('');assert.equal(vm.runInContext('calculate(current.values).weapons[0].temporaryDamageBonus',ctx),0);
assert(!el('overview').innerHTML.includes('title="Temporary Damage Bonus"'));
vm.runInContext('current.locked=true;overview();',ctx);assert(/data-key="damage_temporary"[^>]*disabled/.test(el('overview').innerHTML));
change('9');assert.equal(vm.runInContext('calculate(current.values).weapons[0].temporaryDamageBonus',ctx),0);
console.log('Passed: signed temporary damage on every weapon type, stacking, live Overview edits, unchanged thresholds/base formulas, persistence, clearing, locks and current-state printing.');
