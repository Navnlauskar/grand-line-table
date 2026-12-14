// random taps on the action page of every D&D Devil Fruits subclass character (level 3, 7, 11), in and out of a fight
const {chromium}=require('playwright');let rs=+(process.argv[2]||7);const rnd=()=>{rs=(rs*1103515245+12345)%2147483648;return rs/2147483648};
const LIST=[['fighter','Cursed Soul'],['fighter','Black Weapon'],['fighter','Elemental Weapon'],['monk','Six Powers'],['monk','Fish-Man Karate'],['monk','New Kama Kenpo'],['barbarian','Black Fist Style'],['barbarian','Dragon Style'],['barbarian','Beast Style']];
(async()=>{const b=await chromium.launch();let bad=0;
for(const [cls,sub] of LIST)for(const L of [3,7,11]){const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/sheet/test.html');await p.waitForTimeout(300);await p.fill('#suName','T');await p.click('[data-a=setup][data-k="5e"]');await p.waitForTimeout(150);
 await p.evaluate(()=>setState({trules:{...(SH.state.trules||{}),elemWeapon:true}}));
 await p.evaluate(([cls,sub,L])=>{const b=r5New();b.cls=cls;b.level=L;b.name='F';b.species='human';r5ClassDefaults(b);b.subclass=sub;b.scores={STR:14,DEX:16,CON:14,INT:14,WIS:14,CHA:10};const c=newCharDoc(b);c.hp=DV(c).maxhp;put('chars/'+SH.me,c);render(true)},[cls,sub,L]);
 await p.click('[data-a=dmtab][data-k=fight]');await p.click('[data-a=fightStart]');await p.waitForTimeout(150);await p.click('[data-a=initForAll]').catch(()=>{});
 await p.fill('#flib','Orc (CR 1/2)');await p.fill('#flibC','3');await p.click('[data-a=fMonLib]');await p.waitForTimeout(150);
 await p.evaluate(()=>{const ini=initOf();const pc=ini.order.find(o=>o.pc);put('table/state',{...SH.state,init:{...ini,order:[pc,...ini.order.filter(o=>!o.pc)],started:true,turn:0,round:1}})});
 await p.click('[data-a=swapDM]');await p.waitForTimeout(150);await p.click('[data-a=tab][data-k=actions]');await p.waitForTimeout(150);
 for(let i=0;i<70;i++){const bs=await p.$$('.mact:not([disabled]),[data-a=atk]:not([disabled]),[data-a=pkTo],[data-a=ptTo]:not([disabled]),[data-a=pkGo]:not([disabled]),[data-a=pkCancel],.hitnote [data-a=dmg],#rollCard.show [data-rcdmg],[data-a=rest],[data-a=rageStart],[data-a=rageEnd]');if(!bs.length)break;const x=bs[Math.floor(rnd()*bs.length)];await x.evaluate(e=>e.click()).catch(()=>{});await p.waitForTimeout(120);
  if(i%25===24)await p.evaluate(()=>{const ini=initOf();put('table/state',{...SH.state,init:{...ini,turn:((ini.turn||0)+1)%ini.order.length}})});}
 const chk=await p.evaluate(()=>{const c=myChar();const D=DV(c);const bad=[];for(const [k,v] of Object.entries(c.res||{})){const R=(D.res||{})[k];if(R&&(v<0||v>R.max))bad.push(k+'='+v+'/'+R.max);if(/^slot/.test(k)&&D.spell){const n=(D.spell.slots||[])[+k.slice(4)-1]||0;if(v>n)bad.push(k+'='+v+'/'+n)}}if(c.hp>D.maxhp)bad.push('hp');return bad});
 const ok=!errs.length&&!chk.length;if(!ok)bad++;console.log(`${sub} L${L}: ${ok?'ok':'PROBLEM'} ${errs.join(' | ')} ${chk.join(',')}`);await p.close()}
console.log(bad?'problems: '+bad:'all fine');await b.close()})();
