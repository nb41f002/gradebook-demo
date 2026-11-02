(function(root){
 function build({classes,students,subjects,assignments,users,grades},period){
  const rows=[];
  for(const c of classes.filter(c=>Number(c.school_year)===Number(period.year))){
   const roster=students.filter(s=>s.class_id===c.id);
   for(const id of JSON.parse(c.subject_ids||'[]')){
    const sub=subjects.find(s=>s.id===id);if(!sub)continue;
    const missing=[];let scores=0,comments=0,last_saved=null;
    for(const s of roster){const rec=grades.find(g=>g.student_id===s.id&&g.subject_id===id&&(g.semester??1)===period.semester&&(g.report_type||'midterm')===period.report_type),g=JSON.parse(rec?.value||'null')||{};
     const score=root.GradebookScoring.calculate(g,sub.score_scheme||'exam').overall!==null,comment=!!g.comment?.trim();scores+=+score;comments+=+comment;
     if(!score||!comment)missing.push({student_id:s.id,name:s.name,english_name:s.english_name,score:!score,comment:!comment});
     if(rec?.updated_at&&(!last_saved||rec.updated_at>last_saved))last_saved=rec.updated_at;
    }
    const teachers=assignments.filter(a=>a.class_id===c.id&&a.subject_id===id).map(a=>users.find(u=>u.id===a.user_id)).filter(Boolean).map(u=>({id:u.id,name:u.name,username:u.username,active:u.active,activated:u.activated,last_login:u.last_login||null}));
    rows.push({class_id:c.id,class_name:c.name,subject_id:id,subject_name:sub.name,locked:!!c.locked,total:roster.length,scores,comments,missing,teachers,last_saved});
   }
  }return rows;
 }
 root.GradebookProgress={build};
})(globalThis);
