// Runs the app outside Claude: private crew code, data kept on the phone and shared through the crew's Google Sheet.
(()=>{
const $=i=>document.getElementById(i),get=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}},put=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let code=get('bb-code',''),store=get('bb-store',{docs:{},rev:0}),out=get('bb-out',[]),flags=get('bb-flags',{}),subs=[],running=null,again=false,ready=store.rev>0&&!!code,prompt_=null,opened;
const open=new Promise(r=>opened=r);
const BB=window.BB={get hevy(){return !!flags.hevy},get owner(){return !!flags.owner},get fan(){return get('bb-fan',false)},get cheerLink(){return location.origin+location.pathname+(flags.crew?'#cheer='+flags.crew:'')},install:()=>installPage(true),
 // swaps this phone from the crew code to the owner code, once the code has been checked
 async useOwner(c){c=String(c).trim().toLowerCase().replace(/^.*#join=/,'').replace(/\s+/g,'-');const x=await call({fn:'sync',code:c,since:store.rev,ops:[]});if(!x.owner)return false;code=c;put('bb-code',c);put('bb-new','');setFlags(x);sync();return true}};
function setFlags(r){const was=flags.owner&&flags.hevy;flags={owner:r.owner,hevy:r.hevy,crew:r.crew};put('bb-flags',flags);if(!!was!==!!(flags.owner&&flags.hevy))dispatchEvent(new Event('bb-access'))}
// a join link looks like .../#join=the-code, and a supporter's link .../#cheer=the-code
const j0=location.hash.match(/^#(join|cheer)=([\w-]{4,60})$/),j=j0&&[0,j0[2]];if(j){history.replaceState(null,'',location.pathname);const mineToo=flags.owner&&code&&flags.crew?.toLowerCase()===j[1].toLowerCase();if(!mineToo)put('bb-fan',j0[1]==='cheer');if(mineToo)put('bb-new','');else if(j[1].toLowerCase()!==code){code=j[1].toLowerCase();ready=false;put('bb-new',code)}else put('bb-new','')}
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const merge=(a,b)=>{const o={...a};for(const k of Object.keys(b))if(k!=='__proto__')o[k]=obj(b[k])?merge(obj(o[k])?o[k]:{},b[k]):b[k];return o};
const clone=x=>JSON.parse(JSON.stringify(x));
function view(){const v={...store.docs};for(const o of out)if(o.op==='delete')delete v[o.path];else v[o.path]=o.op==='update'?merge(v[o.path]||{},o.data):o.data;return v}
function fire(){if(!ready)return;const v=view();for(const[c,f]of subs)f({docs:Object.keys(v).filter(k=>k.startsWith(c+'/')).map(k=>({id:k.slice(c.length+1),exists:true,data:()=>v[k]})),metadata:{fromCache:false}})}
async function call(body){let r;const c=new AbortController(),t=setTimeout(()=>c.abort(),45000);try{r=await fetch(window.BB_API,{method:'POST',body:JSON.stringify({code,...body}),redirect:'follow',signal:c.signal});r=await r.json()}catch{throw{code:'offline'}}finally{clearTimeout(t)}if(r.error)throw{code:r.error};return r}
function status(t){let e=$('sync');if(!e){e=document.createElement('p');e.id='sync';e.setAttribute('role','status');$('nav').before(e)}e.textContent=t;e.hidden=!t}
function sync(){if(!code||!window.BB_API)return Promise.resolve();if(running){again=true;return running}
 running=(async()=>{const sent=out.slice(0,50);try{const r=await call({fn:'sync',since:ready?store.rev:0,ops:sent});
   if(r.full)store.docs={};for(const[p,d]of r.docs)if(d)store.docs[p]=d;else delete store.docs[p];store.rev=Math.max(1,r.rev);out=out.slice(sent.length);setFlags(r);
   put('bb-store',store);put('bb-out',out);put('bb-code',code);put('bb-new','');const first=!ready;ready=true;status('');if(first){gate(false);opened()}if(first||r.docs.length||r.full||sent.length)fire();if(r.rejected)status('One change could not be saved.');if(out.length)again=true;return true}
  catch(e){if(e.code==='code'){ready=false;if(!get('bb-code',''))code='';else if(get('bb-new',''))code='';else{put('bb-code','');code=''}gate(true,'That code did not work. Check it and try again.')}else if(ready)status(out.length?'Offline. Your changes are safe on this phone and will send later.':'');else gate(true,'No connection. Check your signal and try again.');return false}
  finally{running=null;if(again){again=false;setTimeout(sync,50)}}})();return running}
function write(op,path,data){out.push(data?{op,path,data:clone(data)}:{op,path});put('bb-out',out);fire();sync();return Promise.resolve()}
const db={doc:p=>({set:d=>write('set',p,d),update:d=>write('update',p,d),delete:()=>write('delete',p),get:async()=>{const v=view()[p];return{exists:!!v,data:()=>v}}}),collection:c=>({onSnapshot(f){subs.push([c,f]);setTimeout(fire);return()=>{subs=subs.filter(s=>s[1]!==f)}}})};
const mcp={async callTool(_,tool,input){try{return await call({fn:'hevy',tool,input})}catch(e){throw{code:e.code==='offline'||e.code==='server'?'upstream_error':e.code==='hevy'?'hevy_key':e.code}}}};
const downloads={async save({filename,data}){const f=new File([data],filename,{type:'text/calendar'});if(ios&&navigator.canShare?.({files:[f]}))return navigator.share({files:[f]});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}};
// Biscuit's ready-made answers. No AI and no cost: nothing typed here leaves the phone.
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SAY=[
[/chest pain|faint|dizzy|can'?t breathe|pregnan|injur|sharp|swollen|numb|doctor/i,()=>'Stop there, please. That one is for a doctor or physio, not a cat. Rest until you have spoken to them. The crew will still be here.'],
[/sore|ache|aching|stiff|doms/i,()=>'A dull ache for a day or two after training is normal. Go for a walk, do some easy stretching, or train legs and core while your arms recover. If the pain is sharp, or still there after a week, stop and see a professional.'],
[/heavy|weight|kg|dumbbell/i,()=>'Pick a weight where the last two or three reps feel hard but still look tidy. When you reach the top of the rep range in every set, go up by the smallest step you have. At home, slow the lowering part to three seconds to make light dumbbells feel heavier.'],
[/protein|lunch|dinner|breakfast|snack|eat|food|meal|hungry/i,()=>pick(['Quick lunch: tuna, white beans, cherry tomatoes and olive oil on toast. Ready in five minutes and full of protein.','Try Greek yoghurt with berries and nuts, or two eggs on toast with spinach. Both are quick and will keep you going.','Chicken or chickpea wrap with salad and hummus. There are more ideas in Fuel.'])],
[/tired|no energy|can'?t be bothered|lazy|sleep|exhaust/i,()=>'Do ten minutes and then decide. Most days you will carry on. If you are properly worn out, take a cat nap: rest counts, and you can mark a nap week under your cat so your streak stays safe.'],
[/today|what should i do|next|workout/i,c=>c.next?`Next up is ${c.next}. Tap the green button on Home to start. Short of time? Do the Catnap instead.`:'Your sessions for this week are done. Stretch, walk, or send someone a sticker.'],
[/motivat|give up|hard|encourag|quit/i,()=>pick(['You are not training for one perfect day. You are building arms that hold a bouquet, a glass and the whole dance floor. One set. Go.','Cats fall off shelves and act like they meant it. Missed a session? Same energy. Start the next one.','Every rep is a tiny promise kept. Claws out.'])],
[/press.?up|push.?up/i,()=>'Start against a wall, then a table, then your knees, then the floor. Keep your body in one straight line and lower slowly. Move on when you can do about 12 tidy ones.'],
[/tone|arms|biceps|triceps|bingo/i,()=>'Firmer arms come from training biceps, triceps and shoulders two or three times a week, adding a little each time, and eating enough protein. The plan already does that. Expect to feel stronger in about four weeks.'],
[/miss|skip|behind/i,()=>'Do not try to catch up. Just do the next one. One missed session changes nothing.'],
[/hello|hi\b|hey|thank/i,()=>'Hello! Ask me about today, sore muscles, weights, push-ups or lunch.']];
const sample=async(h,o)=>{const last=h.at(-1).content.split('Everything after this is the conversation.').at(-1),sys=h[0].content.match(/Next session: (.*?) - /);const m=SAY.find(([r])=>r.test(last)),text=m?m[1]({next:sys?.[1]}):'I only know a few tricks: today\'s session, sore muscles, how heavy to lift, push-ups, motivation and food. Try one of those, or ask the crew.';await new Promise(r=>setTimeout(r,350));o?.onText?.({text});return{text}};
window.claude={use:async n=>n==='sample'?sample:n==='downloads'?downloads:n==='user'?null:(await open,n==='db'?db:n==='mcp'?(flags.owner&&flags.hevy?mcp:null):null)};
// ---------- welcome, code and install pages
let page;function show(html){page??=Object.assign(document.createElement('div'),{id:'gate'});if(!page.isConnected)document.body.append(page);page.innerHTML=`<div class="gatein">${html}</div>`;page.scrollTop=0;for(const e of [$('main'),$('nav'),document.querySelector('.top')])e.inert=true}
function hide(){page?.remove();for(const e of [$('main'),$('nav'),document.querySelector('.top')])e.inert=!$('scrim').hidden}
const art=()=>typeof flex==='function'?`<div class="gatecat">${flex('white',{crown:1,strength:.4,mood:'love',label:'A white cat in a veil, flexing'})}</div>`:'';
function gate(on,msg){if(!on)return hide();show(`${art()}<h1>Bridal Biceps</h1><p>This app is for the wedding crew. Enter the crew code from your invitation.</p><form id="codeform"><label>Crew code<input id="codein" autocomplete="off" autocapitalize="none" spellcheck="false" required></label><p class="err" role="alert">${esc(msg||'')}</p><button class="btn">Come in</button></form>`);
 $('codeform').onsubmit=async e=>{e.preventDefault();e.stopPropagation();const b=e.target.querySelector('button');code=$('codein').value.trim().toLowerCase().replace(/^.*#join=/,'').replace(/\s+/g,'-');if(!code)return;b.disabled=true;b.textContent='Waking the cats...';put('bb-new',code);await sync();if(b.isConnected){b.disabled=false;b.textContent='Come in'}}}
const STEPS={ios:'<ol><li>Open this page in Safari. If you came from WhatsApp or Messenger, copy the link and paste it into Safari.</li><li>Tap the Share button, the square with an arrow. On some iPhones it is behind the three dots.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Leave <b>Open as Web App</b> on if you see it, then tap <b>Add</b>.</li><li>Open Bridal Biceps from your Home Screen and enter the crew code once.</li></ol>',android:'<ol><li>Open this page in Chrome.</li><li>Tap the three dots at the top right.</li><li>Tap <b>Install app</b>, or <b>Add to Home screen</b> and then <b>Install</b>.</li><li>Open Bridal Biceps from your home screen.</li></ol>'};
function installPage(inside){const shareCode=flags.crew||(inside?'':code),link=location.origin+location.pathname+(flags.crew?'#join='+flags.crew:''),which=ios?['ios','android']:['android','ios'],nm={ios:'iPhone',android:'Android'};
 show(`${art()}<h1>${inside?(BB.fan?'Put it on your phone':'Install and invite'):'Put it on your phone'}</h1>${standalone?'<p>You already have the app on this phone.</p>':`${prompt_?'<button class="btn" id="g-install">Install the app</button>':''}`}
 ${which.map((w,i)=>`<details class="card" ${i||standalone||(prompt_&&w==='android')?'':'open'}><summary><h2>${nm[w]}</h2></summary>${STEPS[w]}</details>`).join('')}
 ${shareCode?`<div class="card codebox"><span class="small">Crew code</span><b>${esc(shareCode)}</b><button class="btn2" id="g-copy">Copy code</button></div>`:''}
 ${inside&&flags.crew&&!BB.fan?'<button class="btn" id="g-share">Invite someone</button><p class="small">Send this only to the crew. Anyone with the link can join.</p>':''}
 <button class="${inside?'btn2':'link'}" id="g-go">${inside?'Back to the app':'Use it in the browser for now'}</button>`);
 $('g-go').onclick=()=>{if(inside)hide();else{sessionStorage.bbskip=1;begin()}};
 if($('g-copy'))$('g-copy').onclick=async e=>{try{await navigator.clipboard.writeText(shareCode);e.target.textContent='Copied'}catch{e.target.textContent='Press and hold the code to copy it'}};
 if($('g-install'))$('g-install').onclick=async()=>{const p=prompt_;prompt_=null;p.prompt();const r=await p.userChoice;if(r.outcome!=='accepted')return installPage(inside);$('g-install').outerHTML='<p><b>Installing.</b> Open it from your home screen in a moment.</p>'};
 if($('g-share'))$('g-share').onclick=async e=>{const text='Join our Bridal Biceps crew';try{if(navigator.share)await navigator.share({title:'Bridal Biceps',text,url:link});else{await navigator.clipboard.writeText(link);e.target.textContent='Link copied'}}catch{}};}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e;if(page?.isConnected&&$('g-go')&&!$('g-install')&&!standalone)installPage($('g-go').className==='btn2')});
function begin(){if(ready){hide();opened();fire();sync()}else if(code){show(`${art()}<h1>Bridal Biceps</h1><p>Waking the cats...</p>`);sync()}else gate(true)}
addEventListener('DOMContentLoaded',()=>{if(!window.BB_API)return show(`${art()}<h1>Bridal Biceps</h1><p>Almost ready. The crew's data still has to be connected.</p>`);if(!standalone&&!ready&&!sessionStorage.bbskip&&!BB.fan)installPage(false);else begin()});
addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready)sync()});setInterval(()=>{if(!document.hidden&&ready)sync()},30000);
// an installed app can stay open for days, so look for a new version whenever it comes back, and load it when nothing is being filled in
if('serviceWorker'in navigator){let had=!!navigator.serviceWorker.controller,fresh=false,reg;const swap=()=>{if(fresh&&!document.hidden&&$('scrim').hidden&&!page?.isConnected&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)){fresh=false;location.reload()}};
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(x=>reg=x).catch(()=>{}));
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){fresh=true;swap()}had=true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){swap();reg?.update().catch(()=>{})}});setInterval(swap,15000)}
})();
