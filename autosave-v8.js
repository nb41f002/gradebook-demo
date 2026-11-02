'use strict';
let autosavePaused=false,autosaveLast=Date.now(),autosaveMessage='',draftOwner='',autosaveSettingsRead=0;
const tr8=s=>typeof t8==='function'?t8(s):s;
function draftKey(){return 'gradebook-draft-v8:'+state.user.id;}
function keepDraft(){if(demo||!state)return;try{if(dirty.size)sessionStorage.setItem(draftKey(),JSON.stringify({classId,subjectId,selectedYear,selectedSemester,selectedAssessment,rows:[...dirty]}));else sessionStorage.removeItem(draftKey());}catch{autosaveMessage='瀏覽器無法保留草稿，請保持此頁開啟直到儲存成功';}}
function restoreDraft(){if(!state||draftOwner===state.user.id)return;draftOwner=state.user.id;autosavePaused=false;if(demo)return;try{const raw=sessionStorage.getItem(draftKey());if(!raw)return;const d=JSON.parse(raw);if(!state.classes.some(c=>c.id===d.classId))return;for(const [key,b] of d.rows){if(state.students.some(s=>s.id===b.student_id)&&state.subjects.some(s=>s.id===b.subject_id)){if(b.value?.format===2){b.value.format=3;b.value.retake.use_for_total=false;Object.assign(b.value,GradebookScoring.calculate(b.value,state.subjects.find(s=>s.id===b.subject_id)?.score_scheme||'exam'));}b.semester??=d.selectedSemester??1;b.report_type??=d.selectedAssessment||'midterm';dirty.set(key,b);}}if(dirty.size){classId=d.classId;subjectId=d.subjectId;selectedYear=d.selectedYear;selectedSemester=d.selectedSemester??1;selectedAssessment=d.selectedAssessment||'midterm';autosavePaused=true;autosaveMessage='已找回未儲存草稿；第二次測驗暫採平均，請核對後手動儲存';}}catch{autosaveMessage='無法讀取暫存草稿';}}
function showSaveState(){const bar=$('#autosave-status');if(!bar)return;const seconds=state?.appSettings?.autosave_seconds||30;bar.textContent=tr8(autosaveMessage||(saving?'正在儲存…':dirty.size?'有未儲存修改':'已儲存'))+' · '+tr8('自動儲存')+' '+seconds+tr8('秒');bar.dataset.error=String(autosavePaused);if(autosavePaused&&dirty.size){const b=document.createElement('button');b.textContent=tr8('核對雲端與草稿');b.onclick=()=>run(reviewDraft);bar.append(b);}}
const originalMarkDirtyV8=markDirty;
markDirty=function(id,value){if(JSON.stringify(gradeValue(id))===JSON.stringify(value))return;originalMarkDirtyV8(id,value);autosaveMessage=autosavePaused?'自動儲存已暫停，請核對草稿':'有未儲存修改';keepDraft();showSaveState();};
saveGrades=async function(auto=false){
 if(saving||!dirty.size)return;
 if([...document.querySelectorAll('.grade-card input,.grade-card textarea')].some(el=>!el.checkValidity())){autosaveMessage='欄位格式不正確，尚未儲存';showSaveState();return;}
 saving=true;autosaveLast=Date.now();autosaveMessage='正在儲存…';showSaveState();if($('#save-grades'))$('#save-grades').disabled=true;if($('#discard'))$('#discard').disabled=true;
 try{for(const [key,b] of [...dirty]){
   let result;if(demo){result={version:b.version+1,value:structuredClone(b.value)};historyRows.unshift({id:Date.now(),actor_name:state.user.name,action:'grade.update',app_version:'0.9.4',student_id:b.student_id,subject_id:b.subject_id,class_id:state.students.find(s=>s.id===b.student_id)?.class_id,before_value:record(b.student_id,b.subject_id)?.value||null,after_value:JSON.stringify(b.value),created_at:new Date().toISOString()});}else result=await api('grades',b);
   let r=record(b.student_id,b.subject_id);if(!r){r={student_id:b.student_id,subject_id:b.subject_id,semester:b.semester,report_type:b.report_type};state.grades.push(r);}r.version=result.version;r.value=JSON.stringify(result.value);
   const newer=dirty.get(key);if(newer===b)dirty.delete(key);else if(newer)newer.version=result.version;
   keepDraft();
  }
  autosavePaused=false;autosaveMessage=dirty.size?'有未儲存修改':demo?'已儲存到本次示範，重整會還原':'成績已儲存';if(!auto)toast(autosaveMessage);
 }catch(e){autosavePaused=[401,403,409].includes(e.status);autosaveMessage=e.status===409?'資料已更新或鎖定，請核對草稿':'儲存失敗，草稿仍保留';keepDraft();if(!auto)toast(e.message);}
 finally{saving=false;if($('#save-grades'))$('#save-grades').disabled=!dirty.size;if($('#discard'))$('#discard').disabled=!dirty.size;if($('#save-state'))$('#save-state').textContent=tr8(dirty.size?'有未儲存修改':'已儲存');showSaveState();}
};
let draftReviewLoading=false;
async function reviewDraft(){
 if(saving||draftReviewLoading)return;
 if(!dirty.size)return;
 autosavePaused=true;draftReviewLoading=true;showSaveState();
 try{
  const latest=demo?structuredClone(state):await api('bootstrap');
  const tx=(zh,en)=>typeof interfaceLanguage8!=='undefined'&&interfaceLanguage8==='en'?en:zh;
  const find=b=>latest.grades.find(g=>g.student_id===b.student_id&&g.subject_id===b.subject_id&&(g.semester??1)===(b.semester??1)&&(g.report_type||'midterm')===(b.report_type||'midterm'));
  const rows=[...dirty.values()];
  const fields=[['midterm',tx('定期評量','Periodic assessment')],['formative',tx('形成性評量','Formative assessment')],['overall',tx('總評','Overall')],...GradebookScoring.keys.map((k,i)=>['sel.'+k,tx(GradebookScoring.labels[i],GradebookScoring.english[i])]),['retake',tx('補考分數','Retake score')],['comment',tx('教師評語','Teacher comment')]];
  const val=(g,key)=>key.startsWith('sel.')?g.sel?.[key.slice(4)]??null:key==='retake'?(g.retake?.enabled?g.retake.score??null:null):g[key]??null;
  const show=(g,key)=>key==='retake'&&!g.retake?.enabled?tx('未啟用','Not enabled'):val(g,key)==null||val(g,key)===''?'—':String(val(g,key));
  const cards=rows.map(b=>{const row=find(b),cloud=row?JSON.parse(row.value):{},local=b.value;
   const period=tx(`第 ${b.semester??1} 學期`, `Semester ${b.semester??1}`)+' · '+((b.report_type||'midterm')==='final'?tx('期末','Final'):tx('期中','Midterm'));
   return `<section class="draft-comparison"><header><div><h3>${esc(state.students.find(s=>s.id===b.student_id)?.name||b.student_id)}</h3><p>${esc(state.subjects.find(s=>s.id===b.subject_id)?.name||b.subject_id)}</p></div><span>${esc(period)}</span></header><div class="draft-column-head" aria-hidden="true"><span>${tx('項目','Field')}</span><strong>${tx('雲端','Server')}</strong><strong>${tx('本機草稿','Local draft')}</strong></div>${fields.map(([key,label])=>{const changed=show(cloud,key)!==show(local,key);return `<div class="draft-field ${changed?'draft-changed':''}"><div class="draft-field-label">${esc(label)}${changed?`<small>${tx('內容不同','Different')}</small>`:''}</div><div class="draft-value"><small>${tx('雲端','Server')}</small><span>${esc(show(cloud,key))}</span></div><div class="draft-value"><small>${tx('本機草稿','Local draft')}</small><span>${esc(show(local,key))}</span></div></div>`;}).join('')}</section>`;
  }).join('');
  dialog(tx('核對雲端與草稿','Review server data & draft'),`<div class="draft-review" data-no-translate><p class="draft-intro">${tx('標示「內容不同」的項目需要核對。採用雲端會放棄下列草稿；保留草稿會將下列草稿重新送出。','Review fields marked Different. Use server data discards the drafts below; Keep draft resubmits them.')}</p><p class="draft-intro">${tx('鎖定或無權限的班級仍無法儲存。','Locked classes and classes outside your permissions cannot be saved.')}</p><div class="draft-comparisons">${cards}</div><p id="draft-review-error" role="alert"></p><div class="draft-secondary-actions"><button type="button" id="use-cloud">${tx('採用雲端並放棄這些草稿','Use server data and discard these drafts')}</button><button type="button" id="refresh-draft-review">${tx('重新核對最新資料','Refresh comparison')}</button></div></div>`,async()=>{
   for(const b of dirty.values())b.version=find(b)?.version||0;
   state.grades=latest.grades;keepDraft();
   $('#use-cloud').disabled=true;$('#refresh-draft-review').disabled=true;
   try{await saveGrades();}finally{$('#use-cloud').disabled=false;$('#refresh-draft-review').disabled=false;}
   if(dirty.size){autosavePaused=true;showSaveState();const message=tx('尚未完成儲存，草稿仍保留。請按「重新核對最新資料」再確認。','Saving is incomplete. Your drafts are retained. Select Refresh comparison before trying again.');$('#draft-review-error').textContent=message;throw new Error(message);}
   render();
  },tx('保留草稿重新送出','Keep draft and resubmit'));
  const d=$('#dialog');d.classList.add('draft-review-dialog');const title=d.querySelector('h2');if(title){title.tabIndex=-1;title.focus();}d.scrollTop=0;d.addEventListener('close',()=>{if(!d.open)d.classList.remove('draft-review-dialog');},{once:true});
  $('#use-cloud').onclick=()=>{dirty.clear();keepDraft();state=latest;autosavePaused=false;autosaveMessage='已載入雲端資料';d.close();chooseDefaults();render();};
  $('#refresh-draft-review').onclick=()=>{d.close();run(reviewDraft);};
 }finally{draftReviewLoading=false;}
}
const renderBeforeAutosaveV8=render;
render=function(){restoreDraft();renderBeforeAutosaveV8();if(page==='grades'){
 const bar=document.createElement('div');bar.id='autosave-status';bar.className='autosave-status';bar.setAttribute('role','status');$('#content .heading')?.after(bar);showSaveState();
 $$('.grade-card input[type="number"],.grade-card textarea').forEach(el=>{el.oninput=el.onchange;});
 const discard=$('#discard');if(discard){const old=discard.onclick;discard.disabled=saving||!dirty.size;discard.onclick=()=>{if(saving)return;old();keepDraft();if(!dirty.size){autosavePaused=false;autosaveMessage='已放棄草稿';showSaveState();}};}
 }};
setInterval(()=>{if(!state||document.body.classList.contains('auth'))return;const now=Date.now();if(!demo&&now-autosaveSettingsRead>60000){autosaveSettingsRead=now;api('app-settings').then(s=>{state.appSettings=s;showSaveState();}).catch(()=>{});}if(!autosavePaused&&!saving&&dirty.size&&now-autosaveLast>=(state.appSettings?.autosave_seconds||30)*1000)saveGrades(true);},1000);
window.addEventListener('online',()=>{autosaveLast=0;});
