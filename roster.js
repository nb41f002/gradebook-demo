(function(root){
function parse(wb,year){
 const output=[],issues=[],keys=new Set();
 const standard=wb.Sheets['學生名單'];
 const sheets=standard?['學生名單']:wb.SheetNames.filter(n=>/^(BG|EG|G)[1-6]$/.test(n));
 if(!sheets.length)throw Error('請使用下載的範本，或含 BG1～BG6／EG1～EG6（亦支援舊 G 名稱） 工作表的校方名冊');
 for(const name of sheets){const sheet=wb.Sheets[name];const rows=XLSX.utils.sheet_to_json(sheet,{header:1,raw:false,defval:''});
  if(standard){const headings=['學年度','組別','年級','班級','座號','中文姓名','英文姓名'];if(headings.some((x,i)=>String(rows[0]?.[i]).trim()!==x))throw Error('範本欄位應為：'+headings.join('、'));}
  for(let i=standard?1:2;i<rows.length;i++){const r=rows[i];if(standard?!r.some(x=>String(x).trim()):!r[0]&&!r[2])continue;
   const val=standard?{year:Number(r[0]),program:({'全美':'english','全美組':'english','雙語':'bilingual','雙語組':'bilingual',english:'english',bilingual:'bilingual'})[String(r[1]).trim()],grade:Number(r[2]),class_name:String(r[3]).trim(),seat:String(r[4]).trim().padStart(2,'0'),name:String(r[5]).trim(),english_name:String(r[6]||'').trim()}:{year,program:name.startsWith('BG')?'bilingual':'english',grade:Number(name.slice(-1)),class_name:name,seat:String(r[1]).trim().padStart(2,'0'),name:String(r[2]).trim(),english_name:String(r[3]||'').trim()};
   if(!val.name&&!val.seat.replace(/^0+$/,''))continue;
   const cols=standard?[0,1,2,3,4,5,6]:[2,3];for(const col of cols){if(sheet[XLSX.utils.encode_cell({r:i,c:col})]?.f)issues.push(`${name} 第 ${i+1} 列：必要欄位含公式，請貼上純值`);}
   if(val.year!==year||!val.program||!Number.isInteger(val.grade)||val.grade<1||val.grade>6||!val.class_name||!/^\d{1,3}$/.test(val.seat)||Number(val.seat)<1||!val.name||val.name.length>80||val.english_name.length>80)issues.push(`${name} 第 ${i+1} 列：請核對學年度、組別、年級、班級、座號與姓名`);
   if(val.program==='english'&&/^G[1-6]$/.test(val.class_name))val.class_name='E'+val.class_name;
   const key=val.class_name+':'+val.seat;if(keys.has(key))issues.push(`${name} 第 ${i+1} 列：班級座號重複`);keys.add(key);output.push(val);
  }
 }
 if(issues.length)throw Error(issues.slice(0,12).join('\n'));if(!output.length||output.length>1000)throw Error('請匯入 1～1000 人');
 return {rows:output,ignored:wb.SheetNames.filter(n=>!sheets.includes(n)),sheets};
}
root.GradebookRoster={parse};
})(globalThis);
