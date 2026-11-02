'use strict';
const guestBaseData=demoData;
demoData=function(){
 const d=guestBaseData();
 const surnames=Array.from('林陳黃張李王吳劉蔡楊許鄭謝洪郭邱曾廖賴徐周葉蘇潘江何蕭羅高');
 const first=Array.from('沐以思予芯承品語宥子書奕羽庭若昀樂安星允梓清');
 const last=Array.from('晴安宇樂妤恩睿彤辰涵禾寧澄希言柔恆穎霖然');
 const english=['Avery','Riley','Morgan','Taylor','Jordan','Casey','Alex','Robin','Jamie','Skyler','Quinn','Parker','Reese','Rowan','Dakota','Harper','Emerson','Sage','Cameron','Finley','Blair','Drew','Hayden','Jules'];
 const pick=a=>{const n=new Uint32Array(1);crypto.getRandomValues(n);return a[n[0]%a.length];};
 const used=new Set();
 d.classes=d.classes.slice(0,6);
 const ids=new Set(d.classes.map(c=>c.id));
 d.students=d.students.filter(s=>ids.has(s.class_id));
 d.students.forEach((s,i)=>{let name;do{name=pick(surnames)+pick(first)+pick(last);}while(used.has(name));used.add(name);s.name=name;s.english_name=english[i%english.length];});
 const studentIds=new Set(d.students.map(s=>s.id));
 d.grades=d.grades.filter(g=>studentIds.has(g.student_id));
 const current=d.calendar;
 const base=d.grades;
 d.grades=base.flatMap((row,i)=>[1,2].flatMap(semester=>['midterm','final'].map(report_type=>{
  let value=GradebookScoring.blank();
  value.midterm=62+(i*7+semester*5+(report_type==='final'?6:0))%37;
  value.formative=70+(i*11+semester*3)%29;
  value.sel=Object.fromEntries(GradebookScoring.keys.map((k,j)=>[k,2+(i+j)%3]));
  value.comment=['能清楚表達想法，並用例子說明自己的做法。','會主動參與小組討論，持續練習檢查答案。','願意嘗試不同方法，練習時能逐步完成任務。','能與同學合作，並分享觀察到的細節。'][i%4];
  const sub=d.subjects.find(s=>s.id===row.subject_id);
  value=GradebookScoring.normalize(value,sub.score_scheme);
  return {...row,value:JSON.stringify(value),semester,report_type};
 })));
 d.assignments=d.assignments.filter(a=>ids.has(a.class_id));
 d.user={id:'t1',name:'體驗教師',role:'teacher',language:'zh',theme:'light'};
 d.users=[{...d.user,username:'demo.teacher',active:1,activated:1,teacher_type:'local'}];
 d.reportSettings={style:4,orient:'橫式',report_type:'midterm',version:1};
 d.appSettings={autosave_seconds:30,version:1};
 for(const c of d.classes)demoHomerooms[c.id]='t1';
 return d;
};
function installGuestControls(){
 const role=document.querySelector('#role');
 const oldChange=role.onchange;
 role.onchange=e=>{oldChange(e);if(state.user.role==='teacher')state.user.name='體驗教師';render();};
 const bar=document.querySelector('.demo');
 bar.insertAdjacentHTML('beforeend','<button id="guest-help" type="button">體驗說明</button><button id="guest-reset" type="button">重新產生學生</button>');
 document.querySelector('#guest-help').onclick=()=>{
  const d=document.querySelector('#dialog');
  d.innerHTML='<h2>歡迎體驗成績報告系統</h2><p>學生姓名、教師、分數與評語皆為虛構資料。</p><ol><li>在「成績登錄」修改分數、日常表現與評語，按「儲存成績」。</li><li>開啟「成績單預覽」，查看這位學生的報告，可下載 PDF。</li><li>在「全班成績總覽與匯出」查看各科，可下載 Excel。</li><li>上方可切換「授課教師」與「學校行政」體驗不同功能。</li></ol><p>每位來賓的操作各自保留在當前頁面。重新整理會還原分數，並重新產生學生姓名。請使用虛構內容練習。</p><button id="guest-help-close" class="primary">開始體驗</button>';
  d.showModal();document.querySelector('#guest-help-close').onclick=()=>d.close();
 };
 document.querySelector('#guest-reset').onclick=()=>{if(dirty.size&&!confirm('目前還有未儲存的練習，要重新開始嗎？'))return;dirty.clear();location.reload();};
}
const guestRender=render;
render=function(){const result=guestRender();
 document.querySelectorAll('nav [data-page="backups"],nav [data-page="notifications"],nav [data-page="maintenance"]').forEach(e=>e.remove());
 return result;
};
