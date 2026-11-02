'use strict';
const reportStyleNames=['紅・學院花框','橙・幾何拼色','黃・金色細框','綠・植物線稿','藍・流動波紋','靛・極簡流線','紫・花磚書帶'];
function canManageReport(){return ['admin','maintainer'].includes(state.user.role);}
function currentReportSettings(){return state.reportSettings||{style:4,orient:'橫式',report_type:'midterm',version:1};}
function useSchoolReportSettings(){const s=currentReportSettings();bookSettings.style=String(s.style);bookSettings.orient=s.orient;bookSettings.report_type=selectedAssessment||s.report_type||'midterm';}
async function refreshReportSettings(){if(!demo)state.reportSettings=await api('report-settings');useSchoolReportSettings();return currentReportSettings();}
async function saveReportSettings(style,orient,report_type=currentReportSettings().report_type||'midterm'){
 if(!canManageReport())throw Error('只有管理者可以變更版型');
 const old=currentReportSettings();
 if(demo){state.reportSettings={style:Number(style),orient,report_type,version:old.version+1};historyRows.unshift({id:Date.now(),action:'report.settings',actor_name:state.user.name,app_version:'0.9.4',before_value:JSON.stringify(old),after_value:JSON.stringify(state.reportSettings),created_at:new Date().toISOString()});}
 else state.reportSettings=await api('report-settings',{style:Number(style),orient,report_type,version:old.version});
 useSchoolReportSettings();toast('全校版型已儲存，教師將使用這個樣式與方向');
}
async function openReportDesign(){await run(async()=>{
 if(!canManageReport())return;const s=await refreshReportSettings();
 dialog('全校成績冊版型',`<p>預設藍色橫式。儲存後套用全校，授課教師只能依此版型輸出。修改會留下操作者與前後設定。</p><label>證書風格<select name="style" id="school-report-style">${reportStyleNames.map((n,i)=>option(String(i),n,String(s.style))).join('')}</select></label><label>紙張方向<select name="orient" id="school-report-orient">${['橫式','直式'].map(n=>option(n,'A4 '+n,s.orient)).join('')}</select></label><label>封面標題<select name="report_type" id="school-report-type">${option('midterm','期中 · Midterm Report',s.report_type||'midterm')}${option('final','期末 · Final Report',s.report_type)}</select></label><p>此處設定預設報告類型；成績依學期及期中／期末分開保存。</p><img id="design-cover-sample" alt="封面底圖預覽" style="display:block;width:100%;height:230px;object-fit:contain;margin-top:18px"><p>此處使用無學生資料的封面底圖預覽。</p>`,async f=>{await saveReportSettings(f.get('style'),f.get('orient'),f.get('report_type'));if(page==='reports')render();},'套用全校版型');
 const draw=()=>{$('#design-cover-sample').src='./certificate-assets/'+styles[Number($('#school-report-style').value)]+'_'+$('#school-report-orient').value+'.png';};
 $('#school-report-style').onchange=draw;$('#school-report-orient').onchange=draw;draw();
 });}
