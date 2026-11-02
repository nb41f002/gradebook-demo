'use strict';
document.getElementById('language').onclick=()=>{
 const en=document.body.dataset.lang!=='en';
 document.body.dataset.lang=en?'en':'zh';document.documentElement.lang=en?'en':'zh-Hant';
 document.getElementById('language').textContent=en?'中文':'English';
};
document.getElementById('print-guide').onclick=()=>window.print();
