'use strict';
// Native paged HTML. Shared assets; no per-student canvas or raster PDF buffers.
const Book = (()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors=['#873e44','#b56125','#967221','#42664e','#347b97','#474e77','#77538c'];
const artKeys=['red','orange','gold','green','blue','indigo','purple'];
const names=['學院花框','幾何拼色','金色細框','植物線稿','流動波紋','極簡流線','花磚書帶'];
const habits={performance:'課堂表現',teamwork:'團隊合作',assignment:'作業完成',behavior:'生活常規'};
const levels={EE:'超越期待',ME:'符合期待',AE:'接近期待',BE:'尚待加強'};
function splitText(text){const out=[];let part='',lines=0;for(const ch of Array.from(String(text||''))){part+=ch;if(ch==='\n')lines++;if(Array.from(part).length>=140||lines>=4){out.push(part);part='';lines=0;}}if(part)out.push(part);return out;}
function emptyComment(role){return ['admin','maintainer'].includes(role)?'尚未填寫':'';}
function plan(student,subjects,value,opts={}){
 const grades=subjects.map(sub=>{const g=value(student.id,sub.id);return `<div class="book-grade book-block"><b>${esc(sub.name)}</b><span>${esc(g.midterm??'—')}</span><span>${esc(g.daily??'—')}</span><strong>${esc(g.overall??'—')}</strong></div>`;});
 const notes=[];for(const sub of subjects){const g=value(student.id,sub.id);notes.push(`<section class="book-block habit-block"><h3>${esc(sub.name)}</h3><div class="book-habits">${Object.entries(habits).map(([key,label])=>`<div>${label}<strong>${esc(g.conduct?.[key]||'—')}</strong></div>`).join('')}</div></section>`);const parts=splitText(g.comment);if(parts.length)parts.forEach((p,i)=>notes.push(`<section class="book-block comment-block"><b>${esc(sub.name)} · 教師評語${i?'（續）':''}</b><p>${esc(p)}</p></section>`));else notes.push(`<p class="book-block comment-block">${esc(sub.name)} · 教師評語：${emptyComment(opts.viewerRole)}</p>`);}
 return {grades,notes};
}
function sheet(host,{student,cls,index,orient,kind,title,bg,report_type,semester}){
 const period=GradebookCalendar.label(cls.school_year||115,semester||1);
 const el=document.createElement('article');el.className=`book-sheet ${orient==='直式'?'vertical':'horizontal'} book-${kind} motif-${index}`;el.dataset.student=student.id;el.dataset.kind=kind;el.style.setProperty('--book-color',colors[index]);
 if(kind==='cover')el.innerHTML=`<img class="book-cover-bg" src="${esc(bg)}" alt=""><div class="book-cover-content"><div class="book-kicker">GRADE REPORT · DEMO</div><h1>${report_type==='final'?'Final':'Midterm'}<br>Report</h1><p class="book-subtitle">${report_type==='final'?'期末學習成績報告':'期中學習成績報告'}</p><div class="book-cover-rule"></div><h2>${esc(student.english_name)}<br><small>${esc(student.name)}</small></h2><p class="book-period">${esc(period.zh)}<small>${esc(period.en)}</small></p><p class="book-class">${esc(cls.name)}</p><div class="book-cover-label">${names[index]} · ACADEMIC PORTFOLIO</div></div>`;
 else el.innerHTML=`<div class="book-ornament" aria-hidden="true"></div><header class="book-header"><div><div class="book-kicker">GRADEBOOK · LEARNING PROGRESS</div><h2>${title.split(" / ").map((t,i)=>`<span class="${i?'title-en':'title-zh'}">${esc(t)}</span>`).join('')}</h2></div><div class="book-identity"><b>${esc(student.english_name)} ${esc(student.name)}</b><br>${esc(cls.name)}<br>${esc(period.zh)}<br><small>${esc(period.en)}</small></div></header><div class="book-flow"></div><footer class="book-footer"><span>成績報告體驗版</span><span class="book-page-number"></span></footer>`;
 if(kind!=='cover'){el.classList.add('image-interior');el.style.setProperty('--border-art',`url("./border-assets/${artKeys[index]}.png")`);el.insertAdjacentHTML('afterbegin','<div class="quiet-frame" aria-hidden="true"></div>');}host.append(el);return el;
}
function renderStudent(host,opts,subjects,value){
 const own=[];
 const index=Number.isInteger(Number(opts.index))&&Number(opts.index)>=0&&Number(opts.index)<7?Number(opts.index):4;
 const orient=opts.orient==='直式'?'直式':'橫式';
 const add=(kind,title)=>{const s=sheet(host,{...opts,index,orient,kind,title});s.classList.add('report-v7','report-v8','report-v9');own.push(s);return s;};
 const signatureRoles=[['homeroom','導師','Homeroom Teacher'],['director','主任','Director'],['principal','校長','Principal']];
 const cover=add('cover','');cover.querySelector('.book-cover-content').insertAdjacentHTML('beforeend',`<div class="cover-signatures">${signatureRoles.map(([key,zh,en])=>{const source=String(opts.signatures?.[key]||'');const allowed=/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=\s]+$/i.test(source);return `<span class="v8-signature"><span class="v8-signature-image">${allowed?`<img src="${esc(source)}" alt="${zh}簽名">`:''}</span><span class="v8-signature-label">${zh}<small>${en}</small></span></span>`;}).join('')}</div>`);
 // Measure connected DOM and create real continuation pages without shrinking text.
 function blockPages(kind,title,blocks){
  let page=add(kind,title),flow=page.querySelector('.book-flow');
  for(const html of blocks){const el=document.createElement('section');el.className='v7-flow-block';el.innerHTML=html;flow.append(el);
   if(flow.scrollHeight>flow.clientHeight+1&&flow.children.length>1){el.remove();page=add(kind,title+'（續）');flow=page.querySelector('.book-flow');flow.append(el);}
   if(flow.scrollHeight>flow.clientHeight+1)throw Error('說明內容超出頁面，請重新整理後重試');
  }
 }
 const observedPolicies=new Set(subjects.filter(s=>(s.score_scheme||'exam')==='exam').map(sub=>{const g=value(opts.student.id,sub.id);return g?.retake?.enabled?GradebookScoring.calculate(g,'exam').retakePolicy:null;}).filter(Boolean));
 const hasLegacy=observedPolicies.has('legacy-select');
 blockPages('guide','評量與計分 / Assessment Guide',[
 `<div class="v9-guide-columns"><section lang="zh-Hant"><div class="v9-language-label">中文說明</div><h3>核心科目</h3><div class="v9-weight-line"><b>50%</b> 定期評量 <i>＋</i><b>30%</b> 形成性評量 <i>＋</i><b>20%</b> 日常表現</div><p>總評＝採計測驗分數 × 50%<br>＋形成性評量 × 30%＋五項日常表現分數合計。</p><h3>藝能科目</h3><div class="v9-weight-line"><b>80%</b> 形成性評量 <i>＋</i><b>20%</b> 日常表現</div><p>總評＝形成性評量 × 80%<br>＋五項日常表現分數合計。</p><h3>測驗與日常表現</h3><ul><li>有第二次測驗時，暫採兩次平均。<br>採計分數＝（第一次＋第二次）÷ 2。</li><li>僅有一次測驗時，採計該次成績。</li><li>日常表現五項各 1–4 分，直接加總，最高 20 分；不另做等第轉換。</li><li>必要欄位未填時顯示「—」，待填妥後計算。</li></ul></section><section lang="en"><div class="v9-language-label">ENGLISH GUIDE</div><h3>Core Subjects</h3><div class="v9-weight-line"><b>50%</b> Periodic Assessment <i>＋</i><b>30%</b> Formative <i>＋</i><b>20%</b> Daily Performance</div><p>Overall = counted exam score × 50%<br>+ formative assessment × 30% + Daily Performance total.</p><h3>Arts &amp; Enrichment Subjects</h3><div class="v9-weight-line"><b>80%</b> Formative <i>＋</i><b>20%</b> Daily Performance</div><p>Overall = formative assessment × 80%<br>+ Daily Performance total.</p><h3>Tests and Daily Performance</h3><ul><li>When a second test is taken, use the average for now.<br>Counted score = (First Test + Second Test) ÷ 2.</li><li>With one test only, use that test score.</li><li>Each of the five Daily Performance dimensions is rated 1–4. Add the points directly, up to 20, without converting them to letter grades.</li><li>Required entries left blank show “—” until complete.</li></ul></section></div><div class="v9-policy-note"><span>兩次平均為暫行方案，待校方行政討論。</span><span>Two-test averaging is provisional, pending school review.</span>${hasLegacy?'<span>本報告包含舊版紀錄：標記 * 的科目沿用當時選定的測驗分數。</span><span>Legacy records marked * retain the previously selected test score.</span>':''}</div>`
 ]);
 const rubric=[
 ['自我覺察','Self-Awareness',[
 ['能自主辨識並反思情緒與需求。','Independently recognizes and reflects on emotions and needs.'],
 ['能適齡地辨識與表達情緒需求。','Recognizes and expresses emotions and needs appropriately for age.'],
 ['偶爾引導下能辨識情緒與需求。','Recognizes emotions and needs with occasional guidance.'],
 ['需持續支持以覺察情緒與需求。','Develops emotional awareness with regular support.']]],
 ['自我管理','Self-Management',[
 ['能自主調節情緒並因應挑戰。','Regulates emotions and adapts strategies independently.'],
 ['能適齡地管理情緒、行為與注意力。','Manages emotions, behavior, and attention appropriately for age.'],
 ['偶爾提醒下能管理情緒與行為。','Manages emotions and behavior with occasional reminders.'],
 ['需持續支持以練習自我管理。','Develops self-management with regular support.']]],
 ['社會覺察','Social Awareness',[
 ['持續展現同理並考慮不同觀點。','Consistently shows empathy and considers other perspectives.'],
 ['能適齡地同理並尊重他人。','Shows age-appropriate empathy and respect for others.'],
 ['偶爾引導下能留意他人的感受。','Recognizes others’ feelings with occasional guidance.'],
 ['需持續支持以理解他人感受。','Develops awareness of others’ feelings with regular support.']]],
 ['人際關係','Relationship Skills',[
 ['能自主溝通、合作並化解歧見。','Communicates, cooperates, and resolves disagreements independently.'],
 ['能適齡地溝通、聆聽與合作。','Communicates, listens, and cooperates appropriately for age.'],
 ['偶爾引導下能互動與合作。','Interacts and cooperates with occasional guidance.'],
 ['需持續支持以練習溝通合作。','Develops communication and cooperation with regular support.']]],
 ['負責任的決定','Responsible Decision-Making',[
 ['能自主做出周全選擇並考量影響。','Makes thoughtful choices and considers their impact independently.'],
 ['能適齡地依規則與後果做選擇。','Makes age-appropriate choices considering rules and consequences.'],
 ['偶爾提醒下能做適當選擇。','Makes appropriate choices with occasional reminders.'],
 ['需持續引導以練習負責任的選擇。','Develops responsible choices with regular guidance.']]]
 ];
 blockPages('sel','日常表現指引 / Daily Performance',[
 `<div class="v9-rubric-lead"><strong>20<small>%</small></strong><div class="v9-bilingual"><p>五項各 1–4 分，直接加總，最高 20 分。<br>依適齡課堂觀察評分，關注成長與支持需求。</p><p lang="en">Five dimensions, 1–4 points each, adding up to 20.<br>Rate age-appropriate classroom behavior, growth, and support needs.</p></div></div><table class="v9-rubric"><thead><tr><th>日常表現項目<br><small>Dimension</small></th>${[['4','獨立且持續展現','Independent & consistent'],['3','符合年齡表現','Age-appropriate'],['2','偶爾需要引導','Occasional guidance'],['1','持續需要支持','Regular support']].map(([n,zh,en])=>`<th><strong>${n}</strong><span>${zh}</span><small>${en}</small></th>`).join('')}</tr></thead><tbody>${rubric.map((r,i)=>`<tr><th><em>0${i+1}</em><b>${r[0]}</b><span lang="en">${r[1]}</span></th>${r[2].map(([zh,en])=>`<td><div class="v9-rubric-pair"><span>${zh}</span><span lang="en">${en}</span></div></td>`).join('')}</tr>`).join('')}</tbody></table>`
 ]);
 const appendices=[];
 for(const scheme of ['exam','formative']){
  const list=subjects.filter(s=>(s.score_scheme||'exam')===scheme);if(!list.length)continue;
  const title='學科成績 / Academic Progress';
  let flow,table,body,pageCount=0;
  const headers=`<tr><th rowspan="2" class="v8-subject-cell">Subject</th>${scheme==='exam'?'<th rowspan="2" class="v8-exam-cell">Periodic<br>Assessment<small>50%</small></th>':''}<th rowspan="2" class="v8-formative-cell">Formative<br>Assessment<small>${scheme==='exam'?'30':'80'}%</small></th><th colspan="5" class="v9-daily-group">Daily Performance <strong>20%</strong><small>1–4 points per dimension</small></th><th rowspan="2" class="v8-total-cell">Overall<br>Grade</th><th rowspan="2" class="v8-comment-cell">Learning &amp; Growth<br>Suggestions</th></tr><tr>${['Self-<br>Awareness','Self-<br>Management','Social<br>Awareness','Relationship<br>Skills','Responsible<br>Decision-<br>Making'].map(t=>`<th class="v8-sel-cell">${t}</th>`).join('')}</tr>`;
  function newPage(){const page=add('grades',title);page.dataset.scheme=scheme;pageCount++;flow=page.querySelector('.book-flow');flow.innerHTML=`<div class="v8-scheme"><span>${opts.cls.program==='bilingual'?'雙語組 · Bilingual Program':'全美組 · English Program'}</span><span>${scheme==='exam'?'Periodic Assessment 50% · Formative 30% · Daily Performance 20%':'Formative 80% · Daily Performance 20%'}<small>Five dimensions · 1–4 points each</small></span></div><table class="v8-grade-table ${scheme}"><thead>${headers}</thead><tbody></tbody></table><p class="v8-table-note">— = not entered. Avg. = provisional average of First and Second Tests. Counted* = saved legacy selection. Daily Performance: 1–4 per dimension.</p>`;table=flow.querySelector('table');body=table.tBodies[0];}
  newPage();
  for(const sub of list){
   const original=value(opts.student.id,sub.id),g=original.format>=2?original:{...GradebookScoring.blank(),midterm:original.midterm??null,comment:original.comment||''};
   const calculated=GradebookScoring.calculate(g,scheme),total=calculated.overall,nameParts=String(sub.name).split(/\s*\/\s*/),comment=String(g.comment||'');
   const row=document.createElement('tr');row.dataset.subject=sub.id;
   row.innerHTML=`<th scope="row" class="v8-subject-cell">${nameParts.map((t,i)=>`<span${i?' class="v8-translation"':''}>${esc(t)}</span>`).join('')}</th>${scheme==='exam'?`<td>${g.retake?.enabled?`<div class="v8-retake"><span><small>First</small>${esc(g.midterm??'—')}</span><span><small>Second${calculated.retakePolicy==='legacy-select'&&g.retake.use_for_total?'*':''}</small>${esc(g.retake.score??'—')}</span></div><small class="v9-exam-used">${calculated.retakePolicy==='legacy-select'?'Counted*':'Avg.'} ${esc(calculated.examUsed??'—')}</small>`:esc(g.midterm??'—')}</td>`:''}<td>${esc(g.formative??'—')}</td>${GradebookScoring.keys.map(k=>`<td>${esc(g.sel?.[k]??'—')}</td>`).join('')}<td class="v8-total">${esc(total??'—')}</td><td class="v8-comment-cell"><p data-comment-subject="${esc(sub.id)}">${esc(comment.trim()?comment:emptyComment(opts.viewerRole))}</p></td>`;
   body.append(row);
   const paragraph=row.querySelector('[data-comment-subject]');
   // Keep short bilingual comments inline; longer prose continues in full.
   // Longer comments are retained in full in the appendix, not clipped or abridged.
   if(comment&&paragraph.getBoundingClientRect().height>64){
    appendices.push({sub,text:comment});paragraph.removeAttribute('data-comment-subject');paragraph.textContent='完整評語請見附頁';paragraph.classList.add('v8-appendix-reference');paragraph.dataset.referenceSubject=sub.id;
   }
   if(flow.scrollHeight>flow.clientHeight+1&&body.rows.length>1){row.remove();newPage();body.append(row);}
   if(flow.scrollHeight>flow.clientHeight+1)throw Error('單科名稱或分數欄位超出頁面，請檢查科目設定');
  }
 }
 // Append full long comments after both score sections, keeping score tables compact.
 let noteFlow=null,notePage=null;
 function newNotes(){notePage=add('notes','教師評語附頁 / Learning & Growth Notes');noteFlow=notePage.querySelector('.book-flow');}
 function noteBox(sub,text,continued){const box=document.createElement('section');box.className='v8-comment-note';box.dataset.subject=sub.id;box.innerHTML=`<h3>${esc(sub.name)}${continued?'<small>續頁 · Continued</small>':''}</h3><p data-comment-subject="${esc(sub.id)}">${esc(text)}</p>`;return box;}
 for(const item of appendices){let remaining=Array.from(item.text),continued=false;if(!noteFlow)newNotes();
  do{let box=noteBox(item.sub,remaining.join(''),continued);noteFlow.append(box);
   if(noteFlow.scrollHeight>noteFlow.clientHeight+1&&noteFlow.children.length>1){box.remove();newNotes();noteFlow.append(box);}
   if(noteFlow.scrollHeight>noteFlow.clientHeight+1){box.remove();let lo=0,hi=remaining.length;
    while(lo<hi){const mid=Math.ceil((lo+hi)/2),probe=noteBox(item.sub,remaining.slice(0,mid).join(''),continued);noteFlow.append(probe);const fits=noteFlow.scrollHeight<=noteFlow.clientHeight+1;probe.remove();if(fits)lo=mid;else hi=mid-1;}
    if(!lo)throw Error('評語標題超出頁面，請檢查科目名稱');
    let take=lo;for(let n=lo;n>Math.floor(lo*.72);n--){if(/[\s。！？.!?]/u.test(remaining[n-1])){take=n;break;}}
    box=noteBox(item.sub,remaining.slice(0,take).join(''),continued);noteFlow.append(box);remaining=remaining.slice(take);continued=true;if(remaining.length)newNotes();
   }else remaining=[];
  }while(remaining.length);
 }
 for(const ref of own.flatMap(page=>Array.from(page.querySelectorAll('[data-reference-subject]')))){
  const page=own.find(page=>Array.from(page.querySelectorAll('.v8-comment-note')).some(n=>n.dataset.subject===ref.dataset.referenceSubject));
  if(page)ref.textContent=`完整評語見第 ${own.indexOf(page)+1} 頁`;
 }
 if(own.every(s=>s.dataset.kind!=='grades'))add('grades','學科成績 / Academic Progress').querySelector('.book-flow').innerHTML='<p>目前沒有可輸出的授課科目。</p>';
 own.forEach((s,i)=>{s.dataset.page=String(i+1);s.dataset.total=String(own.length);if(i)s.querySelector('.book-page-number').textContent=`${i+1} / ${own.length}`;});return own;
}

return {plan,splitText,renderStudent,colors,emptyComment};
})();
if(typeof module!=='undefined')module.exports=Book;
