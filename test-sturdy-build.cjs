const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),saved=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const base=()=>({attribute_brawn:45,attribute_combat:40,attribute_agility:35,attribute_perception:40,attribute_intelligence:45,attribute_willpower:50,attribute_fellowship:35,profession_basic_skill_1:'Athletics',profession_basic_toggle_1:true,profession_basic_skill_2:'Handling',profession_basic_toggle_2:true,profession_basic_skill_3:'Toughness',profession_basic_toggle_3:true,object_2:'Talisman of Athletics',weapon_name_1:'Sword',weapon_skill_1:'M',weapon_active_1:true,peril_stress:'frightened'});
const stages=[['fine',0],['imperiled',0],['minus5',-5],['minus10',-10],['minus15',-15],['exhausted',-20]],brawnSkills=['Athletics','Handling','Toughness'];
for(const tier of ['basic','intermediate','advanced'])for(const [stage,penalty] of stages){
 const values={...base(),['profession_'+tier+'_profession_talent']:'  STURDY   BUILD  ',['profession_'+tier+'_toggle_8']:true,peril_condition_track:stage},before=JSON.stringify(values),c=ctx.calculate(values);
 for(const [name,skill] of Object.entries(c.skills)){const expected=brawnSkills.includes(name)?0:penalty;assert.equal(skill.current,skill.total+expected,tier+' '+stage+' '+name);assert.equal(skill.perilPenalty,expected);}
 assert.equal(c.skills.Athletics.total,60,'Ranks and talisman are retained');assert.equal(c.skills.Handling.total,55);assert.equal(c.skills.Toughness.total,55);
 assert.equal(c.weapons[0].current,c.weapons[0].success+penalty,'Melee remains Combat-based');assert.equal(c.stressPenalty,-4,'Horror still applies');assert.equal(c.perilPenalty,penalty);assert.equal(JSON.stringify(values),before);
 values['profession_'+tier+'_toggle_8']=false;assert.equal(ctx.calculate(values).skills.Athletics.current,60+penalty);
}
for(const [field,toggle] of [['ancestral_talent',9],['talent_1',16]]){const c=ctx.calculate({...base(),peril_condition_track:'exhausted',['profession_basic_'+field]:'Sturdy Build',['profession_basic_toggle_'+toggle]:true});assert.equal(c.skills.Athletics.current,40,'Only a purchased Professional Talent enables Sturdy Build');}
for(const [stage,penalty] of stages){const c=ctx.calculate({...base(),peril_condition_track:stage,profession_basic_profession_talent:'Sturdy Build',profession_basic_toggle_8:true,profession_basic_ancestral_talent:'Clay Construct',profession_basic_toggle_9:true});assert.equal(c.skills.Athletics.current,60);assert.equal(c.skills.Awareness.current,40+(penalty>-15?0:penalty));}
const values={...base(),peril_condition_track:'exhausted',profession_basic_profession_talent:'Sturdy Build',profession_basic_toggle_8:true};ctx.fixture=values;vm.runInContext('current.values=fixture;render();',ctx);
const row=(markup,name)=>markup.match(new RegExp('<tr><th scope="row">'+name+'<\\/th>[\\s\\S]*?<\\/tr>'))[0];
for(const skill of brawnSkills){assert(!row(el('overview').innerHTML,skill).includes('current-skill'));assert(row(el('overview').innerHTML,skill).includes('Sturdy Build ignores Peril penalties'));}
assert(row(el('overview').innerHTML,'Awareness').includes('→ 20%'));
el('print-current-state').checked=true;let print=ctx.printMarkup();for(const skill of brawnSkills)assert(!row(print,skill).includes('current-skill'));assert(row(print,'Awareness').includes('→ 20%'));
el('print-current-state').checked=false;assert(!row(ctx.printMarkup(),'Awareness').includes('current-skill'));
const input=checked=>{for(const fn of el('editor').listeners.input)fn({target:{dataset:{key:'profession_basic_toggle_8'},type:'checkbox',checked,value:''}});};
input(false);assert(row(el('overview').innerHTML,'Athletics').includes('→ 40%'));input(true);assert(!row(el('overview').innerHTML,'Athletics').includes('current-skill'));
assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.profession_basic_toggle_8,true);assert.equal(ctx.createLibraryBackup().characters[0].values.peril_condition_track,'exhausted');
vm.runInContext('current.locked=true;',ctx);input(false);assert.equal(vm.runInContext('current.values.profession_basic_toggle_8',ctx),true);
const guide=ctx.talentGuide(),professional=guide.slice(guide.indexOf('id="talent-guide-professional"'),guide.indexOf('id="talent-guide-general"'));assert(professional.includes('Sturdy Build'));assert(ctx.helpLayout().includes('Brawn-based skills'));
console.log('Passed: Sturdy Build Professional purchase gating across tiers/stages, Brawn skills only, ranks/talismans retained, Clay Construct coexistence, live/print display, persistence/backups, locks and Help.');
