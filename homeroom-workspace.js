'use strict';
// Administrative shortcuts reuse the existing homeroom API; subject rights stay explicit.
(() => {
 const tx=(zh,en)=>interfaceLanguage8==='en'?en:zh;
 const assigned=c=>demo?(demoHomerooms[c.id]||''):(c.homeroom_user_id||'');
 let opening=false;
 async function editHomeroom(user){
  if(opening)return;opening=true;
  try{
   const classes=demo?state.classes:(await api('homerooms')).classes;
   const years=[...new Set(classes.map(c=>String(c.school_year||'')))].sort((a,b)=>Number(b)-Number(a));
   let year=years.includes(String(selectedYear))?String(selectedYear):years[0]||'';
   dialog(tx(`${user.name}・導師設定`,`${user.name} · Homeroom assignment`),`<div data-no-translate><p>${tx('選擇學年度與班級，即可指定這位老師為導師。授課科目請在「授課設定」分配。','Choose a year and class to appoint this teacher. Assign teaching subjects separately in Teaching assignments.')}</p><label>${tx('學年度','Academic year')}<select id="homeroom-year">${years.map(y=>option(y,y||tx('未設定','Unspecified'),year)).join('')}</select></label><label>${tx('班級','Class')}<select id="homeroom-class"></select></label><p id="homeroom-current" role="status"></p><label>${tx('操作','Action')}<select id="homeroom-action"><option value="assign">${tx('指定這位老師為導師','Appoint this teacher')}</option><option value="remove">${tx('解除這位老師的本班導師指派','Remove this teacher from this class')}</option></select></label><label id="homeroom-confirm-label" hidden><input type="checkbox" id="homeroom-confirm"> ${tx('我已核對，確定替換目前的導師','I have checked and want to replace the current homeroom teacher')}</label><p>${tx('一次儲存一個班級；其他班級的導師保留。','Save one class at a time. Other classes remain assigned.')}</p></div>`,async()=>{
    const c=classes.find(c=>c.id===$('#homeroom-class').value);
    if(!c)throw Error(tx('請先選擇班級','Select a class first'));
    const current=assigned(c),remove=$('#homeroom-action').value==='remove';
    if(remove&&current!==user.id)throw Error(tx('這位老師目前不是本班導師','This teacher is not the current homeroom teacher'));
    if(!remove&&current&&current!==user.id&&!$('#homeroom-confirm').checked)throw Error(tx('請先核對並勾選替換確認','Confirm the replacement first'));
    const next=remove?'':user.id;
    if(demo)demoHomerooms[c.id]=next;
    else await api('homerooms',{class_id:c.id,user_id:next,expected_user_id:current||null});
    await reload();toast(tx('班級導師已更新','Homeroom assignment saved'));
   },tx('儲存導師設定','Save homeroom assignment'));
   const d=$('#dialog');d.classList.add('homeroom-dialog');
   d.querySelector('.dialog-actions').dataset.noTranslate='';$('#cancel-dialog').textContent=tx('取消','Cancel');
   function drawStatus(){
    const c=classes.find(c=>c.id===$('#homeroom-class').value),current=c?assigned(c):'';
    const teacher=state.users.find(u=>u.id===current);
    $('#homeroom-current').textContent=tx('目前導師：','Current homeroom teacher: ')+(current?(teacher?.name||tx('既有教師','Existing teacher')):tx('尚未指派','Not assigned'));
    $('#homeroom-confirm-label').hidden=!c||!current||current===user.id||$('#homeroom-action').value==='remove';
    $('#homeroom-confirm').checked=false;
    d.querySelector('[type="submit"]').disabled=!c;
   }
   function drawClasses(){const visible=classes.filter(c=>String(c.school_year||'')===year);$('#homeroom-class').innerHTML=visible.map(c=>option(c.id,c.name,visible.find(x=>assigned(x)===user.id)?.id||visible[0]?.id)).join('');drawStatus();}
   $('#homeroom-year').onchange=e=>{year=e.target.value;drawClasses();};
   $('#homeroom-class').onchange=drawStatus;$('#homeroom-action').onchange=drawStatus;drawClasses();
   d.addEventListener('close',()=>{if(!d.open)d.classList.remove('homeroom-dialog');},{once:true});
  }finally{opening=false;}
 }
 const oldTeachers=renderTeachers;
 renderTeachers=function(){
  oldTeachers();if(state.user.role!=='admin')return;
  const intro=$('#content .heading p');if(intro){intro.dataset.noTranslate='';intro.textContent=tx('建立教師帳號 → 分配授課科目 → 設定班級導師。每位老師的設定都在下方名單。','Create an account → assign subjects → appoint a homeroom teacher. Manage each teacher below.');}
  $$('[data-rights]').forEach(button=>{
   const user=state.users.find(u=>u.id===button.dataset.rights);if(!user)return;
   const row=button.closest('tr'),b=document.createElement('button');b.type='button';b.className='link';b.dataset.noTranslate='';b.dataset.homeroom=user.id;b.textContent=tx('導師設定','Homeroom');b.disabled=!user.active;b.onclick=()=>run(()=>editHomeroom(user));button.after(b);
   [...row.cells].forEach((cell,i)=>cell.dataset.label=[tx('教師','Teacher'),tx('帳號','Account'),tx('授課範圍','Assignments'),tx('狀態','Status'),tx('管理','Manage')][i]);
   const summary=document.createElement('p');summary.className='homeroom-summary';summary.dataset.noTranslate='';
   const names=state.classes.filter(c=>assigned(c)===user.id).map(c=>`${c.school_year||''} · ${c.name}`);
   summary.textContent=names.length?tx('導師：','Homeroom: ')+names.join('、'):tx('尚未擔任導師','No homeroom assigned');row.cells[0].append(summary);
  });
 };
})();
