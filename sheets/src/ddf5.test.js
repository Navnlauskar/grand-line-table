// Dungeons & Devil Fruits subclasses on 5e classes: build at a level, fight two orcs, press every subclass button
// usage: node sheet/ddf5.test.js fighter "Cursed Soul" 7
const {chromium}=require('playwright');const [cls,sub,lvlS]=[process.argv[2],process.argv[3],process.argv[4]||'7'];const LVL=+lvlS;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/sheet/test.html');await p.waitForTimeout(400);await p.fill('#suName','T');await p.click('[data-a=setup][data-k="5e"]');await p.waitForTimeout(200);
await p.evaluate(()=>setState({trules:{...(SH.state.trules||{}),elemWeapon:true}}));
await p.evaluate(([cls,sub,L])=>{const b=r5New();b.cls=cls;b.level=L;b.name='M';b.species='human';r5ClassDefaults(b);b.subclass=sub;b.scores={STR:14,DEX:16,CON:14,INT:14,WIS:14,CHA:10};const c=newCharDoc(b);c.hp=DV(c).maxhp-8;put('chars/'+SH.me,c);render(true)},[cls,sub,LVL]);
console.log('validate:',await p.evaluate(()=>JSON.stringify(r5Validate(myChar().build))));
console.log('feats:',await p.evaluate(()=>DV(myChar()).feats.filter(f=>/\(/.test(f[0])&&!/level|Ability/.test(f[0])).map(f=>f[0]).join(' | ')));
console.log('res:',await p.evaluate(()=>JSON.stringify(DV(myChar()).res)),'critMin',await p.evaluate(()=>DV(myChar()).critMin),'attacks',await p.evaluate(()=>DV(myChar()).attacks.map(a=>a.name+' '+a.atk+' '+a.dmg+' ['+a.note+']').join('; ')));
await p.click('[data-a=dmtab][data-k=fight]');await p.click('[data-a=fightStart]');await p.waitForTimeout(200);await p.click('[data-a=initForAll]').catch(()=>{});
await p.fill('#flib','Orc (CR 1/2)');await p.fill('#flibC','2');await p.click('[data-a=fMonLib]');await p.waitForTimeout(200);
await p.evaluate(()=>{const ini=initOf();const pc=ini.order.find(o=>o.pc);put('table/state',{...SH.state,init:{...ini,order:[pc,...ini.order.filter(o=>!o.pc)],started:true,turn:0,round:1}})});
await p.click('[data-a=swapDM]');await p.waitForTimeout(200);await p.click('[data-a=tab][data-k=actions]');await p.waitForTimeout(200);
console.log('buttons:',await p.$$eval('.mact b',e=>e.map(x=>x.textContent).join(' | ')));
// mostly hits (0.8 → d20 17), every third roll random
await p.evaluate(()=>{Math.random=(R=>{let k=0;return()=>{k++;return k%3===0?R():0.8}})(Math.random)});
const pick=async()=>{for(let i=0;i<4;i++){const t=await p.$('[data-a=pkTo],[data-a=ptTo]:not([disabled])');if(!t)break;await t.click();await p.waitForTimeout(400);const go=await p.$('[data-a=pkGo]:not([disabled])');if(go){await go.click();await p.waitForTimeout(400)}}
  const cd=await p.$('#rollCard.show [data-rcdmg]');if(cd){await cd.evaluate(b=>b.click());await p.waitForTimeout(400)}for(const x of await p.$$('.hitnote [data-a=dmg]')){await x.evaluate(b=>b.click());await p.waitForTimeout(300)}};
const n0=await p.evaluate(()=>SH.log.length);
const press=async(a,k)=>{const bt=await p.$(`[data-a=${a}]${k?`[data-k="${k}"]`:''}:not([disabled])`);if(!bt){console.log('  (no enabled',a,k||'',')');return false}await bt.click();await p.waitForTimeout(350);await pick();return true};
const attack=async()=>{const a=await p.$('[data-a=atk]:not([disabled])');if(!a)return;await a.click();await p.waitForTimeout(300);await pick()};
const attackHold=async()=>{const a=await p.$('[data-a=atk]:not([disabled])');if(!a)return;await a.click();await p.waitForTimeout(300);for(let i=0;i<3;i++){const t=await p.$('[data-a=pkTo],[data-a=ptTo]:not([disabled])');if(!t)break;await t.click();await p.waitForTimeout(400)}const cd=await p.$('#rollCard.show [data-rcdmg]');if(cd){/* leave damage for the rider */}};
if(sub==='Cursed Soul'){await press('ddDemon');await attack();await press('ddPurg','prone');await attackHold();await press('ddAsura');await press('ddRegain');if(LVL>=7){await press('ddWings');await press('ddGlare')}if(LVL>=15)await press('ddMist')}
if(sub==='Black Weapon'){await p.evaluate(()=>{Math.random=()=>0.92});await attack();await p.evaluate(()=>{Math.random=(R=>{let k=0;return()=>{k++;return k%3===0?R():0.8}})(Math.random)})}
if(sub==='Elemental Weapon'){await attackHold();await press('ddBond','1');await pick()}
if(sub==='Six Powers'){const tk=await p.$$('[data-a=atk]');console.log('attack buttons',tk.length);await attack();if(LVL>=11){await press('ddShave');await attack()}}
if(sub==='Fish-Man Karate'){await attack();await press('maFlurry');await press('ddArab','prone');if(LVL>=6)await press('ddTile')}
if(sub==='New Kama Kenpo'){await attack();await press('maFlurry');if(LVL>=6){await p.evaluate(()=>{const i=initOf();put('table/state',{...SH.state,init:{...i,turn:1}})});await p.waitForTimeout(300);await press('ddClaw')}}
if(cls==='barbarian'){await press('rageStart');await attack();await press('bsStrike');
  if(sub==='Black Fist Style'){await press('bsDemon');if(LVL>=10){await p.evaluate(()=>{const i=initOf();put('table/state',{...SH.state,init:{...i,turn:1}})});await p.waitForTimeout(200);await p.evaluate(()=>{const i=initOf();put('table/state',{...SH.state,init:{...i,turn:0,round:2}})});await p.waitForTimeout(300);await press('bsSuplex');await press('bsBack')}}
  if(sub==='Dragon Style'){await press('bsBreath');if(LVL>=6)await press('bsLeap');if(LVL>=10)await press('bsConq');if(LVL>=14)await press('bsEmp')}
  if(sub==='Beast Style'){await press('bsPick');await press('bsComp');if(LVL>=6)await press('bsCoord');if(LVL>=10)await press('bsMaul')}}
await p.waitForTimeout(500);
console.log(await p.evaluate(n=>SH.log.slice(0,SH.log.length-n).reverse().map(e=>(e.who||'')+': '+e.label+(e.total!==''&&e.total!==undefined?' = '+e.total:'')+(e.crit?' [CRIT]':'')).join('\n'),n0));
console.log('mons',await p.evaluate(()=>initOf().order.filter(o=>!o.pc).map(o=>o.name+' '+monsOf()[o.id].hp+(o.conds?' '+JSON.stringify(o.conds):'')).join(', ')),'| me',await p.evaluate(()=>myChar().hp+'/'+DV(myChar()).maxhp+' AC '+DV(myChar()).ac+' res '+JSON.stringify(myChar().res)));
await p.screenshot({path:`ddf_${sub.replace(/\W/g,'')}.png`,fullPage:false});console.log('errs',errs);await b.close()})();
