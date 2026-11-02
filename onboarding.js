'use strict';
// Tutorial progress is scoped to the signed-in account, role and guide revision.
const GradebookGuide = (() => {
 const version=1, checked=new Set();let step=0,lang='zh',role='teacher',owner='',busy=false,returnFocus=null;
 const copy={
 teacher:{zh:[
 ['歡迎使用教師工作台','先確認右上角的介面語言與亮／暗模式。設定會跟著你的帳號保存，下次登入沿用。','本教學只介紹操作，不會代填或修改成績。'],
 ['選對班級與評量','依序確認學年度、學期、期中／期末、班級與科目，再開始輸入。','你只會看到行政指派的授課範圍；班級或科目不見時，請行政核對授課設定。'],
 ['登錄成績與評語','輸入定期評量、形成性評量與五項日常表現（各 1～4 分）。只有需要第二次測驗的學生才開啟該欄。','評語候選句可以帶入學生姓名，請依實際觀察修改後再儲存。留白不會自動當成零分。'],
 ['確認儲存成功','自動儲存間隔由學校設定，畫面會顯示待儲存、儲存中或已儲存；畫面下方固定的「儲存成績」可隨時手動儲存，不用捲回頁首。','登出或關閉頁面前，確認顯示「已儲存」。遇到同筆資料衝突，先核對雲端與草稿，再決定採用哪份。'],
 ['預覽、簽名與提醒','在「成績單預覽」核對學生、學期、分數及評語，再準備列印／PDF。版型由管理者統一設定。','班級導師可在「導師與簽名」上傳自己的 PNG 簽名；導師在「成績單預覽」可看本班全科，並下載單人或全班完整報告；其他教師僅授課科目。站內待辦可查看缺漏；Email／LINE 要等學校服務開通後自行綁定。'],
 ['下載與列印報告','在「成績單預覽」按「下載這位學生 PDF」或「下載全班 PDF」。全班合併成一份檔案，依學生順序排列；等待進度完成，可取消後重試。','直接下載不含日期、網址及網頁標題。若使用瀏覽器列印，請在「更多設定」取消「頁首及頁尾」，選 A4、100% 縮放。下載只存於本機，需封存才納入 NAS 備份。'],
 ['全班成績總覽與匯出','導師可在「全班成績總覽與匯出」查看本班所有科目；點分數可看明細，只有授課科目會出現編輯按鈕。其他授課教師只看自己的科目。','先確認已儲存，再下載全班 Excel 或分數 PDF。Excel 包含完整評語、原始分數及紀錄版本；下載依當前學年、學期及評量產生。'],
 ['開始使用','先用行政安排的演練班練習一筆，儲存後重新登入核對。正式班請依實際成績輸入。','之後可從選單的「使用教學」重新開啟本教學。']
 ],en:[
 ['Welcome to your teaching workspace','Choose your interface language and light or dark mode at the top. Your account remembers these preferences for your next login.','This guide explains the workflow; it does not enter or change grades.'],
 ['Choose the correct class and assessment','Check the academic year, semester, Midterm or Final, class and subject before entering results.','You see only your assigned classes and subjects. Ask the school administrator to check your assignments if anything is missing.'],
 ['Enter scores and comments','Enter periodic assessment, formative assessment and the five Daily Performance ratings (1–4 each). Enable the second assessment only for students who need it.','Comment suggestions can include the student’s name. Review and edit them to reflect your observations. Blank required scores are not treated as zero.'],
 ['Check that your work is saved','The school sets the autosave interval. Watch for pending, saving and saved status; use the fixed Save grades button at the bottom without scrolling back to the top.','Before signing out or closing the page, check that it says Saved. If two people edit the same record, compare the cloud version and your draft before resolving the conflict.'],
 ['Reports, signatures and reminders','In Report preview, check the student, period, scores and comments before preparing a PDF. Managers control the report design.','Assigned homeroom teachers may upload their own PNG signature in Signatures and seals. Homeroom teachers preview and download complete reports for their class; other teachers see assigned subjects only. Check your in-app tasks; bind Email or LINE after the school enables those services.'],
 ['Download and print reports','In Report preview, choose Download student PDF or Download class PDF. A class is combined into one file in student order. Wait for completion; cancel and retry if needed.','Direct downloads omit browser dates, URLs and page titles. For browser printing, turn off Headers and footers in More settings and use A4 at 100%. Downloads stay on your device; archive them for NAS backup.'],
 ['Class grades & export','Homeroom teachers can review all subjects in their class. Select a score for details; only assigned subjects have an edit button. Other teachers see only their assigned subjects.','Save first, then download class Excel or score PDF for the selected year, semester and assessment. Excel preserves full comments, raw scores and record versions.'],
 ['You are ready','Practise one record in the practice class arranged by the school administrator, save, sign out and sign back in to check it. Use actual results in real classes.','Reopen this guide anytime from User guide in the menu.']
 ]},
 admin:{zh:[
 ['學校行政工作台','行政負責名冊、授課分配、成績追蹤與報告核對。系統維護者負責網站、服務與備份。','右上角可切換中英文與亮／暗模式，設定隨帳號保存。'],
 ['核對學年與匯入名冊','先確認學年度，再下載系統匯入範本填寫；上傳後先看預覽與重複／衝突提示，再確認匯入。','115 學年度完整名冊已匯入；請先核對現有資料，避免重複建立。新學年升級後仍需檢查班級與授課分配。'],
 ['建立教師與授課範圍','在「教師與授課權限」建立或批次匯入帳號，選中師／外師；外師初始介面為英文。','把啟用連結交給本人設定密碼。授課設定先選學年和班級，再勾選科目或全選本班，最後按底部儲存；切換班級會保留選擇。在教師名單按「導師設定」，選班級後儲存；簽名則在「導師與簽名」上傳。'],
 ['追蹤成績與評語','利用進度／催繳頁查看哪些教師、班級、科目仍缺成績或評語，發出站內提醒。','Email／LINE 由 Chris 開通服務後，教師個別驗證或綁定才可接收。服務未設定不影響站內待辦。'],
 ['下載單人或全班 PDF','在成績單預覽選擇「下載這位學生 PDF」或「下載全班 PDF」，依當前班級與評量輸出。等待進度完成，再檢查檔案。','直接下載不含瀏覽器頁首頁尾；若直接列印，在更多設定關閉「頁首及頁尾」。下載檔案需要另行封存才會納入 NAS 備份。'],
 ['確認報告與封存','核對預設藍色橫式、學年學期、姓名、評語、簽名與實際 PDF。主任／校長 PNG 簽名由行政上傳，導師也可上傳自己的簽名。','列印另存的 PDF 只在下載的電腦上；要納入 NAS 備份，請在歷年成績資料庫完成 PDF 封存。'],
 ['全班匯出與誤觸還原','在「全班成績總覽與匯出」下載 Excel 或分數 PDF 保存。點選學生科目 → 歷史紀錄與還原 → 選時間與修改前／後，先核對差異。','填還原原因並勾選確認後才送出。只還原所選的一筆成績，保留新紀錄；班級鎖定或有人剛更新時，需重新核對。'],
 ['完成上線驗收','安排 3～5 位教師用不同帳號和裝置，在虛構演練班同時儲存、重新登入核對，再測手機校外連線。','確認權限、成績、PDF 與 NAS 備份都通過後，再由校方決定正式交付。選單可隨時重看本教學。']
 ],en:[
 ['School administration workspace','School administrators manage rosters, teaching assignments, completion tracking and report checks. Maintainers manage the website, integrations and backups.','Language and appearance settings at the top are saved to your account.'],
 ['Check the year and import rosters','Select the academic year, download the import template, then review the upload preview and conflict messages before confirming.','The complete Year 115 roster is already imported. Check existing records before adding more. Review classes and teaching assignments after annual promotion.'],
 ['Create teachers and assignments','Create or bulk-import accounts in Teachers and assignments. Select local or international teacher; international teachers initially use English.','Give each person their own activation link to set a password. Use Teaching assignments: choose a year and class, select subjects (or Select all in this class), then save at the bottom. Selections persist across classes. Use Homeroom beside the teacher to select a class and save. Upload signatures in Homeroom & signatures. Unassigned teachers will not see classes.'],
 ['Track missing scores and comments','Use completion tracking to identify missing entries by teacher, class and subject, and send in-app reminders.','Chris configures Email and LINE services first. Each recipient then verifies or links their own account. In-app tasks work while external services are unavailable.'],
 ['Download student or class PDFs','In Report preview, choose Download student PDF or Download class PDF for the selected class and assessment. Wait for completion and review the file.','Direct PDFs omit browser headers and footers. For browser printing, disable Headers and footers in More settings. Archive downloaded PDFs for NAS backup.'],
 ['Review reports and archives','Check the default blue landscape design, period, names, comments, signatures and the actual PDF. Administrators upload director and principal PNG signatures; homeroom teachers may upload their own.','A PDF saved through browser printing stays on that device. Archive the PDF in the historical grade database to include it in NAS backups.'],
 ['Class exports and accidental edits','In Class grades & export, save an Excel workbook or score PDF. Select a student’s subject → History & restore → choose a revision and Before or After, then review the comparison.','Enter a reason and confirm before restoring. Only the selected grade is restored with a new audit record. A locked class or concurrent update requires a new review.'],
 ['Complete acceptance testing','Arrange 3–5 teachers with separate accounts and devices to save synthetic practice records at the same time, sign in again and check the results. Also test a phone on mobile data.','The school can accept handover after permissions, grades, PDFs and NAS backups pass. Reopen this guide anytime from the menu.']
 ]},
 maintainer:{zh:[
 ['系統維護者工作台','Chris 與 Wren 目前保留兩個獨立維護帳號。你可查看版本、系統事件、服務設定與備份狀態。','全校名冊與成績由學校行政管理；維護帳號不會因此取得授課或全校學生成績權限。'],
 ['每日確認網站與備份','查看「系統維護與事件」的版本和事件，再到「備份與還原」確認 NAS 最近連線及成功備份時間。','NAS 每日台灣時間 02:00 備份，每 5 分鐘查詢工作。立即備份也要等待 NAS 領取；只有成功校驗才算完成。'],
 ['開通 Email／LINE','Email 需寄信服務與驗證寄件網域；LINE 需官方帳號、Messaging API 與 webhook。由資訊組保管服務帳號及金鑰。','按下方「維護說明」查看設定名稱與檢查步驟。金鑰放 Cloudflare Secrets，服務開通後再啟用介面開關，由教師自行綁定。'],
 ['更新與問題處理','先保留更新前程式、D1 資料快照及版本紀錄，再測試、部署至校方 Cloudflare；最後檢查登入與備份。','遇到儲存失敗，先保留草稿與錯誤時間；不要清空資料庫或重建帳號。維護說明提供 Codex／Claude 接手流程。'],
 ['完成交接','與行政一起確認多人操作、校外手機、報告 PDF、封存及 NAS 還原測試。正式交付時交出最新版程式、部署包與維護文件。','先確認 Chris 可獨立登入及處理備份，再依 Wren 與校方確認撤銷 Wren 存取，保留原有操作紀錄。']
 ],en:[
 ['System maintainer workspace','Chris and Wren currently have separate maintainer accounts. You can inspect versions, system events, integration settings and backups.','School administrators manage school-wide rosters and grades. Maintainer status does not grant teacher assignments or school-wide student data access.'],
 ['Check website and backups','Review the release and events in System maintenance, then check the NAS last-seen time and the latest verified backup in Backups and recovery.','The NAS runs a daily backup at 02:00 Taiwan time and polls every five minutes. Manual requests also wait for the NAS. A backup is complete only after verification.'],
 ['Enable Email and LINE','Email needs a delivery service and verified sender domain. LINE needs an Official Account, Messaging API and webhook. School IT owns these accounts and credentials.','Open Maintenance guide below for setting names and checks. Store keys in Cloudflare Secrets, then enable each service. Teachers must verify or link their own accounts.'],
 ['Update and troubleshoot','Save the existing code, a D1 snapshot and version notes before testing and deploying to the school Cloudflare account. Verify login and backups afterward.','For a save failure, preserve the draft and error time. Do not clear the database or recreate accounts. The maintenance guide includes the Codex/Claude handover workflow.'],
 ['Complete the handover','With school administration, check concurrent use, off-campus mobile access, report PDFs, archives and NAS recovery. Hand over the latest source, deployment package and maintenance documents.','Confirm Chris can sign in and manage backups independently before revoking Wren’s access after agreement with Wren and the school. Retain historical audit records.']
 ]}};
 const text=(zh,en)=>lang==='en'?en:zh;
 function show(){
  const d=document.getElementById('onboarding-dialog'),items=copy[role][lang],item=items[step];
  d.innerHTML=`<div class="guide-top"><span>GRADEBOOK · ${text('使用教學','USER GUIDE')}</span><label>教學語言 / Language <select id="guide-language"><option value="zh" ${lang==='zh'?'selected':''}>中文</option><option value="en" ${lang==='en'?'selected':''}>English</option></select></label></div><div class="guide-body"><p class="guide-progress" role="status">${step+1} / ${items.length} · ${text({teacher:'教師／導師',admin:'學校行政',maintainer:'系統維護者'}[role],{teacher:'Teacher / Homeroom teacher',admin:'School administrator',maintainer:'System maintainer'}[role])}</p><progress value="${step+1}" max="${items.length}" aria-label="${text('教學進度','Guide progress')}"></progress><h2 id="guide-title" tabindex="-1">${esc(item[0])}</h2><p>${esc(item[1])}</p><div class="guide-note">${esc(item[2])}</div>${role==='maintainer'?`<a href="maintenance-guide.html" target="_blank" rel="noopener">${text('維護說明與 AI 接手指引 ↗','Maintenance and AI handover guide ↗')}</a>`:''}<p id="guide-error" role="alert"></p></div><div class="guide-actions"><button id="guide-later">${text('稍後再看','Remind me next login')}</button><div><button id="guide-back" ${step===0?'disabled':''}>${text('上一步','Back')}</button><button id="guide-next" class="primary">${step===items.length-1?text('完成教學','Finish guide'):text('下一步','Next')}</button></div></div>`;
  d.querySelector('#guide-language').onchange=e=>{lang=e.target.value;show();};
  d.querySelector('#guide-later').onclick=()=>d.close();
  d.querySelector('#guide-back').onclick=()=>{step--;show();};
  d.querySelector('#guide-next').onclick=async()=>{
   if(step<items.length-1){step++;show();return;}if(busy)return;busy=true;
   d.querySelectorAll('button,select').forEach(b=>b.disabled=true);
   try{if(identity()!==owner)throw Error(text('登入身分已變更，請重新開啟教學。','Your session changed. Reopen this guide.'));
    if(demo)localStorage.setItem('gradebook-guide:'+owner,String(version));else await api('onboarding',{version});d.close();
   }catch(e){d.querySelector('#guide-error').textContent=text('完成狀態未儲存，請重試：','Progress was not saved. Please retry: ')+e.message;d.querySelectorAll('button,select').forEach(b=>b.disabled=false);}
   finally{busy=false;}
  };d.querySelector('#guide-title').focus();
 }
 const identity=()=>state?.user?(demo?'demo:':'user:')+state.user.id+':'+state.user.role:'';
 function open(){if(!state?.user||document.body.classList.contains('auth'))return;const d=document.getElementById('onboarding-dialog');if(d.open)return;owner=identity();role=copy[state.user.role]?state.user.role:'teacher';lang=interfaceLanguage8==='en'?'en':'zh';step=0;returnFocus=document.activeElement;show();d.showModal();d.querySelector('#guide-title').focus();}
 async function refresh(){
  if(!identity()||document.body.classList.contains('auth'))return;
  let button=document.getElementById('user-guide-button');if(!button){button=document.createElement('button');button.id='user-guide-button';button.dataset.noTranslate='';button.onclick=open;document.querySelector('.sidebar nav').append(button);}
  button.textContent=interfaceLanguage8==='en'?'User guide':'使用教學';
  if(!document.getElementById('onboarding-dialog')){const d=document.createElement('dialog');d.id='onboarding-dialog';d.dataset.noTranslate='';d.setAttribute('aria-labelledby','guide-title');d.addEventListener('cancel',e=>{if(busy)e.preventDefault();});d.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus();});document.body.append(d);}
  const id=identity();if(checked.has(id))return;checked.add(id);
  try{const status=demo?{completed_version:Number(localStorage.getItem('gradebook-guide:'+id)||0)}:await api('onboarding');
   if(identity()!==id)return;
   if(!demo && status.completed_version!==version){if(document.querySelector('dialog[open]')||dirty.size)return;open();}
  }catch(e){button.title=interfaceLanguage8==='en'?'Could not load guide progress; click to open.':'教學進度暫時無法讀取，點此開啟。';}
 }
 const originalRender=render;render=function(){const result=originalRender();queueMicrotask(refresh);return result;};
 return {open,copy,version};
})();
