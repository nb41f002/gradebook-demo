'use strict';
let selectedSemester=null,selectedAssessment=null,lastCalendar=GradebookCalendar.current();
const baseDemo094=demoData;
demoData=function(){const d=baseDemo094(),c=GradebookCalendar.current();d.calendar=c;d.schoolYears=[{year:c.year,active:1}];for(const cls of d.classes){cls.school_year=c.year;cls.term=c.year+'學年度';}for(const g of d.grades){g.semester=c.semester;g.report_type='midterm';}return d;};
chooseDefaults=function(){
 const current=state.calendar||GradebookCalendar.current();selectedYear??=current.year;selectedSemester??=current.semester;selectedAssessment??=state.reportSettings?.report_type||'midterm';
 if(!visibleClasses().some(c=>c.id===classId))classId=visibleClasses()[0]?.id||'';
 const list=subjectsFor(getClass());if(!list.some(s=>s.id===subjectId))subjectId=list[0]?.id||'';
};
filters=function(includeSubject=true){
 const current=state.calendar||GradebookCalendar.current(),years=[...(state.schoolYears||[])];if(!years.some(y=>y.year===current.year))years.unshift({year:current.year,active:0});
 return `<div class="toolbar period-filters"><label class="control">學年度 / Academic year<select id="year-select">${years.map(y=>option(String(y.year),`${y.year} 學年度 / ${y.year+1911}–${y.year+1912}`,String(selectedYear))).join('')}</select></label><label class="control">學期 / Semester<select id="semester-select">${option('1','第一學期 / Semester 1',String(selectedSemester))}${option('2','第二學期 / Semester 2',String(selectedSemester))}</select></label><label class="control">評量 / Assessment<select id="assessment-select">${option('midterm','期中 / Midterm',selectedAssessment)}${option('final','期末 / Final',selectedAssessment)}</select></label><label class="control">班級 / Class<select id="class-select">${visibleClasses().map(c=>option(c.id,c.name,classId)).join('')}</select></label>${includeSubject?`<label class="control">授課科目<select id="subject-select">${subjectsFor(getClass()).map(s=>option(s.id,s.name,subjectId)).join('')}</select></label>`:''}<span class="subtle">${getClass()?.locked?'本學年成績已鎖定':state.user.role==='admin'?'全校行政檢視':page==='reports'&&isHomeroomReport()?'導師：本班全科成績單（編輯仍限授課科目）':'你的授課班級與科目'}</span></div>`;
};
bindFilters=function(){for(const id of ['year','semester','assessment','class','subject']){const el=$('#'+id+'-select');if(!el)continue;el.onchange=e=>{if(dirty.size||saving){render();return toast('請先儲存或放棄草稿');}if(id==='year')selectedYear=Number(e.target.value);if(id==='semester')selectedSemester=Number(e.target.value);if(id==='assessment')selectedAssessment=e.target.value;if(id==='class')classId=e.target.value;if(id==='subject')subjectId=e.target.value;chooseDefaults();render();};}};
setInterval(()=>{
 if(!state||document.body.classList.contains('auth'))return;const current=GradebookCalendar.current(new Date(),state.calendarSettings);
 if(current.year===lastCalendar.year&&current.semester===lastCalendar.semester)return;
 if(dirty.size||saving){toast('學期已切換，請先儲存目前草稿，再重新整理。');return;}
 const follow=selectedYear===lastCalendar.year&&selectedSemester===lastCalendar.semester;lastCalendar=current;
 if(follow){selectedYear=current.year;selectedSemester=current.semester;state.calendar=current;run(reload);}
},60000);
Object.assign(globalThis.GradebookEnglish,{
 '成績依學年度、學期及期中／期末分開保存。':'Grades are stored separately by academic year, semester and assessment.',
 '此處設定預設報告類型；成績依學期及期中／期末分開保存。':'Set the default report type. Grades are stored separately by semester and assessment.',
 '學期已切換，請先儲存目前草稿，再重新整理。':'The semester has changed. Save your current draft, then refresh.'
});
