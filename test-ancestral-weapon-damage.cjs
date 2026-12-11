const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,handler){(this.listeners[type]??=[]).push(handler);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem(){}},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const base=()=>({attribute_combat:35,attribute_brawn:55,weapon_name_1:'Sword',weapon_damage_1:'1D6+[CB] Damage',weapon_skill_1:'M',weapon_name_2:'Bow',weapon_damage_2:'1D6+[CB] Damage',weapon_skill_2:'R',weapon_name_3:'Pistol',weapon_damage_3:'2D6+2 Damage',weapon_skill_3:'S'});
const trait=(name)=>({...base(),profession_basic_ancestral_talent:name,profession_basic_toggle_9:true});
const melee=["Winter King's Embrace",'Razor-sharp Claws','Mighty Thews','Horrific Claws','Cloak & Dagger','Saber-toothed'],ranged=['Fieldwarden','Blue-blooded'];
for(const name of [...melee,...ranged]){
 const v=trait(name),before=JSON.stringify(v),c=ctx.calculate(v),index=melee.includes(name)?0:1;
 for(let i=0;i<3;i++){
  assert.equal(c.weapons[i].success,35+(i===index?5:0),name+' attack skill');
  assert.equal(c.weapons[i].damageBonus,i===index?1:0,name+' only adds Damage for its related skill');
 }
 assert(c.weapons[index].damageFormula.endsWith(' + 1 Damage'));
 assert.equal(JSON.stringify(v),before,'The entered formula remains unchanged');
 v.profession_basic_toggle_9=false;assert.equal(ctx.calculate(v).weapons[index].damageBonus,0);
 v.profession_basic_profession_talent=name;v.profession_basic_toggle_8=true;assert.equal(ctx.calculate(v).weapons[index].damageBonus,0,'Only purchased ancestral talents activate these traits');
}
for(const [index,skill] of ['Melee','Ranged','Blackpowder'].entries())for(let ranks=0;ranks<=4;ranks++){
 const v=trait('Forged in Battle');for(let i=1;i<=ranks;i++){v['profession_basic_skill_'+i]=skill;v['profession_basic_toggle_'+i]=true;}
 const c=ctx.calculate(v);assert.equal(c.weapons[index].damageBonus,Math.min(3,ranks));
 assert.equal(c.weapons[(index+1)%3].damageBonus,0,'Forged in Battle uses each weapon’s own skill');
}
let v=trait('Iron Giant'),c=ctx.calculate(v);
for(const w of c.weapons.slice(0,3)){assert.equal(w.damageDice,1);assert.equal(w.damageBonus,0);assert(w.damageFormula.includes(' + 1D6 Damage'));}
v=trait('Calloused Body');v.brawn_bonus_custom=2;c=ctx.calculate(v);
assert.equal(c.weapons[0].damageReference.code,'BB');assert.equal(c.weapons[0].damageReference.bonus,7);
assert.equal(c.weapons[0].damageFormula,'1D6+[BB] Damage');assert.equal(c.weapons[1].damageFormula,'1D6+[CB] Damage');
v.combat_bonus_custom=5;v.weapon_damage_1='1D6+[BB] Damage';c=ctx.calculate(v);
assert.equal(c.weapons[0].damageReference.code,'CB');assert.equal(c.weapons[0].damageReference.bonus,8);
assert.equal(c.weapons[0].damageFormula,'1D6+[CB] Damage');
v=trait([...melee,...ranged,'Forged in Battle','Iron Giant','Calloused Body'].join(', '));
v.profession_basic_skill_1='Melee';v.profession_basic_toggle_1=true;v.profession_intermediate_ancestral_talent='Mighty Thews';v.profession_intermediate_toggle_9=true;
c=ctx.calculate(v);assert.equal(c.weapons[0].success,75);assert.equal(c.weapons[0].damageBonus,7);assert.equal(c.weapons[1].damageBonus,2);assert.equal(c.weapons[2].damageBonus,0);
assert.equal(c.weapons[0].damageFormula,'1D6+[BB] + 1D6 + 7 Damage');
assert.equal(ctx.calculate(trait('Winter King’s Embrace')).weapons[0].damageBonus,1);
assert.equal(ctx.calculate(trait('Razor‑sharp Claws')).weapons[0].damageBonus,1);
assert.equal(ctx.calculate(trait('Cloak and Dagger')).weapons[0].damageBonus,1);
assert.equal(ctx.addWeaponDamage('',3,1),'');assert.equal(ctx.addWeaponDamage('4',2,1),'4 + 1D6 + 2');
ctx.fixture={...v,peril_stress:'frightened'};vm.runInContext("current.values={...current.values,...fixture};tab='Equipment';render();",ctx);
assert(!el('editor').innerHTML.includes('weapon-damage-result'));assert(!el('editor').innerHTML.includes('Total: '));assert(el('overview').innerHTML.includes('1D6+[BB] + 1D6 + 7 Damage'));
for(const handler of el('editor').listeners.input)handler({target:{dataset:{key:'weapon_skill_1'},type:'radio',value:'R'}});
assert(el('overview').innerHTML.includes('1D6+[CB] + 1D6 + 2 Damage'));
assert.equal(ctx.createLibraryBackup().characters[0].values.weapon_damage_1,'1D6+[CB] Damage');
el('print-current-state').checked=false;let printed=ctx.printMarkup();assert(printed.includes('1D6+[CB] + 1D6 + 2 Damage'));assert(!printed.includes('class="condition-penalty"'));
el('print-current-state').checked=true;printed=ctx.printMarkup();assert(printed.includes('class="condition-penalty">-4'));
for(const name of ['Forged in Battle','Iron Giant','Calloused Body',"Winter King&#39;s Embrace",'Cloak &amp; Dagger'])assert(ctx.talentGuide().includes(name),name+' is documented');
console.log('Passed: all 11 ancestral weapon traits, type-specific attack and damage, ranks, dice, final CB/BB, stacking, live formulas, base-data preservation and printing.');
