'use strict';
/* v0.8 interface preferences. Deliberately independent of the report renderer. */
let interfaceLanguage8='zh',interfaceTheme8='light',preferenceIdentity8='',preferenceSaving8=false;
const i18nNodes8=new WeakMap(),i18nAttributes8=new WeakMap();
const i18nSkip8='.book-sheet,.book-batch,script,style,textarea,code,pre,[data-no-translate],#user-name,.avatar,.student-label b,.student-label>div small,td.name,.before,.after,.event-card p,.event-card small,.import-preview tbody p,#activation-link,#school-preview tbody,#import-preview tbody,#teacher-preview tbody td:not(:last-child),#report-student option,#homeroom-teacher option';
function translateText8(text){
 const raw=String(text??''),s=raw.trim(),dict=globalThis.GradebookEnglish||{};
 if(Object.prototype.hasOwnProperty.call(dict,s))return raw.replace(s,dict[s]);
 const rules=[
 [/^(v[\d.]+) · (展示模式|正式系統)$/,(_,v,m)=>v+' · '+dict[m]],
 [/^(\d+) 筆待儲存$/,(_,n)=>n+' unsaved records'],[/^(\d+) 位學生$/,(_,n)=>n+' students'],[/^(.+) · (\d+) 位學生$/,(_,name,n)=>name+' · '+n+' students'],
 [/^(\d+) 學年度( · (目前|歷史))?$/,(_,y,all,kind)=>'School year '+y+(kind?' · '+(kind==='目前'?'Current':'History'):'')],
 [/^(.+) · (全美|雙語) (\d+)年級$/,(_,name,p,g)=>name+' · '+(p==='全美'?'English':'Bilingual')+' · Grade '+g],
 [/^(\d+) 年級$/,(_,n)=>'Grade '+n],[/^(.+) · (\d+) 年級$/,(_,n,g)=>n+' · Grade '+g],[/^範本 v(\d+)$/,(_,n)=>'Template v'+n],
 [/^準備全班 (\d+) 人$/,(_,n)=>'Prepare all '+n+' students'],[/^準備中：(\d+) \/ (\d+) 位學生$/,(_,n,t)=>'Preparing '+n+' / '+t+' students'],
 [/^第 (\d+) \/ (\d+) 頁 · (.+)$/,(_,n,t,kind)=>'Page '+n+' / '+t+' · '+(dict[kind]||kind)],
 [/^(.+) · 共 (\d+) 頁 · (全科報告|授課科目報告)$/,(_,name,n,kind)=>name+' · '+n+' pages · '+dict[kind]],
 [/^最近 (\d+) 筆操作$/,(_,n)=>'Latest '+n+' actions'],[/^(.+)・(授課設定|教師評語)$/,(_,name,kind)=>name+' · '+(dict[kind]||'Teacher comment')],
 [/^(停用|啟用) (.+) 的帳號？$/,(_,action,name)=>dict[action]+' '+name+'’s account?'],
 [/^(解除鎖定|鎖定) (.+)？$/,(_,action,name)=>(action==='鎖定'?'Lock':'Unlock')+' '+name+'?'],
 [/^新增 (\d+) 人，略過已存在 (\d+) 人$/,(_,a,b)=>'Added '+a+' students; skipped '+b+' existing students.'],
 [/^匯入 (\d+) 學年度名冊$/,(_,y)=>'Import roster for school year '+y],
 [/^立即建立 (\d+) 學年度$/,(_,y)=>'Create school year '+y+' now'],
 [/^(\d+) → (\d+) 學年度$/,(_,a,b)=>'School year '+a+' → '+b],
 [/^立即升級並鎖定 (\d+) 學年度？舊成績將保留。$/,(_,y)=>'Promote now and lock school year '+y+'? Existing grades will be retained.'],
 [/^8 月 1 日自動升級：(開啟|關閉)$/,(_,s)=>'Automatic promotion on August 1: '+(s==='開啟'?'On':'Off')],
 [/^新年度 (\d+) 人，畢業 (\d+) 人。舊班級與成績鎖定保留；新班級不複製舊成績，教師授課權限請重新分配。$/,(_,a,b)=>'Next year: '+a+' students; '+b+' graduates. Existing classes and grades are locked and retained. New classes start without old grades. Reassign teachers for the new year.'],
 [/^已準備 (\d+) 人、(\d+) 頁；學生與頁數核對通過，圖片已載入。請按「列印／另存 PDF」。(.+)?$/,(_,a,b,stress)=>'Ready: '+a+' students, '+b+' pages. Student and page counts verified; images loaded. Select Print / Save PDF.'+(stress?' Fictional stress test.':'')],
 [/^準備失敗：(.+)$/,(_,message)=>'Preparation failed: '+translateText8(message)],
 [/^(\d+) 班$/,(_,n)=>n+' classes'],[/^每 (\d+) 秒自動儲存$/,(_,n)=>'Autosave every '+n+' seconds'],
 [/^(\d+) 秒$/,(_,n)=>n+' seconds'],[/^帳號已存在或重複：(.+)$/,(_,name)=>'Username already exists or is duplicated: '+name],
 [/^(.+) 教師類別$/,(_,name)=>name+' · Teacher type']
 ];
 for(const [pattern,replacement] of rules)if(pattern.test(s))return raw.replace(s,s.replace(pattern,replacement));
 return raw;
}
function t8(text){return interfaceLanguage8==='en'?translateText8(text):String(text??'');}
function shouldSkip8(el){if(!el||el.closest(i18nSkip8))return true;
 // Keep user-entered names and subjects verbatim, even if they happen to match a UI label.
 if(el.matches('option')&&el.closest('#subject-select,#report-student'))return true;
 const td=el.closest('tbody td');
 if(td&&((page==='classes'&&td.cellIndex<3)||(page==='teachers'&&td.cellIndex<2)||(page==='history'&&td.cellIndex<2)))return true;
 if(el.closest('tbody')&&!el.closest('button,select,.status,.subtle')&&el.closest('td')?.cellIndex===0&&!el.closest('#history-table'))return true;
 return false;
}
function translateInterface8(){
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode(node){if(node.nodeType===Node.ELEMENT_NODE)return node.matches(i18nSkip8)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP;return NodeFilter.FILTER_ACCEPT;}});let node;
 while((node=walker.nextNode())){const el=node.parentElement;if(shouldSkip8(el)||!node.data.trim())continue;let cached=i18nNodes8.get(node);
  if(!cached||node.data!==cached.output){const source=node.data;const pair=Object.entries(globalThis.GradebookEnglish||{}).find(([,en])=>en===source.trim());cached={source:pair?source.replace(source.trim(),pair[0]):source,output:source};}
  const translated=t8(cached.source);if(node.data!==translated)node.data=translated;cached.output=translated;i18nNodes8.set(node,cached);
 }
 for(const el of document.querySelectorAll('[title],[aria-label],[placeholder]')){if(shouldSkip8(el)||el.matches('input[name="name"],input[name="username"],input[name="english_name"]'))continue;let cache=i18nAttributes8.get(el)||{};
  for(const attr of ['title','aria-label','placeholder']){if(!el.hasAttribute(attr))continue;const value=el.getAttribute(attr);let c=cache[attr];if(!c||value!==c.output)c={source:value,output:value};const translated=t8(c.source);if(value!==translated)el.setAttribute(attr,translated);c.output=translated;cache[attr]=c;}i18nAttributes8.set(el,cache);
 }
 document.documentElement.lang=interfaceLanguage8==='en'?'en':'zh-Hant';document.title=interfaceLanguage8==='en'?'Gradebook | Teacher gradebook':'成績報告體驗版｜教師成績登錄系統';
}
function readLocal8(key){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
function writeLocal8(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{/* Storage may be disabled. The UI still works. */}}
function preferenceKey8(){return demo?'gradebook:demo:preferences:'+ (state?.user?.role||'teacher'):'gradebook:guest:preferences';}
function ensurePreferenceControls8(){
 if(!document.getElementById('preferences-bar')){const bar=document.createElement('section');bar.id='preferences-bar';bar.className='preferences-bar';bar.setAttribute('aria-label','介面設定');bar.innerHTML='<time id="interface-clock" data-no-translate></time><div class="preference-controls"><label><span data-no-translate>介面語言 / Language</span><select id="interface-language" aria-label="介面語言 / Language" data-no-translate><option value="zh" data-no-translate>中文</option><option value="en" data-no-translate>English</option></select></label><label><span data-no-translate>顯示模式 / Appearance</span><select id="interface-theme" aria-label="顯示模式 / Appearance" data-no-translate><option value="light" data-no-translate>亮色 / Light</option><option value="dark" data-no-translate>暗色 / Dark</option></select></label></div>';
  document.body.prepend(bar);document.getElementById('interface-language').addEventListener('change',e=>saveInterfacePreferences8({language:e.target.value}));document.getElementById('interface-theme').addEventListener('change',e=>saveInterfacePreferences8({theme:e.target.value}));
  const setOffset=()=>{document.documentElement.style.setProperty('--preferences-height',bar.offsetHeight+'px');document.documentElement.style.setProperty('--top-bars-height',(bar.offsetHeight+(document.querySelector('.demo')?.offsetHeight||0))+'px');};new ResizeObserver(setOffset).observe(bar);if(document.querySelector('.demo'))new ResizeObserver(setOffset).observe(document.querySelector('.demo'));setOffset();
 }
 if(!document.getElementById('back-to-top')){const top=document.createElement('button');top.id='back-to-top';top.type='button';top.className='back-to-top';top.innerHTML='<span aria-hidden="true">↑</span><span>回到最上面</span>';top.setAttribute('aria-label','回到最上面');top.hidden=true;top.onclick=()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.getElementById('interface-language').focus({preventScroll:true});};document.body.append(top);const update=()=>{top.hidden=window.scrollY<240;};window.addEventListener('scroll',update,{passive:true});update();}
}
function updateClock8(){const clock=document.getElementById('interface-clock');if(!clock)return;const now=new Date();clock.dateTime=now.toISOString();clock.title=interfaceLanguage8==='en'?'Time zone, not your current location':'顯示時區，並非目前所在地定位';clock.textContent=new Intl.DateTimeFormat(interfaceLanguage8==='en'?'en-GB':'zh-TW',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now)+(interfaceLanguage8==='en'?' · Taiwan time UTC+8':' · 台灣時間 UTC+8');}
function applyInterfacePreferences(){
 const identity=state?.user?(demo?'demo:':'user:')+state.user.id+':'+state.user.role:'guest';
 if(identity!==preferenceIdentity8){preferenceIdentity8=identity;const local=(demo||!state?.user)?readLocal8(preferenceKey8()):null;const pref=local||state?.user||{};interfaceLanguage8=pref.language==='en'?'en':pref.language==='zh'?'zh':state?.user?.teacher_type==='international'?'en':'zh';interfaceTheme8=pref.theme==='dark'?'dark':'light';}
 ensurePreferenceControls8();document.documentElement.dataset.theme=interfaceTheme8;document.getElementById('interface-language').value=interfaceLanguage8;document.getElementById('interface-theme').value=interfaceTheme8;updateClock8();if(typeof showSaveState==='function')showSaveState();translateInterface8();
}
async function saveInterfacePreferences8(change){if(preferenceSaving8)return;if(typeof bookBusy!=='undefined'&&bookBusy){applyInterfacePreferences();toast(t8('請等待報告準備完成'));return;}preferenceSaving8=true;const language=change.language||interfaceLanguage8,theme=change.theme||interfaceTheme8;const controls=[document.getElementById('interface-language'),document.getElementById('interface-theme')];controls.forEach(el=>el.disabled=true);
 try{if(state?.user&&!demo){await api('preferences',{language,theme});state.user.language=language;state.user.theme=theme;}else writeLocal8(preferenceKey8(),{language,theme});interfaceLanguage8=language;interfaceTheme8=theme;if(state?.user&&!document.body.classList.contains('auth'))render();else applyInterfacePreferences();if(state?.user)toast(t8('偏好已儲存，下次登入會沿用。'));}
 catch(error){toast(t8(error.message||'介面設定儲存失敗，請重試。'));applyInterfacePreferences();}finally{preferenceSaving8=false;controls.forEach(el=>el.disabled=false);}
}
// Preserve all existing data-entry handlers. Re-rendering restores source strings before translating.
const renderBeforePreferences8=render;render=function(){const result=renderBeforePreferences8.apply(this,arguments);applyInterfacePreferences();return result;};
const authBeforePreferences8=authScreen;authScreen=function(){const result=authBeforePreferences8.apply(this,arguments);applyInterfacePreferences();return result;};
const confirmBeforePreferences8=window.confirm.bind(window);window.confirm=message=>confirmBeforePreferences8(t8(message));
let translationQueued8=false;const observer8=new MutationObserver(mutations=>{if(mutations.every(m=>m.target.nodeType===Node.TEXT_NODE?m.target.parentElement?.closest('#interface-clock'):m.target.closest?.('#interface-clock')))return;if(translationQueued8)return;translationQueued8=true;queueMicrotask(()=>{translationQueued8=false;observer8.disconnect();translateInterface8();observer8.observe(document.body,{subtree:true,childList:true,characterData:true});});});
globalThis.GradebookI18n={t:t8,add(values){Object.assign(globalThis.GradebookEnglish,values);translateInterface8();},get language(){return interfaceLanguage8;},get theme(){return interfaceTheme8;},apply:applyInterfacePreferences};
applyInterfacePreferences();observer8.observe(document.body,{subtree:true,childList:true,characterData:true});setInterval(updateClock8,1000);
