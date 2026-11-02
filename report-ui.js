'use strict';
function isHomeroomReport(c=getClass()){return !!c&&(c.homeroom_user_id===state.user.id||(demo&&demoHomerooms[c.id]===state.user.id));}
function reportSubjectsFor(c){return state.user.role==='admin'||isHomeroomReport(c)?JSON.parse(c?.subject_ids||'[]').map(id=>state.subjects.find(s=>s.id===id)).filter(Boolean):subjectsFor(c);}
async function refreshReportData(){if(demo)return;const latest=await api('bootstrap');if(latest.user.id!==state.user.id)throw Error('Account changed. Sign in again.');state=latest;if(!getClass())throw Error('此班級已無報告權限 / Report access is no longer available');}

let bookObserver,bookBusy=false,bookReady=false,bookSettings={style:'4',orient:'橫式',report_type:'midterm',student:''};
let reportAssetsReady,reportAssetKey='',bookDrawEpoch=0;
function reportTimeout(promise,ms=25000){let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('素材載入逾時，請檢查網路後重試')),ms);})]).finally(()=>clearTimeout(timer));}
function loadReportAssets(){
 const index=Number($('#report-style')?.value??bookSettings.style),orient=$('#report-orient')?.value||bookSettings.orient;
 const key=index+':'+orient;
 if(reportAssetsReady&&reportAssetKey===key)return reportAssetsReady;
 reportAssetKey=key;
 // Load only the chosen design. A delayed unused border must not block preview.
 const images=['./border-assets/'+['red','orange','gold','green','blue','indigo','purple'][index]+'.png','./certificate-assets/'+styles[index]+'_'+orient+'.png'];
 const pending=Promise.all([
  ...['400 15px "Noto Sans TC"','600 15px "Noto Sans TC"','700 15px "Noto Sans TC"','400 26px "Noto Serif TC"','600 25px "Noto Serif TC"','400 26px "Cormorant Garamond"','600 64px "Cormorant Garamond"'].map(f=>document.fonts.load(f,'學生成績 Emily')),
  ...images.map(src=>{const img=new Image();img.src=src;return img.decode();})
 ]);
 reportAssetsReady=pending.catch(e=>{if(reportAssetKey===key)reportAssetsReady=null;throw e;});return reportAssetsReady;
}
function reportPreviewStatus(message,retry=false){
 const status=$('#book-status');if(!status)return;status.textContent=message;
 if(retry){const b=document.createElement('button');b.type='button';b.id='book-retry';b.textContent=globalThis.GradebookI18n?.t('重新載入預覽')||'重新載入預覽';b.onclick=()=>{reportAssetsReady=null;drawReport();};status.append(document.createTextNode(' '),b);}
}
function renderReports(){useSchoolReportSettings();bookDrawEpoch++;bookObserver?.disconnect();document.querySelector('.book-batch')?.remove();bookReady=false;
 $('#content').innerHTML=heading('成績單預覽','校方 V2：封面、計分與日常表現指引、分組成績及評語。依全校版型輸出；放大字級、清楚分段，長內容自動續頁。')+filters(false)+`<div class="report-layout"><div class="report-options"><label class="control">學生<select id="report-student">${students().map(s=>option(s.id,s.name+' '+s.english_name,bookSettings.student)).join('')}</select></label><label class="control">風格<select id="report-style" ${canManageReport()?'':'disabled'}>${reportStyleNames.map((n,i)=>option(String(i),n,bookSettings.style)).join('')}</select></label><label class="control">紙張方向<select id="report-orient" ${canManageReport()?'':'disabled'}>${['橫式','直式'].map(n=>option(n,'A4 '+n,bookSettings.orient)).join('')}</select></label><label class="control" hidden style="display:none">封面標題<select id="report-type" ${canManageReport()?'':'disabled'}>${option('midterm','期中 · Midterm Report',bookSettings.report_type)}${option('final','期末 · Final Report',bookSettings.report_type)}</select></label><small>成績依學年度、學期及期中／期末分開保存。</small>${canManageReport()?'<button id="save-report-design">套用全校版型</button><small>選擇可先預覽，儲存後教師統一使用。</small>':'<small>版型由學校行政／系統維護者統一設定。</small>'}<div class="report-actions"><button id="book-zoom">放大檢視</button><button id="book-single">準備這位學生</button><button id="book-all">準備全班 ${students().length} 人</button><button class="primary" id="book-print" disabled>列印／另存 PDF</button></div><p>先準備，再按列印。全班逐人建立頁面並等待圖片載入。列印請選 A4、縮放100%、關閉瀏覽器頁首頁尾。手機可先縮放檢視，完整輸出建議使用電腦。</p>${demo?'<button id="book-stress">測試 35 人批次（虛構資料）</button>':''}</div><div><div id="book-status" class="book-status" role="status"></div><div id="report-paper" class="book-preview"></div></div></div>`;
 $$('#report-student,#report-style,#report-orient,#report-type').forEach(el=>el.onchange=()=>{bookSettings={style:$('#report-style').value,orient:$('#report-orient').value,student:$('#report-student').value,report_type:$('#report-type').value};drawReport();});
 if($('#save-report-design'))$('#save-report-design').onclick=()=>run(async()=>{await saveReportSettings($('#report-style').value,$('#report-orient').value,$('#report-type').value);drawReport();});
 $('#book-zoom').onclick=()=>{$('#report-paper').classList.toggle('zoomed');$('#book-zoom').textContent=$('#report-paper').classList.contains('zoomed')?'符合螢幕':'放大檢視';scaleBook();};
 $('#book-single').onclick=()=>run(()=>prepareBook(false));$('#book-all').onclick=()=>run(()=>prepareBook(true));if($('#book-stress'))$('#book-stress').onclick=()=>run(()=>prepareBook(true,true));
 $('#book-print').onclick=()=>{if(!bookReady)return;const bad=bookOverflows(document.querySelector('.book-batch'));if(bad.length)return toast('偵測到頁面溢出，請重新準備');window.print();};
 bookObserver=new ResizeObserver(scaleBook);bookObserver.observe($('#report-paper'));if(demo)drawReport();else {const epoch=bookDrawEpoch;const pendingStudent=state.students.find(s=>s.id===$('#report-student').value);if(pendingStudent)readableReportPreview(pendingStudent,$('#report-paper'));reportPreviewStatus('正在載入成績單預覽…');run(async()=>{try{await reportTimeout(Promise.all([refreshReportData(),refreshReportSettings()]));if(epoch!==bookDrawEpoch||!$('#report-style'))return;$('#report-style').value=bookSettings.style;$('#report-orient').value=bookSettings.orient;$('#report-type').value=bookSettings.report_type;drawReport();}catch(e){if(epoch!==bookDrawEpoch||!$('#book-status'))return;reportPreviewStatus('素材載入失敗，請檢查網路後重新載入預覽。',true);$('#book-retry').onclick=()=>renderReports();}});}
}
function bookOptions(student){const index=Number($('#report-style').value),orient=$('#report-orient').value;return {student,viewerRole:state.user.role,cls:getClass(),semester:selectedSemester,index,orient,report_type:$('#report-type').value,bg:'./certificate-assets/'+styles[index]+'_'+orient+'.png'};}
function scaleBook(){const root=$('#report-paper');if(!root)return;const zoom=root.classList.contains('zoomed');root.querySelectorAll('.book-stage').forEach(stage=>{const sheet=stage.querySelector('.book-sheet');const w=sheet.classList.contains('vertical')?793:1122,h=sheet.classList.contains('vertical')?1122:793;const ratio=zoom?1:Math.min(1,root.clientWidth/w);sheet.style.transform=`scale(${ratio})`;stage.style.height=(h*ratio)+'px';});}
function readableReportPreview(student,root){
 const tr=s=>globalThis.GradebookI18n?.t(s)||s,period=GradebookCalendar.label(getClass().school_year,selectedSemester);
 root.innerHTML=`<section class="report-readable" style="background:var(--surface,#fff);padding:24px;border:1px solid var(--line,#dce3ee);border-radius:12px"><h2>${esc(student.english_name)} ${esc(student.name)}</h2><p>${esc(getClass().name)} · ${esc(period.zh)}<br>${esc(period.en)} · ${selectedAssessment==='final'?'Final Report':'Midterm Report'}</p><p>${esc(tr('文字預覽：正式版面仍在載入，完成後會自動更新。'))}</p>${reportSubjectsFor(getClass()).map(sub=>{const g=gradeValue(student.id,sub.id),score=GradebookScoring.calculate(g,sub.score_scheme||'exam');return `<article style="padding:16px 0;border-top:1px solid var(--line,#dce3ee);overflow-wrap:anywhere"><h3>${esc(sub.name)}</h3><p>${esc(tr('定期評量'))}：${esc(score.examUsed??'—')} · ${esc(tr('形成性評量'))}：${esc(g.formative??'—')}<br>${esc(tr('日常表現'))}：${esc(score.selTotal??'—')} / 20 · ${esc(tr('總評'))}：${esc(score.overall??'—')}</p><p style="white-space:pre-wrap">${esc(g.comment||Book.emptyComment(state.user.role))}</p></article>`;}).join('')}</section>`;
}
function previewReportSheets(student,root,provisional=false){
 root.innerHTML='';const host=document.createElement('div');host.className='book-batch';document.body.append(host);
 try{const options=bookOptions(student);if(provisional)options.signatures={};const sheets=Book.renderStudent(host,options,reportSubjectsFor(getClass()),gradeValue);
 sheets.forEach((sheet,i)=>{const label=document.createElement('div');label.className='book-page-label';label.textContent=`第 ${i+1} / ${sheets.length} 頁 · ${({cover:'封面',guide:'評量說明',sel:'日常表現評量指引',grades:'學科成績與評語',notes:'教師評語附頁'})[sheet.dataset.kind]||'續頁'}`;const stage=document.createElement('div');stage.className='book-stage';stage.append(sheet);root.append(label,stage);});
 if(!provisional)reportPreviewStatus(`${student.name} · 共 ${sheets.length} 頁 · ${state.user.role==='admin'||isHomeroomReport()?'全科報告':'授課科目報告'}`);scaleBook();return true;
 }catch(e){if(provisional){readableReportPreview(student,root);return false;}readableReportPreview(student,root);reportPreviewStatus(e.message,true);return false;}finally{host.remove();}
}
async function drawReport(){
 const epoch=++bookDrawEpoch;if(bookBusy)return;const preview=$('#report-paper');if(!preview)return;const student=state.students.find(s=>s.id===$('#report-student').value);
 bookReady=false;$('#book-print').disabled=true;document.querySelector('.book-batch')?.remove();if(!student){preview.innerHTML='';reportPreviewStatus('請先建立學生名單。');return;}
 preview.setAttribute('aria-busy','true');preview.dataset.provisional='true';previewReportSheets(student,preview,true);reportPreviewStatus('預覽已顯示；正在載入字型、底圖與簽名，完成後會自動校正版面。');
 const slow=setTimeout(()=>{if(epoch===bookDrawEpoch&&preview.isConnected)reportPreviewStatus('素材載入較慢，預覽可先閱讀；系統正在背景繼續載入。',true);},25000);
 try{await reportTimeout(loadReportAssets(),120000);}catch(e){if(epoch===bookDrawEpoch&&preview.isConnected){preview.setAttribute('aria-busy','false');reportPreviewStatus('素材載入失敗，目前為暫定預覽；請重新載入後再列印。',true);}return;}finally{clearTimeout(slow);}
 if(epoch!==bookDrawEpoch||bookBusy||!preview.isConnected)return;preview.setAttribute('aria-busy','false');delete preview.dataset.provisional;previewReportSheets(student,preview);
}
function bookOverflows(host){if(!host)return [null];return [...host.querySelectorAll('.book-sheet')].filter(s=>{const f=s.querySelector('.book-flow');return (f&&f.scrollHeight>f.clientHeight+2)||s.scrollWidth>s.clientWidth+2||s.scrollHeight>s.clientHeight+2;});}
async function prepareBook(all,stress=false){if(bookBusy)return;bookDrawEpoch++;bookBusy=true;bookReady=false;$('#book-print').disabled=true;const controls=$$('#content button,#content select,nav button,#role');const previous=controls.map(x=>x.disabled);controls.forEach(x=>x.disabled=true);let host;
 try{await refreshReportData();if(!canManageReport()){await refreshReportSettings();$('#report-style').value=bookSettings.style;$('#report-orient').value=bookSettings.orient;$('#report-type').value=bookSettings.report_type;}await reportTimeout(loadReportAssets(),120000);await reportTimeout(document.fonts.ready,120000);document.querySelector('.book-batch')?.remove();host=document.createElement('div');host.className='book-batch';document.body.append(host);
 let list=all?students():students().filter(s=>s.id===$('#report-student').value);if(stress){const first=list[0];if(!first)throw new Error('請先選有學生的班級');list=Array.from({length:35},(_,i)=>({...first,id:'stress-'+i,seat:String(i+1).padStart(2,'0'),name:'測試學生'+(i+1),english_name:'Demo Student '+(i+1)}));}
 if(!list.length)throw new Error('目前沒有學生可輸出');const value=stress?(()=>{const g=GradebookScoring.blank();g.midterm=85;g.formative=92;g.sel=Object.fromEntries(GradebookScoring.keys.map(k=>[k,3]));g.comment='虛構批次測試：能主動參與課堂活動，持續練習並完成作業。';return g;}):gradeValue;
 let count=0;for(const student of list){Book.renderStudent(host,bookOptions(student),reportSubjectsFor(getClass()),value);count++;$('#book-status').textContent=`準備中：${count} / ${list.length} 位學生`;await new Promise(r=>requestAnimationFrame(r));}
 const images=[...host.querySelectorAll('img')];await Promise.all(images.map(img=>img.decode()));if(bookOverflows(host).length)throw new Error('頁面內容溢出，已停止列印準備');
 if(!host.isConnected)throw new Error('列印頁面已失效，請重新準備');const total=host.querySelectorAll('.book-sheet').length;const expected=new Set(list.map(s=>s.id));const seen=new Map();host.querySelectorAll('.book-sheet').forEach(s=>seen.set(s.dataset.student,(seen.get(s.dataset.student)||0)+1));if(seen.size!==expected.size||[...expected].some(id=>(seen.get(id)||0)<4))throw new Error('學生或頁數核對失敗');
 let pageStyle=$('#page-size');if(!pageStyle){pageStyle=document.createElement('style');pageStyle.id='page-size';document.head.append(pageStyle);}pageStyle.textContent='@page{size:A4 '+($('#report-orient').value==='橫式'?'landscape':'portrait')+';margin:0}';if(document.querySelectorAll('.book-batch .book-sheet').length!==total)throw new Error('列印區頁數不一致');document.querySelector("#book-print").dataset.preparedPages=String(total);bookReady=true;host.dataset.students=String(list.length);host.dataset.pages=String(total);host.dataset.verified='true';$('#book-status').textContent=`已準備 ${list.length} 人、${total} 頁；學生與頁數核對通過，圖片已載入。請按「列印／另存 PDF」。${stress?' 本次為虛構壓力測試。':''}`;
 }catch(e){host?.remove();$('#book-status').textContent='準備失敗：'+e.message;throw e;}finally{bookBusy=false;controls.forEach((x,i)=>x.disabled=previous[i]);$('#book-print').disabled=!bookReady;}
}










