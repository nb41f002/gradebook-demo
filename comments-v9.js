'use strict';
// Local, teacher-selected comment bank. No network service or score-based selection.
(function(root){
 const bank=[
  ['reading','閱讀理解','Reading comprehension','能找出文章重點，並用文中線索說明想法。下一步可練習用自己的話整理段落，再提出一個問題。','The student identifies key ideas and supports responses with clues from the text. Next, practise summarising a paragraph in their own words and asking one question.'],
  ['evidence','表達與論證','Explaining ideas','能說明答案，並分享解題過程。下一步可加入一個例子或證據，讓理由更完整。','The student explains answers and shares the steps taken. Next, add an example or a piece of evidence to make the reasoning clearer.'],
  ['vocabulary','詞彙運用','Using vocabulary','能在課堂活動中使用新學的詞彙。下一步可每天選兩個詞造句，並檢查是否符合情境。','The student uses newly learned vocabulary during class activities. Next, choose two words each day, write sentences, and check that they fit the context.'],
  ['writing','寫作組織','Organising writing','能以句子記錄想法，並依提示補充內容。下一步可先列出開頭、重點與結尾，再完成短文。','The student records ideas in sentences and adds details with prompts. Next, plan a beginning, key points, and an ending before writing a short passage.'],
  ['math','數學推理','Mathematical reasoning','能運用圖像或算式呈現解題方法。下一步可完成後估算答案，並說明為什麼合理。','The student uses diagrams or equations to show a solution. Next, estimate the answer after solving and explain why the result is reasonable.'],
  ['practice','練習與訂正','Practice and revision','能依回饋訂正作業，並再次嘗試。下一步可記錄一個常見錯誤，完成相似題目後再檢查。','The student revises work after feedback and tries again. Next, note one recurring error and check for it after completing a similar task.'],
  ['inquiry','觀察與探究','Observation and inquiry','能描述觀察結果，並提出與主題相關的問題。下一步可用表格記錄資料，再比較兩項結果。','The student describes observations and asks questions related to the topic. Next, record information in a table and compare two results.'],
  ['participation','課堂參與','Class participation','能回應課堂提問，並分享自己的想法。下一步可先整理一句重點，再補充原因。','The student responds to class questions and shares ideas. Next, prepare one key point and then add a reason.'],
  ['awareness','自我覺察','Self-awareness','能說出自己的感受，並辨認需要協助的地方。下一步可練習用「我需要……」清楚提出需求。','The student names feelings and identifies when help is needed. Next, practise stating a need clearly using “I need…”.'],
  ['management','自我管理','Self-management','能依課堂流程開始任務，並在提醒後回到學習。下一步可用兩到三項檢核表，自行確認完成進度。','The student starts tasks using the class routine and returns to learning after a reminder. Next, use a checklist of two or three steps to monitor progress independently.'],
  ['social','社會覺察','Social awareness','能聆聽不同的想法，並注意同學的感受。下一步可先用自己的話重述對方觀點，再表達意見。','The student listens to different ideas and notices classmates’ feelings. Next, restate another person’s view before sharing an opinion.'],
  ['relationships','合作與溝通','Cooperation and communication','能與同學分工完成活動，並輪流發言。下一步可在開始前確認各自任務，結束後一起檢查成果。','The student shares tasks with classmates and takes turns speaking. Next, agree on each person’s task before starting and review the result together.'],
  ['decisions','負責任的決定','Responsible decision-making','能說明課堂規則，並在提醒後調整行動。下一步可在做決定前，比較兩種做法可能帶來的影響。','The student explains class rules and adjusts actions after a reminder. Next, compare the possible effects of two choices before deciding.'],
  ['independence','任務完成','Completing tasks','能依範例完成指定任務。下一步可先自行檢查題目要求，再圈出需要詢問的部分。','The student completes assigned tasks using a model. Next, check the instructions independently and mark any part that needs clarification.'],
  ['creativity','創作與修整','Creating and refining','能用不同材料或方法表達想法，並分享作品。下一步可依一項具體回饋調整作品，再說明修改原因。','The student expresses ideas through different materials or methods and shares the work. Next, make one change based on specific feedback and explain the reason.']
 ].map(([id,zhTitle,enTitle,zh,en])=>Object.freeze({id,zhTitle,enTitle,zh,en}));
 function compose({id,language='zh',nameMode='none',student={}}){
  const entry=bank.find(x=>x.id===id);if(!entry)throw Error('請先選擇候選句');
  if(!['zh','en','both'].includes(language)||!['none','zh','en'].includes(nameMode))throw Error('評語選項不正確');
  const name=String(nameMode==='zh'?student.name||'':nameMode==='en'?student.english_name||'':'').trim();
  if(nameMode!=='none'&&!name)throw Error('這位學生尚未設定所選姓名，請改選不帶姓名');
  const zh=(name?name+(/[A-Za-z0-9]$/.test(name)?' ':''):'')+entry.zh;
  // Replacement callback keeps literal $ characters in names unchanged.
  const en=name?entry.en.replace(/^The student/,()=>name):entry.en;
  return language==='both'?zh+'\n\n'+en:language==='en'?en:zh;
 }
 function merge(existing,candidate,mode){
  const text=String(candidate||'').trim();if(!text)throw Error('請先預覽並確認評語內容');
  if(!['append','replace'].includes(mode))throw Error('評語套用方式不正確');
  const result=mode==='append'&&String(existing||'').trim()?String(existing).trimEnd()+'\n\n'+text:text;
  if(result.length>5000)throw Error('合併後超過 5000 字，請縮短評語再套用');
  return result;
 }
 function scopeValid(ctx,current){
  return !!ctx.userId&&!!ctx.classId&&!!ctx.subjectId&&!!ctx.studentId&&ctx.userId===current.userId&&ctx.classId===current.classId&&ctx.subjectId===current.subjectId&&ctx.studentId===current.studentId&&ctx.schoolYear===current.schoolYear&&ctx.semester===current.semester&&ctx.reportType===current.reportType&&current.allowed&&!current.locked;
 }
 const api=Object.freeze({bank:Object.freeze(bank),compose,merge,scopeValid});root.GradebookComments=api;
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(typeof document==='undefined')return;
 const messages={
  '評語候選':'Comment suggestions','選擇評語候選':'Choose a comment suggestion','供教師審閱；請依實際觀察選句與修改。':'For teacher review: choose and edit a sentence based on observations.',
  '評語語言':'Comment language','中英雙語':'Chinese and English','不帶姓名':'Without a name','帶入中文姓名':'Use Chinese name','帶入英文姓名':'Use English name','姓名呈現':'Student name',
  '主題與候選句':'Topic and suggestion','請選擇觀察到的表現':'Select an observed behaviour','產生可編輯預覽':'Generate editable preview','評語預覽（可修改）':'Comment preview (editable)',
  '追加到原評語後面':'Append to existing comment','取代原評語':'Replace existing comment','套用到草稿':'Apply to draft','取消':'Cancel',
  '目前評語':'Current comment','尚未填寫':'No comment yet','請先選擇候選句':'Please choose a suggestion first','評語選項不正確':'Invalid comment options',
  '這位學生尚未設定所選姓名，請改選不帶姓名':'The selected name is missing. Choose Without a name.',
  '請先預覽並確認評語內容':'Preview and review the comment first','評語套用方式不正確':'Invalid comment action',
  '合併後超過 5000 字，請縮短評語再套用':'The combined comment exceeds 5,000 characters. Shorten it before applying.',
  '學期、評量、班級、科目或權限已改變，請重新開啟評語候選':'The period, assessment, class, subject, or permissions have changed. Reopen the suggestions.',
  '評語已改變，請關閉後重新開啟，避免覆蓋新的內容':'The comment has changed. Close and reopen this dialog to review the latest content.',
  '確定以預覽內容取代目前評語？':'Replace the current comment with the preview?',
  '候選句已套入草稿，將依自動儲存設定保存':'The suggestion is in the draft and will follow the autosave setting.',
  '重新產生預覽會取代你在預覽框的修改，確定繼續？':'Regenerating will replace your edits in the preview. Continue?'
 };
 if(root.GradebookI18n)root.GradebookI18n.add(messages);else Object.assign(root.GradebookEnglish||={},messages);
 const tr=s=>root.GradebookI18n?.t(s)||s;
 function currentScope(id){const cls=getClass();return {userId:state?.user?.id,classId,subjectId,schoolYear:selectedYear,semester:selectedSemester,reportType:selectedAssessment,studentId:state?.students?.find(s=>s.id===id&&s.class_id===classId)?.id,allowed:page==='grades'&&['admin','teacher'].includes(state?.user?.role)&&subjectsFor(cls).some(s=>s.id===subjectId),locked:!!cls?.locked};}
 function openComment(id){
  const context=currentScope(id);if(!scopeValid(context,context))return;
  const student=state.students.find(s=>s.id===id),existing=String(gradeValue(id).comment||'');
  const english=root.GradebookI18n?.language==='en';
  const d=document.getElementById('dialog');
  const tag=(s)=>esc(tr(s));
  d.innerHTML=`<form class="comment-v9" id="comment-v9-form"><h2>${tag('選擇評語候選')}</h2><p data-no-translate><strong>${esc(student.name)} · ${esc(student.english_name)} · ${esc(state.subjects.find(s=>s.id===subjectId)?.name)}</strong></p><p>${tag('供教師審閱；請依實際觀察選句與修改。')}</p><div class="comment-v9-options"><label>${tag('評語語言')}<select id="comment-v9-language"><option value="zh" ${english?'':'selected'}>中文</option><option value="en" ${english?'selected':''}>English</option><option value="both">${tag('中英雙語')}</option></select></label><label>${tag('姓名呈現')}<select id="comment-v9-name"><option value="none">${tag('不帶姓名')}</option><option value="zh">${tag('帶入中文姓名')}</option><option value="en">${tag('帶入英文姓名')}</option></select></label></div><label>${tag('主題與候選句')}<select id="comment-v9-topic"><option value="">${tag('請選擇觀察到的表現')}</option>${bank.map(x=>`<option value="${x.id}" data-no-translate>${esc(english?x.enTitle:x.zhTitle)}</option>`).join('')}</select></label><button type="button" id="comment-v9-generate">${tag('產生可編輯預覽')}</button><label>${tag('評語預覽（可修改）')}<textarea id="comment-v9-preview" maxlength="5000" rows="7" required data-no-translate></textarea></label><details><summary>${tag('目前評語')}</summary><p class="comment-v9-existing" data-no-translate>${esc(existing.trim()?existing:tr(Book.emptyComment(state.user.role)))}</p></details><label>${tag('套用到草稿')}<select id="comment-v9-mode"><option value="append">${tag('追加到原評語後面')}</option><option value="replace">${tag('取代原評語')}</option></select></label><p id="comment-v9-error" role="alert"></p><div class="dialog-actions"><button type="button" id="comment-v9-close">${tag('取消')}</button><button type="submit" class="primary">${tag('套用到草稿')}</button></div></form>`;
  d.showModal();
  const preview=d.querySelector('#comment-v9-preview'),err=d.querySelector('#comment-v9-error');let generated='';
  d.querySelector('#comment-v9-close').onclick=()=>d.close();
  d.querySelector('#comment-v9-generate').onclick=()=>{try{if(preview.value&&preview.value!==generated&&!confirm(tr('重新產生預覽會取代你在預覽框的修改，確定繼續？')))return;preview.value=generated=compose({id:d.querySelector('#comment-v9-topic').value,language:d.querySelector('#comment-v9-language').value,nameMode:d.querySelector('#comment-v9-name').value,student});err.textContent='';}catch(e){err.textContent=tr(e.message);}};
  d.querySelector('form').onsubmit=e=>{e.preventDefault();try{
   if(!scopeValid(context,currentScope(id)))throw Error('學期、評量、班級、科目或權限已改變，請重新開啟評語候選');
   const current=String(gradeValue(id).comment||'');if(current!==existing)throw Error('評語已改變，請關閉後重新開啟，避免覆蓋新的內容');
   const mode=d.querySelector('#comment-v9-mode').value,value=merge(current,preview.value,mode);
   if(mode==='replace'&&current.trim()&&!confirm(tr('確定以預覽內容取代目前評語？')))return;
   const card=[...document.querySelectorAll('.grade-card')].find(el=>el.dataset.student===id),field=card?.querySelector('textarea[data-field="comment"]');
   if(!field||field.disabled)throw Error('學期、評量、班級、科目或權限已改變，請重新開啟評語候選');
   field.value=value;field.dispatchEvent(new Event('input',{bubbles:true}));d.close();toast(tr('候選句已套入草稿，將依自動儲存設定保存'));
  }catch(error){err.textContent=tr(error.message);}};
 }
 const previousRender=render;
 render=function(){const result=previousRender.apply(this,arguments);if(page==='grades'&&['admin','teacher'].includes(state?.user?.role)){
  document.querySelectorAll('.grade-card').forEach(card=>{const field=card.querySelector('textarea[data-field="comment"]');if(!field||card.querySelector('.comment-v9-open'))return;const button=document.createElement('button');button.type='button';button.className='comment-v9-open';button.textContent=tr('評語候選');button.disabled=field.disabled;button.onclick=()=>openComment(card.dataset.student);field.after(button);});
 }return result;};
})(globalThis);
