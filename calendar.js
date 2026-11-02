(function(root){
 'use strict';
 const defaults={first_start:'08-01',second_start:'02-01',version:1};
 function validDay(value){return /^\d{2}-\d{2}$/.test(value)&&new Date('2001-'+value+'T00:00:00Z').toISOString().slice(5,10)===value;}
 function validate(value){try{return validDay(value.first_start)&&validDay(value.second_start)&&value.second_start<value.first_start;}catch{return false;}}
 function current(date=new Date(),settings=defaults){
  const d=new Date(date.getTime()+8*3600000),day=d.toISOString().slice(5,10),s=validate(settings)?settings:defaults;
  return {year:d.getUTCFullYear()-1911-(day<s.first_start?1:0),semester:day>=s.second_start&&day<s.first_start?2:1};
 }
 function label(year,semester){
  const y=Number(year),s=Number(semester)===2?2:1;
  return {zh:`${y} 學年度・第${s===1?'一':'二'}學期`,en:`Academic Year ${y+1911}–${y+1912} · Semester ${s}`};
 }
 const api={current,label,defaults,validate};root.GradebookCalendar=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
