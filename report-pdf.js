'use strict';
// Capture one page at a time; dependencies and report assets stay on this site.
let reportPDFBusy=false,reportPDFCancel=false,reportPDFURL='',reportPDFLibraries;
const pdfText=(zh,en)=>interfaceLanguage8==='en'?en:zh;
function loadPDFLibraries(){
 if(reportPDFLibraries)return reportPDFLibraries;
 reportPDFLibraries=Promise.all(['vendor/html2canvas-pro.min.js','vendor/jspdf.umd.min.js'].map(src=>new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src=src;el.onload=resolve;el.onerror=()=>{el.remove();reject(Error(pdfText('PDF 工具載入失敗，請重試。','PDF tools could not load. Please retry.')));};document.head.append(el);
 }))).catch(e=>{reportPDFLibraries=null;throw e;});return reportPDFLibraries;
}
function clearReportPDF(){if(reportPDFURL){URL.revokeObjectURL(reportPDFURL);reportPDFURL='';}$('#pdf-download-ready')?.remove();}
function installPDFButtons(){
 if(!$('#book-single')||$('#book-pdf-single'))return;
 const actions=$('.report-actions');const box=document.createElement('div');box.className='pdf-actions';box.dataset.noTranslate='';
 box.innerHTML=`<button type="button" class="primary" id="book-pdf-single">${pdfText('下載這位學生 PDF','Download student PDF')}</button><button type="button" class="primary" id="book-pdf-all">${pdfText('下載全班 PDF','Download class PDF')}</button><button type="button" id="book-pdf-cancel" hidden>${pdfText('取消 PDF 製作','Cancel PDF generation')}</button><p>${pdfText('直接下載不含瀏覽器日期、網址及標題。全班合併為一份 PDF，製作時請保持頁面開啟。','Direct PDFs exclude browser dates, URLs and titles. Class reports are combined into one PDF. Keep this page open while processing.')}</p>`;
 actions.before(box);$('#book-pdf-single').onclick=()=>run(()=>downloadReportPDF(false));$('#book-pdf-all').onclick=()=>run(()=>downloadReportPDF(true));$('#book-pdf-cancel').onclick=()=>{reportPDFCancel=true;};
}
const renderReportsBeforePDF=renderReports;
renderReports=function(){clearReportPDF();const result=renderReportsBeforePDF();installPDFButtons();return result;};
const drawReportBeforePDF=drawReport;
drawReport=function(...args){if(!reportPDFBusy)clearReportPDF();return drawReportBeforePDF.apply(this,args);};
async function downloadReportPDF(all){
 if(reportPDFBusy||bookBusy)return;
 if(dirty.size)throw Error(pdfText('請先儲存或核對未儲存草稿，再下載報告。','Save or resolve your unsaved draft before downloading reports.'));
 reportPDFBusy=true;reportPDFCancel=false;clearReportPDF();let controls=[],previous=[];
 try{
  controls=$$('button,select,input,textarea');previous=controls.map(el=>el.disabled);controls.forEach(el=>el.disabled=true);
  $('#book-status').textContent=pdfText('正在核對最新資料並準備 PDF…','Checking current data and preparing PDF…');
  await reportTimeout(loadPDFLibraries(),120000);
  if(!demo){const latest=await api('bootstrap');if(latest.user.id!==state.user.id)throw Error('Account changed. Sign in again.');state=latest;if(!getClass()||!students().length)throw Error(pdfText('此班級已無可輸出的授權資料。','No authorized reports are available for this class.'));}
  await prepareBook(all);if(!bookReady)throw Error('Report preparation failed');
  const host=document.querySelector('.book-batch');const sheets=[...host.querySelectorAll('.book-sheet')];
  if(host.dataset.verified!=='true'||!sheets.length||bookOverflows(host).length)throw Error('Report page verification failed');
  bookBusy=true;controls.forEach(el=>el.disabled=true);
  const cancel=$('#book-pdf-cancel');cancel.hidden=false;cancel.disabled=false;
  const orient=sheets[0].classList.contains('vertical')?'portrait':'landscape';const pdf=new jspdf.jsPDF({orientation:orient,unit:'mm',format:'a4',compress:true});
  pdf.setProperties({title:all?'Class Report':'Student Report',creator:'Gradebook Gradebook'});
  for(let i=0;i<sheets.length;i++){
   if(reportPDFCancel)throw Error(pdfText('已取消，未下載不完整的 PDF。','Cancelled. No incomplete PDF was downloaded.'));
   $('#book-status').textContent=pdfText(`正在製作 PDF：第 ${i+1} / ${sheets.length} 頁`,`Generating PDF: page ${i+1} / ${sheets.length}`);
   const sheet=sheets[i],width=sheet.offsetWidth,height=sheet.offsetHeight;sheet.dataset.pdfCapture='true';let canvas;
   try{
    canvas=await html2canvas(sheet,{scale:2,width,height,backgroundColor:'#ffffff',logging:false,useCORS:false,windowWidth:1280,windowHeight:1000,scrollX:0,scrollY:0,
     ignoreElements:el=>el.tagName==='MAIN'||el.tagName==='ASIDE'||el.tagName==='DIALOG'||(el.classList.contains('book-sheet')&&el.dataset.pdfCapture!=='true'),
     onclone:doc=>{const target=doc.querySelector('[data-pdf-capture]'),batch=target.parentElement;batch.style.cssText=`position:absolute;left:0;top:0;visibility:visible;width:${width}px`;target.style.transform='none';target.style.boxShadow='none';target.style.visibility='visible';}});
    if(canvas.width!==width*2||canvas.height!==height*2)throw Error(`PDF page ${i+1} dimensions do not match: ${canvas.width}×${canvas.height}, expected ${width*2}×${height*2}`);
    if(i)pdf.addPage('a4',orient);pdf.addImage(canvas.toDataURL('image/jpeg',.94),'JPEG',0,0,pdf.internal.pageSize.getWidth(),pdf.internal.pageSize.getHeight(),undefined,'FAST');
   }finally{delete sheet.dataset.pdfCapture;if(canvas){canvas.width=1;canvas.height=1;}}
   await new Promise(r=>setTimeout(r,0));
  }
  if(reportPDFCancel)throw Error(pdfText('已取消，未下載不完整的 PDF。','Cancelled. No incomplete PDF was downloaded.'));
  if(pdf.getNumberOfPages()!==sheets.length)throw Error('PDF page count mismatch');
  const student=students().find(s=>s.id===$('#report-student').value);const who=all?'全班':student?.english_name+'_'+student?.name;
  const name=`Gradebook_${selectedYear}_S${selectedSemester}_${selectedAssessment}_${getClass().name}_${who}.pdf`.replace(/[\\/:*?"<>|]/g,'_');
  const blob=pdf.output('blob');reportPDFURL=URL.createObjectURL(blob);const link=document.createElement('a');link.id='pdf-download-ready';link.href=reportPDFURL;link.download=name;link.className='pdf-ready';link.dataset.noTranslate='';link.textContent=pdfText('PDF 已完成，點此再次下載','PDF ready — download again');$('.pdf-actions').append(link);link.click();
  $('#book-status').textContent=pdfText(`PDF 已完成：${host.dataset.students} 人、${sheets.length} 頁。若未自動下載，請點下載連結。`,`PDF ready: ${host.dataset.students} students, ${sheets.length} pages. Use the download link if the download did not start.`);
 }catch(e){if($('#book-status'))$('#book-status').textContent=e.message;throw e;}
 finally{reportPDFBusy=false;bookBusy=false;controls.forEach((el,i)=>el.disabled=previous[i]);if($('#book-pdf-cancel'))$('#book-pdf-cancel').hidden=true;if($('#book-print'))$('#book-print').disabled=!bookReady;}
}
window.addEventListener('beforeunload',e=>{if(reportPDFBusy){e.preventDefault();e.returnValue='';}});
