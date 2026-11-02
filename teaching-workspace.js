'use strict';
// Keep all assignments in the model, including classes hidden by the current filter.
const GradebookAssignments = (() => {
 const key=a=>JSON.stringify([a.class_id,a.subject_id]);
 function create(rows){
  const initial=new Map(rows.map(a=>[key(a),{class_id:a.class_id,subject_id:a.subject_id}]));
  const selected=new Map(initial);
  return {
   has:(c,s)=>selected.has(key({class_id:c,subject_id:s})),
   set(c,s,on){const a={class_id:c,subject_id:s};if(on)selected.set(key(a),a);else selected.delete(key(a));},
   rows:()=>[...selected.values()],
   changes:()=>({added:[...selected.keys()].filter(k=>!initial.has(k)).length,removed:[...initial.keys()].filter(k=>!selected.has(k)).length})
  };
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=GradebookAssignments;
if(typeof document!=='undefined')(() => {
 const tx=(zh,en)=>interfaceLanguage8==='en'?en:zh;
 const oldTeachers=renderTeachers;
 renderTeachers=function(){
  oldTeachers();
  const table=$('#content .table-wrap');if(!table)return;
  table.classList.add('teacher-list');
  const search=document.createElement('div');search.className='teacher-search';search.dataset.noTranslate='';
  search.innerHTML=`<label>${tx('尋找教師','Find a teacher')}<input id="find-teacher" type="search" placeholder="${tx('輸入姓名或帳號','Name or account')}"></label><label>${tx('顯示範圍','Show')}<select id="teacher-filter"><option value="all">${tx('全部教師','All teachers')}</option><option value="unassigned">${tx('尚未分配授課','Without assignments')}</option><option value="active">${tx('啟用中','Active')}</option><option value="inactive">${tx('已停用','Inactive')}</option></select></label><p id="teacher-count" role="status"></p>`;
  table.before(search);
  const rows=$$('[data-rights]').map(button=>{
   const u=state.users.find(u=>u.id===button.dataset.rights),row=button.closest('tr');
   const assignments=state.assignments.filter(a=>a.user_id===u.id),group=new Map();
   for(const a of assignments){if(!group.has(a.class_id))group.set(a.class_id,[]);group.get(a.class_id).push(state.subjects.find(s=>s.id===a.subject_id)?.name||a.subject_id);}
   const cell=row.querySelector('.rights');cell.dataset.noTranslate='';
   cell.innerHTML=assignments.length?`<details><summary>${group.size} ${tx('班','classes')} · ${assignments.length} ${tx('項授課','assignments')}</summary>${[...group].map(([id,names])=>{const c=state.classes.find(c=>c.id===id);return `<p><b>${esc(c?.name||id)} · ${esc(c?.school_year||'')}</b><br>${names.map(esc).join('、')}</p>`;}).join('')}</details>`:`<span>${tx('尚未分配','Not assigned')}</span>`;
   button.onclick=()=>run(()=>openAssignmentEditor(u));
   return {u,row,assignments};
  });
  const filter=()=>{const q=$('#find-teacher').value.trim().toLocaleLowerCase(),f=$('#teacher-filter').value;let count=0;for(const {u,row,assignments} of rows){const show=(!q||`${u.name} ${u.username}`.toLocaleLowerCase().includes(q))&&(f==='all'||f==='unassigned'&&!assignments.length||f==='active'&&u.active||f==='inactive'&&!u.active);row.hidden=!show;if(show)count++;}$('#teacher-count').textContent=tx(`顯示 ${count} 位教師`,`Showing ${count} teachers`);};
  $('#find-teacher').oninput=filter;$('#teacher-filter').onchange=filter;filter();
 };
 let opening=false;
 async function openAssignmentEditor(user){
  if(opening)return;opening=true;
  try{
   // Re-read permissions immediately before editing; never use a stale page's list.
   const data=demo?state:await api('bootstrap');
   const model=GradebookAssignments.create(data.assignments.filter(a=>a.user_id===user.id));
   const classes=data.classes,years=[...new Set(classes.map(c=>String(c.school_year||'')))].sort((a,b)=>Number(b)-Number(a));
   let year=years.includes(String(selectedYear))?String(selectedYear):years[0]||'',active='';
   dialog(tx(`${user.name}・授課設定`,`${user.name} · Teaching assignments`),`<div class="assignment-editor" data-no-translate><p class="assignment-intro">${tx('先選班級，再勾選授課科目。切換班級會保留選擇，最後按下方儲存。','Choose a class, then select subjects. Selections are retained when switching classes. Save when finished.')}</p><div class="assignment-filters"><label>${tx('學年度','Academic year')}<select id="assignment-year">${years.map(y=>option(y,y||tx('未設定','Unspecified'),year)).join('')}</select></label><label>${tx('尋找班級','Find a class')}<input type="search" id="assignment-search" placeholder="EG1 / BG1"></label></div><div class="assignment-workspace"><div id="assignment-classes" class="assignment-classes" role="group" aria-label="${tx('班級','Classes')}"></div><section class="assignment-subject-panel"><div id="assignment-subjects"></div></section></div></div>`,async()=>{
    const assignments=model.rows();
    if(assignments.length>300)throw Error(tx('每位教師最多可設定 300 項授課。','A teacher can have up to 300 assignments.'));
    if(demo)state.assignments=[...state.assignments.filter(a=>a.user_id!==user.id),...assignments.map(a=>({...a,user_id:user.id}))];
    else await api('admin/assignments',{user_id:user.id,assignments});
    await reload();toast(tx('授課權限已更新','Teaching assignments saved'));
   },tx('儲存授課設定','Save assignments'));
   const d=$('#dialog');d.classList.add('assignment-dialog');
   const footer=d.querySelector('.dialog-actions');footer.dataset.noTranslate='';
   $('#cancel-dialog').textContent=tx('取消','Cancel');
   footer.insertAdjacentHTML('afterbegin','<p id="assignment-summary" role="status"></p>');
   const ids=c=>JSON.parse(c.subject_ids||'[]');
   const summary=()=>{const diff=model.changes(),n=model.rows().length;$('#assignment-summary').textContent=tx(`共 ${n} 項授課 · 新增 ${diff.added}／移除 ${diff.removed}`,`${n} assignments · ${diff.added} added / ${diff.removed} removed`);};
   const draw=()=>{
    const q=$('#assignment-search').value.trim().toLowerCase();
    const visible=classes.filter(c=>String(c.school_year||'')===year&&(!q||`${c.name} ${c.grade}`.toLowerCase().includes(q)));
    if(!visible.some(c=>c.id===active))active=visible[0]?.id||'';
    $('#assignment-classes').innerHTML=visible.map(c=>`<button type="button" data-assign-class="${esc(c.id)}" aria-pressed="${c.id===active}"><b>${esc(c.name)}</b><span>${ids(c).filter(s=>model.has(c.id,s)).length} / ${ids(c).length} ${tx('科','subjects')}</span></button>`).join('')||`<p>${tx('沒有符合的班級','No matching classes')}</p>`;
    const c=classes.find(c=>c.id===active);
    $('#assignment-subjects').innerHTML=c?`<h3>${esc(c.name)}<small>${tx('勾選授課科目','Select teaching subjects')}</small></h3><div class="assignment-bulk"><button type="button" id="assign-all">${tx('全選本班','Select all in this class')}</button><button type="button" id="assign-clear">${tx('清除本班','Clear this class')}</button></div><div class="assignment-subject-grid">${ids(c).map(s=>`<label><input type="checkbox" data-assign-subject="${esc(s)}" ${model.has(c.id,s)?'checked':''}><span>${esc(data.subjects.find(x=>x.id===s)?.name||s)}</span></label>`).join('')||`<p>${tx('本班尚未設定科目','No subjects configured')}</p>`}</div>`:`<p>${tx('請選擇班級','Select a class')}</p>`;
    $$('[data-assign-class]').forEach(b=>b.onclick=()=>{active=b.dataset.assignClass;draw();});
    $$('[data-assign-subject]').forEach(input=>input.onchange=()=>{model.set(c.id,input.dataset.assignSubject,input.checked);const b=$$('[data-assign-class]').find(b=>b.dataset.assignClass===c.id);b.querySelector('span').textContent=`${ids(c).filter(s=>model.has(c.id,s)).length} / ${ids(c).length} ${tx('科','subjects')}`;summary();});
    if(c){$('#assign-all').onclick=()=>{ids(c).forEach(s=>model.set(c.id,s,true));draw();};$('#assign-clear').onclick=()=>{ids(c).forEach(s=>model.set(c.id,s,false));draw();};}summary();
   };
   $('#assignment-year').onchange=e=>{year=e.target.value;draw();};$('#assignment-search').oninput=draw;draw();
   d.addEventListener('close',()=>{if(!d.open)d.classList.remove('assignment-dialog');},{once:true});
  }finally{opening=false;}
 }
 // Reuse the original save action, validation and concurrency handling.
 function updateFloatingSave(){
  const dock=$('#grade-save-dock');if(!dock)return;
  const source=$('#save-grades'),button=$('#floating-save-grades'),status=$('#floating-save-status');
  button.disabled=!source||source.disabled||saving||!dirty.size;
  button.textContent=saving?tx('儲存中…','Saving…'):tx('儲存成績','Save grades');
  const message=autosaveMessage||(dirty.size?tx('有未儲存修改','Unsaved changes'):tx('已儲存','Saved'));
  status.textContent=(dirty.size?tx(`${dirty.size} 筆待儲存 · `,`${dirty.size} pending · `):'')+tr8(message);
  dock.dataset.error=String(autosavePaused);
  const review=$('#floating-review');review.hidden=!(autosavePaused&&dirty.size);review.textContent=tx('核對草稿','Review drafts');
 }
 const oldShowState=showSaveState;
 showSaveState=function(){oldShowState();updateFloatingSave();};
 const oldRender=render;
 render=function(){
  $('#grade-save-dock')?.remove();document.body.classList.remove('has-grade-save-dock');
  oldRender();
  if(page!=='grades'||!$('#save-grades')||!getClass()||!subjectId)return;
  document.body.classList.add('has-grade-save-dock');
  const dock=document.createElement('section');dock.id='grade-save-dock';dock.dataset.noTranslate='';
  dock.setAttribute('aria-label',tx('成績儲存','Save grades'));
  dock.innerHTML='<span id="floating-save-status" role="status"></span><button type="button" id="floating-review" hidden></button><button type="button" class="primary" id="floating-save-grades"></button>';
  document.body.append(dock);
  $('#floating-save-grades').onclick=()=>$('#save-grades')?.click();
  $('#floating-review').onclick=()=>run(reviewDraft);updateFloatingSave();
 };
})();
